/** THE OFFENDED MOTH (moth.ts, pieces/mothPiece.ts; ENG-W5F) in 8-5's gray toy, on the real engine: what the lead asked of it on 12-24 */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { DT, type Pad } from './realPlay.ts';
import { chairToy } from './direct/chairsToy.ts';
import { mayHurt } from './mayHurt.ts';
import { FIRST_GAP, MOTH_ROW, MOTH_TOY, mothLayout, type MothPart } from './direct/mothHarness.ts';
import { BUD, MOTH, budOpens, budUnder, newMoth, stepMoth, takeMoth, type Moth } from './moth.ts';
import type { MothPiece } from './pieces/mothPiece.ts';
import { playMoth } from '../../tools/difficulty/mothHand.ts';

const toy = (part: MothPart) => { const sim = mayHurt(chairToy(MOTH_TOY, (z) => mothLayout(part, z), 'normal')); return { sim, piece: (sim.e.pieces as Array<{ kind: string }>).find((q) => q.kind === 'moth') as unknown as MothPiece, edge: Math.min(...sim.platforms.map((q) => q.x + q.width)), floor: sim.platforms[0].y }; };

test('a bud begins to open half a second before a kick is right, and stands wide just while it is', () => {
  const m = newMoth({ x: 0, y: 0, x1: 900, buds: [{ x: 300, y: 250, on: 100 }] });
  takeMoth(m, MOTH.carry.on, 0);
  let began = NaN, right = NaN, t = 0;
  for (; m.x < 420; t += DT) {
    stepMoth(m, DT);
    const w = budOpens(m, 0);
    if (w > 0 && Number.isNaN(began)) began = t;
    if (budUnder(m) === 0 && Number.isNaN(right)) right = t;
    assert.equal(w === 1, budUnder(m) === 0, `wide ${w} at ${m.x.toFixed(0)}`);
  }
  assert.ok(Math.abs(right - began - BUD.opens) <= 2 * DT, `began ${(right - began).toFixed(2)} s before`);
  assert.equal(budOpens(m, 0), 0);
});

test('no jump of his own comes near the first gap’s far bank: 200 px short and more, his paws counted', () => {
  let best = 0;
  for (let late = 4; late <= 34; late += 3) {
    const { sim, piece, edge, floor } = toy('first'), p = sim.p;
    piece.moths.length = 0; sim.platforms.splice(1);
    sim.stand(edge - 300, floor);
    for (let k = 0, air = 0; k < 300 && p.y < floor + 200; k++) {
      const jump = p.grounded && !air && p.x > edge - 10;
      if (jump || air) air++;
      sim.frame({ right: true, jump: air > 0, press: jump || air === late });
      if (air > 1 && p.y <= floor - FIRST_GAP.up + 118) best = Math.max(best, p.x - edge);
    }
  }
  assert.ok(best > 200 && best < FIRST_GAP.gap - 200, `he gets ${best.toFixed(0)} of ${FIRST_GAP.gap}`);
});

test('a fall at the first gap costs no heart and puts him back on its bank; at the next one it costs a heart', () => {
  for (const [part, cost] of [['first', 0], ['stairs', 1]] as const) {
    const { sim, piece, edge, floor } = toy(part), p = sim.p, hp = p.hp;
    sim.stand(edge - 60, floor); piece.step(DT, sim.e.pieceHost as never);
    let fell = false;
    for (let k = 0; k < 400 && !(fell && p.grounded); k++) { sim.frame({ right: !fell && p.x < edge + 30 }); if (p.y > floor + 100) fell = true; }
    assert.ok(fell && p.grounded && p.x < edge, `${part}: back on his bank`);
    assert.equal(hp - p.hp, cost, part);
  }
});

test('put back with his thumb still held right he stands; a new push moves him', () => {
  for (const part of ['first', 'stairs'] as const) {
    const { sim, edge, floor } = toy(part), p = sim.p;
    sim.stand(edge - 60, floor);
    let falls = 0, was = false;
    for (let k = 0; k < 300; k++) { sim.frame({ right: true }); const deep = p.y > floor + 100; if (deep && !was) falls++; was = deep; }
    assert.equal(falls, 1, `${part}: he fell ${falls} times`);
    const x = p.x;
    for (let k = 0; k < 3; k++) sim.frame({});
    for (let k = 0; k < 6; k++) sim.frame({ right: true });
    assert.ok(p.x > x + 10, `${part}: he goes again`);
  }
});

test('never a gap without its moth: gone for good or not, she is back where she waits once he stands before her', () => {
  const { sim, piece, edge, floor } = toy('stairs'), m = piece.moths[0];
  sim.stand(edge - 120, floor);
  for (const mode of ['away', 'gone', 'looks', 'back', 'shut'] as const) { m.mode = mode; m.t = 0; m.x = m.row.x + 3000; m.y = m.row.y - 2000; for (let k = 0; k < 60; k++) sim.frame({}); assert.equal(m.mode, 'wait', mode); }
});

test('who only waits on the shut bud is shown upward, and any flick later still bursts it; she sets him down on top, whatever his thumb does', () => {
  for (const push of ['left', 'right'] as const) {
    const { sim, piece, floor } = toy('stairs'), p = sim.p, m = piece.moths[0], b = m.row.buds[1];
    m.x = b.x; m.y = b.y - MOTH.tall; m.bud = 1; m.spent[1] = true; m.mode = 'shut'; m.t = 0;
    p.x = b.x + 20; p.y = b.y - 160; p.vx = p.vy = 0; p.grounded = false;
    for (let k = 0; k < 300; k++) sim.frame({});
    assert.ok(piece.stand && Math.abs(p.x - b.x) < 4, 'he stands on it still');
    sim.frame({ press: true, jump: true });
    let t = 0;
    let high = 0, left = 0, right = 0; for (; t < 8 && !p.grounded; t += DT) { sim.frame({ [push]: true }); high = Math.max(high, m.row.lift!.y - p.y); if (p.y < m.row.lift!.y - 60 && !m.crest) { left = Math.min(left, m.lean ?? 0); right = Math.max(right, m.lean ?? 0); } }
    assert.ok(p.grounded && p.y === m.row.lift!.y && p.x > m.row.x1 + 60, `${push}: ${p.x.toFixed(0)}, ${p.y.toFixed(0)} after ${t.toFixed(1)} s`);
    // (three seconds and more up in the open sky, and she leans the way his thumb does: the lead, 12-26)
    assert.ok(t > 5 && t < 7.6 && high > 250 && p.y < floor - 400, `${push}: ${t.toFixed(1)} s, ${high.toFixed(0)} px over the cliff`); assert.ok(push === 'left' ? left < -0.2 : right > 0.2, `${left} ${right}`);
  }
});

test('a thumb that leans back to stay over her and one that stays pushed on both meet her again, in every gap', () => {
  for (const part of ['first', 'stairs', 'last'] as const) for (const way of ['back', 'stay'] as const) for (const late of [0.3, 0.5]) for (let seed = 1; seed <= 3; seed++) { const q = playMoth(part, way, late, seed); assert.ok(q.over && q.total <= 3, `${part}, ${way}, ${late} s, seed ${seed}: ${q.over ? 'over' : 'not over'}, ${q.total} misses`); }
});

test('the great moon: from anywhere on the last bank, by any hop, or only walking off it, he holds it; and it costs nothing', () => {
  const ways = { 'a tap': [0, 2], 'one hop': [0, 40], 'two hops': [12, 60], 'two, the second late': [26, 60], 'two taps': [8, 2], 'no hop': [-1, 0] } as const;
  for (const [way, [second, hold]] of Object.entries(ways)) for (let back = 0; back <= 400; back += 20) {
    const { sim, piece } = toy('last'), p = sim.p, F = sim.platforms[1], end = F.x + F.width, hp = p.hp;
    sim.stand(end - Math.max(back + 60, 120), F.y);
    let air = 0, t = 0;
    for (; t < 8 && !(piece.moon!.t >= 0); t += DT) {
      const go = second >= 0 && !air && p.grounded && p.x >= end - back - 6;
      if (go || air) air++;
      sim.frame({ right: true, press: go || (second > 0 && air === second), jump: air > 0 && (air < hold || (second > 0 && air >= second && air < second + hold)) });
    }
    assert.ok(piece.moon!.t >= 0 && p.hp === hp, `${way}, ${back} px before the edge: ${piece.moon!.t >= 0 ? 'holds' : 'has nothing'}, ${hp - p.hp} hearts`);
  }
});

test('the little moth flies on and out while he hangs on the moon', () => {
  const { sim, piece } = toy('last'), p = sim.p, m = piece.moths[0], O = piece.moon!;
  m.mode = 'gone'; m.t = 0; m.x = O.x - 300; m.y = O.y; p.x = O.x - 100; p.y = O.y + 40; p.vx = p.vy = 0; p.grounded = false;
  const x = m.x;
  for (let k = 0; k < 60; k++) sim.frame({});
  assert.ok(O.t > 1 && m.x < x - 500, `she is ${(x - m.x).toFixed(0)} px on`);
});

test('she flies him back against the rock he came from: they bump, she turns and carries him on', () => {
  const { sim, piece, edge, floor } = toy('last'), p = sim.p, m = piece.moths[0];
  m.mode = 'back'; m.kicks = 2; m.x = edge + 70; m.y = m.row.y + 80; m.vx = m.vy = 0;
  p.x = edge + 74; p.y = m.y + MOTH.hang - 10; p.vx = p.vy = 0; p.grounded = false;
  let least = 1e9, turned = NaN, bumped = false;
  for (let t = 0; t < 2.2; t += DT) { sim.frame({}); if (p.y > floor + 6 || piece.on) least = Math.min(least, p.x); if (m.bump > 0) { bumped = true; if (Number.isNaN(turned)) turned = t; } }
  assert.ok(piece.on === m, 'he still hangs from her');
  assert.ok(bumped && turned < 0.8, `they bump after ${turned.toFixed(2)} s`);
  assert.ok(least >= edge + 14, `he is not in the rock (${(least - edge).toFixed(0)} px off it)`);
  assert.ok(p.x > edge + 100, `and on she goes: ${(p.x - edge).toFixed(0)}`);
});

test('she never flies through rock, not even to come and look at him', () => {
  const { sim, piece } = toy('last'), p = sim.p, m = piece.moths[0], F = sim.platforms[1];
  for (const [x, y] of [[F.x - 60, F.y + 300], [F.x + 40, F.y + 160], [F.x - 300, F.y + 420]]) {
    m.mode = 'back'; m.t = 0; m.x = x; m.y = y; m.kicks = 4;
    p.x = F.x + 60; p.y = F.y - 60; p.vx = 0; p.vy = 100; p.grounded = false; (piece as unknown as { flew: boolean; last: number }).flew = true;
    let landed = false;
    for (let k = 0; k < 120; k++) { sim.frame({}); if (k > 1) assert.ok(!(m.x > F.x - 30 && m.x < F.x + F.width + 30 && m.y > F.y - 20 && m.y < F.y + F.height), `in the rock at ${m.x.toFixed(0)}, ${m.y.toFixed(0)}`); if ((m.mode as string) === 'looks') landed = true; }
    assert.ok(landed, 'she comes');
  }
});

// (until 12-25, 5:19 PM he stood still upright while the whole gap was shown, 17 px tall on a phone. READ-1: "as small as a bud"; the lead: "upright he must be plain beside the five flowers")
test('the look at the last gap, on a phone both ways up: he is plain in it all the while and never stops; she is in it, and before he leaps the first flower (upright), three and more (sideways)', () => {
  for (const [w, h] of [[390, 844], [844, 390]]) {
    const { sim, edge, floor, piece } = toy('last'), p = sim.p, e = sim.e as unknown as Record<string, unknown> & { camera: { x: number; viewportWidth: number } };
    delete e.updateCamera; e.viewCssW = w; e.viewCssH = h; // (the real camera)
    sim.stand(edge - 760, floor); for (let t = 0; t < 0.5; t += DT) sim.frame({});
    const from = p.x, m = piece.moths[0]; let least = Infinity, most = 0, she = 0;
    for (let t = 0; t < 8 && p.x < edge - 20; t += DT) {
      sim.frame({ right: true }); const c = e.camera, right = c.x + c.viewportWidth;
      assert.ok(p.x < from + 20 || Math.abs(p.vx) > 100, 'he never stops');
      least = Math.min(least, (72 * w) / c.viewportWidth); most = Math.max(most, m.row.buds.filter((b) => b.x < right - 10).length); if (m.x < right - 10) she += DT;
    }
    const where = `${w} wide`; assert.ok(p.x >= edge - 20, where);
    assert.ok(least >= (w < h ? 38 : 34), `${where}: he is ${least.toFixed(0)} px tall at least`);
    assert.ok(most >= (w < h ? 1 : 3), `${where}: ${most} flowers in the picture`); assert.ok(she >= 1, `${where}: she is in it for ${she.toFixed(1)} s`);
  }
});

for (const part of ['first', 'stairs', 'last'] as const) test(`${part}: a quick and a slow hand get over with an ordinary flick, the finger off within a quarter of a second, and with one that stays; mashing or holding right never does`, () => {
  for (const finger of ['lifts', 'stays'] as const) for (const way of ['wait', 'back', 'stay'] as const) for (const late of [0.3, 0.5]) for (let seed = 1; seed <= 3; seed++) { const q = playMoth(part, way, late, seed, 120, false, 'normal', finger); assert.ok(q.over && q.total <= 4, `finger ${finger}, ${way}, ${late} s, seed ${seed}: ${q.over ? 'over' : 'not over'}, ${q.total} misses`); }
  // (over the first gap a mashed flick whose finger stays glides across: the ledge has to be in reach of an ordinary flick, and so it is in the leaf's. The lead, 12-24: "so easy that nothing is judged there, that is right for a first gap")
  for (const way of part === 'first' ? (['mash', 'run'] as const) : (['mash', 'mashleaf', 'run'] as const)) for (let seed = 1; seed <= 2; seed++) assert.equal(playMoth(part, way, 0.3, seed, 40).over, false, `${way} ${seed}`);
});

test('a newcomer, one push in three at any moment, is over the first gap within three tries', () => {
  for (const late of [0.3, 0.5]) for (let seed = 1; seed <= 12; seed++) { const q = playMoth('first', 'new', late, seed, 60); assert.ok(q.over && q.total <= 2, `${late} s, seed ${seed}: ${q.total} lost`); }
});

test('the third bud of the last gap: one light, 0.6 s and longer, wherever he catches her and however often he has missed; and from every moment of it an ordinary flick meets her again, his thumb following her (DIRECT-64)', () => {
  /** caught at x with so many misses; he flicks so long after the light came (under 0: never), the finger off after 0.12 s */
  const one = (x: number, misses: number, wait: number) => {
    const { sim, piece } = toy('last'), p = sim.p, m = piece.moths[0], lights: Array<[number, number]> = [], inner = piece as unknown as { misses: number; last: number };
    sim.stand(MOTH_ROW.edge - 60, sim.platforms[0].y); sim.frame({});
    inner.misses = misses; inner.last = 0; m.mode = 'back'; m.kicks = 2; m.spent[0] = m.spent[1] = true;
    m.x = m.row.x + x; m.y = m.row.y + 60; p.x = m.x; p.y = m.y + MOTH.hang; p.vx = 0; p.vy = 20; p.grounded = false;
    let on = false, t0 = NaN, kick = NaN;
    for (let t = 0; t < 7; t += DT) {
      const has = !!piece.on; if (has && Number.isNaN(t0)) t0 = t;
      let pad: Pad = {};
      if (Number.isNaN(kick)) {
        const lit = has && budUnder(m) === 2;
        if (lit) { if (!on) lights.push([t, t]); lights[lights.length - 1][1] = t + DT; assert.equal(budOpens(m, 2), 1, 'and it looks it'); }
        on = lit;
        if (wait >= 0 && lit && t - lights[0][0] >= wait) { pad = { right: true, jump: true, press: true }; kick = t; }
        if (!Number.isNaN(t0) && !has && t > t0 + 0.2) break;
      } else {
        if (has && t > kick + 0.1) return { lights, meets: true };
        const d = m.x - p.x; pad = { jump: t - kick < 0.12, ...(t - kick < 0.3 || Math.abs(d) < 14 ? {} : d > 0 ? { right: true } : { left: true }) };
        if (p.grounded && t > kick + 0.2) break;
      }
      sim.frame(pad);
    }
    return { lights, meets: false };
  };
  for (const misses of [0, 3, 6]) for (const x of [400, 440, 480, 500, 540, 580, 620]) {
    const { lights } = one(x, misses, -1), where = `caught at ${x}, ${misses} misses`;
    assert.equal(lights.length, 1, `${where}: one light, not ${lights.length}`);
    const long = lights[0][1] - lights[0][0];
    assert.ok(long >= 0.6, `${where}: ${long.toFixed(2)} s`);
    for (const wait of [0, 0.25, 0.5, long - 0.2]) assert.ok(one(x, misses, wait).meets, `${where}: a flick ${wait.toFixed(2)} s into it`);
  }
});

test('they fly out of the picture first, and only then is it over; it takes no longer than it did, give or take a second', () => {
  const { sim, piece } = toy('last'), p = sim.p, O = piece.moon!;
  p.x = O.x - 20; p.y = O.y + 100; p.vy = 60; p.grounded = false;
  let out = NaN;
  for (let t = 0; t < 12 && !piece.ends(); t += DT) { sim.frame({}); if (Number.isNaN(out) && O.y + O.at.r + 90 < sim.e.camera.y) out = O.t; }
  assert.ok(piece.ends() && out <= O.t && O.t < 7.5, `out at ${out.toFixed(1)} s, over at ${O.t.toFixed(1)} s`);
});

test('the petal beside the cliff: a push that way within three quarters of a second of her taking him has it; without one she carries him past it', () => {
  for (const [after, side] of [[0.4, 'left'], [0.75, 'left'], [99, 'left'], [0.4, 'right']] as const) {
    const { sim, piece } = toy('stairs'), p = sim.p, m = piece.moths[0], b = m.row.buds.length - 1, bud = m.row.buds[b];
    m.mode = 'shut'; m.t = 1; m.bud = b; m.x = bud.x; m.y = bud.y - MOTH.tall; m.spent.fill(true);
    p.x = bud.x; p.y = bud.y - 60; p.vy = 100; p.grounded = false;
    let up = 0;
    for (let t = 0; t < 12 && (m.mode as string) !== 'away'; t += DT) { if ((m.mode as string) === 'lifts') up += DT; sim.frame(piece.stand ? { press: piece.stand.t > 0.5, jump: true } : up >= after ? { [side]: true } : {}); }
    assert.equal(m.mode as string, 'away', 'she brings him up');
    assert.equal(piece.got[0][0] > 0, after < 1 && side === 'left', `${after} s, ${side}`);
  }
});

test('the last push to the far bank has its own light, and a quick hand with an ordinary flick makes it nine times of ten', () => {
  const row = mothLayout('last', 'normal').moths![0], home = row.buds[row.buds.length - 1].x, before = row.buds[row.buds.length - 2].x;
  let made = 0, tried = 0;
  for (const way of ['wait', 'back', 'stay', 'new'] as const) for (let seed = 1; seed <= 10; seed++) {
    let at = NaN;
    // (a push from the last bud on: what comes before it, into the dark while her back is turned, is another mistake)
    for (const l of playMoth('last', way, 0.3, seed, 90).log) { if (l.what === 'kick') at = l.x; if (l.what === 'over' || l.what === 'miss') { if (at > (home + before) / 2) { tried++; if (l.what === 'over') made++; } at = NaN; } }
  }
  assert.ok(tried >= 30 && made >= tried * 0.9, `${made} of ${tried}`);
});

test('while her back is turned every bud is dark, and a push drops her on none; the moment she turns back the light is there', () => {
  const row = mothLayout('last', 'normal').moths![0];
  for (const kicks of [2, 3, 4]) for (let x = 0; x < 900; x += 5) {
    const m = newMoth(row); m.x = row.x + x; m.kicks = kicks; for (let k = 0; k < kicks; k++) m.spent[k] = true; m.mode = 'held';
    m.t = 0.1; assert.ok(budUnder(m) === -1 && row.buds.every((_, k) => budOpens(m, k) === 0), `after ${kicks} pushes, at ${x}`);
  }
});

test('the third bud opens only as she turns her back: before that it is shut wherever she has him, and never two stand open at once', () => {
  const row = mothLayout('last', 'normal').moths![0];
  for (const kicks of [0, 1, 2, 3]) for (let x = 0; x < 900; x += 5) {
    const m = newMoth(row); m.x = row.x + x; m.kicks = kicks; for (let k = 0; k < kicks; k++) m.spent[k] = true;
    m.mode = 'held'; m.t = 1.2;
    const open = row.buds.map((_, k) => budOpens(m, k)).filter((q) => q === 1).length;
    if (kicks < 2) assert.ok(budOpens(m, 2) === 0 && budUnder(m) !== 2, `after ${kicks} pushes, at ${x}`);
    assert.ok(open <= 1, `after ${kicks} pushes, at ${x}: ${open} open`);
  }
});

test('the first gap teaches the trick: with one push nobody is over without her flower, whenever he pushes, one hop or two, the leaf held or not (DIRECT-55)', () => {
  let ways = 0;
  for (const hops of [1, 2]) for (const leaf of [false, true]) for (let w = 0.1; w < 3.2; w += 0.15) {
    const { sim, edge, floor } = toy('first'), p = sim.p, piece = (sim.e.pieces as Array<{ kind: string }>).find((q) => q.kind === 'moth') as unknown as MothPiece, m = piece.moths[0];
    sim.stand(edge - 220, floor); for (let k = 0; k < 20; k++) sim.frame({});
    let hop = NaN, hung = 0, off = NaN;
    for (let t = 0; t < 9; t += DT) {
      let pad: Pad = { right: true };
      if (Number.isNaN(hop) && p.x > edge - 24) { hop = t; pad = { right: true, press: true, jump: true }; } else if (hop >= 0 && hops === 2 && !piece.on && Number.isNaN(off) && Math.abs(t - hop - 0.3) < DT / 2) pad = { right: true, press: true, jump: true }; else if (t < hop + 0.15) pad.jump = true;
      if (piece.on && Number.isNaN(off)) { hung += DT; if (hung >= w) { pad = { right: true, press: true, jump: true }; off = t; } } else if (off >= 0) pad = { right: true, jump: t < off + 0.12 || leaf };
      sim.frame(pad);
      if (p.grounded && p.x > m.row.x1 + 34) { assert.ok(m.spent.some(Boolean), `over without a flower: ${hops} hops, ${leaf ? 'leaf' : 'no leaf'}, push after ${w.toFixed(2)} s`); break; }
      if (hop >= 0 && t > hop + 0.5 && p.grounded) break;
    }
    ways++;
  }
  assert.ok(ways > 80);
});

test('an arm\'s length from the far ledge and high enough for it his hands are for the ledge: she does not take him away from it with her back turned', () => {
  for (const part of ['first', 'last'] as const) for (const over of [-30, 10, 50]) for (const off of [20, 50]) {
    const { sim } = toy(part), p = sim.p, piece = (sim.e.pieces as Array<{ kind: string }>).find((q) => q.kind === 'moth') as unknown as MothPiece, m = piece.moths[0], far = m.row.x1 + 40, ledge = sim.platforms.find((q) => q.height >= 50 && Math.abs(q.x - far) < 14)!;
    for (let k = 0; k < 4; k++) sim.frame({});
    m.kicks = 5; m.mode = 'back'; m.x = far - off; m.y = ledge.y + over - MOTH.hang; m.line = m.y; p.x = far - off; p.y = ledge.y + over; p.vx = 150; p.vy = 80; p.grounded = false;
    for (let t = 0; t < 2.5 && (!p.grounded || piece.carries()); t += DT) sim.frame({ right: true });
    assert.ok(p.grounded && p.x > far - 12 && Math.abs(p.y - ledge.y) < 6 && !piece.log.some((l) => l.what === 'take'), `${part}, feet ${over} under its top, ${off} before it`);
  }
});

test('a flower that looks lit counts: from the first frame its light is seen to the last, and a tenth of a second on, a push drops her on that flower; and none that is not lit shows any of its light (DIRECT-55, the lead 12-25)', () => {
  for (const part of ['first', 'stairs', 'last'] as const) {
    // (he hangs on and never pushes: which frames is a flower lit)
    const go = (pushAt: number) => {
      const { sim, edge, floor } = toy(part), p = sim.p, piece = (sim.e.pieces as Array<{ kind: string }>).find((q) => q.kind === 'moth') as unknown as MothPiece, m = piece.moths[0], lit: Array<{ k: number; bud: number }> = [];
      sim.stand(edge - 60, floor); for (let k = 0; k < 30; k++) sim.frame({});
      p.x = m.x; p.y = m.y + MOTH.hang + 6; p.vx = 150; p.vy = 60; p.grounded = false;
      for (let k = 0; k < 120; k++) {
        sim.frame(k === pushAt ? { right: true, press: true, jump: true } : { right: k > pushAt && pushAt >= 0 });
        if (k === pushAt) return { lit, bud: m.bud, mode: m.mode };
        const n = piece.litNow(); if (n >= 0) lit.push({ k, bud: n });
      }
      return { lit, bud: -1, mode: m.mode };
    };
    const { lit } = go(-1); assert.ok(lit.length > 4, `${part}: ${lit.length} frames of light`);
    for (const q of lit) for (const late of q === lit[lit.length - 1] || !lit.some((z) => z.k === q.k + 1) ? [1, 2] : [1]) { const r = go(q.k + late); assert.equal(r.bud, q.bud, `${part}: lit at frame ${q.k}, pushed ${late} later: flower ${r.bud}`); }
  }
});

test('a hand that only mashes, on Easy too, never waits for her: set back she is on her way home at once, and he meets her again and again (she stayed out over the gap for ever)', () => {
  for (const setting of ['normal', 'easy'] as const) for (const seed of [1, 2, 3]) {
    const log = playMoth('first', 'mash', 0.3, seed, 60, false, setting).log, takes = log.filter((l) => l.what === 'take').length;
    assert.ok(takes >= 8, `${setting}, hand ${seed}: she had him ${takes} times in a minute`);
  }
});

test('the child who looks first: on Easy she carries him a second longer from the second catch on, slower, so that the light under her is longer there too (ENG-BOTS2; the lead, 12-26); Normal is as it was', () => {
  const second = (part: 'first' | 'stairs', set: 'normal' | 'easy') => {
    const sim = chairToy(MOTH_TOY, (z) => mothLayout(part, z), set), p = sim.p, big = sim.platforms.filter((q) => q.height > 120).sort((a, b) => a.x - b.x), m = (sim.e.pieces as unknown as Array<{ kind: string; moths: Moth[] }>).find((z) => z.kind === 'moth')!.moths[0], edge = big[0].x + big[0].width;
    sim.stand(edge - 150, big[0].y); let c = 0, held = false, holds = 0, lit = 0, off = -1;
    for (let t = 0; t < 14 && !(c === 2 && !held && holds); t += DT) {
      const h = m.mode === 'held'; if (h && !held) { c++; holds = lit = 0; } held = h; if (h) { holds += DT; if (budUnder(m) >= 0) lit += DT; } if (h && c === 1 && lit > 0.2 && off < 0) off = 0;
      sim.frame({ right: !h || c === 1, press: (c === 0 && p.grounded && p.x > edge - 70) || off === 0, jump: (c === 0 && (!p.grounded || p.x > edge - 70)) || (off >= 0 && off < 5) }); if (off >= 0) off++;
    }
    return { c, holds, lit };
  };
  for (const part of ['first', 'stairs'] as const) { const n = second(part, 'normal'), e = second(part, 'easy'); assert.deepEqual([n.c, e.c], [2, 2]); assert.ok(e.holds - n.holds >= 0.9, `${part}: ${n.holds.toFixed(1)} s, on Easy ${e.holds.toFixed(1)} s`); assert.ok(e.lit > n.lit * 1.8, `${part}: lit ${n.lit.toFixed(1)} s, on Easy ${e.lit.toFixed(1)} s`); }
});
