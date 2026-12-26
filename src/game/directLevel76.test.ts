/** 7-6 in gray (DIRECT-58; direct/level76.ts), on the real engine. Its last floor alone: palmToy.test.ts; its halls alone: digThree.test.ts. */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { chairToy } from './direct/chairsToy.ts';
import { CEIL } from './ceilingStone.ts';
import { DEAD_END, LEVEL_76, level76Layout, MARKS_76, NO_CATS, S76, SAYS_76 } from './direct/level76.ts';
import { heardAfter, pictureOpens } from './pieces/picturePiece.ts';
import { CEILING_MOMENTS } from './pieces/ceilingPiece.ts';
import { BAY, DUG_MOMENTS, FALLS, leftOf, topOf, type DugHall } from './dugHall.ts';
import { hallCosts } from './direct/hallCosts.ts';
import { pictureHand } from '../../tools/difficulty/pictureHand.ts';
import type { RealPlay } from './realPlay.ts';
import { hand76, play76 } from '../../tools/difficulty/level76Hand.ts';
import type { DugHallPiece } from './pieces/dugHallPiece.ts';
import type { FacePiece } from './pieces/facePiece.ts';

const BOTH = ['normal', 'easy'] as const;

test('it lays on both settings: three digs, each with its own hall, each hall under the last, a flag on every sill', () => {
  for (const s of BOTH) {
    const r = chairToy(LEVEL_76, level76Layout, s), halls = (r.e as unknown as { pieces: Array<{ kind: string }> }).pieces.filter((q) => q.kind === 'dugHall') as unknown as DugHallPiece[], M = MARKS_76[s];
    assert.deepEqual(halls.map((q) => [q.hall.x0, q.hall.y]), M.halls.map((q) => [q.x0, q.y]));
    M.halls.forEach((h, k) => { assert.ok(h.out > h.y); if (k) assert.equal(h.y, M.halls[k - 1].out); });
    const flags = (r.e as unknown as { currentStage: { checkpoints: Array<{ x: number }> } }).currentStage.checkpoints.map((q) => q.x);
    for (const h of M.halls) assert.ok(flags.some((x) => x > h.x0 - 140 && x < h.x0), `a flag before the hall at ${h.x0}`);
    assert.ok(flags.some((x) => x > M.halls[2].x0 + 9 * BAY.w && x < M.palm.a), 'and one before the last floor');
  }
});

test('a miss on the three tiles is a heart and the ledge he left (Easy: only the ledge)', () => {
  for (const s of BOTH) {
    const r = chairToy(LEVEL_76, level76Layout, s), b = MARKS_76[s].beats.find((q) => q.name.startsWith('5'))!, O = MARKS_76[s].once, hp = r.p.hp, tile = r.platforms.find((q) => q.type === 'fragile' && q.x > O.a && q.x < O.c)!;
    // (from the ground on to the first tile, one hop; there he stays)
    r.stand(O.a - 60, b.y);
    for (let k = 0, j = 0; k < 60 && !(r.p.grounded && r.p.x > tile.x); k++) { if (r.p.x > O.a - 14) j++; r.frame({ right: r.p.x < tile.x + 40, jump: j > 0 && j < 10, press: j === 1 }); }
    assert.equal(r.e.standingOnId, tile.id);
    let fell = false;
    for (let k = 0; k < 150; k++) { r.frame({}); fell ||= r.p.y > b.y + 300; }
    assert.ok(fell, 'the tile went from under him');
    assert.deepEqual([r.p.y, r.p.x < O.a, r.p.hp], [b.y, true, hp - (s === 'normal' ? 1 : 0)]);
  }
});

test('5: nobody goes over the low roof; the cracked stone is the only way on, and it takes his own head to bring it down', () => {
  for (const s of BOTH) {
    const r = chairToy(LEVEL_76, level76Layout, s), M = MARKS_76[s], O = M.once, y = M.beats[3].y;
    // from the ground before it, the highest he gets, at the wall over the doorway: he stays on this side of it
    r.stand(O.door - 90, y);
    let up = 0;
    for (let k = 0; k < 40; k++) { r.frame({ right: r.p.y < y - 60, jump: true, press: k === 0 || k === 12 }); up = Math.max(up, y - r.p.y); if (r.p.y < y - 150) assert.ok(r.p.x < O.door, 'over the top'); }
    assert.ok(up > 150);
    // under the cracked stones, running right with a hop now and then at the far wall: he never gets on
    r.stand(O.k1 - 60, y);
    for (let k = 0; k < 200; k++) r.frame({ right: true, jump: k % 40 < 12, press: k % 40 === 0 });
    assert.ok(r.p.x < O.k1 && r.p.y > y - 60, `he is at ${r.p.x.toFixed(0)}, ${(y - r.p.y).toFixed(0)} up`);
  }
});

test('from the first step to the door: three hands, both settings, nothing lost on the way; never under two minutes', () => {
  for (const s of BOTH) for (const who of ['sure', 'ordinary', 'child'] as const) {
    const q = play76(s, who, 1);
    assert.ok(q.out, `${s} ${who}: ${q.at}`);
    assert.equal(q.lost, 0, `${s} ${who}`);
    assert.deepEqual(q.beats.map((b) => b.name), MARKS_76[s].beats.map((b) => b.name));
    assert.ok(q.real >= 120, `${s} ${who}: ${q.real.toFixed(0)} s`);
  }
});

test('8: a child who runs straight on, never opens his leaf and has the latest thumbs of all gets out in the end, every one of forty, on both settings', () => {
  for (const s of BOTH) for (let seed = 1; seed <= 40; seed++) {
    const q = play76(s, 'child', seed, 240, { leaf: false, first: 'runs' }, 7);
    assert.ok(q.out, `${s}, seed ${seed}: he is at ${q.at} after ${JSON.stringify(q.tries)}`);
  }
});

test('8: THE HELD THUMB ITSELF, never lifted over the last floor: it goes from under him once, he is put back, and then he stands: one heart on Normal, none on Easy, no more in a minute; a new push and he goes (play76\'s child lifts and pushes again, pushAgain.ts)', () => {
  for (const s of BOTH) {
    const r = chairToy(LEVEL_76, level76Layout, s), M = MARKS_76[s], hp = r.p.hp; r.stand(M.beats[7].x0 + 60, M.beats[7].y);
    let backs = 0, was = r.p.x; for (let k = 0; k < 30 * 60; k++) { r.frame({ right: true }); if (was - r.p.x > 40) backs++; was = r.p.x; }
    assert.deepEqual([backs, r.p.hp, r.died], [1, hp - (s === 'normal' ? 1 : 0), false], s);
    const x = r.p.x; r.frame({}); for (let k = 0; k < 6; k++) r.frame({ right: true }); assert.ok(r.p.x > x + 8, `${s}: a new push`);
  }
});

test('5: one plain hop takes him from tile to tile under the low roof, from anywhere in the last steps before the edge, held short or long', () => {
  const O = MARKS_76.normal.once, y = MARKS_76.normal.beats[3].y;
  let over = 0, all = 0;
  for (const d of [4, 12, 20, 28, 36]) for (const hold of [3, 6, 10]) {
    const r = chairToy(LEVEL_76, level76Layout, 'normal'), tile = r.platforms.filter((q) => q.type === 'fragile' && q.x > O.a && q.x < O.c).sort((a, b) => a.x - b.x)[0];
    r.stand(O.a - 130, y);
    for (let k = 0, j = -1; k < 60 && r.p.y < y + 40; k++) { if (j < 0 && O.a - r.p.x <= d) j = 0; r.frame({ right: true, press: j === 0, jump: j >= 0 && j < hold }); if (j >= 0) j++; if (r.e.standingOnId === tile.id) { over++; break; } }
    all++;
  }
  assert.ok(over >= all - 1, `${over} of ${all}`);
});

test('4: up into the light by his own knock and no other way; down again on the last stone; whoever misses a tile stands on a floor and is never shut in', () => {
  for (const s of BOTH) {
    const r = chairToy(LEVEL_76, level76Layout, s), M = MARKS_76[s], R = M.rest, y = M.beats[4].y, up = y - 135, W = 140, hp = r.p.hp, run = (n: number, pad: (k: number) => Record<string, boolean | undefined>, until: () => boolean = () => false) => { for (let k = 0; k < n && !until(); k++) r.frame(pad(k)); };
    // from outside, hopping at the wall over the doorway: he does not get over it
    r.stand(R.k0 - 90, y); run(150, (k) => ({ right: r.p.y < y - 60, jump: k % 40 < 24, press: k % 40 === 0 || k % 40 === 12 })); assert.ok(r.p.x < R.k0, 'over the top');
    // under the whole roof, running right with a hop now and then: he is kept in under it
    r.stand(R.k1 - 40, y); /* (under the five seconds after which he is told the way: DEAD_END) */ run(140, (k) => ({ right: true, jump: k % 40 < 24, press: k % 40 === 0 || k % 40 === 12 })); assert.ok(r.p.x < R.k1 && r.p.y > up, `he is at ${r.p.x.toFixed(0)}, ${(y - r.p.y).toFixed(0)} up`);
    // he knocks on the middle one, steps aside, and goes up through it
    const c = R.k0 + 1.5 * W; r.stand(c, y); run(50, (k) => (k < 12 ? { press: k === 0, jump: true } : { right: r.p.x < c + W - 20 })); run(40, () => ({}));
    run(60, () => ({ left: r.p.x > c + 3 }), () => r.p.grounded && Math.abs(r.p.x - c) < 8); run(24, (k) => ({ press: k === 0 || k === 11, jump: true, right: k > 12 }));
    run(30, () => ({ right: true }), () => r.p.grounded); assert.ok(r.p.grounded && Math.abs(r.p.y - up) < 2, `up in the light (${(y - r.p.y).toFixed(0)} up)`);
    // over the tiles to the wall, and there he waits on the stone: it takes him down, unhurt, and he goes on under the wall
    let rode = false; run(300, () => ({ right: true }), () => { rode ||= r.p.grounded && r.p.x > R.e - W && r.p.y > up + 20 && r.p.y < y - 20; return r.p.x > R.e + 60; });
    assert.ok(rode, 'he rides it down'); assert.ok(r.p.x > R.e + 60 && Math.abs(r.p.y - y) < 2 && r.p.hp === hp, `on his way (${r.p.x.toFixed(0)}, ${r.p.y.toFixed(0)})`);
    // (off a tile, on to the floor under them: on under the wall, or back up by the roof he opened)
    const q = chairToy(LEVEL_76, level76Layout, s); q.stand(R.k1 + 200, y); for (let k = 0; k < 200 && q.p.x < R.e + 60; k++) q.frame({ right: true }); assert.ok(q.p.x >= R.e + 60, `out under the wall (${q.p.x.toFixed(0)})`);
  }
});

test('5: a hop pressed 30 to 50 px too early, from the bank or from a tile, held short or long, still lands: 85 in 100 on Normal, 9 in 10 on Easy; and there is a quiet step between the door and the edge', () => {
  for (const s of BOTH) {
    let ok = 0, all = 0;
    for (const bank of [true, false]) for (let d = 30; d <= 50; d += 4) for (const hold of [2, 3, 4, 6, 8, 10, 14]) {
      const r = chairToy(LEVEL_76, level76Layout, s), O = MARKS_76[s].once, y = MARKS_76[s].beats[4].y, t = r.platforms.filter((q) => q.type === 'fragile' && q.x > O.a && q.x < O.c).sort((a, b) => a.x - b.x)[0], edge = bank ? O.a : t.x + t.width;
      if (bank) r.stand(O.a - 170, y); else { r.stand(t.x + 8, y); r.p.vx = 285; }
      for (let k = 0, j = -1; k < 70 && r.p.y < y + 40; k++) { if (j < 0 && edge - r.p.x <= d) j = 0; r.frame({ right: true, press: j === 0, jump: j >= 0 && j < hold }); if (j >= 0) j++; if (j > 4 && r.p.grounded) { if (r.p.x > edge + 10) ok++; break; } }
      all++;
    }
    assert.ok(ok / all >= (s === 'normal' ? 0.85 : 0.9), `${s}: ${ok} of ${all}`);
    const O = MARKS_76[s].once; assert.ok(O.a - O.door >= 150);
  }
});

test('the first cracked tiles of the level cost nothing: a floor is right under every one of them, and they come before the ones over the drop', () => {
  for (const s of BOTH) {
    const r = chairToy(LEVEL_76, level76Layout, s), M = MARKS_76[s], y = M.beats[3].y, t = r.platforms.filter((q) => q.type === 'fragile' && q.x > M.beats[3].x0 && q.x < M.palm.a).sort((a, b) => a.x - b.x);
    assert.equal(t.length, 6);
    t.slice(0, 3).forEach((q) => { assert.ok(q.x < M.rest.e && q.y === y - 135); assert.ok(r.platforms.some((k) => k.type === 'solid' && k.y === y && k.x <= q.x && k.x + k.width >= q.x + q.width), 'a floor under it'); });
    t.slice(3).forEach((q) => assert.ok(q.x > M.once.a && q.y === y));
  }
});

test('8: a child\'s hand, as late as a real finger on the page or not, knowing the floor or running straight on: twelve plays each, never more than two hearts there (the lead, 12-23)', () => {
  for (const late of [0, 2, 4]) for (const first of ['knows', 'runs'] as const) for (let seed = 1; seed <= 12; seed++) {
    const q = play76('normal', 'child', seed, 90, { first }, 7, late);
    assert.ok(q.out && (q.tries[8] ?? 0) <= 2, `${late} frames late, ${first}, seed ${seed}: ${q.tries[8]} hearts, ${q.out}`);
  }
});

test('2: his two lines, the lead\'s words to the letter: the first as he steps out of the dig, the second not before the hall has fallen; each once', () => {
  assert.deepEqual(SAYS_76.map((q) => q[1]), ['I hold it up. Then I go.', 'What I dig in there falls out here.']);
  for (const s of BOTH) {
    const r = chairToy(LEVEL_76, level76Layout, s), hand = pictureHand(r, 'ordinary', 1, { through: true }), moments = (r.e as unknown as { moments: string[] }).moments; let fell = NaN;
    for (let k = 0; k < 45 * 30; k++) { const hop = r.p.grounded && k > 10 && r.p.vx < 1 && r.p.x < 900; /* (over the lintel in the empty hall) */ r.frame(hand.pad() ?? { right: true, press: hop, jump: hop }); if (Number.isNaN(fell) && moments.includes(DUG_MOMENTS.fell)) fell = r.t; }
    // (the last piece of it is down FALLS.drop s after it begins to fall)
    assert.deepEqual(r.said.map((q) => q.text), SAYS_76.map((q) => q[1]));
    assert.ok(r.said[1].t > fell + FALLS.drop, `${s}: said at ${r.said[1].t.toFixed(1)}, it fell from ${fell.toFixed(1)} on`);
  }
});

test('3: the rule has changed, and he says so on the way to the second carving: once, whole, before it opens; nothing of it is left when he comes out, and nobody waits for it twice (the lead, 12-24)', () => {
  for (const s of BOTH) {
    const r = chairToy(LEVEL_76, level76Layout, s), h = MARKS_76[s].halls[1], pic = (r.e.pieces as Array<{ kind: string }>).find((q) => q.kind === 'picture') as unknown as { run: { phase: string } | null }, moments = (r.e as unknown as { moments: string[] }).moments;
    r.stand(h.x0 - 250, h.y); let open = NaN;
    for (let k = 0; k < 30 * 8 && !pic.run; k++) { r.frame({ right: r.p.x < h.x0 + BAY.w / 2 - 40 }); open = r.t; }
    assert.ok(pic.run, 'it opens'); assert.ok(moments.includes(pictureOpens(1)));
    assert.deepEqual(r.said.map((q) => q.text), [NO_CATS]);
    assert.ok(open - r.said[0].t >= heardAfter(NO_CATS) && open - r.said[0].t < heardAfter(NO_CATS) + 0.6, `${s}: up ${(open - r.said[0].t).toFixed(1)} s before it opens`);
    for (let k = 0; k < 40; k++) r.frame({}); for (let k = 0; k < 200 && pic.run; k++) r.frame({ left: true });
    assert.ok(!pic.run, 'out again'); const away = r.t; let again = NaN;
    for (let k = 0; k < 30; k++) r.frame({ left: true }); for (let k = 0; k < 30 * 6 && !pic.run; k++) { r.frame({ right: r.p.x < h.x0 + BAY.w / 2 - 40 }); again = r.t; }
    assert.ok(pic.run && again - away < 4); assert.equal(r.said.filter((q) => q.text === NO_CATS).length, 1);
  }
});

test('4: whoever stands or pushes at the wall that ends the road for five seconds hears where the way is, once, and upright his picture goes over to the cracked stone and back; whoever has cracked it hears nothing (READ-1; the lead, 12-24)', () => {
  for (const s of BOTH) for (const how of ['stands', 'pushes', 'knows'] as const) {
    const r = chairToy(LEVEL_76, level76Layout, s), M = MARKS_76[s].rest, y = MARKS_76[s].beats[3].y, e = r.e as unknown as { travelLook: { said?: true } | null; camera: { x: number; viewportWidth: number }; guideView(o: object): { storyPanel?: boolean; reveal?: boolean; light?: { held?: boolean } } };
    if (how === 'knows') { r.stand(M.k0 + 1.5 * CEIL.w, y); for (let k = 0; k < 90; k++) r.frame({ press: k % 30 === 10, jump: k % 30 >= 10 && k % 30 < 24 }); assert.ok((r.e as unknown as { moments: string[] }).moments.includes(CEILING_MOMENTS.cracks)); }
    r.stand(M.k1 - 60, y); let look = 0, shown = 0; const t0 = r.t, x0 = r.p.x;
    for (let k = 0; k < 30 * 14; k++) { r.frame({ right: how === 'pushes' }); if (e.travelLook) { look++; const v = e.guideView({}); if (!v.storyPanel && !v.light?.held && !v.reveal) shown++; } }
    const said = r.said.filter((q) => q.text === DEAD_END.text);
    if (how === 'knows') { assert.equal(said.length, 0); continue; }
    assert.ok(M.k1 - DEAD_END.near > M.k0 + 2 * CEIL.w, 'the cracked stone is behind him wherever he can say it');
    assert.equal(said.length, 1, `${s}, ${how}`); assert.ok(Math.abs(said[0].t - t0 - DEAD_END.after) < 0.8, `${(said[0].t - t0).toFixed(1)} s`);
    assert.ok(r.p.x >= x0 - 1 && r.p.x < M.k1); console.log(`# ${s} ${how}: said after ${(said[0].t - t0).toFixed(1)} s, looked ${(look / 30).toFixed(1)} s, view ${e.camera.viewportWidth.toFixed(0)}`);
    assert.equal(shown, look, 'and its card stays up while it looks');
  }
});

test('his lines on this level: none over twelve words, none but his own', () => {
  for (const s of BOTH) for (const q of level76Layout(s).beats.flatMap((b) => b.says ?? [])) { assert.ok(q.text.split(/\s+/).length <= 12, q.text); assert.equal(q.story, 'Pokey'); }
});

test('7: the hand is a friend first: he drops into its hole, jumps for all he is worth and does not get out, and a breath later it has him up on the road beyond; nothing is lost, and it takes him up again if he only stands there', () => {
  for (const s of BOTH) {
    const r = chairToy(LEVEL_76, level76Layout, s), M = MARKS_76[s], G = M.friend, y = M.beats[6].y, hp = r.p.hp, face = (r.e.pieces as Array<{ kind: string }>).find((q) => q.kind === 'face') as unknown as FacePiece, l = face.rows[0];
    assert.equal(l.ask, l.stone); assert.equal(G.F - y, 280);
    // (walked in from the road, and there he only jumps till it comes up)
    r.stand(G.a - 90, y); for (let k = 0; k < 90 && r.e.standingOnId !== l.stone; k++) r.frame({ right: true });
    assert.equal(r.e.standingOnId, l.stone, 'on its palm');
    for (let k = 0; k < 40; k++) { r.frame({ right: true, jump: k % 20 < 14, press: k % 20 === 0 || k % 20 === 10 }); assert.ok(r.p.x < G.b && r.p.y > y + 40, `${s}: ${(r.p.y - y).toFixed(0)} under the road`); }
    let t = 0; for (; t < 200 && r.p.x < G.b + 40; t++) r.frame({ right: true });
    assert.ok(r.p.x >= G.b + 40 && Math.abs(r.p.y - y) < 2 && r.p.hp === hp, `${s}: out in ${(t / 30).toFixed(1)} s`);
    // (and whoever stands and stares goes up, and down with it, and up again)
    const q = chairToy(LEVEL_76, level76Layout, s), f = (q.e.pieces as Array<{ kind: string }>).find((k) => k.kind === 'face') as unknown as FacePiece; q.stand((G.h + G.b) / 2, G.F - 4); let tops = 0, was = '';
    for (let k = 0; k < 30 * 22; k++) { q.frame({}); const p = f.runs[0].phase; if (p === 'rest' && was !== 'rest') { tops++; assert.ok(Math.abs(q.p.y - y) < 3); } was = p; }
    assert.ok(tops >= 2, `${s}: ${tops} times up`);
    const petals = (q.e as unknown as { currentStage: { collectibles: Array<{ type: string; x: number; y: number; collected: boolean }> } }).currentStage.collectibles.filter((k) => k.x > G.a && k.x < G.b && k.type === 'flower'); assert.ok(petals.length === 1 && petals[0].collected);
  }
});

test('7: nobody goes over the friend\'s hole: no leap under its low roof, one jump or two, whenever, held short or long, on both settings; and once it is up, whoever jumps back in is not under it as it comes down', () => {
  for (const s of BOTH) {
    let over = 0, n = 0;
    for (let back = 2; back < 60; back += 3) for (const w of [3, 7, 8, 9, 10, 11, 12, 13, 14, 15, 21]) for (const hold of [6, 30]) {
      const r = chairToy(LEVEL_76, level76Layout, s), M = MARKS_76[s], y = M.beats[6].y, { a, b } = M.friend; r.useRealInput();
      r.stand(M.beats[6].x0 + 10, y);
      let j = -1; for (let f = 0; f < 130 && r.p.y < y + 60; f++) { const go = j < 0 && r.p.x > a - back; if (go) j = f; const k = j < 0 ? 99 : f - j; r.frame({ right: true, press: go || k === w, jump: k < Math.min(w - 1, hold) || (k >= w && k < w + hold) }); if (r.p.x > b + 5 && r.p.grounded && r.p.y <= y + 1) { over++; break; } }
      n++;
    }
    assert.equal(over, 0, `${s}: over it ${over} times of ${n}`);
    // (it has him up; he goes back over the edge while it stands there, and stays in the hole)
    for (const wait of [0, 30, 60]) {
      const r = chairToy(LEVEL_76, level76Layout, s), { a, b, F } = MARKS_76[s].friend, y = MARKS_76[s].beats[6].y, face = (r.e.pieces as Array<{ kind: string }>).find((q) => q.kind === 'face') as unknown as FacePiece, hp = r.p.hp; r.safe = false;
      r.stand(b - 100, F - 4); for (let f = 0; f < 300 && face.runs[0].phase !== 'rest'; f++) r.frame({}); for (let f = 0; f < wait; f++) r.frame({});
      for (let f = 0; f < 400; f++) { const deep = r.p.y > y + 40; r.frame(deep ? { right: r.p.x < b - 120 } : { left: true }); assert.ok(r.p.y <= F + 2, `${s}: under the hand's own floor`); }
      assert.equal(r.p.hp, hp, `${s}, after ${wait}`); assert.ok(r.p.x > a - 200);
    }
  }
});

test('flags: one before each hall and one where it ends; outside the halls never 2,300 px without one; a life lost past a hall costs him nothing he dug', () => {
  for (const s of BOTH) {
    const r = chairToy(LEVEL_76, level76Layout, s), M = MARKS_76[s], e = r.e as unknown as { currentStage: { checkpoints: Array<{ x: number; y: number }>; dug: DugHall[] }; respawnAtCheckpoint(why: string, life?: boolean): void }, xs = [M.beats[0].x0, ...e.currentStage.checkpoints.map((q) => q.x), M.width];
    for (const h of M.halls) assert.ok(xs.some((x) => x > h.x0 + 9 * BAY.w && x < h.x0 + 9 * BAY.w + 220), `${s}: one where the hall at ${h.x0} ends`);
    xs.slice(1).forEach((x, i) => { const own = M.halls.filter((h) => h.x0 >= xs[i] && h.x0 + 9 * BAY.w <= x).length; assert.ok(own < 2 && x - xs[i] - own * 9 * BAY.w < 2300, `${s}: ${xs[i]} to ${x}`); });
    // (the whole level by the hand to the drop of beat 5; there he falls for good, and is back on its flag, both halls as he dug them)
    const hand = hand76(r, s, 'ordinary', 1), falls = (r.e.pieces as Array<{ kind: string }>).filter((q) => q.kind === 'dugHall') as unknown as DugHallPiece[];
    for (let f = 0; f < 200 * 30 && r.p.x < M.once.a - 100; f++) r.frame(hand.pad());
    // (as he dug them: a crust that went under him on his way is whole again)
    const was = falls.map((q) => (q as unknown as { his?: { rows: readonly string[] } }).his?.rows.join('/') ?? q.hall.rows.join('/')); assert.ok(was[0].includes('#.') && was[1].includes('#.'));
    e.respawnAtCheckpoint('hurt', true); r.frame({});
    assert.ok(Math.abs(r.p.x - (M.beats[4].x0 + 60)) < 40 && Math.abs(r.p.y - M.beats[4].y) < 4, `${s}: back at ${r.p.x}, ${r.p.y}`);
    assert.deepEqual(falls.map((q) => q.hall.rows.join('/')), was);
  }
});

test('nothing in a dug hall costs anything, whatever the thumb does: ten seconds of wild thumbs from every floor in each of the three of 7-6, dug by three hands, both settings (direct/hallCosts.ts). So a hall may lie between two flags (levels.test.ts)', () => {
  for (const s of BOTH) for (const k of [0, 1, 2]) for (const q of [{ who: 'sure', way: 'short', seed: 1 }, { who: 'ordinary', way: 'greedy', seed: 2 }, { who: 'child', way: 'greedy', seed: 3 }] as const)
    assert.deepEqual(hallCosts(chairToy(LEVEL_76, level76Layout, s), k, { ...q, wild: 10 }), [], s);
});

test('planted: something in the hall that hurts, its foot gone, or something that puts him back, each is RED in its own words', () => {
  const play = { who: 'ordinary', way: 'short', seed: 1, wild: 3 } as const, hurt = (r: RealPlay) => (r.e as unknown as { damagePlayer(n: number): void }).damagePlayer(1);
  const red = (spoil: Parameters<typeof hallCosts>[3]) => hallCosts(chairToy(LEVEL_76, level76Layout, 'normal'), 1, play, spoil).join('; ');
  // (from the second row down it hurts; and one single square of its lowest row)
  assert.match(red((r, H) => { if (H.mode === 'open' && r.p.y > topOf(H.hall, 2)) hurt(r); }), /hall 2, dug by ordinary \(short\): he lost a heart at/);
  assert.match(red((r, H) => { const foot = topOf(H.hall, H.hall.rows.length); if (H.mode === 'open') for (const p of r.platforms) if (Math.abs(p.y - foot) < 1 && p.x < H.hall.x0 + 100 && p.x + p.width > H.hall.x0 + 100) p.y += 4000; if (H.mode === 'open' && r.p.y > topOf(H.hall, 2)) r.p.y = Math.max(r.p.y, foot + 6); }), /fell under its foot/);
  assert.match(red((r, H) => { const rows = H.hall.rows, y = rows.length - 1 - [...rows].reverse().findIndex((q) => q.includes('.')), x = rows[y].indexOf('.'); if (H.mode === 'open' && Math.abs(r.p.x - leftOf(H.hall, x) - BAY.w / 2) < 60 && Math.abs(r.p.y - topOf(H.hall, y + 1)) < 40) hurt(r); }), /he lost a heart at/);
  let done = false; assert.match(red((r, H) => { if (!done && H.mode === 'open' && r.p.y > topOf(H.hall, 2)) { done = true; r.stand(H.hall.x0 + 100, H.hall.y); } }), /put back \d+ px/);
});

test('a fallen lintel in the empty hall and past each hall: a thumb only held on comes to a stand at it, one plain hop has him over, and no flag stands on one; ENG-BOTS2\'s pace test read nothing to do there for up to 5.9 s', () => {
  for (const s of BOTH) {
    const M = MARKS_76[s], w = S76.fallen.w, at = [{ x: M.beats[0].x0 + S76.fallen.first, y: M.beats[0].y }, ...M.halls.map((h, k) => ({ x: h.x0 + 9 * BAY.w + S76.fallen.out[k], y: h.out }))];
    for (const q of at) {
      // (the first from before it; the others from past it, for the hall on their near side still stands)
      const r = chairToy(LEVEL_76, level76Layout, s), d = q === at[0] ? 1 : -1, near = d > 0 ? q.x : q.x + w, go = d > 0 ? { right: true } : { left: true }; r.useRealInput(); r.stand(near - d * 90, q.y); const hp = r.p.hp;
      assert.ok((r.e as unknown as { currentStage: { checkpoints: Array<{ x: number }> } }).currentStage.checkpoints.every((c) => c.x < q.x - 20 || c.x > q.x + w + 20), `${s}: a flag on the lintel at ${q.x}`);
      for (let f = 0; f < 40; f++) r.frame(go);
      assert.ok((near - r.p.x) * d > 0 && Math.abs(r.p.y - q.y) < 2, `${s}: held on he stands before it, at ${r.p.x.toFixed(0)}`);
      if (d > 0) { for (let f = 0; f < 45; f++) r.frame({ ...go, press: f === 0, jump: f < 5 }); assert.ok(r.p.x > q.x + w && Math.abs(r.p.y - q.y) < 2, `${s}: over it, at ${r.p.x.toFixed(0)}`); }
      else { let on = false; for (let f = 0; f < 45; f++) { r.frame({ ...go, press: f === 0, jump: f < 5 }); on ||= r.p.grounded && Math.abs(r.p.y - q.y + S76.fallen.h) < 2; } assert.ok(on, `${s}: one hop has him on it`); }
      assert.ok(r.p.hp === hp, `${s}: at ${r.p.x.toFixed(0)}, ${r.p.y.toFixed(0)}`);
    }
  }
});

test('8: the wall that hangs over the finger stops his head: nobody rises into its foot, from either side, one jump or two', () => {
  for (const s of BOTH) {
    let r = chairToy(LEVEL_76, level76Layout, s), P = MARKS_76[s].palm, near = 0; const wall = r.platforms.find((q) => Math.abs(q.x + q.width - P.b) < 1 && q.y < P.F - 200)!, foot = wall.y + wall.height;
    for (let n = 0; n < 160; n++) {
      if (n % 20 === 0) { r = chairToy(LEVEL_76, level76Layout, s); r.useRealInput(); }
      r.stand(P.b - 62 + (n % 12) * 9, P.F); let hold = 0;
      for (let f = 0; f < 40; f++) {
        const press = f === 1 || f === 6 + (n % 14); if (press) hold = 30;
        r.frame({ right: n % 3 === 0, left: n % 3 === 1, press, jump: hold-- > 0 });
        const p = r.p; if (p.x > wall.x && p.x < P.b && !p.grounded /* (the palm may have him up by then) */) { near++; assert.ok(p.y > foot + 30, `${s}, try ${n}: his feet ${(foot - p.y).toFixed(0)} over the wall's foot, inside it`); }
      }
    }
    assert.ok(near > 200, `${near} steps under it`);
  }
});
