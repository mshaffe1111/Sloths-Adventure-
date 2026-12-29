/**
 * tapCoal — THE SLOW COAL HE TAPS BACK (ENG-W9FIRE; World 9): somebody out of sight rolls him a coal. It comes up to him in hops and waits an arm's length off, hopping on the spot, as a
 * dog's ball does. A tap sends it home, and it comes again. HOW he meets it is how it comes back: low along the ground, it comes low; out of the air, it comes high. Taken out of the air
 * before it has settled it is quicker each time, and a note higher; let it settle, and the next one is slow again; belted (a held punch, a kick) it goes far, there is a sniff and a wait, and then it comes again very gently. The last
 * few come down beside him, left or right, so he walks to them. THE LAMP IS A REAL THROW: a tap whose flight goes by over its bowl puts it in, be it the first; one that is a little too low knocks on it, and it swings. The last tap is a gift: it goes in
 * however he hits it. There it stays. It never costs a heart: walked into, it is hot, and he hops back.
 * Pure rules (no canvas, no engine, no stage): run by pieces/tapCoalPiece.ts, laid by direct/lay.ts Beat.tapCoals.
 */
export interface TapCoalRow {
  /** he plays about here (world x), on this floor */
  x: number; floor: number;
  /** the dark it comes out of, over the floor (px) */
  from: { x: number; up: number };
  /** taps till it stays in the lamp, and how many of the last ones come down beside him */
  n: number; beside: number;
  /** the lamp's bowl: where the last one stays; none: it is never the last (a toy that goes on) */
  lamp?: { x: number; up: number };
  /** [ENG-W5F] it never comes down, nor lies, further on than this (world x): lava beyond (drakeWall.ts) */
  ends?: number;
  /** a small spark hops out of the lamp when it burns and comes with him, to the mat here (littleSpark.ts) */
  mat?: number;
  /** the first coal he ever taps: it rolls right up to his foot and lies there, he looks down at it; and Dot says this if he has not hit it for so long: TAP.told (eight words at most) */
  tells?: string;
}

export const TAP = {
  r: 17,
  /** he is this near the place: the first one comes (px) */
  near: 240,
  /** the dark it comes out of is no further from the place than this: upright it is in the picture all the time (px) */
  seen: 300,
  /** it waits this far from his middle (px), and follows him no faster than this (px/s) */
  stand: 50, follow: 190,
  /** the very first (`tells`) comes this near, to his foot, and only stirs there: this high (px) */
  foot: 46, stirs: 3, /** ... Dot waits so long, from when it came down (s) */ told: 5,
  /** a swing counts this long after his thumb asked for it (s), and it is in reach this far before him, behind him, and from under his feet (further under them in the air, he strikes down) to over his head (px) */
  swing: 0.26, reach: 92, back: 58, low: -14, lowAir: -72, high: 128,
  /** its flight in: this long (s), this high over the straight line (px, and so much more by how high he sent it) */
  come: 0.8, arch: 46, archMore: 150,
  /** a rally gets quicker: from the second one met out of the air to the fourth, everything it does takes this share of its time (the lead, 12-25: 1.7 s from touch to touch, down to about 1.1 by the fifth; Easy 1.4) */
  quick: { normal: 0.56, easy: 0.7 },
  /** it lands this far short of him and hops the rest: how high (px) and how long each (s) */
  short: 96, hops: [[46, 0.34], [30, 0.28], [18, 0.22]] as ReadonlyArray<readonly [number, number]>,
  /** never behind the lamp's post, seen from where he plays: it comes down, and rests, this far before it (px) at the least */
  post: 36,
  /** on the spot: this high, this long */
  spot: [11, 0.26] as const,
  /** home: this long, this high; out of his jump it is a lob */
  home: 0.46, homeMore: 0.14, homeArch: 34, homeArchMore: 170,
  /** nobody there answers sooner (s) */
  rest: 0.22,
  /** belted: away this long, this high; a sniff this long after; and it comes this much later, this slowly */
  belt: 0.7, beltArch: 160, sniff: 0.75, sulk: 1.5, gentle: 1.5,
  /** beside him: this far (px), the side it begins on */
  beside: [118, -104, 132] as readonly number[],
  /** walked into: his middle this near (px) while it is this low; thrown back so (px/s); it does it again after (s) */
  touch: 27, touchUp: 46, hopUp: 260, hopBack: 190, cool: 0.7,
  /** into the lamp (s); a flight that goes over the bowl so little too low, or so much over it, falls in (px); lower than that, and no more than so much, it knocks on it (px) */
  intoLamp: 0.85, bowl: [-16, 36], rim: -70,
  /** hit out of his own jump: this high a lob at the least, and so much more by how high he is himself, up to so many px */
  loft: [0.5, 0.5, 100],
} as const;

export type CoalPhase = 'wait' | 'come' | 'hops' | 'spot' | 'home' | 'away' | 'lamp' | 'lit';
export type CoalEvent = 'rim' | 'comes' | 'lands' | 'hop' | 'settles' | 'tap' | 'belt' | 'home' | 'sniff' | 'lamp' | 'lit';
/** a flight or a hop: from a to b over T s, h px over the straight line at its middle */
export interface Arc { x0: number; y0: number; x1: number; y1: number; h: number; T: number }
export interface Coal {
  phase: CoalPhase; t: number; x: number; y: number;
  arc: Arc; hop: number;
  /** taps so far, taps out of the air in a row, how high he sent the last (0 low .. 1 a lob) */
  taps: number; run: number; loft: number;
  /** the last was belted: the next comes gently; the sniff has been heard */
  sulks: boolean; sniffed: boolean;
  /** how far off in the dark it is: 0 here, 1 at its far end (it is drawn smaller; it never leaves the picture) */
  far: number;
  /** which side of him it lies on, beside him or in front of him */
  side: -1 | 1; lies: boolean;
}
export const newCoal = (r: TapCoalRow): Coal => ({ phase: 'wait', t: 0, x: r.from.x, y: r.floor - r.from.up, arc: { x0: 0, y0: 0, x1: 0, y1: 0, h: 0, T: 1 }, hop: 0, taps: 0, run: 0, loft: 0, sulks: false, sniffed: false, far: 1, side: 1, lies: false });

const at = (a: Arc, t: number, out: Coal) => { const u = Math.min(1, t / a.T); out.x = a.x0 + (a.x1 - a.x0) * u; out.y = a.y0 + (a.y1 - a.y0) * u - 4 * a.h * u * (1 - u); };
const fly = (c: Coal, x1: number, y1: number, h: number, T: number) => { c.arc = { x0: c.x, y0: c.y, x1, y1, h, T }; c.t = 0; };
/** the share of its time everything takes now: 1, and less the longer they keep it in the air */
export const paceOf = (run: number, easy: boolean): number => 1 - (1 - (easy ? TAP.quick.easy : TAP.quick.normal)) * Math.max(0, Math.min(1, (run - 1) / 3));
/** is this one of the last, that come down beside him */
export const isBeside = (r: TapCoalRow, taps: number): boolean => !!r.lamp && taps >= r.n - r.beside && taps < r.n;
/** its bottom is this high over the floor */
export const coalUp = (c: Pick<Coal, 'y'>, floor: number): number => floor - c.y - TAP.r;

/** it sets off to where he is (`x`: his middle) */
function comes(c: Coal, r: TapCoalRow, x: number, easy: boolean) {
  c.lies = isBeside(r, c.taps);
  const off = c.lies ? TAP.beside[(c.taps - (r.n - r.beside)) % TAP.beside.length] : TAP.short;
  c.x = r.from.x; c.y = r.floor - r.from.up;
  // (the first finds him still running up to the place: it comes down ahead of the place, not behind him)
  const him = c.taps ? x : Math.max(x, r.x - 40), end = r.lamp ? r.lamp.x - TAP.post : r.ends ?? Infinity, to = him + off > end ? Math.min(him - Math.abs(off), end) : him + off;
  c.side = to < him ? -1 : 1;
  const T = c.sulks ? TAP.come * TAP.gentle : TAP.come * paceOf(c.run, easy) * (easy ? 1.08 : 1);
  fly(c, to, r.floor - TAP.r, c.sulks ? TAP.arch * 0.5 : TAP.arch + TAP.archMore * c.loft, T);
  c.phase = 'come'; c.hop = 0; c.sulks = false; c.sniffed = false;
}

/** is it where his fist gets it now? `dir`: the way he faces */
export function inReach(c: Coal, him: { x: number; y: number; facing: number; grounded: boolean }): boolean {
  if (c.phase !== 'come' && c.phase !== 'hops' && c.phase !== 'spot') return false;
  const ahead = (c.x - him.x) * (him.facing < 0 ? -1 : 1), up = him.y - c.y;
  return ahead < TAP.reach && ahead > -TAP.back && up > (him.grounded ? TAP.low : TAP.lowAir) && up < TAP.high;
}

/** where a tap sends it now: home, low or high, by how he met it (`loft`) */
const homeOf = (c: Coal, r: TapCoalRow, easy: boolean): Arc => ({ x0: c.x, y0: c.y, x1: r.from.x, y1: r.floor - r.from.up, h: TAP.homeArch + TAP.homeArchMore * c.loft, T: (TAP.home + TAP.homeMore * c.loft) * paceOf(c.run, easy) });
/** how far over the bowl that flight goes by (px, under it: less than 0); null: it never comes by there */
export function overBowl(a: Arc, r: TapCoalRow): number | null {
  const u = (r.lamp!.x - a.x0) / (a.x1 - a.x0);
  return u > 0.06 && u < 0.94 ? r.floor - r.lamp!.up - (a.y0 + (a.y1 - a.y0) * u - 4 * a.h * u * (1 - u)) : null;
}

/** WHERE IT WOULD GO BY THE LAMP if he tapped it now: how high over the ground there, and does it fall in; null: it is not his to hit now, or never comes by there. What he sees of it is one small light at the pole */
export function aimOf(c: Coal, r: TapCoalRow, him: { x: number; y: number; facing: number; grounded: boolean }, easy: boolean): { up: number; in: boolean } | null {
  if (!r.lamp || !inReach(c, him)) return null;
  const q: Coal = { ...c, run: c.phase !== 'spot' ? c.run + 1 : 0, loft: loftOf(c, r, him) }, by = overBowl(homeOf(q, r, easy), r);
  return by === null ? null : { up: r.lamp.up + by, in: by >= TAP.bowl[0] && by <= TAP.bowl[1] };
}
/** how high it was over the ground, or he: a tap from a jump is a lob */
const loftOf = (c: Coal, r: TapCoalRow, him: { y: number; grounded: boolean }): number => Math.max(0, Math.min(1, Math.max((coalUp(c, r.floor) - 14) / 74, him.grounded ? 0 : TAP.loft[0] + (TAP.loft[1] * Math.min(TAP.loft[2], r.floor - him.y)) / TAP.loft[2])));

/** one step. `him`: his middle, feet, and whether he stands; `hit`: a swing of his is live now, belted or not. Several things may happen in a step: `out` has them in order */
export function stepCoal(c: Coal, r: TapCoalRow, dt: number, him: { x: number; y: number; facing: number; grounded: boolean }, hit: 'tap' | 'belt' | null, easy: boolean, out: CoalEvent[]): void {
  out.length = 0;
  c.t += dt;
  if (c.phase === 'lit') return;
  { const u = c.arc.T ? Math.min(1, c.t / c.arc.T) : 1; c.far = c.phase === 'home' ? u * 0.6 : c.phase === 'away' ? (c.sulks ? u : 0.6) : c.phase === 'come' ? Math.max(0, c.far - dt * 2.2) : c.phase === 'wait' ? 0.6 : 0; }
  if (c.phase === 'wait') { if (Math.abs(him.x - r.x) < TAP.near) { comes(c, r, him.x, easy); out.push('comes'); } return; }
  if (hit && inReach(c, him)) {
    const air = c.phase !== 'spot';
    c.taps++;
    c.run = air ? c.run + 1 : 0;
    c.loft = loftOf(c, r, him);
    const thrown = homeOf(c, r, easy), by = hit === 'tap' && r.lamp ? overBowl(thrown, r) : null;
    if (r.lamp && (c.taps >= r.n || (by !== null && by >= TAP.bowl[0] && by <= TAP.bowl[1]))) { fly(c, r.lamp.x, r.floor - r.lamp.up, by === null ? 90 : 60 + Math.max(0, by) / 2, TAP.intoLamp * (by === null ? 1 : 0.8)); c.phase = 'lamp'; out.push('tap', 'lamp'); return; }
    if (hit === 'belt') { fly(c, r.from.x, r.floor - r.from.up - 40, TAP.beltArch, TAP.belt); c.phase = 'away'; c.sulks = true; c.loft = 0; c.run = 0; out.push('belt'); return; }
    fly(c, thrown.x1, thrown.y1, thrown.h, thrown.T);
    c.phase = 'home'; out.push('tap');
    if (by !== null && by >= TAP.rim && by < TAP.bowl[0]) out.push('rim');
    return;
  }
  switch (c.phase) {
    case 'come':
      at(c.arc, c.t, c);
      if (c.t >= c.arc.T) { out.push('lands'); hopOn(c, r, him.x, easy); }
      return;
    case 'hops': case 'spot':
      at(c.arc, c.t, c);
      if (c.t >= c.arc.T) { c.hop++; out.push(c.hop === TAP.hops.length ? 'settles' : 'hop'); if (c.hop >= TAP.hops.length) c.run = 0; hopOn(c, r, him.x, easy); }
      return;
    case 'home':
      at(c.arc, c.t, c);
      if (c.t >= c.arc.T) { c.phase = 'away'; c.t = 0; c.arc.T = 0; out.push('home'); }
      return;
    case 'away': {
      if (c.t < c.arc.T) at(c.arc, c.t, c);
      const left = c.t - c.arc.T;
      if (c.sulks && !c.sniffed && left >= TAP.sniff) { c.sniffed = true; out.push('sniff'); }
      if (left >= (c.sulks ? TAP.sulk : TAP.rest * paceOf(c.run, easy))) { comes(c, r, him.x, easy); out.push('comes'); }
      return;
    }
    case 'lamp':
      at(c.arc, c.t, c);
      if (c.t >= c.arc.T) { c.phase = 'lit'; c.x = c.arc.x1; c.y = c.arc.y1; out.push('lit'); }
  }
}

/** the next hop: toward his arm's length on its own side of him, or on the spot. One that lies beside him stays there, a while */
function hopOn(c: Coal, r: TapCoalRow, x: number, easy: boolean) {
  const first = !!r.tells && !c.taps, [h, T0] = c.hop < TAP.hops.length ? TAP.hops[c.hop] : first ? [TAP.stirs, TAP.spot[1]] as const : TAP.spot, stay = c.lies && c.hop < TAP.hops.length + 8, T = T0 * (c.hop < TAP.hops.length ? paceOf(c.run, easy) : 1);
  const off = first ? TAP.foot : TAP.stand, end = r.lamp ? r.lamp.x - TAP.post : r.ends ?? Infinity;
  // (he stands at the post: then on this side of him, and never beyond it)
  if (!stay) c.side = c.x < x || x + off > end ? -1 : 1;
  const want = stay ? c.x : Math.min(end, x + c.side * off), left = Math.max(1, TAP.hops.length - 1 - c.hop), most = TAP.follow * T, go = (want - c.x) / (c.hop < TAP.hops.length ? left : 1);
  c.phase = c.hop < TAP.hops.length ? 'hops' : 'spot';
  c.y = r.floor - TAP.r;
  fly(c, c.x + Math.max(-most, Math.min(most, go)), r.floor - TAP.r, h, T);
}

/** what is wrong with a row, in words */
export function tapCoalFaults(r: TapCoalRow, floors: ReadonlyArray<{ x0: number; x1: number; y: number }>): string[] {
  const out: string[] = [], say = (s: string) => out.push(`the coal he taps back, x ${Math.round(r.x)}: ${s}`), on = floors.find((q) => q.y === r.floor && q.x0 <= r.x - 200 && q.x1 >= r.x + 220);
  if (!on) say('it wants level floor from 200 before him to 220 past him');
  if (!(r.n >= 1) || r.beside < 0 || r.beside >= r.n) say(`${r.beside} of ${r.n} come down beside him: fewer than all`);
  if (r.from.x < r.x + 230 || r.from.x > r.x + TAP.seen) say(`it comes out of the dark 230 to ${TAP.seen} px off: further, and upright it is out of the picture`);
  if (r.mat !== undefined && (!r.lamp || r.mat < r.lamp.x + 200 || !on || on.x1 < r.mat + 60)) say('its spark goes from a lamp to a mat 200 px or more further on, on the same floor');
  if (r.tells !== undefined && r.tells.trim().split(/\s+/).length > 8) say('what Dot says of it: eight words at most');
  if (r.lamp && (r.lamp.up < 100 || Math.abs(r.lamp.x - r.x) > 330)) say('its lamp stands over his head, and in the picture');
  return out;
}
