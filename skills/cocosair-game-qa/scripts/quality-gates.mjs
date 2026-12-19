#!/usr/bin/env node
/**
 * quality-gates.mjs — execution-quality hard gates for cocosairjs games.
 *
 * Turns three recurring execution slips into automatic checks that run on
 * evidence screenshots (plus an optional hooks snapshot), instead of
 * relying on the agent noticing them:
 *
 *   overexposure  near-white pixel share + largest connected near-white
 *                 blob (the "white pool" a blown-out point light leaves).
 *   edge          HUD panel/button clipped by the frame edge, detected as
 *                 a pair of horizontal panel boundaries touching the same
 *                 frame edge inside a HUD band; plus the exact method:
 *                 snapshot().uiRects asserted inside a safe margin.
 *   budget        drawCount / triangles / textures from the hooks snapshot
 *                 asserted against the recipe budget.
 *
 * Thresholds are calibrated on real eval frames, not guessed — see
 * ../references/quality-gates.md for the calibration table.
 *
 * No dependencies: PNG decoding is implemented here on node:zlib
 * (8-bit RGB/RGBA/gray, non-interlaced — what Playwright/Chromium
 * screenshots produce). Interlaced or palette PNGs fail loudly.
 *
 * Usage:
 *   node quality-gates.mjs <shot.png> [more.png ...] [options]
 *   --config <file.json>     thresholds / budgets / waivers (see reference)
 *   --snapshot <file.json>   hooks snapshot JSON (object, or {snapshot:{}})
 *   --budget-draw <n>        draw-call budget (also --budget-triangles,
 *                            --budget-textures)
 *   --draw-count <n>         measured draw count when no snapshot file
 *   --viewport <WxH>         viewport for uiRects when snapshot lacks one
 *   --only <a,b,c>           run only these gates
 *   --waive <gate:reason>    explicit waiver; printed, never silent
 *   --lighting-report        also print luminance distribution metrics
 *                            (report only, never FAIL: calibration on
 *                            eval run1-run4 + hero frames showed global
 *                            statistics do not separate Light 3.5 frames
 *                            from good ones — see graphics lighting.md)
 *   --json                   machine-readable report
 *
 * Exit codes: 0 = no FAIL (PASS/WAIVED/SKIP), 1 = at least one FAIL,
 *             2 = usage or IO error.
 */
import { readFileSync } from 'node:fs';
import { inflateSync } from 'node:zlib';

// ---------------------------------------------------------------- PNG decode
function decodePng(buf) {
    const sig = [137, 80, 78, 71, 13, 10, 26, 10];
    for (let i = 0; i < 8; i++) if (buf[i] !== sig[i]) throw new Error('not a PNG file');
    let off = 8;
    let width = 0, height = 0, bitDepth = 0, colorType = 0, interlace = 0;
    const idat = [];
    while (off < buf.length) {
        const len = buf.readUInt32BE(off);
        const type = buf.toString('ascii', off + 4, off + 8);
        const data = buf.subarray(off + 8, off + 8 + len);
        if (type === 'IHDR') {
            width = data.readUInt32BE(0);
            height = data.readUInt32BE(4);
            bitDepth = data[8];
            colorType = data[9];
            interlace = data[12];
        } else if (type === 'IDAT') {
            idat.push(data);
        } else if (type === 'IEND') {
            break;
        }
        off += 12 + len;
    }
    if (interlace !== 0) throw new Error('interlaced PNG not supported; re-capture non-interlaced');
    if (bitDepth !== 8 && bitDepth !== 16) throw new Error(`unsupported PNG bit depth ${bitDepth}`);
    const channels = { 0: 1, 2: 3, 4: 2, 6: 4 }[colorType];
    if (!channels) throw new Error(`unsupported PNG color type ${colorType} (palette PNGs: re-capture as RGB)`);
    const bytesPerSample = bitDepth / 8;
    const bpp = channels * bytesPerSample; // bytes per pixel (filter unit)
    const stride = width * bpp;
    const raw = inflateSync(Buffer.concat(idat));
    const out = Buffer.alloc(height * stride);
    let p = 0;
    for (let y = 0; y < height; y++) {
        const filter = raw[p++];
        const row = raw.subarray(p, p + stride);
        p += stride;
        const prev = y > 0 ? out.subarray((y - 1) * stride, y * stride) : null;
        const cur = out.subarray(y * stride, (y + 1) * stride);
        for (let x = 0; x < stride; x++) {
            const a = x >= bpp ? cur[x - bpp] : 0;
            const b = prev ? prev[x] : 0;
            const c = prev && x >= bpp ? prev[x - bpp] : 0;
            let v = row[x];
            if (filter === 1) v = (v + a) & 0xff;
            else if (filter === 2) v = (v + b) & 0xff;
            else if (filter === 3) v = (v + ((a + b) >> 1)) & 0xff;
            else if (filter === 4) {
                const pa = Math.abs(b - c), pb = Math.abs(a - c), pc = Math.abs(a + b - 2 * c);
                v = (v + (pa <= pb && pa <= pc ? a : pb <= pc ? b : c)) & 0xff;
            } else if (filter !== 0) {
                throw new Error(`unknown PNG filter ${filter}`);
            }
            cur[x] = v;
        }
    }
    // Normalize to RGB bytes.
    const rgb = new Uint8Array(width * height * 3);
    for (let i = 0; i < width * height; i++) {
        const s = i * bpp;
        if (colorType === 0 || colorType === 4) {
            rgb[i * 3] = rgb[i * 3 + 1] = rgb[i * 3 + 2] = out[s];
        } else {
            rgb[i * 3] = out[s];
            rgb[i * 3 + 1] = out[s + bytesPerSample];
            rgb[i * 3 + 2] = out[s + 2 * bytesPerSample];
        }
    }
    return { width, height, rgb };
}

// ------------------------------------------------------------------- metrics
function overexposureMetrics(img, nearWhiteLevel) {
    const { width: w, height: h, rgb } = img;
    const n = w * h;
    const mask = new Uint8Array(n);
    let nearWhite = 0;
    let lumSum = 0;
    for (let i = 0; i < n; i++) {
        const r = rgb[i * 3], g = rgb[i * 3 + 1], b = rgb[i * 3 + 2];
        lumSum += 0.2126 * r + 0.7152 * g + 0.0722 * b;
        if (r >= nearWhiteLevel && g >= nearWhiteLevel && b >= nearWhiteLevel) {
            nearWhite++;
            mask[i] = 1;
        }
    }
    // Largest 4-connected near-white component (the white pool).
    const seen = new Uint8Array(n);
    const stack = [];
    let best = 0;
    for (let i = 0; i < n; i++) {
        if (!mask[i] || seen[i]) continue;
        let size = 0;
        stack.length = 0;
        stack.push(i);
        seen[i] = 1;
        while (stack.length) {
            const j = stack.pop();
            size++;
            const x = j % w;
            if (x > 0 && mask[j - 1] && !seen[j - 1]) { seen[j - 1] = 1; stack.push(j - 1); }
            if (x < w - 1 && mask[j + 1] && !seen[j + 1]) { seen[j + 1] = 1; stack.push(j + 1); }
            if (j >= w && mask[j - w] && !seen[j - w]) { seen[j - w] = 1; stack.push(j - w); }
            if (j < n - w && mask[j + w] && !seen[j + w]) { seen[j + w] = 1; stack.push(j + w); }
        }
        if (size > best) best = size;
    }
    return {
        meanLuminance: lumSum / n,
        nearWhitePct: (nearWhite / n) * 100,
        largestBlobPct: (best / n) * 100,
    };
}

function edgeBorderRuns(img, cfg) {
    // A HUD panel/button clipped by (or inside the safe margin of) the
    // frame edge leaves its vertical border inside the outer columns:
    // a long vertical run of horizontal gradient within outerCols px of
    // the edge, inside a HUD band. Calibrated 2026-12-14: clipped frames
    // run 27-80px, good frames 0-1px (see references/quality-gates.md).
    // An earlier boundary-pair method false-fired on buttons sitting
    // inside the margin; this method measures the border position itself.
    const { width: w, height: h, rgb } = img;
    const px = (x, y) => {
        const i = (y * w + x) * 3;
        return [rgb[i], rgb[i + 1], rgb[i + 2]];
    };
    const diff = (a, b) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]);
    const bands = [
        [0, Math.floor(h * cfg.topBandFrac)],
        [Math.floor(h * (1 - cfg.bottomBandFrac)), h],
    ];
    const findings = [];
    for (const side of ['left', 'right']) {
        const cols = [];
        for (let i = 1; i <= cfg.outerCols; i++) cols.push(side === 'left' ? i : w - 1 - i);
        let best = 0;
        let bestCol = null;
        for (const x of cols) {
            if (x < 1 || x >= w) continue;
            let run = 0;
            for (const [y0, y1] of bands) {
                run = 0;
                for (let y = y0; y < y1; y++) {
                    if (diff(px(x, y), px(x - 1, y)) > cfg.boundaryDiff) {
                        run++;
                        if (run > best) { best = run; bestCol = x; }
                    } else {
                        run = 0;
                    }
                }
            }
        }
        if (best >= cfg.minBorderRunPx) {
            findings.push({ side, column: bestCol, runPx: best });
        }
    }
    return findings;
}

function lightingReportMetrics(img) {
    // Luminance distribution over the world region (top 16% HUD band and
    // bottom 6% excluded). Report-only drift detector for same-camera
    // before/after comparisons; NOT a quality threshold. Calibrated
    // 2026-12-14: run1-run4 (all Light 3.5) vs hero game.png overlap on
    // every statistic here (e.g. IQR run4 0.156 > hero 0.127), so gating
    // on them would false-fire and false-pass. See lighting.md.
    const { width: w, height: h, rgb } = img;
    const y0 = Math.floor(h * 0.16);
    const y1 = Math.floor(h * 0.94);
    const hist = new Uint32Array(256);
    let n = 0;
    let sum = 0;
    let dark = 0;
    let hi = 0;
    for (let y = y0; y < y1; y++) {
        for (let x = 0; x < w; x++) {
            const i = (y * w + x) * 3;
            const lum = 0.2126 * rgb[i] + 0.7152 * rgb[i + 1] + 0.0722 * rgb[i + 2];
            hist[Math.min(255, Math.round(lum))]++;
            sum += lum;
            n++;
            if (lum < 0.08 * 255) dark++;
            if (lum >= 0.55 * 255 && lum < 0.85 * 255) hi++;
        }
    }
    const pct = (q) => {
        let acc = 0;
        for (let v = 0; v < 256; v++) {
            acc += hist[v];
            if (acc >= q * n) return v / 255;
        }
        return 1;
    };
    const p25 = pct(0.25);
    const p75 = pct(0.75);
    return {
        mean: sum / n / 255,
        p5: pct(0.05),
        p25,
        p50: pct(0.5),
        p75,
        p95: pct(0.95),
        iqr: p75 - p25,
        darkPct: (dark / n) * 100,
        hiPct: (hi / n) * 100,
    };
}

// ---------------------------------------------------------------------- main
const DEFAULTS = {
    overexposure: { nearWhiteLevel: 245, maxNearWhitePct: 1.0, maxBlobPct: 0.5 },
    edge: { topBandFrac: 0.32, bottomBandFrac: 0.18, boundaryDiff: 90, outerCols: 10, minBorderRunPx: 12, safeMarginPx: 8 },
    budget: { drawCount: null, triangles: null, textures: null },
};

function parseArgs(argv) {
    const args = { files: [], waivers: {}, only: null, json: false, lightingReport: false };
    for (let i = 0; i < argv.length; i++) {
        const a = argv[i];
        const next = () => {
            if (i + 1 >= argv.length) throw new Error(`${a} needs a value`);
            return argv[++i];
        };
        if (a === '--config') args.config = next();
        else if (a === '--snapshot') args.snapshot = next();
        else if (a === '--budget-draw') args.budgetDraw = Number(next());
        else if (a === '--budget-triangles') args.budgetTriangles = Number(next());
        else if (a === '--budget-textures') args.budgetTextures = Number(next());
        else if (a === '--draw-count') args.drawCount = Number(next());
        else if (a === '--viewport') args.viewport = next();
        else if (a === '--only') args.only = next().split(',').map((s) => s.trim());
        else if (a === '--waive') {
            const v = next();
            const idx = v.indexOf(':');
            if (idx < 0) throw new Error('--waive expects <gate:reason>');
            args.waivers[v.slice(0, idx)] = v.slice(idx + 1);
        } else if (a === '--json') args.json = true;
        else if (a === '--lighting-report') args.lightingReport = true;
        else if (a.startsWith('--')) throw new Error(`unknown option ${a}`);
        else args.files.push(a);
    }
    return args;
}

function main() {
    const args = parseArgs(process.argv.slice(2));
    if (!args.files.length && !args.snapshot && args.drawCount === undefined) {
        console.error('usage: quality-gates.mjs <shot.png> [...] [--config f] [--snapshot f] [--budget-draw n] [--waive gate:reason] [--json]');
        process.exit(2);
    }
    const cfg = JSON.parse(JSON.stringify(DEFAULTS));
    let configWaivers = {};
    if (args.config) {
        const user = JSON.parse(readFileSync(args.config, 'utf8'));
        for (const gate of ['overexposure', 'edge', 'budget']) {
            if (user[gate]) Object.assign(cfg[gate], user[gate]);
        }
        configWaivers = user.waivers || {};
    }
    const waivers = { ...configWaivers, ...args.waivers };
    if (args.budgetDraw !== undefined) cfg.budget.drawCount = args.budgetDraw;
    if (args.budgetTriangles !== undefined) cfg.budget.triangles = args.budgetTriangles;
    if (args.budgetTextures !== undefined) cfg.budget.textures = args.budgetTextures;

    let snapshot = null;
    if (args.snapshot) {
        const parsed = JSON.parse(readFileSync(args.snapshot, 'utf8'));
        snapshot = parsed.snapshot && typeof parsed.snapshot === 'object' ? parsed.snapshot : parsed;
    }

    const enabled = (gate) => !args.only || args.only.includes(gate);
    const results = [];
    const record = (gate, target, status, detail, measured) => {
        let final = status;
        if (status === 'FAIL' && waivers[gate]) final = 'WAIVED';
        results.push({ gate, target, status: final, detail, measured, waiver: final === 'WAIVED' ? waivers[gate] : undefined });
    };

    for (const file of args.files) {
        const img = decodePng(readFileSync(file));
        if (enabled('overexposure')) {
            const m = overexposureMetrics(img, cfg.overexposure.nearWhiteLevel);
            const fail = m.nearWhitePct > cfg.overexposure.maxNearWhitePct || m.largestBlobPct > cfg.overexposure.maxBlobPct;
            record('overexposure', file, fail ? 'FAIL' : 'PASS',
                `near-white ${m.nearWhitePct.toFixed(2)}% (max ${cfg.overexposure.maxNearWhitePct}%), largest white blob ${m.largestBlobPct.toFixed(2)}% (max ${cfg.overexposure.maxBlobPct}%), mean luminance ${m.meanLuminance.toFixed(1)}`,
                m);
        }
        if (enabled('edge')) {
            const findings = edgeBorderRuns(img, cfg.edge);
            record('edge', file, findings.length ? 'FAIL' : 'PASS',
                findings.length
                    ? `vertical HUD border inside outer ${cfg.edge.outerCols}px: ${findings.map((f) => `${f.side} column x=${f.column} run ${f.runPx}px`).join('; ')} — HUD element clipped or inside the safe margin`
                    : 'no vertical HUD border inside the outer edge columns in HUD bands',
                { findings });
        }
        if (args.lightingReport) {
            const m = lightingReportMetrics(img);
            record('lighting-report', file, 'REPORT',
                `mean ${m.mean.toFixed(3)}, p5 ${m.p5.toFixed(3)}, p50 ${m.p50.toFixed(3)}, p95 ${m.p95.toFixed(3)}, IQR ${m.iqr.toFixed(3)}, dark<0.08 ${m.darkPct.toFixed(1)}%, hi 0.55-0.85 ${m.hiPct.toFixed(1)}% (report only, no threshold — see lighting.md calibration)`,
                m);
        }
    }

    // Exact safe-area method: snapshot().uiRects in CSS pixels, origin top-left.
    if (enabled('edge') && snapshot && Array.isArray(snapshot.uiRects)) {
        let vp = snapshot.viewport;
        if (!vp && args.viewport) {
            const [w, h] = args.viewport.split('x').map(Number);
            vp = { w, h };
        }
        if (!vp) {
            record('edge', 'uiRects', 'FAIL', 'snapshot.uiRects present but no viewport (snapshot.viewport or --viewport WxH)', {});
        } else {
            const m = cfg.edge.safeMarginPx;
            const bad = snapshot.uiRects.filter((r) => r.x < m || r.y < m || r.x + r.w > vp.w - m || r.y + r.h > vp.h - m);
            record('edge', 'uiRects', bad.length ? 'FAIL' : 'PASS',
                bad.length
                    ? `UI rects outside ${m}px safe margin of ${vp.w}x${vp.h}: ${bad.map((r) => `${r.id || '?'} [${r.x},${r.y},${r.w}x${r.h}]`).join('; ')}`
                    : `${snapshot.uiRects.length} UI rects inside ${m}px safe margin of ${vp.w}x${vp.h}`,
                { rects: snapshot.uiRects, viewport: vp });
        }
    }

    if (enabled('budget')) {
        const measured = {
            drawCount: args.drawCount !== undefined ? args.drawCount : snapshot?.drawCount,
            triangles: snapshot?.triangles,
            textures: snapshot?.textures,
        };
        const checks = [
            ['drawCount', 'draw calls'],
            ['triangles', 'triangles'],
            ['textures', 'textures'],
        ];
        let anyBudget = false;
        for (const [key, label] of checks) {
            const budget = cfg.budget[key];
            if (budget === null || budget === undefined) continue;
            anyBudget = true;
            const value = measured[key];
            if (value === undefined || value === null) {
                record('budget', key, 'FAIL', `${label} budget ${budget} set but no measured value (snapshot.${key} or --draw-count) — unmeasured is not within budget`, { budget });
            } else {
                record('budget', key, value > budget ? 'FAIL' : 'PASS',
                    `${label} ${value} vs budget ${budget}${value > budget ? ` (over by ${value - budget})` : ''}`,
                    { value, budget });
            }
        }
        if (!anyBudget) {
            record('budget', '-', 'SKIP', 'no budget configured (--budget-draw or config budget); set one from the StyleRecipe Performance slot', {});
        }
    }

    const failed = results.filter((r) => r.status === 'FAIL');
    if (args.json) {
        console.log(JSON.stringify({ results, verdict: failed.length ? 'FAIL' : 'PASS' }, null, 2));
    } else {
        for (const r of results) {
            console.log(`${r.status.padEnd(6)} [${r.gate}] ${r.target}: ${r.detail}${r.waiver ? ` (waived: ${r.waiver})` : ''}`);
        }
        const counts = {};
        for (const r of results) counts[r.status] = (counts[r.status] || 0) + 1;
        console.log(`quality-gates: ${Object.entries(counts).map(([k, v]) => `${v} ${k}`).join(', ')}`);
    }
    process.exit(failed.length ? 1 : 0);
}

try {
    main();
} catch (e) {
    console.error(`quality-gates error: ${e.message}`);
    process.exit(2);
}
