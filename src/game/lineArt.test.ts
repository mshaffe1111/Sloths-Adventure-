/**
 * 4-4's PAINTINGS IN THE GAME (ENG-44A, the lead's Hugging Face cut reference/art/hf44/cut, 3e4dc3321; lineArt.ts, pieces/linePiece.ts,
 * pieces/hungPiece.ts, ropeArt.ts):
 *   - every piece is a row of the art inventory (World 4's level art in inventory/w4.json, the sky and bolts in cast.json), its file in
 *     src/assets/w4-44, drawn at the cut's world size against Pokey (89.1): the post 2.2 Pokeys, the pulley 0.7, the knot 0.5, the deck
 *     0.26 (RED on the base: none of it was in);
 *   - on the toys NO STAND-IN is drawn once the pictures are in: a soldiers' line lays its own painted rope and posts (never World 2's,
 *     never the plain stroke), a broken end its frayed end, a hanging line its pulley, rope and knot (the engine draws no liana for it),
 *     the hung deck its painting and hangers (the engine draws no platform look for it), the storm its sky and, on a flash, a bolt.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import './headlessDom.ts';
import W4 from './art/inventory/w4.json' with { type: 'json' };
import CAST from './art/inventory/cast.json' with { type: 'json' };
import { LINE_ART, STORM, setLineArtForTest, type LinePiece } from './lineArt.ts';
import { drawRopes } from './ropeArt.ts';
import { LINE_PIECE } from './pieces/linePiece.ts';
import { HUNG_PIECE } from './pieces/hungPiece.ts';
import { layDirect } from './direct/lay.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { BROKEN_TOY, brokenToyLayout, HUNG_ROW, HUNG_TOY, hungToyLayout, LINES_TOY, linesToyLayout } from './direct/linesHarness.ts';
import type { PieceHost } from './stagePiece.types.ts';

const POKEY = 89.1;
type Inv = { cols: string[]; rows: unknown[][] };
const rowsOf = (f: Inv) => f.rows.map((r) => Object.fromEntries(f.cols.map((c, i) => [c, r[i]])) as Record<string, unknown>);
const ALL = [...rowsOf(W4 as Inv), ...rowsOf(CAST as Inv)].filter((r) => String(r.id).startsWith('w4-44#'));
const FILE: Record<LinePiece, string> = { taut: 'rope-taut', post: 'post', peg: 'peg', pulley: 'pulley', hang: 'rope-hang', knot: 'rope-knot', frayed: 'rope-frayed', deck: 'deck', sky: 'storm-sky', bolt1: 'bolt-1', bolt2: 'bolt-2', bolt3: 'bolt-3' };

test('every painting is an inventory row, its file in the build, sized against Pokey as it is drawn', () => {
  for (const k of Object.keys(LINE_ART) as LinePiece[]) {
    const r = ALL.find((q) => q.id === `w4-44#${FILE[k]}`);
    assert.ok(r, `${k}: an inventory row`);
    assert.equal(r.file, `src/assets/w4-44/${LINE_ART[k].file}`, `${k}: its file`);
    assert.ok(fs.existsSync(String(r.file)), `${k}: the file is in the build`);
    assert.ok((r.worlds as number[]).includes(4), `${k}: a World 4 piece`);
    if (r.pokey_scale !== null) assert.ok(Math.abs(Number(r.pokey_scale) - LINE_ART[k].h / POKEY) < 0.01, `${k}: drawn ${LINE_ART[k].h} px = ${r.pokey_scale} Pokey`);
    if (r.scale_ok !== null) assert.equal(r.scale_ok, true, `${k}: inside its layer's range`);
  }
  assert.equal(ALL.length, Object.keys(LINE_ART).length);
});

/** a canvas that records what is drawn with which picture */
function recorder() {
  const calls: Array<{ fn: string; im?: unknown }> = [];
  let m = { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 };
  const ctx = new Proxy({ canvas: { width: 3400, height: 1100 } } as Record<string, unknown>, {
    get(t, k) {
      if (k in t) return t[k as string];
      if (k === 'getTransform') return () => ({ ...m });
      if (k === 'setTransform') return (x: typeof m | number, ...r: number[]) => { m = typeof x === 'number' ? { a: x, b: r[0], c: r[1], d: r[2], e: r[3], f: r[4] } : { ...x }; };
      return (...args: unknown[]) => { calls.push({ fn: String(k), im: k === 'drawImage' ? args[0] : undefined }); };
    },
    set(t, k, v) { t[k as string] = v; return true; },
  }) as unknown as CanvasRenderingContext2D;
  return { ctx, calls };
}
/** a stand-in picture for each painting, its file's own size (the cut is drawn at half its file size) */
const PICS = Object.fromEntries((Object.keys(LINE_ART) as LinePiece[]).map((k) => [k, { name: k, width: LINE_ART[k].w * 2, height: LINE_ART[k].h * 2, naturalWidth: LINE_ART[k].w * 2, naturalHeight: LINE_ART[k].h * 2 }])) as unknown as Record<LinePiece, { name: string }>;
const used = (calls: Array<{ fn: string; im?: unknown }>) => new Set(calls.filter((c) => c.fn === 'drawImage').map((c) => (c.im as { name?: string })?.name ?? 'OTHER'));

test('a soldiers\' line lays its own painted rope and posts, a broken end its frayed end: no stand-in', () => {
  setLineArtForTest(PICS as never);
  try {
    for (const [id, lay] of [[LINES_TOY, linesToyLayout], [BROKEN_TOY, brokenToyLayout]] as const) {
      const st = layDirect(threadFixtureLevel(id), lay('normal'), 'normal');
      const { ctx, calls } = recorder();
      drawRopes(ctx, st.ropes!, 0, {});
      const u = used(calls);
      assert.ok(u.has('taut') && u.has('post'), `${id}: the painted rope and posts (${[...u]})`);
      assert.ok(!u.has('OTHER'), `${id}: no World 2 rope or post`);
      assert.ok(!calls.some((c) => c.fn === 'stroke'), `${id}: no plain stand-in stroke`);
      if (id === BROKEN_TOY) assert.ok(u.has('frayed'), 'the broken end is frayed');
    }
  } finally { setLineArtForTest(null); }
});

test('the hanging line, the hung deck and the storm draw their paintings; the engine draws no liana or platform look for them', () => {
  setLineArtForTest(PICS as never);
  try {
    const st = layDirect(threadFixtureLevel(LINES_TOY), linesToyLayout('normal'), 'normal');
    const host = { t: STORM.every * 3 + 0.05, platforms: st.platforms } as unknown as PieceHost;
    const piece = LINE_PIECE.start(st, host)!;
    assert.deepEqual([...piece.layers], ['under', 'world']);
    let r = recorder();
    piece.draw!(r.ctx, 'world', host);
    assert.deepEqual([...used(r.calls)].sort(), ['hang', 'knot', 'pulley'], 'the hanging line: pulley, rope, knot');
    r = recorder();
    piece.draw!(r.ctx, 'under', host);
    const sky = used(r.calls);
    assert.ok(sky.has('sky') && [...sky].some((n) => n.startsWith('bolt')), `the storm sky and a flashing bolt (${[...sky]})`);
    const hs = layDirect(threadFixtureLevel(HUNG_TOY), hungToyLayout('normal'), 'normal');
    const deck = hs.platforms.find((p) => p.x === HUNG_ROW.deck.x0 && p.y === HUNG_ROW.deck.y)!;
    assert.equal(deck.art, 'deck', 'the engine leaves the deck\'s look to its piece');
    r = recorder();
    HUNG_PIECE.start(hs, { platforms: hs.platforms } as unknown as PieceHost)!.draw!(r.ctx, 'world', { platforms: hs.platforms } as unknown as PieceHost);
    assert.deepEqual([...used(r.calls)].sort(), ['deck', 'hang', 'pulley'], 'the deck and its hangers');
    assert.ok(!r.calls.some((c) => c.fn === 'fillRect'), 'no plain deck');
  } finally { setLineArtForTest(null); }
});

test('in the real engine a hanging line is in neither of the engine\'s liana lists (its piece draws it)', async () => {
  const { RealPlay, withFixtureConfig } = await import('./realPlay.ts');
  const { DIRECT_LEVELS } = await import('./direct/registry.ts');
  DIRECT_LEVELS[LINES_TOY] = { id: LINES_TOY, layouts: [{ normal: linesToyLayout('normal'), easy: linesToyLayout('easy') }] };
  try {
    withFixtureConfig(threadFixtureLevel(LINES_TOY), () => {
      const e = new RealPlay(LINES_TOY, 1).e as unknown as { vines: Array<{ line?: true }>; drawnVines: unknown[]; swingVines?: unknown[] };
      const line = e.vines.filter((v) => v.line);
      assert.equal(line.length, 1);
      assert.ok(!e.drawnVines.includes(line[0]) && !(e.swingVines ?? []).includes(line[0]));
    });
  } finally { delete DIRECT_LEVELS[LINES_TOY]; }
});

test('on every toy a post\'s painted mist foot sinks into the mist band: the band\'s top is no lower than the post foot + 4 px over it', async () => {
  const { TOYS_44 } = await import('../../tools/inspect/toys44.ts');
  const { LINE_FIT } = await import('./lineArt.ts');
  for (const [id, lay] of TOYS_44) for (const s of ['normal', 'easy'] as const) {
    const st = layDirect(threadFixtureLevel(id), lay(s), s) as ReturnType<typeof layDirect> & { gorge?: { mists: Array<{ x0: number; x1: number; top: number }> } };
    const posts = (st.ropes ?? []).filter((r) => r.look === 'line').flatMap((r) => [...(r.broken === 'left' ? [] : [{ x: r.x0, y: r.y }]), ...(r.broken === 'right' ? [] : [{ x: r.x1, y: r.y }])]);
    const decks = st.hung ?? [];
    for (const m of st.gorge?.mists ?? []) {
      // (a rest stays clear: under a hung deck the band starts 40 px under its top; then, and only then, the posts stand in clear air)
      const over = decks.filter((h) => h.x1 > m.x0 && h.x0 < m.x1);
      for (const h of over) assert.ok(m.top >= h.y + 40, `${id} ${s}: the band's top ${m.top} veils the hung deck at y ${h.y}`);
      if (over.length) continue;
      for (const p of posts.filter((q) => q.x >= m.x0 && q.x <= m.x1)) {
        const foot = p.y - LINE_FIT.cleat + LINE_ART.post.h;
        assert.ok(m.top <= foot + 4, `${id} ${s}: the band's top ${m.top} is under the post at x ${p.x} (its foot ${foot})`);
      }
    }
  }
});
