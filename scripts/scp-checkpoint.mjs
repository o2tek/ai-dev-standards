#!/usr/bin/env node
// scp-checkpoint: prints the SCP checkpoint (SCP section 4) as Markdown, ready to paste into a work order.
// Read-only: it runs Git queries only, plus your baseline test command if you pass --tests.
//
// Usage:
//   node scripts/scp-checkpoint.mjs [--repo .] [--tier fast|medium|final] [--tests "npm test"] [--out checkpoint.md]
//
// Exit codes: 0 = complete checkpoint, 1 = checkpoint printed but something the tier needs is missing
// (baseline tests at Medium/Final, or a failing baseline), 2 = could not run (not a Git repository, bad option).

import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const args = process.argv.slice(2);
const opt = (name, def) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 && args[i + 1] !== undefined ? args[i + 1] : def;
};

const repo = resolve(opt('repo', '.'));
const tier = opt('tier', 'fast').toLowerCase();
const tests = opt('tests', '');
const out = opt('out', '');

if (!['fast', 'medium', 'final'].includes(tier)) {
  console.error(`scp-checkpoint: unknown tier "${tier}" (use fast, medium or final)`);
  process.exit(2);
}

const run = (cmd, argv) => {
  try {
    return execFileSync(cmd, argv, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trimEnd();
  } catch {
    return null;
  }
};
const git = (...argv) => run('git', ['-C', repo, ...argv]);

const top = git('rev-parse', '--show-toplevel');
if (!top) {
  console.error(`scp-checkpoint: ${repo} is not inside a Git repository`);
  process.exit(2);
}

const branch = git('branch', '--show-current') || '(detached HEAD)';
const head = git('rev-parse', 'HEAD') ?? '(no commits yet)';
const upstream = git('rev-parse', '--abbrev-ref', '--symbolic-full-name', '@{u}') ?? '(none)';
const status = git('status', '--short', '--untracked-files=all') ?? '';
const worktrees = parseWorktrees(git('worktree', 'list', '--porcelain') ?? '');
const instructionFiles = ['AGENTS.md', 'CLAUDE.md', 'PROJECT-PROFILE.md', '.github/copilot-instructions.md']
  .filter((f) => existsSync(join(top, f)));

function parseWorktrees(text) {
  const list = [];
  let cur = null;
  for (const line of text.split('\n')) {
    if (line.startsWith('worktree ')) {
      cur = { path: line.slice(9), head: '', branch: '(detached)' };
      list.push(cur);
    } else if (cur && line.startsWith('HEAD ')) {
      cur.head = line.slice(5, 17);
    } else if (cur && line.startsWith('branch ')) {
      cur.branch = line.slice(7).replace('refs/heads/', '');
    }
  }
  return list;
}

const lines = [];
const missing = [];
const fence = (body) => ['```text', body || '(empty)', '```'];

lines.push('## SCP checkpoint', '');
lines.push(`Taken: ${new Date().toISOString()} · Tier: ${tier}`, '');
lines.push('| Field | Value |', '| --- | --- |');
lines.push(`| Repository | ${top} |`);
lines.push(`| Branch | ${branch} |`);
lines.push(`| HEAD | ${head} |`);
lines.push(`| Upstream | ${upstream} |`);
lines.push(`| Instruction files | ${instructionFiles.length ? instructionFiles.join(', ') : '(none found)'} |`, '');

lines.push('### Status (untracked files included)', '', ...fence(status), '');
if (status) {
  lines.push('The working tree has changes. If you don\'t own them, leave them alone and start your own worktree from the approved commit (SCP section 4).', '');
}

lines.push('### Worktrees', '', '| Path | Branch | HEAD | Owner |', '| --- | --- | --- | --- |');
for (const w of worktrees) lines.push(`| ${w.path} | ${w.branch} | ${w.head} | (fill in) |`);
lines.push('');

if (tier !== 'fast') {
  lines.push('### Baseline tests', '');
  if (!tests) {
    lines.push(`Not run. SCP section 4 needs a baseline test result at ${tier} tier: pass --tests "<command>".`, '');
    missing.push('baseline tests');
  } else {
    const started = Date.now();
    const r = spawnSync(tests, { cwd: top, shell: true, encoding: 'utf8' });
    const secs = ((Date.now() - started) / 1000).toFixed(1);
    const output = `${r.stdout ?? ''}${r.stderr ?? ''}`.trimEnd().split('\n').slice(-15).join('\n');
    const code = r.status ?? `signal ${r.signal}`;
    lines.push(`Command: \`${tests}\` · Exit code: ${code} · Took: ${secs} s`, '', 'Last 15 lines:', '', ...fence(output), '');
    if (r.status !== 0) missing.push('a passing baseline (record it as a known failure, or fix the base first)');
  }
}

if (tier === 'final') {
  lines.push('### Toolchain', '', '| Tool | Version |', '| --- | --- |');
  lines.push(`| git | ${run('git', ['--version']) ?? '(not found)'} |`);
  lines.push(`| node | ${process.version} |`, '');
}

if (missing.length) lines.push(`**Incomplete for ${tier} tier:** ${missing.join('; ')}.`, '');

const text = lines.join('\n');
if (out) writeFileSync(out, text + '\n', 'utf8');
console.log(text);
process.exit(missing.length ? 1 : 0);
