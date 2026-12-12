#!/usr/bin/env node
// sbp-scan: checks SBP-STUB markers in code against STUB-REGISTER.md.
// Standard Build Protocol (SBP). MIT License. Node 18+, no dependencies.
//
// Usage:
//   node scripts/sbp-scan.mjs [--root .] [--register STUB-REGISTER.md] [--config sbp.config.json] [--deploy]
//
// --deploy  also fail if any guards=yes stub is still open (SBP-5.8). Use it in every deploy job.
//
// Exit code 0 = clean, 1 = problems found, 2 = bad setup.

import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, relative, extname, sep } from 'node:path';

const args = process.argv.slice(2);
const opt = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
};

const root = opt('root', '.');
const deploy = args.includes('--deploy');
const registerPath = join(root, opt('register', 'STUB-REGISTER.md'));
const configPath = join(root, opt('config', 'sbp.config.json'));

const defaults = {
  include: ['.js', '.mjs', '.cjs', '.ts', '.tsx', '.jsx', '.py', '.ps1', '.cs', '.go', '.java', '.rb'],
  exclude: ['node_modules', '.git', 'dist', 'build', 'coverage', 'sbp-scan.mjs'],
  // Paths (prefixes, relative to root) that have been promoted to Final: no stubs allowed there.
  finalPaths: [],
  // Values a stub with guards=yes may return.
  safeReturns: ['deny', 'empty', 'error'],
  // Flag unmarked placeholders (bare TODO/FIXME, "not implemented") as problems.
  flagUnmarked: true,
  // Every guards=yes stub needs a test file that names its id (SBP-5.7).
  requireGuardTests: true,
  // A file is a test file if its path contains one of these.
  testPatterns: ['.test.', '.spec.', '/test/', '/tests/', '__tests__/'],
};

let config = { ...defaults };
if (existsSync(configPath)) {
  try {
    config = { ...defaults, ...JSON.parse(readFileSync(configPath, 'utf8')) };
  } catch (e) {
    console.error(`sbp-scan: can't read ${configPath}: ${e.message}`);
    process.exit(2);
  }
}

const REQUIRED = ['id', 'plan', 'tier', 'guards', 'returns', 'owner', 'replace-by'];
const TIERS = ['fast', 'medium', 'final'];
const MARKER = /SBP-STUB\s+(.+?)\s*(?:\*\/|-->|#>)?\s*$/;
const UNMARKED = /\b(TODO|FIXME|XXX)\b|not implemented|NotImplemented/i;

const problems = [];
const report = (file, line, msg) => problems.push(`${file}:${line}  ${msg}`);

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    if (config.exclude.includes(name)) continue;
    const full = join(dir, name);
    const st = statSync(full);
    if (st.isDirectory()) walk(full, out);
    else if (config.include.includes(extname(name))) out.push(full);
  }
  return out;
}

function parseFields(text) {
  const fields = {};
  for (const m of text.matchAll(/([a-z-]+)=(\S+)/g)) fields[m[1]] = m[2];
  return fields;
}

// 1. Markers in code. Test files are read for guard-test references instead.
const markers = new Map();
const testText = [];
const isTest = (rel) => config.testPatterns.some((p) => `/${rel}`.includes(p));
for (const file of walk(root)) {
  const rel = relative(root, file).split(sep).join('/');
  const body = readFileSync(file, 'utf8');
  if (isTest(rel)) { testText.push(body); continue; }
  const lines = body.split(/\r?\n/);
  lines.forEach((text, i) => {
    const ln = i + 1;
    const m = text.match(MARKER);
    if (m) {
      const f = parseFields(m[1]);
      const missing = REQUIRED.filter((k) => !f[k]);
      if (missing.length) return report(rel, ln, `marker is missing: ${missing.join(', ')}`);
      if (markers.has(f.id)) return report(rel, ln, `duplicate stub id ${f.id} (also ${markers.get(f.id).file})`);
      if (!TIERS.includes(f.tier)) report(rel, ln, `${f.id}: unknown tier "${f.tier}"`);
      if (f.tier === 'final') report(rel, ln, `${f.id}: a stub can't be tier=final`);
      if (f.guards === 'yes' && !config.safeReturns.includes(f.returns))
        report(rel, ln, `${f.id}: guards=yes must return ${config.safeReturns.join('/')}, not "${f.returns}"`);
      if (config.finalPaths.some((p) => rel.startsWith(p)))
        report(rel, ln, `${f.id}: stub inside a part promoted to Final (${rel})`);
      markers.set(f.id, { ...f, file: rel, line: ln });
      return;
    }
    if (config.flagUnmarked && UNMARKED.test(text) && !(lines[i - 1] || '').includes('SBP-STUB'))
      report(rel, ln, `unmarked placeholder: ${text.trim().slice(0, 80)}`);
  });
}

// 2. Register rows: | id | plan | file | tier | replaced by | status |
if (!existsSync(registerPath)) {
  console.error(`sbp-scan: register not found at ${registerPath}`);
  process.exit(2);
}
const rows = new Map();
for (const line of readFileSync(registerPath, 'utf8').split(/\r?\n/)) {
  const cells = line.split('|').map((c) => c.trim());
  if (cells.length < 7 || !/^STB-\d+$/.test(cells[1])) continue;
  const [, id, plan, file, tier, replacedBy, status] = cells;
  rows.set(id, { id, plan, file, tier, replacedBy, status: status.toLowerCase() });
}

// 3. Both ways.
for (const [id, m] of markers) {
  const r = rows.get(id);
  if (!r) { report(m.file, m.line, `${id}: no row in the register`); continue; }
  if (r.status !== 'open') report(m.file, m.line, `${id}: register says "${r.status}" but the marker is still in the code`);
  if (r.plan !== m.plan) report(m.file, m.line, `${id}: plan item differs (code ${m.plan}, register ${r.plan})`);
}
for (const [id, r] of rows) {
  if (r.status === 'open' && !markers.has(id))
    problems.push(`${relative(root, registerPath)}  ${id}: open in the register but no marker in the code`);
  if ((r.status === 'replaced' || r.status === 'removed') && !r.replacedBy)
    problems.push(`${relative(root, registerPath)}  ${id}: closed without saying what replaced or covers it`);
}

// 4. Guard tests and deploy check.
const allTests = testText.join('\n');
const guards = [...markers.values()].filter((m) => m.guards === 'yes');
for (const m of guards) {
  if (config.requireGuardTests && !new RegExp(`\\b${m.id}\\b`).test(allTests))
    report(m.file, m.line, `${m.id}: guards=yes but no test names it (SBP-5.7)`);
  if (deploy) report(m.file, m.line, `${m.id}: guard placeholder still open; no deploy (SBP-5.8)`);
}

const open = [...rows.values()].filter((r) => r.status === 'open').length;
if (problems.length) {
  console.log(`sbp-scan: ${problems.length} problem(s)\n`);
  for (const p of problems) console.log(`  ${p}`);
  process.exit(1);
}
console.log(`sbp-scan: clean. ${markers.size} marker(s), ${open} open register row(s), ${guards.length} guard(s) with tests.`);
