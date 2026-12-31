// No screen shows a player a lettered stage's id ("5-M"): it is named for whose it is (extraStages.ts stageTitle; the lead, 12-30).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { EXTRA_STAGES, stageMark, stageTitle } from '../game/extraStages.ts';
import { THORNBARK_LEVEL } from '../game/secret.ts';
import { BADGES } from '../game/badges.ts';

test('a numbered stage says its number, a lettered one whose it is', () => {
  assert.equal(stageTitle('2-1'), 'Stage 2-1'); assert.equal(stageMark('10-10'), '10-10 ');
  const lettered = [...EXTRA_STAGES.map((e) => e.config().id), THORNBARK_LEVEL.id];
  assert.deepEqual(lettered.map(stageTitle), ["Dot's stage", "Meeca's stage", 'Secret stage']);
  for (const id of lettered) { assert.equal(stageMark(id), ''); assert.ok(!stageTitle(id).includes(id)); }
});

test('no screen writes a stage id by itself, and no medal names a lettered one', () => {
  const all = (d: URL): URL[] => readdirSync(d).flatMap((n) => { const u = new URL(n, d); return statSync(u).isDirectory() ? all(new URL(`${n}/`, d)) : /\.tsx$/.test(n) ? [u] : []; });
  const bad: string[] = [];
  for (const u of [...all(new URL('./', import.meta.url)), new URL('../App.tsx', import.meta.url)]) readFileSync(u, 'utf8').split('\n').forEach((l, i) => { if (/\b[Ss]tage \$?\{(?!sk\.)[\w.]*\b[iI]d\}/.test(l) && !/PerfReadout|console|perfLog|stageMark\(/.test(l)) bad.push(`${u.pathname.split('/').pop()}:${i + 1} ${l.trim().slice(0, 90)}`); });
  assert.deepEqual(bad, []);
  for (const b of BADGES) assert.doesNotMatch(JSON.stringify(b), /\d-[A-Z]\b|S-1/, b.id);
});
