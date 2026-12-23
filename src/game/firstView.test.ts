/**
 * A LEVEL NEVER OPENS ON AN EMPTY SKY (REL-51, 12-23; READ-2 saw it, 5-9's whole forest missing for a second and more). What the start card waits for is the set the
 * level opens in, known before the level is built; when the time is up and that set's files are in hand it stands, unpacked or not. In a browser:
 * tools/perf/opencheck.mjs.
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { backdropStem, firstViewStands, setIn, setNamed, setStripFiles, standNow } from './paintedBackdrops.ts';
import { READY_MS, FOREST_MS } from './stageReady.ts';
import { OPENS_IN, openingStem } from './stageBackdrops.ts';
import { lightStem, type LightBy, type LightStop } from './w5LightRow.ts';

test('the set loaded before a level is built is the one its first view shows: every level with a light row, every layout, both settings', () => {
  let n = 0;
  for (const [id, L] of Object.entries(DIRECT_LEVELS)) {
    if (!/^\d+-\d$/.test(id)) continue; // (the toys play in no world's list)
    for (const q of L.layouts) for (const s of ['normal', 'easy'] as const) {
      const row = q[s] as { light?: readonly LightStop[]; lightBy?: LightBy } | undefined;
      if (!row?.light?.length) { assert.equal(OPENS_IN[id], undefined, `${id} has no light row`); continue; }
      n++;
      assert.equal(openingStem(id), lightStem(row.light[0].mood, row.lightBy), `${id} ${s}: it opens in '${row.light[0].mood}' (stageBackdrops.ts OPENS_IN)`);
    }
  }
  assert.ok(n >= 18, `${n} rows read`);
});

/** pictures whose files come when the test says, and whose unpacking never ends */
class Pic {
  static all: Pic[] = [];
  complete = false; naturalWidth = 0; src = ''; decoding = '';
  constructor() { Pic.all.push(this); }
  decode(): Promise<void> { return new Promise(() => {}); }
  addEventListener(): void {}
  in(): void { this.complete = true; this.naturalWidth = 100; }
}
const files = (...stems: string[]) => Object.fromEntries(stems.flatMap((s) => ['far', 'mid', 'near', 'sky'].map((p) => [`../assets/backdrops/${s}-${p}.webp`, `/${s}-${p}.webp`])));
(globalThis as Record<string, unknown>).Image = Pic;
setStripFiles(files('w5', 'w5night'));

test('its files in hand, a set stands at once though its unpacking has not ended; with one still on its way it is waited for, so long and no longer', async () => {
  assert.equal(setNamed('w5'), null, 'asked for');
  assert.equal(standNow('w5'), false, 'no file in yet');
  Pic.all.slice(0, 3).forEach((p) => p.in());
  const t0 = performance.now();
  assert.equal(await firstViewStands('w5', 120), false, 'one file is still on its way: the card opens in the end');
  assert.ok(performance.now() - t0 >= 110 && !setIn('w5'));
  setTimeout(() => Pic.all.forEach((p) => p.in()), 60);
  assert.equal(await firstViewStands('w5', 5000), true);
  assert.ok(performance.now() - t0 < 2000 && setNamed('w5')!.far === (Pic.all[0] as unknown), 'it stands as soon as the last file is in');
});

test('a set that will never come is not waited for', async () => {
  const t0 = performance.now();
  assert.equal(await firstViewStands('w5none', 5000), true);
  assert.ok(performance.now() - t0 < 1000);
});

test("the card: the first view's set is looked to after the wait for everything else and before the strips are cut, and the veil outlasts both", () => {
  const ready = fs.readFileSync(new URL('./stageReady.ts', import.meta.url), 'utf8'), veil = fs.readFileSync(new URL('../components/ScreenVeil.tsx', import.meta.url), 'utf8');
  const at = ['await waitAll(urls);', "await firstViewStands(light?.[0] ?? backdropStem(cfg.worldIndex, cfg.id), FOREST_MS);", 'fitScenery(cfg.worldIndex, engine);'].map((s) => ready.indexOf(s));
  assert.ok(at.every((v, i) => v > 0 && (!i || v > at[i - 1])), at.join());
  const limit = Number(/VEIL_LIMIT_MS = (\d+)/.exec(veil)?.[1]);
  assert.ok(limit >= READY_MS + FOREST_MS + 5000 && limit <= 30000 && /setTimeout\(open, VEIL_LIMIT_MS\)/.test(veil), `${limit}`);
  assert.equal(backdropStem(5, '5-8'), 'w5night');
});
