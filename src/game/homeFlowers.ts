/**
 * homeFlowers — HOME BY THE FLOWERS HE DID NOT PICK (World 8's 8-4, a gray toy; DIRECT-68). Out with a jar of seven lights, back without one.
 *
 *   OUT    the lights in his jar nod off one by one. A flower hangs over his head: a hop into it and all seven are awake again, and THAT FLOWER IS DARK FROM NOW ON.
 *          Whoever only runs by under it leaves it lit. The next one shows as a warm breath on the picture's edge; no breath there means a long dark: take this one.
 *   BED    at the firefly tree the lights go up to bed. The jar is empty for good.
 *   HOME   back the way he came on one held breath: it goes in the dark, and comes back whole in the light of every flower he left. One dark one he can hold, two side by side not;
 *          and not a lonely one, far from both its neighbours. A hop into a flower he left, and a spark of it comes along: a longer breath, once.
 *
 * Asleep on the road lie round backs: he saw them on the way out. Whoever runs into one stumbles, and it costs him breath.
 * Nobody is lost for good: each time the dark shuts, one of the seven comes down out of its bed and sits in a flower he took, as far on as he can reach. So he gets further every time.
 * The rule alone, plain and pure; pieces/homeFlowersPiece.ts runs and draws it. It names no stage and no x.
 */
export const HOME = {
  /** lights in his jar; one nods off every so many seconds (Easy) */
  lights: 7, nods: 0.7, nodsEasy: 0.95,
  /** a flower's head hangs so high over the floor, and is touched this near his chest (px): over a runner, in a hopper's way */
  head: 134, touch: 46, chest: 40,
  /** the light a flower he left throws on the ground, to each side, and the tree's (px): in it he breathes */
  pool: 160, bedPool: 220,
  /** how long he can go in the dark (s; Easy), how fast it comes back in the light (shares a second), and with a spark along (s more) */
  breath: 2.7, breathEasy: 3.4, back: 4, spark: 1.1,
  /** out, with every light asleep, so long before the dark shuts (s) */
  out: 1.6,
  /** the lights going up to bed (s); the dark shutting over him (s); how fast he runs, for how far on a light can help him (px/s) */
  bed: 2.2, shuts: 0.45, run: 260,
  /** a round back asleep: how wide and high (px), how long he is held where he ran into it (s), what it costs of his breath (s) */
  back_: { w: 54, h: 32 }, stumble: 0.35, costs: 0.2,
  /** the picture's edge glows for a light no further past it than this (px) */
  gleam: 330,
} as const;

export interface Place { x: number; floor: number }
/** a walk out and back along one road: the door it begins and ends at, its flowers in the order of the way out, where the lights sleep, who sleeps on the road, and how many lights are awake as he sets out */
export interface HomeRow { id: string; door: Place; flowers: readonly Place[]; bed: Place; asleep?: readonly Place[]; awake?: number }
export type HomePhase = 'before' | 'out' | 'bed' | 'home' | 'done';
export type HomeEvent = 'nods' | 'wakes' | 'last' | 'bed' | 'empty' | 'lit' | 'spark' | 'dark' | 'shut' | 'heals' | 'bumps' | 'home';

export interface HomeRun {
  phase: HomePhase;
  /** lights awake in the jar; how long since the last nodded off (s) */
  awake: number; nod: number;
  /** which flowers he has taken; which one of the seven came down to sit in (the flower's number each); how far each bows now (0..1) */
  taken: boolean[]; healed: number[]; bows: number[];
  /** 0..1: his breath of light on the way home, and out once the last light sleeps; a spark along */
  breath: number; spark: boolean;
  /** the light he stands in or was last in (a flower's number, flowers.length the bed, -2 the door) */
  last: number; inLight: boolean;
  /** how often the dark has shut or he has fallen, out and home; how often he ran into somebody; the shutting under way (s, NaN: not) */
  lost: [number, number]; /** in a row from the same light */ again: number; bumps: number; shutT: number;
  /** held where he stumbled (s left), and over whom (-1 nobody): only once a time */
  held: number; over: number;
  t: number; bedT: number; homeAt: number;
}
export const newHome = (r: HomeRow): HomeRun => ({ phase: 'before', awake: r.awake ?? HOME.lights, nod: 0, taken: r.flowers.map(() => false), healed: [], bows: r.flowers.map(() => 0), breath: 1, spark: false, last: -2, inLight: true, lost: [0, 0], again: 0, bumps: 0, shutT: NaN, held: 0, over: -1, t: 0, bedT: 0, homeAt: NaN });

export interface Hero { x: number; y: number; grounded: boolean }
export const dirOf = (r: HomeRow): 1 | -1 => (r.bed.x > r.door.x ? 1 : -1);
/** a flower's head, hanging over its place */
export const headOf = (p: Place): Place => ({ x: p.x, floor: p.floor - HOME.head });
/** he has hopped into it */
export const touches = (h: Hero, p: Place): boolean => !h.grounded && Math.hypot(h.x - p.x, h.y - HOME.chest - headOf(p).floor) < HOME.touch;
/** his breath, whole, in the dark (s) */
export const breathOf = (s: Pick<HomeRun, 'spark'>, easy: boolean): number => (easy ? HOME.breathEasy : HOME.breath) + (s.spark ? HOME.spark : 0);
/** the light he stands in on the way home: a flower's number, flowers.length the bed, -2 the door, -1 none */
export function lightAt(r: HomeRow, s: HomeRun, h: Hero): number {
  const near = (p: Place, d: number) => Math.abs(h.x - p.x) <= d && h.y < p.floor + 60 && h.y > p.floor - 320;
  if (near(r.door, HOME.pool)) return -2;
  if (near(r.bed, HOME.bedPool)) return r.flowers.length;
  return r.flowers.findIndex((p, i) => !s.taken[i] && near(p, HOME.pool));
}
/** the next light the way he goes that is still awake: out, the next flower or the bed; home, the last he left or the door */
export function nextLight(r: HomeRow, s: HomeRun, x: number): Place | null {
  const way = dirOf(r) * (s.phase === 'home' ? -1 : 1);
  return [...r.flowers.filter((_, i) => !s.taken[i]), s.phase === 'home' ? r.door : r.bed].filter((p) => (p.x - x) * way > 40).sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x))[0] ?? null;
}
/** where the dark puts him back: at the last light he had; out, a step before the last flower he passed */
export const backTo = (r: HomeRow, s: HomeRun): Place => {
  if (s.last < 0) return { x: r.door.x + dirOf(r) * 50, floor: r.door.floor };
  const p = s.last >= r.flowers.length ? r.bed : r.flowers[s.last];
  return s.phase === 'home' ? p : { x: p.x - dirOf(r) * 60, floor: p.floor };
};
/** the flower one of the seven comes down to: of those he took between his last light and the next, the furthest on he can still reach on a breath (-1: the way is not dark) */
export function heals(r: HomeRow, s: HomeRun, easy: boolean): number {
  const way = -dirOf(r), n = r.flowers.length, from = s.last < 0 ? r.door : s.last >= n ? r.bed : r.flowers[s.last], pool = s.last >= n ? HOME.bedPool : HOME.pool, reach = pool + HOME.pool + 0.8 * HOME.run * breathOf({ spark: false }, easy);
  const next = nextLight(r, s, from.x), gap = next ? Math.abs(next.x - from.x) : 0;
  // (one he could have reached: only when it has beaten him twice in a row)
  if (gap <= reach && s.again < 2) return -1;
  const dark = r.flowers.map((p, i) => ({ i, d: (p.x - from.x) * way })).filter((q) => s.taken[q.i] && q.d > 0 && q.d < gap).sort((a, b) => a.d - b.d);
  return (dark.filter((q) => q.d <= Math.min(reach, gap * 0.8)).at(-1) ?? dark[0])?.i ?? -1;
}

/** he has fallen, or the dark has shut: it cost a try */
export function lose(r: HomeRow, s: HomeRun, easy: boolean, dark: boolean, say: (e: HomeEvent, i: number) => void): void {
  s.breath = 1; s.held = 0; s.spark = false;
  if (s.phase !== 'home') { s.lost[0]++; s.awake = HOME.lights; s.nod = 0; return; }
  s.lost[1]++; s.again++;
  const i = dark ? heals(r, s, easy) : -1;
  if (i >= 0) { s.again = 0; s.taken[i] = false; s.healed.push(i); say('heals', i); }
}

export function stepHome(r: HomeRow, s: HomeRun, dt: number, h: Hero, easy: boolean, say: (e: HomeEvent, i: number) => void): void {
  if (s.phase === 'done') return;
  const dir = dirOf(r), n = r.flowers.length;
  if (s.phase === 'before') { if ((h.x - r.door.x) * dir > 60) s.phase = 'out'; else return; }
  s.t += dt;
  s.held = Math.max(0, s.held - dt);
  if (!Number.isNaN(s.shutT)) { s.shutT += dt; if (s.shutT >= HOME.shuts) { s.shutT = NaN; lose(r, s, easy, true, say); say('shut', s.last); } return; }
  // somebody asleep on the road: over him, or into him
  const on = (r.asleep ?? []).findIndex((p) => Math.abs(h.x - p.x) < HOME.back_.w / 2 + 16 && h.y > p.floor - HOME.back_.h + 6 && h.y < p.floor + 20);
  if (on >= 0 && s.over !== on && s.phase !== 'bed') { s.over = on; s.held = HOME.stumble; s.bumps++; if (s.phase === 'home' && !s.inLight) s.breath = Math.max(0.05, s.breath - HOME.costs / breathOf(s, easy)); say('bumps', on); }
  if (on < 0 && s.over >= 0 && Math.abs(h.x - (r.asleep ?? [])[s.over].x) > HOME.back_.w / 2 + 30) s.over = -1;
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
  if (l !== -1) {
    if (l !== s.last) s.again = 0;
    if (l !== s.last || !was) { say('lit', l); s.spark = false; }
    s.last = l; s.breath = Math.min(1, s.breath + dt * HOME.back);
    if (l >= 0 && l < n && !s.spark && touches(h, r.flowers[l])) { s.spark = true; say('spark', l); }
  } else { s.breath = Math.max(0, s.breath - dt / breathOf(s, easy)); if (s.breath <= 0) { s.shutT = 0; say('dark', -1); } }
  // (the flower he left bows as he goes by under it, and stands up again behind him)
  r.flowers.forEach((p, i) => { const want = !s.taken[i] && Math.abs(h.x - p.x) < 130 ? 1 : 0; s.bows[i] += Math.sign(want - s.bows[i]) * Math.min(Math.abs(want - s.bows[i]), dt * (want ? 3.2 : 1.4)); });
  if ((h.x - r.door.x) * dir < 24 && h.grounded) { s.phase = 'done'; s.homeAt = s.t; say('home', s.taken.filter((q) => !q).length); }
}

/** what is wrong with a road, in words */
export function homeFaults(r: HomeRow): string[] {
  const dir = dirOf(r), xs = [r.door.x, ...r.flowers.map((p) => p.x), r.bed.x], out: string[] = [];
  if (xs.some((x, i) => i > 0 && (x - xs[i - 1]) * dir < 200)) out.push(`the road '${r.id}': its flowers stand in a row from the door to the bed, 200 px apart at the least`);
  const half = HOME.back_.w / 2;
  for (const p of r.asleep ?? []) if (r.flowers.some((q) => Math.abs(q.x - p.x) < half + 70)) out.push(`the road '${r.id}': whoever sleeps at x ${p.x} lies under a flower: one hop would be two answers`);
  // (with every flower left there is a way home on plain breaths, and out there is one on the jar)
  const pools: Array<[number, number]> = xs.map((x, i) => [x, i === xs.length - 1 ? HOME.bedPool : HOME.pool]);
  for (let i = 1; i < pools.length; i++) { const d = Math.abs(pools[i][0] - pools[i - 1][0]) - pools[i][1] - pools[i - 1][1]; if (d > HOME.breath * HOME.run * 0.9) out.push(`the road '${r.id}': ${Math.round(d)} px of dark after flower ${i - 1} even with all of them left`); }
  for (let i = 1; i < xs.length; i++) if (Math.abs(xs[i] - xs[i - 1]) > HOME.lights * HOME.nods * HOME.run) out.push(`the road '${r.id}': no jar lasts from ${xs[i - 1]} to ${xs[i]}`);
  return out;
}
