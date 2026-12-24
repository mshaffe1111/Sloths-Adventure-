/**
 * THE BUTLER SPEAKS (ENG-W5T; the lead, 12-22; speaker.ts): a level's line said by somebody who stands in the stage. Proved here:
 *   - who is nearest on the screen; a line of his waits for him to come on it, and is given up SPEAKER_WAIT past its place;
 *   - in the REAL engine on 5-48, both settings: each Butler's line said once, as his, with him on the screen; Pokey's own line as before;
 *     with no Butler there (planted): his lines are never said, Pokey's still is;
 *   - as the guide queues it: a story line of the level's own (laid), under the same rules as Dot's and Pokey's; shown on every help setting;
 *     one waiting behind another card is dropped unsaid once no Butler is on the screen, one already up keeps its reading time;
 *   - his card (placeSpeaker, the one DotGuide calls) sits over or under him, never on him or on Pokey, and never past Pokey on
 *     the far side from him, upright and sideways, he on either side (planted, placed as Pokey's own thought is: sideways it stood beside Pokey, RED);
 *   - the maker refuses his line in a level without him, too far from him, or as a lesson.
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { layDirect } from './direct/lay.ts';
import { withFixtureConfig, RealPlay } from './realPlay.ts';
import { setDifficulty } from './difficulty.ts';
import { validateStage } from './levelCheck.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { engineGuideLine } from './dotLines.ts';
import { GuideQueue, readMs, type TickEnv } from './dotGuide.ts';
import { emptyGuideView, type GuideW5 } from './dotGuideView.ts';
import { fallbackSafeArea, lawRects, placeBubble, pokeyRect, softAhead, placeSpeaker, type Rect } from './dotGuidePerch.ts';
import { mayBeSaid, speakerFault, speakerOn, SPEAKER_WAIT } from './speaker.ts';
import { BUTLER_TOY, butlerToyLayout } from './direct/rudeHarness.ts';
import { POUR } from './w5Rude.ts';
import { RINGS_TOY, ringsToyLayout } from './direct/ringsHarness.ts'; // (ENG-W6LIGHTS)
import { VOICE_ROW as R, VOICE_TOY, voiceToyLayout } from './direct/voiceHarness.ts';

const VIEW = { x0: 1000, x1: 1390, y0: 400, y1: 1000 };
const at = (x: number, y = 818): GuideW5 => ({ kind: 'butler', x, y });

test('the one nearest Pokey on the screen speaks; none on it, nobody does; Dot and Pokey never need one', () => {
  const things: GuideW5[] = [{ kind: 'orchid', x: 1130, y: 800 }, at(1050), at(1300), at(1600)];
  assert.equal(speakerOn('Butler', things, 1125, VIEW)?.x, 1050);
  assert.equal(speakerOn('Butler', things, 1250, VIEW)?.x, 1300);
  assert.equal(speakerOn('Butler', [at(1600), at(990), at(1200, 380)], 1125, VIEW), null, 'off the side, or over its top: not on it');
  const line = { x: 1100, story: 'Butler' };
  assert.ok(!mayBeSaid(line, [at(1600)], 1125, VIEW) && mayBeSaid(line, [at(1300)], 1125, VIEW));
  assert.ok(!mayBeSaid(line, [at(1300 + SPEAKER_WAIT)], 1101 + SPEAKER_WAIT, { ...VIEW, x0: 1000 + SPEAKER_WAIT, x1: 1390 + SPEAKER_WAIT }), 'long past its place: given up');
  for (const story of ['Dot', 'Pokey', undefined]) assert.ok(mayBeSaid({ x: 1100, story }, [], 9999, VIEW));
});

function toy(setting: 'easy' | 'normal'): RealPlay {
  setDifficulty(setting);
  DIRECT_LEVELS[VOICE_TOY] = { id: VOICE_TOY, layouts: [{ normal: voiceToyLayout('normal'), easy: voiceToyLayout('easy') }] };
  try {
    return withFixtureConfig(threadFixtureLevel(VOICE_TOY), () => new RealPlay(VOICE_TOY, 1));
  } finally {
    delete DIRECT_LEVELS[VOICE_TOY];
  }
}
/** along the row to its end, hopping each Butler; what was said, by whom, and whether a Butler was on the screen then */
function walk(sim: RealPlay): Array<{ text: string; who?: string; laid?: true; x: number; seen: boolean }> {
  const out: ReturnType<typeof walk> = [];
  const cam = () => (sim.e as unknown as { camera: { x: number; viewportWidth: number } }).camera;
  let n = 0, hold = 0;
  for (let i = 0; i < 30 * 40 && sim.p.x < R.exit - 200; i++) {
    const near = R.butlers.some((b) => b - sim.p.x > 0 && b - sim.p.x < 120);
    if (near && sim.p.grounded && hold <= 0) hold = 14;
    sim.frame({ right: true, press: hold === 14, jump: hold > 0 });
    hold--;
    for (; n < sim.said.length; n++) {
      const l = sim.said[n], c = cam();
      out.push({ text: l.text, who: l.o?.who, laid: l.o?.laid, x: sim.p.x, seen: R.butlers.some((b) => b > c.x && b < c.x + c.viewportWidth) });
    }
  }
  assert.ok(sim.p.x >= R.exit - 200, `walked the row (x ${sim.p.x.toFixed(0)})`);
  return out;
}

for (const setting of ['normal', 'easy'] as const) {
  test(`5-48 (${setting}): each Butler's line once, as his, with him on the screen; Pokey's between; planted: no Butler there, his lines are never said`, () => {
    const said = walk(toy(setting));
    const own = said.filter((l) => [R.first.text, R.pokey.text, R.second.text].includes(l.text as never));
    assert.deepEqual(own.map((l) => [l.text, l.who, l.laid]), [[R.first.text, 'Butler', true], [R.pokey.text, 'Pokey', true], [R.second.text, 'Butler', true]]);
    for (const l of own) if (l.who === 'Butler') assert.ok(l.seen, `'${l.text}' said with him on the screen (x ${l.x.toFixed(0)})`);
    const gone = toy(setting);
    const things = (gone.e as unknown as { w5: { guideThings: GuideW5[] } }).w5.guideThings;
    assert.equal(things.filter((t) => t.kind === 'butler').length, 2);
    things.splice(0, things.length);
    const quiet = walk(gone);
    assert.ok(!quiet.some((l) => l.who === 'Butler'), 'none on the screen: not said');
    assert.ok(quiet.some((l) => l.text === R.pokey.text), "Pokey's line as before");
    setDifficulty('normal');
  });
}

const env = (more: Partial<TickEnv> = {}): TickEnv => ({ danger: false, moveCount: () => 0, ...more });

test("as the guide queues it: the level's own story line, his; waiting with no Butler on the screen it is dropped unsaid; up, it keeps its reading time", () => {
  const his = engineGuideLine(R.first.text, VOICE_TOY, { dot: true, who: 'Butler', laid: true })!;
  const pokeys = engineGuideLine(R.pokey.text, VOICE_TOY, { dot: true, who: 'Pokey', laid: true })!;
  assert.deepEqual({ ...his, key: '', text: '', who: '' }, { ...pokeys, key: '', text: '', who: '' }, 'the same line as any the level lays, by another speaker');
  assert.equal(his.who, 'Butler');
  assert.ok(engineGuideLine(R.first.text, VOICE_TOY, { dot: false, who: 'Butler', laid: true }), 'with Dot away he still speaks');
  const sim = toy('normal');
  for (const help of ['teach', 'reminders', 'quiet'] as const) assert.ok(sim.shows({ text: R.first.text, o: { who: 'Butler', laid: true } }, help), `shown on ${help}`);
  let on = true;
  const e = env({ voiceless: (l) => l.who === 'Butler' && !on });
  // (waiting behind Pokey's own line: said after it while he is on the screen; gone off it meanwhile, never)
  const waits = (stays: boolean): boolean => {
    const q = new GuideQueue();
    on = true;
    q.push(pokeys, 0);
    q.tick(0, e);
    q.onScreen(0);
    q.push(his, 10);
    on = stays;
    for (let t = 34; t < 20000; t += 34) { q.tick(t, e); if (q.cur) q.onScreen(t); if (q.cur?.line.who === 'Butler') return true; }
    return false;
  };
  assert.equal(waits(true), true, 'he stays on the screen: said after the card before it');
  assert.equal(waits(false), false, 'none on the screen: never said');
  // (up already as he goes off it: read)
  const q2 = new GuideQueue();
  on = true;
  q2.push(his, 0);
  q2.tick(34, e);
  assert.equal(q2.cur?.line.who, 'Butler');
  q2.onScreen(34);
  on = false;
  for (let t = 68; t < readMs(his.text) - 68; t += 34) q2.tick(t, e);
  assert.equal(q2.cur?.line.who, 'Butler', 'it keeps its reading time');
});

test("his card is over or under him, never at Pokey's far side, on every phone shape; planted as Pokey's thought is: beside Pokey (RED)", () => {
  // (his card on the page, and how far along it his name tab reaches)
  const W = 206, H = 42, TAG = 74;
  const place = (w: number, h: number, sx: number, dx: number, room: boolean) => {
    const v = emptyGuideView();
    Object.assign(v, { live: true, cssW: w, cssH: h, zoom: 1, px: sx, py: h * 0.56, facing: dx > 0 ? 1 : -1 });
    const by = { x: sx + dx, y: v.py - 82 };
    v.platforms = [{ x: -2000, y: v.py, width: 6000, height: 400, type: 'solid' }];
    const safe = fallbackSafeArea(w, h), hard: Rect[] = [], must: Rect[] = [], law: Rect[] = [], soft: Rect[] = [];
    lawRects(v, law, 34);
    softAhead(v, soft);
    hard.push(pokeyRect(v, 34));
    // (planted: placed as Pokey's own thought is, but from the Butler's face)
    const b = room ? placeSpeaker(v, by, W, H, safe, [pokeyRect(v, 12)], hard, pokeyRect(v, 34), law, soft, [], must)
      : placeBubble(by.x, by.y, W, H, safe, [pokeyRect(v, 12)], ['above', dx > 0 ? 'left' : 'right', 'below'], 26, hard, 26, pokeyRect(v, 34), law, soft, [], must);
    return { b, by, body: pokeyRect(v, 0) };
  };
  let beside = 0;
  for (const [w, h] of [[390, 844], [360, 740], [844, 390], [932, 430]] as const) for (const dx of [130, 170, -130]) {
    const sx = dx > 0 ? w * 0.33 : w * 0.62;
    const { b, by, body } = place(w, h, sx, dx, true);
    const what = `${w}x${h}, he ${dx} px off: card ${b.x.toFixed(0)}..${(b.x + W).toFixed(0)}, ${b.y.toFixed(0)}`;
assert.ok(b.x <= by.x - 10 && b.x + W >= by.x + 10, `${what}: over or under him (${by.x.toFixed(0)})`);
    if (b.y > by.y) assert.ok(by.x - b.x >= TAG, `${what}: its tail clear of its name tab (${by.x.toFixed(0)})`);
    assert.ok(b.y + H <= by.y - 20 || b.y >= by.y + 80, `${what}: not on him`);
    assert.ok(b.x + W <= body.x0 || b.x >= body.x1 || b.y + H <= body.y0 || b.y >= body.y1, `${what}: not on Pokey`);
    const p = place(w, h, sx, dx, false);
    if (!(p.b.x <= by.x && p.b.x + W >= by.x)) beside++;
  }
  assert.ok(beside > 0, 'planted: as a thought it stands beside Pokey somewhere');
});

test("5-51, 5-6's own butlers: the one with the cup and the pouring one speak too; the pouring one's face is where he stands on his bough, as he walks it", () => {
  const L = butlerToyLayout('normal');
  const cup = L.beats.flatMap((b) => (b.butlers2 ?? []).filter((q) => q.kind === 'cup')) as Array<{ x: number; floor: number }>;
  assert.ok(cup.length, 'the toy has one with a cup');
  L.beats[0].says = [{ x: cup[0].x - 190, text: R.first.text, story: 'Butler' }];
  DIRECT_LEVELS[BUTLER_TOY] = { id: BUTLER_TOY, layouts: [{ normal: L, easy: L }] };
  let sim: RealPlay;
  setDifficulty('normal');
  try { sim = withFixtureConfig(threadFixtureLevel(BUTLER_TOY), () => new RealPlay(BUTLER_TOY, 1)); } finally { delete DIRECT_LEVELS[BUTLER_TOY]; }
  const w5 = (sim.e as unknown as { w5: { guideThings: GuideW5[]; rude: { view: { w: { pourers: Array<{ perch: number; side: number }> }; pourers: Array<{ x: number }> } } } }).w5;
  const faces = w5.guideThings.filter((t) => t.kind === 'butler');
  const { w, pourers } = w5.rude.view;
  assert.equal(faces.length, cup.length + pourers.length);
  sim.stand(cup[0].x - 260, cup[0].floor);
  for (let i = 0; i < 60 && !sim.said.some((l) => l.o?.who === 'Butler'); i++) sim.frame({ right: true });
  assert.ok(sim.said.some((l) => l.text === R.first.text && l.o?.who === 'Butler'), 'the one with the cup says his line');
  // (Pokey stands under the bough's far end: the butler walks it, his face with him)
  const last = faces[faces.length - 1], was = last.x, P = w.pourers[w.pourers.length - 1];
  const row = L.beats.flatMap((b) => (b.butlers2 ?? []).filter((q) => q.kind === 'pour')).at(-1) as { x0: number; floor: number };
  sim.stand(row.x0 + 10, row.floor);
  for (let i = 0; i < 90; i++) sim.frame();
  const now = w5.rude.view.pourers.at(-1)!.x;
  assert.ok(Math.abs(last.x - was) > 20, `his face moved with him (${was.toFixed(0)} to ${last.x.toFixed(0)})`);
  assert.ok(Math.abs(last.x - (now + P.side * POUR.spoutOut)) < 1 && Math.abs(last.y - (P.perch - 82)) < 1, 'beside his spout, over his bough');
});

test('the maker: the toy passes the level check; his line without him, too far from him, or as a lesson is refused; a Butler with no floor too', () => {
  for (const s of ['normal', 'easy'] as const) {
    setDifficulty(s);
    const v = validateStage(layDirect(threadFixtureLevel(VOICE_TOY), voiceToyLayout(s), s));
    assert.ok(v.ok, `${s}: ${v.errors.join('; ')}`);
  }
  setDifficulty('normal');
  const bad = (f: (L: ReturnType<typeof voiceToyLayout>) => void) => () => {
    const L = structuredClone(voiceToyLayout('normal'));
    f(L);
    layDirect(threadFixtureLevel(VOICE_TOY), L, 'normal');
  };
  assert.throws(bad((L) => { for (const b of L.beats) delete b.butlers2; }), /the Butler's, and this level has none/);
  assert.throws(bad((L) => { L.beats[1].says![0].x = 3200; }), /never comes onto an upright screen/);
  assert.throws(bad((L) => { L.beats[0].says![0].teach = true; }), /a lesson or a warning is Dot's/);
  assert.throws(bad((L) => { (L.beats[0].butlers2![0] as { floor: number }).floor = 700; }), /the butler with the cup at 1500: where he offers: no floor at 700/);
  assert.equal(speakerFault({ x: 100, story: 'Pokey' }, []), null);
});

// ── Flicker and an Otter (World 6, ENG-W6LIGHTS). Flicker's own lines on the real engine: fireflies.test.ts ──
test("an Otter's line: refused where no otter is laid, and as a lesson; said once, in his name, only while his piece shows him on the screen", () => {
  assert.match(speakerFault({ x: 100, story: 'Otter' }, []) ?? '', /this level has none/);
  assert.equal(speakerFault({ x: 100, story: 'Otter' }, [], { otter: true }), null);
  assert.match(speakerFault({ x: 100, story: 'Otter', teach: true }, [], { otter: true }) ?? '', /a lesson or a warning is Dot's/);
  assert.match(speakerFault({ x: 100, story: 'Flicker' }, []) ?? '', /he is not on this level/);
  assert.equal(speakerFault({ x: 100, story: 'Flicker', warn: true }, [], { flicker: true }), null, 'where Dot is away a warning may be his');
  const text = "This one's off.";
  const lay = (s: 'normal' | 'easy') => { const L = ringsToyLayout(s); L.beats[1].says = [{ x: L.beats[1].x0 + 60, text, story: 'Otter' }]; return L; };
  setDifficulty('normal');
  DIRECT_LEVELS[RINGS_TOY] = { id: RINGS_TOY, layouts: [{ normal: lay('normal'), easy: lay('easy') }] };
  try {
    withFixtureConfig(threadFixtureLevel(RINGS_TOY), () => {
      const x0 = lay('normal').beats[1].x0;
      for (const shown of [false, true]) {
        const r = new RealPlay(RINGS_TOY, 1), face: GuideW5 = { kind: 'otter', x: x0 + 300, y: 700 }, e = r.e as unknown as { pieces: unknown[] };
        // (as his piece will list him, stagePiece.types.ts guideThings; beside another piece that lists one)
        e.pieces.push({ kind: 'planted', layers: [], step() {}, guideThings: [{ kind: 'flicker', x: 0, y: 0 }] }, { kind: 'planted', layers: [], step() {}, guideThings: shown ? [face] : [] });
        r.p.x = x0 + 90; r.p.y = 765;
        // (the camera does not run on this row headless: it is put on him)
        (r.e as unknown as { camera: { x: number } }).camera.x = x0 - 100;
        for (let i = 0; i < 40; i++) r.frame({});
        const his = r.said.filter((l) => l.text === text);
        assert.deepEqual(his.map((l) => l.o?.who), shown ? ['Otter'] : [], shown ? 'he is there: said once, as his' : 'nobody there: not said');
      }
    });
  } finally { delete DIRECT_LEVELS[RINGS_TOY]; }
  assert.equal(engineGuideLine(text, RINGS_TOY, { dot: false, who: 'Otter', laid: true })?.who, 'Otter');
});

test("an otter's card stands by him, whichever way Pokey faces and however near he is, on every phone shape; the same card for the Butler's face goes far (the control)", () => {
  // (his one line's card on the page)
  const W = 118, H = 42;
  const off = (b: { x: number; y: number }, x: number, y: number) => Math.max(b.x - x, x - b.x - W, b.y - 26 - y, y - b.y - H);
  let far = 0;
  for (const [w, h, z] of [[844, 390, 0.72], [932, 430, 0.8], [390, 844, 0.9], [360, 740, 0.85]] as const) for (const at of [0.36, 0.5]) for (const dx of [-30, 0, 30, 80, 130, 200]) for (const facing of [1, -1] as const) for (const kind of ['otter', undefined]) {
    const v = emptyGuideView();
    Object.assign(v, { live: true, cssW: w, cssH: h, zoom: z, px: (w * at) / z, py: (h * 0.55) / z - 60, facing });
    v.platforms = [{ x: -2000, y: v.py + 60, width: 6000, height: 400, type: 'solid' }];
    const by = { x: v.px + dx, y: v.py - 24, ...(kind ? { kind } : {}) }, safe = fallbackSafeArea(w, h), hard: Rect[] = [], must: Rect[] = [], law: Rect[] = [], soft: Rect[] = [];
    lawRects(v, law, 34); softAhead(v, soft); hard.push(pokeyRect(v, 34));
    const b = placeSpeaker(v, by, W, H, safe, [pokeyRect(v, 12)], hard, pokeyRect(v, 34), law, soft, [], must), x = by.x * z, y = by.y * z, d = off(b, x, y), body = pokeyRect(v, 0);
    if (!kind) { if (d > 110) far++; continue; }
    const what = `${w}x${h}, Pokey at ${at}, facing ${facing}, the otter ${dx} px off: ${Math.round(d)} px from him, card ${Math.round(b.x)}, ${Math.round(b.y)}`;
    assert.ok(d <= 110, what);
    assert.ok(b.x + W <= body.x0 || b.x >= body.x1 || b.y + H <= body.y0 || b.y >= body.y1, `${what}: not on Pokey`);
    assert.ok(!safe.keepOut.some((q) => b.x < q.x1 && b.x + W > q.x0 && b.y - 26 < q.y1 && b.y + H > q.y0), `${what}: not under a thumb`);
  }
  assert.ok(far > 0, 'the control: without it a card goes far somewhere');
});

test("the narrator's line (7-5, 'Petal') is said wherever he is, needs nobody on the screen, goes out as the narrator's, and is never a lesson or a warning", () => {
  const text = 'Every statue faces the temple, waiting for someone to finish a sentence.', none = { x0: 0, x1: 400, y0: 0, y1: 800 };
  assert.equal(speakerFault({ x: 500, story: 'Petal' }, []), null, 'no face is asked for');
  assert.equal(mayBeSaid({ x: 500, story: 'Petal' }, [], 520, none), true);
  for (const kind of ['teach', 'warn'] as const) assert.match(speakerFault({ x: 500, story: 'Petal', [kind]: true }, []) ?? '', /narrator/);
  const l = engineGuideLine(text, '7-55', { dot: false, who: 'Petal', laid: true });
  assert.equal(l?.who, 'Petal'); assert.equal(l?.text, text);
});

test("a stone man's line (7-5, 'Sentry') is his: it waits till his face is on the screen near him, is laid only where one stands, and is never a lesson", () => {
  const v = { x0: 0, x1: 400, y0: 0, y1: 800 }, face = { kind: 'sentry' as const, x: 120, y: 400 };
  assert.equal(mayBeSaid({ x: 100, story: 'Sentry' }, [], 110, v), false, 'nobody there: not said');
  assert.equal(mayBeSaid({ x: 100, story: 'Sentry' }, [face], 110, v), true);
  assert.equal(speakerFault({ x: 100, story: 'Sentry' }, [], { sentry: true }), null);
  assert.match(speakerFault({ x: 100, story: 'Sentry' }, []) ?? '', /this level has none/);
  assert.match(speakerFault({ x: 100, story: 'Sentry', teach: true }, [], { sentry: true }) ?? '', /lesson/);
});
