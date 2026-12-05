/**
 * The draw check's own planted failures (tools/perf/drawcheck.mjs, ENG-REDS, 2026-12-04). REL-W3 found the gate printing PASS, EXIT 0
 * for `DRAWCHECK_SCENARIOS=9-9-nosuch`: the harness played nothing, wrote two empty result files, and the judge passed what it was
 * handed. The gate now fails (exit 2) when it holds fewer scenario x orientation results than it was asked for.
 *
 * Each case hands the REAL drawcheck.mjs a saved results folder (DRAWCHECK_RESULTS: the judge alone, seconds, nothing played):
 *   (control) every asked scenario answered in both orientations, under every limit: PASS, exit 0;
 *   (unknown scenario) asked for one, none answered: exit 2, the scenario named, never PASS;
 *   (one dropped) asked for two, one answered sideways only: exit 2, the missing scenario x orientation named;
 *   (answered twice) a scenario answered twice cannot hide a missing one: exit 2.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const TOOL = path.join(HERE, 'drawcheck.mjs');

/** a played scenario that breaks no limit: one spot, one quiet frame */
const played = (scenario, orient) => ({
  scenario, orient, spots: [{ x: 100, canvas: '400x880' }], sites: [], errors: [],
  frames: [{ spot: 0, gradients: 0, shadowSets: 0, filterSets: 0, readbacks: 0, drawImageArea: 0, drawImage: 1, fills: 1, strokes: 0, clips: 0, shrunk: 0 }],
});

/** runs the gate's judge over a saved results folder holding `port` and `land` result lists */
function judge(asked, port, land) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'drawcheck-test-'));
  fs.writeFileSync(path.join(dir, 'port.json'), JSON.stringify({ results: port }));
  fs.writeFileSync(path.join(dir, 'land.json'), JSON.stringify({ results: land }));
  const r = spawnSync(process.execPath, [TOOL], { env: { ...process.env, DRAWCHECK_RESULTS: dir, DRAWCHECK_SCENARIOS: asked.join(',') }, encoding: 'utf8' });
  fs.rmSync(dir, { recursive: true, force: true });
  return { code: r.status, text: r.stdout + r.stderr };
}

test('control: every asked scenario answered upright and sideways passes', () => {
  const r = judge(['1-1', '3-2'], [played('1-1', 'port'), played('3-2', 'port')], [played('1-1', 'land'), played('3-2', 'land')]);
  assert.equal(r.code, 0, r.text);
  assert.match(r.text, /\nPASS \(/);
  assert.match(r.text, /played 4 of 4 asked/);
});

test('planted: an unknown scenario (nothing played) fails, named, and never prints PASS', () => {
  const r = judge(['9-9-nosuch'], [], []);
  assert.equal(r.code, 2, r.text);
  assert.doesNotMatch(r.text, /\nPASS/);
  assert.match(r.text, /9-9-nosuch port: asked for, not played/);
  assert.match(r.text, /9-9-nosuch land: asked for, not played/);
  assert.match(r.text, /played 0 of 2 asked/);
});

test('planted: one of two scenarios dropped from one orientation fails, naming it', () => {
  const r = judge(['1-1', '3-2'], [played('1-1', 'port')], [played('1-1', 'land'), played('3-2', 'land')]);
  assert.equal(r.code, 2, r.text);
  assert.doesNotMatch(r.text, /\nPASS/);
  assert.match(r.text, /3-2 port: asked for, not played/);
  assert.doesNotMatch(r.text, /3-2 land: asked for, not played/);
  assert.match(r.text, /played 3 of 4 asked/);
});

test('planted: a scenario answered twice does not stand in for a missing one', () => {
  const r = judge(['1-1', '3-2'], [played('1-1', 'port'), played('1-1', 'port')], [played('1-1', 'land'), played('3-2', 'land')]);
  assert.equal(r.code, 2, r.text);
  assert.match(r.text, /3-2 port: asked for, not played/);
  assert.match(r.text, /played 3 of 4 asked/);
});
