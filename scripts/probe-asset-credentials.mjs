#!/usr/bin/env node
/**
 * Probe optional asset-generation credentials.
 *
 * Prints one line per environment variable: NAME=SET or NAME=MISSING.
 * Values are never printed, logged, or written anywhere. A variable that
 * is present but empty or whitespace-only counts as MISSING.
 *
 * The generator skills (cocosair-game-gen-3d / -image / -audio) run this
 * before deciding between the provider route and the procedural fallback.
 * Missing credentials are a normal state, not an error: exit code is 0
 * either way so callers branch on the output, not on failure.
 *
 * Usage: node scripts/probe-asset-credentials.mjs
 */
const KEYS = ['TRIPO_API_KEY', 'GEMINI_API_KEY', 'ELEVENLABS_API_KEY'];

for (const key of KEYS) {
    const value = process.env[key];
    const set = typeof value === 'string' && value.trim().length > 0;
    console.log(`${key}=${set ? 'SET' : 'MISSING'}`);
}
