import { test, expect } from '@playwright/test';

/**
 * Smoke + determinism checks driven through the test-hook contract:
 * window.__COCOSAIR_GAME_TEST_HOOKS__ = { ready, reset(seed), step(n), snapshot(), state }
 */

type Hooks = {
    ready: boolean;
    reset: (seed?: number) => void;
    step: (n?: number) => void;
    snapshot: () => Record<string, unknown>;
    state: string;
};

declare global {
    interface Window {
        __COCOSAIR_GAME_TEST_HOOKS__?: Hooks;
    }
}

test('boots without page errors and renders non-blank pixels', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(String(e)));
    await page.goto('/');
    await page.waitForFunction(() => window.__COCOSAIR_GAME_TEST_HOOKS__?.ready === true);
    await page.waitForTimeout(800);

    // Canvas pixel check: sample the screenshot, require color diversity.
    const shot = await page.screenshot();
    const distinct = await page.evaluate(async (b64) => {
        const img = new Image();
        img.src = 'data:image/png;base64,' + b64;
        await img.decode();
        const cvs = document.createElement('canvas');
        cvs.width = img.width;
        cvs.height = img.height;
        const ctx = cvs.getContext('2d')!;
        ctx.drawImage(img, 0, 0);
        const data = ctx.getImageData(0, 0, cvs.width, cvs.height).data;
        const colors = new Set<string>();
        for (let i = 0; i < data.length; i += 4 * 997) {
            colors.add(data[i] + ',' + data[i + 1] + ',' + data[i + 2]);
        }
        return colors.size;
    }, shot.toString('base64'));
    expect(distinct).toBeGreaterThan(8);
    expect(errors).toEqual([]);
});

test('same seed reproduces the same run (deterministic hooks)', async ({ page }) => {
    await page.goto('/');
    await page.waitForFunction(() => window.__COCOSAIR_GAME_TEST_HOOKS__?.ready === true);
    const [a, b] = await page.evaluate(() => {
        const hooks = window.__COCOSAIR_GAME_TEST_HOOKS__!;
        hooks.reset(424242);
        hooks.step(600);
        const first = hooks.snapshot();
        hooks.reset(424242);
        hooks.step(600);
        const second = hooks.snapshot();
        return [first, second];
    });
    expect(b).toEqual(a);
    expect(a.state).toBe('playing');
});

test('quality-gate contract: uiRects inside safe margin, drawCount in budget', async ({ page }) => {
    await page.goto('/');
    await page.waitForFunction(() => window.__COCOSAIR_GAME_TEST_HOOKS__?.ready === true);
    const snap = await page.evaluate(() => window.__COCOSAIR_GAME_TEST_HOOKS__!.snapshot());
    const viewport = snap.viewport as { w: number; h: number };
    const rects = snap.uiRects as Array<{ id: string; x: number; y: number; w: number; h: number }>;
    expect(rects.length).toBeGreaterThan(0);
    for (const r of rects) {
        expect(r.x, r.id).toBeGreaterThanOrEqual(8);
        expect(r.y, r.id).toBeGreaterThanOrEqual(8);
        expect(r.x + r.w, r.id).toBeLessThanOrEqual(viewport.w - 8);
        expect(r.y + r.h, r.id).toBeLessThanOrEqual(viewport.h - 8);
    }
    // Budget from the recipe Performance slot; keep in sync with it.
    // Full gate run (overexposure/edge/budget on screenshots):
    //   node <qa-skill>/scripts/quality-gates.mjs evidence/playing.png \
    //     --snapshot evidence/snapshot.json --budget-draw 120
    expect(snap.drawCount as number).toBeLessThanOrEqual(120);
});

test('keyboard input moves the player', async ({ page }) => {
    await page.goto('/');
    await page.waitForFunction(() => window.__COCOSAIR_GAME_TEST_HOOKS__?.ready === true);
    await page.evaluate(() => window.__COCOSAIR_GAME_TEST_HOOKS__!.reset(7));
    const before = await page.evaluate(
        () => window.__COCOSAIR_GAME_TEST_HOOKS__!.snapshot().playerX as number,
    );
    // Engine keyboard input needs canvas focus first (verified headless).
    await page.mouse.click(640, 400);
    await page.keyboard.down('ArrowRight');
    await page.waitForTimeout(500);
    await page.keyboard.up('ArrowRight');
    const after = await page.evaluate(
        () => window.__COCOSAIR_GAME_TEST_HOOKS__!.snapshot().playerX as number,
    );
    expect(after).toBeGreaterThan(before + 40);
});
