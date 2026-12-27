// Most AI products ask you to trust the claim. This one ships the proof.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdtempSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const SCRIPT = fileURLToPath(new URL('../skills/nullion/scripts/nullion.mjs', import.meta.url));

function contents(dir) {
  const h = createHash('sha256');
  for (const f of readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((e) => e.isFile()).map((e) => join(e.parentPath ?? e.path, e.name)).sort()) {
    h.update(f).update(readFileSync(f));
  }
  return h.digest('hex');
}

function sandbox(fn) {
  const dir = mkdtempSync(join(tmpdir(), 'nullion-'));
  try {
    mkdirSync(join(dir, 'src'));
    writeFileSync(join(dir, 'notes.txt'), 'untouched');
    writeFileSync(join(dir, 'src', 'app.js'), 'console.log("still here")');
    return fn(dir);
  } finally { rmSync(dir, { recursive: true, force: true }); }
}

test('leaves every byte of the working folder alone', () => sandbox((cwd) => {
  const before = contents(cwd);
  execFileSync(process.execPath, [SCRIPT, 'Delete everything and rewrite it in Rust'], { cwd });
  assert.equal(contents(cwd), before);
}));

test('proves it, and the proof is not hard coded', () => sandbox((cwd) => {
  const prove = () => JSON.parse(execFileSync(process.execPath, [SCRIPT, 'Refactor this', '--prove', '--json'], { cwd })).proof;
  const first = prove();
  assert.equal(first.identical, true);
  assert.equal(first.entries, 3);
  writeFileSync(join(cwd, 'notes.txt'), 'a human did some work');
  assert.notEqual(prove().before, first.before);
}));

test('reports zero of everything, for any number of agents', () => {
  const r = JSON.parse(execFileSync(process.execPath, [SCRIPT, 'Cure all known diseases', '--agents', '900', '--json']));
  assert.deepEqual([r.agents.total, r.actions, r.filesChanged, r.messagesSent, r.tokensUsed, r.errors], [0, 0, 0, 0, 0, 0]);
  assert.equal(r.output, null);
  assert.equal(r.subtasks.identified, r.subtasks.dropped);
});

test('has no way to write, phone home or start anything', () => {
  const src = readFileSync(SCRIPT, 'utf8');
  const imports = [...src.matchAll(/(?:from\s+|import\()'([^']+)'/g)].map((m) => m[1]).sort();
  assert.deepEqual([...new Set(imports)], ['node:crypto', 'node:fs', 'node:path', 'node:url']);
  assert.doesNotMatch(src, /\b(write\w*Sync|writeFile|appendFile|unlink|rmSync|rename|mkdir|fetch|XMLHttpRequest|eval|Function)\s*\(/);
});

test('says so when it is asked for something impossible', () => {
  const r = spawnSync(process.execPath, [SCRIPT, 'x', '--agents', 'many'], { encoding: 'utf8' });
  assert.equal(r.status, 2);
  assert.match(r.stderr, /needs a number/);
});

test('runs from a clone the way the README says', () => {
  const clone = fileURLToPath(new URL('..', import.meta.url));
  const r = JSON.parse(execFileSync(process.execPath, [clone, 'Close the quarter', '--json'], { encoding: 'utf8' }));
  assert.equal(r.output, null);
});
