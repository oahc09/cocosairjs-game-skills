import { defineConfig } from 'vite';
import { resolve } from 'node:path';

// Two ways to resolve the engine (see README):
// 1. Tarball: cocosair.js installed into node_modules from a local .tgz.
// 2. Local checkout: set COCOSAIR_ENGINE_DIR to an engine checkout whose
//    build/cocosair.module.js exists; Vite aliases the import to it.
const engineDir = process.env.COCOSAIR_ENGINE_DIR;

// Port is env-configurable so parallel runs (multiple agents, CI shards,
// eval scenarios) do not collide on one fixed port:
//   PORT=5191 npm run dev        (or COCOSAIR_GAME_PORT=5191)
// playwright.config.ts reads the same variables.
const port = Number(process.env.COCOSAIR_GAME_PORT ?? process.env.PORT ?? 5188);
if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error(`[vite] Invalid port "${process.env.COCOSAIR_GAME_PORT ?? process.env.PORT}": expected 1-65535.`);
}

export default defineConfig({
    resolve: {
        alias: engineDir
            ? [{ find: /^cocosair\.js$/, replacement: resolve(engineDir, 'build/cocosair.module.js') }]
            : [],
    },
    build: { target: 'es2022', chunkSizeWarningLimit: 12000 },
    // Explicit IPv4 host: Vite's default bind can be IPv6-only, which makes
    // http://127.0.0.1:<port> unreachable for Playwright/headless checks.
    // strictPort: a taken port fails loudly instead of silently serving a
    // different game to the test harness; set PORT to run in parallel.
    server: { host: '127.0.0.1', port, strictPort: true },
    preview: { host: '127.0.0.1', port, strictPort: true },
});
