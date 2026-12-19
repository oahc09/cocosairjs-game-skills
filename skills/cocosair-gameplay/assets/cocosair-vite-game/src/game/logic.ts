/**
 * Star Catcher — pure game logic. Zero engine imports.
 *
 * Architecture contract (see cocosair-gameplay skill):
 * - This layer owns every rule: spawning, movement, collision, score, lives,
 *   win/lose, pause. It never touches Node/Sprite/Label.
 * - The view layer only mirrors `items`/`playerX` onto nodes and forwards
 *   input into `cmd` / `pointerTargetX`.
 * - Fixed timestep (1/60) + seeded RNG make a run fully reproducible:
 *   same seed + same inputs => same snapshot, which the QA hooks rely on.
 */

export type GameState = 'menu' | 'playing' | 'paused' | 'won' | 'over';
export type ItemKind = 'star' | 'meteor';

export interface FallingItem {
    id: number;
    kind: ItemKind;
    x: number; // design-space x, origin at field center
    y: number; // design-space y, origin at field center, up is positive
    vy: number; // fall speed, units per second (positive number, moves down)
    active: boolean;
}

export const FIELD_W = 960;
export const FIELD_H = 640;
export const PLAYER_Y = -FIELD_H / 2 + 64;
export const PLAYER_HALF_W = 56;
export const ITEM_R = 22;
export const FIXED_DT = 1 / 60;
export const WIN_SCORE = 200;
export const START_LIVES = 3;

const PLAYER_SPEED = 520; // units per second
const SPAWN_INTERVAL_STEPS = 42; // one item every 0.7 s
const METEOR_RATIO = 0.28;
const POOL_SIZE = 24;

/** mulberry32: tiny deterministic PRNG, identical across JS engines. */
export function mulberry32(seed: number): () => number {
    let a = seed >>> 0;
    return () => {
        a = (a + 0x6d2b79f5) >>> 0;
        let t = a;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

export class StarCatcherGame {
    state: GameState = 'menu';
    score = 0;
    lives = START_LIVES;
    caught = 0;
    hitByMeteor = 0;
    missed = 0;
    steps = 0;
    seed = 1;
    playerX = 0;
    /** Keyboard command: -1 left, 0 idle, 1 right. Written by the view layer. */
    cmd = 0;
    /** Pointer target x in design space, or null when not dragging. */
    pointerTargetX: number | null = null;
    items: FallingItem[] = [];
    /** Events from the most recent step, for view-layer feedback (floaters, squash). */
    lastEvents: { type: 'catch' | 'hit' | 'miss'; x: number; y: number }[] = [];

    private rng: () => number = mulberry32(1);
    private spawnCountdown = 0;
    private nextId = 1;

    constructor() {
        for (let i = 0; i < POOL_SIZE; i++) {
            this.items.push({ id: 0, kind: 'star', x: 0, y: 0, vy: 0, active: false });
        }
    }

    /** Reset to a fresh run. Same seed always reproduces the same item sequence. */
    reset(seed = 1): void {
        this.seed = seed;
        this.rng = mulberry32(seed);
        this.state = 'playing';
        this.score = 0;
        this.lives = START_LIVES;
        this.caught = 0;
        this.hitByMeteor = 0;
        this.missed = 0;
        this.steps = 0;
        this.playerX = 0;
        this.cmd = 0;
        this.pointerTargetX = null;
        this.spawnCountdown = 0;
        this.nextId = 1;
        this.lastEvents = [];
        for (const item of this.items) item.active = false;
    }

    toMenu(): void {
        this.state = 'menu';
        for (const item of this.items) item.active = false;
    }

    togglePause(): void {
        if (this.state === 'playing') this.state = 'paused';
        else if (this.state === 'paused') this.state = 'playing';
    }

    /** Advance exactly one fixed step. No-op unless playing. */
    step(): void {
        this.lastEvents = [];
        if (this.state !== 'playing') return;
        this.steps++;

        // Player movement: pointer drag wins over keyboard while active.
        const bound = FIELD_W / 2 - PLAYER_HALF_W;
        if (this.pointerTargetX !== null) {
            const dx = this.pointerTargetX - this.playerX;
            const maxMove = PLAYER_SPEED * 1.6 * FIXED_DT;
            this.playerX += Math.max(-maxMove, Math.min(maxMove, dx));
        } else if (this.cmd !== 0) {
            this.playerX += this.cmd * PLAYER_SPEED * FIXED_DT;
        }
        this.playerX = Math.max(-bound, Math.min(bound, this.playerX));

        // Spawning from the pool; never allocates after construction.
        if (--this.spawnCountdown <= 0) {
            this.spawnCountdown = SPAWN_INTERVAL_STEPS;
            const slot = this.items.find((i) => !i.active);
            if (slot) {
                slot.id = this.nextId++;
                slot.kind = this.rng() < METEOR_RATIO ? 'meteor' : 'star';
                slot.x = (this.rng() * 2 - 1) * (FIELD_W / 2 - 40);
                slot.y = FIELD_H / 2 + ITEM_R;
                slot.vy = 210 + this.rng() * 140 + Math.min(120, this.steps / 60);
                slot.active = true;
            }
        }

        // Falling + collision against the catcher band.
        for (const item of this.items) {
            if (!item.active) continue;
            item.y -= item.vy * FIXED_DT;
            const inBand = Math.abs(item.y - PLAYER_Y) <= ITEM_R + 18;
            const overPlayer = Math.abs(item.x - this.playerX) <= PLAYER_HALF_W;
            if (inBand && overPlayer) {
                item.active = false;
                if (item.kind === 'star') {
                    this.score += 10;
                    this.caught++;
                    this.lastEvents.push({ type: 'catch', x: item.x, y: item.y });
                    if (this.score >= WIN_SCORE) this.state = 'won';
                } else {
                    this.lives--;
                    this.hitByMeteor++;
                    this.lastEvents.push({ type: 'hit', x: item.x, y: item.y });
                    if (this.lives <= 0) this.state = 'over';
                }
            } else if (item.y < -FIELD_H / 2 - ITEM_R) {
                item.active = false;
                if (item.kind === 'star') {
                    this.missed++;
                    this.lastEvents.push({ type: 'miss', x: item.x, y: item.y });
                }
            }
        }
    }

    /** JSON-serializable state for test hooks and bot playtests. */
    snapshot(): Record<string, unknown> {
        return {
            state: this.state,
            seed: this.seed,
            steps: this.steps,
            score: this.score,
            lives: this.lives,
            caught: this.caught,
            hitByMeteor: this.hitByMeteor,
            missed: this.missed,
            playerX: Math.round(this.playerX * 1000) / 1000,
            activeItems: this.items
                .filter((i) => i.active)
                .map((i) => ({
                    id: i.id,
                    kind: i.kind,
                    x: Math.round(i.x * 1000) / 1000,
                    y: Math.round(i.y * 1000) / 1000,
                })),
        };
    }
}
