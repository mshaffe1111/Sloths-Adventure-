/**
 * WAYSEE: CAN HE SEE WHERE TO GO NEXT? (Matt, 12-23, of 4-9: "Dont know where to climb".) floorsee asks whether the floor under him is seen; this asks it of the
 * NEXT foothold. Our bots play the stage; every step of the road they really took is kept: what he left and where, what he came to and where, his way between.
 * Then he is stood on each leaving place, looking the way he goes, the camera at rest, upright and sideways, and what he came to must be in the picture:
 *   ok     the next foothold is in it (SEE px of its top; of a vine or a net, SEE px of it), clear of the HUD's band
 *   other  it is not, but from there another way on is in it (one that also got a play home)
 *   edge   only a stub of it, under SEE px: open it and look (4-9: a ledge gone round the tower shows its end past the tower's side)
 *   led    it is not, but something that leads to it is: a petal on his way there, a warm draught, a bouncing thing
 *   hud    it is there, but only under the HUD's band (hearts, plank, leaf): open it and look
 *   BLIND  none of these: he must jump at nothing. RED, where a third or more of the plays that got home went that way (a leap only one hand in nine takes is no
 *          part of the road: said, not red)
 * On a turning tower (4-9) what has gone round its side is not seen: a thing counts by its width as it is drawn round.
 * Geometry only: whether it is DRAWN plainly is floorsee's. NOT looked at: ways no bot took (counted by how many plays there were), what opens and shuts.
 *   npx tsx tools/inspect/waysee.ts 5-7,4-9 [--setting normal,easy] [--seeds 1,2,3] [--who child,middle,expert] [--out file.json]
 * Exit 1 on a BLIND step.
 */
import '../../src/game/headlessDom.ts';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { firstTimer, type FirstTimer } from './firsttimer.ts';
import { BOTS, type Tier } from './tierBots.ts';
import { RealPlay } from '../../src/game/realPlay.ts';
import { GameEngine } from '../../src/game/engine.ts';
import { setDifficulty } from '../../src/game/difficulty.ts';
import { HUD_BAND } from '../../src/game/cameraFollow.ts';
import { circ, lipLimit, type SpireSpec } from '../../src/game/spire/spire.ts';
import type { Collectible, Platform, Vine } from '../../src/game/types.ts';

export type Setting = 'normal' | 'easy';
/** what holds him: a platform or a net by its id, a vine or a rope he hangs from by its place in the stage's list (their ids are not all their own) */
export interface Hold { kind: 'floor' | 'vine' | 'net' | 'rope'; id: number }
export interface Step { a: Hold; b: Hold; /** where he left a, and where he came to b (his feet) */ from: { x: number; y: number }; to: { x: number; y: number }; /** his way between */ way: Array<{ x: number; y: number }>; plays: number; /** no step of his own: a door or a set-back put him there, or (on a level that goes up) he fell a storey. It joins the road and is not looked at */ carried?: true }
export interface Look { shape: 'upright' | 'sideways'; verdict: 'ok' | 'other' | 'edge' | 'led' | 'hud' | 'BLIND'; by?: string }

/** this much of the next foothold must be in the picture (px of the world), and how near his way a petal leads */
const SEE = 40, NEAR = 70, STUB = 10;
const SHAPES = { upright: [390, 844], sideways: [844, 390] } as const;
const same = (a: Hold, b: Hold) => a.kind === b.kind && a.id === b.id;
type Eng = { platforms: Platform[]; vines: Vine[]; ropes: Array<{ x0: number; x1: number; y: number }>; nets?: Array<{ id: number; x0: number; x1: number; top: number; bottom: number }>; spire: SpireSpec | null; zoom: number; introT: number; viewCssW: number; viewCssH: number; applyZoom(): void; updateCamera(dt: number): void; camera: { x: number; y: number; viewportWidth: number; viewportHeight: number } };
const eng = (s: RealPlay) => s.e as unknown as Eng;

/** what holds him this frame */
export function holdOf(sim: RealPlay): Hold | null {
  const p = sim.p, e = eng(sim);
  if (p.netId !== undefined && (p.climbing || p.hanging)) return { kind: 'net', id: p.netId };
  if (p.isVineSwinging && p.swingVineId !== undefined) return { kind: 'vine', id: e.vines.findIndex((q) => q.id === p.swingVineId && Math.abs(q.x - p.x) < 400) };
  if (p.climbing) {
    const v = e.vines.filter((q) => p.y > q.topY - 60 && p.y < q.bottomY + 80).sort((a, b) => Math.abs(a.x - p.x) - Math.abs(b.x - p.x))[0];
    return v && Math.abs(v.x - p.x) < 60 ? { kind: 'vine', id: e.vines.indexOf(v) } : null;
  }
  if (p.hanging) { const i = e.ropes.findIndex((r) => p.x > r.x0 - 30 && p.x < r.x1 + 30 && p.y > r.y - 20 && p.y < r.y + 160); return i < 0 ? null : { kind: 'rope', id: i }; }
  if (!p.grounded) return null;
  const q = e.platforms.find((f) => !f.broken && Math.abs(f.y - p.y) < 6 && p.x > f.x - 24 && p.x < f.x + f.width + 24);
  return q ? { kind: 'floor', id: q.id } : null;
}

/** the fewest of these steps that go from the first hold to the last: a slip down and the climb back, a look about, a place gone round twice are no part of
 *  the way on */
export function shortest(all: readonly Step[]): Step[] {
  if (!all.length) return [];
  const key = (h: Hold) => `${h.kind}${h.id}`, end = key(all[all.length - 1].b), from = new Map<string, Step | null>([[key(all[0].a), null]]), queue = [key(all[0].a)];
  for (const k of queue) for (const s of all) if (key(s.a) === k && !from.has(key(s.b))) { from.set(key(s.b), s); queue.push(key(s.b)); }
  const out: Step[] = [];
  for (let s = from.get(end); s; s = from.get(key(s.a))) out.unshift(s);
  return out;
}
/** the road of one play; null: he never got there */
export function roadOf(id: string, seed: number, who: FirstTimer): Step[] | null {
  const road: Step[] = [];
  let a: Hold | null = null, from = { x: 0, y: 0 }, way: Step['way'] = [];
  const r = firstTimer(id, seed, who, {
    cap: 1200,
    onFrame: (sim) => {
      const h = holdOf(sim), p = sim.p;
      if (!h) { if (a) way.push({ x: p.x, y: p.y }); return; }
      if (a && !same(a, h)) {
        const up = sim.stage.config.travel === 'up', slip = up && p.y > from.y + 330;
        if (!slip && way.length && Math.hypot(way[0].x - from.x, way[0].y - from.y) < 200 && Math.hypot(p.x - way[way.length - 1].x, p.y - way[way.length - 1].y) < 200) road.push({ a, b: h, from, to: { x: p.x, y: p.y }, way, plays: 1 });
        else if (!way.length && Math.hypot(p.x - from.x, p.y - from.y) < 80) road.push({ a, b: h, from, to: { x: p.x, y: p.y }, way: [], plays: 1 });
        else road.push({ a, b: h, from, to: { x: p.x, y: p.y }, way: [], plays: 1, carried: true });
      }
      a = h; from = { x: p.x, y: p.y }; way = [];
    },
  });
  return r.end === 'shrine' ? shortest(road) : null;
}

/** past the level's opening: a world's first level begins on its wide arrival view, and stays zoomed out till it is over */
export function settled(sim: RealPlay): void {
  const e = eng(sim);
  for (let i = 0, was = 0; i < 30 * 30 && (i < 60 || was !== e.zoom); i++) { was = e.zoom; sim.frame(); }
}

interface View { x0: number; x1: number; y0: number; y1: number; /** the HUD's band's foot */ hud: number; /** how wide the piece from x to x + w is seen */ wide: (x: number, w: number) => number }
/** he stands at (x, y) looking at `to`, the camera at rest: the picture, under the HUD's band */
function viewAt(sim: RealPlay, x: number, y: number, to: number, shape: Look['shape']): View {
  const e = eng(sim), p = sim.p, [w, h] = SHAPES[shape];
  Object.assign(e, { viewCssW: w, viewCssH: h, introT: 99 });
  e.applyZoom();
  Object.assign(p, { x, y, vx: 0, vy: 0, grounded: true, climbing: false, hanging: false, isVineSwinging: false, facing: to >= x ? 1 : -1 });
  Object.assign(e, { camLand: null, camLandX: 0, camLandY: 0, camStill: 0, camLandRest: false });
  const c = e.camera;
  c.x = Math.max(0, x - c.viewportWidth * 0.4); c.y = Math.max(0, y - c.viewportHeight * 0.6);
  // (and four seconds more: standing still, the view leans on to show what is ahead, cameraFollow.ts REST_LAND)
  for (let k = 0, still = 0; k < 1200 && still < 120; k++) { const [cx, cy] = [c.x, c.y]; Object.assign(p, { x, y }); e.updateCamera(1 / 30); still = Math.abs(c.x - cx) + Math.abs(c.y - cy) < 0.01 ? still + 1 : 0; }
  const s = e.spire, band = (h > w ? HUD_BAND.port : HUD_BAND.land) / e.zoom, mid = c.x + c.viewportWidth / 2;
  const flat = (a: number, n: number) => Math.max(0, Math.min(a + n, c.x + c.viewportWidth) - Math.max(a, c.x));
  // (round the tower: how wide it is drawn there. A ledge stands out of the rock, so its end shows past the tower's side a little way round the back)
  const round = (a: number, n: number) => {
    const R = s!.r + s!.depth, C = circ(s!), at = (q: number) => ((q - mid) / C) * 2 * Math.PI;
    const lo = at(a), full = 2 * Math.PI, hi = lo + (n / C) * full, lim = lipLimit(s!, s!.depth), half = c.viewportWidth / 2;
    let l = Infinity, r = -Infinity;
    // (as it is drawn: every bit of it from side to side, those behind only as far as they stand out past the rock. What comes round to him from the OTHER side is
    //  no sign of the way on)
    for (let u = lo; u <= hi + 1e-9; u += 0.02) { const X = R * Math.sin(u); if (Math.abs(u) > lim || Math.abs(X) > half) continue; l = Math.min(l, X); r = Math.max(r, X); }
    return Math.max(0, r - l);
  };
  return { x0: c.x, x1: c.x + c.viewportWidth, y0: c.y, y1: c.y + c.viewportHeight, hud: c.y + band, wide: s ? round : flat };
}

/** `others`: the other steps on from the same hold */
export function lookAt(sim: RealPlay, s: Step, petals: readonly Collectible[], shape: Look['shape'], others: readonly Step[] = []): Look {
  const e = eng(sim), v = viewAt(sim, s.from.x, s.from.y, s.to.x, shape), tall = (a: number, b: number, top = v.hud) => Math.max(0, Math.min(b, v.y1) - Math.max(a, top));
  let hud = false, edge = false;
  const at = (x: number, y: number) => v.wide(x - 12, 24) >= 12 && y > v.hud && y < v.y1;
  if (s.b.kind === 'floor') {
    const q = e.platforms.find((f) => f.id === s.b.id)!, y = s.to.y, seen = y > v.y0 && y < v.y1 - 4 && v.wide(q.x, q.width) >= Math.min(SEE, q.width * 0.6);
    if (seen && y > v.hud) return { shape, verdict: 'ok' };
    hud = seen;
    edge = y > v.hud && y < v.y1 - 4 && v.wide(q.x, q.width) >= STUB;
  } else if (s.b.kind === 'rope') {
    const q = e.ropes[s.b.id], n = v.wide(q.x0, q.x1 - q.x0);
    if (n >= SEE && q.y > v.hud && q.y < v.y1) return { shape, verdict: 'ok' };
    hud = n >= SEE && q.y > v.y0 && q.y < v.y1;
    edge = n >= STUB && q.y > v.hud && q.y < v.y1;
  } else {
    const q = s.b.kind === 'vine' ? e.vines[s.b.id] : undefined, n = s.b.kind === 'net' ? e.nets?.find((f) => f.id === s.b.id) : undefined;
    const [x0, x1, y0, y1] = q ? [Math.min(q.x, s.to.x) - 15, Math.max(q.x, s.to.x) + 15, q.topY, q.bottomY] /* (a liana swings: from where it is tied to where he catches it) */ : n ? [n.x0, n.x1, n.top, n.bottom] : [s.to.x - 15, s.to.x + 15, s.to.y - 60, s.to.y];
    if (v.wide(x0, x1 - x0) >= 15 && tall(y0, y1) >= SEE) return { shape, verdict: 'ok' };
    hud = v.wide(x0, x1 - x0) >= 15 && tall(y0, y1, v.y0) >= SEE;
  }
  for (const o of others) { const l = lookAt(sim, { ...o, from: s.from, way: [] }, [], shape); if (l.verdict === 'ok' || l.verdict === 'edge') return { shape, verdict: 'other', by: `${o.b.kind} ${o.b.id} at ${Math.round(o.to.x)}, ${Math.round(o.to.y)}` }; }
  if (edge) return { shape, verdict: 'edge' };
  const near = (x: number, y: number) => s.way.some((w) => Math.hypot(w.x - x, w.y - 30 - y) < NEAR);
  const petal = petals.find((c) => near(c.x, c.y) && at(c.x, c.y));
  if (petal) return { shape, verdict: 'led', by: `${petal.type} at ${Math.round(petal.x)}, ${Math.round(petal.y)}` };
  const bounce = e.platforms.find((f) => f.type === 'bouncy' && !f.broken && s.way.some((w) => Math.abs(w.y - f.y) < 30 && w.x > f.x - 20 && w.x < f.x + f.width + 20) && at(f.x + f.width / 2, f.y));
  if (bounce) return { shape, verdict: 'led', by: `a bounce at ${Math.round(bounce.x)}` };
  const air = (sim.stage as unknown as { updrafts?: Array<{ x0: number; x1: number; top: number; bottom: number }> }).updrafts?.find((d) => s.way.some((w) => w.x > d.x0 && w.x < d.x1 && w.y > d.top && w.y < d.bottom) && v.wide(d.x0, d.x1 - d.x0) >= SEE && tall(d.top, d.bottom) >= SEE);
  return air ? { shape, verdict: 'led', by: `warm air at ${Math.round(air.x0)}` } : { shape, verdict: hud ? 'hud' : 'BLIND' };
}

/** the steps of every road, each once, and how each looks both ways up */
export function waysee(id: string, setting: Setting, seeds: readonly number[], who: readonly FirstTimer[], plant?: (sim: RealPlay, steps: Step[]) => void): { plays: number; home: number; steps: Array<Step & { looks: Look[] }> } {
  const all = new Map<string, Step>();
  let plays = 0, home = 0;
  for (const w of who) if (w.setting !== setting) throw new Error(`a ${w.setting} player on ${setting}: another stage`);
  for (const w of who) for (const seed of seeds) {
    plays++;
    setDifficulty(setting);
    const road = roadOf(id, seed, w);
    if (!road) continue;
    home++;
    for (const s of road) if (!s.carried) { const k = `${s.a.kind}${s.a.id}>${s.b.kind}${s.b.id}`, had = all.get(k); if (had) had.plays++; else all.set(k, s); }
  }
  setDifficulty(setting);
  const sim = new RealPlay(id, 1), e = eng(sim), steps = [...all.values()];
  e.updateCamera = (GameEngine.prototype as unknown as { updateCamera: Eng['updateCamera'] }).updateCamera.bind(sim.e);
  settled(sim);
  plant?.(sim, steps);
  const petals = sim.collectibles.filter((c) => !c.hidden && c.type !== 'exit_totem').map((c) => ({ ...c }));
  return { plays, home, steps: steps.map((s) => ({ ...s, looks: (['upright', 'sideways'] as const).map((q) => lookAt(sim, s, petals, q, steps.filter((o) => o !== s && same(o.a, s.a)))) })) };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const arg = (k: string, d: string) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
  const seeds = arg('--seeds', '1,2,3').split(',').map(Number), names = arg('--who', 'child,middle,expert').split(',');
  let red = 0;
  const out: unknown[] = [];
  for (const id of process.argv[2].split(',')) for (const setting of arg('--setting', 'normal,easy').split(',') as Setting[]) {
    const t0 = Date.now(), who = names.flatMap((n) => BOTS[n as Tier][setting] ?? []);
    const r = waysee(id, setting, seeds, who);
    for (const s of r.steps) for (const l of s.looks) if (l.verdict !== 'ok' && l.verdict !== 'other') {
      const bad = l.verdict === 'BLIND' && s.plays * 3 >= r.home;
      if (bad) red++;
      console.log(bad ? 'RED BLIND' : l.verdict === 'BLIND' ? 'a rare leap, blind' : l.verdict, id, setting, l.shape, `${s.a.kind} ${s.a.id} at ${Math.round(s.from.x)}, ${Math.round(s.from.y)} to ${s.b.kind} ${s.b.id} at ${Math.round(s.to.x)}, ${Math.round(s.to.y)}`, l.by ? `by ${l.by}` : '', `(${s.plays} of ${r.home} plays)`);
    }
    console.log(id, setting, `${r.home} of ${r.plays} plays got home, ${r.steps.length} steps, ${Math.round((Date.now() - t0) / 1000)} s`);
    out.push({ id, setting, ...r });
  }
  if (arg('--out', '')) fs.writeFileSync(arg('--out', ''), JSON.stringify(out));
  console.log(red ? `RED: ${red}` : 'PASS');
  process.exit(red ? 1 : 0);
}
