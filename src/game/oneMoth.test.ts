/** ONE MOTH ALL THROUGH (pieces/oneMothPiece.ts; ENG-W5F) in 8-5's gray toy, on the real engine */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { DT } from './realPlay.ts';
import { chairToy } from './direct/chairsToy.ts';
import { mayHurt } from './mayHurt.ts';
import { MOTH_TOY, mothLayout } from './direct/mothHarness.ts';
import { MOTH, type Moth } from './moth.ts';
import { FRIEND, type MothPiece } from './pieces/mothPiece.ts';
import type { OneMothPiece } from './pieces/oneMothPiece.ts';

const toy = () => { const sim = mayHurt(chairToy(MOTH_TOY, (z) => mothLayout('whole', z), 'normal')), wood = mothLayout('whole', 'normal').moths![0].x1, big = sim.platforms.filter((q) => q.height > 120 && q.x >= wood).sort((a, b) => a.x - b.x); /* (the banks past the wood) */ return { sim, p: sim.p, big, piece: (sim.e.pieces as Array<{ kind: string }>).find((q) => q.kind === 'moth') as unknown as OneMothPiece }; };

test('on every bank the one moth is in the part he is in, there within a second, and nobody else is seen; he goes back, and so does she', () => {
  const { sim, p, big, piece } = toy();
  // (bank -> part: before the first gap; the two banks of the walk with her; before the cliff; on top of it, where it is quiet. The wood is part 0)
  const parts = [1, 2, 2, 3, 4];
  for (const k of [0, 1, 2, 3, 4, 3, 1, 0, 4]) {
    const q = big[k];
    piece.leg.leaves();
    sim.stand(q.x + (k === 1 || k === 2 ? 90 : q.width - 330), q.y);
    let there = NaN;
    for (let t = 0; t < 1.6; t += DT) {
      sim.frame({});
      assert.ok(piece.legs.filter((z) => !z.quiet).length === 1, 'one moth');
      const m = piece.her();
      if (Number.isNaN(there) && piece.at === parts[k] && Math.abs(m.x - p.x) < 1100 && (['wait', 'held'].includes(m.mode) || (piece.at === 4 && m.mode === 'away'))) there = t;
    }
    assert.equal(piece.at, parts[k], `bank ${k}`);
    assert.ok(there <= 1.2, `bank ${k}: there after ${there.toFixed(1)} s`);
  }
});

test('she is crosser from part to part, and what he said in one part is not heard in the next', () => {
  const { piece } = toy(), moods = piece.legs.flatMap((q, i) => (['mothMeet', 'mothQuiet', 'mothFly'].includes(q.kind) ? [] : [piece.her(i).mood ?? 0])); // (as he first meets her she smiles, where it is quiet she is quiet, and after the firefly she has forgotten that she is cross)
  assert.equal(moods.length, piece.legs.length - 4);
  assert.ok(moods.every((q, i) => !i || q > moods[i - 1]), moods.join(' '));
  for (const q of piece.legs) { (q as unknown as { said: unknown }).said = { text: 'Sorry!', t: 0 }; q.leaves(); assert.equal((q as unknown as { said: unknown }).said, null); }
});

test('who grabs her and never flicks stands again, in every entry of the menu and in every gap, whatever his thumb does (DIRECT-64)', () => {
  let tried = 0;
  for (const part of ['whole', 'first', 'stairs', 'last', 'along', 'light'] as const) for (const pad of [{}, { right: true }, { left: true }]) {
    const lay = () => { const sim = mayHurt(chairToy(MOTH_TOY, (z) => mothLayout(part, z), 'normal')); return { sim, q: (sim.e.pieces as Array<{ kind: string }>).find((z) => ['moth', 'along', 'mothLight'].includes(z.kind)) as unknown as { carries(): boolean; on?: unknown; stand?: unknown; moths?: Moth[]; m?: Moth; at?: number; lamps?: unknown } }; };
    const rows = mothLayout(part, 'normal').moths!;
    // (the gaps: each row's own, and at the lamps one for each bank they begin from; a light he throws himself has nobody to hang on to till he leaps: mothThrow.test.ts)
    const gaps = rows.flatMap((r, i) => (r.ends || r.meets || r.quiet ? [] : r.lamps ? r.lamps.filter((z) => !z.after && !z.jar).map((z) => ({ i, x: z.waits.x, y: z.waits.y, buds: false })) : [{ i, x: r.x, y: r.y, buds: r.buds.length > 0 }]));
    for (const g of gaps) {
      const { sim, q } = lay(), p = sim.p, bank = sim.platforms.filter((z) => z.height > 120 && z.x < g.x).sort((a, b) => b.x - a.x)[0], has = () => q.carries() || !!q.on, her = () => (q.moths ? q.moths[g.i] : q.m!);
      sim.stand(Math.min(g.x - 200, bank.x + bank.width - 60), bank.y);
      for (let t = 0; t < 2.5; t += DT) sim.frame({});
      if (g.buds) { p.x = her().x; p.y = her().y + MOTH.hang + 6; p.vy = 60; p.grounded = false; }
      let held = 0, stood = NaN;
      for (let t = 0; t < 30 && Number.isNaN(stood); t += DT) { const h = has(); if (h) held += DT; sim.frame(h || held ? pad : { right: true }); if (held && !has() && p.grounded) stood = t; }
      const where = `${part}, at ${Math.round(g.x)}, ${JSON.stringify(pad)}`;
      assert.ok(held > 0.3, `${where}: she had him`);
      assert.ok(stood < 20, `${where}: held ${held.toFixed(1)} s, stood after ${stood.toFixed(1)} s`);
      tried++;
    }
  }
  assert.equal(tried, 3 * (10 + 1 + 1 + 1 + 1 + 4)); // (the light that flies away is two more in the whole; lamp, flower, lamp one more in it and at the lamps)
});

test('with every petal she is not cross at the end: she waits by the edge, flies him round the great moon and sets him on it, and they fly on together; one petal short she wears the three he has, and she goes', () => {
  for (const all of [true, false]) for (const way of ['walks', 'flicks', 'stands'] as const) {
    const { sim, p, big, piece } = toy(), q = big[big.length - 2], last = piece.legs[piece.legs.length - 1] as MothPiece, hp = p.hp;
    for (const g of piece.got as number[][]) for (let k = 0; k < g.length; k++) g[k] = 1;
    if (!all) (piece.got as number[][]).find((g) => g.length)![0] = 0;
    // (he comes down on the last bank, over the last gap)
    sim.stand(q.x - 260, q.y); for (let t = 0; t < 0.2; t += DT) sim.frame({});
    piece.legs.forEach((z, i) => { z.quiet = i !== piece.legs.length - 1; }); piece.at = piece.legs.length - 1;
    (last as unknown as { flew: boolean; last: number }).flew = true; (last as unknown as { last: number }).last = 0;
    p.x = q.x + 90; p.y = q.y - 40; p.vx = 0; p.vy = 100; p.grounded = false;
    let carried = 0, moon = NaN, over = NaN, away = 0, glad = false, worn = NaN, smiles = NaN;
    for (let t = 0; t < 24 && Number.isNaN(over); t += DT) {
      const took = !!last.round?.has;
      sim.frame(last.stops() || way === 'stands' && t < 6 ? {} : { right: true, ...(way === 'flicks' && (took ? carried > 1 : p.x > q.x + q.width - 60) ? { press: true, jump: true } : {}) });
      if (last.round?.has) carried += DT;
      if (last.moths[0].glad) { glad = true; if (Number.isNaN(smiles)) smiles = t; }
      { const w = last.moths[0].wears; if (Number.isNaN(worn) && w && w.t >= FRIEND.each * (w.n - 1) + FRIEND.flies) { worn = t; assert.deepEqual([w.n, w.of], [all ? 4 : 3, 4]); } }
      if (Number.isNaN(moon) && last.moon!.t >= 0) moon = t;
      if (last.moon!.t > 0 && last.round) away = Math.max(away, Math.hypot(last.moths[0].x - last.moon!.x, last.moths[0].y - last.moon!.y));
      if (last.log.some((l) => l.what === 'home')) over = t; // (she has set him down: the way out)
    }
    const where = `${all ? 'all' : 'one short'}, ${way}`;
    assert.ok(moon >= 0 && over > moon, `${where}: on the moon at ${moon.toFixed(1)}, over at ${over.toFixed(1)}`);
    assert.equal(p.hp, hp, where);
    assert.equal(glad, all, where);
    if (all) assert.ok(worn <= smiles, `${where}: the petals are on her head (${worn.toFixed(1)} s) before she smiles (${smiles.toFixed(1)} s)`); else assert.deepEqual([last.moths[0].wears?.n, last.moths[0].wears?.of], [3, 4], `${where}: she wears the three`);
    if (all && way !== 'flicks') assert.ok(carried > 3 && carried < 5, `${where}: she had him ${carried.toFixed(1)} s`);
    if (!all) assert.equal(carried, 0, where);
    if (all) assert.ok(away < 700, `${where}: she stays with them, ${away.toFixed(0)} px off at most`);
  }
});

test('the end keeps her: with every petal, with some, with none, running on or standing still, she comes down beside him, never leaves him again, and flies on with him and the great moon (READ-1: "and her?")', () => {
  for (const have of [4, 2, 0]) for (const way of ['runs', 'stands'] as const) {
    const { sim, p, big, piece } = toy(), q = big[big.length - 2], last = piece.legs[piece.legs.length - 1] as MothPiece, where = `${have} petals, ${way}`;
    let k = 0; for (const g of piece.got as number[][]) for (let i = 0; i < g.length; i++) g[i] = k++ < have ? 1 : 0;
    sim.stand(q.x + 60, q.y);
    let met = NaN, far = 0, off = 0, over = NaN;
    for (let t = 0; t < 26 && Number.isNaN(over); t += DT) {
      sim.frame(last.stops() || (way === 'stands' && t < 10) ? {} : { right: true });
      const m = last.moths[0], O = last.moon!;
      if (m.mode === 'looks' && Number.isNaN(met)) met = t;
      assert.ok(m.mode !== 'gone' && m.mode !== 'away', `${where}: she goes at ${t.toFixed(1)} s`);
      if (met >= 0 && !(O.t >= 0)) far = Math.max(far, Math.abs(m.x - p.x));
      if (O.t > 1.5) off = Math.max(off, Math.hypot(m.x - O.x, m.y - O.y));
      if (last.log.some((l) => l.what === 'home')) over = t; // (she has set him down: the way out)
    }
    assert.ok(met < 2, `${where}: beside him after ${met.toFixed(1)} s`);
    assert.ok(far < 420 && off < 320, `${where}: ${far.toFixed(0)} px from him, ${off.toFixed(0)} from the moon`);
    assert.ok(over > 0, `${where}: over`);
    assert.equal(!!last.moths[0].wears, have > 0, where);
    assert.equal(!!last.moths[0].glad, have === 4, where);
  }
});

test('the way out: the great one carries him on, his thumb swings him and nothing more, she sets him down on the last bank, the little one comes to his face, they fly off, and the door is before him; no heart lost, whatever he does', () => {
  for (const have of [4, 0]) for (const thumb of [{}, { right: true }, { left: true }] as const) {
    const { sim, p, big, piece } = toy(), q = big[big.length - 2], bank = big[big.length - 1], last = piece.legs[piece.legs.length - 1] as MothPiece, hp = p.hp, where = `${have} petals, ${JSON.stringify(thumb)}`, O = last.moon!, lands = O.at.lands!;
    let k = 0; for (const g of piece.got as number[][]) for (let i = 0; i < g.length; i++) g[i] = k++ < have ? 1 : 0;
    sim.stand(q.x + 60, q.y); let down = NaN, flew = 0, swing = 0, near = Infinity, gone = NaN, seenDown = 0;
    for (let t = 0; t < 40 && Number.isNaN(gone); t += DT) {
      const home = last.log.some((l) => l.what === 'home'), flies = O.t > 2.4 && !home;
      sim.frame(home ? {} : flies ? thumb : last.stops() ? {} : { right: true });
      if (flies) { flew += DT; swing = Math.max(swing, Math.abs(p.x - O.x)); }
      if (home) { if (Number.isNaN(down)) down = t; if (t - down < 1.8) near = Math.min(near, Math.hypot(last.moths[0].x - p.x, last.moths[0].y - (p.y - 60))); if (p.grounded) seenDown++; if (O.y + O.at.r < p.y - 900) gone = t; }
    }
    assert.ok(down > 0 && p.grounded && seenDown > 20 && Math.abs(p.y - lands.y) < 4 && Math.abs(p.x - lands.x) < 30, `${where}: he stands where she set him down`);
    assert.ok(flew > 4 && flew < 6, `${where}: ${flew.toFixed(1)} s in the air`); assert.ok('right' in thumb || 'left' in thumb ? swing > 40 && swing < 110 : swing < 40, `${where}: swings ${swing.toFixed(0)} px`);
    assert.ok(near < 130, `${where}: she is by his face, ${near.toFixed(0)} px`); assert.ok(gone - down > 1.8 && gone - down < 6, `${where}: off after ${(gone - down).toFixed(1)} s`);
    assert.equal(p.hp, hp, where); assert.equal(last.ends(), false); assert.equal(last.ending(), false);
    // (and the door)
    let t = 0; for (; t < 6 && !(sim.e as unknown as { exitTotemReached: boolean }).exitTotemReached; t += DT) sim.frame({ right: true }); assert.ok(t < 5, `${where}: at the door after ${t.toFixed(1)} s`); assert.ok(p.x > bank.x);
  }
});
