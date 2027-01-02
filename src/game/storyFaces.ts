/**
 * storyFaces — every face in a story picture stays whole on the screen (the lead, 2026-12-22: sideways a close-up on Pokey cut his head off
 * at the top, and Dot was half off the right edge). ROOT: the picture was framed for its feet (storyFrame.ts liftForFeet raises it till they
 * clear the words) and for its speaker (storyDirect.ts), and nothing looked at the heads: raised for the feet, the head went out of the top;
 * closed on one, the other went out of the side.
 *
 * Here a picture knows where its faces are (faceBoxes) and what of the screen is free (FreeScreen: over the words box, clear of the two
 * buttons at the top), and the director's view is moved as little as will hold them (holdFaces): first up or down and sideways, his feet
 * going behind the words if they must (a close-up is chest-up), and only then out. A picture whose faces are all in is left exactly as it was.
 * Pure (no canvas): the scene player draws through it and storyFaces.test.ts asks it of every shot of every scene.
 */
import { PLATES } from './plateData.ts';
import type { SceneActor, StoryScene } from './story.ts';
import { actorDx, followScroll, footing, groundOf } from './storyActors.ts';
import { CELS, CEL_CAST, CEL_HD, CEL_K } from './storyCels.ts';
import { cameraAt, poseAt } from './storyShots.ts';
import { GIANT, giantK } from './storyGiant.ts';
import { STATUE, statueK } from './storyStatue.ts';
import { QUEEN_BODY, SQUIRREL_FACE } from './storySmallWho.ts';
import { tenBox } from './storyTen.ts';
import { generalCard } from './storyCast.ts';
import { HD_DOT, HD_DOT_FRAMES } from './storyHdData_dot.ts';
import { BEATEN_DROP, capStoryZoom, liftForFeet } from './storyFrame.ts';
import { CARD, type Heads } from './cardHead.ts';
import { VENOM_HEADS } from './venomSmall.ts';
import { CROCUS_HEADS } from './crocusSmall.ts';
import { CAT_HEADS } from './catSmall.ts';
import { EAGLE_HEADS } from './whosHigherSmall.ts';
import { QUEEN_HEADS } from './queenSmall.ts';
import { REAVER_HEADS } from './reaverSmall.ts';
import { GOLEM_HEADS } from './golemSmall.ts';
import { MONARCH_HEADS } from './monarchSmall.ts';
import { DRAKE_HEADS } from './drakeSmall.ts';

export interface Box { x0: number; x1: number; y0: number; y1: number }
export interface Face extends Box {
  /** the story speakers this face is */
  who: readonly string[];
  /** which of the scene's actors (past the last: those painted into its plate) */
  actor: number;
}
/** what of the picture a face may be in (scene units from the view's top left): over the words box, and under each button it stands under */
export interface FreeScreen { bottom: number; buttons: readonly Box[] }

/** a standing sloth's height in the picture at scale 1 (90 world units x 3), and how far his feet sink in the moss (storyArt.ts SINK) */
const SLOTH_H = 270;
const SINK = 5;
const GUARDIAN: readonly string[] = ['', 'Venom Fang', 'Crocus Rex', 'Shadow Prowler', 'Sky Sovereign', 'Tarantula Queen', 'Marsh Reaver', 'Stone Idol Golem', 'Night-Wing Monarch', 'Magma Drake', 'General Iron-Claw'];
type B4 = readonly [x0: number, x1: number, y0: number, y1: number];
/** each painted guardian's head on its story card, from its feet, facing right, at scale 1: calm, angry, beaten. Each painting says where it is (cardHead.ts); the General's are measured on his cards (the story cels) */
const GUARDIAN_HEAD: Readonly<Record<number, Heads>> = { 1: VENOM_HEADS, 2: CROCUS_HEADS, 3: CAT_HEADS, 4: EAGLE_HEADS, 5: QUEEN_HEADS, 6: REAVER_HEADS, 7: GOLEM_HEADS, 8: MONARCH_HEADS, 9: DRAKE_HEADS, 10: [[-16, 148, -294, -138], [-8, 138, -274, -138], [78, 242, -142, 8]] };
/** a sloth's head in standing heights from its feet, facing right, over every frame its mood plays (measured on the frames); '' any other mood */
const SLOTH_HEAD: Readonly<Record<string, B4>> = {
  '': [-0.28, 0.35, -1.06, -0.5],
  sad: [-0.28, 0.35, -1.04, -0.38],
  duck: [-0.25, 0.32, -0.78, -0.36],
  sleep: [-0.5, 0.5, -0.64, 0],
  ko: [-0.5, 0.5, -0.64, 0],
};
/** a guardian's own frames (SceneActor.seq) that show it down */
const FALLEN = /^(dead|defeat|deadheap|deadcollapse|petrified|fallen)/;
/** Thornbark's head: he sits, bound or free, and it is where it was (thornbarkArt.ts boundThornbark, thornbarkSprite.ts freedThornbark). And as far back as his back goes: upright the picture cut him in half */
const THORN_HEAD = [-96, 116, -304, -218] as const;

const boxed = (x: number, y: number, k: number, face: 1 | -1, b: B4): Box => ({ x0: x + (face === 1 ? b[0] : -b[1]) * k, x1: x + (face === 1 ? b[1] : -b[0]) * k, y0: y + b[2] * k, y1: y + b[3] * k });

/** what of a figure is held: his head; `true`: a guardian from his crown to his feet; 'reach': besides the head what stands as high beside it, the General's club, and the head of a dark shape in the shadows too */
export type Hold = boolean | 'reach';
/** the General on his card: his head and what stands as high beside it (the raised club, the club on his shoulder, the broken wall he lies in), measured on his three paintings (px: left, right, top, bottom; the lead's row of 1-1) ... */
const GENERAL_UP: Readonly<Record<string, B4>> = { 'gn.card_idle': [184, 538, 29, 226], 'gn.card_roar': [307, 608, 14, 153], 'gn.card_fallen': [114, 876, 46, 158] };
/** ... and that from his feet, looking right, as the card draws it (storyArt.ts `boss`, storyCels.ts drawCel) */
function onCard(key: string): B4 {
  const c = CELS[key], q = GENERAL_UP[key], k = (3 * CARD.size * CARD.big * 0.72) / CEL_HD, d = 3 * CARD.size * CARD.drop, foot = c.h - c.m;
  return [(q[0] - c.w / 2) * k, (q[1] - c.w / 2) * k, (q[2] - foot) * k + d, (q[3] - foot) * k + d];
}
const both = (p: B4, q: B4): B4 => [Math.min(p[0], q[0]), Math.max(p[1], q[1]), Math.min(p[2], q[2]), Math.max(p[3], q[3])];
/** where actor `a`'s face is at `t` in a w x h scene (scene units), or null when it has none to keep (a flower, a dark shape) */
function faceOf(a: SceneActor, t: number, w: number, h: number, ground: number, scroll: number, whole: Hold = false): (Box & { who: readonly string[] }) | null {
  if (a.silhouette && whole !== 'reach') return null;
  const pose = a.seq && a.seq.length ? poseAt(a.seq, t) : null;
  const foot = footing(a, ground);
  const x = (a.x + actorDx(a, t, w)) * w - scroll;
  const y = (foot.y + (pose?.dy ?? 0)) * h + (foot.hover ? 0 : SINK);
  const s = (a.scale ?? 1) * (pose?.sc ?? 1);
  const face: 1 | -1 = a.facing === -1 ? -1 : 1;
  switch (a.kind) {
    case 'milo':
    case 'daisy':
    case 'daisy_wave': {
      const who = a.kind === 'milo' ? ['Pokey'] : ['Meeca'];
      // (his face alone, chin on the ground line: brow to mouth; his chin may rest on the words, as it always has)
      if (a.kind === 'milo' && a.portrait) { const z = 330 * s; return { who, ...boxed(x, y - SINK, z, 1, [-0.42, 0.42, -0.95, -0.3]) }; }
      const H = SLOTH_H * s;
      return { who, ...boxed(x, y, H, face, SLOTH_HEAD[a.mood ?? a.pose ?? ''] ?? SLOTH_HEAD['']) };
    }
    case 'dot': {
      const f = HD_DOT_FRAMES.fly2, k = (0.95 * s) / HD_DOT;
      // (the whole bird: she is all face at this size; her wings may sweep a little past)
      const hw = ((f.w - 2 * f.m) * k) / 2 * 0.86, hh = ((f.h - 2 * f.m) * k) / 2 * 0.86;
      const dy = (a.y ?? 0.45) * h;
      return { who: ['Dot'], x0: a.x * w - scroll - hw - 6, x1: a.x * w - scroll + hw + 6, y0: dy - hh - 6, y1: dy + hh + 6 };
    }
    case 'flicker': {
      const dy = (a.y ?? 0.5) * h, r = 26 * s;
      return { who: ['Flicker'], x0: a.x * w - scroll - r, x1: a.x * w - scroll + r, y0: dy - r, y1: dy + r };
    }
    case 'soldier':
      return { who: ['Soldier'], ...boxed(x, y, SLOTH_H * s, face, [-0.27, 0.27, -1.03, -0.58]) };
    case 'thornbark':
      return { who: ['Thornbark'], ...boxed(x, y, s, face, whole === true ? [THORN_HEAD[0], THORN_HEAD[1], THORN_HEAD[2], 0] : THORN_HEAD) };
    case 'giant':
      return { who: ['Stone Idol Golem'], ...boxed(a.x * w - scroll, ground * h + SINK, giantK(w) * s, 1, GIANT.face) };
    case 'ten':
      return { who: ['The ten'], ...boxed(a.x * w - scroll, ground * h + SINK, 1, 1, tenBox(w, s)) };
    case 'small': { const q = a.small && QUEEN_BODY[a.small], f = q || (a.small && SQUIRREL_FACE[a.small]); return f ? { who: [q ? 'Tarantula Queen' : 'Squirrel'], ...boxed(x, (a.y ?? ground) * h + SINK, s, face, f) } : null; }
    case 'statue':
      return { who: ['Statue'], ...boxed(a.x * w - scroll, ground * h + SINK, statueK(w) * s, 1, STATUE.face) };
    case 'boss': {
      const W = a.world ?? 1, g = GUARDIAN_HEAD[W];
const b = g?.[a.beaten || (pose && FALLEN.test(pose.frame)) ? 2 : a.angry ? 1 : 0];
      return b ? { who: [GUARDIAN[W]], ...boxed(x, y, s, (face * (pose?.flip ? -1 : 1)) as 1 | -1, whole === true ? [b[0], b[1], b[2], Math.max(b[3], 3 * BEATEN_DROP)] : whole === 'reach' && W === 10 ? both(b, onCard(generalCard(a))) : b) } : null;
    }
    case 'cel': {
      const c = pose ? CELS[pose.frame] : undefined;
      if (!c) return null;
      const k = (CEL_K * s) / CEL_HD, W = (c.w - 2 * c.m) * k, H = (c.h - 2 * c.m) * k;
      const cast = a.cel ? CEL_CAST[a.cel] : undefined;
      const who = a.cel === 'GV' || a.cel === 'GN' ? [...(cast?.who ?? []), 'Grandfather'] : cast?.who ?? [];
      // (a framed close-up, not a cut-out: the face over the hands, its upper two thirds)
      if (c.c === 'raw') return { who, x0: x - W / 2, x1: x + W / 2, y0: y - H, y1: y - H * 0.35 };
      if (c.c === 'b') return { who, x0: x - W * 0.46, x1: x + W * 0.46, y0: y - H, y1: y - H * 0.28 };
      // (a standing figure's head is its top 45%; one wider than it is tall, two together or lying down: its upper two thirds)
      const wide = W > H * 0.95, hw = wide ? W * 0.46 : Math.min(W * 0.5, H * 0.3);
      return { who, x0: x - hw, x1: x + hw, y0: y - H, y1: y - H * (wide ? 0.36 : 0.55) };
    }
    default:
      return null;
  }
}

/** a plate's scene is 1024:572; how wide (scene units) it is laid so it covers a w x h scene raised by `lift`, and (`short`: nothing painted above) its room above */
export const PLATE_BASE = 572 / 1024;
export const plateSpan = (w: number, h: number, lift: number, short: boolean, top: number): number => Math.max(w, (h * (1 + lift) + 4 + (short ? top : 0)) / PLATE_BASE);

/** how much (scene units) of the canvas lies over a painting whose top is at `oy`; at most the room above the scene */
export function plateBare(ctx: Pick<CanvasRenderingContext2D, 'getTransform'>, oy: number, top: number): number {
  const m = ctx.getTransform?.(); return m && m.d > 0 ? Math.max(0, Math.min(oy + top, oy + m.f / m.d)) : 0;
}

/** where `a` stands (`q`: laid on its painting): on the ground line; on a plate everyone in it is pinned to (groundWide), just where the painting has him: on a chair, on a table */
export const floorOf = (scene: StoryScene, a: SceneActor, q: SceneActor, ground: number): number => (a.pinned && q.y !== undefined && ((scene.plate && PLATES[scene.plate]?.groundWide) || q.y > ground) ? q.y : ground);

/** the faces in a picture at `t`: its actors', and those painted into its plate; `plate` how the plate is laid (plateSpan), for them and the figures pinned to it */
export function faceBoxes(scene: StoryScene, t: number, w: number, h: number, span = plateSpan(w, h, 0, false, 0), /** what of them: Hold */ whole: Hold = false): Face[] {
  if (scene.lineup) return [];
  const left = (w - span) * (scene.plateX ?? 0.5), tall = span * PLATE_BASE;
  const pinned = (a: SceneActor): SceneActor => (a.pinned && scene.plate ? { ...a, x: (left + a.x * span) / w, y: a.y === undefined ? a.y : (a.y * tall) / h } : a);
  const painted = (scene.plate ? PLATES[scene.plate]?.faces ?? [] : []).map((f, i) => ({ who: [f.who], actor: scene.actors.length + i, x0: left + f.at[0] * span, x1: left + f.at[1] * span, y0: f.at[2] * tall, y1: f.at[3] * tall }));
  const ground = groundOf(scene), scroll = followScroll(scene.follow, scene.actors, t, w);
  return [...scene.actors.flatMap((a, actor) => { const q = pinned(a), b = faceOf(q, t, w, h, floorOf(scene, a, q, ground), scroll, whole); return b ? [{ ...b, actor }] : []; }), ...painted];
}

/** a picture's view: `z` the zoom, (fx, cy) the scene point in the middle of the view (cy with the raise in it) */
export interface View { z: number; fx: number; cy: number }
/** the air kept round a face (scene units): off a side or the top, over the words, and under or beside a button */
export const FACE_AIR = { side: 10, top: 8, words: 6, button: 8 } as const;

/** where a scene box lands in the view (scene units from its top left) */
export const inView = (b: Box, v: View, w: number, vh: number): Box => ({ x0: (b.x0 - v.fx) * v.z + w / 2, x1: (b.x1 - v.fx) * v.z + w / 2, y0: (b.y0 - v.cy) * v.z + vh / 2, y1: (b.y1 - v.cy) * v.z + vh / 2 });

/** the most the picture may be raised (a share of the view): a plate is laid big enough to cover it (storyArt.ts drawPlate) and it is behind the words */
const RAISE = 0.36;

/**
 * The view that holds every one of `faces` in the free screen, as near `v` as can be: moved, then (if that is not enough) drawn back no further than
 * `zMin`. Null when even there they do not all fit. Continuous in all it is given, so a camera on the move stays smooth.
 */
export function holdFaces(v: View, faces: readonly Box[], free: FreeScreen, w: number, h: number, top: number, zMin = 1): View | null {
  if (!faces.length) return v;
  const vh = h + top;
  // (each face's own room at the top: under the buttons it stands under, all of it before it touches one, eased in over the `ease` units before
  //  that so a passing camera never jumps)
  const roofs = (at: View): number[] => faces.map((f) => {
    const b = inView(f, at, w, vh), ease = 36;
    return free.buttons.reduce<number>((m, q) => {
      const over = Math.min(b.x1 - q.x0, q.x1 - b.x0) + FACE_AIR.button + ease;
      return Math.max(m, FACE_AIR.top + (q.y1 + FACE_AIR.button - FACE_AIR.top) * Math.max(0, Math.min(1, over / ease)));
    }, FACE_AIR.top);
  });
  const floor = free.bottom - FACE_AIR.words;
  const at = (z: number, roof: readonly number[]): { ok: boolean; v: View } => {
    const half = w / (2 * z);
    let fx0 = half, fx1 = w - half, cy0 = -top + vh / (2 * z), cy1 = h - vh / (2 * z) + (RAISE * vh) / z;
    faces.forEach((f, i) => {
      // (a face painted nearer the picture's side than the air asks may stand that near)
      const l = Math.max(0, Math.min(FACE_AIR.side, f.x0 * z)), r = Math.max(0, Math.min(FACE_AIR.side, (w - f.x1) * z));
      fx1 = Math.min(fx1, f.x0 + (w / 2 - l) / z);
      fx0 = Math.max(fx0, f.x1 - (w / 2 - r) / z);
      cy1 = Math.min(cy1, f.y0 + (vh / 2 - roof[i]) / z);
      cy0 = Math.max(cy0, f.y1 - (floor - vh / 2) / z);
    });
    const E = 1e-6, mid = (a: number, lo: number, hi: number) => (lo > hi ? (lo + hi) / 2 : Math.max(lo, Math.min(hi, a)));
    return { ok: fx0 <= fx1 + E && cy0 <= cy1 + E, v: { z, fx: mid(v.fx, fx0, fx1), cy: mid(v.cy, cy0, cy1) } };
  };
  let roof = roofs(v);
  for (let pass = 0; pass < 12; pass++) {
    let got = at(v.z, roof);
    if (!got.ok) {
      const least = at(zMin, roof);
      if (!least.ok) {
        // (drawn right back it may stand clear of the button that asked for the room: once more with what it asks there, else it does not fit)
        const there = roofs(least.v);
        if (there.every((q, i) => q >= roof[i] - 0.5)) return null;
        roof = there;
        continue;
      }
      let lo = zMin, hi = v.z;
      for (let k = 0; k < 18; k++) { const m = (lo + hi) / 2; if (at(m, roof).ok) lo = m; else hi = m; }
      got = at(lo, roof);
    }
    const next = roofs(got.v);
    if (next.every((q, i) => q <= roof[i] + 0.5)) return got.v;
    roof = next.map((q, i) => Math.max(q, roof[i]));
  }
  return null;
}

/** is a box whole inside the free screen (to half a unit)? */
export function isFree(b: Box, free: FreeScreen, w: number): boolean {
  const e = 0.5;
  return b.x0 >= -e && b.x1 <= w + e && b.y0 >= -e && b.y1 <= free.bottom + e && !free.buttons.some((q) => b.x1 > q.x0 + e && b.x0 < q.x1 - e && b.y0 < q.y1 - e);
}

export interface ViewOpts {
  /** the least the picture is raised, and the share of the view the feet may come down to (storyFrame.ts liftForFeet) */
  lift: number; feetMax: number;
  /** the room over the scene an upright screen shows (scene units) */
  top: number;
  /** the share of the view the words box's top is at, and (measured by the player) what of the screen is free */
  boxTop: number; free?: FreeScreen;
  /** canvas px to a scene unit (the zoom's cap, storyFrame.ts capStoryZoom), and whether the plate has nothing painted above the scene */
  dev?: number; short?: boolean;
  /** a guardian is held from his crown to his feet, and not by his head alone; 'reach': Hold */
  whole?: Hold;
}
/** the least zoom: a plate painted before the tall repaints (1024 x 572) has nothing above the scene, and the camera comes in far enough that no
 *  dark band shows over it */
const least = (o: ViewOpts, h: number) => (o.short ? (h + o.top) / h : 0);
export interface StoryView { z: number; fx: number; fy: number; lift: number }

/** how tall (scene units) the melting bottom of the tallest bust in the picture is, over every frame it plays (0: no bust) */
export function bustBand(scene: StoryScene): number {
  let m = 0;
  for (const a of scene.actors) {
    if (a.kind !== 'cel' || !a.seq) continue;
    for (const key of a.seq) {
      for (const f of Array.isArray(key.frame) ? key.frame : key.frame ? [key.frame] : []) {
        const c = CELS[f];
        if (c?.c === 'b') m = Math.max(m, (0.2 * (c.h - 2 * c.m) * CEL_K * (a.scale ?? 1) * (key.sc ?? 1)) / CEL_HD);
      }
    }
  }
  return m;
}

/** the view the direction asks for, before any face is looked at: its camera, raised so the feet clear the words */
export function directedView(scene: StoryScene, t: number, w: number, h: number, o: ViewOpts): StoryView {
  const vh = h + o.top, cam = scene.camera ? cameraAt(scene.camera, t) : null;
  // camera: close-up zoom with a slow push-in
  const asked = cam ? cam.zoom : (scene.zoom ?? 1) * (1 + 0.04 * Math.min(t / 9, 1));
  const z = Math.max(o.dev ? capStoryZoom(asked, o.dev, scene.actors.reduce((m, a) => Math.max(m, a.scale ?? 1), 1)) : asked, least(o, h));
  const fx = Math.min(w - w / (2 * z), Math.max(w / (2 * z), (cam ? cam.fx : scene.focusX ?? 0.5) * w));
  // (upright the view is taller than the scene: it stands on the scene's bottom edge and the room above shows the painting's top)
  const fy = Math.min(h - vh / (2 * z), Math.max(-o.top + vh / (2 * z), (cam ? cam.fy : scene.focusY ?? 0.62) * h));
  // (the feet: where the ground lands in the view through this camera, raised clear of the words box; but a figure painted cut off
  // below the chest, a bust, melts away over its bottom fifth, and that melt must stay behind the box, not stand see-through over the
  // picture: then the ground goes as far under the box top as the melt is tall)
  const band = o.feetMax < 0.9 ? bustBand(scene) : 0;
  return { z, fx, fy, lift: liftForFeet((groundOf(scene) * h - fy) * z + vh / 2, vh, band ? o.feetMax + 0.06 + (band * z) / vh : o.feetMax, o.lift) };
}

/** the moments of a picture its faces are chosen at (s): as it opens, through its move, and when it has settled */
export const FACE_TIMES = [0, 0.6, 1.5, 3, 5, 8, 12] as const;

/** he walks in or out over the picture's edge (one who only stands too near it is held like any other): his face at each of FACE_TIMES */
export function walksOut(faces: readonly Box[], w: number): boolean {
  const xs = faces.map((f) => f.x0);
  return Math.max(...xs) - Math.min(...xs) > 20 && faces.some((f) => f.x0 < -4 || f.x1 > w + 4);
}

/**
 * Which of a picture's faces its view holds, the same ones for as long as it is up: the one speaking first, then the others by how near they
 * stand to where the direction looks, each only if all still fit. Not one who walks in or out over the picture's edge.
 */
export function facesHeld(scene: StoryScene, w: number, h: number, o: ViewOpts, speaker = scene.speaks): { held: number[]; all: boolean } {
  if (scene.card || scene.lineup) return { held: [], all: true };
  const vh = h + o.top;
  const at = FACE_TIMES.map((t) => { const v = directedView(scene, t, w, h, o); return { t, faces: faceBoxes(scene, t, w, h, plateSpan(w, h, v.lift, !!o.short, o.top), o.whole), v: { z: v.z, fx: v.fx, cy: v.fy + (v.lift * vh) / v.z } }; });
  const all = [...new Set(at.flatMap((q) => q.faces.map((f) => f.actor)))].map((actor) => {
    const seen = at.flatMap((q) => q.faces.filter((f) => f.actor === actor).map((f) => ({ f, v: q.v })));
    const out = walksOut(seen.map(({ f }) => f), w);
    const last = seen[seen.length - 1], b = inView(last.f, last.v, w, vh);
    return { actor, out, speaks: !!speaker && seen[0].f.who.includes(speaker), far: Math.abs((b.x0 + b.x1) / 2 - w / 2) };
  }).filter((q) => !q.out).sort((a, b) => Number(b.speaks) - Number(a.speaks) || a.far - b.far);
  const held: number[] = [];
  for (const q of all) {
    const next = [...held, q.actor];
    if (at.every((k) => heldView(scene, k.t, w, h, o, next))) held.push(q.actor);
  }
  return { held, all: held.length === all.length };
}

/** how a picture is shown on a screen: the scene space it is drawn in (`back` times as wide and as high as the screen's own), and whose faces it holds */
export interface Plan { back: number; w: number; o: ViewOpts; held: number[] }
/** the furthest a picture stands back */
export const BACK_MOST = 1.6;
/** ... and to show a guardian whole, after his level */
export const WHOLE_MOST = 1.4;

/**
 * THE PLAN of a picture on this screen, made once. Its faces are held in the screen's own scene space if they fit; on a low, wide screen with the
 * words over its foot two heads at different heights, or one big one, may not fit however the camera moves: then the whole picture stands
 * back just far enough (more of the painting above and beside it, as an upright screen shows more above). A plate with nothing painted above cannot.
 * AFTER HIS LEVEL A GUARDIAN IS SHOWN WHOLE, crown to feet (the knot, the pot, the lunch and the cup are what the talk is about; held by his head alone they were behind the words, 1-1), if the picture need not stand
 * back further than WHOLE_MOST: held sideways it stands back 1.25 to 1.4 for it, upright not at all. Before it, and where he does not fit, his head, as anybody's.
 * Thornbark is whole in both of his (the thorns he is bound with, and that he is rid of them: 1-1).
 */
export function planPicture(scene: StoryScene, w: number, h: number, o: ViewOpts): Plan {
  const plan = headsPlan(scene, w, h, o);
  if (!underButtons(scene, h, plan).length) return plan;
  // (nobody of the cast lies under the two signs at the top: the lead, 1-1. The General's raised club did, and the Golem's dark head)
  for (let back = plan.back; back <= (o.short ? plan.back : WHOLE_MOST) + 1e-9; back += 0.05) { const q = planAt(scene, w, h, o, back, 'reach'); if (q.all && !underButtons(scene, h, q).length) return q; }
  return plan;
}
/** who of a picture's cast is under one of the two signs at the top, at any of the moments it is looked at, and under which; not one who walks in or out over the picture's edge */
export function underButtons(scene: StoryScene, h: number, plan: Plan): string[] {
  const { w, o } = plan, vh = h + o.top, bad = new Set<string>(), held = plan.held;
  if (!o.free) return [];
  const at = FACE_TIMES.map((t) => { const v = storyView(scene, t, w, h, o, held); return { v, faces: faceBoxes(scene, t, w, h, plateSpan(w, h, v.lift, !!o.short, o.top), 'reach') }; });
  for (const { v, faces } of at) for (const f of faces) {
    const b = inView(f, { z: v.z, fx: v.fx, cy: v.fy + (v.lift * vh) / v.z }, w, vh);
    o.free.buttons.forEach((q, k) => { if (Math.min(b.x1, q.x1) - Math.max(b.x0, q.x0) > SLIVER && Math.min(b.y1, q.y1) - Math.max(b.y0, q.y0) > SLIVER && !walksOut(at.flatMap((z) => z.faces.filter((g) => g.actor === f.actor)), w)) bad.add(`${f.who[0] ?? 'someone'} ${k}`); });
  }
  return [...bad];
}
/** so much (scene units) of a figure under a sign is nothing: a painting has air round it */
const SLIVER = 6;
/** the picture `back` times as wide and high as the screen's own, and whom it holds there */
function planAt(scene: StoryScene, w: number, h: number, o: ViewOpts, back: number, whole: Hold = false): Plan & { all: boolean } {
  const vh = h + o.top, free = o.free ?? { bottom: o.boxTop * vh, buttons: [] };
  const q: ViewOpts = back === 1 ? (whole ? { ...o, whole } : o) : {
    ...o, whole, top: vh * back - h, dev: o.dev && o.dev / back,
    free: { bottom: free.bottom * back, buttons: free.buttons.map((b) => ({ x0: b.x0 * back, x1: b.x1 * back, y0: b.y0 * back, y1: b.y1 * back })) },
  };
  return { back, w: w * back, o: q, ...facesHeld(scene, w * back, h, q) };
}
/** the plan by the heads alone, and a beaten guardian whole */
export function headsPlan(scene: StoryScene, w: number, h: number, o: ViewOpts): Plan {
  const at = (back: number, whole: Hold = false): Plan & { all: boolean } => planAt(scene, w, h, o, back, whole);
  if (scene.actors.some((a) => a.kind === 'thornbark' || (a.kind === 'boss' && (a.beaten || a.after)))) for (let back = 1; back <= (o.short ? 1 : WHOLE_MOST) + 1e-9; back += 0.05) { const q = at(back, true); if (q.all) return q; }
  const near = at(1);
  if (near.all || o.short) return near;
  let best: ReturnType<typeof at> = near;
  for (let back = 1.05; back <= BACK_MOST + 1e-9; back += 0.05) {
    const q = at(back);
    if (q.held.length > best.held.length) best = q;
    if (q.all) break;
  }
  return best;
}

/** the direction's view moved as little as holds these faces; null when they do not all fit */
function heldView(scene: StoryScene, t: number, w: number, h: number, o: ViewOpts, held: readonly number[]): StoryView | null {
  const d = directedView(scene, t, w, h, o), vh = h + o.top, free = o.free ?? { bottom: o.boxTop * vh, buttons: [] };
  let out: StoryView = d;
  // (a plate is laid bigger the more the picture is raised, and whoever is painted in it or pinned to it moves with it: a few times over, till it settles)
  const settle = held.some((a) => a >= scene.actors.length || scene.actors[a].pinned) ? 6 : 1;
  for (let k = 0; k < settle; k++) {
    const faces = faceBoxes(scene, t, w, h, plateSpan(w, h, out.lift, !!o.short, o.top), o.whole).filter((f) => held.includes(f.actor));
    const v = holdFaces({ z: d.z, fx: d.fx, cy: d.fy + (d.lift * vh) / d.z }, faces, free, w, h, o.top, Math.max(1, least(o, h)));
    if (!v) return null;
    // (the raise is what is left between the camera's own height and where the view must be; a view lower than the camera moves the camera)
    const fy = Math.min(h - vh / (2 * v.z), Math.max(-o.top + vh / (2 * v.z), d.fy)), base = Math.min(fy, v.cy);
    const was = out.lift;
    out = { z: v.z, fx: v.fx, fy: base, lift: ((v.cy - base) * v.z) / vh };
    if (Math.abs(out.lift - was) < 1e-3) break;
  }
  return out;
}

/** the view a story picture is drawn through at `t`: the direction's, moved as little as holds its faces */
export function storyView(scene: StoryScene, t: number, w: number, h: number, o: ViewOpts, held: readonly number[]): StoryView {
  return (held.length ? heldView(scene, t, w, h, o, held) : null) ?? directedView(scene, t, w, h, o);
}

/** the scene space a screen shows: 540 tall, as wide as it needs, the room above on an upright one, and css px per unit */
export function sceneSpace(cssW: number, cssH: number): { w: number; h: number; top: number; k: number; wide: boolean } {
  const h = 540, w = Math.max(720, Math.min(1500, h * (cssW / cssH))), k = cssW / w;
  return { w, h, k, top: Math.max(0, cssH / k - h), wide: cssW / cssH >= 1.3 };
}
