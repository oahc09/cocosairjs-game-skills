#!/usr/bin/env node
/**
 * Validate the cocosairjs-game-skills package.
 *
 * Checks:
 * - every skills/<name>/SKILL.md has the required frontmatter fields and
 *   name matches its directory;
 * - description stays within the host budget (<= 180 chars);
 * - relative Markdown links inside SKILL.md resolve to real files;
 * - engine subsystem skill names referenced in skill text exist in the
 *   engine checkout (pass --engine-skills <dir>, or set COCOSAIR_SKILLS_DIR;
 *   skipped with a notice when neither is given);
 * - the gameplay scaffold contains its key files;
 * - every skill ships agents/openai.yaml and the credential probe exists.
 *
 * Usage: node scripts/validate-skills.mjs [--engine-skills <dir>]
 */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const skillsDir = join(root, 'skills');

const argIdx = process.argv.indexOf('--engine-skills');
const engineSkillsDir =
    argIdx >= 0 ? process.argv[argIdx + 1] : process.env.COCOSAIR_SKILLS_DIR || null;

let failures = 0;
const fail = (msg) => {
    console.log('FAIL ' + msg);
    failures++;
};
const pass = (msg) => console.log('PASS ' + msg);

const REQUIRED_FIELDS = [
    'name',
    'description',
    'license',
    'compatibility',
    'allowed-tools',
    'when_to_use',
    'owns',
    'not_for',
    'layer',
];
const REQUIRED_METADATA = ['author', 'version', 'last-updated', 'description_zh'];

function parseFrontmatter(text) {
    const m = text.match(/^---\n([\s\S]*?)\n---\n/);
    if (!m) return null;
    const fields = {};
    const metadata = {};
    let inMetadata = false;
    for (const line of m[1].split('\n')) {
        const top = line.match(/^([A-Za-z_-]+):\s*(.*)$/);
        const nested = line.match(/^ {2}([A-Za-z_-]+):\s*(.*)$/);
        if (top) {
            inMetadata = top[1] === 'metadata';
            fields[top[1]] = top[2].replace(/^"|"$/g, '');
        } else if (nested && inMetadata) {
            metadata[nested[1]] = nested[2].replace(/^"|"$/g, '');
        }
    }
    return { fields, metadata, body: text.slice(m[0].length) };
}

const skillNames = readdirSync(skillsDir).filter((n) =>
    statSync(join(skillsDir, n)).isDirectory(),
);
if (skillNames.length === 0) fail('no skills found under skills/');

const referencedEngineSkills = new Set();

for (const name of skillNames) {
    const dir = join(skillsDir, name);
    const skillPath = join(dir, 'SKILL.md');
    if (!existsSync(skillPath)) {
        fail(`${name}: SKILL.md missing`);
        continue;
    }
    const text = readFileSync(skillPath, 'utf8');
    const fm = parseFrontmatter(text);
    if (!fm) {
        fail(`${name}: frontmatter not parseable`);
        continue;
    }
    for (const f of REQUIRED_FIELDS) {
        if (!(f in fm.fields)) fail(`${name}: frontmatter missing "${f}"`);
    }
    for (const f of REQUIRED_METADATA) {
        if (!(f in fm.metadata)) fail(`${name}: metadata missing "${f}"`);
    }
    if (fm.fields.name !== name) {
        fail(`${name}: frontmatter name "${fm.fields.name}" != directory`);
    }
    if ((fm.fields.description || '').length > 180) {
        fail(`${name}: description ${fm.fields.description.length} chars > 180`);
    }
    if (fm.fields.layer !== 'game-production') {
        fail(`${name}: layer is "${fm.fields.layer}", expected game-production`);
    }
    const lineCount = text.split('\n').length;
    if (lineCount > 140) fail(`${name}: SKILL.md ${lineCount} lines, keep detail in references/`);

    // Relative links must resolve.
    for (const m of fm.body.matchAll(/\]\(([^)]+)\)/g)) {
        const target = m[1].split('#')[0];
        if (!target || /^[a-z]+:/i.test(target)) continue;
        if (!existsSync(join(dir, target))) {
            fail(`${name}: broken relative link ${m[1]}`);
        }
    }

    // Collect engine skill references (cocosair-* that are not ours).
    const allText = [text];
    const refDir = join(dir, 'references');
    if (existsSync(refDir)) {
        for (const f of readdirSync(refDir)) {
            if (f.endsWith('.md')) allText.push(readFileSync(join(refDir, f), 'utf8'));
        }
    }
    for (const t of allText) {
        for (const m of t.matchAll(/\bcocosair-[a-z0-9-]+\b/g)) {
            // cocosair-vite-game is our scaffold asset, not an engine skill.
            if (!skillNames.includes(m[0]) && m[0] !== 'cocosair-vite-game') {
                referencedEngineSkills.add(m[0]);
            }
        }
    }
    if (!existsSync(join(dir, 'agents', 'openai.yaml'))) {
        fail(`${name}: agents/openai.yaml missing`);
    }
    pass(`${name}: frontmatter, links, size`);
}

// Engine skill references must exist in the engine checkout when provided.
if (engineSkillsDir) {
    if (!existsSync(engineSkillsDir)) {
        fail(`engine skills dir not found: ${engineSkillsDir}`);
    } else {
        for (const ref of [...referencedEngineSkills].sort()) {
            if (existsSync(join(engineSkillsDir, ref, 'SKILL.md'))) {
                pass(`engine skill reference exists: ${ref}`);
            } else {
                fail(`engine skill reference NOT found in checkout: ${ref}`);
            }
        }
    }
} else {
    console.log(
        `SKIP engine skill reference check (${referencedEngineSkills.size} referenced); ` +
            'pass --engine-skills <engine>/skills or set COCOSAIR_SKILLS_DIR to enable',
    );
}

// Scaffold key files.
const scaffold = join(skillsDir, 'cocosair-gameplay', 'assets', 'cocosair-vite-game');
const scaffoldFiles = [
    'package.json',
    'index.html',
    'vite.config.ts',
    'tsconfig.json',
    'tsconfig.local.json',
    'playwright.config.ts',
    'README.md',
    'src/main.ts',
    'src/game/logic.ts',
    'tests/smoke.spec.ts',
];
for (const f of scaffoldFiles) {
    if (existsSync(join(scaffold, f))) pass(`scaffold file: ${f}`);
    else fail(`scaffold file missing: ${f}`);
}

if (existsSync(join(root, 'scripts', 'probe-asset-credentials.mjs'))) {
    pass('credential probe script exists');
} else {
    fail('scripts/probe-asset-credentials.mjs missing');
}

console.log(failures === 0 ? 'VALIDATE_OK' : `VALIDATE_FAILURES=${failures}`);
process.exit(failures === 0 ? 0 : 1);
