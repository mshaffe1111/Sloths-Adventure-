// 3-7's pieces on the loop toy (ENG-37A; direct/loopHarness.ts, 3-86): P5 the flags in the order he meets them (a loop runs both ways
// in x), P1 the dark threads and ledges (always a climb and solid, faint glints, out of reach from below), P2 the let-down root (down when
// he crosses its knot, kept after a respawn and on a flag's resume, rolled on a fresh start; climbed back up to the roof).
// Each in the REAL engine (realPlay.ts) where it moves him; the run itself is castBots' own (castRun, tools/inspect/loopBots.ts).
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { RealPlay, withFixtureConfig } from './realPlay.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { LOOP, LOOP_TOY, loopToyLayout } from './direct/loopHarness.ts';
import { flagFurther } from './gen2/tower.ts';
import { MODES } from './stageModes.ts';
import { layDirect, type DirectLayout } from './direct/lay.ts';
import { validateStage } from './levelCheck.ts';
import { GLINT, glintShow, ledgeGlints, threadGlints } from './glint.ts';
import { FERN } from './fernPiece.ts';
import { crossedKnot, LET_DOWN, pastKnot, type LetDownPiece } from './pieces/letDownPiece.ts';
import { ROPE_OVERLAP } from './rope.ts';
import { setDifficulty } from './difficulty.ts';
import { firstTimer, FT_ADULT } from '../../tools/inspect/firsttimer.ts';
import { waysideApplies, stageLine } from './wayside.ts';

const id = LOOP_TOY;
DIRECT_LEVELS[id] = { id, layouts: [{ normal: loopToyLayout('normal'), easy: loopToyLayout('easy') }] };
const cfg = threadFixtureLevel(id);
const inToy = <T>(fn: () => T): T => withFixtureConfig(cfg, fn);
const SETTINGS = ['normal', 'easy'] as const;

// ───────────── P5: the flags in the order he meets them ─────────────

test('P5 a loop layout (flagsMet) lays its flags in the order he meets them, west and roof included', () => {
  const st = layDirect(cfg, loopToyLayout('normal'), 'normal');
  const F = LOOP.flags;
  assert.deepEqual(st.checkpoints!.map((c) => [c.x, c.y, c.order]), [[F.mid, LOOP.mid, 0], [F.roofW, LOOP.roof, 1], [F.roofE, LOOP.roof, 2], [F.far, LOOP.far, 3]]);
});

test('P5 flagFurther: on a loop a flag WEST of the start (and the next roof flag) is further on; by x it never was', () => {
  const st = layDirect(cfg, loopToyLayout('normal'), 'normal');
  const [mid, roofW, roofE, far] = st.checkpoints!;
  const spawn = { x: st.spawnX, y: st.spawnY };
  assert.equal(flagFurther(st, MODES.right, mid, spawn), true, 'the shaft\'s flag, 800 px west of the start, is the first one he meets');
  assert.equal(flagFurther(st, MODES.right, roofW, mid), true);
  assert.equal(flagFurther(st, MODES.right, roofE, roofW), true);
  assert.equal(flagFurther(st, MODES.right, far, roofE), true);
  // (and never back: a flag met earlier is not further than one met later, whatever its x)
  assert.equal(flagFurther(st, MODES.right, roofW, roofE), false);
  assert.equal(flagFurther(st, MODES.right, mid, far), false);
});

test('P5 a layout that does not declare its order keeps x, exactly as before (every live level)', () => {
  const L: DirectLayout = { ...loopToyLayout('normal') };
  delete L.flagsMet;
  const st = layDirect(cfg, L, 'normal');
  assert.ok(st.checkpoints!.every((c) => c.order === undefined));
  assert.deepEqual(st.checkpoints!.map((c) => c.x), [...st.checkpoints!.map((c) => c.x)].sort((a, b) => a - b));
  const mid = st.checkpoints!.find((c) => c.x === LOOP.flags.mid)!;
  assert.equal(flagFurther(st, MODES.right, mid, { x: st.spawnX, y: st.spawnY }), false, 'by x, as every stage before');
});

test('P5 the level check reads a loop\'s flags in its met order, and the toy (each end of its roof root over a roof, levelCheck 3b) is CLEAN', () => {
  // (ENG-37C: an EMPTY error list, both settings, not one message absent: 37A's root started 250 px in over the roof and its
  //  "rope does not join two ledges" and the unreachable exit and flags past it hid behind a check of one message)
  for (const s of SETTINGS) {
    setDifficulty(s);
    const r = validateStage(layDirect(cfg, loopToyLayout(s), s));
    assert.deepEqual(r.errors, [], `${s}: ${r.errors.join('; ')}`);
  }
  // (and the join it stands on: each end of the roof root at least ROPE_OVERLAP - 8 over a roof, the west one an easy catch ~200 in)
  assert.ok(LOOP.roofW[1] - LOOP.root[0] >= 150, 'the west end ~200 in');
  assert.equal(LOOP.root[1] - LOOP.roofE[0], ROPE_OVERLAP);
});

test('levelCheck 3b: a rope joins two ledges when each end lies over its ledge by at least ROPE_OVERLAP - 8 (any further in); less is no join', () => {
  const at = (x0: number) => validateStage(layDirect(cfg, { ...loopToyLayout('normal'), beats: loopToyLayout('normal').beats.map((b) => (b.roots ? { ...b, roots: b.roots.map((r) => ({ ...r, x0 })), letDowns: undefined } : b)) }, 'normal')).errors;
  for (const x0 of [LOOP.roofW[1] - ROPE_OVERLAP, LOOP.roofW[1] - ROPE_OVERLAP + 6, LOOP.roofW[1] - 120, LOOP.roofW[1] - 400]) assert.deepEqual(at(x0), [], `west end ${LOOP.roofW[1] - x0} over the roof`);
  for (const x0 of [LOOP.roofW[1] - 20, LOOP.roofW[1] + 40]) assert.ok(at(x0).some((e) => /rope #\d+ does not join two ledges/.test(e)), `west end ${LOOP.roofW[1] - x0} over the roof: no join`);
});

// ───────────── the run itself: every flag taken in turn, the root let down, the exit ─────────────

for (const s of SETTINGS) {
  test(`P5+P2 ${s}: the first-timer (castBots' adult) goes west, up, east over the start, down: every flag taken in met order, the root let down, the exit`, () => {
    setDifficulty(s);
    const held: string[] = [];
    let rolledAtStart = true, downAt = NaN, offThreads = 0, barBack = 0, barWas = 0, barMax = 0;
    const r = inToy(() => firstTimer(id, 1, { ...FT_ADULT, setting: s }, {
      cap: 300, dotSetting: true,
      onFrame: (sim) => {
        const e = sim.e as unknown as { checkpoint: { x: number; y: number }; pieces: Array<{ kind: string }> };
        const k = `${e.checkpoint.x},${e.checkpoint.y}`;
        if (held[held.length - 1] !== k) held.push(k);
        const ld = e.pieces.find((p) => p.kind === 'letDown') as unknown as LetDownPiece;
        if (sim.t < 0.1 && ld.runs[0].down) rolledAtStart = false;
        if (Number.isNaN(downAt) && ld.runs[0].down) downAt = sim.p.x;
        // (P1: the dark climb threads are never off, not for one frame)
        offThreads += sim.vines.filter((v) => v.rope && v.id !== ld.runs[0].d.vineId && v.off).length;
        // (P5b: the bar he is shown never goes back, the whole loop)
        const b = (sim.e as unknown as { routeBar: { ratio(): number } | null }).routeBar?.ratio() ?? NaN;
        if (b < barWas - 1e-9) barBack++;
        barWas = b;
        barMax = Math.max(barMax, b);
      },
    }));
    assert.equal(r.end, 'shrine', `${s}: ended ${r.end}`);
    assert.equal(r.rescues, 0);
    const F = LOOP.flags;
    assert.deepEqual(held, [`${LOOP.spawn},${LOOP.hub}`, `${F.mid},${LOOP.mid}`, `${F.roofW},${LOOP.roof}`, `${F.roofE},${LOOP.roof}`, `${F.far},${LOOP.far}`], `${s}: the flags he held, in turn`);
    assert.ok(rolledAtStart, 'rolled at the start');
    assert.ok(Math.abs(downAt - LOOP.knot) < 40, `${s}: let down at his crossing of the knot (x ${downAt}, knot ${LOOP.knot})`);
    assert.equal(offThreads, 0, 'a dark thread is always a climb');
    assert.equal(barBack, 0, `${s}: the HUD bar never went back`);
    assert.ok(barMax > 0.97, `${s}: the bar reached the totem (${barMax.toFixed(3)})`);
  });
}

// ───────────── P5b: the HUD bar on a loop reads the met order ─────────────

/** the bar the HUD is handed each step (engine.ts onProgressUpdate's distance ratio) */
const barSpy = (rp: RealPlay): { last: number } => {
  const o = { last: NaN };
  (rp.e as unknown as { callbacks: { onProgressUpdate: (...a: unknown[]) => void } }).callbacks.onProgressUpdate = (...a: unknown[]) => { o.last = a[4] as number; };
  return o;
};

for (const s of SETTINGS) {
  test(`P5b ${s}: walking WEST from the start (the loop's first leg) the HUD bar rises and never goes back`, () => {
    setDifficulty(s);
    inToy(() => {
      const rp = new RealPlay(id, 1);
      const bar = barSpy(rp);
      rp.frame({});
      const start = bar.last;
      let lo = start, prev = start;
      for (let f = 0; f < 30 * 6 && rp.p.x > LOOP.threadA + 60; f++) {
        rp.frame({ left: true });
        assert.ok(bar.last >= prev - 1e-9, `${s}: the bar went back at x ${Math.round(rp.p.x)}: ${prev.toFixed(3)} -> ${bar.last.toFixed(3)}`);
        prev = bar.last;
        lo = Math.min(lo, bar.last);
      }
      assert.ok(rp.p.x < LOOP.threadA + 80, `${s}: he walked west to the shaft (x ${Math.round(rp.p.x)})`);
      assert.ok(bar.last > start + 0.05, `${s}: the bar rose on the way west (${start.toFixed(3)} -> ${bar.last.toFixed(3)})`);
    });
  });
}

test('P5b a stage whose flags carry no order keeps the travel mode\'s bar (no met bar)', async () => {
  const { metBarOf } = await import('./routeBar.ts');
  const L: DirectLayout = { ...loopToyLayout('normal') };
  delete L.flagsMet;
  assert.equal(metBarOf(layDirect(cfg, L, 'normal')), null);
  assert.ok(metBarOf(layDirect(cfg, loopToyLayout('normal'), 'normal')));
});

// ───────────── the toy says no other stage's story line ─────────────

test('the loop toy gets no wayside asides (on 3-2\'s config at mini 9 it said 3-9\'s "Seems to me we\'ve been here."); a real stage still does', () => {
  assert.equal(cfg.miniIndex, 9, 'the toy rows borrow 3-2\'s config at mini 9 (threadFixtureLevel)');
  assert.equal(waysideApplies(cfg), false);
  // (3-7's own row says 3-7's line, never 3-9's: the line is picked by world and number)
  assert.equal(waysideApplies({ ...cfg, asides: undefined, miniIndex: 7 }), true);
  assert.notEqual(stageLine(3, 7)?.text, stageLine(3, 9)?.text);
});

// ───────────── P1: the dark threads and ledges ─────────────

test('P1 the glints: whole in the dark, gone by FERN.litAt (where the thread itself shows in her light), steady', () => {
  assert.equal(glintShow(0.15), 1, 'the lamp stretch\'s darkest (1 - 0.85)');
  assert.equal(glintShow(GLINT.dim), 1);
  assert.equal(glintShow(FERN.litAt), 0);
  assert.equal(glintShow(1), 0);
  const m = glintShow((GLINT.dim + FERN.litAt) / 2);
  assert.ok(m > 0.2 && m < 0.8);
  // (cool, never the fern's warm gold: blue over red in the core)
  const [r, , b] = GLINT.core.match(/\d+/g)!.map(Number);
  assert.ok(b > r);
  // (fixed points: the same stage draws the same glints, and none moves with time)
  const t = { x: 900, top: 700, bottom: 1150 };
  assert.deepEqual(threadGlints(t), threadGlints(t));
  assert.ok(threadGlints(t).length >= 10);
  assert.ok(ledgeGlints({ x0: 476, x1: 980, y: 1150 }).every((p) => p.y > 1150 && p.y < 1160));
});

test('P1 the toy lays its dark threads (climbs, never off) and ledges with glints; the chasm\'s hanging threads are scenery', () => {
  const st = layDirect(cfg, loopToyLayout('normal'), 'normal');
  assert.equal(st.glints!.threads.length, 5);
  assert.equal(st.glints!.ledges.length, 3);
  for (const x of [LOOP.threadA, LOOP.threadB, LOOP.threadC]) {
    const v = st.vines.find((q) => q.x === x)!;
    assert.ok(v && v.vineType === 'tree_climb' && !v.off, `thread at ${x} is a climb`);
  }
  for (const x of LOOP.hangs) assert.ok(!st.vines.some((v) => v.x === x), `the hanging thread at ${x} is no climb`);
  assert.throws(() => layDirect(cfg, { ...loopToyLayout('normal'), beats: [{ name: 'x', x0: 0, x1: 100, threads: [{ x: 50, top: 10, bottom: 90, look: 'lit', glints: true }] }] }, 'normal'), /glints are for a dark thread/);
});

for (const s of SETTINGS) {
  test(`P1 ${s}: from the hall floor the far side is out of reach: no run-up and double jump (any second-press timing) takes a thread or the far ledge`, () => {
    setDifficulty(s);
    for (let k = 3; k <= 21; k += 2) inToy(() => {
      const rp = new RealPlay(id, 1);
      rp.useRealInput();
      rp.stand(LOOP.hall - 320, LOOP.hub);
      let jumped = false, n = 0, reached = '';
      for (let f = 0; f < 150; f++) {
        const atLip = rp.p.x >= LOOP.hall - 24;
        const press = (!jumped && atLip) || (jumped && n === k);
        if (!jumped && atLip) jumped = true;
        if (jumped) n++;
        rp.frame({ right: true, press, jump: press || (jumped && n < k + 8) });
        // (any thread taken from the hall's run-up is a way across from below: the far one, or any hung within his reach)
        if (rp.p.climbing) reached = `thread at x ${rp.vines.find((v) => v.id === rp.p.climbingVineId)?.x}`;
        if (rp.p.grounded && Math.abs(rp.p.y - LOOP.far) < 4 && rp.p.x > LOOP.farX - 20) reached = 'far ledge';
      }
      assert.ok(jumped, 'he jumped at the lip');
      assert.equal(reached, '', `${s}, second press ${k} frames on: took the ${reached}`);
    });
  });
}

// ───────────── P2: the let-down root ─────────────

test('P2 the knot: crossed either way; not by standing on it', () => {
  assert.equal(crossedKnot(2490, 2510, 2500), true);
  assert.equal(crossedKnot(2510, 2490, 2500), true);
  assert.equal(crossedKnot(2480, 2495, 2500), false);
  assert.equal(crossedKnot(2500, 2500, 2500), false);
});

test('P2 a catch at or past the knot (its far side from the roll) counts; on the roll\'s side it does not, whichever side the roll lies', () => {
  // (roll west of the knot, as the toy and 3-7 lay it: past is east)
  assert.equal(pastKnot(1460, 1440, 1424), true);
  assert.equal(pastKnot(1440, 1440, 1424), true, 'on the knot');
  assert.equal(pastKnot(1420, 1440, 1424), false);
  // (roll east of the knot: past is west)
  assert.equal(pastKnot(2480, 2500, 2576), true);
  assert.equal(pastKnot(2520, 2500, 2576), false);
});

const letDownOf = (rp: RealPlay) => (rp.e as unknown as { pieces: Array<{ kind: string }> }).pieces.find((p) => p.kind === 'letDown') as unknown as LetDownPiece;
const HELD = { t: 0, lives: 3, score: 0, got: [], beat: [], n: {}, kills: {}, seen: [] };
const respawn = (rp: RealPlay) => (rp.e as unknown as { respawnAtCheckpoint(r: string): void }).respawnAtCheckpoint('pit');

test('P2 hanging from the root, his crossing of the knot lets it down; it unrolls, and its climb is there', () => inToy(() => {
  const rp = new RealPlay(id, 1);
  const rope = rp.ropes.find((r) => r.x0 < LOOP.knot && r.x1 > LOOP.knot)!;
  const ld = letDownOf(rp);
  const vine = rp.vines.find((v) => v.id === ld.runs[0].d.vineId)!;
  assert.equal(vine.off, true, 'rolled: no climb');
  rp.hang(rope, LOOP.knot - 80, rope.y + 86);
  rp.frame({});
  assert.equal(ld.runs[0].down, false, 'caught on the roll\'s side of the knot: still rolled');
  for (let f = 0; f < 60 && !ld.runs[0].down; f++) rp.frame({ right: true });
  assert.equal(ld.runs[0].down, true, 'down once he crept over the knot');
  assert.equal(vine.off, false);
  assert.ok(LET_DOWN.unroll <= 1);
}));

// (ENG-37C) the let-down on a CATCH: a running jump off the lip catches the root already past the knot (3-7 hangs its root join-compliant,
// its end 44 px over the lip, with the knot just past the lip): his first hanging step there lets it down; on the roll's side it never does
for (const s of SETTINGS) {
  test(`P2 ${s}: a catch PAST the knot lets it down at once; a catch on the roll's side that never crosses does not`, () => {
    setDifficulty(s);
    inToy(() => {
      const a = new RealPlay(id, 1);
      const rope = a.ropes.find((r) => r.x0 < LOOP.knot && r.x1 > LOOP.knot)!;
      const ld = letDownOf(a);
      a.hang(rope, LOOP.knot + 40, rope.y + 86);
      a.frame({});
      assert.equal(ld.runs[0].down, true, `${s}: caught at ${LOOP.knot + 40}, past the knot ${LOOP.knot}: down`);
      assert.equal(a.vines.find((v) => v.id === ld.runs[0].d.vineId)!.off, false);
      // (caught on the roll's side, then hanging there or creeping back toward the lip: never down)
      const c = new RealPlay(id, 1);
      const lc = letDownOf(c);
      c.hang(rope, LOOP.knot - 50, rope.y + 86);
      for (let f = 0; f < 45; f++) c.frame(f < 15 ? {} : { left: true });
      assert.equal(lc.runs[0].down, false, `${s}: caught on the roll's side, never crossed: rolled`);
      assert.ok(c.p.x < LOOP.knot, `${s}: he stayed on the roll's side (x ${Math.round(c.p.x)})`);
    });
  });
}

test('P2 kept down after a respawn; a flag\'s resume past it finds it down; a fresh start (from the map) lays it rolled', () => inToy(() => {
  // (a respawn before he ever hung from the root lets nothing down)
  const z = new RealPlay(id, 1);
  respawn(z);
  z.frame({});
  assert.equal(letDownOf(z).runs[0].down, false, 'a respawn on a fresh run: rolled');
  // (down, then a lost life: still down)
  const a = new RealPlay(id, 1);
  const rope = a.ropes.find((r) => r.x0 < LOOP.knot && r.x1 > LOOP.knot)!;
  a.hang(rope, LOOP.knot - 60, rope.y + 86);
  for (let f = 0; f < 60; f++) a.frame({ right: true });
  assert.equal(letDownOf(a).runs[0].down, true);
  respawn(a);
  a.frame({});
  assert.equal(letDownOf(a).runs[0].down, true, 'a respawn puts nothing back');
  // (the phone's resume at the east roof's flag: every flag up to it reached, then a respawn there, engine.ts startAtFlag)
  const b = new RealPlay(id, 1);
  assert.equal(letDownOf(b).runs[0].down, false, 'a fresh start: rolled');
  (b.e as unknown as { startAtFlag(at: object): void }).startAtFlag({ x: LOOP.flags.roofE, y: LOOP.roof, run: HELD });
  assert.equal(letDownOf(b).runs[0].down, true, 'resumed past it: down');
  assert.equal(b.vines.find((v) => v.id === letDownOf(b).runs[0].d.vineId)!.off, false);
  // (resumed at the west roof's flag, before the knot: rolled)
  const c = new RealPlay(id, 1);
  (c.e as unknown as { startAtFlag(at: object): void }).startAtFlag({ x: LOOP.flags.roofW, y: LOOP.roof, run: HELD });
  assert.equal(letDownOf(c).runs[0].down, false, 'resumed before it: rolled');
}));

for (const s of SETTINGS) {
  test(`P2 ${s}: once down, from the hub floor he climbs it straight up to the roof (the hub joins the roof)`, () => {
    setDifficulty(s);
    inToy(() => {
      const rp = new RealPlay(id, 1);
      rp.useRealInput();
      const ld = letDownOf(rp);
      const vine = rp.vines.find((v) => v.id === ld.runs[0].d.vineId)!;
      // (let it down as he would: over the knot on the root)
      const rope = rp.ropes.find((r) => r.x0 < LOOP.knot && r.x1 > LOOP.knot)!;
      rp.hang(rope, LOOP.knot - 60, rope.y + 86);
      for (let f = 0; f < 40; f++) rp.frame({ right: true });
      assert.equal(vine.off, false);
      // (on the hub floor beside it: walk to it, then up)
      rp.stand(LOOP.letDown - 120, LOOP.hub);
      let top = Infinity;
      for (let f = 0; f < 30 * 12; f++) {
        const mid = rp.p.x;
        // (at its top he steps off onto the roof whose lip it hangs from: the west roof's, ENG-37C)
        const toRoof = LOOP.letDown > LOOP.roofW[1] && LOOP.letDown < LOOP.roofE[0] && LOOP.letDown - LOOP.roofW[1] < LOOP.roofE[0] - LOOP.letDown ? 'left' : 'right';
        rp.frame(rp.p.climbing || Math.abs(mid - LOOP.letDown) < 14 ? { up: true, [toRoof]: rp.p.y < LOOP.roof + 20 } : { right: mid < LOOP.letDown, left: mid > LOOP.letDown });
        if (rp.p.grounded) top = Math.min(top, rp.p.y);
      }
      assert.ok(Math.abs(top - LOOP.roof) < 4, `${s}: stood on the east roof (his feet at best ${top}, the roof ${LOOP.roof})`);
    });
  });
}
