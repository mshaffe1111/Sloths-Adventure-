/**
 * 3-4's PAINTED PIECES (ENG-34P; humArtData.ts, humArt.ts, threadArt.ts, dripArt.ts, w3CapsArt.ts drawLitCap, ledgeGlow.ts,
 * backdrop.ts): each state of each piece is drawn as named, from its baked picture, and no code shape stands in for a painted one.
 * The pictures are stand-ins that carry their name and state (humArt.ts paintHumForTest); a recording canvas follows every transform,
 * so where each slice of the strand lands is checked against the bent line (thread.ts threadDx).
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { paintHumForTest, HUM_BAKE, type HumPic } from './humArt.ts';
import { DRIP_ART, HUM_PIC, STALACTITE_ART, THREAD_ART, THREAD_GRADE, capDarkPx, gradePx, threadTileH, threadTileW } from './humArtData.ts';
import { drawThread, PALE, THREAD_DRAW, type ThreadShow } from './threadArt.ts';
import { threadDx, threadHang, threadKnots, threadWorms, type Thread } from './thread.ts';
import { dripLook, dripSplash, drawDrip } from './dripArt.ts';
import { drawPod } from './vineFieldArt.ts';
import { POD, podAt, type PodColumn } from './podfall.ts';
import { litCapLook } from './w3CapsArt.ts';
import { LEDGE_GLOW, ledgeGlow } from './ledgeGlow.ts';
import { tempoBeat, type TempoSpec } from './tempo.ts';
import { backdropBox, backdropFaults, GROTTO_PLACE } from './backdrop.ts';
import { layDirect } from './direct/lay.ts';
import { GROTTO_TOY, grottoToyLayout, threadFixtureLevel, GROTTO_FIXTURE_ID, HUM_TEMPO } from './threadFixtureStage.ts';
import { BAR_TEMPO } from './direct/barHarness.ts';

type M = [number, number, number, number, number, number];
const mul = (m: M, n: M): M => [m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1], m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3], m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5]];
const ap = (m: M, x: number, y: number) => ({ x: m[0] * x + m[2] * y + m[4], y: m[1] * x + m[3] * y + m[5] });

interface Drawn { tag: string; alpha: number; sy: number; sh: number; tl: { x: number; y: number }; bl: { x: number; y: number }; tr: { x: number; y: number }; h: number }
/** a canvas that records every picture drawn (its tag, alpha, source rows and where its corners landed) and counts code shapes */
function recorder() {
  const R = { pics: [] as Drawn[], fills: 0, strokes: 0, filters: 0, gradients: 0 };
  let m: M = [1, 0, 0, 1, 0, 0];
  let alpha = 1;
  const stack: Array<{ m: M; a: number }> = [];
  const ctx = {
    get globalAlpha() { return alpha; }, set globalAlpha(v: number) { alpha = v; },
    set filter(v: string) { if (v && v !== 'none') R.filters++; },
    set shadowBlur(v: number) { if (v > 0) R.filters++; },
    globalCompositeOperation: 'source-over', fillStyle: '', strokeStyle: '', lineWidth: 1, lineCap: 'butt', lineJoin: 'miter',
    save() { stack.push({ m, a: alpha }); }, restore() { const s = stack.pop(); if (s) { m = s.m; alpha = s.a; } },
    transform(a: number, b: number, c: number, d: number, e: number, f: number) { m = mul(m, [a, b, c, d, e, f]); },
    translate(x: number, y: number) { m = mul(m, [1, 0, 0, 1, x, y]); }, scale(x: number, y: number) { m = mul(m, [x, 0, 0, y, 0, 0]); },
    beginPath() {}, moveTo() {}, lineTo() {}, arc() {}, ellipse() {}, rect() {}, clip() {}, closePath() {},
    fill() { R.fills++; }, stroke() { R.strokes++; }, fillRect() { R.fills++; },
    createRadialGradient() { R.gradients++; return { addColorStop() {} }; }, createLinearGradient() { R.gradients++; return { addColorStop() {} }; },
    drawImage(img: HumPic, ...a: number[]) {
      const [sx, sy, sw, sh, dx, dy, dw, dh] = a.length === 8 ? a : a.length === 4 ? [0, 0, img.width, img.height, ...a] : [0, 0, img.width, img.height, a[0], a[1], img.width, img.height];
      void sx; void sw;
      R.pics.push({ tag: img.tag ?? '?', alpha, sy, sh, tl: ap(m, dx, dy), tr: ap(m, dx + dw, dy), bl: ap(m, dx, dy + dh), h: dh });
    },
  };
  // (any other canvas call a drawer makes is a quiet no-op: World 1's pod draws with curves and rotations)
  const any = new Proxy(ctx, { get: (t, k) => (k in t ? (t as Record<string | symbol, unknown>)[k] : () => {}), set: (t, k, v) => { (t as Record<string | symbol, unknown>)[k] = v; return true; } });
  return { ctx: any as unknown as CanvasRenderingContext2D, R };
}

/** stand-in pictures: the baked sizes (HUM_BAKE x drawn), each carrying its key */
function standIns() {
  paintHumForTest((key) => {
    const [name] = key.split(':');
    const P = HUM_PIC[name as keyof typeof HUM_PIC];
    if (!P) return null;
    if (name === 'thread' || name === 'knot') return { width: P.w * THREAD_ART.scale * HUM_BAKE, height: P.h * THREAD_ART.scale * HUM_BAKE, tag: key } as unknown as HumPic;
    if (name === 'grotto') return { width: P.w, height: P.h, tag: key } as unknown as HumPic;
    const tall = name === 'hang' ? DRIP_ART.hang : name === 'fall' ? DRIP_ART.fall : (DRIP_ART.splash * P.h) / P.w;
    return { width: (tall * P.w * HUM_BAKE) / P.h, height: tall * HUM_BAKE, tag: key } as unknown as HumPic;
  });
}

const TH: Thread = { id: 3, x: 1000, top: 500, bottom: 760, look: 'dark', knots: 2 };
function show(th: Thread, o: Partial<ThreadShow> = {}): ThreadShow {
  return { a: 0, worms: threadWorms(th), knots: threadKnots(th), to: 'lit', fx: 0, fy: 0, reach: 0, flash: 0, t: 1, bead: 0, ring: 0, at: th.bottom, ...o };
}
const strand = (R: { pics: Drawn[] }) => R.pics.filter((p) => p.tag.startsWith('thread:'));
const tags = (ps: Drawn[]) => [...new Set(ps.map((p) => p.tag))].sort();

test('the thread is its PAINTED strip: each look picks its baked tile (asleep, lit, gold), pale is the lit tile at PALE, a flash is laid over; no code shape', () => {
  standIns();
  try {
    const cases: Array<[string, Partial<Thread>, Partial<ThreadShow>, string[]]> = [
      ['asleep', { look: 'dark' }, {}, ['thread:dark']],
      ['lit', { look: 'lit' }, {}, ['thread:lit']],
      ['gold', { look: 'gold' }, {}, ['thread:gold']],
      ['a hum thread woken (as: lit)', { look: 'dark' }, { as: 'lit' }, ['thread:lit']],
      ['a hum thread gold (as: gold)', { look: 'dark' }, { as: 'gold' }, ['thread:gold']],
      ['pale (the replay\'s soft note)', { look: 'lit' }, { pale: true }, ['thread:lit']],
      ['a rumble\'s flash', { look: 'lit' }, { flash: 0.6 }, ['thread:flash', 'thread:lit']],
    ];
    for (const [name, th0, s0, want] of cases) {
      const th = { ...TH, ...th0 } as Thread;
      const { ctx, R } = recorder();
      drawThread(ctx, th, show(th, s0));
      assert.deepEqual(tags(strand(R)), want, name);
      assert.equal(R.fills + R.strokes + R.filters + R.gradients, 0, `${name}: a code shape or a filter in the thread`);
      // (the knots: the painted knot bead in the same state, one a knot)
      const kn = R.pics.filter((p) => p.tag.startsWith('knot:'));
      assert.equal(kn.filter((p) => !p.tag.endsWith('flash')).length, 2, `${name}: a knot picture a knot`);
      assert.equal(kn[0].tag, `knot:${want.filter((t) => t !== 'thread:flash')[0].slice(7)}`, `${name}: the knot's state`);
      if (s0.pale) assert.ok(strand(R).every((p) => Math.abs(p.alpha - PALE * (p.alpha / PALE)) < 1e-9 && p.alpha <= PALE + 1e-9), `${name}: drawn at PALE`);
      if (s0.flash) assert.ok(strand(R).filter((p) => p.tag === 'thread:flash').every((p) => p.alpha <= 0.6 + 1e-9), 'the flash is laid at its own fading share');
    }
  } finally { paintHumForTest(null); }
});

test('the strand runs whole from its tie to its tail, tile rows from its tie, its top fading in out of the dark and its tail out (no cut line, no gap)', () => {
  standIns();
  try {
    const th = { ...TH, look: 'lit' } as Thread;
    const { ctx, R } = recorder();
    drawThread(ctx, th, show(th));
    const ps = strand(R).sort((a, b) => a.tl.y - b.tl.y);
    const y0 = th.top - threadHang(th);
    assert.ok(Math.abs(ps[0].tl.y - y0) < 1e-6, 'it starts at its tie');
    for (let i = 1; i < ps.length; i++) assert.ok(ps[i].tl.y <= ps[i - 1].bl.y + 1e-6 && ps[i].tl.y >= ps[i - 1].bl.y - 0.5, `slice ${i} meets the one above it`);
    assert.ok(Math.abs(ps[ps.length - 1].bl.y - th.bottom) <= 0.5, 'it ends at its tail');
    // (the source row is the drawn height from its tie, a tile a threadTileH)
    for (const p of ps) {
      const want = (((p.tl.y - y0) % threadTileH) + threadTileH) % threadTileH * (HUM_PIC.thread.h * THREAD_ART.scale * HUM_BAKE / threadTileH);
      assert.ok(Math.abs(p.sy - want) < 1e-6, 'tile rows from its tie');
    }
    // (26 px wide, its strand on its line)
    for (const p of ps) {
      assert.ok(Math.abs(p.tr.x - p.tl.x - threadTileW) < 1e-6, 'a tile 26 px wide');
      assert.ok(Math.abs(p.tl.x + THREAD_ART.strandX * THREAD_ART.scale - th.x) < 1e-6, 'the strand on its line');
    }
    assert.ok(ps[0].alpha < 0.3 && ps.some((p) => p.tl.y >= y0 + THREAD_DRAW.FADE && p.alpha === 1), 'the top fades in, then full');
    assert.ok(ps[ps.length - 1].alpha < 1, 'the tail fades out');
  } finally { paintHumForTest(null); }
});

test('the swing and his weight still bend it: every slice is laid from the bent line at its top to the bent line at its foot (thread.ts threadDx), straight above his hands', () => {
  standIns();
  try {
    const th = { ...TH, look: 'lit', climb: true } as Thread;
    for (const [a, heldY] of [[0.22, undefined], [-0.3, undefined], [0.25, 640]] as Array<[number, number | undefined]>) {
      const { ctx, R } = recorder();
      drawThread(ctx, th, show(th, { a, heldY }));
      const left = THREAD_ART.strandX * THREAD_ART.scale;
      let bent = 0;
      for (const p of strand(R)) {
        const ya = p.tl.y, yb = p.bl.y - 0.4 * (p.bl.y - p.tl.y) / p.h;
        assert.ok(Math.abs(p.tl.x + left - (th.x + threadDx(th, ya, a, heldY))) < 0.05, `a ${a}: the slice's top on the bent line at y ${ya.toFixed(1)}`);
        assert.ok(Math.abs(p.bl.x + left - (th.x + threadDx(th, p.bl.y, a, heldY))) < 0.6, `a ${a}: the slice's foot on the bent line`);
        if (Math.abs(p.bl.x - p.tl.x) > 0.01) bent++;
        if (heldY !== undefined && p.bl.y <= heldY) assert.ok(Math.abs(p.bl.x - p.tl.x) < 1e-6, 'straight from the roof to his hands');
        void yb;
      }
      assert.ok(bent > 3, `a ${a}: it bends`);
      assert.ok(strand(R).length <= 24, `a ${a}: at most 24 slices (${strand(R).length})`);
    }
  } finally { paintHumForTest(null); }
});

test('a fuse lights it as today: the stretch within the front\'s reach of its start is its woken tile, the rest asleep, and none overlaps', () => {
  standIns();
  try {
    const th = { ...TH, look: 'dark', to: 'gold' } as Thread;
    const fx = 1060, fy = 560, reach = 120;
    const { ctx, R } = recorder();
    drawThread(ctx, th, show(th, { to: 'gold', fx, fy, reach }));
    const h = Math.sqrt(reach * reach - 60 * 60);
    const lit = strand(R).filter((p) => p.tag === 'thread:gold'), dark = strand(R).filter((p) => p.tag === 'thread:dark');
    assert.ok(lit.length && dark.length);
    assert.ok(Math.abs(Math.min(...lit.map((p) => p.tl.y)) - Math.max(th.top - threadHang(th), fy - h)) < 1e-6, 'lit from the front\'s top');
    assert.ok(Math.abs(Math.max(...lit.map((p) => p.bl.y)) - 0.4 - (fy + h)) < 0.5, 'to the front\'s foot');
    for (const d of dark) assert.ok(d.bl.y <= fy - h + 0.5 || d.tl.y >= fy + h - 1e-6, 'asleep only outside the lit stretch');
    // (the knots: asleep until the front has passed the lowest)
    assert.ok(R.pics.filter((p) => p.tag.startsWith('knot:')).every((p) => p.tag === 'knot:dark'));
  } finally { paintHumForTest(null); }
});

test('the baked grades: asleep is THREAD_GRADE.dark of its light and half its colour, gold leans to (255,210,110), a flash toward white, a dim cap darker; lit as painted', () => {
  const lit: [number, number, number] = [100, 230, 210];
  assert.deepEqual(gradePx('lit', ...lit), lit);
  const d = gradePx('dark', ...lit), lum = 0.299 * 100 + 0.587 * 230 + 0.114 * 210;
  assert.ok(Math.abs(d[1] - (lum + 0.5 * (230 - lum)) * THREAD_GRADE.dark.bright) < 1e-9);
  assert.ok(d[1] < lit[1] * 0.6 && d[0] > lit[0] * THREAD_GRADE.dark.bright * 0.99, 'darker and greyer');
  const g = gradePx('gold', ...lit);
  assert.ok(g[0] > g[1] && g[1] > g[2], `gold reads gold (${g.map(Math.round)})`);
  const f = gradePx('flash', ...lit);
  assert.ok(f.every((c, i) => c > lit[i] - 1e-9) && f[0] > 180);
  const c = capDarkPx(120, 240, 230);
  assert.ok(c[1] < 240 * 0.4);
});

test('a DRIP is its painted drop by its beat time: swelling through its tell, falling, splashing ~0.3 s where it lands; its splash picked and mirrored by its index, never per frame', () => {
  const drip: PodColumn = { id: 1, x: 800, top: 400, land: 760, clock: 'd', cost: 'knock' };
  const on = (phase: 'off' | 'warn' | 'on', u: number, into = 0) => podAt(drip, { phase, u, into, cycle: 1 });
  assert.equal(dripLook(drip, on('off', 0.5))!.scale, DRIP_ART.swell0, 'idle: at the swell\'s start');
  assert.equal(dripLook(drip, on('warn', 0))!.scale, DRIP_ART.swell0);
  assert.ok(Math.abs(dripLook(drip, on('warn', 0.5))!.scale - 0.8) < 1e-9);
  assert.equal(dripLook(drip, on('warn', 1))!.scale, 1, 'full at the tell\'s end');
  assert.equal(dripLook(drip, on('on', 0, 0.2))!.pic, 'fall');
  const fallT = (drip.land - drip.top) / POD.speed;
  assert.match(dripLook(drip, on('on', 0, fallT + 0.05))!.pic, /^splash[AB]$/);
  assert.ok(dripLook(drip, on('on', 0, fallT + 0.25))!.alpha < 1, 'fading at its end');
  assert.equal(dripLook(drip, on('on', 0, fallT + DRIP_ART.splashFor + 0.01)), null, 'gone after ~0.3 s');
  // (by index: the same every time; both pictures and both ways over the first drips)
  const picks = Array.from({ length: 12 }, (_, i) => dripSplash(i + 1));
  assert.deepEqual(picks, Array.from({ length: 12 }, (_, i) => dripSplash(i + 1)));
  assert.ok(new Set(picks.map((p) => p.pic)).size === 2 && new Set(picks.map((p) => p.flip)).size === 2);
  standIns();
  try {
    const { ctx, R } = recorder();
    drawDrip(ctx, drip, on('warn', 1), 0);
    // (it hangs from the painted stalactite, w3-props#stalactite: its tip right over the drop's top, the lead's ruling 12-09)
    assert.equal(R.pics[0].tag, 'stalactite');
    const tipY = drip.top - DRIP_ART.hang;
    assert.ok(Math.abs(R.pics[0].bl.y - tipY) < 1e-6 && Math.abs(R.pics[0].tl.x + (R.pics[0].tr.x - R.pics[0].tl.x) * STALACTITE_ART.tipX - drip.x) < 1e-6, 'the tip over the drop');
    assert.equal(R.pics[1].tag, 'hang');
    assert.ok(Math.abs(R.pics[1].tl.y - tipY) < 1e-6 && Math.abs(R.pics[1].bl.y - drip.top) < 1e-6, 'full: from the tip to the column\'s top, 44 px');
    const e = recorder();
    drawDrip(e.ctx, drip, on('warn', 0), 0);
    assert.ok(Math.abs(e.R.pics[1].tl.y - tipY) < 1e-6 && Math.abs(e.R.pics[1].h - DRIP_ART.hang * DRIP_ART.swell0) < 1e-6, 'small: its top still at the tip (it swells down)');
    const f = recorder();
    drawDrip(f.ctx, drip, on('on', 0, 0.3), 0);
    f.R.pics.shift();
    assert.ok(Math.abs(f.R.pics[0].bl.y - (drip.top + 0.3 * POD.speed)) < 1e-6 && Math.abs(f.R.pics[0].h - DRIP_ART.fall) < 1e-6, 'its tip at the falling drop\'s bottom');
    const s = recorder();
    drawDrip(s.ctx, drip, on('on', 0, fallT + 0.02), 0);
    s.R.pics.shift();
    assert.ok(Math.abs(s.R.pics[0].bl.y - drip.land) < 1e-6 && Math.abs(Math.abs(s.R.pics[0].tr.x - s.R.pics[0].tl.x) - DRIP_ART.splash) < 1e-6, 'its foot where it lands, 56 px wide');
    // (drawPod: a pod with no vine is the drip; a pod with a vine is World 1's pod, untouched: none of the drip's pictures)
    const pd = recorder();
    drawPod(pd.ctx, drip, on('warn', 0.5), 0);
    assert.deepEqual(tags(pd.R.pics), ['hang', 'stalactite']);
    assert.equal(pd.R.fills + pd.R.strokes, 0, 'no code shape');
    const w1 = recorder();
    drawPod(w1.ctx, { ...drip, vine: 4 }, on('warn', 0.5), 0, { topY: 300, bottomY: 760 });
    assert.ok(!w1.R.pics.some((p) => ['stalactite', 'hang', 'fall', 'splashA', 'splashB'].includes(p.tag)), 'World 1\'s pod draws no drip');
  } finally { paintHumForTest(null); }
});

test('a LIT CAP is lit while its clock is quiet, dims through its warning (the dim is the warning) and is sunk while its clock is on', () => {
  assert.deepEqual(litCapLook({ solid: true, tell: 0 }), { state: 'lit', dark: 0 });
  assert.deepEqual(litCapLook({ solid: true, tell: 0.5 }), { state: 'lit', dark: 0.5 });
  assert.deepEqual(litCapLook({ solid: true, tell: 1 }), { state: 'dark', dark: 1 });
  assert.deepEqual(litCapLook({ solid: false, tell: 1 }), { state: 'sunk', dark: 1 });
});

test('the LISTENING LEDGE breathes on the stage beat by index (THE ONE CLOCK): brightest on ONE for 16 bars, Normal and Easy\'s stretch; steady once its score has shown', () => {
  for (const tempo of [HUM_TEMPO, BAR_TEMPO] as TempoSpec[]) for (const easy of [false, true]) {
    const B = tempoBeat(tempo, easy);
    for (let bar = 0; bar < 16; bar++) {
      const at = (k: number) => ledgeGlow((bar * tempo.beats + k) * B + 1e-6, B, tempo.beats, false);
      const one = at(0);
      for (let k = 1; k < tempo.beats; k++) assert.ok(one > at(k) + 0.1, `bar ${bar} beat ${k}: ONE brightest (${easy ? 'Easy' : 'Normal'})`);
      // (each beat dies away through itself)
      assert.ok(ledgeGlow((bar * tempo.beats + 0.9) * B, B, tempo.beats, false) < one - 0.3);
    }
    assert.equal(ledgeGlow(7.3, B, tempo.beats, true), LEDGE_GLOW.steady);
  }
});

test('the GROTTO backdrop row: 1.8 x its painting, its pool row on the floor line, its checks; the toy lays it', () => {
  const b = backdropBox({ kind: 'grotto', x: 1300, floor: 3200 });
  assert.ok(Math.abs(b.w - 928 * 1.8) < 1e-6 && Math.abs(b.h - 1664 * 1.8) < 1e-6, '1670 x 3000');
  assert.ok(Math.abs(b.y + b.h * GROTTO_PLACE.poolRow - 3200) < 1e-6, 'its pool on the floor line');
  const floor = [{ x: 0, y: 3200, width: 2600 }];
  const world = { width: 2600, height: 3400 };
  assert.deepEqual(backdropFaults([{ kind: 'grotto', x: 1300, floor: 3200 }], floor, world), []);
  assert.match(backdropFaults([{ kind: 'grotto', x: 500, floor: 3200 }], floor, world).join(), /runs past the world/);
  assert.match(backdropFaults([{ kind: 'grotto', x: 1300, floor: 2000 }], [{ x: 0, y: 2000, width: 2600 }], world).join(), /over the world's top/);
  assert.match(backdropFaults([{ kind: 'grotto', x: 1300, floor: 3100 }], floor, world).join(), /no floor laid/);
  assert.match(backdropFaults([{ kind: 'grotto', x: 1300, floor: 3200 }, { kind: 'grotto', x: 1400, floor: 3200 }], floor, world).join(), /overlaps/);
  assert.match(backdropFaults([{ kind: 'cave' as 'grotto', x: 1300, floor: 3200 }], floor, world).join(), /no painting of that kind/);
  const st = layDirect(threadFixtureLevel(GROTTO_FIXTURE_ID), grottoToyLayout('normal'), 'normal');
  assert.deepEqual(st.backdrops, [{ kind: 'grotto', x: GROTTO_TOY.backdrop, floor: GROTTO_TOY.floor }]);
  // (the ledge's end over the open middle: he falls down the dark, clear of the walls)
  const open = backdropBox(st.backdrops![0]).open;
  assert.ok(GROTTO_TOY.ledge.x1 > open[0] && GROTTO_TOY.ledge.x1 < open[1]);
  assert.throws(() => layDirect(threadFixtureLevel(GROTTO_FIXTURE_ID), { ...grottoToyLayout('normal'), width: 2000 }, 'normal'), /runs past the world/);
});
