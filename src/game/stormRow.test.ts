/**
 * THE STORM ON LINES (ENG-44A P3; 4-4 "Both Hands": "the chimes swing before each gust; let go with the wind behind and he goes further,
 * into it and he falls short. Holding still on a line through a gust is safe"; the storm toy direct/linesHarness.ts, 4-72), both settings:
 *   - a chime over the white stands on a soldiers' line's end post, at the line's height, and listens to the lane (gustFaults takes a
 *     line's post as a chime's footing: RED on the base, where a chime on no floor is refused);
 *   - in the REAL engine, today's rule held as a guard (engine.ts: windPush is added only in the plain ground/air branch): hanging on a
 *     line through a whole gust his x never moves; on the hanging line his swing through a gust is the calm swing, frame for frame;
 *   - a let-go from the hanging line in a gust flies further with the wind behind him than in the calm, and shorter into it.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { RealPlay, withFixtureConfig } from './realPlay.ts';
import { setDifficulty } from './difficulty.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { CHIME_POST, GUST, gustFaults, layDirect, type DirectLayout } from './direct/lay.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { HANG_DROP } from './rope.ts';
import { inZone, zoneState, type Zone } from './zones.ts';
import { ZONE_LINE, zoneLine } from './dotTips.ts';
import { lessonDotLine, lessonSaidBy, type LessonId } from './lessons.ts';
import { engineGuideLine } from './dotLines.ts';
import { FADE_K, GuideQueue, readMs } from './dotGuide.ts';
import { DotSay } from './dotSay.ts';
import { forgetSent } from './tipMemory.ts';
import { LINES_ROW as T, STORM_ROW as S, STORM_TOY, linesToyLayout, stormToyLayout } from './direct/linesHarness.ts';
import { setW4ArtForTest } from './w4Art.ts';
import { GUST_ROW as G, GUST_TOY, gustToyLayout } from './direct/gustHarness.ts';
import { W4_FRAMES } from './w4PropsData.ts';
import { CHIME_ARM, W4Play, type W4Extras } from './w4Play.ts';
import { LINE_FIT } from './lineArt.ts';

type Setting = 'normal' | 'easy';
const SETTINGS: Setting[] = ['normal', 'easy'];

function play<R>(layout: (s: Setting) => DirectLayout, s: Setting, fn: (r: RealPlay) => R): R {
  setDifficulty(s);
  DIRECT_LEVELS[STORM_TOY] = { id: STORM_TOY, layouts: [{ normal: layout('normal'), easy: layout('easy') }] };
  try {
    return withFixtureConfig(threadFixtureLevel(STORM_TOY), () => fn(new RealPlay(STORM_TOY, 1)));
  } finally {
    delete DIRECT_LEVELS[STORM_TOY];
    setDifficulty('normal');
  }
}
const lane = (r: RealPlay) => (r.e.currentStage.zones ?? []).find((z: Zone) => z.kind === 'wind') as Zone | undefined;
/** full strength now, with at least `left` s of the gust still to blow */
const fullFor = (z: Zone, t: number, left: number) => zoneState(z, t).phase === 'active' && zoneState(z, t).strength > 0.99 && zoneState(z, t + left).phase === 'active';

test('a chime over the white stands on line A\'s end post, at the line\'s height, and listens to the lane', () => {
  const st = layDirect(threadFixtureLevel(STORM_TOY), stormToyLayout('normal'), 'normal') as ReturnType<typeof layDirect> & { proto: { w4?: { chimes?: Array<{ x: number; y: number; zone: number }> } } };
  const z = (st.zones ?? []).find((q) => q.kind === 'wind')!;
  assert.deepEqual(st.proto.w4?.chimes, [{ x: S.chime, y: T.a.y, zone: st.zones!.indexOf(z), post: 1 }]);
  const zz = { x0: S.lane.x0, x1: S.lane.x1, baseY: T.mistTop, dir: 1 as const, period: GUST.period, warn: GUST.warn, active: GUST.active, force: GUST.force };
  assert.deepEqual(gustFaults(zz, [S.chime], st.platforms, [{ x: S.chime }]), []);
  assert.match(gustFaults(zz, [S.chime], st.platforms).join(), /on no floor .* and on no line's post/);
  assert.match(gustFaults(zz, [S.chime], st.platforms, [{ x: S.chime + CHIME_POST + 1 }]).join(), /on no line's post/);
});

// (the lead, 12-15 3:46 PM: "a chime on a post hangs from that post's top with no frame of its own (no post on a post)". RED on the
//  base: the whole painting, its upright and brace, was drawn standing on the post)
for (const dir of [1, -1] as const) {
  test(`a chime on a post (the wind ${dir > 0 ? 'right' : 'left'}) hangs from that post's top, out on the side away from the line, with no upright of its own`, () => {
    const st = layDirect(threadFixtureLevel(STORM_TOY), stormToyLayout('normal', dir), 'normal') as ReturnType<typeof layDirect> & { proto: { w4: W4Extras } };
    const c = st.proto.w4.chimes![0];
    const postX = dir > 0 ? S.chime : T.b.x0, side = dir > 0 ? 1 : -1;
    assert.equal(c.x, postX, 'at the post');
    assert.equal(c.post, side, 'its arm out away from the line');
    const sheet = { width: 4096, height: 4096, naturalWidth: 4096, naturalHeight: 4096, complete: true } as unknown as HTMLImageElement;
    setW4ArtForTest(sheet);
    try {
      const w4 = new W4Play(st.proto.w4, st.platforms, st.vines ?? []);
      const zones = st.zones ?? [];
      const z = zones[c.zone];
      // (still between gusts, and swinging in a gust's warning)
      for (const t of [0.1, ...Array.from({ length: 80 }, (_, i) => i * 0.1)]) {
        const calls: Array<{ fn: string; args: unknown[]; m: DOMMatrix2DInit }> = [];
        let m = { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 };
        const stack: Array<typeof m> = [];
        const ctx = new Proxy({ canvas: { width: 3400, height: 1100 } } as Record<string, unknown>, {
          get(o, k) {
            if (k in o) return o[k as string];
            if (k === 'save') return () => stack.push({ ...m });
            if (k === 'restore') return () => { m = stack.pop() ?? m; };
            if (k === 'translate') return (x: number, y: number) => { m = { ...m, e: m.e + m.a * x + m.c * y, f: m.f + m.b * x + m.d * y }; };
            if (k === 'scale') return (x: number, y: number) => { m = { ...m, a: m.a * x, b: m.b * x, c: m.c * y, d: m.d * y }; };
            if (k === 'rotate') return () => {};
            if (k === 'getTransform') return () => ({ ...m });
            return (...args: unknown[]) => { calls.push({ fn: String(k), args, m: { ...m } }); };
          },
          set(o, k, v) { o[k as string] = v; return true; },
        }) as unknown as CanvasRenderingContext2D;
        w4.drawBack(ctx, t, { x0: postX - 800, x1: postX + 800 }, zones, st.platforms);
        const chimeDraws = calls.filter((q) => q.fn === 'drawImage' && q.args[0] === sheet).filter((q) => {
          const sx = q.args[1] as number;
          return (['chimesStill', 'chimesSwing'] as const).some((n) => sx >= W4_FRAMES[n].x && sx < W4_FRAMES[n].x + W4_FRAMES[n].w);
        });
        assert.equal(chimeDraws.length, 1, `t ${t}: the chime is drawn once`);
        const [, sx, sy, , , dx, dy, dw] = chimeDraws[0].args as number[];
        const n = (['chimesStill', 'chimesSwing'] as const).find((k) => sx >= W4_FRAMES[k].x && sx < W4_FRAMES[k].x + W4_FRAMES[k].w)!;
        assert.ok(sx - W4_FRAMES[n].x >= CHIME_ARM.cutX, `t ${t}: no upright (its painting cut from ${sx - W4_FRAMES[n].x} px, the upright ends at ${CHIME_ARM.cutX})`);
        assert.equal(sy, W4_FRAMES[n].y, `t ${t}: its bar kept`);
        // (where it lands on the world: its cut end under the post, out on the side away from the line, its bar just under the post's top)
        const m0 = chimeDraws[0].m;
        const x0 = m0.e! + m0.a! * dx, x1 = m0.e! + m0.a! * (dx + dw);
        assert.ok(Math.abs(x0 - postX) < 0.5, `t ${t}: the bar's cut end under the post (${x0} vs ${postX})`);
        assert.equal(Math.sign(x1 - x0), side, `t ${t}: out on the side away from the line`);
        const top = m0.f! + m0.d! * dy;
        assert.ok(top >= c.y - LINE_FIT.cleat - 10 && top <= c.y - LINE_FIT.cleat + 4, `t ${t}: hung from the post's top (${top}; the post's top ${c.y - LINE_FIT.cleat})`);
        if (z && zoneState(z, t).phase === 'idle') assert.equal(n, 'chimesStill', `t ${t}: still between gusts`);
      }
    } finally { setW4ArtForTest(null); }
  });
}

// (the lead's words, 12-15 3:46 PM: "When the chimes ring, a gust is coming. Hold tight!" where the chime is taught over the soldiers'
//  lines; 4:12 PM: only there, "Hold tight!" being advice for a line. RED on the base: the storm toy said "Gusts blow on a beat. Watch the
//  leaves.")
test('Dot\'s line for a gust lane: its chimes\' line where the lane has chimes over the soldiers\' lines, the leaves\' line elsewhere', () => {
  assert.equal(zoneLine({ kind: 'wind' }, [], () => false, true)?.text, 'When the chimes ring, a gust is coming. Hold tight!');
  assert.equal(zoneLine({ kind: 'wind' }, [], () => false, false)?.text, 'Gusts blow on a beat. Watch the leaves.');
  assert.equal(zoneLine({ kind: 'wind' }, [], () => false)?.text, 'Gusts blow on a beat. Watch the leaves.');
  for (const s of SETTINGS) {
    const said = play(stormToyLayout, s, (r) => {
      const out: string[] = [];
      const e = r.e as unknown as { guide: (t: string, sec: number) => void };
      const guide = e.guide.bind(e);
      e.guide = (t: string, sec: number) => { out.push(t); guide(t, sec); };
      r.stand(T.ledge - 30, T.floor);
      for (let i = 0; i < 90; i++) r.frame({});
      return out;
    });
    assert.ok(said.includes('When the chimes ring, a gust is coming. Hold tight!'), `${s}: the storm toy's lane says the chimes' line (${JSON.stringify(said)})`);
    assert.ok(!said.includes('Gusts blow on a beat. Watch the leaves.'), `${s}: not the leaves' line`);
  }
});

// (the lead, 4:12 PM: a chimed lane with no soldiers' lines, 4-2's tailwind he glides with, keeps "Gusts blow on a beat. Watch the
//  leaves." byte for byte; the shipped stages 4-2, 4-4, 4-5, 4-8, 4-9 have such lanes, logs/chimed-stages.txt)
test('a gust lane with chimes but no soldiers\' lines (4-2\'s first gust, its toy) keeps the leaves\' line, byte for byte', () => {
  for (const s of SETTINGS) {
    setDifficulty(s);
    DIRECT_LEVELS[GUST_TOY] = { id: GUST_TOY, layouts: [{ normal: gustToyLayout('normal'), easy: gustToyLayout('easy') }] };
    try {
      const said = withFixtureConfig(threadFixtureLevel(GUST_TOY), () => {
        const r = new RealPlay(GUST_TOY, 1);
        assert.ok((r.e.currentStage.proto?.w4?.chimes ?? []).length > 0, `${s}: the lane has chimes`);
        assert.ok(!r.ropes.some((q) => q.look === 'line'), `${s}: and no soldiers' lines`);
        const out: string[] = [];
        const e = r.e as unknown as { guide: (t: string, sec: number) => void };
        const guide = e.guide.bind(e);
        e.guide = (t: string, sec: number) => { out.push(t); guide(t, sec); };
        r.stand(G.lane0 - 100, G.floor);
        for (let i = 0; i < 90; i++) r.frame({});
        return out;
      });
      assert.ok(said.includes('Gusts blow on a beat. Watch the leaves.'), `${s}: the leaves' line (${JSON.stringify(said)})`);
      assert.ok(!said.includes('When the chimes ring, a gust is coming. Hold tight!'), `${s}: never the chimes' line`);
    } finally {
      delete DIRECT_LEVELS[GUST_TOY];
      setDifficulty('normal');
    }
  }
});

for (const s of SETTINGS) {
  test(`${s}: hanging on a line through a whole gust, his x never moves`, () => {
    play((q) => stormToyLayout(q), s, (r) => {
      const z = lane(r)!;
      const B = r.ropes.find((q) => q.x0 === T.b.x0)!;
      const x = (S.lane.x0 + S.lane.x1) / 2;
      r.hang(B, x, B.y + HANG_DROP);
      let blown = 0;
      for (let i = 0; i < Math.round(30 * z.period * 1.5); i++) {
        r.frame({});
        assert.ok(r.p.hanging, `still hanging at t ${r.t.toFixed(2)}`);
        assert.equal(Math.round(r.p.x), x, `his x at t ${r.t.toFixed(2)}`);
        if (fullFor(z, r.t, 0) && inZone(z, r.p.x, r.p.y - 30)) blown++;
      }
      assert.ok(blown > 30, `a gust blew over him at full strength (${blown} frames)`);
    });
  });

  test(`${s}: on the hanging line a gust leaves his swing as it is; a let-go in it goes further with the wind behind, shorter into it`, () => {
    /** onto the swing from line A's end (a hop the lines test flies), then `frames` frames on it, a tap at frame `press` (if any), then
     *  20 frames in the air; his x and y each frame */
    const run = (layout: (q: Setting) => DirectLayout, frames: number, press = -1) => play(layout, s, (r) => {
      const A = r.ropes.find((q) => q.x0 === T.a.x0)!;
      r.hang(A, A.x1, A.y + HANG_DROP);
      for (let i = 0; i < 51; i++) r.frame({});
      r.frame({ right: true, press: true, jump: true });
      for (let i = 0; i < 30 && !r.p.isVineSwinging; i++) r.frame({ right: true, jump: i < 8 });
      assert.ok(r.p.isVineSwinging, 'on the hanging line');
      const trace: Array<{ x: number; y: number; t: number; sw: boolean; a: number; w: number }> = [];
      for (let i = 0; i < frames + (press >= 0 ? 20 : 0); i++) {
        r.frame(i === press ? { right: true, press: true } : { right: true });
        trace.push({ x: r.p.x, y: r.p.y, t: r.t, sw: !!r.p.isVineSwinging, a: r.p.swingAngle ?? 0, w: r.p.swingAngularVelocity ?? 0 });
      }
      return { trace, z: lane(r) };
    });
    // the swing through a gust is the calm swing, frame for frame
    const N = Math.round(30 * GUST.period * 3);
    const calm = run(linesToyLayout, N), windy = run((q) => stormToyLayout(q), N);
    const z = windy.z!;
    let full = 0;
    windy.trace.forEach((f, i) => {
      assert.ok(f.sw, `still swinging at frame ${i}`);
      assert.ok(Math.abs(f.x - calm.trace[i].x) < 0.01 && Math.abs(f.y - calm.trace[i].y) < 0.01, `frame ${i}: the windy swing is the calm one`);
      if (fullFor(z, f.t, 0) && inZone(z, f.x, f.y - 30)) full++;
    });
    assert.ok(full > 30, `a gust blew over the swing (${full} frames)`);
    // a let-go on the forward swing, with half a second of full gust still to blow
    const k = windy.trace.findIndex((f, i) => i > 20 && f.w > 0.15 && f.a > 0.05 && fullFor(z, f.t, 0.5));
    assert.ok(k >= 0, 'a forward swing in a full gust');
    const go = (layout: (q: Setting) => DirectLayout) => run(layout, k + 1, k).trace;
    const still = go(linesToyLayout), behind = go((q) => stormToyLayout(q, 1)), into = go((q) => stormToyLayout(q, -1));
    const end = still.length - 1, gain = behind[end].x - still[end].x, loss = still[end].x - into[end].x;
    console.log(`${s}: let-go at frame ${k}: calm x ${still[end].x.toFixed(0)}, wind behind +${gain.toFixed(0)} px, into it -${loss.toFixed(0)} px (20 frames)`);
    assert.ok(gain > 40, `the wind behind carries him further (+${gain.toFixed(0)} px in 20 frames)`);
    assert.ok(loss > 40, `into the wind he falls short (-${loss.toFixed(0)} px in 20 frames)`);
  });
}

// (the lead, 12-15 9:31 PM: ONE chime card on 4-4's storm, "When the chimes ring, a gust is coming. Hold tight!". The zone's line teaches the
//  chimes (FIRST_OF 'chimes'), so the kit's chime tip, which names the same thing (ENG-CHIME), is not said after it. RED before: on both
//  settings "Chimes! Wind's coming." at x 1245 and then the zone's line at x 1900, about 5 s apart. Through the page's guide path (engineGuideLine,
//  DotSay, GuideQueue as on the phone), cards tapped once read, a fresh save; he walks from the ledge over the lane)
for (const [help, s] of [['reminders', 'normal'], ['teach', 'easy']] as const) {
  test(`the storm says ONE chime card, the soldiers' chimed line (${help === 'reminders' ? 'Tips' : 'Help'}, ${s})`, () => {
    const said = play(stormToyLayout, s, (r) => {
      try { localStorage.clear(); } catch { /* none */ }
      forgetSent();
      const q = new GuideQueue(true);
      q.fadeK = FADE_K; q.readDone = true; q.seesScreen = true;
      const dot = new DotSay(q, help, new Set(), new Set());
      let clock = 0;
      const cb = (r.e as unknown as { callbacks: { onGuide?: (t: string, sec: number, passed?: boolean, o?: object) => void } }).callbacks;
      cb.onGuide = (text, sec, passed, o = {}) => {
        if (passed || !text) return;
        const l = engineGuideLine(text, STORM_TOY, { dot: true, ms: sec * 1000, ...o });
        if (l) dot.say(l, clock);
      };
      const out: Array<{ text: string; x: number }> = [];
      let x = T.ledge - 30;
      for (let i = 0; i < 30 * 40; i++) {
        if (x < S.chime + 600) x += 5;
        r.stand(x, T.floor);
        r.frame({});
        clock += 1000 / 30;
        q.tick(clock, { danger: false, moveCount: () => 0 });
        dot.keep(clock);
        if (q.cur && clock - q.cur.startedAt >= readMs(q.cur.line.text)) q.tap(clock);
        for (const ev of q.drain()) if (ev.type === 'start') out.push({ text: ev.show.line.text, x: Math.round(x) });
      }
      return out;
    });
    const chimes = said.filter((c) => /chime/i.test(c.text));
    assert.equal(chimes.length, 1, `${s}: ${chimes.length} chime cards: ${JSON.stringify(said)}`);
    assert.equal(chimes[0].text, 'When the chimes ring, a gust is coming. Hold tight!', `${s}: the soldiers' line is the one (${JSON.stringify(said)})`);
  });
}

// (DIRECT-44's lines trace on the REAL PAGE, 12-17, t-direct-44 6e9e0baaa: the one storm card missing on 3 of 4 plays. A stage that lays its
//  own chime teach row (4-4: the soldiers' words, teach, thing 'chimes', 450 px before the first chime) says THAT line, once, before the
//  chime, and the kit's chime tip never where the row is due; with the engine's own lessons on (and off), a fresh save each run, Dot's cards
//  tapped once read, through the page's path (engine lines and lessons into DotSay and the phone's GuideQueue). RED on e6741fafb: the zone's
//  fallback in the row's words went first (zoneLineWaits asked without `chimed`), or the kit's tip at the first ring)
const ROW_AT = S.chime - 300;
const withChimeRow = (s: Setting): DirectLayout => {
  const l = stormToyLayout(s);
  const b = l.beats.find((q) => q.x0 <= ROW_AT && q.x1 > ROW_AT)!;
  b.says = [...(b.says ?? []), { x: ROW_AT, text: ZONE_LINE.windChimes, teach: true, thing: 'chimes' }];
  return l;
};
for (const [help, s] of [['reminders', 'normal'], ['teach', 'easy']] as const) for (const lessons of [true, false]) {
  test(`a stage's own chime row on the storm: ONE chime card, that row, before the chime (${help === 'reminders' ? 'Tips' : 'Help'}, ${s}, lessons ${lessons ? 'on' : 'off'})`, () => {
    const said = play(withChimeRow, s, (r) => {
      try { localStorage.clear(); } catch { /* none */ }
      forgetSent();
      const e = r.e as unknown as Record<string, unknown> & { callbacks: { onGuide?: (t: string, sec: number, passed?: boolean, o?: object) => void; onLesson?: (id: LessonId, x?: number) => void } };
      if (lessons) for (const m of ['lessonTick', 'updateCamera']) delete e[m];
      (r as unknown as { safe: boolean }).safe = false;
      const q = new GuideQueue(true);
      q.fadeK = FADE_K; q.readDone = true; q.seesScreen = true;
      const dot = new DotSay(q, help, new Set(), new Set());
      let clock = 0;
      e.callbacks.onGuide = (text, sec, passed, o = {}) => {
        if (passed || !text) return;
        const l = engineGuideLine(text, STORM_TOY, { dot: true, ms: sec * 1000, ...o });
        if (l) dot.say(l, clock);
      };
      e.callbacks.onLesson = (id, tx) => {
        const l0 = lessonDotLine(id, 'screen', false);
        const l = l0 && tx !== undefined && l0.pastX === undefined ? { ...l0, pastX: tx } : l0;
        if (l) dot.say(lessonSaidBy(l, true), clock);
      };
      const out: Array<{ text: string; x: number; teach: boolean }> = [];
      let x = T.ledge - 30;
      for (let i = 0; i < 30 * 40; i++) {
        if (x < S.chime + 600) x += 4;
        r.stand(x, T.floor);
        r.frame({});
        clock += 1000 / 30;
        q.tick(clock, { danger: false, moveCount: () => 0 });
        q.onScreen(clock);
        dot.keep(clock);
        if (q.cur && clock - q.cur.startedAt >= readMs(q.cur.line.text)) q.tap(clock);
        for (const ev of q.drain()) if (ev.type === 'start') out.push({ text: ev.show.line.text, x: Math.round(x), teach: !!ev.show.line.stageTeach });
      }
      return out;
    });
    const chimes = said.filter((c) => /chime/i.test(c.text));
    assert.equal(chimes.length, 1, `${chimes.length} chime cards: ${JSON.stringify(said)}`);
    assert.equal(chimes[0].text, ZONE_LINE.windChimes, `the soldiers' line (${JSON.stringify(said)})`);
    assert.ok(chimes[0].teach, `it is the stage's own row, not the zone's fallback in its words (${JSON.stringify(said)})`);
    assert.ok(chimes[0].x < S.chime, `before the chime at x ${S.chime} (${JSON.stringify(said)})`);
  });
}
