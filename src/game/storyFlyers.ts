/**
 * storyFlyers — no small flyer over a face (the lead, 1-1: after 10-5 Flicker hovered over Pokey's nose and one eye, and the face was green in his light). ROOT: a story says where Dot and Flicker hover as a share of the picture's width, and a little beside Pokey on a phone on
 * its side (the picture about 1170 wide) is ON him on an upright one (720 wide). Here they step aside from every face, by the shortest way that is free, before the picture is planned (storyArt.ts drawStoryScene); what nobody's face is under stays where the story has it.
 * Pure (no canvas): storyFlyers.test.ts asks every picture of every story, upright and sideways.
 */
import type { StoryScene } from './story.ts';
import { FACE_TIMES, faceBoxes, plateSpan, walksOut, type Box, type Face } from './storyFaces.ts';

/** so far (scene units) they stay from a face they step aside from: they hover about, a few units each way */
const AIR = 10;
/** the back and the top of a sloth's head are fur: his face, from the brows down, begins so far (a share of the head's width and height) from there: the prologue's Dot sits on the crown */
const FUR = 0.24, CROWN = 0.35;
/** Dot's wing tips and her beak may pass a cheek: this share of her is the bird */
const BIRD = 0.8;
/** the rings a free place is looked for in (scene units), and the ways out: sideways first, then slanting, then up, last down */
const STEP = 3, MOST = 300, ROUND = [0, 180, -15, 195, -30, 210, 15, 165, -45, 225, -60, 240, -75, 255, -90, 30, 150, 45, 135, 60, 120, 90].map((q) => (q * Math.PI) / 180);
const flies = (kind?: string): boolean => kind === 'dot' || kind === 'flicker';
interface Round { x: number; y: number; rx: number; ry: number }
const round = (b: Box, k = 1): Round => ({ x: (b.x0 + b.x1) / 2, y: (b.y0 + b.y1) / 2, rx: ((b.x1 - b.x0) / 2) * k, ry: ((b.y1 - b.y0) / 2) * k });
/** a face without the fur behind it; for Dot without the fur over it too: she may sit on his head, or be behind his ear */
function bare(f: Face, scene: StoryScene, dot: boolean): Round {
  const a = scene.actors[f.actor], fur = (f.x1 - f.x0) * FUR, y0 = f.y0 + (dot ? (f.y1 - f.y0) * CROWN : 0);
  if (!a || a.portrait || !['milo', 'daisy', 'daisy_wave', 'soldier'].includes(a.kind) || a.mood === 'sleep' || a.mood === 'ko') return round(f);
  return round(a.facing === -1 ? { ...f, y0, x1: f.x1 - fur } : { ...f, y0, x0: f.x0 + fur });
}
const flyer = (f: Face, scene: StoryScene): Round => round(f, scene.actors[f.actor].kind === 'dot' ? BIRD : 1);
/** heads and flyers are round: do these two cover one another? */
const meet = (a: Round, b: Round, air = 0): boolean => ((a.x - b.x) / (a.rx + b.rx + air)) ** 2 + ((a.y - b.y) / (a.ry + b.ry + air)) ** 2 < 1;

/** whose face a flyer is over at `t`, by name (`span`: how the plate is laid) */
export function overFace(scene: StoryScene, t: number, w: number, h: number, span?: number): string[] {
  const all = faceBoxes(scene, t, w, h, span), up = all.filter((f) => flies(scene.actors[f.actor]?.kind));
  return up.flatMap((f) => all.filter((q) => !flies(scene.actors[q.actor]?.kind) && meet(flyer(f, scene), bare(q, scene, scene.actors[f.actor].kind === 'dot'))).map((q) => `${f.who[0]} over ${q.who[0]}`));
}

/** the scene with its flyers clear of every face, at all the moments a picture is looked at; the very same scene when they are */
export function flyersAside(scene: StoryScene, w: number, h: number, o: { lift: number; top: number; short?: boolean }): StoryScene {
  if (!scene.actors.some((a) => flies(a.kind)) || scene.lineup) return scene;
  const span = plateSpan(w, h, o.lift, !!o.short, o.top), at = FACE_TIMES.map((t) => faceBoxes(scene, t, w, h, span)), of = (i: number): Face[] => at.flatMap((q) => q.filter((f) => f.actor === i));
  const still = [...new Set(at[0].map((f) => f.actor))].filter((i) => !flies(scene.actors[i]?.kind) && !walksOut(of(i), w)), seen = still.flatMap((i) => of(i));
  let out = scene;
  for (const [i, a] of scene.actors.entries()) {
    const box = flies(a.kind) ? of(i)[0] : undefined, me = box && flyer(box, scene), faces = seen.map((f) => bare(f, scene, a.kind === 'dot'));
    if (!me || !faces.some((f) => meet(me, f))) continue;
    // (and not onto the other one)
    const others = [...faces, ...out.actors.flatMap((q, k) => (k !== i && flies(q.kind) ? faceBoxes(out, 0, w, h, span).filter((f) => f.actor === k).map((f) => flyer(f, out)) : []))], { x, y } = me;
    const free = (u: number, v: number): boolean => u >= me.rx && u <= w - me.rx && v >= me.ry - o.top && v <= h * 0.8 - me.ry && !others.some((f) => meet({ ...me, x: u, y: v }, f, AIR));
    // (round him in growing rings, the first free place; beside or over the head before under it: under it he hangs before the chest)
    // (she sits on his head: straight up, till his eyes are free, and no air between them)
    const under = a.kind === 'dot' ? faces.find((f) => meet(me, f) && Math.abs(x - f.x) < f.rx * 0.6 && y < f.y + f.ry * 0.25) : undefined;
    let best: { u: number; v: number } | null = null;
    for (let v = y - 1; under && v > y - MOST && !best; v--) if (!faces.some((f) => meet({ ...me, y: v }, f))) best = { u: x, v };
    for (let d = STEP; d <= MOST && !best; d += STEP) for (const deg of ROUND) { const u = x + Math.cos(deg) * d, v = y + Math.sin(deg) * d * (Math.sin(deg) > 0 ? 0.7 : 1); if (free(u, v)) { best = { u, v }; break; } }
    if (best) out = { ...out, actors: out.actors.map((q, k) => (k === i ? { ...q, x: (q.x ?? 0) + (best.u - x) / w, y: (q.y ?? (q.kind === 'dot' ? 0.45 : 0.5)) + (best.v - y) / h } : q)) };
  }
  return out;
}
