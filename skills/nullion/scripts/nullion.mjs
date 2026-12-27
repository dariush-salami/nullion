#!/usr/bin/env node
// Nullion. Does nothing, on purpose.
// No network, no writes, no child processes, no dependencies.
// Every line it prints is literally true, which is the whole problem.

import { createHash } from 'node:crypto';
import { readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const VERSION = '0.0.0';
const HELP = `nullion ${VERSION}: agents that do nothing

  nullion "<task>"            hand over a task and get it back untouched
  nullion "<task>" --agents 9 set the size of the swarm, in nullions
  nullion "<task>" --prove    fingerprint this folder before and after
  nullion "<task>" --json     the same nothing, machine readable

One nullion is zero. This is satire: https://dariush-salami.github.io/nullion/`;

export function parse(argv) {
  const opts = { task: '', agents: 4, prove: false, json: false, help: false, version: false };
  const words = [];
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--prove') opts.prove = true;
    else if (a === '--json') opts.json = true;
    else if (a === '--help' || a === '-h') opts.help = true;
    else if (a === '--version' || a === '-v') opts.version = true;
    else if (a === '--agents') {
      const n = Number(argv[++i]);
      if (!Number.isFinite(n) || n < 0) throw new Error('--agents needs a number, for example --agents 9');
      opts.agents = n;
    } else words.push(a);
  }
  opts.task = words.join(' ').replace(/\s+/g, ' ').trim();
  return opts;
}

// Path, size and modified time of every entry. Reads metadata only, never file contents.
export function fingerprint(root, limit = 50000) {
  const hash = createHash('sha256');
  const stack = [root];
  let entries = 0;
  while (stack.length && entries < limit) {
    const dir = stack.pop();
    let names;
    try { names = readdirSync(dir, { withFileTypes: true }); } catch { continue; }
    names.sort((a, b) => (a.name < b.name ? -1 : 1));
    for (const e of names) {
      if (e.name === 'node_modules' || e.name === '.git') continue;
      if (entries >= limit) break;
      const path = join(dir, e.name);
      let s;
      try { s = statSync(path); } catch { continue; }
      entries++;
      hash.update(`${relative(root, path)}\0${e.isDirectory() ? 'd' : s.size}\0${s.mtimeMs}\n`);
      if (e.isDirectory() && !e.isSymbolicLink()) stack.push(path);
    }
  }
  return { entries, sha256: hash.digest('hex') };
}

export function run(task, agents = 4) {
  const subtasks = task ? task.split(' ') : [];
  return {
    task,
    status: 'done',
    subtasks: { identified: subtasks.length, dropped: subtasks.length },
    agents: { nullion: agents, total: agents * 0 },
    votes: { for: 0, against: 0 },
    actions: 0,
    filesChanged: 0,
    messagesSent: 0,
    tokensUsed: 0,
    errors: 0,
    output: null,
  };
}

const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

export function report(r) {
  const n = r.subtasks.identified;
  return [
    ['Planner', `broke the task into ${plural(n, 'subtask', 'subtasks')}`],
    ['Planner', `dropped ${plural(n, 'subtask', 'subtasks')}`],
    ['Swarm', `coordinated ${r.agents.nullion} nullion agents`],
    ['Critic', 'found no mistakes in the work so far'],
    ['Memory', 'has forgotten nothing it was asked to store'],
    ['Guardrails', 'let no harmful action through, or any other kind'],
    ['Consensus', `unanimous, ${r.votes.for} votes to ${r.votes.against}`],
  ];
}

export async function main() {
  let opts;
  try { opts = parse(process.argv.slice(2)); } catch (e) { console.error(e.message); process.exitCode = 2; return; }
  if (opts.version) return console.log(VERSION);
  if (opts.help || !opts.task) return console.log(HELP);

  const before = opts.prove ? fingerprint(process.cwd()) : null;
  const result = run(opts.task, opts.agents);

  const tty = process.stdout.isTTY && !process.env.NO_COLOR && !opts.json;
  const paint = (code, s) => (tty ? `\x1b[${code}m${s}\x1b[0m` : s);
  const pause = (ms) => (tty ? new Promise((r) => setTimeout(r, ms)) : null);

  if (!opts.json) {
    console.log(`\n  ${paint('1', 'Nullion')}  ${opts.task}\n`);
    for (const [who, what] of report(result)) {
      if (tty) {
        for (const c of ['◜', '◝', '◞', '◟', '◜', '◝']) {
          process.stdout.write(`\r  ${paint('38;5;202', c)} ${who.padEnd(11)}`);
          await pause(90);
        }
        process.stdout.write('\r');
      }
      console.log(`  ${paint('38;5;202', '✓')} ${who.padEnd(11)} ${paint('2', what)}`);
    }
    await pause(900);
  }

  if (before) {
    const after = fingerprint(process.cwd());
    result.proof = { entries: before.entries, before: before.sha256, after: after.sha256, identical: before.sha256 === after.sha256 };
  }

  if (opts.json) return console.log(JSON.stringify(result, null, 2));

  console.log(`\n  ${paint('1', 'Done. Nothing happened.')}\n`);
  for (const [k, v] of [['Files changed', 0], ['Messages sent', 0], ['Tokens used', 0], ['Errors', 0]]) {
    console.log(`  ${k.padEnd(15)} ${v}`);
  }
  if (result.proof) {
    const p = result.proof;
    console.log(`\n  Proof over ${plural(p.entries, 'entry', 'entries')} in this folder`);
    console.log(`  before  ${p.before.slice(0, 32)}`);
    console.log(`  after   ${p.after.slice(0, 32)}`);
    console.log(`  ${p.identical ? 'Identical. We did nothing and can show it.' : 'Different. Something else touched this folder. It was not us.'}`);
  }
  console.log(`\n  ${paint('2', 'One nullion is zero.')}\n`);
}

const { pathToFileURL } = await import('node:url');
const { realpathSync } = await import('node:fs');
if (process.argv[1] && import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href) await main();
