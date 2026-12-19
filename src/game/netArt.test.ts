/**
 * 4-5's PAINTED NET SET (ENG-45A; the lead's reference/art/hf45/cut with its sizes.json, and 4-4's rope-taut and peg reused; netArt.ts):
 * every painting is an inventory row (src/game/art/inventory, catalog rows w4-45#*), its file is in the build, and it is drawn at its
 * world size; a hole's patch and a slit's box sit on the net's cell lines (the lay refuses one off them); Dot tangled loops 1-2-3-2.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import './headlessDom.ts';
import W4 from './art/inventory/w4.json' with { type: 'json' };
import CAST from './art/inventory/cast.json' with { type: 'json' };
import { NET_ART, NET_CELL, SLIT_BOX, TANGLED_FRAME, holePatch, tangledFrame, type NetPiece } from './netArt.ts';
import { layDirect } from './direct/lay.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { NET_SLIT_TOY, netSlitToyLayout } from './direct/netSlitHarness.ts';
import { NET_TOY, netToyLayout } from './direct/netHarness.ts';

const POKEY = 89.1;
type Inv = { cols: string[]; rows: unknown[][] };
const rowsOf = (f: Inv) => f.rows.map((r) => Object.fromEntries(f.cols.map((c, i) => [c, r[i]])) as Record<string, unknown>);
const ALL = [...rowsOf(W4 as Inv), ...rowsOf(CAST as Inv)].filter((r) => String(r.id).startsWith('w4-45#'));

test('every painting is an inventory row, its file in the build, drawn at its world size against Pokey', () => {
  for (const k of Object.keys(NET_ART) as NetPiece[]) {
    const id = `w4-45#${NET_ART[k].file.replace('.webp', '')}`;
    const r = ALL.find((q) => q.id === id);
    assert.ok(r, `${k}: an inventory row ${id}`);
    assert.equal(r.file, `src/assets/w4-45/${NET_ART[k].file}`, `${k}: its file`);
    assert.ok(fs.existsSync(String(r.file)), `${k}: the file is in the build`);
    assert.ok((r.worlds as number[]).includes(4), `${k}: a World 4 piece`);
    if (r.pokey_scale !== null && r.pokey_scale !== undefined) assert.ok(Math.abs(Number(r.pokey_scale) - NET_ART[k].h / POKEY) < 0.01, `${k}: drawn ${NET_ART[k].h} px = ${r.pokey_scale} Pokey`);
  }
  assert.equal(new Set(ALL.map((r) => r.id)).size, Object.keys(NET_ART).length, 'one row each, no more');
  assert.equal(NET_ART.taut.w / NET_CELL, 8, 'the tile is 8 cells');
});

test('a hole is a patch on the cell lines, a slit a 128 x 160 box on them; the lay refuses either off them', () => {
  assert.equal(holePatch({ x0: 0, x1: 160, y0: 0, y1: 160 })?.n, 'hole120');
  assert.equal(holePatch({ x0: 0, x1: 100, y0: 0, y1: 100 }), null);
  const st = layDirect(threadFixtureLevel(NET_SLIT_TOY), netSlitToyLayout('normal'), 'normal') as { nets?: Array<{ cutouts?: Array<{ x0: number; x1: number; y0: number; y1: number }> }> };
  const cut = st.nets![0].cutouts![0];
  assert.deepEqual([cut.x1 - cut.x0, cut.y1 - cut.y0], [SLIT_BOX.w, SLIT_BOX.h], 'the slit is cut out of its net for its patch');
  const offSlit = netSlitToyLayout('normal');
  offSlit.beats[0].slits = offSlit.beats[0].slits!.map((s) => ({ ...s, x: s.x + 5 }));
  assert.throws(() => layDirect(threadFixtureLevel(NET_SLIT_TOY), offSlit, 'normal'), /cell lines/);
  const offHole = netToyLayout('normal');
  offHole.beats[1].nets = offHole.beats[1].nets!.map((n) => ({ ...n, holes: [{ x0: n.x0 + 10, x1: n.x0 + 170, y0: n.top + 64, y1: n.top + 224 }] }));
  assert.throws(() => layDirect(threadFixtureLevel(NET_TOY), offHole, 'normal'), /cell lines/);
});

test('Dot tangled loops 1-2-3-2, a frame every 0.18 s', () => {
  const seq = [0, 1, 2, 3, 4].map((i) => tangledFrame(i * TANGLED_FRAME + 0.01));
  assert.deepEqual(seq, ['tangled1', 'tangled2', 'tangled3', 'tangled2', 'tangled1']);
});
