#!/usr/bin/env node
// Quick core checks that gate every pull request and release (owner decision, 2026-12-06:
// quicker releases, fewer tests per release). The complete suite (`npm test` and
// `npm run test:browser`) runs every night in the `nightly` workflow instead.
//
// Core = the fast unit tests, a launch and main-feature browser smoke set, plus the slower
// tests for the areas a change touches (files changed since --base, default origin/main).
// Usage: node scripts/core-checks.cjs [--base <git ref or sha>] [--list]
const fs = require('node:fs'), path = require('node:path'), {spawnSync, execFileSync} = require('node:child_process');
const ROOT = path.resolve(__dirname, '..');
process.chdir(ROOT);

// Unit tests (tests/*-tests.cjs) left out of the core set: they take over a minute together.
const SLOW_UNIT = ['tests/diagram-tests.cjs', 'tests/diagram-variety-tests.cjs'];
// Browser smoke set: app launch, navigation, updater, main pages. Each takes a few seconds.
const CORE_BROWSER = [
  'tests/navigation-browser.cjs', 'tests/updates-browser.cjs', 'tests/polish-browser.cjs',
  'tests/recent-files-browser.cjs', 'tests/cisco-3650-browser.cjs', 'tests/report-summary-browser.cjs',
  'tests/site-overview-browser.cjs', 'tests/site-map-links-browser.cjs', 'tests/site-map-features-browser.cjs',
  'tests/migration-browser.cjs', 'tests/ui-pickers-browser.cjs',
];
// Slower tests and the files whose changes call for them (prefix match on changed paths).
const DIAGRAM = ['webview/diagram.js', 'webview/stencils.js', 'webview/hardware.js', 'webview/nds_faceplates.js',
  'webview/nds_engine.js', 'webview/site_map.js', 'scripts/sync-nds-'];
const AREAS = [
  {files: DIAGRAM, tests: ['tests/diagram-tests.cjs', 'tests/diagram-variety-tests.cjs', 'tests/nds-diagram-browser.cjs',
    'tests/diagram-config-browser.cjs', 'tests/diagram-defaults-browser.cjs', 'tests/diagram-vendors-browser.cjs',
    'tests/diagram-lines-browser.cjs', 'tests/diagram-arrange-browser.cjs', 'tests/diagram-hardware-browser.cjs']},
  {files: ['webview/comparison', 'webview/change_summary.js'], tests: ['tests/comparison-browser.cjs']},
  {files: ['webview/search_', 'webview/global_search.js'], tests: ['tests/search-browser.cjs']},
  {files: ['webview/evidence.js', 'webview/site_overview.js', 'tests/xlsx-writer.cjs'], tests: ['tests/supplementary-browser.cjs']},
];

function arg(name) { const i = process.argv.indexOf(name); return i > 0 ? process.argv[i + 1] : undefined; }

function changedFiles(base) {
  if (!base || /^0+$/.test(base)) return null;
  const git = (...a) => execFileSync('git', a, {encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore']});
  try { git('cat-file', '-e', base + '^{commit}'); } catch { try { git('fetch', '--depth=1', 'origin', base); } catch { return null; } }
  try { return git('diff', '--name-only', base, 'HEAD').split('\n').filter(Boolean); } catch { return null; }
}

function plan(changed) {
  const unit = fs.readdirSync('tests').filter(n => n.endsWith('-tests.cjs')).sort().map(n => 'tests/' + n)
    .filter(f => !SLOW_UNIT.includes(f));
  const extra = new Set();
  for (const area of AREAS) {
    // Unknown change set (no base to compare with): run every area, like the full suite.
    if (!changed || changed.some(f => area.files.some(p => f.startsWith(p)))) area.tests.forEach(t => extra.add(t));
  }
  // A changed test file always runs.
  for (const f of changed || []) if (/^tests\/.*-(tests|browser)\.cjs$/.test(f) && fs.existsSync(f)) extra.add(f);
  const all = [...unit, ...CORE_BROWSER];
  for (const t of extra) if (!all.includes(t)) all.push(t);
  return all;
}

const base = arg('--base') || 'origin/main';
const changed = changedFiles(base);
const tests = plan(changed);
const missing = [...SLOW_UNIT, ...CORE_BROWSER, ...AREAS.flatMap(a => a.tests)].filter(f => !fs.existsSync(f));
if (missing.length) { console.error('core-checks: listed tests not found: ' + missing.join(', ')); process.exit(1); }
console.log(changed ? `core-checks: ${changed.length} file(s) changed since ${base}` : `core-checks: no change list for ${base}; running every area`);
if (process.argv.includes('--list')) { console.log(tests.join('\n')); process.exit(0); }
for (const t of tests) {
  const started = Date.now();
  const r = spawnSync(process.execPath, [t], {stdio: 'inherit'});
  console.log(`core-checks: ${t} ${r.status === 0 ? 'passed' : 'FAILED'} in ${((Date.now() - started) / 1000).toFixed(1)} s`);
  if (r.status !== 0) process.exit(r.status || 1);
}
console.log(`core-checks: ${tests.length} test files passed`);
