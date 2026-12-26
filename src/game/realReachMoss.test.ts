/**
 * REALREACH ON THE MOSS (ENG-MOSSEND, the lead's ask 12-19 3:19 PM ET; two gaps DIRECT-47 found on its 4-7, realReach.ts):
 *   (a) a leaf gap off a lip the engine crosses: thrown off the moss faster than his run, the search's air steer pressed against the
 *       throw (it steered him to run speed) and braked him short; and it pressed Jump only the frame after the throw (a coyote jump that
 *       drops the lip's upward speed), never on the lip frame itself, as the ride bot does. Now the way is held while he is short of the
 *       aim, and a gliding move presses on the lip frame ('press') or after the throw ('thrown').
 *   (b) a shelf over a run read as a trap: the floor a run's ground end hands him to had its walked stretch taken onto the level moss
 *       before the end (stretchAt walked him off the floor onto the moss and on), so a move aimed into that stretch stopped him on the
 *       moss, short of the floor. Now a stretch ends where the moss takes him.
 *   (c) found on the way, on 4-7 itself: once the search reached the shrine, a piece's played ending (the last lip's sail into the white)
 *       stayed latched and carried him on every later move; every pickup tried after it read as missed. Now a move's placing ends it.
 * Toy rows on 4-95's fixture config (the leaf is his there), in the real engine; both settings. Each move the engine makes, realReach
 * must find; the gap the engine cannot cross, realReach must still refuse.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { RealPlay, withFixtureConfig } from './realPlay.ts';
import { RealReach } from './realReach.ts';
import { setDifficulty } from './difficulty.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import type { DirectLayout, Setting } from './direct/lay.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { MOSS_TOY } from './direct/mossHarness.ts';
import { EDGE_ROW, EDGE_TOY, edgeToyLayout } from './direct/edgeHarness.ts';
import { mossStep, type MossPath, type MossRide } from './mossSlide.ts';
import type { Platform } from './types.ts';

const SETTINGS: Setting[] = ['normal', 'easy'];

function on<R>(s: Setting, L: DirectLayout, fn: () => R): R {
  setDifficulty(s);
  DIRECT_LEVELS[MOSS_TOY] = { id: MOSS_TOY, layouts: [{ normal: L, easy: L }] };
  try {
    return withFixtureConfig(threadFixtureLevel(MOSS_TOY), fn);
  } finally {
    setDifficulty('normal');
  }
}

type Anchor = { key: string; kind: string; id?: number; a?: number; b?: number; y?: number };
type Inner = {
  standAnchor(pl: Platform, x: number): Anchor;
  anchorTarget(a: Anchor): unknown;
  moves(a: Anchor, t: unknown): unknown[];
  run(a: Anchor, m: unknown, t: unknown): { end: Anchor | null; hit: boolean };
};

// ───── (a) the leaf gap off a lip: a run down from the top floor (4-7's beat 4 shape: 4-7's run 3 moved to the origin) ending in an
// up-ramp lip; past a gap, the landing floor 60 px under the lip
const LIP = { x: 1350, y: 790 };
/** the gap from the lip to the landing, crossed only with the leaf. Measured in the engine (20 px steps, the landing's ledge help counted):
 *  Jump pressed on the lip frame and held lands him across up to 940 px Normal / 720 Easy (his feet come down through the landing's height
 *  918 / 666 px out, where the level check's flight puts them too); pressed the frame after the throw, up to 900 / 680; no leaf, 131 / 98 */
const GAP = { normal: 880, easy: 650 };
/** past every way off the lip */
const TOO_FAR = { normal: 1000, easy: 750 };
const lipRow = (gap: number): DirectLayout => ({
  width: 4600, height: 2000, spawn: { x: 160, floor: 500 }, exit: { x: 4400, floor: 850 },
  beats: [
    { name: 'A the top', x0: 0, x1: 400, floors: [{ x0: 0, x1: 400, y: 500, style: 'moss_stone' }] },
    { name: 'B the run', x0: 400, x1: LIP.x, moss: [{ pts: [{ x: 400, y: 500 }, { x: 1100, y: 830 }, LIP], ends: ['ground', 'lip'] }] },
    { name: 'C the gap', x0: LIP.x, x1: LIP.x + gap },
    { name: 'D the landing', x0: LIP.x + gap, x1: 4600, floors: [{ x0: LIP.x + gap, x1: 4600, y: 850, style: 'moss_stone' }] },
  ],
});

/** the engine itself: off the top floor onto the run, nothing pressed on the slope, then off the lip as `how` says; where his feet first
 *  come down through the landing's height (x), and whether he stood on the landing */
function fly(s: Setting, gap: number, how: 'press' | 'thrown' | 'none'): { x: number; landed: boolean } {
  return on(s, lipRow(gap), () => {
    const r = new RealPlay(MOSS_TOY, 1);
    r.useRealInput();
    r.stand(340, 500);
    const e = r.e as unknown as { mossRide: MossRide | null; mossPaths: MossPath[] };
    let rode = false, pressed = false, x = NaN;
    for (let i = 0; i < 30 * 10; i++) {
      let pad: Parameters<RealPlay['frame']>[0] = rode ? {} : { right: true };
      if (e.mossRide && how === 'press' && !pressed && mossStep(e.mossPaths, { ...e.mossRide }, { dir: 0, easy: s === 'easy' }, 1 / 30).kind === 'air') {
        pad = { press: true, jump: true };
        pressed = true;
      } else if (rode && !e.mossRide && !r.p.grounded && how !== 'none') {
        pad = how === 'thrown' && !pressed ? { press: true, jump: true } : { jump: true };
        pressed = true;
      }
      const y0 = r.p.y;
      r.frame(pad);
      rode ||= !!e.mossRide;
      if (rode && Number.isNaN(x) && y0 < 850 && r.p.y >= 850) x = r.p.x;
      if (r.p.grounded && r.standingOn >= 0 && r.p.y === 850) return { x, landed: true };
      if (r.p.y > 1500) break;
    }
    return { x, landed: false };
  });
}

for (const s of SETTINGS) {
  test(`${s}: a leaf gap off a lip the engine crosses (Jump pressed on the lip frame, held), realReach crosses too`, () => {
    // (the engine: only the press on the lip frame carries him over; after the throw, or with no leaf, he falls short)
    assert.deepEqual([fly(s, GAP[s], 'press').landed, fly(s, GAP[s], 'thrown').landed, fly(s, GAP[s], 'none').landed], [true, true, false]);
    const r = on(s, lipRow(GAP[s]), () => new RealReach(MOSS_TOY, 1).search());
    assert.ok(r.exitReached, `realReach never reaches the landing: ${JSON.stringify(r.notes)}`);
    assert.deepEqual(r.traps.map((a) => a.key), []);
  });

  test(`${s}: realReach's own lip move (Jump pressed on the lip frame, held) crosses that gap, as the ride bot's press does`, () => {
    on(s, lipRow(GAP[s]), () => {
      const rr = new RealReach(MOSS_TOY, 1);
      const inner = rr as unknown as Inner;
      const plats = (rr as unknown as { sim: { platforms: Platform[] } }).sim.platforms;
      const top = plats.find((p) => p.x === 0)!, land = plats.find((p) => p.y === 850)!;
      const a = inner.standAnchor(top, 200);
      const t = { key: `p${land.id}`, kind: 'p', id: land.id, x0: land.x, x1: land.x + land.width, y: land.y };
      const press = inner.moves(a, t).filter((m) => (m as { lip?: string }).lip === 'press');
      assert.ok(press.length > 0, 'realReach has no move that presses at the lip');
      assert.ok(press.some((m) => inner.run(a, m, t).hit), 'its press at the lip does not cross a gap the engine crosses with that press');
    });
  });

  test(`${s}: a leaf gap past every way off the lip: the engine falls short, and realReach does not cross it`, () => {
    const f = fly(s, TOO_FAR[s], 'press');
    assert.ok(!f.landed && f.x < LIP.x + TOO_FAR[s] - 40, `the engine crossed ${TOO_FAR[s]} px (down at x ${f.x})`);
    const r = on(s, lipRow(TOO_FAR[s]), () => new RealReach(MOSS_TOY, 1).search());
    assert.equal(r.exitReached, false, 'realReach credits a gap the engine cannot cross');
  });
}

// ───── (b) a shelf over a run (4-7's high road): the top floor, a long run down to a rest pool's level moss and its ground end, the
// floor there; a thin shelf over the slope. Its way on is to step off onto the moss and ride on to the floor
const SHELF = { x0: 1000, x1: 1300, y: 720 };
const shelfRow = (): DirectLayout => ({
  width: 3600, height: 1800, spawn: { x: 160, floor: 500 }, exit: { x: 3300, floor: 1100 },
  beats: [
    { name: 'A the top', x0: 0, x1: 400, floors: [{ x0: 0, x1: 400, y: 500, style: 'moss_stone' }] },
    {
      name: 'B the run', x0: 400, x1: 2000,
      moss: [{ pts: [{ x: 400, y: 500 }, { x: 1600, y: 1100 }, { x: 2000, y: 1100 }], ends: ['ground', 'ground'] }],
      floors: [{ x0: SHELF.x0, x1: SHELF.x1, y: SHELF.y, style: 'moss_stone', thin: 24 }],
    },
    { name: 'C the floor', x0: 2000, x1: 3600, floors: [{ x0: 2000, x1: 3600, y: 1100, style: 'moss_stone' }] },
  ],
});

for (const s of SETTINGS) {
  test(`${s}: a shelf over a run: the floor the run hands him to is the floor's own stretch, and a move from the shelf reaches it`, () => {
    on(s, shelfRow(), () => {
      // (the engine: off the shelf's end, onto the moss, handed to the floor)
      const r = new RealPlay(MOSS_TOY, 1);
      r.useRealInput();
      const shelf = r.e.platforms.find((p: Platform) => Math.abs(p.y - SHELF.y) < 1)!, floor = r.e.platforms.find((p: Platform) => p.x === 2000)!;
      r.stand(SHELF.x1 - 40, SHELF.y);
      let rode = false;
      for (let i = 0; i < 30 * 8 && r.standingOn !== floor.id; i++) { r.frame({ right: true }); rode ||= !!(r.e as unknown as { mossRide: unknown }).mossRide; }
      assert.ok(rode && r.standingOn === floor.id, 'the engine does not ride from the shelf to the floor');
      // (realReach: the floor's stretch, walked out from on it, ends where the moss takes him: the floor, not the rest pool before it)
      const rr = new RealReach(MOSS_TOY, 1);
      const inner = rr as unknown as Inner;
      const fa = inner.standAnchor(floor, floor.x + 200);
      assert.ok(fa.a! >= floor.x - 20, `the floor's stretch starts at ${Math.round(fa.a!)}, on the moss before the floor (${floor.x})`);
      // (and from the shelf, a move aimed at that stretch: the slide and the floor, never a stop on the moss short of it)
      const sa = inner.standAnchor(shelf, (SHELF.x0 + SHELF.x1) / 2), t = inner.anchorTarget(fa);
      const hits = inner.moves(sa, t).filter((m) => inner.run(sa, m, t).hit).length;
      assert.ok(hits > 0, 'no move from the shelf reaches the floor');
      // (and the whole search: the shrine on the floor, no place with no way on)
      const res = new RealReach(MOSS_TOY, 1).search();
      assert.ok(res.exitReached, 'the shrine is never reached');
      assert.deepEqual(res.traps.map((a) => a.key), []);
    });
  });
}

// ───── (c) after the shrine's played ending: 4-43's toy, the shrine at a sheer edge he sails off into the white (edgeExitPiece). Once
// the search reached the shrine, the ending stayed latched and carried him into the sail on every later move, wherever he was put; on
// 4-7 every pickup tried after that read as missed. A move from a place before the shrine starts there, and the ending does not take him
for (const s of SETTINGS) {
  test(`${s}: after the shrine's played ending (the sail off a sheer edge), a move from a place before it starts there`, () => {
    setDifficulty(s);
    DIRECT_LEVELS[EDGE_TOY] = { id: EDGE_TOY, layouts: [{ normal: edgeToyLayout('normal'), easy: edgeToyLayout('easy') }] };
    try {
      withFixtureConfig(threadFixtureLevel(EDGE_TOY), () => {
        const rr = new RealReach(EDGE_TOY, 1);
        const res = rr.search();
        assert.ok(res.exitReached, 'the shrine is never reached (the toy needs the ending played)');
        const inner = rr as unknown as Inner & { placeAt(a: Anchor, m: unknown): void; sim: RealPlay };
        const top = inner.sim.platforms.find((p) => p.x === 0)!;
        const a = inner.standAnchor(top, EDGE_ROW.spawn);
        inner.placeAt(a, { start: EDGE_ROW.spawn, takeoff: null, dir: 1, glide: false, aim: EDGE_ROW.spawn + 100 });
        for (let i = 0; i < 6; i++) inner.sim.frame({ right: true });
        const p = inner.sim.p;
        assert.ok(Math.abs(p.x - EDGE_ROW.spawn) < 120 && Math.abs(p.y - EDGE_ROW.top) < 2, `put at the top (${EDGE_ROW.spawn}, ${EDGE_ROW.top}), he is at (${Math.round(p.x)}, ${Math.round(p.y)})`);
      });
    } finally {
      setDifficulty('normal');
    }
  });
}
