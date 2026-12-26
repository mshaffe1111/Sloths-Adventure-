/** THE WAY IN (pieces/mothMeetPiece.ts; ENG-W5F): 8-5's first part in gray, on the real engine */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { DT, type Pad } from './realPlay.ts';
import { chairToy } from './direct/chairsToy.ts';
import { mayHurt } from './mayHurt.ts';
import { MOTH_TOY, mothLayout, WAY_IN } from './direct/mothHarness.ts';
import { leavesHang, MEET, type MothMeetPiece } from './pieces/mothMeetPiece.ts';

const toy = () => { const sim = mayHurt(chairToy(MOTH_TOY, (z) => mothLayout('way', z), 'normal')), piece = (sim.e.pieces as unknown as MothMeetPiece[]).find((q) => q.kind === 'mothMeet')!, row = mothLayout('way', 'normal').moths![0]; return { sim, p: sim.p, piece, row, W: row.meets! }; };
/** he walks on to her and flicks `at` s after his hands have closed (under 0: never), the finger off after 0.12 s, with this thumb */
const meet = (at: number, thumb: Pad, cap = 9) => {
  const { sim, p, piece, row, W } = toy(); sim.stand(row.x - 160, W.roof);
  let had = NaN, off = NaN;
  for (let t = 0; t < cap; t += DT) {
    let pad: Pad = { right: Number.isNaN(had) };
    if (piece.carries() && Number.isNaN(had)) had = t;
    if (had >= 0 && at >= 0 && Number.isNaN(off) && t - had >= at) { pad = { ...thumb, press: true, jump: true }; off = t; } else if (off >= 0) pad = { ...thumb, jump: t - off < 0.12 };
    sim.frame(pad);
    if (off >= 0 && t > off + 0.2 && p.grounded) break;
  }
  return { p, piece, W, had, up: p.grounded && p.y < W.top + 8 };
};

test('out of the wood: each root is one hop, and so are the leaves, and nobody can walk past them into a dead end', () => {
  const { sim, p, W } = toy(), steps = [...WAY_IN.roots.map((q) => q[1]), WAY_IN.roof];
  steps.forEach((up, k) => assert.ok(up - (steps[k - 1] ?? 0) <= 96, `root ${k + 1}`));
  // (a thumb held right and a flick whenever he stands still)
  let still = 0, t = 0;
  for (; t < 20 && !(p.grounded && p.y <= W.roof); t += DT) { still = Math.abs(p.vx) < 5 && p.grounded ? still + DT : 0; const go = still > 0.2 || (!p.grounded && p.vy > -60 && p.y < W.floor - WAY_IN.roots[2][1] - 20 && p.jumpsLeft > 0); if (go) still = 0; sim.frame({ right: true, jump: go || p.vy < 0, press: go }); }
  assert.ok(p.grounded && p.y <= W.roof, `on the roof after ${t.toFixed(1)} s`);
});
test('his hands close by themselves, whether he walks on to her slowly or runs on to the bank behind her', () => {
  for (const tap of [1, 3]) { const { sim, piece, row, W } = toy(); sim.stand(row.x - 160, W.roof); let t = 0; for (; t < 6 && !piece.carries(); t += DT) sim.frame({ right: Math.round(t / DT) % tap === 0 }); assert.ok(piece.carries(), `thumb down every ${tap}`); }
});
test('a push gets him up on to the bank at any moment from a quarter of a second on till she sets him down, thumb still or pushing on', () => {
  for (const thumb of [{}, { right: true }] as Pad[]) for (let at = 0.25; at <= MEET.holds; at += 0.15) assert.ok(meet(at, thumb).up, `${at.toFixed(2)} s, ${JSON.stringify(thumb)}`);
});
test('without her he does not get up there, with two hops', () => {
  for (let second = 3; second < 28; second += 2) { const { sim, p, piece, row, W } = toy(); (piece as unknown as { sat: { x: number } }).sat.x = -9000; piece.m.x = -9000; sim.stand(row.x1 - 60, W.roof); for (let k = 0; k < 60; k++) { sim.frame({ right: true, jump: true, press: k === 1 || k === second }); assert.ok(p.y > W.top + 20, `second hop at ${second}`); } }
});
test('who only hangs on is set down in under 4 s, unhurt, she sits again, and he can try again; who pushes himself the wrong way finds her there again', () => {
  const q = meet(-1, {}, MEET.holds + 1.6), hp = toy().p.hp;
  assert.ok(q.p.grounded && Math.abs(q.p.y - q.W.roof) < 6 && q.p.hp === hp);
  assert.ok(q.piece.log.some((l) => l.what === 'down'));
  const { sim, p, piece, row, W } = toy(); sim.stand(row.x - 160, W.roof); let off = NaN, n = 0;
  for (let t = 0; t < 14 && n < 2; t += DT) { let pad: Pad = { right: !piece.carries() && !(t < off + 1) }; if (piece.carries() && Number.isNaN(off) && t > 1.4) { off = t; pad = { left: true, press: true, jump: true }; } else if (t < off + 0.5) pad = { left: true }; sim.frame(pad); n = piece.log.filter((l) => l.what === 'take').length; }
  assert.equal(n, 2, 'his hands close on her a second time'); assert.ok(p.hp === hp);
});
test('she minds her own business till his hands close, and is not cross yet; pushed off she is', () => {
  const { sim, piece, row, W } = toy(); sim.stand(row.x - 300, W.roof); sim.frame({});
  assert.equal(piece.m.glad, true);
  const q = meet(-1, {}, 1.5); assert.equal(q.piece.m.glad, false); assert.equal(q.piece.m.kicks, 0);
  const z = meet(0.6, { right: true }); assert.ok(z.piece.m.kicks > 0); assert.equal(z.piece.hasTheWord(), true);
});
test('nowhere in the wood can he stand where its leaves hide him: every floor is the roof itself, or two thirds of him are seen under them; and one plain flick from anywhere on the last root, standing or running, brings him out on the roof, or he stands where he stood (DIRECT-55)', () => {
  const { sim, W } = toy(), ok = (y: number, x: number) => y <= W.roof + 4 || y - W.roof >= leavesHang(W, x) + 48;
  for (const q of sim.platforms) if (q.x < W.x1) for (const x of [q.x + 1, q.x + q.width / 2, q.x + q.width - 1]) assert.ok(ok(q.y, x), `a floor ${(q.y - W.roof).toFixed(0)} px under the roof, at ${q.x}`);
  let out = 0, tries = 0;
  for (let x = 1020; x < WAY_IN.out - 14; x += 19) for (const run of [false, true]) { tries++;
    const { sim: s, p, W: V } = toy(); s.stand(x, V.floor - WAY_IN.roots[2][1]);
    for (let k = 0; k < 70; k++) { s.frame({ right: k > 0 && (run || k > 2), press: k === 3, jump: k >= 3 && k < 8 }); if (k === 60) out += p.y <= V.roof + 4 ? 1 : 0; if (k > 8 && p.grounded) assert.ok(ok(p.y, p.x), `from ${x}${run ? ', running' : ''}: he stands ${(p.y - V.roof).toFixed(0)} px under the roof`); }
  }
  assert.equal(out, tries, 'one hop is enough, from anywhere on it');
});
