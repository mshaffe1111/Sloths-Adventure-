/**
 * homeFlowers — HOME BY THE FLOWERS HE DID NOT PICK (World 8's 8-4, a gray toy; DIRECT-68). Out with a jar of seven lights, back without one.
 *
 *   OUT    the lights in his jar nod off one by one. A flower hangs over his head: a hop into it and all seven are awake again, and THAT FLOWER IS DARK FROM NOW ON.
 *          Whoever only runs by under it leaves it lit.
 *   BED    at the firefly tree the lights go up to bed. The jar is empty for good.
 *   HOME   back the way he came, with one held breath of light: it goes in the dark, and comes back whole in the light of every flower he left. Two dark ones side by side are too far.
 *
 * Nobody is lost for good: each time the dark shuts, one firefly comes along, and with it a longer breath; after the third a few of them walk him home.
 * The rule alone, plain and pure; pieces/homeFlowersPiece.ts runs and draws it. It names no stage and no x.
 */
export const HOME = {
  /** lights in his jar; one nods off every so many seconds (Easy) */
  lights: 7, nods: 0.7, nodsEasy: 0.95,
  /** a flower's head hangs so high over the floor, and is touched this near his chest (px): over a runner, in a hopper's way */
  head: 134, touch: 46, chest: 40,
  /** the light a flower he left throws on the ground, to each side (px): in it he breathes */
  pool: 160,
  /** how long he can go in the dark (s; Easy), how fast it comes back in the light (shares a second), what each firefly that comes along adds (s), and how many before they walk him home */
  breath: 2.7, breathEasy: 3.4, back: 4, friend: 0.7, friends: 3,
  /** out, with every light asleep, so long before the dark shuts (s) */
  out: 1.6,
  /** the lights going up to bed (s) */
  bed: 2.4,
  /** the dark shutting over him (s) */
  shuts: 0.45,
} as const;

/** a walk out and back along one road: the door it begins and ends at, its flowers on the way out, and where the lights sleep. Every place its x and its floor */
export interface HomeRow { id: string; door: Place; flowers: readonly Place[]; bed: Place }
export interface Place { x: number; floor: number }
export type HomePhase = 'before' | 'out' | 'bed' | 'home' | 'done';
export type HomeEvent = 'nods' | 'wakes' | 'last' | 'bed' | 'empty' | 'lit' | 'dark' | 'shut' | 'home';

export interface HomeRun {
  phase: HomePhase;
  /** lights awake in the jar; how long since the last nodded off (s) */
  awake: number; nod: number;
  /** which flowers he has taken; how far each bows now (0..1) */
  taken: boolean[]; bows: number[];
  /** 0..1: his breath of light on the way home, and out once the last light sleeps */
  breath: number;
  /** the way home: the light he stands in or was last in (a flower's number, flowers.length: the bed) */
  last: number; inLight: boolean;
  /** fireflies that have come along; how often the dark has shut, out and home; the shutting under way (s, NaN: not) */
  friends: number; lost: [number, number]; shutT: number;
  t: number; bedT: number; homeAt: number;
}
export const newHome = (r: HomeRow, awake: number = HOME.lights): HomeRun => ({ phase: 'before', awake, nod: 0, taken: r.flowers.map(() => false), bows: r.flowers.map(() => 0), breath: 1, last: -1, inLight: true, friends: 0, lost: [0, 0], shutT: NaN, t: 0, bedT: 0, homeAt: NaN });

export interface Hero { x: number; y: number; grounded: boolean }
/** a flower's head, hanging over its place */
export const headOf = (p: Place): Place => ({ x: p.x, floor: p.floor - HOME.head });
/** he has hopped into it */
export const touches = (h: Hero, p: Place): boolean => !h.grounded && Math.hypot(h.x - p.x, h.y - HOME.chest - headOf(p).floor) < HOME.touch;
/** his breath, whole, in the dark (s) */
export const breathOf = (s: HomeRun, easy: boolean): number => (s.friends >= HOME.friends ? Infinity : (easy ? HOME.breathEasy : HOME.breath) + s.friends * HOME.friend);
/** the light he stands in on the way home: a flower's number, flowers.length the bed, -2 the door, -1 none */
export function lightAt(r: HomeRow, s: HomeRun, h: Hero): number {
  const near = (p: Place, d: number) => Math.abs(h.x - p.x) <= d && h.y < p.floor + 60 && h.y > p.floor - 320;
  if (near(r.door, HOME.pool)) return -2;
  if (near(r.bed, HOME.pool + 60)) return r.flowers.length;
  return r.flowers.findIndex((p, i) => !s.taken[i] && near(p, HOME.pool));
}
/** the next light the way he goes that is still awake: out, the next flower or the bed; home, the last he left or the door */
export function nextLight(r: HomeRow, s: HomeRun, x: number): Place | null {
  const dir = Math.sign(r.bed.x - r.door.x), ahead = (p: Place) => (p.x - x) * (s.phase === 'home' ? -dir : dir) > 40;
  const all = [...r.flowers.filter((_, i) => !s.taken[i]), s.phase === 'home' ? r.door : r.bed].filter(ahead);
  return all.sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x))[0] ?? null;
}
/** where the dark puts him back: beside the last light he had. Out: the last flower he passed, taken or not, and the jar awake again */
export const backTo = (r: HomeRow, s: HomeRun): Place => {
  const i = s.last, dir = Math.sign(r.bed.x - r.door.x);
  if (i === -2 || i === -1) return { x: r.door.x + dir * 60, floor: r.door.floor };
  const p = i >= r.flowers.length ? r.bed : r.flowers[i];
  return { x: p.x + (s.phase === 'home' ? 0 : -dir * 60), floor: p.floor };
};

/** he has fallen, or the dark has shut: it cost a try */
export function lose(s: HomeRun): void {
  if (s.phase === 'home') { s.lost[1]++; s.friends = Math.min(HOME.friends, s.friends + 1); s.breath = 1; } else { s.lost[0]++; s.awake = HOME.lights; s.nod = 0; s.breath = 1; }
}

export function stepHome(r: HomeRow, s: HomeRun, dt: number, h: Hero, easy: boolean, say: (e: HomeEvent, i: number) => void): void {
  if (s.phase === 'done') return;
  s.t += dt;
  if (!Number.isNaN(s.shutT)) { s.shutT += dt; if (s.shutT >= HOME.shuts) { s.shutT = NaN; lose(s); say('shut', s.last); } return; }
  const dir = Math.sign(r.bed.x - r.door.x), n = r.flowers.length;
  if (s.phase === 'before') { if ((h.x - r.door.x) * dir > 90) s.phase = 'out'; else return; }
  if (s.phase === 'out') {
    r.flowers.forEach((p, i) => {
      if (Math.abs(h.x - p.x) < 60 && Math.abs(h.y - p.floor) < 260) s.last = i;
      if (s.taken[i] || !touches(h, p)) return;
      s.taken[i] = true; s.awake = HOME.lights; s.nod = 0; s.breath = 1; say('wakes', i);
    });
    if (s.awake > 0) { s.nod += dt; if (s.nod >= (easy ? HOME.nodsEasy : HOME.nods)) { s.nod = 0; s.awake--; say(s.awake ? 'nods' : 'last', s.awake); } } else { s.breath = Math.max(0, s.breath - dt / HOME.out); if (s.breath <= 0) { s.shutT = 0; say('dark', -1); } }
    if ((h.x - r.bed.x) * dir > -40 && h.grounded) { s.phase = 'bed'; s.bedT = 0; s.last = n; say('bed', s.awake); }
    return;
  }
  if (s.phase === 'bed') { s.bedT += dt; if (s.bedT >= HOME.bed) { s.phase = 'home'; s.awake = 0; s.breath = 1; say('empty', 0); } return; }
  const l = lightAt(r, s, h), was = s.inLight;
  s.inLight = l !== -1;
  if (l !== -1) { if (l !== s.last || !was) say('lit', l); s.last = l; s.breath = Math.min(1, s.breath + dt * HOME.back); } else { s.breath = Math.max(0, s.breath - dt / breathOf(s, easy)); if (s.breath <= 0) { s.shutT = 0; say('dark', -1); } }
  // (the flower he left bows as he goes by under it, and stands up again behind him)
  r.flowers.forEach((p, i) => { const want = !s.taken[i] && Math.abs(h.x - p.x) < 120 ? 1 : 0; s.bows[i] += Math.sign(want - s.bows[i]) * Math.min(Math.abs(want - s.bows[i]), dt * (want ? 3.2 : 1.4)); });
  if ((h.x - r.door.x) * dir < 24 && h.grounded) { s.phase = 'done'; s.homeAt = s.t; say('home', s.taken.filter((q) => !q).length); }
}

/** what is wrong with a road, in words */
export function homeFaults(r: HomeRow): string[] {
  const dir = Math.sign(r.bed.x - r.door.x), xs = [r.door.x, ...r.flowers.map((p) => p.x), r.bed.x], out: string[] = [];
  if (!dir || xs.some((x, i) => i > 0 && (x - xs[i - 1]) * dir < 200)) out.push(`the road '${r.id}': its flowers stand in a row from the door to the bed, 200 px apart at the least`);
  return out;
}
