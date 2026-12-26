/**
 * THE BOTS AND THE RUDE PIECES (ENG-W5G; tools/inspect/rudeBot.ts RUDE_SKILL; toys 5-50 to 5-54, direct/rudeHarness.ts): every bot, both settings, seeds 1 to 3 to
 * each toy's shrine: no rescue, no life, no heart, never inside a table. On the tree the seeds take the net, the vine and the boughs. The level check passes
 * every toy. Planted: each skill off: RED. (Seeds 1-12: tools/engine/w5gtoybar.ts.)
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { layDirect } from './direct/lay.ts';
import { withFixtureConfig, type RealPlay } from './realPlay.ts';
import { setDifficulty } from './difficulty.ts';
import { validateStage } from './levelCheck.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { RUDE_TOYS } from './direct/rudeHarness.ts';
import type { RudePlay } from './w5RudePlay.ts';

const { castRun, CAST_BOTS } = await import('../../tools/inspect/castBots.ts');
const { firstTimer } = await import('../../tools/inspect/firsttimer.ts');
const { RUDE_SKILL } = await import('../../tools/inspect/rudeBot.ts');
type Name = keyof typeof RUDE_TOYS;
type Set2 = 'normal' | 'easy';

function onToy<X>(name: Name, fn: (id: string) => X): X {
  const T = RUDE_TOYS[name];
  DIRECT_LEVELS[T.id] = { id: T.id, layouts: [{ normal: T.layout('normal'), easy: T.layout('easy') }] };
  try { return withFixtureConfig(threadFixtureLevel(T.id), () => fn(T.id)); } finally { delete DIRECT_LEVELS[T.id]; setDifficulty('normal'); }
}
/** a run, watched: seconds crept, times sat by a pour or a cup, the ways climbed, and who watered the flower */
function watched(id: string, bot: string, s: Set2, seed: number, cap = 1200) {
  setDifficulty(s);
  const w = { crept: 0, sat: 0, inside: 0, polite: false, ways: new Set<string>() };
  let was = false;
  const r = firstTimer(id, seed, CAST_BOTS[bot][s]!, { cap, dotSetting: true, onFrame: (sim: RealPlay) => {
    const p = sim.p, q = (sim.e as unknown as { w5: { rude: RudePlay | null } | null }).w5?.rude;
    if (p.netId !== undefined) w.ways.add('net');
    else if (p.climbing) w.ways.add('vine');
    else if (p.grounded && sim.platforms.some((f) => !f.broken && f.height === 30 && Math.abs(f.y - p.y) < 2 && p.x > f.x && p.x < f.x + f.width)) w.ways.add('bough');
    if (!q) return;
    if (q.creeping) w.crept += 1 / 30;
    if (q.dozing && !was) w.sat++;
    was = q.dozing;
    if (q.view.pourers.some((b) => b.aim !== null)) w.polite = true;
    (q.view.w.cloths ?? []).forEach((c, i) => { if (q.view.under !== i && p.x > c.x0 + 2 && p.x < c.x1 - 2 && p.y > c.y - 60 && p.y <= c.y + 2) w.inside++; });
  } });
  return { r, ...w };
}

for (const name of Object.keys(RUDE_TOYS) as Name[]) {
  test(`${name}: the level check passes it, both settings`, () => {
    onToy(name, (id) => { for (const s of ['normal', 'easy'] as const) { setDifficulty(s); const v = validateStage(layDirect(threadFixtureLevel(id), RUDE_TOYS[name].layout(s), s)); assert.ok(v.ok, `${s}: ${v.errors.join('; ')}`); } });
  });
  for (const bot of Object.keys(CAST_BOTS)) test(`${name}: ${bot}, seeds 1 to 3, to the shrine clean`, (t) => {
    onToy(name, (id) => {
      const ways = new Set<string>();
      for (const s of Object.keys(CAST_BOTS[bot]) as Set2[]) for (const seed of [1, 2, 3]) {
        const w = watched(id, bot, s, seed), c = castRun(bot, s, id, seed);
        t.diagnostic(`${s} ${seed}: ${c.end} ${c.time.toFixed(1)} s, crept ${w.crept.toFixed(1)} s, sat ${w.sat}, ways ${[...w.ways]}`);
        assert.ok(c.end === 'shrine' && c.pass && c.rescues === 0 && c.lives === 0 && c.hits === 0, `${s} ${seed}: ${c.end}, rescues ${c.rescues}, lives ${c.lives}, hits ${c.hits}`);
        assert.equal(w.inside, 0, `${s} ${seed}: never inside a table`);
        if (name === 'cloth') assert.ok(w.crept > 3, `${s} ${seed}: crept under the low one`);
        for (const x of w.ways) ways.add(x);
      }
      if (name === 'tree') assert.deepEqual([...ways].sort(), ['bough', 'net', 'vine'], 'all three ways');
    });
  });
}

const off = (k: keyof typeof RUDE_SKILL, fn: () => void) => { RUDE_SKILL[k] = false; try { fn(); } finally { RUDE_SKILL[k] = true; } };
test('planted: no creep: the low cloth stops him (RED)', () => onToy('cloth', (id) => off('creep', () => { const w = watched(id, 'adult', 'normal', 1, 90); assert.ok(w.r.rescues > 0 || w.r.end !== 'shrine', `${w.r.end}, rescues ${w.r.rescues}`); })));
test('planted: no waiting for the rest: over the seeds he is poured on more (RED)', () => onToy('butlers', (id) => {
  const sat = () => [1, 3, 5, 7].reduce((n, seed) => n + watched(id, 'child', 'normal', seed, 60).sat, 0);
  const on = sat();
  let without = 0;
  off('pour', () => { without = sat(); });
  assert.ok(without > on, `sat ${on} with it, ${without} without`);
}));
test('planted: no standing still for the cup: the last butler\'s cup is drunk (RED)', () => onToy('butlers', (id) => {
  const a = watched(id, 'adult', 'normal', 2).sat;
  off('cup', () => assert.ok(watched(id, 'adult', 'normal', 2).sat > a));
}));
test('planted: no standing by the ribbon: on Normal the ledge is never reached unrescued (RED); on Easy Dot does it by herself', () => onToy('tugs', (id) => off('tug', () => {
  const n = watched(id, 'adult', 'normal', 1, 90);
  assert.ok(n.r.rescues > 0 || n.r.end !== 'shrine');
})));
test('planted: nobody waters the flower: after a good while the butler does it himself, so the way still opens (the polite rule)', () => onToy('butlers', (id) => off('flower', () => {
  assert.ok(watched(id, 'adult', 'normal', 1, 120).polite);
})));
test('planted: no choosing by the seed: a bot still finds its own way up the tree (nobody is lost), but the three ways are not all climbed (RED for the proof)', () => onToy('tree', (id) => off('ways', () => {
  const ways = new Set<string>();
  for (const seed of [1, 2, 3]) { const w = watched(id, 'adult', 'normal', seed, 90); assert.ok(w.r.end === 'shrine' && w.r.rescues === 0, `seed ${seed}: ${w.r.end}`); for (const x of w.ways) ways.add(x); }
  assert.ok(ways.size < 3, `${[...ways]}`);
})));
