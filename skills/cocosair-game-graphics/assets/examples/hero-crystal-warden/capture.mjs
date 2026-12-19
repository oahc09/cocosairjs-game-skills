// Capture the exact built example (dist/) at fixed 1280x800 frames.
// Usage: npm run build && npm run capture
// Browser resolution follows cocosair-game-qa browser-resolution:
// $CHROME_PATH, @sparticuz/chromium if installed, Playwright cache,
// host-provisioned shell, then system Chrome/Chromium.
import { createServer } from 'node:http';
import { existsSync, mkdirSync, readdirSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { homedir } from 'node:os';
import { dirname, extname, join, normalize, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, 'dist');
const previewDir = join(here, 'preview');
mkdirSync(previewDir, { recursive: true });

const playwrightCoreCandidates = [
    process.env.PLAYWRIGHT_CORE_PATH,
    join(here, '../../../../cocosair-gameplay/assets/cocosair-vite-game/node_modules/playwright-core/index.mjs'),
    join(here, 'node_modules/playwright-core/index.mjs'),
].filter(Boolean);
const playwrightCore = playwrightCoreCandidates.find((candidate) => existsSync(candidate));
if (!playwrightCore) {
    throw new Error(
        'playwright-core not found. Install dev dependencies in the gameplay scaffold or set PLAYWRIGHT_CORE_PATH.',
    );
}
const { chromium } = await import(playwrightCore);

async function resolveExecutablePath() {
    const tried = [];
    if (process.env.CHROME_PATH) {
        if (!existsSync(process.env.CHROME_PATH)) {
            throw new Error(`CHROME_PATH does not exist: ${process.env.CHROME_PATH}`);
        }
        return process.env.CHROME_PATH;
    }
    tried.push('$CHROME_PATH (unset)');

    const sparticuzCandidates = [
        join(here, 'node_modules/@sparticuz/chromium/build/index.js'),
        join(homedir(), 'workspace/cocosairjs-game-skills-eval/management-sim/node_modules/@sparticuz/chromium/build/index.js'),
        join(homedir(), 'workspace/cocosairjs-game-skills-eval/polished-collector-run2/node_modules/@sparticuz/chromium/build/index.js'),
    ];
    for (const candidate of sparticuzCandidates) {
        tried.push(candidate);
        if (!existsSync(candidate)) continue;
        try {
            const sparticuz = (await import(candidate)).default;
            return await sparticuz.executablePath();
        } catch {
            // Continue through the documented fallback chain.
        }
    }

    const cacheRoots = [
        process.env.PLAYWRIGHT_BROWSERS_PATH,
        join(homedir(), '.cache/ms-playwright'),
        join(homedir(), 'Library/Caches/ms-playwright'),
    ].filter(Boolean);
    for (const cacheRoot of cacheRoots) {
        tried.push(cacheRoot);
        if (!existsSync(cacheRoot)) continue;
        for (const entry of readdirSync(cacheRoot)) {
            if (!entry.startsWith('chromium')) continue;
            for (const rel of ['chrome-linux/chrome', 'chrome-linux/headless_shell']) {
                const candidate = join(cacheRoot, entry, rel);
                if (existsSync(candidate)) return candidate;
            }
        }
    }

    const fixedCandidates = [
        join(homedir(), 'workspace/.verify/chrome-headless-shell-linux64/chrome-headless-shell'),
        join(homedir(), 'workspace/.verify/chrome-headless-shell'),
        '/usr/bin/chromium',
        '/usr/bin/chromium-browser',
        '/usr/bin/google-chrome',
        '/usr/bin/google-chrome-stable',
        '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    ];
    for (const candidate of fixedCandidates) {
        tried.push(candidate);
        if (existsSync(candidate)) return candidate;
    }
    throw new Error(`No headless browser found. Tried:\n  ${tried.join('\n  ')}`);
}

const mime = {
    '.html': 'text/html',
    '.js': 'text/javascript',
    '.css': 'text/css',
    '.json': 'application/json',
    '.png': 'image/png',
    '.wasm': 'application/wasm',
};
const server = createServer(async (req, res) => {
    try {
        const url = new URL(req.url, 'http://127.0.0.1');
        let pathname = decodeURIComponent(url.pathname);
        if (pathname === '/') pathname = '/index.html';
        const file = normalize(join(root, pathname));
        if (!file.startsWith(root)) {
            res.writeHead(403);
            return res.end();
        }
        const data = await readFile(file);
        res.writeHead(200, { 'content-type': mime[extname(file)] || 'application/octet-stream' });
        res.end(data);
    } catch {
        res.writeHead(404);
        res.end('not found');
    }
});
await new Promise((resolveListen) => server.listen(0, '127.0.0.1', resolveListen));
const { port } = server.address();

const shots = [
    ['game', '?view=game'],
    ['close', '?view=close'],
    ['lighting-recipe', '?view=game&light=recipe'],
    ['lighting-flat', '?view=game&light=flat'],
    ['bypass-shadow', '?view=game&bypass=shadow'],
    ['bypass-texture', '?view=game&bypass=texture'],
    ['bypass-scale', '?view=game&bypass=scale'],
    ['bypass-depth', '?view=game&bypass=depth'],
];

const executablePath = await resolveExecutablePath();
const browser = await chromium.launch({
    executablePath,
    args: ['--no-sandbox', '--use-gl=swiftshader', '--enable-unsafe-swiftshader'],
});
const failures = [];
try {
    for (const [name, query] of shots) {
        const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
        const errors = [];
        page.on('pageerror', (error) => errors.push(String(error)));
        page.on('console', (message) => {
            if (message.type() === 'error') errors.push(message.text());
        });
        await page.goto(`http://127.0.0.1:${port}/${query}`, { waitUntil: 'load', timeout: 60000 });
        await page.waitForFunction(() => window.__COCOSAIR_GAME_TEST_HOOKS__?.ready === true, null, {
            timeout: 60000,
        });
        await page.waitForTimeout(900);
        const snapshot = await page.evaluate(() => window.__COCOSAIR_GAME_TEST_HOOKS__.snapshot());
        const path = join(previewDir, `${name}.png`);
        // Software rendering can take >30s per frame; the default
        // screenshot timeout is not a render failure.
        await page.screenshot({ path, timeout: 180000 });
        console.log(JSON.stringify({ name, path, snapshot, errors }));
        if (errors.length) failures.push(`${name}: ${errors.join(' | ')}`);
        await page.close();
    }
} finally {
    await browser.close();
    server.close();
}
if (failures.length) {
    console.error(`CAPTURE_FAILURES\n${failures.join('\n')}`);
    process.exit(1);
}
console.log('CAPTURE_OK');
