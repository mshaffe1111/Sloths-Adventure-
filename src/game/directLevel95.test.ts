/** 9-5, Lava Steps, IN ITS PLACE IN THE GAME (direct/level95.ts, direct/world9.ts; ENG-W5H): the painted level under its own number, played to its end; its card, its words, its sky, its stopwatch. How it plays: flipStep.test.ts, plateRoad.test.ts */
import './headlessDom.ts';
import fs from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { hand95 } from '../../tools/engine/hand95.ts';
import { goalInfo } from '../components/hud/goalInfo.ts';
import { STAGE_CLUES } from '../components/stageClue.ts';
import { setDifficulty } from './difficulty.ts';
import { LEVEL_95_REAL, level95PaintLayout, tower95, WORDS_95 } from './direct/level95.ts';
import { COSTS_95, HUNG_95, LETS_95, SLANT_95 } from './direct/lavaHarness.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { DOT_LINES } from './dotLinesData.ts';
import { STUCK } from './flipStep.ts';
import { FIND_BY_ID } from './finds.ts';
import { validateStage } from './levelCheck.ts';
import type { FlipPiece } from './pieces/flipPiece.ts';
import { GuideQueue, TIPS_GAP_MS } from './dotGuide.ts';
import { engineGuideLine } from './dotLines.ts';
import { forgetSent } from './tipMemory.ts';
import { DT, levelConfig, RealPlay } from './realPlay.ts';
import { stageBackdropStem } from './stageBackdrops.ts';
import { generateStage } from './stageGenerator.ts';
import { STAGE_PLAN } from './stagePlan.ts';

const ID = '9-5', SETS = ['normal', 'easy'] as const;
const open = (s: 'normal' | 'easy') => { setDifficulty(s); const r = new RealPlay(ID, 1); return { r, f: (r.e as unknown as { pieces: Array<{ kind: string }> }).pieces.find((q) => q.kind === 'flip') as unknown as FlipPiece }; };
for (const s of SETS) test(`${s}: the game lays the painted level, whole, nothing gray and nobody of the old one; the level check has nothing against it; a hand plays it to its end`, { timeout: 120_000 }, () => {
  assert.equal(DIRECT_LEVELS[ID], LEVEL_95_REAL); const st = generateStage(levelConfig(ID), s);
  assert.deepEqual([st.gray, st.enemies.length, st.vines.length], [undefined, 0, 0]); assert.equal(st.flips!.length, 9); assert.deepEqual(validateStage(st).errors, []);
  assert.deepEqual([...new Set(st.collectibles.map((q) => q.type))].sort(), ['find', 'flower', 'heart']);
  assert.deepEqual(JSON.parse(JSON.stringify(LEVEL_95_REAL.layouts[0][s])), JSON.parse(JSON.stringify(level95PaintLayout(s))));
  // (on Easy the walls take hearts too: one at every flag, easyMode.ts handFlagHearts)
  const H = st.collectibles.filter((q) => q.type === 'heart'); if (s === 'easy') for (const c of st.checkpoints!) assert.ok(H.some((h) => Math.abs(h.x - c.x) < 260 && Math.abs(h.y - c.y) < 260), `a heart at the flag at ${c.x}, ${c.y}`);
  const { r, f } = open(s); let won = false, seed = 5; (r.e as unknown as { callbacks: { onVictory: () => void } }).callbacks.onVictory = () => { won = true; }; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const hand = hand95(r.e as unknown as Parameters<typeof hand95>[0], f, tower95(s), 'sure', rnd); let t = 0;
  for (; t < 420 && !won; t += DT) { const m = hand.next(t); if (f.on) { r.frame({}); if (f.on && m.flick) f.wall.flick(...m.flick); } else r.frame(m.pad ?? {}); }
  assert.ok(won, `not won after ${t.toFixed(0)} s, at wall ${f.k + 1}`); setDifficulty('normal');
});
test('its card, its goal, its map word, its sky; no clock; and 9-7 has what stood here: the two changed places', () => {
  const c = levelConfig(ID); assert.deepEqual([c.name, c.description, c.timeLimit, c.travel], [WORDS_95.name, WORDS_95.description, 0, 'up']); assert.equal(goalInfo(c).line, `This stage: ${WORDS_95.end}`); assert.deepEqual(c.map, { word: 'Red and black', icon: 'paw' }); assert.equal(stageBackdropStem(ID), 'w9crust');
  assert.equal(STAGE_CLUES[ID].title, 'Cooled Steps'); assert.equal(STAGE_CLUES['9-7'].title, 'The Mountain Breathes'); assert.equal(STAGE_PLAN[9][6].name, 'Vent Riding');
  assert.deepEqual(DOT_LINES.filter((q) => q[1] === ID).map((q) => q[5]), [WORDS_95.tip, SLANT_95, LETS_95, COSTS_95, "It can't bite its own back!", 'It hops after you. Lead it down there.', HUNG_95, STUCK.hops, STUCK.steps, WORDS_95.flicker]);
  for (const w of DOT_LINES.filter((q) => q[1] === ID)) assert.ok(w[5]!.split(' ').length <= 8, w[5]!);
  const said = new Set([STUCK.hops, STUCK.steps /* (the piece's own, by turns, for who does not hop at all) */, ...LEVEL_95_REAL.layouts[0].normal.beats.flatMap((b) => [...(b.says ?? []).map((q) => q.text), ...(b.flips ?? []).flatMap((q) => [...(q.tell ? [q.tell.say] : []), ...(q.hung ? [q.hung] : []), ...(q.slant ? [q.slant] : []), ...(q.lets ? [q.lets] : []), ...(q.costs ? [q.costs] : [])])])]); assert.deepEqual([...said].sort(), DOT_LINES.filter((q) => q[1] === ID).map((q) => q[4]).sort(), 'every line of the level stands in her list, and none that it does not say');
});
test('every picture of its own is on the list the level waits for, the lizard too, who is seen first at the fourth wall', () => {
  const L = JSON.parse(fs.readFileSync(new URL('./stageFiles.json', import.meta.url), 'utf8')) as { files: string[]; levels: Record<string, number[][]> }; for (const at of [0, 1]) { const has = L.levels[ID][at].map((i) => L.files[i]); for (const f of ['w9/w9-crust.webp', 'w6to10/creatures/lavalizard-anim.webp', 'w9/ground-ash.webp', 'backdrops/w9crust-far.webp']) assert.ok(has.includes(f), `${f}, ${at ? 'Easy' : 'Normal'}`); }
});
test("World 9's stopwatch lies out at the end of the first road, past the way up: he crouches there and has it; the hint says so", () => {
  for (const s of SETS) {
    const { r } = open(s), T = tower95(s), at = T.find, it = () => (r.e as unknown as { collectibles: Array<{ findId?: string; collected?: boolean; hidden?: boolean }> }).collectibles.find((q) => q.findId === 'w9_keepsake')!; assert.ok(it() && it().hidden);
    assert.match(FIND_BY_ID.w9_keepsake.hint, /^Lava Steps\..*first road/); const up = T.paths[1].find((q) => q.y < at.floor && q.x0 > T.paths[1][0].x1 + 200 && q.x1 - q.x0 === 120)!; assert.ok(at.x > up.x1 + 60, 'past the ledges he goes up by');
    Object.assign(r.p, { x: at.x - 60, y: at.floor - 1, vx: 0, vy: 0 }); for (let k = 0; k < 10; k++) r.frame({}); for (let k = 0; k < 60 && r.p.x < at.x - 6; k++) r.frame({ right: true }); for (let k = 0; k < 30; k++) r.frame({});
    let k = 0; for (; k < 30 * 8 && !it().collected; k++) r.frame({ down: true }); assert.ok(it().collected, `${s}: crouched there ${(k / 30).toFixed(1)} s, at ${r.p.x.toFixed(0)}`);
  }
  setDifficulty('normal');
});
test("a flick goes down too: Dot's word for it gets through her own queue on Tips, right after the opening line (30 s lie between two plain ones), on every help setting the second time; and her card keeps off the step she speaks of", () => {
  for (const s of SETS) {
    forgetSent(); const { r, f } = open(s), Q = new GuideQueue(true, TIPS_GAP_MS), T = tower95(s), up: string[] = [], slant = SLANT_95 as string, lines: Array<ReturnType<typeof engineGuideLine>> = [], cb = (r.e as unknown as { callbacks: { onGuide?: (t: string, secs: number, gone?: boolean, o?: object) => void } }).callbacks; let ms = 3000;
    cb.onGuide = (t, _s, gone, o) => { if (gone) return; const l = engineGuideLine(t, ID, o ?? {}); if (t === SLANT_95) lines.push(l); if (l) Q.push(l, ms); };
    const go = (n: number, inp = {}) => { for (let k = 0; k < n; k++) { r.frame(inp); ms += DT * 1000; const c = Q.tick(ms, { danger: false, moveCount: () => 0 }); if (c && up[up.length - 1] !== c.line.text) up.push(c.line.text); } };
    for (let k = 0; k < 90 && r.p.x < 460; k++) go(1, { right: true }); go(60); assert.equal(up.join(), WORDS_95.tip, s);
    const l = T.rows[0].road?.lift ?? { x: T.rows[0].foot.x, floor: T.rows[0].foot.y }; Object.assign(r.p, { x: l.x + 120, y: l.floor - 1, vx: 0, vy: 0 }); go(10); Object.assign(r.p, { x: l.x, y: l.floor - 1 }); go(60); assert.ok(f.on && f.k === 0);
    const w = f.wall, at = (i: number) => { w.at = i; const q = w.place(i); w.x = q.x; w.y = q.y; }; at(2); w.steps.forEach((q, i) => { q.red = i === 1; }); assert.ok(!up.includes(slant)); go(150); assert.ok(up.includes(slant), `${s}: ${up.join(' | ')}`);
    const D: Array<{ x0: number; y0: number; x1: number; y1: number }> = [], q = w.place(1); f.guideDangers(D); assert.ok(D.some((b) => b.x0 < q.x - 30 && b.x1 > q.x + 30 && b.y0 < q.y - 40 && b.y1 > q.y), 'the red step kept clear');
    go(90); assert.equal(lines.length, 2, 'and again'); assert.deepEqual(lines.map((q) => q?.kind), ['struggle', 'must']); assert.ok(engineGuideLine(SLANT_95, ID, { warn: true, dot: false } as never), 'with Dot off too');
    // (and a word for who is stuck is HELP: a plain tip is dropped on Normal; once at each wall)
    const O: object[] = [], was = cb.onGuide; cb.onGuide = (t, n, gone, o) => { if (t === "It can't bite its own back!") O.push(o ?? {}); was(t, n, gone, o); }; (w as { row: object }).row = { ...w.row, slant: undefined, tell: { after: 1, say: "It can't bite its own back!" } }; w.tries = 2; go(60); assert.equal(O.length, 1); assert.ok('lost' in O[0], JSON.stringify(O));
    // (where a fall begins to cost, and that a red step lets go: seen on Normal, through her queue; the lead, 12-30)
    const H = new Map<string, object>(), Q2 = new GuideQueue(true, TIPS_GAP_MS), seen = new Set<string>(); cb.onGuide = (t, _n, gone, o) => { if (gone) return; H.set(t, o ?? {}); const l = engineGuideLine(t, ID, o ?? {}); if (l) Q2.push(l, ms); }; const look = (n: number) => { for (let k = 0; k < n; k++) { r.frame({}); ms += DT * 1000; const c = Q2.tick(ms, { danger: false, moveCount: () => 0 }); if (c) seen.add(c.line.text); } };
    for (const q of w.steps) q.red = false; Object.assign(w, { beat: 0, row: { ...w.row, tell: undefined } }); for (let k = 0; k < 400 && !((f.k as number) === 1 && f.wall.still); k++) look(1); assert.equal(f.k as number, 1); look(60); assert.ok('lost' in H.get(COSTS_95)! && seen.has(COSTS_95), [...seen].join(' | '));
    const v = f.wall; v.steps[v.at].red = true; look(400); assert.ok('lost' in H.get(LETS_95)! && seen.has(LETS_95), [...seen].join(' | '));
  }
  setDifficulty('normal'); forgetSent();
});
test('ON THE PAGE: who stands at the first wall and never flicks is told how one hops, after twenty seconds and again as long as he stands there; who knows only the way up hears the way down again too (the lead, 12-31)', () => {
  for (const s of SETS) for (const below of [false, true]) {
    forgetSent(); const { r, f } = open(s), Q = new GuideQueue(true, TIPS_GAP_MS), T = tower95(s), seen: Array<{ t: number; w: string }> = [], cb = (r.e as unknown as { callbacks: { onGuide?: (t: string, secs: number, gone?: boolean, o?: object) => void } }).callbacks; let ms = 3000, was = '';
    cb.onGuide = (t, _s, gone, o) => { if (gone) return; const l = engineGuideLine(t, ID, o ?? {}); if (l) Q.push(l, ms); };
    const l = T.rows[0].road?.lift ?? { x: T.rows[0].foot.x, floor: T.rows[0].foot.y }; Object.assign(r.p, { x: l.x + 120, y: l.floor - 1, vx: 0, vy: 0 }); for (let k = 0; k < 10; k++) r.frame({}); Object.assign(r.p, { x: l.x, y: l.floor - 1 }); for (let k = 0; k < 60; k++) r.frame({}); assert.ok(f.on && f.k === 0);
    if (below) { const w = f.wall; w.at = 2; const q = w.place(2); w.x = q.x; w.y = q.y; w.steps.forEach((z, i) => { z.red = i === 1; }); }
    for (let k = 0; k < 180 * 30; k++) { r.frame({}); ms += DT * 1000; const c = Q.tick(ms, { danger: false, moveCount: () => 0 }), w = c?.line.text ?? ''; if (w && w !== was) seen.push({ t: (ms - 3000) / 1000, w }); was = w; }
    const his = seen.filter((q) => (below ? [SLANT_95] : [STUCK.hops, STUCK.steps] as string[]).includes(q.w)); if (!below) his.forEach((q, i) => assert.equal(q.w, i % 2 ? STUCK.steps : STUCK.hops, `${s}: never the same words twice running (the lead, 12-31)`)); assert.ok(his.length >= 6, `${s} ${below}: ${JSON.stringify(seen)}`); if (!below) assert.ok(his[0].t > 15 && his[0].t < 30, `${his[0].t}`);
    for (let i = 1; i < his.length; i++) assert.ok(his[i].t - his[i - 1].t < 32, `${s} ${below}: nothing from ${his[i - 1].t.toFixed(0)} to ${his[i].t.toFixed(0)} s`); assert.ok(180 - his.at(-1)!.t < 32);
  }
  setDifficulty('normal'); forgetSent();
});
test('both lines the road says are heard in the game, each where it belongs: Dot as he walks up to the first plate, Flicker as he rests on the last road, and neither before', () => {
  for (const s of SETS) {
    const { r, f } = open(s), T = tower95(s), G: string[] = [], cb = (r.e as unknown as { callbacks: { onGuide?: (t: string, secs: number, gone?: boolean) => void } }).callbacks, was = cb.onGuide; cb.onGuide = (t, secs, gone, ...more: unknown[]) => { if (!gone) G.push(t); (was as ((...a: unknown[]) => void) | undefined)?.(t, secs, gone, ...more); };
    for (let k = 0; k < 90; k++) r.frame({}); assert.ok(!G.some((t) => t === WORDS_95.tip || t === WORDS_95.flicker), 'not while he only stands there'); for (let k = 0; k < 90 && r.p.x < 460; k++) r.frame({ right: true }); for (let k = 0; k < 30 * 8; k++) r.frame({}); assert.ok(G.includes(WORDS_95.tip), `${s}: ${G.join(' | ')}`); assert.ok(!G.includes(WORDS_95.flicker));
    f.restored((r.e as unknown as { pieceHost: Parameters<FlipPiece['restored']>[0] }).pieceHost, [8]); const a = T.rows[8].road!.from!; Object.assign(r.p, { x: a.x + 20, y: a.floor - 1, vx: 0, vy: 0 }); for (let k = 0; k < 120 && r.p.x < T.rest.x + 60; k++) r.frame({ right: true }); for (let k = 0; k < 30 * 10; k++) r.frame({}); assert.ok(G.includes(WORDS_95.flicker), `${s}: ${G.join(' | ')}`);
  }
  setDifficulty('normal');
});
