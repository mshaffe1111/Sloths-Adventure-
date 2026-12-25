/** THE ONE WHO ONLY PRETENDS (pretender.ts; the lead's yes and his five conditions, 12-25) */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { Pretender, SLY, type SlyHim } from './pretender.ts';
import { chairToy } from './direct/chairsToy.ts';
import { NIGHT_TREE_SLY, NIGHT_TREE_TOY, nightTreeLayout } from './direct/nightTreeHarness.ts';
import type { NightTreePiece } from './pieces/nightTreePiece.ts';
import { boughY } from './nightTree.ts';
const DT = 1 / 30, Y = 500, SETS = ['normal', 'easy'] as const, ENDS = [-1, 1] as const;
/** her door at 0; `out`: he, so far out from it (px); `to`: his thumb and his eyes, 1 at her door */
const at = (e: -1 | 1, out: number, look: 1 | -1, walk = 0, y = Y): SlyHim => ({ x: -e * out, y, vx: walk * e * 200, grounded: true, steer: walk * e, d: (look * e) as -1 | 1 });
const go = (s: Pretender, him: () => SlyHim, sec: number, till: () => boolean = () => false, night = 0) => { const seen: string[] = []; for (let f = 0; f < sec * 30 && !till(); f++) seen.push(...s.step(DT, him(), night)); return seen; };
const gone = (s: Pretender) => (s.door - s.x) * s.end;

test('1. SHE GOES ONLY WHILE HE LOOKS AWAY, never fast, never past the edge of her own bough', () => {
  for (const set of SETS) for (const e of ENDS) for (const room of [150, 225, 560]) {
    const s = new Pretender(0, Y, e, room, set); go(s, () => at(e, 400, -1), 6, () => s.phase === 'out'); assert.equal(s.phase, 'out'); let was = s.x, far = 0, look = false;
    for (let f = 0; f < 9 * 30 && s.phase === 'out'; f++) { look = f % 60 > 35; s.step(DT, at(e, 700, look ? 1 : -1)); const v = Math.abs(s.x - was) / DT; if (look) assert.ok(v < 1, 'he looks, and she stands'); assert.ok(v <= SLY.tip[set] + 1, `${v} px/s`); was = s.x; far = Math.max(far, gone(s)); }
    assert.ok(far > 55 && far <= Math.max(60, room - SLY.edge) + 3, `room ${room}: ${far}`);
  }
});
test('2. ONE THUMB HELD TOWARD HER walks her into bed, both ways, both settings; and she makes room for one who comes up right beside her, whom nothing pushes off the bough', () => {
  for (const set of SETS) for (const e of ENDS) for (const from of [40, 60, 110]) {
    const s = new Pretender(0, Y, e, 225, set); go(s, () => at(e, 400, -1), 5, () => gone(s) > 110, SLY.quick + 1); let x = -e * (gone(s) + from), t = 0;
    for (; t < 8 && s.out; t += DT) { const was = x; x += e * 6; const w = s.wall({ x, y: Y }, was); if (w !== null) x = w; assert.ok((x - was) * e >= -0.01, 'never back'); s.step(DT, { x, y: Y, vx: e * 200, grounded: true, steer: e, d: e }, SLY.quick + 1); }
    assert.equal(s.phase, 'in'); assert.ok(t > 0.6 && t < 4, `${set} ${from}: ${t.toFixed(1)} s`);
  }
});
test('... from the side of her bed too: past his feet she goes, he turns round, and in; and his head at the bough under her is a step back as well', () => {
  for (const e of ENDS) { const s = new Pretender(0, Y, e, 225, 'normal'); go(s, () => at(e, 400, -1), 6, () => gone(s) > 100, SLY.quick + 1); let out = 50; go(s, () => { out += 4; return at(e, out, -1, -1); }, 2, () => gone(s) < out - 30); assert.ok(gone(s) < out - 30 && s.phase === 'out', `${gone(s)} ${out}`); go(s, () => at(e, gone(s) + 62, 1, 1), 5, () => !s.out, SLY.quick + 1); assert.equal(s.phase, 'in');
    const u = new Pretender(0, Y, e, 225, 'normal'); go(u, () => at(e, 400, -1), 5, () => gone(u) > 100); const was = gone(u), ev: Array<'backs'> = []; u.knock(ev as never); go(u, () => at(e, 400, 1), 0.5); assert.ok(ev.length === 1 && gone(u) < was - 25); }
});
test('SHE GOES ONLY BY HIS DOING (the lead, 12-25, after a cold play in which she went to bed twice while they stood thinking): he looks for ever, never looks, stands by her, stands at her door: a minute, and she is out yet. Dot says it, and says it once more', () => {
  const hands: Array<[string, (s: Pretender, f: number, e: -1 | 1) => SlyHim]> = [['looks for ever', (_s, _f, e) => at(e, 400, 1)], ['never', (_s, _f, e) => at(e, 400, -1)], ['stands by her and looks', (s, _f, e) => at(e, gone(s) + 70, 1)], ['stands on top of her', (s, _f, e) => at(e, gone(s) + 20, 1)], ['at the door, looking in', (_s, _f, e) => at(e, 30, 1)]];
  for (const set of SETS) for (const e of ENDS) for (const [what, h] of hands) for (const late of [false, true]) {
    const s = new Pretender(0, Y, e, 225, set), seen: string[] = []; let out = -1; const asks: number[] = []; for (let f = 0; f < 60 * 30; f++) { const w = s.step(DT, h(s, f, e), late ? 200 : 0); seen.push(...w); if (s.out && out < 0) out = f; if (w.includes('asks')) asks.push((f - out) / 30); }
    assert.ok(s.phase === 'out' && !seen.includes('tucked') && !seen.includes('shuts'), `${what}, ${set}: ${s.phase}`); assert.ok(asks.length === 2 && Math.abs(asks[0] - SLY.asks[0]) < 0.3 && Math.abs(asks[1] - asks[0] - 10) < 0.3, `${what}: ${asks}`); assert.ok(s.told, 'her line stands there from the second time on');
  }
});
test('NOBODY IS EVER STUCK: whoever walks at her has her in bed, however late, however badly: tired, she goes twice as far at each step and comes out half as fast', () => {
  for (const set of SETS) for (const e of ENDS) for (const late of [false, true]) {
    const s = new Pretender(0, Y, e, 225, set); go(s, () => at(e, 400, -1), 40, undefined, late ? 200 : 0); assert.ok(s.out && s.tired); let f = 0; for (; f < 5 * 30 && s.phase !== 'in'; f++) s.step(DT, at(e, gone(s) + 70, 1, 1), late ? 200 : 0); assert.ok(s.phase === 'in' && f / 30 < 2.2, `${set}: ${(f / 30).toFixed(1)} s`);
    // (one step at her, and turns away, over and over)
    const u = new Pretender(0, Y, e, 225, set); for (f = 0; f < 60 * 30 && u.phase !== 'in'; f++) u.step(DT, f % 45 < 8 ? at(e, gone(u) + 70, 1, 1) : at(e, gone(u) + 70, -1), late ? 200 : 0); assert.ok(u.phase === 'in' && f / 30 < 45, `${set}: ${(f / 30).toFixed(1)} s`);
  }
});
test('... from any other bough too, once Dot has said it, and from either side (a cold player did just that, and she only stood there); before, one shuffled step for every look, and never home: he would have had her in bed by the way, and not known it', () => {
  for (const set of SETS) for (const e of ENDS) for (const s1 of [1, -1] as const) { const s = new Pretender(0, Y, e, 225, set), him = (d: number): SlyHim => ({ x: s.x - e * s1 * d, y: Y + 155, vx: e * s1 * 200, grounded: true, steer: e * s1, d: (e * s1) as -1 | 1 });
    go(s, () => at(e, 400, -1), 6, () => s.phase === 'out' && gone(s) > 100); const was = gone(s); assert.equal(s.asked, 0); go(s, () => him(70), 1.2); assert.ok(s.out && !s.asked && was - gone(s) > 8 && was - gone(s) < 25, `one step: ${was - gone(s)}`);
    for (let k = 0; k < 8 && !s.asked; k++) { go(s, () => him(-300), 0.2); go(s, () => him(70), 0.5, () => s.asked > 0); } assert.ok(s.out && gone(s) > SLY.stays - 1, `${gone(s)}`);
    go(s, () => at(e, 400, 1), 8, () => s.asked > 0); let f = 0; for (; f < 150 && s.phase === 'out'; f++) s.step(DT, him(60), SLY.quick + 1); assert.ok(s.phase !== 'out' && f / 30 < 3, `${set}: ${s.phase} ${(f / 30).toFixed(1)} s`); }
});
test('3. HE SEES HER EYE FIRST: open a second and a half before she stirs, and as long as he looks at her she stays in; then he yawns, his own eyes shut, and out she goes', () => {
  for (const e of ENDS) { const s = new Pretender(0, Y, e, 225, 'normal'); go(s, () => at(e, 400, -1), 3, () => s.phase === 'eye'); let t = 0; for (; s.phase === 'eye' && t < 5; t += DT) s.step(DT, at(e, 400, -1)); assert.ok(t >= SLY.eye - 0.05, `${t}`);
    const u = new Pretender(0, Y, e, 225, 'normal'), seen = go(u, () => at(e, 400, 1), 6, () => u.phase === 'out'); assert.ok(seen.indexOf('nods') > seen.indexOf('peeps') && seen.includes('slips') && u.phase === 'out', `${seen}`); }
});
test('ONCE MORE, UNDER HER LEAF, for one who was quick, and only once; not for one who needed long, nor late in the night', () => {
  for (const [night, twice] of [[60, true], [SLY.quick + 1, false]] as const) { const s = new Pretender(0, Y, -1, 225, 'normal'); let shuts = 0, tucked = 0; for (let f = 0; f < 40 * 30 && s.phase !== 'in'; f++) { const near = s.phase === 'out' && gone(s) > 100 || s.still > 0; for (const w of s.step(DT, near ? at(-1, gone(s) + 62, 1, 1) : at(-1, 400, -1), night)) { if (w === 'shuts') shuts++; if (w === 'tucked') tucked++; } } assert.equal(shuts, twice ? 1 : 0); assert.equal(tucked, 1); assert.equal(s.phase, 'in'); }
});
test('4., 5. ON THE STAGE: all in bed in the middle tree, she comes out, costs no heart and wakes nobody; he may not go on before she sleeps; Dot has one line of 8 words, twice, and only when he does nothing; then he goes up and walks at her', () => {
  assert.ok(NIGHT_TREE_SLY.split(/\s+/).length <= 8);
  for (const set of SETS) {
    const r = chairToy(NIGHT_TREE_TOY, () => nightTreeLayout('w88'), set), P = (r.e.pieces as Array<{ kind: string }>).find((q) => q.kind === 'nightTree') as unknown as NightTreePiece, q = P as unknown as { plant(l: unknown): void; laid: { next?: unknown } }; q.plant(q.laid.next); const T = P.tree, i = T.r.sly!; assert.equal(T.r.beasts[i].kind, 'ocelot');
    [0, 0, 1, 2, 2].forEach((k, b) => { const h = T.hollows[k]; Object.assign(T.beasts[b], { mode: 'bed', hollow: k, x: h.x, y: h.y, up: -1 }); h.full ??= b; }); Object.assign(r.p, { x: T.r.x + T.r.w - 70, y: T.r.floor, vx: 0, vy: 0, facing: 1, grounded: true }); r.safe = false; r.p.invincibleTimer = 0; const hp = r.p.hp; // (he can be hurt here: as RealPlay comes he can not, and a heart counted proves nothing)
    let asks = 0; const run = (sec: number, pad: () => object, till = () => false) => { for (let f = 0; f < sec * 30 && !till(); f++) { const k = P.log.length; r.frame(pad()); for (const e of P.log.slice(k)) if (e.what === 'asks') asks++; if (T.sly?.out) assert.ok(T.beasts.every((b, n) => n === i || b.mode === 'bed') && T.calm < 0); } };
    run(40, () => ({ right: true })); assert.ok(asks === 2 && T.sly!.out && !P.log.some((e) => e.what === 'his'), `${asks}, ${T.sly!.phase}`);
    const s = T.sly!, b = T.beasts[i]; Object.assign(r.p, { x: s.x - s.end * 40, y: boughY(T.r, b.up), vx: 0, vy: 0, grounded: true }); run(4, () => (s.end > 0 ? { right: true } : { left: true }), () => T.sly!.phase === 'in'); assert.equal(T.sly!.phase, 'in');
    assert.ok(!P.log.some((e) => e.what === 'woken')); assert.equal(r.p.hp, hp); assert.ok(T.deaf(T.hollows[T.beasts[i].hollow]), 'the leaf is over her ears'); assert.equal(boughY(T.r, 0), T.r.floor);
  }
});
