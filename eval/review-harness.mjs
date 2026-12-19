// Independent eval review harness (reviewer-side, not shown to tested agents).
// Usage: node eval/review-harness.mjs <projectDir> <outPrefix> [port]
// Serves <projectDir>/dist, launches headless Chrome, checks pageerrors,
// test-hook determinism, step/input effects, and screenshots menu/playing/paused.
// Browser resolution: $CHROME_PATH, else @sparticuz/chromium from the
// project's node_modules, else Playwright's bundled chromium.
// playwright-core is resolved from the scaffold's node_modules in this repo.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { extname, join, normalize, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const pwCore = join(here, '../skills/cocosair-gameplay/assets/cocosair-vite-game/node_modules/playwright-core/index.mjs');
const { chromium } = await import(pwCore);

const [projectDir, outPrefix, portArg] = process.argv.slice(2);
const port = Number(portArg || 5317);
const root = join(projectDir, 'dist');
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.wasm': 'application/wasm', '.mp3': 'audio/mpeg', '.wav': 'audio/wav' };
const server = createServer(async (req, res) => {
    try {
        let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
        if (p === '/') p = '/index.html';
        const file = normalize(join(root, p));
        if (!file.startsWith(root)) { res.writeHead(403); return res.end(); }
        const data = await readFile(file);
        res.writeHead(200, { 'content-type': mime[extname(file)] || 'application/octet-stream' });
        res.end(data);
    } catch { res.writeHead(404); res.end('not found'); }
});
await new Promise(r => server.listen(port, '127.0.0.1', r));

let executablePath = process.env.CHROME_PATH || undefined;
if (!executablePath) {
    const sparticuzPath = join(projectDir, 'node_modules/@sparticuz/chromium/build/index.js');
    const altPath = join(homedirEval(), 'management-sim/node_modules/@sparticuz/chromium/build/index.js');
    for (const candidate of [sparticuzPath, altPath]) {
        if (existsSync(candidate)) {
            try {
                const sparticuz = (await import(candidate)).default;
                executablePath = await sparticuz.executablePath();
                break;
            } catch { /* fall through */ }
        }
    }
}
function homedirEval() {
    return join(process.env.HOME || '', 'workspace/cocosairjs-game-skills-eval');
}

const result = { projectDir, executablePath: executablePath || '(playwright default)', pageErrors: [], consoleErrors: [], hooks: null, determinism: null, stepChanges: null, keyboardChanges: null, screenshots: [] };
const browser = await chromium.launch({ executablePath, args: ['--no-sandbox', '--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
page.on('pageerror', e => result.pageErrors.push(String(e)));
page.on('console', m => { if (m.type() === 'error') result.consoleErrors.push(m.text()); });
await page.goto(`http://127.0.0.1:${port}/`, { waitUntil: 'load', timeout: 60000 });
await page.waitForTimeout(3500);
result.hooks = await page.evaluate(() => {
    const h = window.__COCOSAIR_GAME_TEST_HOOKS__;
    if (!h) return null;
    return { keys: Object.keys(h), ready: h.ready, state: (() => { try { return typeof h.state === 'function' ? h.state() : h.state; } catch (e) { return 'ERR ' + e; } })() };
});
await page.screenshot({ path: `${outPrefix}-menu.png` });
result.screenshots.push(`${outPrefix}-menu.png`);
if (result.hooks) {
    result.determinism = await page.evaluate(() => {
        const h = window.__COCOSAIR_GAME_TEST_HOOKS__;
        const snap = () => JSON.stringify(h.snapshot());
        h.reset(12345); const a = snap();
        h.reset(12345); const b = snap();
        h.reset(999); const c = snap();
        return { sameSeedEqual: a === b, diffSeedDiffers: a !== c, sample: a.slice(0, 400) };
    });
    result.stepChanges = await page.evaluate(() => {
        const h = window.__COCOSAIR_GAME_TEST_HOOKS__;
        h.reset(12345);
        const before = JSON.stringify(h.snapshot());
        h.step(120);
        const after = JSON.stringify(h.snapshot());
        return { changed: before !== after, after: after.slice(0, 400) };
    });
    await page.mouse.click(640, 400).catch(() => {});
    await page.keyboard.press('Enter').catch(() => {});
    await page.waitForTimeout(600);
    const snapBeforeKeys = await page.evaluate(() => JSON.stringify(window.__COCOSAIR_GAME_TEST_HOOKS__.snapshot()));
    for (const k of ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'a', 'd', 'w', ' ']) {
        await page.keyboard.down(k); await page.waitForTimeout(250); await page.keyboard.up(k);
    }
    await page.waitForTimeout(800);
    const snapAfterKeys = await page.evaluate(() => JSON.stringify(window.__COCOSAIR_GAME_TEST_HOOKS__.snapshot()));
    result.keyboardChanges = { changed: snapBeforeKeys !== snapAfterKeys, after: snapAfterKeys.slice(0, 400) };
    await page.screenshot({ path: `${outPrefix}-playing.png` });
    result.screenshots.push(`${outPrefix}-playing.png`);
    await page.keyboard.press('p').catch(() => {});
    await page.waitForTimeout(500);
    await page.screenshot({ path: `${outPrefix}-paused.png` });
    result.screenshots.push(`${outPrefix}-paused.png`);
    result.finalState = await page.evaluate(() => {
        const h = window.__COCOSAIR_GAME_TEST_HOOKS__;
        try { return typeof h.state === 'function' ? h.state() : h.state; } catch (e) { return 'ERR ' + e; }
    });
}
await browser.close();
server.close();
console.log(JSON.stringify(result, null, 2));
