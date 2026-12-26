/** THE QUIET PLACE (pieces/mothQuietPiece.ts; ENG-W5F): 8-5's rest and its find in gray, on the real engine */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { DT, type Pad } from './realPlay.ts';
import { chairToy } from './direct/chairsToy.ts';
import { mayHurt } from './mayHurt.ts';
import { MOTH_TOY, mothLayout, QUIET_PLACE } from './direct/mothHarness.ts';
import { NET_SAYS, type MothQuietPiece } from './pieces/mothQuietPiece.ts';

const toy = () => { const sim = mayHurt(chairToy(MOTH_TOY, (z) => mothLayout('quiet', z), 'normal')), piece = (sim.e.pieces as unknown as MothQuietPiece[]).find((q) => q.kind === 'mothQuiet')!, lay = mothLayout('quiet', 'normal'), Q = lay.moths![0].quiet!; return { sim, p: sim.p, piece, Q, lay }; };
const says = (q: MothQuietPiece) => q.log.map((l) => l.what);

test('he stands still, thumb off: she looks round, away again, and has moved nearer; and only after that she offers, within 3 to 7 s wherever he stands', () => {
  for (const x of [330, 560, 860, 1200]) {
    const { sim, p, piece } = toy(); sim.stand(x, piece.m.y + 36);
    let t = 0; for (; t < 12 && !says(piece).includes('offer'); t += DT) sim.frame({});
    const w = says(piece); assert.equal(w[0], 'look'); assert.ok(w.filter((z) => z === 'look').length >= 3, w.join());
    if (x < 900) assert.ok(w.includes('nearer'), `${x}: ${w.join()}`);
    assert.ok(t > 2.5 && t < 7, `${x}: offers after ${t.toFixed(1)} s`); assert.ok(p.grounded && Math.abs(p.x - x) < 4);
  }
});
test('who only puts the phone down is never carried off; who walks through is not kept, and hears nothing', () => {
  const { sim, p, piece } = toy(); sim.stand(900, piece.m.y + 36);
  for (let t = 0; t < 40; t += DT) { sim.frame({}); assert.ok(p.grounded && !piece.carries()); }
  const b = toy(); b.sim.stand(230, b.piece.m.y + 36); let t = 0;
  const stump = b.sim.platforms.find((q) => q.height > 44 && q.height < 100)!; let up = 0; // (one hop on the way: a stump, 12-26)
  for (; t < 9 && b.p.x < b.Q.x1; t += DT) { const at = b.p.grounded && b.p.y > stump.y + 20 && stump.x - b.p.x > 0 && stump.x - b.p.x < 60; if (at) up = 6; b.sim.frame({ right: true, press: at, jump: up-- > 0 }); }
  assert.ok(t < 5.5, `through in ${t.toFixed(1)} s`); assert.deepEqual(says(b.piece).filter((z) => z !== 'look'), []);
});
/** from her offer on: a hop, and then this thumb while she has him */
const ride = (x: number, thumb: (x: number, mid: number) => Pad, cap = 14) => {
  const { sim, p, piece, Q, lay } = toy(); sim.stand(x, Q.floor);
  for (let t = 0; t < 12 && piece.mode !== 'offers'; t += DT) sim.frame({}); for (let k = 0; k < 30; k++) sim.frame({});
  for (let k = 0; k < 12 && !piece.carries(); k++) sim.frame({ press: k === 0, jump: k < 4 });
  const took = piece.carries(), hp = p.hp; let t = 0;
  for (; t < cap && piece.carries(); t += DT) sim.frame(thumb(p.x, (Q.bough.x0 + Q.bough.x1) / 2));
  for (let k = 0; k < 40; k++) sim.frame({});
  return { sim, p, piece, Q, lay, took, t, hurt: p.hp < hp };
};
test('one hop takes her feet, and she listens: his thumb brings him over the bough, and there she sets him down by the ferns; from anywhere, in under 7 s', () => {
  for (const x of [320, 900, 1150]) {
    const q = ride(x, (at, mid) => (Math.abs(at - mid) < 40 ? {} : at < mid ? { right: true } : { left: true }));
    assert.ok(q.took, `${x}: a hop takes them`); assert.ok(q.t < 7, `${x}: ${q.t.toFixed(1)} s`);
    assert.ok(q.p.grounded && Math.abs(q.p.y - q.Q.bough.y) < 6 && q.p.x > q.Q.bough.x0 && q.p.x < q.Q.bough.x1 && !q.hurt, `${x}: on the bough`);
    assert.ok(says(q.piece).includes('bough') && !says(q.piece).includes('down'));
  }
});
test('who takes her feet and does nothing is set down again unhurt, and she offers once more; who lets go lands unhurt', () => {
  const q = ride(1000, () => ({})); assert.ok(q.took && q.p.grounded && Math.abs(q.p.y - q.Q.floor) < 6 && !q.hurt);
  let t = 0; const n = says(q.piece).filter((z) => z === 'offer').length; for (; t < 14 && says(q.piece).filter((z) => z === 'offer').length === n; t += DT) q.sim.frame({}); assert.ok(t < 12, `again after ${t.toFixed(1)} s`);
  let k = 0; const z = ride(1000, () => ({ press: k === 60, jump: k++ >= 60 })); assert.ok(z.took && !z.hurt && says(z.piece).includes('off')); for (let i = 0; i < 60; i++) z.sim.frame({}); assert.ok(z.p.grounded && !z.hurt);
});
test("the bough: World 8's keepsake lies in its ferns, and without her no hop reaches it", () => {
  const { Q, lay } = toy(), f = lay.beats[0].finds![0]; assert.equal(f.id, 'w8_keepsake'); assert.equal(f.floor, Q.bough.y); assert.ok(f.x > Q.bough.x0 && f.x < Q.bough.x1);
  assert.ok(QUIET_PLACE.bough[2] > 260);
  for (let second = 5; second < 26; second += 4) { const { sim, p } = toy(); sim.stand((Q.bough.x0 + Q.bough.x1) / 2, Q.floor); for (let k = 0; k < 50; k++) { sim.frame({ jump: true, press: k === 1 || k === second }); assert.ok(p.y > Q.bough.y + 40); } }
});
test("the hunters' net: he has had it in his picture before Dot speaks, she says her line once and word for word, and it hangs well apart from the keepsake", () => {
  assert.equal(NET_SAYS, 'Those hunters left a net behind, tied shut with a bow. A bow, Pokey. With loops.');
  const { sim, p, piece, Q, lay } = toy(), said: Array<{ text: string; t: number }> = [], e = sim.e as unknown as { guide(text: string, ...r: unknown[]): void }, was = e.guide.bind(e); e.guide = (text, ...r) => { said.push({ text, t: sim.t }); was(text, ...r); };
  sim.stand(230, Q.floor); const t0 = sim.t; void piece;
  for (let t = 0; t < 6; t += DT) sim.frame({ right: t > 1 && p.x < Q.x1 }); for (let t = 0; t < 4; t += DT) sim.frame({ left: p.x > Q.net });
  const net = said.filter((q) => q.text === NET_SAYS); assert.equal(net.length, 1); assert.ok(net[0].t - t0 >= 0.85, `after ${(net[0].t - t0).toFixed(1)} s`);
  assert.ok(lay.beats[0].finds![0].x - Q.net > 400);
});
