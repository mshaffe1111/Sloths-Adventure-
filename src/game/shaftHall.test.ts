/**
 * THE SHAFT HALL (ENG-38B half B; the toy direct/shaftHarness.ts, 3-82) on the REAL engine (RealPlay, the game's own touch layer), both
 * settings:
 *   P4  the cradle: the bead SET into it (a tap in reach) latches it, the kit's latching gate lifts, and the bead rolls home to his feet;
 *       a bead THROWN so it drops through the cradle's mouth within CRADLE.mouth (30 px) of its middle latches it the same way, and one
 *       that drops just outside does not (it lies on the moss beside the cradle, and the gate stays shut)
 *   P3  up the shaft: a bead lying on a ledge keeps that ledge and the one under it lit while he stands on the lower one; a bead lying
 *       two ledges over him (out of his double jump: BEAD.high) rolls home to his feet after BEAD.wait s, never a dead end; one a ledge
 *       over him stays where it is
 *   P5  the eye pairs beside the shaft: there while the shaft is dark, and as the bead lights the span by one it narrows, slides away from
 *       the light and is gone; a pair the light does not reach stays. No hit box: nothing about him changes
 *   (c) the room's 'roll' line (RoomTips.roll, the bead row's `rolled`; a TEST line laid on the toy here only): said the first time a bead
 *       he THREW is lost and rolls home, and never for a cradle's roll home, a respawn's or one left out of reach
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { RealPlay, withFixtureConfig } from './realPlay.ts';
import { setDifficulty } from './difficulty.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { SHAFT_TOY, SHAFT_ROW as T, shaftToyLayout } from './direct/shaftHarness.ts';
import { BEAD, CRADLE, flyStep, throwStart, type Body } from './puzzleKit.ts';

type Setting = 'easy' | 'normal';
type It = { variant: string; mode: string; x: number; y: number; plat: number };
type Room = {
  box: { x0: number; x1: number; y0: number; y1: number };
  items: It[]; ledges: Array<{ lit: boolean; plat: { id: number; x: number; y: number; width: number; broken?: boolean } }>;
  cradles: Array<{ x: number; y: number; lit: boolean }>; gates: Array<{ open: boolean }>; told: Set<string>;
};
type Kit = { rooms: Room[]; held: unknown; output(room: Room, id: string): boolean; onRespawn(): void };
type EyesRun = { phase: string };
type Eng = { kit: Kit; player: { x: number; y: number; vx: number; vy: number; grounded: boolean; facing: 1 | -1 }; pieces: Array<{ kind: string; runs?: EyesRun[] }>; stop(): void };

/** the toy's layout, with a test 'roll' line on its bead row when asked (words on the toy only) */
function layout(s: Setting, rolled?: string) {
  const L = shaftToyLayout(s);
  if (rolled) L.beats[0].beads![0].rolled = rolled;
  return L;
}

function hall(setting: Setting, rolled?: string) {
  setDifficulty(setting);
  DIRECT_LEVELS[SHAFT_TOY] = { id: SHAFT_TOY, layouts: [{ normal: layout('normal', rolled), easy: layout('easy', rolled) }] };
  const r = withFixtureConfig(threadFixtureLevel(SHAFT_TOY), () => new RealPlay(SHAFT_TOY, 1));
  r.useRealInput(undefined, true);
  const e = r.e as unknown as Eng;
  const room = e.kit.rooms[0];
  const bead = room.items.find((q) => q.variant === 'bead')!;
  const n = (k: number) => { for (let i = 0; i < k; i++) r.frame(); };
  const go = (x: number) => {
    const dir = x > e.player.x ? 1 : -1;
    for (let i = 0; i < 900 && (x - e.player.x) * dir > 4; i++) r.frame(dir > 0 ? { right: true } : { left: true });
    n(12);
  };
  const tap = () => { r.frame({ punch: true }); n(20); };
  const thro = (d: 1 | -1 = 1) => { r.frame({ kick: d }); n(60); };
  /** stand him at x on the floor y, facing `f`, still (a mechanics test: where he stands is the input) */
  const stand = (x: number, y: number, f: 1 | -1) => {
    Object.assign(e.player, { x, y, vx: 0, vy: 0, facing: f });
    n(6);
    Object.assign(e.player, { x, vx: 0, facing: f });
  };
  /** lay the bead down at rest on a platform (its own light shows a ledge it lies on) */
  const lay = (plat: number, x: number, y: number) => { Object.assign(bead, { mode: 'rest', plat, x, y }); n(2); };
  const lit = () => room.ledges.map((l) => (l.lit && !l.plat.broken ? 1 : 0)).join('');
  const eyes = () => e.pieces.find((q) => q.kind === 'eyes')!.runs!.map((q) => q.phase);
  return {
    r, e, room, bead, n, go, tap, thro, stand, lay, lit, eyes,
    done() { e.stop(); delete DIRECT_LEVELS[SHAFT_TOY]; setDifficulty('normal'); },
  };
}

/** where a forward throw from (x, feet y) facing right crosses the cradle's mouth line on its way down (the game's own flight, flyStep) */
function mouthCross(x: number, feet: number, mouthY: number): number {
  const b: Body = throwStart('fwd', x, feet, 1);
  const world = { platforms: [], box: { x0: -1e5, x1: 1e5, y0: -1e5, y1: 1e5 }, baskets: [], levers: [] };
  for (let i = 0; i < 400; i++) {
    const py = b.y;
    flyStep(b, world as never);
    if (b.vy > 0 && py <= mouthY && b.y >= mouthY) return b.x;
  }
  return NaN;
}
/** the stand x (whole px) whose forward throw crosses the mouth line `d` px past the cradle's middle (the nearest to it) */
function standFor(cx: number, feet: number, d: number): number {
  let best = cx - 200, bd = Infinity;
  for (let x = cx - 400; x < cx; x++) {
    const off = mouthCross(x, feet, feet - CRADLE.mouthY) - cx - d;
    if (Math.abs(off) < bd) { bd = Math.abs(off); best = x; }
  }
  return best;
}

for (const setting of ['easy', 'normal'] as const) {
  test(`P4 ${setting}: set into the cradle, the bead latches it, the gate lifts and the bead rolls home to his feet`, () => {
    const h = hall(setting);
    try {
      h.go(T.drip - 30);
      h.tap();
      assert.equal(h.bead.mode, 'held');
      assert.equal(h.room.gates[0].open, false, 'the gate is shut before');
      h.go(T.cradle - 40);
      h.tap();
      assert.equal(h.room.cradles[0].lit, true, 'set in, it latched the cradle');
      assert.ok((h.bead.mode as string) === 'roll' || (h.bead.mode as string) === 'rest', `it left the cradle (${h.bead.mode})`);
      h.n(Math.ceil(BEAD.roll * 30) + 10);
      assert.equal(h.room.gates[0].open, true, 'the gate is up');
      assert.equal(h.bead.mode, 'rest');
      assert.ok(Math.abs(h.bead.x - h.e.player.x) < 40 && h.bead.y === T.low, `it rolled home to his feet (bead ${Math.round(h.bead.x)}, he ${Math.round(h.e.player.x)})`);
      // (and he has it for the next room: a tap picks it up, the cradle stays latched and the gate up)
      h.tap();
      assert.equal(h.bead.mode, 'held');
      h.n(60);
      assert.ok(h.room.cradles[0].lit && h.room.gates[0].open, 'latched for good');
    } finally {
      h.done();
    }
  });

  // (the mouth is 30 px either side of its middle, the level's number (DIRECT-38): 28 px in latches, 34 px out does not, whatever the
  //  constant says, so a wider or narrower mouth is caught here)
  for (const [what, d, latches] of [['in, 28 px from its middle', 28, true], ['just outside, 34 px', 34, false]] as const) {
    test(`P4 ${setting}: a bead THROWN to drop through the cradle's mouth ${what}: ${latches ? 'latches it' : 'does not'}`, () => {
      const h = hall(setting);
      try {
        h.go(T.drip - 30);
        h.tap();
        const x = standFor(T.cradle, T.low, d);
        const cross = mouthCross(x, T.low, T.low - CRADLE.mouthY) - T.cradle;
        assert.ok(Math.abs(cross - d) < 8, `a stand found for ${d} px (${cross.toFixed(1)})`);
        h.stand(x, T.low, 1);
        assert.equal(h.bead.mode, 'held');
        h.thro();
        assert.equal(h.room.cradles[0].lit, latches, `crossing the mouth ${cross.toFixed(1)} px from its middle (the bead at ${Math.round(h.bead.x)}, ${h.bead.mode})`);
        h.n(Math.ceil(BEAD.roll * 30) + 10);
        assert.equal(h.room.gates[0].open, latches, latches ? 'the gate is up' : 'the gate stays shut');
        if (latches) assert.ok((h.bead.mode as string) === 'rest' && Math.abs(h.bead.x - h.e.player.x) < 40, 'and the bead rolled home to his feet');
        else assert.ok((h.bead.mode as string) === 'rest' && h.bead.x - T.cradle > CRADLE.mouth, `it lies on the moss past the cradle (${Math.round(h.bead.x)})`);
      } finally {
        h.done();
      }
    });
  }

  test(`P3 ${setting}: up the shaft, a landed bead keeps its ledge and the one under it lit while he stands on the lower one; two ledges over him it rolls home`, () => {
    const h = hall(setting);
    try {
      const L = h.room.ledges, S = T.ledges;
      assert.equal(h.lit().slice(0, 8), '00000000', 'the shaft is dark');
      // (he stands on ledge 1 (its light is the bead's on ledge 2 over him); the bead lies on ledge 2)
      h.lay(L[2].plat.id, S[2].x, S[2].y);
      h.stand(S[1].x, S[1].y, -1);
      for (let i = 0; i < 90; i++) {
        h.r.frame();
        assert.equal(h.lit().slice(1, 4), '111', 'the landed bead keeps its ledge, the one under it and the one over it lit');
        assert.equal(h.r.standingOn, L[1].plat.id, 'he stands on ledge 1 the whole time');
      }
      assert.equal(h.bead.mode, 'rest', 'a ledge over him: it stays');
      // (now the bead two ledges over him, on ledge 3: out of his double jump; after BEAD.wait s it rolls home to his feet)
      h.lay(L[3].plat.id, S[3].x, S[3].y);
      h.n(Math.floor(BEAD.wait * 30) - 6);
      assert.equal(h.bead.mode, 'rest', `it waits ${BEAD.wait} s first`);
      h.n(10);
      assert.equal(h.bead.mode, 'roll', 'then it rolls home');
      h.n(Math.ceil(BEAD.roll * 30) + 6);
      assert.ok((h.bead.mode as string) === 'rest' && h.bead.plat === L[1].plat.id, `to his feet on ledge 1 (${h.bead.mode} on ${h.bead.plat})`);
    } finally {
      h.done();
    }
  });

  test(`P5 ${setting}: the eye pairs beside the shaft leave as the bead lights the span by them; a pair the light does not reach stays`, () => {
    const h = hall(setting);
    try {
      const L = h.room.ledges, S = T.ledges;
      h.n(30);
      assert.deepEqual(h.eyes(), ['there', 'there'], 'both pairs watch the dark shaft');
      // (the bead set down at the shaft's foot lights no span by them)
      h.lay(1, S[0].x, T.low);
      h.n(30);
      assert.deepEqual(h.eyes(), ['there', 'there'], 'a light at the foot does not reach them');
      // (on ledge 2 its light reaches the low pair: it narrows, slides away and is gone; the high pair stays)
      h.lay(L[2].plat.id, S[2].x, S[2].y);
      h.n(3);
      assert.deepEqual(h.eyes(), ['leaving', 'there']);
      h.n(45);
      assert.deepEqual(h.eyes(), ['gone', 'there']);
      // (on ledge 3 it reaches the high pair too)
      h.lay(L[3].plat.id, S[3].x, S[3].y);
      h.n(3);
      assert.deepEqual(h.eyes(), ['gone', 'leaving'], 'on ledge 3 the high pair goes');
    } finally {
      h.done();
    }
  });

  test(`(c) ${setting}: the 'roll' line is said once, the first time a bead he THREW is lost and rolls home; never on a latch, a respawn or out of reach`, () => {
    const h = hall(setting, 'TEST: it came back');
    try {
      const L = h.room.ledges, S = T.ledges;
      const said = () => h.room.told.has('roll');
      h.go(T.drip - 30);
      h.tap();
      // (a latch's roll home: quiet)
      h.go(T.cradle - 40);
      h.tap();
      h.n(Math.ceil(BEAD.roll * 30) + 10);
      assert.equal(h.room.cradles[0].lit, true);
      assert.equal(said(), false, 'a cradle\'s roll home says nothing');
      // (a respawn's roll home: quiet)
      h.lay(L[0].plat.id, S[0].x, S[0].y);
      h.stand(S[0].x - 160, T.low, 1);
      h.e.kit.onRespawn();
      h.n(Math.ceil(BEAD.roll * 30) + 10);
      assert.ok((h.bead.mode as string) === 'rest' && h.bead.y === T.low, `it rolled home on the respawn (${h.bead.mode})`);
      assert.equal(said(), false, 'a respawn\'s roll home says nothing');
      // (left out of reach, two ledges over him: quiet)
      h.lay(L[1].plat.id, S[1].x, S[1].y);
      h.n(Math.ceil((BEAD.wait + BEAD.roll) * 30) + 12);
      assert.ok((h.bead.mode as string) === 'rest' && h.bead.y === T.low, `it rolled home from out of reach (${h.bead.mode} ${Math.round(h.bead.y)})`);
      assert.equal(said(), false, 'an out-of-reach roll home says nothing');
      // (a throw of his lost out of the room, back past the drip: the line, once)
      h.go(h.e.player.x < h.bead.x ? h.bead.x - 24 : h.bead.x + 24);
      h.tap();
      assert.equal(h.bead.mode as string, 'held');
      h.stand(T.spawn, T.low, -1);
      h.thro(-1);
      assert.ok(['roll', 'rest'].includes(h.bead.mode as string), `lost, it rolls home (${h.bead.mode})`);
      assert.equal(said(), true, 'a lost throw says the line');
      h.n(Math.ceil(BEAD.roll * 30) + 10);
      h.tap();
      h.stand(T.spawn, T.low, -1);
      const before = h.room.told.size;
      h.thro(-1);
      assert.equal(h.room.told.size, before, 'and only the first time');
    } finally {
      h.done();
    }
  });
}

// ───────────── the room check knows the cradle and the light-only ledge (ENG-38C) ─────────────
// puzzleCheck's solver said "room beads-1: its way on (gate2) can never be opened" on this toy: it knew no cradle (a glowing thing set or
// thrown in latches it, and its latching gate lifts), it flew a thrown bead through every unlit light-only ledge (in play the thing's own
// light makes each solid as it comes: it can only touch a ledge it lights), and it took the ledge he stood on away once he picked the bead
// up (in play a shown ledge never goes out from under his feet). Taught all three, the toy validates CLEAN, both settings.
{
  const { layDirect } = await import('./direct/lay.ts');
  const { validateStage } = await import('./levelCheck.ts');
  for (const s of ['normal', 'easy'] as const) {
    test(`ENG-38C ${s}: the shaft hall (3-82) validates CLEAN: both cradles latch their gates, the bead tossed up the shaft's light-only ledges`, () => {
      setDifficulty(s);
      DIRECT_LEVELS[SHAFT_TOY] = { id: SHAFT_TOY, layouts: [{ normal: layout('normal'), easy: layout('easy') }] };
      const cfg = threadFixtureLevel(SHAFT_TOY);
      const st = withFixtureConfig(cfg, () => layDirect(cfg, layout(s), s));
      assert.deepEqual(validateStage(st).errors, [], s);
    });
  }
}
