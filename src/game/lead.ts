/**
 * lead — a little one he LEADS home at its own pace (3-9's blind cave salamander, ENG-39B B3; 3-9.md §6 beat 4). Pure: no engine, no canvas.
 *
 * One per row (direct/lay.ts Beat.leads: its id is its want's id, wants/types.ts 'ledHome'), so two are data only. It waits at its start
 * until he comes within `hear` px, level with it or on toward its home (it is blind: it hears him), then follows HIS trail (follow.ts's trail: it walks where he walked, never
 * climbs, never takes a drop deeper than `step`) at most `pace` px/s, `gap` px behind him. If he gets more than `leash` px ahead of it
 * (straight-line, Easy farther) it has lost him: it TURNS BACK and walks back along the trail toward its start, until he comes back within
 * `rejoin` px; then it follows again, from where it stands. Inside an active spore cloud (the caller says so: zones.ts) it DOZES where it
 * is until the cloud is gone. When it comes to its home x (its crack) it slips in: home for good, and its crack's light comes on (the
 * engine draws it and lights the dark there). A set-back (a lost heart, a splash) leaves every one not yet home WAITING where it is.
 */
import { airSpan, newTrail, record, trailAt, trailCap, type Trail, type TrailMode } from './follow.ts';

/** a level's row (direct/lay.ts Beat.leads) */
export interface LeadRow {
  /** its want's id (wants/types.ts: the want named by this id is calmed when it is home) */
  id: string;
  /** where it waits, and the floor it stands on */
  x: number;
  floor: number;
  /** its home: the x of its crack, on the ground the trail brings it to */
  home: number;
  /** its own pace and leash, each setting, over LEAD's */
  pace?: { normal: number; easy: number };
  leash?: { normal: number; easy: number };
}

/** the kit's numbers (3-9.md §6 beat 4: 110 px/s, turns back when he is 300 px ahead; Easy 450) */
export const LEAD = {
  pace: { normal: 110, easy: 110 },
  leash: { normal: 300, easy: 450 },
  /** it hears him this near (px) and starts to follow */
  hear: 200,
  /** turned back, it comes again when he is this near (px) */
  rejoin: 160,
  /** how far behind him it walks (px, along his trail): its 71 px body (its x its middle) clear of his feet, not under them */
  gap: 80,
  /** the deepest drop it follows him down (px): a step */
  step: 40,
  /** it is home within this of its home x (px) */
  homeTol: 6,
} as const;

export type LeadPhase = 'wait' | 'follow' | 'back' | 'doze' | 'home';

export interface Led {
  id: string;
  x: number;
  y: number;
  phase: LeadPhase;
  facing: 1 | -1;
  /** seconds in the phase */
  t: number;
  /** his trail it walks (from where it began to follow), and its place along it */
  trail: Trail | null;
  s: number;
  /** it turned back from here: walking back along the trail */
  start: { x: number; y: number };
  /** the phase a doze interrupted (follow or back) */
  was?: 'follow' | 'back';
}

export interface LeadHero {
  x: number;
  /** his feet */
  y: number;
  grounded: boolean;
  /** a climb, grab or ride (the trail waits at its foot) */
  held: boolean;
}

export interface LeadEvents {
  heard?: boolean;
  lost?: boolean;
  found?: boolean;
  dozed?: boolean;
  woke?: boolean;
  home?: boolean;
}

export const paceOf = (row: LeadRow, easy: boolean): number => (row.pace ?? LEAD.pace)[easy ? 'easy' : 'normal'];
export const leashOf = (row: LeadRow, easy: boolean): number => (row.leash ?? LEAD.leash)[easy ? 'easy' : 'normal'];

export function newLed(row: LeadRow): Led {
  return { id: row.id, x: row.x, y: row.floor, phase: 'wait', facing: row.home >= row.x ? 1 : -1, t: 0, trail: null, s: 0, start: { x: row.x, y: row.floor } };
}

const enter = (l: Led, phase: LeadPhase): void => {
  l.phase = phase;
  l.t = 0;
};

/** a fresh trail from where it stands to him: it follows from here */
function startTrail(l: Led, hero: LeadHero): void {
  l.trail = newTrail(l.x, l.y, LEAD.step);
  l.s = 0;
  record(l.trail, hero, hero.held ? 'hold' : 'walk');
}

/** one step. `doze`: it stands in an active spore cloud now (the caller reads the zones) */
export function stepLed(l: Led, row: LeadRow, hero: LeadHero, dt: number, easy: boolean, doze: boolean): LeadEvents {
  const ev: LeadEvents = {};
  l.t += dt;
  if (l.phase === 'home') return ev;
  const far = Math.hypot(hero.x - l.x, hero.y - l.y);
  // (his trail grows while it follows or has turned back: the way back is the way they came)
  if (l.trail && (l.phase === 'follow' || l.phase === 'doze' || l.phase === 'back')) record(l.trail, hero, hero.held ? 'hold' : 'walk');
  const dir = row.home >= row.x ? 1 : -1;
  if (l.phase === 'wait') {
    // (it hears him near, once he is level with it or on toward its home: it follows him, never walks back to meet him)
    if (far <= LEAD.hear && (hero.x - l.x) * dir >= 0) {
      startTrail(l, hero);
      enter(l, 'follow');
      ev.heard = true;
    }
    return ev;
  }
  if (doze && l.phase !== 'doze') {
    l.was = l.phase === 'back' ? 'back' : 'follow';
    enter(l, 'doze');
    ev.dozed = true;
    return ev;
  }
  if (l.phase === 'doze') {
    if (doze) return ev;
    enter(l, l.was ?? 'follow');
    ev.woke = true;
  }
  const pace = paceOf(row, easy) * dt;
  const t = l.trail!;
  const x0 = l.x;
  if (l.phase === 'follow') {
    if (far > leashOf(row, easy)) {
      enter(l, 'back');
      ev.lost = true;
      return ev;
    }
    // (he walked back toward it: the trail has looped; it follows from here, never round his loop)
    if (t.s - l.s > far * 1.5 + 80) startTrail(l, hero);
    const tr = l.trail!;
    const target = Math.min(tr.s - LEAD.gap, trailCap(tr) - (tr.held ? LEAD.gap : 0));
    let ns = l.s + Math.max(0, Math.min(pace, target - l.s));
    // (it never stops inside a hop of his: it finishes one at its pace, and waits at the take-off of one it cannot finish this step)
    const mid = airSpan(tr, l.s);
    if (mid && l.s > mid.from + 0.01) ns = Math.min(l.s + pace, mid.to, tr.s);
    else {
      const sp = airSpan(tr, ns);
      if (sp && ns < sp.to - 0.01 && ns - l.s < pace - 1e-6) ns = Math.max(l.s, sp.from);
    }
    l.s = ns;
    const q = trailAt(tr, l.s);
    l.x = q.x;
    l.y = q.y;
  } else if (l.phase === 'back') {
    if (far <= LEAD.rejoin) {
      startTrail(l, hero);
      enter(l, 'follow');
      ev.found = true;
      return ev;
    }
    l.s = Math.max(0, l.s - pace);
    const q = trailAt(t, l.s);
    l.x = q.x;
    l.y = q.y;
  }
  if (l.x !== x0) l.facing = l.x > x0 ? 1 : -1;
  // (home: it came to its crack's x, walking toward it)
  if ((l.x - row.home) * dir >= -LEAD.homeTol) {
    l.x = row.home;
    enter(l, 'home');
    ev.home = true;
  }
  return ev;
}

/** a set-back (a lost heart, a splash): every one not yet home stops where it is and WAITS there, listening, until he comes back within
 *  `hear` of it (never sent back to its start: what he did is kept) */
export function setBackLed(l: Led): void {
  if (l.phase === 'home') return;
  Object.assign(l, { phase: 'wait', t: 0, trail: null, s: 0, start: { x: l.x, y: l.y }, was: undefined });
}

/**
 * The builder's check: what is wrong with a row on its ground, in words (none = it may be laid). `floorAt(x)`: the y of the floor a
 * walker stands on at x (the nearest under `near`), or null. Its start and its home stand on floors, and the walk between them never
 * steps up or down more than LEAD.step (it never climbs and never takes a deeper drop), sampled every 16 px.
 */
export function leadFaults(row: LeadRow, floorAt: (x: number, near: number) => number | null): string[] {
  const bad: string[] = [];
  const pace = [row.pace?.normal, row.pace?.easy, row.leash?.normal, row.leash?.easy];
  if (pace.some((v) => v !== undefined && !(v > 0))) bad.push('its pace and leash are above 0');
  if (Math.abs(row.home - row.x) < 200) bad.push(`its home (x ${row.home}) is under 200 px from where it waits (x ${row.x})`);
  let y = floorAt(row.x, row.floor);
  if (y === null || Math.abs(y - row.floor) > 2) bad.push(`it waits at x ${row.x} on no floor at y ${row.floor}`);
  const dir = row.home >= row.x ? 1 : -1;
  for (let x = row.x; y !== null && (row.home - x) * dir > 0; x += dir * 16) {
    const ny = floorAt(Math.abs(row.home - x) < 16 ? row.home : x + dir * 16, y);
    if (ny === null || Math.abs(ny - y) > LEAD.step) {
      bad.push(`its walk home breaks near x ${Math.round(x)}: ${ny === null ? 'no floor' : `a ${Math.round(Math.abs(ny - y))} px step`} (it walks only steps of ${LEAD.step} px or less)`);
      break;
    }
    y = ny;
  }
  return bad;
}

/** the led one's body as a blow or a landing reads it (world px: its 71 px body, LEAD.gap's note, its x its middle, its feet at y; about 24
 *  tall with its gills): a punch on it or a landing on it is its want's wrong try (engine.ts; ENG-BAT job 4b) */
export const ledBox = (l: Pick<Led, 'x' | 'y'>): { x: number; y: number; w: number; h: number } => ({ x: l.x - 36, y: l.y - 24, w: 72, h: 24 });
