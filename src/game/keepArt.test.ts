/**
 * 4-8's PAINTED PIECES (ENG-48A art; keepArt.ts; the lead's GO 12-17: into src/assets and the inventory, replacing the stand-ins outright,
 * sized against Pokey, each monkey moment in its pose):
 *   - every piece is in World 4's inventory (catalog rows w4-48#*), its file in the build at its catalog size, sized against Pokey;
 *   - each collared monkey moment shows its painted pose (bristle staring, dazed after its roll, the horn lookout sitting, blowing,
 *     fumbling) drawn as one picture and nothing code-drawn for it: no stand-in collar or horn over a painted pose;
 *   - the collar on a World 4 pose, the horn on its cord and the fumbled horn, and the gate's panel are the painted pictures, never shapes;
 *   - a stage with a collared capuchin or a winch-gate asks for the paintings before its first frame (stageManifest.ts 'w4-48'); one
 *     without never does.
 */
import './headlessDom.ts'; // (first: without a page the level list hands out stages nobody plays)
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { KEEP_ART, KEEP_SCALE, KEEP_URLS, keepPoseSize, setKeepArtForTest, type KeepPiece } from './keepArt.ts';
import { drawHorn, monkeyDrawn, monkeyPose, W4Play } from './w4Play.ts';
import { drawCollar } from './collarArt.ts';
import { CAP, HORN, newCapuchin, type CapMode, type Capuchin } from './capuchin.ts';
import { setW4ArtForTest } from './w4Art.ts';
import { builtStageKeys } from './stageManifest.ts';
import { generateAllLevels } from './worldsData.ts';
import { generateStage, setLayoutVariant } from './stageGenerator.ts';
import { GATE_PIECE } from './pieces/gatePiece.ts';

const inv = (f: string) => JSON.parse(fs.readFileSync(new URL(`./art/inventory/${f}.json`, import.meta.url), 'utf8')) as { cols: string[]; rows: unknown[][]; pokey_units: number };
const rowsOf = (f: string) => { const j = inv(f); return new Map(j.rows.map((r) => [r[0] as string, Object.fromEntries(j.cols.map((c, i) => [c, r[i]])) as Record<string, unknown>])); };
/** a webp's pixel size, from its VP8X / VP8 / VP8L header */
function webpSize(file: string): { w: number; h: number } {
  const b = fs.readFileSync(file);
  const kind = b.toString('ascii', 12, 16);
  if (kind === 'VP8X') return { w: 1 + b.readUIntLE(24, 3), h: 1 + b.readUIntLE(27, 3) };
  if (kind === 'VP8L') { const v = b.readUInt32LE(21); return { w: 1 + (v & 0x3fff), h: 1 + ((v >> 14) & 0x3fff) }; }
  return { w: b.readUInt16LE(26) & 0x3fff, h: b.readUInt16LE(28) & 0x3fff };
}

test('every painted 4-8 piece is in the inventory, its file in the build at its catalog size; the poses drawn a little under Pokey', () => {
  const w4 = rowsOf('w4');
  const pu = inv('w4').pokey_units;
  for (const [k, a] of Object.entries(KEEP_ART) as Array<[KeepPiece, (typeof KEEP_ART)[KeepPiece]]>) {
    const r = w4.get(a.inv);
    assert.ok(r, `${a.inv} is in World 4's inventory`);
    assert.equal(r!.file, `src/assets/w4-48/${a.file}`, `${k}: its file`);
    assert.ok(fs.existsSync(r!.file as string), `${k}: ${r!.file} is in the build`);
    const px = webpSize(r!.file as string);
    assert.deepEqual([px.w, px.h, r!.w, r!.h], [a.w, a.h, a.w, a.h], `${k}: the picture is its catalog size`);
    if (k.startsWith('mk')) {
      const h = keepPoseSize(k as 'mkBristle').h;
      assert.ok(Math.abs((r!.pokey_scale as number) - h / pu) <= 0.01, `${k}: pokey_scale ${r!.pokey_scale} is its drawn ${h} over Pokey's ${pu}`);
      assert.ok(h / pu > 0.75 && h / pu < 1, `${k}: a capuchin a little under Pokey (${(h / pu).toFixed(2)})`);
      assert.equal(r!.scale_ok, true, `${k}: inside its layer's range`);
    }
  }
  assert.equal(KEEP_SCALE * KEEP_ART.mkBristle.w, keepPoseSize('mkBristle').w);
});

/** a recording canvas: the pictures drawn (by file) and every shape filled or stroked */
function rec() {
  const pics: string[] = [];
  let shapes = 0;
  const ctx = new Proxy({} as Record<string, unknown>, {
    get(o, k) {
      if (k === 'drawImage') return (im: { src: string }) => pics.push(im.src);
      if (k === 'fill' || k === 'stroke' || k === 'fillRect' || k === 'fillText') return () => { shapes++; };
      if (k in o) return o[k as string];
      return () => {};
    },
    set(o, k, v) { o[k as string] = v; return true; },
  }) as unknown as CanvasRenderingContext2D;
  return { ctx, pics, shapes: () => shapes };
}
const fakeImg = (src: string) => ({ src, width: 1, height: 1 }) as unknown as HTMLImageElement;
function loadAll() {
  for (const k of Object.keys(KEEP_ART) as KeepPiece[]) setKeepArtForTest(k, fakeImg(KEEP_ART[k].file));
  setW4ArtForTest(fakeImg('w4-props.webp'));
}

test('each collared monkey moment shows its painted pose, one picture, the collar and horn painted on it', () => {
  loadAll();
  try {
    const horn = { look: HORN.look, away: HORN.away, offset: 0, ground: 0, warn: HORN.warn, fumble: 40 };
    const cases: Array<[string, Capuchin, CapMode, number, boolean, string]> = [
      ['a gatekeeper staring', { job: 'lookout', x: 0, y: 0, stair: 40, collar: true }, 'stare', 0.2, false, 'mkBristle'],
      ['a horn lookout staring', { job: 'lookout', x: 0, y: 0, horn, collar: true }, 'stare', 0.2, false, 'mkBristle'],
      ['a guard dazed after its roll', { job: 'guard', x: 0, y: 0, x0: -50, x1: 50, collar: true }, 'blown', CAP.tumble + 0.5, false, 'mkDazed'],
      ['the horn lookout sitting with its horn', { job: 'lookout', x: 0, y: 0, horn, collar: true }, 'sit', 0, false, 'mkHornsit'],
      ['the horn lookout blowing', { job: 'lookout', x: 0, y: 0, horn, collar: true }, 'screech', 0.3, false, 'mkHornblow'],
      ['the horn lookout fumbling', { job: 'lookout', x: 0, y: 0, horn, collar: true }, 'fumble', 0.3, true, 'mkFumble'],
    ];
    for (const [name, m, mode, t, fumbled, pose] of cases) {
      const s = { ...newCapuchin(m), mode, t, fumbled };
      assert.equal(monkeyPose(m, s), pose, `${name}: its pose`);
      const d = monkeyDrawn(m, s, 0);
      assert.equal(d.pose, pose, `${name}: drawn in it`);
      assert.equal(d.w, keepPoseSize(pose as 'mkBristle').w, `${name}: at its painted size`);
      assert.equal(d.rot, 0, `${name}: upright`);
    }
    // (a guard still rolling is World 4's startled pose turning, with the painted collar on it; an uncollared guard never wears a 4-8 pose)
    const g: Capuchin = { job: 'guard', x: 0, y: 0, x0: -50, x1: 50, collar: true };
    assert.equal(monkeyDrawn(g, { ...newCapuchin(g), mode: 'blown', t: CAP.tumble / 2 }, 0).pose, 'capStartled');
    const plain: Capuchin = { job: 'guard', x: 0, y: 0, x0: -50, x1: 50 };
    assert.equal(monkeyPose(plain, { ...newCapuchin(plain), mode: 'blown', t: CAP.tumble + 1 }), 'capStartled');
    // (once fumbled, the horn lookout sits in World 4's pose with no horn)
    const h: Capuchin = { job: 'lookout', x: 0, y: 0, horn, collar: true };
    assert.equal(monkeyPose(h, { ...newCapuchin(h), mode: 'sit', t: 0, fumbled: true }), 'capPoint');
  } finally {
    setKeepArtForTest(null, null);
    setW4ArtForTest(null);
  }
});

test('the collar, the horn and the gate are the painted pictures, never shapes; nothing before they load', () => {
  loadAll();
  try {
    let r = rec();
    drawCollar(r.ctx, 'capPoint', 100, 200, 70, 69, false);
    assert.deepEqual([r.pics, r.shapes()], [['collar.webp'], 0], 'the collar on a World 4 pose: its picture alone');
    r = rec();
    drawHorn(r.ctx, 100, 100, 24, 0.4, -1);
    assert.deepEqual([r.pics, r.shapes()], [['horn.webp'], 0], 'the horn: its picture alone');
    const piece = GATE_PIECE.start({ winchGates: [{ x: 500, floor: 600, platform: 7, clock: { period: 10, offset: 0, warn: 1, jerk: 3 } }] } as never, {} as never)!;
    const host = { t: 0, player: { x: 500, y: 600 }, platforms: [{ id: 7, x: 475, y: 400, width: 50, height: 200 }] } as never;
    piece.step(1 / 30, host);
    r = rec();
    piece.draw!(r.ctx, 'back', host);
    assert.ok(r.pics.includes('gate.webp'), `the gate's panel is its picture (${r.pics.join(', ')})`);
  } finally {
    setKeepArtForTest(null, null);
    setW4ArtForTest(null);
  }
  const g = globalThis as { Image?: unknown };
  const had = 'Image' in g;
  if (!had) g.Image = class { src = ''; decode() { return new Promise(() => {}); } addEventListener() {} };
  try {
    const r = rec();
    drawCollar(r.ctx, 'capPoint', 100, 200, 70, 69, false);
    drawHorn(r.ctx, 100, 100, 24, 0.4, 1);
    assert.deepEqual([r.pics, r.shapes()], [[], 0], 'before the pictures load: nothing (no stand-in shapes)');
  } finally {
    if (!had) delete g.Image;
  }
});

test('a stage with a collared capuchin or a winch-gate asks for the paintings before its first frame; one without never does', async () => {
  const { start } = await import('./stagePreload.ts');
  const g = globalThis as { location?: unknown };
  const had = 'location' in g;
  g.location ??= { search: '' };
  try {
    setLayoutVariant(1);
    const st = generateStage(generateAllLevels().find((l) => l.id === '4-2')!, 'normal') as ReturnType<typeof generateStage> & { proto?: { w4?: object } };
    const withMonkeys = (monkeys: object[]) => ({ ...st, proto: { ...(st.proto ?? {}), w4: { ...(st.proto?.w4 ?? {}), monkeys } } }) as never;
    assert.ok(!builtStageKeys(st).includes('w4-48'), 'a stage with no collared capuchin and no gate does not load them');
    assert.ok(!builtStageKeys(withMonkeys([{ job: 'thief' }])).includes('w4-48'), 'nor one with a plain capuchin');
    assert.ok(builtStageKeys(withMonkeys([{ job: 'lookout', collar: true }])).includes('w4-48'), 'a collared capuchin asks for them');
    assert.ok(builtStageKeys({ ...st, winchGates: [{}] } as never).includes('w4-48'), 'a winch-gate asks for them');
    assert.equal(start(['w4-48']).filter((u) => KEEP_URLS.includes(u)).length, Object.keys(KEEP_ART).length, 'and the key starts every one of them');
  } finally {
    setLayoutVariant(null);
    if (!had) delete g.location;
  }
});

void W4Play;
