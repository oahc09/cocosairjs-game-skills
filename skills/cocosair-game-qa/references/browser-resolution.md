# Resolving a headless browser

Rungs 3-6 of the ladder need a real browser binary. "Playwright is
installed" does not mean a browser is available: the npm package and the
browser download are separate, sandboxes may block the system Chrome, and
downloading a browser may need network or approval the run does not have.
Resolve the browser explicitly, in this order, and record which step won
(or that none did) in the evidence manifest.

## Resolution order

Try each step; stop at the first that launches. A path that exists but
fails to launch counts as a failed step — move on, do not retry it in a
loop.

1. **Explicit override** — `$CHROME_PATH` (or
   `$PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH`). If set, it must exist; a set
   but missing override is a configuration error, fail fast with the path
   named instead of silently falling through. This is also the escape
   hatch when step 2 or 3 finds a binary the environment blocks: point
   the override at the one that works.
2. **Playwright browser cache** — a previously downloaded browser under
   the Playwright cache (`~/.cache/ms-playwright` on Linux,
   `~/Library/Caches/ms-playwright` on macOS,
   `%LOCALAPPDATA%\ms-playwright` on Windows). Look for
   `chromium-*/chrome-linux/chrome`, `chromium_headless_shell-*/.../headless_shell`
   and the macOS/Windows equivalents. No download, no network: this is
   the cheapest reliable source when present.
3. **Host-provisioned headless shell** — many agent VMs pre-provision a
   `chrome-headless-shell` for exactly this purpose (on this class of
   host: `~/workspace/.verify/chrome-headless-shell-linux64/chrome-headless-shell`).
   Check workspace/host documentation for a provisioned browser before
   assuming none exists; a provisioned shell is usually the intended
   path when the system browser is policy-blocked.
4. **System Chrome/Chromium** — well-known install paths
   (`/usr/bin/chromium`, `/usr/bin/google-chrome`,
   `/Applications/Google Chrome.app/...`, `C:\Program Files\Google\Chrome\...`).
   Warning: some sandboxed/agent environments policy-block launching the
   system browser even though the file exists and is executable. The
   failure signal is a launch timeout or a permission/policy error from
   the launcher, not "file not found". When that happens this step has
   failed — record it and continue to step 5, do not burn rounds
   re-trying flags against a policy block.
5. **Self-contained browser package** — a dependency that ships its own
   Chromium binary, e.g. `@sparticuz/chromium`:
   `executablePath = await chromium.executablePath()` from that package,
   passed to `chromium.launch({ executablePath })` in playwright-core.
   This needs one `npm install` of the package (registry access), but no
   browser download and no system browser. It is a devDependency of the
   test setup only — never ship it in the game bundle, and note in the
   manifest that evidence was produced with it.
6. **Playwright's own download** — `npx playwright install chromium`.
   Only when network and any required approval are actually available.
   In restricted environments this is the step that hangs or is denied;
   check for that up front instead of discovering it after a long wait.

The scaffold's `playwright.config.ts` implements steps 1-5 as a
fallback chain (override, cache scan, host-provisioned shell, system
paths, then a dynamic `@sparticuz/chromium` import if that package is
installed) and prints every path it tried when none matched, so a
failure reads as a diagnosis, not a bare "Executable doesn't exist".

## When nothing resolves: BLOCKED, in writing

If every step fails, rungs 3-6 are BLOCKED. That is a reportable
result, not a reason to skip quietly or to shrink the ladder:

```text
rung3-6 BLOCKED: no launchable headless browser
  tried: CHROME_PATH unset; ms-playwright cache empty;
         /usr/bin/chromium exists but launch denied by environment policy;
         @sparticuz/chromium not installed, registry unreachable;
         playwright install requires approval not granted
  unblocks when: a browser binary is provided via CHROME_PATH,
         or registry access allows the self-contained package
```

Rules:

- Never report headless rungs as PASS, SKIP-folded-into-PASS, or omit
  them because the browser was missing. The denominator stays.
- Screenshots from an older build are not evidence for this build.
- A BLOCKED browser does not block rungs 1-2 or logic-layer tests;
  run everything that can run and label the rest.
- SwiftShader boot + stepped simulation is slow: a smoke test that boots
  the engine and steps thousands of fixed steps needs an explicit
  per-test timeout (e.g. `test.setTimeout(240_000)`); the 60s default
  expires mid-assertion and masquerades as a hooks/keyboard failure.
  Diagnose by driving the same steps interactively before touching game
  code (fresh coastal-TD run).
- Record the winning step and binary path in the evidence manifest
  (`browser: { source: "cache|system|override|package", path: "..." }`)
  so a later run can reproduce the setup instead of rediscovering it.
