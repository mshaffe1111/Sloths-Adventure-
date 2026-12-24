/**
 * HOT TEA, and THE BUTLER OVER THE RAIL (ENG-W5G; the lead's yes to DIRECT-56's two asks, 12-22; w5Rude.ts POUR, RAIL_POUR), in the real engine:
 *   hot: a pour that catches him costs ONE heart on Normal and he goes on (the usual safe moment, no sit); on Easy he only sits; under a table's cloth it is
 *        never a heart. An ordinary pour is as it was. It is seen: steam and the hotter tea from the moment he tips.
 *   the rail: a butler pours halfway over a trolley's rail on his own beat, at one place. Ducked on the tray he is never caught, whatever the beat was doing as
 *        he left the bank, both settings; standing (or hopping) he is caught at most of them, and on none of them is he thrown off.
 *   The bots duck, every tier. The maker lets a butler stand over a gap only there. Planted: RED.
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { layDirect, type DirectLayout } from './direct/lay.ts';
import { RealPlay, withFixtureConfig } from './realPlay.ts';
import { setDifficulty } from './difficulty.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { validateStage } from './levelCheck.ts';
import { BUTLER_TOY, clothToyLayout, RAIL_TEA, railTeaLayout } from './direct/rudeHarness.ts';
import { TROLLEY, type Trolley, type TrolleyState } from './w5Kit.ts';
import { POUR, pourCycle, RUDE_LINES } from './w5Rude.ts';
import fs from 'node:fs';
import { TEA_COLORS } from './w5RudeLook.ts';
import { engineGuideLine } from './dotLines.ts';
import { emptyGuideView } from './dotGuideView.ts';
import type { RudePlay } from './w5RudePlay.ts';

const { firstTimer } = await import('../../tools/inspect/firsttimer.ts');
const { CAST_BOTS } = await import('../../tools/inspect/castBots.ts');
const { RUDE_SKILL } = await import('../../tools/inspect/rudeBot.ts');
type Set2 = 'normal' | 'easy';
const cfg = threadFixtureLevel(BUTLER_TOY);
function on<X>(L: DirectLayout, s: Set2, fn: () => X): X {
  DIRECT_LEVELS[BUTLER_TOY] = { id: BUTLER_TOY, layouts: [{ normal: L, easy: L }] };
  setDifficulty(s);
  try { return withFixtureConfig(cfg, fn); } finally { delete DIRECT_LEVELS[BUTLER_TOY]; setDifficulty('normal'); }
}
type W5 = { rude: RudePlay; trolleyView: ReadonlyArray<{ tr: Trolley; st: TrolleyState }> };
const w5 = (sim: RealPlay) => (sim.e as unknown as { w5: W5 }).w5;
/** the real engine with its hurts on (the harness turns them off) */
const play = (): RealPlay => { const sim = new RealPlay(BUTLER_TOY, 1); sim.safe = false; return sim; };
const road = (hot: boolean): DirectLayout => ({
  width: 2600, height: 1150, spawn: { x: 160, floor: 900 }, exit: { x: 2300, floor: 900 },
  beats: [{ name: 'A', x0: 0, x1: 2600, floors: [{ x0: 0, x1: 2600, y: 900, style: 'moss_stone' }], butlers2: [{ kind: 'pour', x0: 800, x1: 1250, floor: 900, perch: 715, ...(hot ? { hot: true as const } : {}) }] }],
});
/** stood still in his range till a pour has caught him: hearts lost, and whether he sat */
const caught = (hot: boolean, s: Set2) => on(road(hot), s, () => {
  const sim = play(), hp = sim.p.hp;
  sim.stand(1000, 900);
  let sat = false, free = 0, i = 0;
  for (; i < 30 * 14 && sim.p.hp === hp && !sat; i++) { sim.frame(); sat = w5(sim).rude.dozing; }
  assert.ok(i < 30 * 14, 'a pour catches one who stands there');
  for (let k = 0; k < 12; k++) { const x = sim.p.x; sim.frame({ right: true }); if (sim.p.x > x + 0.5) free++; sat ||= w5(sim).rude.dozing; }
  return { hearts: hp - sim.p.hp, sat, free };
});
test('hot: one heart on Normal and he goes on, no sit on top; on Easy only the sit; an ordinary pour as it was', () => {
  const a = caught(true, 'normal'), b = caught(true, 'easy'), c = caught(false, 'normal');
  assert.deepEqual([a.hearts, a.sat, a.free > 6], [1, false, true]);
  assert.deepEqual([b.hearts, b.sat], [0, true]);
  assert.deepEqual([c.hearts, c.sat], [0, true]);
});
test('Dot is told it was tea, so her line can name it (wayside.ts HurtWay.by); any other hurt after it names nothing', () => {
  on(road(true), 'normal', () => {
    const sim = play(), hp = sim.p.hp, by = () => sim.e.guideView(emptyGuideView()).hurtBy;
    sim.stand(1000, 900);
    for (let i = 0; i < 30 * 14 && sim.p.hp === hp; i++) sim.frame();
    assert.deepEqual([hp - sim.p.hp, by()], [1, 'tea']);
    sim.p.invincibleTimer = 0;
    sim.e.damagePlayer(1);
    assert.deepEqual([hp - sim.p.hp, by()], [2, null]);
    assert.deepEqual(sim.e.guideView(emptyGuideView()).things, [], 'and that this level lays no web and no cake');
  });
});
test('hot: never a second heart from the same pour, and none under a cloth', () => {
  on(road(true), 'normal', () => {
    const sim = play(), hp = sim.p.hp, v = () => w5(sim).rude.view.pourers[0];
    sim.stand(1000, 900);
    for (let i = 0; i < 30 * 14 && sim.p.hp === hp; i++) sim.frame();
    while (v().phase === 'pour') sim.frame();
    assert.equal(sim.p.hp, hp - 1);
  });
  const L = clothToyLayout('normal');
  L.beats[2].butlers2 = L.beats[2].butlers2!.map((b) => ({ ...b, hot: true as const })) as typeof L.beats[2]['butlers2'];
  on(L, 'normal', () => {
    const sim = play(), hp = sim.p.hp;
    sim.stand(2860, 900);
    for (let i = 0; i < 40; i++) sim.frame({ down: true, right: true });
    // (stopped under it, right through three of his counts: he may be sat, never hurt)
    for (let i = 0; i < 30 * 14; i++) sim.frame({ down: true });
    assert.ok(w5(sim).rude.creeping, 'he is under it');
    assert.equal(sim.p.hp, hp);
  });
});

const T = RAIL_TEA, tray = T.y - TROLLEY.h;
/** he leaves the bank `at` s into the butler's beat, and rides over: low, standing, or hopping */
const ride = (s: Set2, at: number, how: 'low' | 'stand' | 'hop', hot = true) => on(railTeaLayout(s, at, hot), s, () => {
  const sim = play(), hp = sim.p.hp, tr = () => w5(sim).trolleyView[0].st;
  sim.stand(T.gap.x0 - 200, T.y);
  sim.frame();
  sim.stand(tr().x + TROLLEY.w / 2, tray);
  let sat = false, i = 0;
  for (; i < 30 * 20 && sim.p.x < T.gap.x1 + 20; i++) { const near = Math.abs(sim.p.x - T.butler) < 120; sim.frame(how === 'low' && near ? { down: true } : how === 'hop' && near ? { jump: i % 24 < 10, press: i % 24 === 0 } : {}); sat ||= w5(sim).rude.dozing; if (sim.p.y > T.y + 30) break; }
  return { over: sim.p.x >= T.gap.x1 + 20, hearts: hp - sim.p.hp, sat };
});
const phases = (s: Set2) => { const c = pourCycle(s === 'easy', true), n = 12; return Array.from({ length: n }, (_, k) => (k * c) / n); };
for (const s of ['normal', 'easy'] as const) test(`the butler over the rail (${s}): ducked on the tray he is never caught, whatever the beat was doing as he left`, () => {
  for (const at of phases(s)) assert.deepEqual(ride(s, at, 'low'), { over: true, hearts: 0, sat: false }, `${at.toFixed(2)} s into his beat`);
});
for (const s of ['normal', 'easy'] as const) test(`the butler over the rail (${s}): standing he is caught at half of the beat or more, a heart on Normal, a sit on Easy; he is carried over all the same; a hop is no way round`, () => {
  const all = phases(s).map((at) => ride(s, at, 'stand')), got = all.filter((r) => r.hearts > 0 || r.sat);
  assert.ok(all.every((r) => r.over), 'never thrown off');
  assert.ok(got.length * 2 >= all.length, `caught at ${got.length} of ${all.length}`);
  for (const r of got) assert.deepEqual([r.hearts, r.sat], s === 'normal' ? [1, false] : [0, true]);
  const hop = phases(s).map((at) => ride(s, at, 'hop')).filter((r) => r.hearts > 0 || r.sat || !r.over);
  assert.ok(hop.length * 2 >= all.length, `hopping: caught at ${hop.length}`);
});
test('the beat is to be read from the bank: his whole count at the place he pours, his tipping seen before each pour', () => {
  for (const easy of [false, true]) assert.ok(pourCycle(easy, true) >= 3 && pourCycle(easy, true) <= 5);
  on(railTeaLayout('normal', 0, true), 'normal', () => {
    const sim = play(), seen: string[] = [];
    sim.stand(T.gap.x0 - 200, T.y);
    for (let i = 0; i < 30 * 12; i++) { sim.frame(); const v = w5(sim).rude.view.pourers[0]; assert.equal(v.x, T.butler, 'one place'); if (seen.at(-1) !== v.phase) seen.push(v.phase); }
    assert.match(seen.join(' '), /lift tip pour rest lift tip pour/);
  });
});
test('sideways, he is never behind the progress plank: from the bank and all the way over, his head and pot stand under it, and Pokey stays on the screen', () => {
  for (const [L, xs, perch] of [[road(true), [700, 1000, 1200], 715], [railTeaLayout('normal', 0, true), [T.gap.x0 - 200, T.gap.x0 - 40], T.perch]] as const) on(L, 'normal', () => {
    const sim = play(), e = sim.e as unknown as { canvas: { getBoundingClientRect(): unknown }; resizeCanvas(): void; camera: { y: number; viewportHeight: number }; zoom: number; updateCamera?: unknown };
    delete e.updateCamera; // (the harness turns the camera off)
    e.canvas.getBoundingClientRect = () => ({ width: 844, height: 390, left: 0, top: 0 });
    e.resizeCanvas();
    for (const x of xs) {
      sim.stand(x, 900);
      for (let i = 0; i < 90; i++) sim.frame();
      const px = (perch - 90 - e.camera.y) * e.zoom;
      assert.ok(px > 66, `at ${x}: his head ${px.toFixed(0)} css px down (the plank ends at 66)`);
      assert.ok((sim.p.y - e.camera.y) / e.camera.viewportHeight < 0.92, 'Pokey is on the screen');
    }
  });
});
test('the maker: over a rail only, clear of its banks; the level check passes the toy', () => {
  const lay = (o: Partial<{ x: number; perch: number; rail: boolean }>) => {
    const L = railTeaLayout('normal', 0, true), b = L.beats[0];
    b.butlers2 = [{ ...b.butlers2![0], ...(o.x ? { x: o.x } : {}), ...(o.perch ? { perch: o.perch } : {}) } as NonNullable<typeof b.butlers2>[number]];
    if (o.rail === false) { b.trolleys = []; b.floors = [{ x0: 0, x1: L.width, y: T.y, style: 'moss_stone' }]; b.softWater = []; }
    return withFixtureConfig(cfg, () => layDirect(cfg, L, 'normal'));
  };
  const v = validateStage(lay({}));
  assert.ok(v.ok, v.errors.join('; '));
  assert.throws(() => lay({ rail: false }), /over no trolley's rail/);
  assert.throws(() => lay({ x: T.gap.x0 + 60 }), /from a bank/);
  assert.throws(() => lay({ perch: T.y - 120 }), /his bough is 120 px/);
});
test('the bots duck on the tray, every tier, both settings; planted: the skill off, they are caught (RED)', () => {
  const run = (bot: string, s: Set2, at: number) => on(railTeaLayout(s, at, true), s, () => { let sat = 0; const r = firstTimer(BUTLER_TOY, 1, CAST_BOTS[bot][s]!, { cap: 200, dotSetting: true, onFrame: (sim: RealPlay) => { if (w5(sim).rude.dozing) sat++; } }); return { end: r.end, bad: r.harms.length + r.rescues + sat }; });
  for (const bot of Object.keys(CAST_BOTS)) for (const s of Object.keys(CAST_BOTS[bot]) as Set2[]) for (const at of [0, 1.7]) assert.deepEqual(run(bot, s, at), { end: 'shrine', bad: 0 }, `${bot} ${s} ${at}`);
  RUDE_SKILL.low = false;
  try { assert.ok([0, 0.9, 1.7, 2.6].some((at) => run('adult', 'normal', at).bad > 0)); } finally { RUDE_SKILL.low = true; }
});
test("Dot's words at the rail's butler; the ribbon's line is a must; no other pour's numbers have moved", () => {
  assert.equal(RUDE_LINES.duck, 'Duck! Your leaf will keep you dry.');
  assert.equal(engineGuideLine(RUDE_LINES.tug, '5-6')?.kind, 'must');
  assert.equal(engineGuideLine(RUDE_LINES.pour, '5-6')?.kind, 'teach', 'the others stay tips');
  assert.deepEqual([POUR.rest, POUR.lift, POUR.tip, POUR.pour], [[1.7, 2.2], [0.7, 0.8], [0.6, 0.8], [0.9, 0.8]]);
});
/** a colour's hue (degrees), how strong and how light it is (0..1) */
const hsl = (c: string): [number, number, number] => {
  const m = c.startsWith('#') ? [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)) : c.match(/[\d.]+/g)!.slice(0, 3).map(Number);
  const [r, g, b] = m.map((v) => v / 255), hi = Math.max(r, g, b), lo = Math.min(r, g, b), d = hi - lo, l = (hi + lo) / 2;
  const h = !d ? 0 : hi === r ? 60 * (((g - b) / d + 6) % 6) : hi === g ? 60 * ((b - r) / d + 2) : 60 * ((r - g) / d + 4);
  return [h, !d ? 0 : d / (1 - Math.abs(2 * l - 1)), l];
};
const red = (c: string) => { const [h, s, l] = hsl(c); return (h < 20 || h > 340) && s > 0.45 && l > 0.2 && l < 0.8; };
test('no tea is red: every colour it is drawn in is gold or straw, and nothing in the piece is painted red by code', () => {
  assert.ok(red('#ff5a24') && red('#e2521e'), 'the old red tea is caught (planted)');
  for (const [k, c] of Object.entries(TEA_COLORS)) { const [h] = hsl(c); assert.ok(h >= 30 && h <= 60, `${k} ${c}: hue ${h.toFixed(0)}`); }
  for (const f of ['w5RudeLook.ts', 'w5RudePlay.ts']) {
    const bad = (fs.readFileSync(new URL(`./${f}`, import.meta.url), 'utf8').match(/#[0-9a-f]{6}\b|rgba?\([\d., ]+\)/gi) ?? []).filter(red);
    assert.deepEqual(bad, [], f);
  }
});
