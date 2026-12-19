import { defineConfig } from '@playwright/test';
import { existsSync, readdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

/**
 * Headless browser resolution (see cocosair-game-qa browser-resolution):
 *   1. $CHROME_PATH / $PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH override
 *      (set but missing = config error, fail fast with the path named)
 *   2. Playwright browser cache (~/.cache/ms-playwright and OS equivalents)
 *   3. Host-provisioned headless shell (~/workspace/.verify/... on agent VMs)
 *   4. System Chrome/Chromium install paths
 *   5. @sparticuz/chromium if installed (dynamic import, async)
 *   6. none found -> warn with every path tried, let Playwright resolve its
 *      own browser (which errors readably if it was never downloaded)
 * Note: some sandboxes policy-block launching the system browser even
 * though the file exists. If launch is denied, point CHROME_PATH at a
 * browser that works (e.g. the host-provisioned shell).
 */
function resolveExecutablePath(): string | { tried: string[] } {
    const tried: string[] = [];

    const override = process.env.CHROME_PATH || process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH;
    if (override) {
        if (!existsSync(override)) {
            throw new Error(
                `[browser-resolution] CHROME_PATH is set to "${override}" but that file does not exist. ` +
                    'Fix the path or unset it to use the fallback chain.',
            );
        }
        return override;
    }
    tried.push('$CHROME_PATH (unset)');

    const cacheRoots = [
        process.env.PLAYWRIGHT_BROWSERS_PATH,
        join(homedir(), '.cache', 'ms-playwright'),
        join(homedir(), 'Library', 'Caches', 'ms-playwright'),
        process.env.LOCALAPPDATA ? join(process.env.LOCALAPPDATA, 'ms-playwright') : undefined,
    ].filter((p): p is string => Boolean(p));
    const cacheRelPaths = [
        join('chrome-linux', 'chrome'),
        join('chrome-linux', 'headless_shell'),
        join('chrome-mac', 'Chromium.app', 'Contents', 'MacOS', 'Chromium'),
        join('chrome-win', 'chrome.exe'),
    ];
    for (const root of cacheRoots) {
        tried.push(root);
        if (!existsSync(root)) continue;
        for (const entry of readdirSync(root)) {
            if (!entry.startsWith('chromium')) continue;
            for (const rel of cacheRelPaths) {
                const candidate = join(root, entry, rel);
                if (existsSync(candidate)) return candidate;
            }
        }
    }

    const hostProvisioned = [
        join(homedir(), 'workspace', '.verify', 'chrome-headless-shell-linux64', 'chrome-headless-shell'),
        join(homedir(), 'workspace', '.verify', 'chrome-headless-shell'),
    ];
    for (const candidate of hostProvisioned) {
        tried.push(candidate);
        if (existsSync(candidate)) return candidate;
    }

    const systemPaths = [
        '/usr/bin/chromium',
        '/usr/bin/chromium-browser',
        '/usr/bin/google-chrome',
        '/usr/bin/google-chrome-stable',
        '/opt/google/chrome/chrome',
        '/snap/bin/chromium',
        '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
        '/Applications/Chromium.app/Contents/MacOS/Chromium',
        'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
        'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    ];
    for (const candidate of systemPaths) {
        tried.push(candidate);
        if (existsSync(candidate)) return candidate;
    }

    return { tried };
}

async function resolveWithPackage(): Promise<string | undefined> {
    const sync = resolveExecutablePath();
    if (typeof sync === 'string') return sync;
    try {
        // Optional self-contained browser package; only if the project
        // installed it as a devDependency. Absence is normal, not an error.
        const specifier = '@sparticuz/chromium';
        const mod = (await import(/* @vite-ignore */ specifier)) as {
            default: { executablePath: () => Promise<string> };
        };
        return await mod.default.executablePath();
    } catch {
        /* fall through to warning */
    }
    const tried = sync.tried;
    console.warn(
        '[browser-resolution] No headless browser found via override/cache/system paths. Tried:\n  ' +
            tried.join('\n  ') +
            '\nFalling back to Playwright\'s own browser. If that was never downloaded, either run ' +
            '`npx playwright install chromium`, set CHROME_PATH to a launchable Chrome/Chromium, ' +
            'or use a self-contained package such as @sparticuz/chromium (see cocosair-game-qa ' +
            'browser-resolution). Until one works, headless QA rungs are BLOCKED, not skipped.',
    );
    return undefined;
}

const executablePath = await resolveWithPackage();

// Same port variables as vite.config.ts. Parallel runs (multiple agents,
// eval scenarios) must each set a distinct PORT, e.g.:
//   PORT=5191 npx playwright test
const port = Number(process.env.COCOSAIR_GAME_PORT ?? process.env.PORT ?? 5188);
const baseURL = `http://127.0.0.1:${port}`;

export default defineConfig({
    testDir: './tests',
    timeout: 60_000,
    use: {
        baseURL,
        viewport: { width: 1280, height: 800 },
        launchOptions: executablePath ? { executablePath } : {},
    },
    webServer: {
        command: 'npm run build && npm run preview',
        url: baseURL,
        env: { PORT: String(port) },
        // An explicitly chosen port means "this run owns its server":
        // never reuse whatever another parallel run left listening there.
        reuseExistingServer: !process.env.CI && !process.env.PORT && !process.env.COCOSAIR_GAME_PORT,
        timeout: 180_000,
    },
});
