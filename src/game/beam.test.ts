/** PLAIN BEAMS THAT STOP HIS HEAD (beam.ts, pieces/beamPiece.ts; ENG-W6LIGHTS, asked for by DIRECT-52): from under it, standing or running, one hop or two, he never comes up through it; off its end he falls past; a stair of them is climbed round their ends */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { chairToy } from './direct/chairsToy.ts';
import { layDirect } from './direct/lay.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { beamLayout, CEILING_TOY, STAIR as S } from './direct/ceilingHarness.ts';
import { BEAM, beamFaults, thickOf, type BeamRow } from './beam.ts';
import { CEIL } from './ceilingStone.ts';
import type { BeamPiece } from './pieces/beamPiece.ts';
import { Hop } from '../../tools/inspect/chairHand.ts';

const stair = (set: 'normal' | 'easy' = 'normal', n = 3, h = 495) => { const L = beamLayout(n, h), r = chairToy(CEILING_TOY, () => L, set), B = (r.e.pieces as Array<{ kind: string }>).find((q) => q.kind === 'beam') as unknown as BeamPiece; r.safe = true; return { r, B, beams: L.beats[0].beams!, L }; };
const wait = (r: ReturnType<typeof stair>['r'], k: number) => { for (let i = 0; i < k; i++) r.frame({}); };
/** how much of him is in the wood of any beam: his body 19 to each side, his head 89 up (px, the lesser way) */
const inWood = (p: { x: number; y: number }, rows: readonly BeamRow[]) => Math.max(0, ...rows.map((b) => (p.y > b.y + 0.6 ? Math.min(p.x + CEIL.half - b.x0, b.x1 - p.x + CEIL.half, b.y + thickOf(b) - (p.y - CEIL.tall)) : 0)));

test('from under any of them, standing or running, one hop or two, the second at any time: his head stops at it, he is never in the wood, and never on it; at all three rises there are in 7-2 (124, 138, 165), both settings; and by the phone\'s own touch', () => {
  for (const set of ['normal', 'easy'] as const) for (const [n, h] of [[3, 495], [1, 330], [5, 825]] as const) for (const touch of [false, true]) {
    const { r, B, beams } = stair(set, n, h), y1 = beams[0].y, rise = S.floor - y1; if (touch) r.useRealInput();
    let k = 0;
    for (let x = beams[0].x0 + 40; x < beams[0].x1 - 40; x += touch ? 97 : 31) for (const second of [0, 4, 7, 10, 13]) for (const dir of [0, 1, -1]) {
      r.stand(x, S.floor); wait(r, 4); if (dir) for (let i = 0; i < 6; i++) r.frame({ right: dir > 0, left: dir < 0 });
      let top: number = S.floor, worst = 0; const from = r.p.x;
      for (let i = 0; i < 40; i++) { r.frame({ press: i === 0 || (second > 0 && i === second), jump: true, right: dir > 0, left: dir < 0 }); const free = r.p.x < beams[0].x0 - 5 || r.p.x > beams[0].x1 + 5; if (free) break; top = Math.min(top, r.p.y); worst = Math.max(worst, inWood(r.p, beams)); if (r.p.grounded && i > 6) break; }
      k++; assert.ok(worst < 0.6 && S.floor - top <= rise - 16 - CEIL.tall + 0.6, `${set}, ${rise} up, from ${Math.round(from - S.x)}, second hop ${second}, ${dir}: ${worst.toFixed(1)} px in the wood, he rose ${Math.round(S.floor - top)}`);
    }
    assert.ok(k > 40 && B.log.length > 30);
  }
});
test('off its end he falls past it, clean: no push of more than a step\'s run, never back up on it, never in the wood; at a walk and at a run, both settings', () => {
  for (const set of ['normal', 'easy'] as const) for (const run of [4, 12, 40]) {
    const { r, beams } = stair(set), b = beams[0]; r.stand(b.x0 + 30 + run * 6, b.y); wait(r, 4);
    let x = r.p.x, off = false, jump = 0;
    for (let i = 0; i < 90 && !(off && r.p.grounded); i++) { r.frame({ left: i < run + 40 && r.p.x > b.x0 - 24 }); jump = Math.max(jump, Math.abs(r.p.x - x)); x = r.p.x; const was = off; if (r.p.y > b.y + 2) off = true; if (was) assert.ok(r.p.y > b.y + 0.6 && inWood(r.p, [b]) < 0.6, `in it at ${Math.round(r.p.x - b.x0)}, ${Math.round(r.p.y - b.y)}`); }
    assert.ok(off && r.p.grounded, `${set} ${run}: down`); assert.ok(jump < 20, `${set} ${run}: ${jump.toFixed(1)} px in one step`);
  }
});
test('the stair: in by the doorway, whose wall stops his head too, up round every end by the footholds, and out at the top, both settings; and nobody gets to a beam any other way than round its end', () => {
  for (const set of ['normal', 'easy'] as const) for (const [n, h] of [[3, 495], [1, 330]] as const) for (const react of [0, 9]) {
    const { r, beams, L } = stair(set, n, h), rise = h / (n + 1), x0 = S.x, x1 = S.x + S.w, top = S.floor - h;
    // (in the doorway he hops: the wall over it holds him)
    r.stand(x1 + 13, S.floor); wait(r, 4); let up = 0; for (let i = 0; i < 25; i++) { r.frame({ press: i === 0 || i === 8, jump: true }); up = Math.max(up, S.floor - r.p.y); } assert.ok(up <= S.door - CEIL.tall + 0.6 && Math.abs(r.p.x - x1 - 13) <= CEIL.graze, `in the doorway he rose ${up}`);
    r.stand(L.spawn.x, S.floor); wait(r, 4);
    const go = (x: number, y: number) => { const w = new Hop({ x, y }, react); for (let f = 0; f < 120; f++) { r.frame(w.pad(r.p)); assert.ok(inWood(r.p, beams) < 0.6); if (r.p.grounded && r.p.y < y + 2 && f > 4) return true; } return false; };
    const walk = (x: number) => { for (let f = 0; f < 200 && Math.abs(r.p.x - x) > 10; f++) r.frame(r.p.x < x ? { right: true } : { left: true }); wait(r, 8); };
    for (let k = 0; k <= n; k++) {
      const far = k % 2 ? x1 : x0, d = k % 2 ? -1 : 1, peg = far + d * 22; walk(far + d * (S.peg + 50));
      assert.ok(go(peg, Math.round(S.floor - (k + 0.5) * rise)), `${set}, ${n} beams: on the foothold of rise ${k + 1} (${Math.round(r.p.x - x0)}, ${Math.round(S.floor - r.p.y)})`);
      assert.ok(go(k === n ? peg : far + d * (S.gape + 34), k === n ? top : Math.round(S.floor - (k + 1) * rise)), `${set}, ${n} beams: up on ${k + 1} (${Math.round(r.p.x - x0)}, ${Math.round(S.floor - r.p.y)})`);
    }
    walk(x1 + 200); assert.equal(r.p.y, top);
  }
});
test('a standing wall, 26 wide and 198 to 400 tall, a doorway under it: solid from both sides, on foot, running and hopping at it, and he stands on its top; both settings', () => {
  for (const set of ['normal', 'easy'] as const) for (const tall of [198, 240, 400]) {
    const L = beamLayout(), W = { x0: 1000, x1: 1026, y: S.floor - 132 - tall, thick: tall }, side = S.floor - 132 - 60;
    // (a ledge on both sides of it, up beside it, and a step over them from which he gets on its top)
    L.beats[0].beams = [W]; L.beats[0].petals = undefined; L.beats[0].floors = [L.beats[0].floors![0], { x0: 700, x1: W.x0, y: side, style: 'moss_stone', thin: 14 }, { x0: W.x1, x1: 1300, y: side, style: 'moss_stone', thin: 14 }, { x0: 1040, x1: 1140, y: W.y - 40, style: 'moss_stone', thin: 14 }, { x0: 1340, x1: L.width, y: S.floor - 495, style: 'moss_stone', thin: 14 }];
    const r = chairToy(CEILING_TOY, () => L, set); r.safe = true;
    for (const d of [1, -1]) for (const hop of [-1, 4, 10, 16]) {
      const face = d > 0 ? W.x0 - CEIL.half : W.x1 + CEIL.half; r.stand(face - d * 130, side); wait(r, 4);
      for (let f = 0; f < 70; f++) { r.frame({ right: d > 0, left: d < 0, press: f === hop || (hop > 0 && f === hop + 9), jump: true }); assert.ok(inWood(r.p, [W]) < 0.6 && ((r.p.x - face) * d < 1 || r.p.y <= W.y + 0.6), `${set} ${tall}, from ${d > 0 ? 'the left' : 'the right'}, hop ${hop}: through it at ${Math.round(r.p.x - W.x0)}, ${Math.round(r.p.y - W.y)}`); if (r.p.y <= W.y + 0.6) break; }
    }
    r.stand(1060, W.y - 40); wait(r, 4); const w = new Hop({ x: W.x0 + 13, y: W.y }, 0); for (let f = 0; f < 90 && !(r.p.grounded && Math.abs(r.p.y - W.y) < 0.6); f++) r.frame(w.pad(r.p)); assert.ok(r.p.grounded && Math.abs(r.p.y - W.y) < 0.6, `on its top (${Math.round(r.p.x - W.x0)}, ${Math.round(r.p.y - W.y)})`);
  }
});
test('two end to end are one: no head comes up between them; and what cannot be is refused in words', () => {
  const two = beamLayout(1, 330), b = two.beats[0].beams![0], mid = Math.round((b.x0 + b.x1) / 2); two.beats[0].beams!.splice(0, 1, { ...b, x1: mid }, { ...b, x0: mid });
  const r = chairToy(CEILING_TOY, () => two, 'normal'); r.safe = true;
  for (const off of [-30, -18, -12, -5, 0, 5, 12, 18, 30]) { r.stand(mid + off, S.floor); wait(r, 4); let top = 9999; for (let i = 0; i < 30; i++) { r.frame({ press: i === 0 || i === 8, jump: true }); top = Math.min(top, r.p.y); } assert.ok(S.floor - top <= 165 - 16 - CEIL.tall + 0.6 && Math.abs(r.p.x - mid - off) < 1, `${off}: rose ${S.floor - top}, moved ${r.p.x - mid - off}`); }
  const ok: BeamRow = { x0: 100, x1: 500, y: 800 }, floor = [{ x0: 0, x1: 900, y: 1000 }];
  assert.deepEqual(beamFaults(ok, floor), []); assert.equal(thickOf(ok), BEAM.thick);
  assert.match(beamFaults({ ...ok, y: 890 }, floor).join(), /86 px of room.*100 at the least/); assert.match(beamFaults({ ...ok, x1: 110 }, floor).join(), /10 wide/); assert.match(beamFaults({ ...ok, thick: 8 }, floor).join(), /8 thick/);
  assert.match(beamFaults(ok, [...floor, { x0: 200, x1: 260, y: 812 }]).join(), /another floor lies in it/); assert.deepEqual(beamFaults(ok, [...floor, { x0: 40, x1: 100, y: 812 }]), [], 'a foothold beside its end'); assert.deepEqual(beamFaults(ok, [...floor, { x0: 400, x1: 700, y: 800 }]), [], 'a floor that runs over it, at its own height');
  assert.throws(() => { const l = beamLayout(); l.beats[0].floors!.push({ x0: S.x + 200, x1: S.x + 260, y: S.floor - 60, style: 'moss_stone', thin: 14 }); layDirect(threadFixtureLevel(CEILING_TOY), l, 'normal'); }, /px of room between it and the floor/);
});
