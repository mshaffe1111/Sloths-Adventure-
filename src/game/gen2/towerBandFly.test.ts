// R-165.684 (ENG-WALL31-d; the lead's ruling 4, 12-03): towerBandLay's REALPLAY COMPANION. towerBandLay.test.ts proves the lay by the
// band's own edges; this file proves the ENGINE agrees: every run end the lay's wood makes (a catch bough's own end, or a section run's
// end with a bough past it) that the lay judges OPEN (walledEnd false at HANG.fall) and that has wood past it which he could step up onto
// (its top 8-26 px over his feet: the landing catch, engine.ts onFloor, and a block's lip hoist, forgive.mantle 26) within 75 px, is
// FLOWN on the real engine (RealPlay, a bare world of the lay's built wood) on fresh Normal, Easy, and Normal right after Easy
// (switchDifficulty: easeInShare 1, the fade's worst point: engine.ts assistNow, both catch terms grow with the help), held toward the
// end at top run (the worst input by ENG-WALL31-d's measure, logs/stepreach-*.txt), from 20 start points half a px apart (every phase of
// one 30 fps frame). He must do the SAME on every setting and every phase: stepped up onto the wood past it on one and dropped on another
// (or at one phase and not another) is the wrong-OPEN band, by behaviour. The ends are found by the property (D151), never named by a roll number.
// The fixtures are towerBandLay.json (towerCatches' inputs on 3-1, captured at the call; ENG-WALL31-c).
//   RED on 2d0fa7435 (b's mend, BAND.step 2 x HANG.off + frame): with the help on he steps up onto a bough 42 px off, and onto a 90 px
//   block 45 px off whose top is 15 px over his feet. GREEN on the lead's go (the step reach with the help, from the engine's constants).
//   npx tsx --test src/game/gen2/towerBandFly.test.ts
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import '../headlessDom.ts';
import type { Platform, Vine } from '../types.ts';
import { setDifficulty, switchDifficulty } from '../difficulty.ts';
import { RealPlay } from '../realPlay.ts';
import { HANG, walledEnd, towerCatches, TowerRefusal, type Catch } from './tower.ts';

type Fx = { from: string; flow: 'up' | 'down'; platforms: Platform[]; vines: Vine[]; floorY: number; width: number; gaps: Array<{ x0: number; x1: number; y: number }>;
  level: number[]; sealed: boolean[]; keepOut: Array<{ x0: number; x1: number; y0: number; y1: number }>; turns: Array<{ id: number; from: number; to: number }> };
const FX: Fx[] = JSON.parse(fs.readFileSync(new URL('./towerBandLay.json', import.meta.url), 'utf8'));
const NEAR = 75, RISE = { min: 8, max: 26 };

// (the three players, made in this order so each engine reads its own setting as it is made: a fresh Normal first, with no easing on)
// (engine.ts assistNow reads the easing once, the first time it is asked: each engine is asked as soon as it is made, before the next switch)
const help = (r: RealPlay) => (r as unknown as { e: { assistNow(): number; easy: boolean } }).e;
switchDifficulty('easy');
setDifficulty('normal');
const fresh = new RealPlay('3-1', 1);
help(fresh).assistNow();
setDifficulty('easy');
const easy = new RealPlay('3-1', 1);
help(easy).assistNow();
switchDifficulty('normal');
const after = new RealPlay('3-1', 1);
help(after).assistNow();
const PLAYERS = [['fresh Normal', fresh], ['Easy', easy], ['Normal after Easy', after]] as const;

/** the lay's built wood: the fixture's pieces less the ones a catch merged, plus the catch boughs (asBuilt) */
function built(f: Fx, cs: readonly Catch[]): { B: Platform[]; mine: Platform[] } {
  const merged = new Set(cs.flatMap((c) => c.into ?? []));
  const mine = cs.map((c, k) => ({ id: -1 - k, x: c.x, y: c.y, width: c.w, height: 24, type: 'solid' }) as Platform);
  return { B: [...f.platforms.filter((p) => !merged.has(p.id)), ...mine], mine };
}

/** the ends to fly: the lay's run ends judged OPEN with wood he could step up onto within NEAR px past them */
function ends(B: Platform[], mine: Platform[], width: number) {
  const solid = B.filter((p) => p.type === 'solid');
  const out: Array<{ run: Platform; end: number; dir: -1 | 1; y: number; cause: Platform }> = [];
  for (const p of solid) for (const dir of [-1, 1] as const) {
    const end = dir < 0 ? p.x : p.x + p.width, y = p.y;
    if (end <= 0 || end >= width) continue;
    if (solid.some((q) => q !== p && Math.abs(q.y - y) <= 1 && (dir < 0 ? q.x < end && q.x + q.width >= end - 2 : q.x <= end + 2 && q.x + q.width > end))) continue;
    if (walledEnd(B, end, dir, y)) continue;
    const cause = B.find((q) => q !== p && !q.broken && q.type !== 'fragile' && q.type !== 'bouncy' && (mine.includes(p) || mine.includes(q))
      && y - q.y > RISE.min && y - q.y <= RISE.max && (dir < 0 ? q.x < end && q.x + q.width > end - NEAR : q.x < end + NEAR && q.x + q.width > end));
    if (cause) out.push({ run: p, end, dir, y, cause });
  }
  return out;
}

/** one flight: held toward the end at top run from `ph` px further back; 'up' he is stood on wood over the run, 'drop' he falls past it */
function fly(r: RealPlay, B: Platform[], e: { run: Platform; end: number; dir: -1 | 1; y: number }, ph: number): 'up' | 'drop' | 'held' {
  r.bare(B.map((q) => ({ ...q })));
  const p = (r as unknown as { e: { player: { x: number; y: number; vx: number; vy: number; grounded: boolean; climbing: boolean; hanging: boolean } } }).e.player;
  Object.assign(p, { vx: 0, vy: 0, climbing: false, hanging: false });
  const runLen = e.run.width;
  // (the phase: the start point moves back ph px, as far as the run allows: 20 points cover one frame of his top run)
  const back = Math.min(100 + ph, runLen - 2);
  r.stand(e.end - e.dir * back, e.y);
  for (let i = 0; i < 90; i++) {
    r.frame(e.dir < 0 ? { left: true } : { right: true });
    if (p.grounded && p.y < e.y - 1) return 'up';
    if (p.y > e.y + 40) return 'drop';
  }
  return 'held';
}

test('the three players read the help as the engine does (fresh Normal: the stage\'s own early help only; Easy and just after: all of it)', () => {
  assert.equal(help(fresh).easy, false);
  assert.equal(help(easy).easy, true);
  assert.equal(help(after).easy, false);
  assert.ok(help(fresh).assistNow() < 1, `fresh Normal help ${help(fresh).assistNow()}`);
  assert.equal(help(easy).assistNow(), 1);
  assert.equal(help(after).assistNow(), 1);
});

test('every OPEN end the lay makes, with step-on wood past it, does the same on every setting, help level and phase (or the roll is refused by name)', (t) => {
  const bad: string[] = [];
  let flown = 0, refused = 0;
  for (const f of FX) {
    const lv = new Map(f.platforms.map((p, i) => [p.id, f.level[i]] as const)), se = new Map(f.platforms.map((p, i) => [p.id, f.sealed[i]] as const));
    let cs: Catch[];
    try {
      cs = towerCatches(f.flow, f.platforms, f.vines, f.floorY, f.width, f.gaps, (p) => lv.get(p.id) ?? 0, (p) => se.get(p.id) ?? false, f.keepOut, f.turns);
    } catch (e) {
      if (e instanceof TowerRefusal && /\S/.test(e.message)) { refused++; continue; }
      throw e;
    }
    const { B, mine } = built(f, cs);
    for (const e of ends(B, mine, f.width)) {
      flown++;
      const R = Math.round, gap = e.dir < 0 ? e.end - (e.cause.x + e.cause.width) : e.cause.x - e.end;
      // (the band, by behaviour: what he does at the end depends on the setting or on where his step falls. An end that steps him up on
      //  every setting at every phase is a step, the same for every player: not this test's)
      const got = PLAYERS.map(([name, r]) => ({ name, out: Array.from({ length: 20 }, (_, j) => fly(r, B, e, j * 0.5)) }));
      const all = got.flatMap((g) => g.out);
      if (all.every((o) => o === 'drop') || all.every((o) => o === 'up')) continue;
      const ups = got.map((g) => `${g.name}: up ${g.out.filter((o) => o === 'up').length}, drop ${g.out.filter((o) => o === 'drop').length}, held ${g.out.filter((o) => o === 'held').length} of 20`);
      bad.push(`${f.from.replace(' (found by the band property)', '')}: end x ${R(e.end)} @${R(e.y)} (${e.dir < 0 ? 'left' : 'right'}), wood x ${R(e.cause.x)}-${R(e.cause.x + e.cause.width)} @${R(e.cause.y)} h ${e.cause.height ?? 24} (${R(e.y - e.cause.y)} px up) ${R(gap)} px off: ${ups.join('; ')}`);
    }
  }
  t.diagnostic(`${FX.length} fixtures: ends flown ${flown} (x 3 settings x 20 phases), refused by name ${refused}, ends whose outcome depends on the setting or the phase ${bad.length}; HANG.off ${HANG.off.toFixed(2)}`);
  for (const b of bad) t.diagnostic(b);
  assert.deepEqual(bad, [], `${bad.length} of ${flown} OPEN ends are in the wrong-OPEN band by behaviour`);
});
