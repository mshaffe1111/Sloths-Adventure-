/** THE ROWS OF THE LAST TWO RIDES (stickInsect.ts `inRow`, pieces/stickInsectPiece.ts `send`; the lead, 12-28 and 12-29, after READ-1's thumb that taps without looking was at 9-3's door): three embers one after the other, four at the last on Normal, over and under by turns. In the real engine */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { sound } from './audio.ts';
import { chairToy } from './direct/chairsToy.ts';
import { LEVEL_93, level93Layout, S93 as T } from './direct/level93.ts';
import { GameEngine } from './engine.ts';
import { FIRE, type Fire } from './fireLine.ts';
import type { StickInsectPiece } from './pieces/stickInsectPiece.ts';
import { GlassHand } from '../../tools/difficulty/glassHand.ts';
import { inRow, STICK, stepsOf } from './stickInsect.ts';

const SETS = ['normal', 'easy'] as const; type Setting = (typeof SETS)[number];
const EVERY: ReadonlyArray<readonly [part: 0 | 1, k: number]> = (() => { const l = level93Layout('normal'), r = chairToy(LEVEL_93, level93Layout, 'normal'), K = r.e.pieces.find((q: { kind: string }) => q.kind === 'stickInsect') as unknown as StickInsectPiece, w = K.rows[1]; assert.ok(l); return ([0, 1] as const).flatMap((part) => (part ? w.next!.steps : w.steps).flatMap((q, k) => (inRow(q) > 1 ? [[part, k] as const] : []))); })();
/** he stands `place` along her with the step before `k` of that ride had, and step k's row is about to be sent */
function at(set: Setting, part: 0 | 1, k: number, place = 0.5, [w, h] = [390, 844]) {
  const r = chairToy(LEVEL_93, level93Layout, set), e = r.e as unknown as { updateCamera(): void; applyZoom(): void; camera: { x: number; viewportWidth: number } }, K = r.e.pieces.find((q: { kind: string }) => q.kind === 'stickInsect') as unknown as StickInsectPiece, s = K.runs[1], root = K.roots[1]; r.safe = false; e.updateCamera = (GameEngine.prototype as unknown as Record<string, () => void>).updateCamera.bind(e); Object.assign(e, { viewCssW: w, viewCssH: h, introT: 99 }); e.applyZoom();
  if (part) { r.stand(T.r4[0] + 90, T.y); K.respawn({ player: r.p } as never); } Object.assign(s, { k, won: k, dx: s.base + k * STICK.stride, t: 0 }); r.frame({}); r.stand(root.x0 + place * (root.x1 - root.x0), T.y); const ph = s.phase; for (let i = 0; i < 45; i++) { r.frame({}); K.fires.clear(); K.fires.log.length = 0; Object.assign(s, { phase: ph, t: 0, k, hits: 0 }); } r.p.hp = 5; Object.assign(s, { won: k, lost: [0, 0] }); /* (the picture has come to rest on them both) */
  return { r, cam: e.camera, K, s, root, p: r.p, many: inRow(stepsOf(K.rows[1], s)[k], set === 'easy') };
}
type On = ReturnType<typeof at>;
/** frame by frame till she has taken her step, or 14 s; `tap`: does he, now? */
function plays(o: On, tap: (list: readonly Fire[], n: number) => boolean) {
  const k = o.s.k, all: Fire[] = [], shown = new Map<Fire, number>(), came = new Map<Fire, number>(); let n = 0, hp = o.p.hp, lost = 0, first = -1; const seen: number[] = [];
  while (o.s.k === k && o.s.phase !== 'home' && n++ < 30 * 14) {
    const list = o.K.fires.list; o.r.frame({ punch: tap(list, n) }); for (const q of o.K.fires.list) if (q.spec.row && !shown.has(q)) { all.push(q); shown.set(q, n / 30); }
    for (const q of all) if (!came.has(q) && (q.past || q.hit)) { came.set(q, n / 30); if (first < 0) { first = n / 30; seen.push(all.length); } } lost += Math.max(0, hp - o.p.hp); hp = o.p.hp;
  }
  return { all, shown, came, lost, n, seen, stepped: o.s.k > k || o.s.phase === 'home', touched: o.K.fires.log.filter((q) => q.what === 'touch').length, glows: o.K.fires.log.filter((q) => q.what === 'glow').length };
}
const next = (o: On): Fire | undefined => o.K.fires.list.filter((q) => q.phase === 'fly' && !q.past && !q.hit && q.x > o.p.x - 10).sort((a, b) => a.x - b.x)[0];
/** he looks: a tap where the next to come is on his side, once it is `near` px or less from him */
const looks = (o: On, near = 190) => { let wait = 0; return (list: readonly Fire[]): boolean => { const next = list.filter((q) => q.phase === 'fly' && !q.past && !q.hit && q.x > o.p.x - 10).sort((a, b) => a.x - b.x)[0], go = wait-- <= 0 && !!next && next.x - o.p.x < near && (next.spec.side < 0) === !!o.p.hanging; if (go) wait = 12; return go; }; };

test('there are rows on the second ride and the third, none on the first; the last is of four on Normal, of three on Easy', () => {
  assert.equal(EVERY.filter(([q]) => q === 0).length, 3); assert.equal(EVERY.filter(([q]) => q === 1).length, 3); const last = EVERY.at(-1)!; assert.equal(at('normal', ...last).many, 4); assert.equal(at('easy', ...last).many, 3); assert.equal(at('normal', ...last).K.rows[0].steps.filter((q) => inRow(q) > 1).length, 0);
});
test('THE ORDER IS THERE BEFORE THE FIRST: all the stars of a row at once, a second and more before the first is at him, one behind the other over and under by turns, each 40 px and more behind the last; the picture holds them all, upright and sideways; each at him 0.85 s after the last, 1.1 on Easy', () => {
  for (const set of SETS) for (const [part, k] of EVERY) for (const [w, h] of [[390, 844], [844, 390]]) {
    const o = at(set, part, k, 0.5, [w, h]), name = `${set}, ride ${part + 2}, step ${k}, ${w} wide`, tap = looks(o); let whole = -1, first: Array<{ x: number; side: number }> = [];
    const q = plays(o, (list, n) => { if (!first.length && list.length) first = list.map((f) => ({ x: f.x, side: f.spec.side })); if (whole < 0 && first.length === o.many && list.every((f) => f.x < o.cam.x + o.cam.viewportWidth)) whole = n / 30; return tap(list); });
    assert.equal(q.all.length, o.many, name); assert.equal(new Set(q.shown.values()).size, 1, `${name}: at once`); assert.equal(first.length, o.many); first.forEach((f, i) => { if (i) { assert.equal(f.side, -first[i - 1].side, name); assert.ok(f.x - first[i - 1].x >= 40, name); } });
    assert.ok(whole > 0 && q.came.get(q.all[0])! - whole >= FIRE.seen, `${name}: all in the picture ${(q.came.get(q.all[0])! - whole).toFixed(2)} s before`); const came = q.all.map((f) => q.came.get(f)!); assert.ok(came[0] - q.shown.get(q.all[0])! >= FIRE.seen, `${name}: ${(came[0] - q.shown.get(q.all[0])!).toFixed(2)} s`); came.forEach((t, i) => { if (i) assert.ok(Math.abs(t - came[i - 1] - STICK.row[set]) < 0.12, `${name}: ${came.map((c) => c.toFixed(2))}`); });
    assert.equal(q.touched, 0, `${name}: who looks, and taps once for each, is by them all`); assert.equal(q.lost, 0); assert.ok(q.stepped);
  }
});
test('ONE MISTAKE COSTS ONE HEART, never two in the same row, on Easy none; and it is not asked again: she steps when the rest is by. Whoever does nothing at all; whoever misses only one, whichever it is; and whoever taps at each of them the wrong way', () => {
  for (const set of SETS) for (const [part, k] of EVERY) for (const how of ['nothing', 'once', 'late', 0, 1, 2, 3] as const) {
    const o = at(set, part, k), name = `${set}, ride ${part + 2}, step ${k}, ${how}`; if (typeof how === 'number' && how >= o.many) continue; const good = looks(o), late = looks(o, 34); let by = 0;
    const q = plays(o, (list) => { if (how === 'nothing') return false; if (how === 'once') return by++ === 20; if (how === 'late') return late(list); const next = list.filter((f) => !f.past && !f.hit && f.phase !== 'gone' && f.x > o.p.x - 10).sort((a, b) => a.x - b.x)[0]; const tap = good(list); return tap && o.K.fires.list.indexOf(next) !== how; });
    assert.ok(q.stepped, `${name}: she steps`); assert.equal(q.glows, o.many + (q.glows > o.many ? q.glows - o.many : 0)); assert.equal(o.s.hits, 0, `${name}: not asked again`); assert.ok(q.lost <= (set === 'easy' ? 0 : 1), `${name}: ${q.lost} hearts`); if (how === 'nothing') { assert.ok(q.touched >= 2, name); assert.equal(q.lost, set === 'easy' ? 0 : 1, name); }
  }
});

/** a finger on the glass, `ms` long, at the real recogniser: for ember `j` of the row it lands `lead` s before that one is at him; the others he answers as he should. Which had him? */
function touched(set: Setting, part: 0 | 1, k: number, j: number, lead: number, ms = 90): number[] {
  const o = at(set, part, k), inp = o.r.useRealInput(undefined, true), G = new GlassHand(inp, 'quick').G, v = STICK.speed * (set === 'easy' ? FIRE.easy : 1), done = new Set<Fire>(), hits: number[] = []; let n = 0, up = Infinity, id = 9; const all: Fire[] = [];
  while (o.s.k === k && o.s.phase !== 'home' && n++ < 30 * 14) {
    const t = (n * 1000) / 30; for (const q of o.K.fires.list) if (q.spec.row && !all.includes(q)) all.push(q); if (t >= up) { G.up(id, 280, 500, t); up = Infinity; }
    const i = all.findIndex((q) => !done.has(q)), q = all[i]; if (q) { const glows = q.phase === 'glow' ? (set === 'easy' ? FIRE.glow.easy : FIRE.glow.normal) + (q.spec.wait ?? 0) - q.t : 0, inS = glows + (q.x - o.p.x - FIRE.r - FIRE.half) / v; if (q.past || q.hit) done.add(q); else if (inS <= (i === j ? lead : 0.4) && up === Infinity) { done.add(q); if ((q.spec.side < 0) === !!o.p.hanging || i === j) { G.down(++id, 280, 500, t); up = t + ms; } } }
    G.tick(t); o.r.frame({}); all.forEach((f, a) => { if (f.hit && !hits.includes(a)) hits.push(a); });
  }
  return hits;
}
test('THE PICTURE STANDS WHILE A ROW IS UNDER WAY, sideways: he turns in it, and it moves neither up nor down, whether he stands, hangs or is turning as the row begins; all of him is in it, and every star; planted: it follows each of his turns, by a quarter of the phone (READ-2, 12-29)', () => {
  const moves = (set: Setting, part: 0 | 1, k: number, size: readonly [number, number], begins: 'on top' | 'under' | 'turning'): { y: number; x: number; whole: boolean } => {
    const o = at(set, part, k, 0.5, [...size]), tap = looks(o), c = (o.r.e as unknown as { camera: { x: number; y: number; viewportWidth: number; viewportHeight: number } }).camera; let on = false, y0 = Infinity, y1 = -Infinity, x0 = Infinity, x1 = -Infinity, whole = true;
    if (begins !== 'on top') { Object.assign(o.s, { t: -9 }); o.r.frame({ punch: true }); for (let i = 0; i < (begins === 'under' ? 60 : 9); i++) { o.r.frame({}); Object.assign(o.s, { t: -9 }); } Object.assign(o.s, { t: 0 }); }
    for (let n = 0; n < 30 * 12; n++) { o.r.frame({ punch: tap(o.K.fires.list) }); const row = o.K.fires.list.filter((q) => q.spec.row), going = row.some((q) => !q.past && !q.hit && q.phase !== 'gone'); if (on && !going) break; if (!going) continue; if (on) { y0 = Math.min(y0, c.y); y1 = Math.max(y1, c.y); x0 = Math.min(x0, c.x); x1 = Math.max(x1, c.x); whole &&= o.p.y - 90 > c.y && o.p.y + (o.p.hanging ? 10 : 0) < c.y + c.viewportHeight - 20 && row.every((q) => q.x < c.x + c.viewportWidth); } on = true; }
    return { y: y1 - y0, x: x1 - x0, whole };
  };
  for (const size of [[844, 390], [667, 375]] as const) for (const set of SETS) for (const [part, k] of EVERY) for (const begins of ['on top', 'under', 'turning'] as const) { const q = moves(set, part, k, size, begins), name = `${size[0]}, ${set}, ride ${part + 2}, step ${k}, ${begins}: ${q.y.toFixed(0)} up and down, ${q.x.toFixed(0)} across`; assert.ok(q.y >= 0 && q.y < 8 && q.x < 8, name); assert.ok(q.whole, `${name}: all in it`); }
  const R = STICK.row as { stands: boolean }; R.stands = false; try { assert.ok(moves('normal', 1, EVERY.at(-1)![1], [844, 390], 'on top').y > 150, 'planted'); } finally { R.stands = true; }
});
test('FINGER TO SAFE INSIDE A ROW: for the second, third and fourth as for the first, a finger that lands anywhere from 0.95 s before it is at him to the very moment has turned him out of its way, and out of the way of the others; no finger, and that one has him, alone; planted: no tap is kept till the one before is by', () => {
  const holes = (set: Setting, leads: readonly number[]): string[] => { const out: string[] = []; for (const [part, k] of EVERY) for (let j = 0; j < at(set, part, k).many; j++) for (const lead of leads) { const h = touched(set, part, k, j, lead); if (h.length) out.push(`${set}, ride ${part + 2}, step ${k}, ember ${j + 1}, ${lead} s before: ${h.map((q) => q + 1)}`); } return out; };
  for (const set of SETS) assert.deepEqual(holes(set, [0.95, 0.8, 0.65, 0.5, 0.35, 0.2, 0.1, 0.05, 0]), []);
  const [part, k] = EVERY.at(-1)!; for (let j = 0; j < 4; j++) assert.deepEqual(touched('normal', part, k, j, -9), [j], 'no finger');
  const F = FIRE as { keeps: number }, was = F.keeps; F.keeps = 0; try { assert.ok(holes('normal', [0.95]).length > 3, 'planted: nothing kept'); } finally { F.keeps = was; }
});
test('A BREATH AFTER EACH, and a heart from her for whoever has let every one of a row by and has lost one: once, heard once, never more than he can hold; none for who has all of his, none for who missed one, and none in what is no row', () => {
  const said: string[] = [], S = sound as unknown as Record<string, (...a: unknown[]) => unknown>, was = S.playHeartPickup;
  for (const set of SETS) for (const [part, k] of EVERY) for (const how of ['clean', 'full', 'missed'] as const) {
    const o = at(set, part, k), name = `${set}, ride ${part + 2}, step ${k}, ${how}`, tap = looks(o); let row: Fire[] = []; if (how !== 'full') o.p.hp = 3; let given = 0, laughs = -1, on = -1, hp = o.p.hp, before: boolean | undefined; const T0 = o.s.k; said.length = 0; S.playHeartPickup = (...a: unknown[]) => { said.push('heart'); return was?.apply(sound, a); };
    try { for (let n = 0; n < 30 * 8; n++) { let go = tap(o.K.fires.list); if (go && how === 'missed' && next(o) === row[1]) go = false; if (!row.length) row = o.K.fires.list.filter((q) => q.spec.row); o.r.frame({ punch: go }); given += Math.max(0, o.p.hp - hp); hp = o.p.hp; if (laughs < 0 && o.s.phase === 'giggles') laughs = n; if (on < 0 && laughs >= 0 && o.s.phase !== 'giggles') { on = n; before = o.s.k === T0; } if (on >= 0 && n > on + 25) break; } } finally { S.playHeartPickup = was; }
    assert.ok(laughs >= 0 && on > laughs && (on - laughs) / 30 >= STICK.breath - 0.05, `${name}: a breath of ${((on - laughs) / 30).toFixed(2)} s`); assert.ok(before, name); assert.equal(said.length, how === 'clean' ? 1 : 0, `${name}: heard`); assert.equal(given, how === 'clean' ? 1 : 0, name); if (how === 'missed') assert.equal(row.filter((q) => q.hit).length, 1, name); assert.equal(o.K.log.filter((q) => q.what === 'gift').length, how === 'clean' ? 1 : 0, name); assert.ok(o.p.hp <= o.p.maxHp);
  }
  // (IT IS HERS: wherever on her he stands, or hangs, it is first seen when she laughs, before her face, 60 px and more from him, on her other side; it stays there half a second, and only then comes to him)
  for (const set of SETS) for (const [part, k] of EVERY) for (const place of [0.15, 0.5, 0.93]) {
    const o = at(set, part, k, place), name = `${set}, ride ${part + 2}, step ${k}, at ${place}`, tap = looks(o); o.p.hp = 3; let stays = 0, flew = false, first = true; for (let n = 0; n < 30 * 8 && o.p.hp === 3; n++) { o.r.frame({ punch: tap(o.K.fires.list) }); const host = (o.r.e as unknown as { pieceHost: never }).pieceHost, g = o.K.giftAt(host), q = o.K.look(1, host)!; if (!g) continue; if (first) { first = false; assert.equal(q.face, 'glad', name); } if (g.flies) { flew = true; continue; } assert.ok(!flew); stays++; assert.ok(g.x > q.head[0] + 40 && g.x - o.p.x >= 60, `${name}: she ${Math.round(q.head[0])}, it ${Math.round(g.x)}, he ${Math.round(o.p.x)}`); assert.ok(g.x < o.cam.x + o.cam.viewportWidth - 16, `${name}: in the picture`); }
    assert.ok(stays >= 13 && flew && o.p.hp === 4, `${name}: ${stays} frames there, ${o.p.hp}`);
  }
  const o = at('normal', 0, 0); o.p.hp = 3; const tap = looks(o); for (let n = 0; n < 30 * 4; n++) o.r.frame({ punch: tap(o.K.fires.list) }); assert.ok(o.s.k >= 1); assert.equal(o.p.hp, 3); assert.equal(o.K.log.filter((q) => q.what === 'gift').length, 0);
});
