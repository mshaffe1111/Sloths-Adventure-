/**
 * A DIRECT LEVEL HOLDS ONLY WHAT IT SHOWS (ENG-LIGHT, 12-22, the lead's order: "a sheet the level never lays is never loaded; the rule reads the
 * level's own data"). Every level in the registry, on both settings: the creatures' sheets asked for before it is built (stageSheets.ts), once
 * it is built (stageManifest.ts) and by its own pieces as the real engine starts (World 5: w5Play.ts), held against what its rows lay.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { levelConfig, RealPlay } from './realPlay.ts';
import { generateStage } from './stageGenerator.ts';
import { stageSheets } from './stageSheets.ts';
import { builtStageKeys } from './stageManifest.ts';
import { stageAnims } from './sheetWarm.ts';
import { setDifficulty } from './difficulty.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { HAND_STAGES } from './protoStage.ts';
import { releaseWorldArt } from './atlasLoader.ts';
import type { W5Extras } from './w5Kit.ts';

const on = { hand: true, paint: true }, SETTINGS = ['normal', 'easy'] as const;
const foes = (keys: readonly string[]) => keys.filter((k) => /^(foe|anim):/.test(k)).map((k) => k.replace(/^\w+:/, ''));
const own = Object.keys(DIRECT_LEVELS);

test('no direct level asks for an animal it never lays, and none it lays is missed, on either setting', () => {
  const wrong: string[] = [];
  for (const id of own) {
    const laid = new Set<string>(), cfg = levelConfig(id);
    for (const d of SETTINGS) {
      const st = generateStage(cfg, d), here = stageAnims(st as never), asks = foes(builtStageKeys(st as never));
      for (const n of here) { laid.add(n); if (!asks.includes(n)) wrong.push(`${id} ${d}: lays ${n}, and does not ask for it`); }
      for (const n of asks) if (!here.includes(n)) wrong.push(`${id} ${d}: built, asks for ${n}, and lays none`);
    }
    for (const n of foes(stageSheets(cfg, on))) if (!laid.has(n)) wrong.push(`${id}: asks for ${n} before it is built, and lays none`);
  }
  assert.deepEqual(wrong, []);
});

test('a level in the registry is a built one whatever other list knows it: its own world\'s props, and no animal of the old generator\'s', () => {
  const id = Object.keys(DIRECT_LEVELS).find((q) => levelConfig(q).worldIndex === 5)!, spare = `5-${[5, 6, 7, 8, 9].find((n) => !DIRECT_LEVELS[`5-${n}`] && !HAND_STAGES[`5-${n}`]) ?? 0}`;
  // (once every level of World 5 is in the registry, one of them that no other list holds shows it by itself; of World 5, for a later world has no props sheet of its own: DIRECT-64)
  const at = spare === '5-0' ? Object.keys(DIRECT_LEVELS).find((q) => levelConfig(q).worldIndex === 5 && !HAND_STAGES[q]) ?? id : spare, had = DIRECT_LEVELS[at];
  DIRECT_LEVELS[at] ??= { ...DIRECT_LEVELS[id], id: at };
  try {
    const keys = stageSheets(levelConfig(at), on);
    assert.ok(keys.includes(`w${levelConfig(at).worldIndex}-props`), `${at}: ${keys.join(' ')}`);
    for (const f of ['goldsnake', 'eagle', 'ocelot']) if (!stageAnims(generateStage(levelConfig(at), 'normal') as never).includes(f)) assert.ok(!foes(keys).includes(f), `${at} asks for ${f}`);
  } finally { if (!had) delete DIRECT_LEVELS[at]; }
});

/** World 5's own painted people, by their sheet: does a level's data show them? (one a level's piece starts by itself, no `foe:` key) */
const SHOWS: Record<string, (w: W5Extras) => boolean> = {
  'soldier-anim': (w) => !!w.rude?.sleepers?.length,
  'flicker-anim': (w) => !!w.firefly || !!w.moons?.some((q) => q.dark),
  'pell-anim': () => false,
};
test('World 5: the soldier and the firefly are asked for by the levels that show them, and by no other', () => {
  const G = globalThis as Record<string, unknown>, had = G.Image, asked: string[] = [], wrong: string[] = [];
  G.Image = class { onload = null; onerror = null; naturalWidth = 8; naturalHeight = 8; #u = ''; get src() { return this.#u; } set src(u: string) { this.#u = u; asked.push(u); } };
  try {
    for (const id of own.filter((q) => levelConfig(q).worldIndex === 5)) for (const d of SETTINGS) {
      releaseWorldArt();
      asked.length = 0;
      setDifficulty(d);
      const sim = new RealPlay(id, 1), w = (sim.stage as unknown as { proto: { w5?: W5Extras } }).proto.w5 ?? ({} as W5Extras); // (a guardian's level lays nothing of World 5's own, so it shows neither and may ask for neither: 5-10)
      for (let i = 0; i < 30; i++) sim.frame();
      assert.ok(asked.length > 3, `${id}: the engine asks for its pictures here`);
      for (const [n, shows] of Object.entries(SHOWS)) if (asked.some((u) => u.includes(n)) !== shows(w)) wrong.push(`${id} ${d}: ${n} is ${shows(w) ? 'shown and not asked for' : 'asked for and never shown'}`);
    }
  } finally { G.Image = had; setDifficulty('normal'); releaseWorldArt(); }
  assert.deepEqual(wrong, []);
});
