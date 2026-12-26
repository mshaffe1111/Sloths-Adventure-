/**
 * 8-6 "GLIDE BY MOONLIGHT" IN ITS PLACE (direct/level86.ts, direct/world8.ts; ENG-SWIM, 12-25), on the real engine: it is the laid flight and no longer a rolled stage, under its own sky, with the words the lead gave
 * it; and a phone that cuts him off in mid-flight brings him back to the last crown he had come to. The flight's own rules are swoop.test.ts's.
 */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { DOT_HINTS } from './finds.ts';
import { clearFlag, flagFor } from './flagResume.ts';
import { emptyGuideView } from './dotGuideView.ts';
import { STAGE_LINES } from './pokeyJournal.ts';
import type { SwoopPiece } from './pieces/swoopPiece.ts';
import { sound } from './audio.ts';
import { validateStage } from './levelCheck.ts';
import { generateStage } from './stageGenerator.ts';
import { QUIET, QuietBus } from '../audio/quietBus.ts';
import { BEATS } from './swoopArt.ts';
import { asNativeApp, levelConfig, run, step } from './saveEngineHarness.ts';
import { InputEngine } from './inputEngine.ts';
import { stageBackdropStem } from './stageBackdrops.ts';
import { chance, NEVER, person, PEOPLE } from '../../tools/inspect/swoopPeople.ts';
import { crestsOf, petalsOf, treetopsOf } from './swoop.ts';
import { onAFlight } from './swoopView.ts';
import { pickupCheck } from './petalPass.ts';
import { LIFT_LINE } from './liftAgain.ts';
import { praiseFor } from '../components/stageSummary.ts';
import { getStageClue } from '../components/stageClue.ts';
import type { StageStats } from './badges.ts';

const ID = '8-6', DT = 1 / 30;
type Run = ReturnType<typeof run>;
const flight = (r: Run) => (r.e.pieces as Array<{ kind: string }>).find((q) => q.kind === 'swoop') as unknown as SwoopPiece;
/** an ordinary hand on the glass, till `until` says so (or 150 s) */
function fly(r: Run, until: (q: SwoopPiece) => boolean, seed = 3): SwoopPiece {
  const q = flight(r), hand = person(PEOPLE['an ordinary hand, 0.3 s'], seed); let held = false;
  for (let t = 0; t < 150 && !until(q); t += DT) { const h = q.part === 'flies' && hand(q, r.e.gameTime); if (h !== held) { held = h; if (h) q.thumb.down(1); else q.thumb.up(1); } step(r); }
  assert.ok(until(q), `crown ${q.crest}, ${q.part}`); return q;
}

test('8-6 is laid, on both settings the same flight, under its own night, with its own words', () => {
  const cfg = levelConfig(ID), l = DIRECT_LEVELS[ID];
  assert.ok(l && l.layouts[0].normal.beats[0].swoop && l.layouts[0].easy.beats[0].swoop);
  assert.equal(stageBackdropStem(ID), 'w8glide');
  assert.deepEqual([cfg.name, cfg.description], ['Glide by Moonlight', "Don't wake anybody."]);
  assert.equal(STAGE_LINES[ID], "Crossed a whole wood without touching the ground. Everyone was asleep. I landed as softly as I could. I know how I'd feel.");
  assert.equal(DOT_HINTS.w8_pocket, "Glide by Moonlight. My map! Up the dead tree. Fall long!");
});

test('the phone cuts him off in mid-flight: the next start puts him on the last crown he had come to, without a word, and he flies on; on the last bed he still gives the leaf; at the foot of the wood he is at the foot', () => {
  asNativeApp(true); clearFlag();
  try {
    const a = run(ID, 1); a.e.isRunning = true; const p = flight(a); p.part = 'flies'; Object.assign(p.f, { mode: 'perch', x: p.crests[0].x, y: p.crests[0].y, stale: false, rested: true });
    fly(a, (q) => q.crest >= 9 && q.f.mode !== 'perch'); const was = flight(a).crest;
    assert.deepEqual(flagFor(ID)?.run.piece?.[0], was, 'the last crown is kept');
    // (killed here, no stop; he comes back)
    const b = run(ID, 1); b.e.start(); const q = flight(b), c = q.crests[was];
    assert.ok(q.part === 'flies' && q.crest === was && q.f.mode === 'perch' && q.f.x > c.x - c.flat[0] && q.f.x < c.x + c.flat[1], `crown ${q.crest} (${was}), ${q.part}, ${q.f.mode}`);
    assert.ok(!(b.e.floatingTexts as unknown[]).length && b.e.gameTime >= a.e.gameTime - 20, 'nothing is said, and the clock goes on');
    fly(b, (z) => z.crest === z.crests.length - 1);
    const d = run(ID, 1); d.e.start(); assert.equal(flight(d).crest, q.crests.length - 1); fly(d, (z) => z.part === 'lays'); fly(d, (z) => z.part === 'foot');
    const e = run(ID, 1); e.e.start(); const foot = flight(e).row.foot!; step(e, 5);
    assert.ok(flight(e).part === 'foot' && Math.abs(e.e.player.x - foot.x) < 60, `${flight(e).part}, x ${Math.round(e.e.player.x)} (${foot.x})`);
    for (const r of [a, b, d, e]) r.e.stop();
  } finally { asNativeApp(false); clearFlag(); }
});

test("Dot's little map hangs on the dead top: his as he lands there, kept at once, and nothing opens and nobody speaks till he is at the door", () => {
  const r = run(ID, 1), kept: string[] = [], shown: string[] = [], said: string[] = []; Object.assign(r.e.callbacks, { onFind: (id: string) => kept.push(id), onFindShow: (id: string) => shown.push(id), onGuide: (t: string) => said.push(t) }); r.e.isRunning = true;
  const q = flight(r), finds = (r.e.currentStage.collectibles as Array<{ type: string; findId?: string; x: number; y: number; collected?: boolean }>).filter((c) => c.type === 'find'), m = q.masts[0];
  assert.deepEqual(finds.map((c) => c.findId), ['w8_pocket']); assert.ok(Math.abs(finds[0].x - m.x) < 60 && m.y - finds[0].y > 20 && m.y - finds[0].y < 110, `the map ${Math.round(finds[0].x - m.x)}, ${Math.round(finds[0].y - m.y)} from where he stands`);
  q.part = 'flies'; q.crest = 11; Object.assign(q.f, { mode: 'glide', x: m.x - 50, y: m.y - 30, vx: 120, vy: 60, stale: false }); q.thumb.down(1); for (let i = 0; i < 20 && Number.isNaN(m.found); i++) step(r);
  assert.ok(!Number.isNaN(m.found) && finds[0].collected); assert.deepEqual(kept, ['w8_pocket']);
  // (he stands up there as long as he likes)
  q.thumb.up(1); for (let i = 0; i < 180; i++) step(r); assert.equal(q.f.mode, 'perch'); assert.deepEqual([shown, said], [[], []]);
  r.e.exitTotemReached = true; step(r, 3); assert.deepEqual(shown, ['w8_pocket']); r.e.stop();
});

test('what is heard: the night tune at half on the ground; in the air no tune, the wind, and each beat of her wings while they are open, and one as she goes up and away; the tune again on the last bed; and all of it back as it was when he leaves', () => {
  const was = { t: sound.tuneShare, a: sound.ownAir, b: sound.playSheBeats }, log: string[] = [], beats: number[] = [], opens: number[] = []; let last = '', open = false, r: Run | null = null, away = 0, tune = -1, air: string | null = 'none';
  sound.tuneShare = (n) => { tune = n; }; sound.ownAir = (n) => { air = n; }; sound.playSheBeats = () => { const q = flight(r!); if (q.her.leaves) { away++; return; } assert.ok(q.other()?.held, 'heard and not there, or folded'); beats.push(r!.e.gameTime); };
  try {
    r = run(ID, 1); r.e.isRunning = true; const p = flight(r); step(r); const now = () => { const s = `${tune} ${air}`; if (s !== last) log.push((last = s)); };
    now(); p.part = 'flies'; Object.assign(p.f, { mode: 'perch', x: p.crests[0].x, y: p.crests[0].y, stale: false, rested: true });
    fly(r, (q) => { now(); const o = !!q.other()?.held; if (o && !open) opens.push(r!.e.gameTime); open = o; return q.part === 'foot'; }); now();
    assert.deepEqual(log, ['0.5 null', '0 wind_only', '0.5 null']);
    assert.ok(opens.length >= 3 && opens.every((o) => beats.some((t) => Math.abs(o - t) < 0.75)) && beats.every((t) => t % BEATS < 0.05 || opens.some((o) => Math.abs(o - t) < 0.05)), `${beats.length} beats (${beats.map((t) => t.toFixed(1))}), ${opens.length} times she opened: as she is seen, never else`);
    assert.ok(beats.every((t, i) => !i || t - beats[i - 1] > 0.7), 'never two on top of each other'); assert.equal(away, 1, 'one as she goes');
    r.e.stop(); now(); assert.equal(last, '1 null');
  } finally { Object.assign(sound, { tuneShare: was.t, ownAir: was.a, playSheBeats: was.b }); }
});

test('half a tune: it sinks to a half at the pace of a quiet place and no further, from there to nothing, and back; the air a level has of its own holds through the pause screen, and the world\'s comes back after it', () => {
  const calls: Array<[number, number]> = [], ctx = { currentTime: 0, createGain: () => ({ connect() {}, gain: { value: 1, cancelScheduledValues() {}, setValueAtTime() {}, linearRampToValueAtTime: (v: number, t: number) => calls.push([v, t]) } }) };
  const b = new QuietBus({ ctx, music: {} } as never); b.set(0.5); b.set(0.5); ctx.currentTime = 10; b.set(0); ctx.currentTime = 20; b.set(false);
  assert.deepEqual(calls, [[0.5, QUIET.sink / 2], [0, 10 + QUIET.sink / 2], [1, 20 + QUIET.sink]]);
  const c = (sound as unknown as { c: { setAmbient(t: string | null): void } }).c, set = c.setAmbient, airs: Array<string | null> = []; c.setAmbient = (t) => { airs.push(t); };
  try { sound.setAmbient('twilight_crickets'); sound.ownAir('wind_only'); sound.ownAir('wind_only'); sound.setAmbient('twilight_crickets'); sound.setAmbient(null); sound.setAmbient('twilight_crickets'); sound.ownAir(null); } finally { c.setAmbient = set; sound.setAmbient(null); }
  assert.deepEqual(airs, ['twilight_crickets', 'wind_only', 'wind_only', null, 'wind_only', 'twilight_crickets']);
});

test('she says her one line as he walks in and not one more: from a moment after he has the leaf no card of anybody\'s, up or waiting, till he is on the ground, where she says one; she sits on his head all that while; and the plain words come when her line is gone: hold and let go, from the first valley on the whole of it, till he has been swung up twice', () => {
  const r = run(ID, 1), words: Array<string | null> = [], said: string[] = []; Object.assign(r.e.callbacks, { onPieceWords: (w: string | null) => words.push(w), onGuide: (t: string) => { if (/talk again/.test(t)) said.push(t); } }); r.e.isRunning = true;
  const q = flight(r), view = () => { const v = emptyGuideView(); r.e.guideView(v); return v; };
  assert.ok(r.e.currentStage.lessonsWait!.some((z: { x0: number; x1: number }) => z.x0 <= q.crests[0].x && z.x1 >= q.crests[q.crests.length - 1].x), 'no beginner\'s tip in the air');
  step(r); assert.deepEqual([view().hushAll, view().dotOut, words], [false, false, []], 'on his own feet: she may speak, and flies beside him');
  q.part = 'takes'; Object.assign(q.f, { mode: 'perch', x: q.crests[0].x, y: q.crests[0].y, stale: false, rested: true }); step(r, 30);
  assert.deepEqual([view().hushAll, view().dotOut, words], [false, true, []], 'he has the leaf: she is on his head, her line may still be read');
  for (let i = 0; i < 60; i++) step(r);
  assert.deepEqual([view().hushAll, view().dotOut, words], [true, true, ['Hold to fly. Let go to fall.']]);
  let bad = 0, opens = -1; fly(r, (z) => { if (z.part === 'foot') return true; const v = view(); if (!v.hushAll || !v.dotOut || said.length) bad++; if (opens < 0 && words.length > 1) opens = z.log.filter((e) => e.what === 'open').length; return false; });
  assert.deepEqual([bad, words], [0, ['Hold to fly. Let go to fall.', 'Fall long, then hold: up you go!', null]]); assert.ok(opens >= 0 && q.log.filter((e) => e.what === 'open').length >= 2);
  step(r); assert.deepEqual([view().hushAll, view().dotOut], [false, false], 'on the ground she may speak again'); step(r, 3); assert.deepEqual(said, ['Now I may talk again.']); r.e.stop();
});

test('the level check flies it: on both settings the door and the map are come to; planted, a valley too wide, a hill too high and a dead top out of reach are each refused, by what cannot be come to', () => {
  const laid = (s: 'normal' | 'easy') => generateStage(levelConfig(ID), s), faults = (st: ReturnType<typeof laid>) => validateStage(st).errors;
  for (const s of ['normal', 'easy'] as const) assert.deepEqual(faults(laid(s)), [], s);
  const st = laid('normal'), row = st.swoop!, on = (n: number, o: object) => ({ ...st, swoop: { ...row, waves: row.waves.map((w, i) => (i === n ? { ...w, ...o } : w)) } }) as typeof st;
  const top = row.waves.findIndex((w) => w.crown?.mast), door = /^exit platform \d+ is not reachable$/, map = /^find #\d+ at .* is out of reach$/;
  for (const bad of [faults(on(10, { air: 3000 })), faults(on(9, { up: 560 }))]) assert.ok(bad.some((e) => door.test(e)) && bad.some((e) => map.test(e)), bad.join('; '));
  const high = faults(on(top, { crown: { ...row.waves[top].crown, mast: [-230, 700] } })); assert.ok(high.length === 1 && map.test(high[0]), high.join('; '));
});

test('the keys and a pause: Jump held is a finger down, let go it is none; paused in mid-air with the thumb down he flies on as he was till a finger is down again, or a moment after; on a crown nothing is held for him', () => {
  const r = run(ID, 1), inp = new InputEngine(); r.e.input = inp; r.e.isRunning = true; const q = flight(r), c = q.crests[5];
  const mode = (): string => q.f.mode, aloft = () => { Object.assign(q, { part: 'flies', took: false, crest: 5 }); Object.assign(q.f, { mode: 'glide', x: c.x + c.flat[1] + 10, y: c.y - 160, vx: 170, vy: 40, t: 0, dove: 0, dropped: true, stale: false }); step(r); };
  aloft(); assert.equal(inp.thumbs, q.thumb);
  inp.state.jumpHeld = true; step(r); assert.ok(q.thumb.held && !q.thumb.touched() && mode() === 'glide', 'the keys hold');
  inp.state.jumpHeld = false; step(r); assert.ok(!q.thumb.held && mode() === 'dive', 'and let go');
  // (a thumb on the glass; the Menu button: every finger is dropped with it)
  aloft(); q.thumb.down(7); step(r, 3); r.e.pause(); inp.clearAll(); assert.ok(!q.thumb.held); r.e.resume();
  step(r, 6); assert.ok(q.thumb.held && mode() === 'glide', `after the pause he flies on (${mode()})`);
  q.thumb.down(9); step(r); q.thumb.up(9); step(r); assert.ok(!q.thumb.held && mode() === 'dive', 'the first finger is his own again');
  aloft(); q.thumb.down(7); step(r, 3); r.e.pause(); inp.clearAll(); r.e.resume(); q.f.y -= 300; for (let i = 0; i < 55; i++) step(r); assert.ok(!q.thumb.held, 'nobody there: held for him no longer than a moment');
  aloft(); Object.assign(q.f, { mode: 'perch', x: c.x, y: c.y, vx: 0, vy: 0 }); step(r, 20); r.e.pause(); inp.clearAll(); r.e.resume(); step(r, 10); assert.ok(!q.thumb.held && mode() === 'perch'); r.e.stop();
});

test('three stars: every heart kept (nobody can lose one here) and nobody woken; one of them woken, and it is two, the phone cutting him off in between or not; never for a run', () => {
  assert.equal(levelConfig(ID).timeLimit, 0);
  const stars = (woken: number, cut = false): number => {
    let r = run(ID, 1); r.e.isRunning = true; let q = flight(r); q.part = 'flies'; Object.assign(q.f, { mode: 'perch', x: q.crests[0].x, y: q.crests[0].y, stale: false, rested: true }); q.woken = woken;
    if (cut) { asNativeApp(true); clearFlag(); fly(r, (z) => z.crest === 4); r = run(ID, 1); r.e.start(); q = flight(r); assert.equal(q.crest, 4); }
    const n = q.woken; assert.equal(n, woken); r.e.gameTime += 600; r.e.exitTotemReached = true; for (let i = 0; i < 400 && !r.wins.length; i++) step(r); asNativeApp(false); clearFlag(); const got = (r.wins as Array<{ stars: number }>)[0]?.stars ?? 0; r.e.stop(); return got;
  };
  assert.deepEqual([stars(0), stars(1), stars(0, true), stars(2, true)], [3, 2, 3, 2]);
});

test('the way in: from the moment he is his own he walks, right to the leaf, on leaves that are seen, and nothing stops him (READ-1: twice he stood at an edge nobody sees)', () => {
  for (const s of ['normal', 'easy'] as const) {
    const L = DIRECT_LEVELS[ID].layouts[0][s], c = crestsOf(L.beats[0].swoop!)[0], floors = L.beats[0].floors!.filter((f) => f.x0 < c.x); assert.deepEqual(floors.map((f) => f.y), [c.y]); assert.equal(L.spawn.floor, c.y); assert.equal(treetopsOf(L.beats[0].swoop!).at(L.spawn.x), c.y, 'his feet are on the leaves');
  }
});

test('how to land is said when it is wanted: after a hard fall on somebody, and at the last bed from the first miss with the leaf shut till he is down; who sailed on past it is not told so', () => {
  const r = run(ID, 1), words: Array<string | null> = []; Object.assign(r.e.callbacks, { onPieceWords: (w: string | null) => words.push(w) }); r.e.isRunning = true;
  const q = flight(r), n = q.crests.length - 1, z = q.crests[n], over = (x: number, crest: number) => { q.crest = crest; Object.assign(q, { back: null }); Object.assign(q.f, { mode: 'dive', x, y: q.tops.at(x) - 300, vx: 0, vy: 300, dropped: true, stale: false }); }; q.part = 'flies'; Object.assign(q, { sat: 9, took: false });
  over(q.crests[1].x - 80, 0); step(r, 30); assert.equal(words[words.length - 1], 'Land softly: leaf open!'); step(r, 130); assert.notEqual(words[words.length - 1], 'Land softly: leaf open!');
  for (let k = 0; k < 2; k++) q.log.push({ what: 'open', v: 900, t: 0, x: 0, y: 0 }); step(r); assert.equal(words[words.length - 1], null);
  Object.assign(q, { falls: 9 }); over(z.x, n - 1); step(r, 30); assert.equal(q.woken, 1); step(r, 200); assert.equal(words[words.length - 1], 'Land softly: leaf open!', 'and it stays'); r.e.stop();
  const b = run(ID, 1), said: Array<string | null> = []; Object.assign(b.e.callbacks, { onPieceWords: (w: string | null) => said.push(w) }); b.e.isRunning = true; const p = flight(b); p.part = 'flies'; Object.assign(p, { sat: 9 }); for (let k = 0; k < 2; k++) p.log.push({ what: 'open', v: 900, t: 0, x: 0, y: 0 });
  p.crest = n - 1; Object.assign(p.f, { mode: 'glide', x: z.x + 330, y: z.y - 300, vx: 170, vy: 60, dropped: false }); p.thumb.down(1); for (let i = 0; i < 200 && !p.lost; i++) step(b); step(b, 60); assert.equal(p.lost, 1); assert.deepEqual(said.filter(Boolean), [LIFT_LINE], 'only that his thumb is still down'); b.e.stop();
});

test('the card says what is true, once: "without a single bump" only if there was none, "nobody woke up, not one" only if nobody so much as opened an eye; an eye opened, his journal line says it, with three stars too, and nothing else does; and a phone that cuts him off changes nothing of it', () => {
  const card = (o: object, stars = 3) => { const r = run(ID, 1), q = flight(r); Object.assign(q, o); const s = { win: true, stars, livesLost: 0, heartsLost: 0, floraTotal: 47, floraCollected: 20, timeSec: 200, timeLimit: 0, maxStompChain: 0, maxCombo: 0, stomps: 0, kills: {}, seen: [], ...q.stats() } as unknown as StageStats; r.e.stop(); return [praiseFor(s, stars).sub, getStageClue(ID, stars, s.less).text]; };
  const clean = 'I crossed a whole wood tonight, and nobody woke up. Not one.', eye = 'I crossed a whole wood tonight. Somebody opened one eye, and went back to sleep.', slow = 'The sloth way, and it works.';
  assert.deepEqual(card({}), ['Pokey got through without a single bump.', clean]); assert.deepEqual(card({ sentBack: 2 }), [slow, clean], 'thrown back, and nobody stirred');
  for (const [o, stars] of [[{ bumps: 1 }, 3], [{ bumps: 2, sentBack: 1 }, 3], [{ woken: 2, sentBack: 3 }, 2], [{ eyes: true }, 3]] as const) assert.deepEqual(card(o, stars), [slow, eye], JSON.stringify(o));
  asNativeApp(true); clearFlag();
  try { for (const [o, less] of [[{ bumps: 1 }, true], [{ rough: true }, undefined]] as const) { clearFlag(); const a = run(ID, 1); a.e.isRunning = true; const p = flight(a); p.part = 'flies'; Object.assign(p.f, { mode: 'perch', x: p.crests[0].x, y: p.crests[0].y, stale: false, rested: true }); fly(a, (q) => q.crest === 2); p.thumb.up(1); Object.assign(p, { bumps: 0, sentBack: 0, woken: 0 }, o); fly(a, (q) => q.crest === 3); const b = run(ID, 1); b.e.start(); assert.ok(flight(b).stats()?.deed, 'he comes back, and it is not forgotten'); if (less) assert.equal(flight(b).stats()!.less, true); for (const r of [a, b]) r.e.stop(); } } finally { asNativeApp(false); clearFlag(); }
});

test("the petals of the valleys: a flight comes by every one of them, both settings; planted, one hung too high and one behind the wood are each refused by the level check; caught, they count on the card, without a number or a spark, and a flower's sound", () => {
  const laid = (s: 'normal' | 'easy') => generateStage(levelConfig(ID), s), faults = (st: ReturnType<typeof laid>) => pickupCheck(st);
  for (const s of ['normal', 'easy'] as const) { const st = laid(s), air = st.collectibles.filter((c) => c.type === 'flower' && c.held && c.own); assert.equal(air.length, petalsOf(st.swoop!).length); assert.ok(air.length > 40, `${air.length}`); assert.deepEqual(faults(st), [], s);
    // (what flowerReach.test.ts asks of each: his by a flight; one moved off it is not, up, down or along)
    assert.deepEqual(air.filter((c) => !onAFlight(st.swoop!, c)).map((c) => `${c.x}, ${c.y}`), [], s); for (const [x, y] of [[0, -420], [0, 420], [300, 0]]) assert.equal(onAFlight(st.swoop!, { ...air[10], x: air[10].x + x, y: air[10].y + y }), false, `${s}: ${x}, ${y} off`); }
  const st = laid('normal'), row = st.swoop!, moved = (n: number, at: readonly [number, number]) => { const waves = row.waves.map((w, i) => (i === n ? { ...w, petals: [at, ...w.petals!.slice(1)] } : w)), swoop = { ...row, waves }, was = petalsOf(row), now = petalsOf(swoop); return { ...st, swoop, collectibles: st.collectibles.map((c) => { const k = c.held && c.own ? was.findIndex((p) => Math.round(p.x) === c.x && Math.round(p.y) === c.y) : -1; return k < 0 ? c : { ...c, x: Math.round(now[k].x), y: Math.round(now[k].y) }; }) } as typeof st; };
  assert.deepEqual(faults(moved(3, [-80, 260])), []); for (const at of [[-80, 1500], [0, -160]] as const) { const bad = faults(moved(3, at)); assert.equal(bad.length, 1, bad.join('; ')); assert.match(bad[0], /out of reach/); const off = moved(3, at); assert.equal(off.collectibles.filter((c) => c.held && c.own && !onAFlight(off.swoop!, c)).length, 1, 'the flight has it in its list, and yet none comes by it'); }
  const r = run(ID, 1); r.e.isRunning = true; const q = flight(r), one = q.petals.all[0], score = r.e.runScore, loud = sound.playFlowerPickup, was = one.held; let heard = 0; sound.playFlowerPickup = () => { heard++; }; assert.ok(was);
  try { q.part = 'flies'; q.crest = 1; Object.assign(q.f, { mode: 'glide', x: one.x - 50, y: one.y + 40, vx: 170, vy: 60, stale: false }); q.thumb.down(1); for (let i = 0; i < 8; i++) step(r); } finally { sound.playFlowerPickup = loud; }
  assert.ok(one.collected && !one.held); assert.deepEqual([r.e.runScore - score, r.e.player.fruitsCollected, (r.e.floatingTexts as unknown[]).length, heard, q.petals.got], [100, 1, 0, 0, 1]); r.e.stop();
});

test('nobody can lose a life on it, nor a heart: whatever a thumb does, on the way in, in the air and at the foot of the wood (levels.test.ts asks no flag of it for that); and every place he is put back at has a crown under him', () => {
  for (const s of [1, 2, 3, 4]) {
    const r = run(ID, 1); r.e.isRunning = true; const q = flight(r), hand = s === 4 ? NEVER : chance(s), hp = r.e.player.hp, lives = r.e.player.lives; let held = false; q.part = 'flies'; q.crest = [1, 8, 16, 3][s - 1]; Object.assign(q.f, { mode: 'perch', x: q.crests[q.crest].x, y: q.crests[q.crest].y, stale: false, rested: true });
    for (let t = 0; t < 45; t += DT) { const h = hand(q, r.e.gameTime); if (h !== held) { held = h; if (h) q.thumb.down(1); else q.thumb.up(1); } step(r); if (q.f.mode === 'perch' && !(q as unknown as { slide: unknown }).slide) assert.ok(q.crests.some((c) => q.f.x >= c.x - c.flat[0] - 30 && q.f.x <= c.x + c.flat[1] + 30 && Math.abs(q.f.y - c.y) < 3) || q.masts.some((m) => Math.abs(m.x - q.f.x) < 3), `he stands at ${q.f.x}, ${q.f.y}`); }
    assert.ok(q.sentBack > 2, `hand ${s}: ${q.sentBack} times thrown back`); assert.deepEqual([r.e.player.hp, r.e.player.lives], [hp, lives]); r.e.stop();
  }
});

test('down on a crown with the thumb still down he stands, and is told why by the house\'s own words (liftAgain.ts; READ-2, 12-26: 5 s on one treetop): up a second after he is down at the latest, gone as he lifts, at every landing anew; never for who lifts in time, never on the last bed', () => {
  const r = run(ID, 1), log: Array<[string | null, number]> = []; Object.assign(r.e.callbacks, { onPieceWords: (w: string | null) => log.push([w, r.e.gameTime]) }); r.e.isRunning = true;
  const q = flight(r), n = q.crests.length - 1, down = (i: number) => { q.crest = i; const c = q.crests[i]; Object.assign(q.f, { mode: 'settle', x: c.x + (i === n ? 26 : 0), y: c.y - 40, vx: 0, vy: 150, rested: true, stale: false }); q.thumb.down(1); let k = 0; for (; k < 60 && q.f.mode !== 'perch'; k++) step(r); assert.equal(q.f.mode, 'perch'); return r.e.gameTime; };
  q.part = 'flies'; Object.assign(q, { sat: 9 }); for (let k = 0; k < 2; k++) q.log.push({ what: 'open', v: 900, t: 0, x: 0, y: 0 }); step(r);
  for (const i of [3, 14, 24]) { const t = down(i), had = log.length; step(r, 90); const up = log.slice(had).find((e) => e[0]); assert.equal(up?.[0], LIFT_LINE, `crown ${i}`); assert.ok(up![1] - t < 0.7, `crown ${i}: ${(up![1] - t).toFixed(2)} s`); assert.equal(q.f.mode, 'perch'); q.thumb.up(1); step(r, 2); assert.equal(log.at(-1)![0], null, 'he has lifted it'); q.thumb.down(1); step(r, 3); assert.notEqual(q.f.mode, 'perch', 'and a new push flies him'); q.thumb.up(1); }
  { const had = log.length; down(5); step(r, 9); q.thumb.up(1); step(r, 60); assert.ok(!log.slice(had).some((e) => e[0]), 'he lifted in time'); }
  { const had = log.length; down(n); step(r, 60); assert.ok(!log.slice(had).some((e) => e[0] === LIFT_LINE), 'the last bed'); } r.e.stop();
});
