/**
 * Star Catcher — view layer.
 *
 * Mirrors the pure logic in ./game/logic.ts onto engine nodes. This file owns
 * presentation only: generated textures, HUD, buttons, input forwarding and
 * feedback effects. All rules live in the logic layer, so the deterministic
 * test hooks below can drive the game without rendering.
 */
import {
    createAirApp,
    Scene,
    Node,
    Sprite,
    Label,
    Button,
    Color,
    ImageAsset,
    Texture2D,
    SpriteFrame,
    createUICanvas,
    spriteNode,
    labelNode,
    input,
    Input,
    KeyCode,
    NodeEventType,
    view,
    ResolutionPolicy,
} from 'cocosair.js';
import { StarCatcherGame, FIELD_W, FIELD_H, PLAYER_Y, FIXED_DT } from './game/logic';

declare global {
    interface Window {
        __COCOSAIR_GAME_TEST_HOOKS__?: {
            ready: boolean;
            reset: (seed?: number) => void;
            step: (n?: number) => void;
            snapshot: () => Record<string, unknown>;
            readonly state: string;
        };
    }
}

// ---------------------------------------------------------------- textures
// AIR has no image asset pipeline for code-first apps: generate textures at
// runtime (offscreen canvas -> ImageAsset -> Texture2D -> SpriteFrame).
function makeFrame(width: number, height: number, draw: (ctx: CanvasRenderingContext2D) => void): SpriteFrame {
    const cvs = document.createElement('canvas');
    cvs.width = width;
    cvs.height = height;
    const ctx = cvs.getContext('2d')!;
    draw(ctx);
    const tex = new Texture2D();
    tex.image = new ImageAsset(cvs);
    const frame = new SpriteFrame();
    frame.texture = tex;
    return frame;
}

function backgroundFrame(): SpriteFrame {
    return makeFrame(FIELD_W, FIELD_H, (ctx) => {
        const grad = ctx.createLinearGradient(0, 0, 0, FIELD_H);
        grad.addColorStop(0, '#101a3a');
        grad.addColorStop(1, '#1d2f5e');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, FIELD_W, FIELD_H);
        // Deterministic starfield dots (fixed seed, presentation only).
        let s = 1234567;
        const rand = () => ((s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
        ctx.fillStyle = 'rgba(255,255,255,0.55)';
        for (let i = 0; i < 140; i++) {
            const r = rand() * 1.8 + 0.4;
            ctx.beginPath();
            ctx.arc(rand() * FIELD_W, rand() * FIELD_H, r, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.fillStyle = '#0b1226';
        ctx.fillRect(0, FIELD_H - 40, FIELD_W, 40);
    });
}

function starFrame(): SpriteFrame {
    return makeFrame(64, 64, (ctx) => {
        ctx.translate(32, 32);
        ctx.beginPath();
        for (let i = 0; i < 10; i++) {
            const r = i % 2 === 0 ? 28 : 12;
            const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
            ctx[i === 0 ? 'moveTo' : 'lineTo'](Math.cos(a) * r, Math.sin(a) * r);
        }
        ctx.closePath();
        ctx.fillStyle = '#ffd94d';
        ctx.fill();
        ctx.strokeStyle = '#e8a91c';
        ctx.lineWidth = 3;
        ctx.stroke();
    });
}

function meteorFrame(): SpriteFrame {
    return makeFrame(64, 64, (ctx) => {
        ctx.beginPath();
        ctx.arc(32, 32, 24, 0, Math.PI * 2);
        ctx.fillStyle = '#8a5a44';
        ctx.fill();
        ctx.fillStyle = '#6e4530';
        for (const [x, y, r] of [[24, 26, 6], [40, 38, 8], [34, 20, 4]] as const) {
            ctx.beginPath();
            ctx.arc(x, y, r, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.strokeStyle = '#ff7a3c';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(32, 32, 26, Math.PI * 0.9, Math.PI * 1.7);
        ctx.stroke();
    });
}

function basketFrame(): SpriteFrame {
    return makeFrame(128, 64, (ctx) => {
        ctx.fillStyle = '#3fa7ff';
        ctx.beginPath();
        ctx.moveTo(6, 8);
        ctx.lineTo(122, 8);
        ctx.lineTo(106, 56);
        ctx.lineTo(22, 56);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#2b7fd4';
        ctx.fillRect(2, 2, 124, 12);
    });
}

function panelFrame(color: string): SpriteFrame {
    return makeFrame(32, 32, (ctx) => {
        ctx.fillStyle = color;
        ctx.fillRect(0, 0, 32, 32);
    });
}

/** Renderable-node count: the drawCount proxy for quality-gate budgets. */
function countRenderables(node: Node): number {
    let count = 0;
    const walk = (n: Node) => {
        if (!n.active) return;
        if (n.getComponent(Sprite) || n.getComponent(Label)) count++;
        for (const child of n.children) walk(child);
    };
    walk(node);
    return count;
}

// ------------------------------------------------------------------- setup
const game = new StarCatcherGame();
let seed = 20261212;

async function boot(): Promise<void> {
    const canvasEl = document.getElementById('GameCanvas') as HTMLCanvasElement;
    const app = await createAirApp({ canvas: canvasEl });
    view.setDesignResolutionSize(FIELD_W, FIELD_H, ResolutionPolicy.SHOW_ALL);
    const scene = new Scene('star-catcher');
    const root = createUICanvas(scene, 'UICanvas', { designWidth: FIELD_W, designHeight: FIELD_H });

    const bg = spriteNode(root, 'Background', { size: [FIELD_W, FIELD_H], position: [0, 0] });
    bg.getComponent(Sprite)!.spriteFrame = backgroundFrame();

    // Item pool nodes mirror logic items 1:1; no node churn during play.
    const frames = { star: starFrame(), meteor: meteorFrame() };
    const itemNodes = game.items.map((_, i) => {
        const n = spriteNode(root, 'Item' + i, { size: [48, 48], position: [0, FIELD_H] });
        n.active = false;
        return n;
    });

    const basket = spriteNode(root, 'Basket', { size: [112, 56], position: [0, PLAYER_Y] });
    basket.getComponent(Sprite)!.spriteFrame = basketFrame();

    // HUD
    const scoreLabel = labelNode(root, 'Score 0', 'Score', {
        fontSize: 30,
        position: [-FIELD_W / 2 + 110, FIELD_H / 2 - 34],
        color: Color.WHITE,
    }).getComponent(Label)!;
    const livesLabel = labelNode(root, 'Lives 3', 'Lives', {
        fontSize: 30,
        position: [-FIELD_W / 2 + 86, FIELD_H / 2 - 72],
        color: new Color(255, 150, 150, 255),
    }).getComponent(Label)!;

    const makeButton = (text: string, x: number, y: number, onClick: () => void): Node => {
        const btn = spriteNode(root, 'Btn-' + text, { size: [150, 52], position: [x, y] });
        btn.getComponent(Sprite)!.spriteFrame = panelFrame('#2b4a8f');
        btn.addComponent(Button);
        labelNode(btn, text, 'Text', { fontSize: 24, position: [0, 0], color: Color.WHITE });
        btn.on('click', onClick);
        // Press feedback on the same frame as the touch: squash, then release.
        const press = () => btn.setScale(0.92, 0.92, 1);
        const release = () => btn.setScale(1, 1, 1);
        btn.on(NodeEventType.TOUCH_START, press);
        btn.on(NodeEventType.MOUSE_DOWN, press);
        btn.on(NodeEventType.TOUCH_END, release);
        btn.on(NodeEventType.TOUCH_CANCEL, release);
        btn.on(NodeEventType.MOUSE_UP, release);
        return btn;
    };

    makeButton('Pause', FIELD_W / 2 - 180, FIELD_H / 2 - 40, () => game.togglePause());
    makeButton('Restart', FIELD_W / 2 - 180, FIELD_H / 2 - 104, () => game.reset(seed));

    // Center overlay for menu / paused / won / over.
    const overlay = spriteNode(root, 'Overlay', { size: [520, 320], position: [0, 0] });
    overlay.getComponent(Sprite)!.spriteFrame = panelFrame('rgba(13,20,44,0.92)');
    const overlayTitle = labelNode(overlay, 'Star Catcher', 'Title', {
        fontSize: 44,
        position: [0, 96],
        color: Color.WHITE,
    }).getComponent(Label)!;
    const overlayBody = labelNode(overlay, '', 'Body', {
        fontSize: 24,
        position: [0, 28],
        color: new Color(200, 215, 255, 255),
    }).getComponent(Label)!;
    const startBtn = makeButton('Start', 0, -84, () => {
        if (game.state === 'paused') game.togglePause();
        else game.reset(seed);
    });
    overlay.addChild(startBtn);
    startBtn.setPosition(0, -84, 0);

    // Floating reward text pool.
    const floaters = Array.from({ length: 8 }, (_, i) => {
        const node = labelNode(root, '', 'Floater' + i, { fontSize: 28, position: [0, 0], color: Color.WHITE });
        node.active = false;
        return { node, label: node.getComponent(Label)!, life: 0, x: 0, y: 0 };
    });
    const spawnFloater = (text: string, x: number, y: number, color: Color) => {
        const f = floaters.find((v) => v.life <= 0) ?? floaters[0];
        f.life = 0.9;
        f.x = x;
        f.y = y;
        f.label.string = text;
        f.label.color = color;
        f.node.active = true;
        f.node.setPosition(x, y, 0);
    };

    // ---------------------------------------------------------------- input
    const held = new Set<number>();
    const applyCmd = () => {
        const left = held.has(KeyCode.ARROW_LEFT) || held.has(KeyCode.KEY_A);
        const right = held.has(KeyCode.ARROW_RIGHT) || held.has(KeyCode.KEY_D);
        game.cmd = left === right ? 0 : left ? -1 : 1;
    };
    input.on(Input.EventType.KEY_DOWN, (e: { keyCode: number }) => {
        held.add(e.keyCode);
        applyCmd();
        if (e.keyCode === KeyCode.KEY_P) game.togglePause();
        if (e.keyCode === KeyCode.KEY_R) game.reset(seed);
        if (e.keyCode === KeyCode.SPACE && game.state !== 'playing' && game.state !== 'paused') {
            game.reset(seed);
        }
    });
    input.on(Input.EventType.KEY_UP, (e: { keyCode: number }) => {
        held.delete(e.keyCode);
        applyCmd();
    });

    // Pointer drag: convert client coords through the canvas's actual CSS box.
    // (CSS-compressed canvases are a classic click-offset trap; never assume
    // client pixels equal design units.)
    const toDesignX = (clientX: number): number => {
        const rect = canvasEl.getBoundingClientRect();
        const ratio = FIELD_W / FIELD_H;
        const viewW = Math.min(rect.width, rect.height * ratio);
        const offsetX = rect.left + (rect.width - viewW) / 2;
        return ((clientX - offsetX) / viewW) * FIELD_W - FIELD_W / 2;
    };
    let dragging = false;
    canvasEl.addEventListener('pointerdown', (e) => {
        dragging = true;
        game.pointerTargetX = toDesignX(e.clientX);
    });
    canvasEl.addEventListener('pointermove', (e) => {
        if (dragging) game.pointerTargetX = toDesignX(e.clientX);
    });
    const endDrag = () => {
        dragging = false;
        game.pointerTargetX = null;
    };
    canvasEl.addEventListener('pointerup', endDrag);
    canvasEl.addEventListener('pointercancel', endDrag);

    // ----------------------------------------------------------------- sync
    let basketSquash = 0;
    const sync = () => {
        basket.setPosition(game.playerX, PLAYER_Y, 0);
        const sq = basketSquash > 0 ? 1 - 0.18 * Math.sin((basketSquash / 0.18) * Math.PI) : 1;
        basket.setScale(2 - sq, sq, 1);
        game.items.forEach((item, i) => {
            const node = itemNodes[i];
            node.active = item.active;
            if (item.active) {
                node.setPosition(item.x, item.y, 0);
                const sprite = node.getComponent(Sprite)!;
                const want = frames[item.kind];
                if (sprite.spriteFrame !== want) sprite.spriteFrame = want;
                if (item.kind === 'star') node.setRotationFromEuler(0, 0, (game.steps * 2 + item.id * 40) % 360);
            }
        });
        scoreLabel.string = 'Score ' + game.score + ' / 200';
        livesLabel.string = 'Lives ' + game.lives;
        const showOverlay = game.state !== 'playing';
        overlay.active = showOverlay;
        if (showOverlay) {
            const copy: Record<string, [string, string]> = {
                menu: ['Star Catcher', 'Catch stars (+10), dodge meteors.\nReach 200 to win. Arrows / A,D / drag.'],
                paused: ['Paused', 'Press P or Start to resume.'],
                won: ['You Win!', 'Score ' + game.score + ' — press Start to play again.'],
                over: ['Game Over', 'Score ' + game.score + ' — press Start to retry.'],
            };
            const [title, body] = copy[game.state] ?? copy.menu;
            overlayTitle.string = title;
            overlayBody.string = body;
        }
    };

    const consumeEvents = () => {
        // Cap feedback per call: a test-hook step burst must not stack floaters.
        for (const ev of game.lastEvents.slice(-2)) {
            if (ev.type === 'catch') {
                spawnFloater('+10', ev.x, ev.y + 30, new Color(255, 217, 77, 255));
                basketSquash = 0.18;
            } else if (ev.type === 'hit') {
                spawnFloater('-1 LIFE', ev.x, ev.y + 30, new Color(255, 110, 90, 255));
                basketSquash = 0.18;
            }
        }
    };

    // ------------------------------------------------------------- main loop
    let last = performance.now();
    let accumulator = 0;
    const frame = (now: number) => {
        requestAnimationFrame(frame);
        const dt = Math.min(0.1, (now - last) / 1000);
        last = now;
        accumulator += dt;
        while (accumulator >= FIXED_DT) {
            game.step();
            consumeEvents();
            accumulator -= FIXED_DT;
        }
        if (basketSquash > 0) basketSquash -= dt;
        for (const f of floaters) {
            if (f.life > 0) {
                f.life -= dt;
                f.y += 46 * dt;
                f.node.setPosition(f.x, f.y, 0);
                if (f.life <= 0) f.node.active = false;
            }
        }
        sync();
    };

    app.run(scene);
    sync();
    requestAnimationFrame(frame);

    // ------------------------------------------------------------ test hooks
    window.__COCOSAIR_GAME_TEST_HOOKS__ = {
        ready: true,
        reset: (s?: number) => {
            if (typeof s === 'number') seed = s;
            game.reset(seed);
            sync();
        },
        step: (n = 1) => {
            // Bulk stepping is for logic, not feedback: only surface the
            // final step's events so floaters do not stack up.
            for (let i = 0; i < n; i++) game.step();
            consumeEvents();
            sync();
        },
        snapshot: () => ({
            ...game.snapshot(),
            // Quality-gate contract (cocosair-game-qa quality-gates):
            // uiRects in design pixels, origin top-left, asserted inside
            // the safe margin; drawCount is a renderable-node proxy (the
            // engine's device.numDrawCalls is not a public export).
            viewport: { w: FIELD_W, h: FIELD_H },
            uiRects: [
                { id: 'score', x: 24, y: 16, w: 220, h: 36 },
                { id: 'lives', x: 24, y: 54, w: 160, h: 36 },
                { id: 'pause', x: FIELD_W - 180 - 75, y: 14, w: 150, h: 52 },
                { id: 'restart', x: FIELD_W - 180 - 75, y: 78, w: 150, h: 52 },
                ...(game.state !== 'playing'
                    ? [{ id: 'overlay', x: FIELD_W / 2 - 260, y: FIELD_H / 2 - 160, w: 520, h: 320 }]
                    : []),
            ],
            drawCount: countRenderables(root),
        }),
        get state() {
            return game.state;
        },
    };
}

boot().catch((err) => {
    // Startup failure must be visible, never a silent blank screen.
    const el = document.getElementById('boot-error');
    if (el) {
        el.style.display = 'block';
        el.textContent = 'Failed to start: ' + (err instanceof Error ? err.message : String(err));
    }
    console.error(err);
});
