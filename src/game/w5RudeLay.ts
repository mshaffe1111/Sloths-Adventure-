/**
 * Laying World 5's rude pieces from a level's rows (ENG-W5G; w5Rude.ts the rules, w5RudePlay.ts the play). lay.ts's Beat takes these rows
 * and calls layRude once; rudeFaults refuses a bad placement (the maker THROWS). Pure data: no canvas, no engine.
 *
 * What the level check sees is what he can always do: a cloth is laid OPEN (he can always creep under it) unless a tug names it, then its bare
 * table is laid as the step it becomes; a drawer is laid out; a thirsty flower's cap is laid up (the butler waters it himself in the end).
 * W5RudePlay puts each one where its state says as the stage starts.
 */
import type { Collectible, Platform } from './types.ts';
import type { Trolley } from './w5Kit.ts';
import { FIND_BY_ID } from './finds.ts';
import { boughSpan, CAMP, CLOTH, CUP, drawerSpan, HALF, POUR, RAIL_POUR, rudeMoment, THIRST, TUG, type Cloth, type ClothTint, type Cupper, type NoteChair, type Pourer, type RudeRows, type Sleeper, type TagPot, type Thirsty, type Tug } from './w5Rude.ts';

/** the rows a beat may hold (lay.ts Beat). x and floor in world px; `floor` is the y of the floor's top */
export interface RudeBeat {
  /** A LONG TABLECLOTH: a table CLOTH.up high from x0 to x1; he ducks and creeps under it. `low`: the level hangs something close over it on
   *  purpose, so under is the only way */
  cloths?: Array<{ x0: number; x1: number; floor: number; id?: string; low?: true; /** a rose or a pale honey cloth (unset: white) */ tint?: ClothTint; /** (Cloth.told) the level says its lesson itself */ told?: true }>;
  /** THE BUTLERS: one who POURS (his spout keeps between x0 and x1; `perch` is the y of his bough, which the piece draws: lay no floor there; `stands`: his side of the spout, by default ahead of Pokey, the other where his range ends at a ledge), and one who offers a CUP in the
   *  path (`bow`: the last one, who bows). */
  butlers2?: Array<{ kind: 'pour'; x0: number; x1: number; floor: number; perch: number; stands?: 'left' | 'right'; start?: number; /** HOT TEA: caught, a heart on Normal */ hot?: true; /** he never pours on one who stands against the end of a table on his way (Pourer.ends) */ beside?: true; id?: string } | { /** A BUTLER OVER A TROLLEY'S RAIL: he pours on his own beat at `x`; ducked on the tray he is missed */ kind: 'railpour'; x: number; floor: number; perch: number; start?: number; hot?: true; id?: string } | { kind: 'cup'; x: number; floor: number; dir?: 'left' | 'right'; bow?: true; id?: string }>;
  /** A THIRSTY FLOWER inside a pouring butler's range: his pours water it, and it stands up as a bounce bloom */
  thirsty?: Array<{ x: number; floor: number; id?: string }>;
  /** DOT'S TUG: a ribbon on a chest's drawer (`x` its chest's middle; out on `side`, by default the side away from the spawn: toward the way on), or on a cloth's corner (`cloth` its id, `at` which end).
   *  `refuse`: she will not pull this one (`say` her line, else RUDE_LINES.refuse) */
  tugs?: Array<{ kind: 'drawer'; x: number; floor: number; side?: 'left' | 'right'; up?: number; refuse?: true; say?: string; id?: string } | { kind: 'cloth'; cloth: string; at?: 'left' | 'right'; refuse?: true; say?: string; id?: string }>;
  /** A WARM POT with a tag the game writes */
  tagPots?: Array<{ x: number; floor: number; tag: string }>;
  /** A SOLDIER ASLEEP in a soft chair; `note`: the EMPTY chair, holding that note (finds.ts id) under a pink bell */
  sleepers?: Array<{ x: number; floor: number; face?: 'left' | 'right'; chair?: 'pink' | 'lilac'; note?: string; /** with a note: he sits down in it as he comes to it (NoteChair.stop) */ stop?: true }>;
}

interface LayCtx {
  platforms: Platform[];
  pid(): number;
  /** lays a collectible and gives its id */
  pick(c: Omit<Collectible, 'id' | 'collected' | 'bobPhase'>): number;
  spawn: { x: number };
  waterY?: number;
}

export function layRude(beats: ReadonlyArray<RudeBeat & { name: string }>, ctx: LayCtx): RudeRows & { low?: Set<number> } {
  const cloths: Cloth[] = [], pourers: Pourer[] = [], thirsty: Thirsty[] = [], cuppers: Cupper[] = [], tugs: Tug[] = [];
  const tagPots: TagPot[] = [], sleepers: Sleeper[] = [], noteChairs: NoteChair[] = [];
  const low = new Set<number>(), beside = new Set<number>();
  const kit = (x: number, y: number, width: number, height: number, more: Partial<Platform> = {}): number => {
    const id = ctx.pid();
    ctx.platforms.push({ id, x, y, width, height, type: 'solid', style: 'log', art: 'kit', ...more } as Platform);
    return id;
  };
  const tugged = new Set(beats.flatMap((b) => (b.tugs ?? []).flatMap((g) => (g.kind === 'cloth' && !g.refuse ? [g.cloth] : []))));
  for (const b of beats) {
    for (const r of b.cloths ?? []) {
      const c: Cloth = { x0: r.x0, x1: r.x1, y: r.floor, ...(r.id ? { id: r.id } : {}), ...(r.tint ? { tint: r.tint } : {}), ...(r.told ? { told: true as const } : {}) };
      const step = !!r.id && tugged.has(r.id);
      c.soft = kit(r.x0, r.floor - CLOTH.up, r.x1 - r.x0, CLOTH.up, { soft: true, broken: true });
      c.bare = kit(r.x0, r.floor - CLOTH.up, r.x1 - r.x0, CLOTH.up, step ? {} : { broken: true });
      if (r.low) low.add(cloths.length);
      cloths.push(c);
    }
    for (const r of b.butlers2 ?? []) {
      if (r.kind === 'pour' && r.beside) beside.add(pourers.length);
      if (r.kind === 'pour') pourers.push({ x0: r.x0, x1: r.x1, y: r.floor, perch: r.perch, side: r.stands ? (r.stands === 'left' ? -1 : 1) : ctx.spawn.x <= r.x0 ? 1 : -1, ...(r.start !== undefined ? { start: r.start } : {}), ...(r.hot ? { hot: true } : {}), ...(r.id ? { id: r.id } : {}) });
      else if (r.kind === 'railpour') pourers.push({ x0: r.x, x1: r.x, y: r.floor, perch: r.perch, side: ctx.spawn.x <= r.x ? 1 : -1, rail: { fall: ctx.waterY !== undefined && ctx.waterY > r.floor ? ctx.waterY : r.floor + 300 }, ...(r.start !== undefined ? { start: r.start } : {}), ...(r.hot ? { hot: true } : {}), ...(r.id ? { id: r.id } : {}) });
      else cuppers.push({ x: r.x, y: r.floor, dir: r.dir ? (r.dir === 'left' ? -1 : 1) : ctx.spawn.x <= r.x ? -1 : 1, ...(r.bow ? { bow: true } : {}), ...(r.id ? { id: r.id } : {}) });
    }
    for (const r of b.thirsty ?? []) {
      thirsty.push({ x: r.x, y: r.floor, ...(r.id ? { id: r.id } : {}), bloom: kit(r.x - THIRST.w / 2, r.floor - THIRST.up, THIRST.w, THIRST.up - 4, { type: 'bouncy' }) });
    }
    for (const r of b.tagPots ?? []) tagPots.push({ x: r.x, y: r.floor, tag: r.tag });
    for (const r of b.sleepers ?? []) {
      const s: Sleeper = { x: r.x, y: r.floor, dir: r.face ? (r.face === 'left' ? -1 : 1) : ctx.spawn.x <= r.x ? -1 : 1, chair: r.chair ?? (sleepers.length % 2 ? 'lilac' : 'pink') };
      if (r.note === undefined) sleepers.push(s);
      else {
        if (FIND_BY_ID[r.note]?.kind !== 'note') throw new Error(`beat '${b.name}': the empty chair at ${r.x}: '${r.note}' is no note (finds.ts)`);
        noteChairs.push({ ...s, ...(r.stop ? { stop: true as const } : {}), note: ctx.pick({ type: 'find', findId: r.note, hidden: false, x: r.x, y: r.floor - 26 } as Omit<Collectible, 'id' | 'collected' | 'bobPhase'>) });
      }
    }
  }
  // (the tables on a pouring butler's way, in whichever beat they lie)
  for (const i of beside) {
    const b = pourers[i], ends = cloths.filter((c) => c.y === b.y).flatMap((c): Array<readonly [number, 1 | -1]> => [[c.x0, -1], [c.x1, 1]]).filter(([x]) => x > b.x0 - POUR.beside && x < b.x1 + POUR.beside);
    if (ends.length) b.ends = ends;
  }
  // (the tugs last: a cloth is named by its id, in whichever beat it lies)
  for (const b of beats) for (const r of b.tugs ?? []) {
    const more = { ...(r.refuse ? { refuse: true } : {}), ...(r.say ? { say: r.say } : {}), ...(r.id ? { id: r.id } : {}) };
    if (r.kind === 'cloth') {
      const k = cloths.findIndex((c) => c.id === r.cloth);
      if (k < 0) throw new Error(`beat '${b.name}': a tug on a cloth '${r.cloth}' the level does not lay`);
      const c = cloths[k], left = r.at ? r.at === 'left' : ctx.spawn.x <= c.x0;
      tugs.push({ kind: 'cloth', x: left ? c.x0 : c.x1, y: c.y, cloth: k, ...more });
      continue;
    }
    const g: Tug = { kind: 'drawer', x: r.x, y: r.floor, side: r.side ? (r.side === 'left' ? -1 : 1) : ctx.spawn.x <= r.x ? 1 : -1, up: r.up ?? TUG.up, ...more };
    const d = drawerSpan(g);
    // (the chest itself stands behind him: no floor on it, so its drawer is the step)
    // (one she will not pull is never a step: laid shut)
    g.step = kit(d.x0, r.floor - g.up!, d.x1 - d.x0, TUG.h, r.refuse ? { broken: true } : {});
    tugs.push(g);
  }
  const out: RudeRows & { low?: Set<number> } = {};
  if (cloths.length) out.cloths = cloths;
  if (pourers.length) out.pourers = pourers;
  if (thirsty.length) out.thirsty = thirsty;
  if (cuppers.length) out.cuppers = cuppers;
  if (tugs.length) out.tugs = tugs;
  if (tagPots.length) out.tagPots = tagPots;
  if (sleepers.length) out.sleepers = sleepers;
  if (noteChairs.length) out.noteChairs = noteChairs;
  if (low.size) out.low = low;
  return out;
}

/** his body's height for a ceiling (px; engine.ts Player.height): a gap this tall he walks through standing */
const BODY_H = 48;
/** the moments these rows publish (lay.ts Say.on) */
export const rudeMomentNames = (beats: readonly RudeBeat[]): string[] => beats.flatMap((b) => [
  ...[...(b.tugs ?? []), ...(b.thirsty ?? []), ...(b.butlers2 ?? []).filter((q) => q.kind === 'cup')].flatMap((q) => (q.id ? [rudeMoment(q.id)] : [])),
  ...((b.sleepers ?? []).some((q) => q.note) ? [rudeMoment('note')] : []),
]);
/** a tag's letters fit its painted blank */
export const TAG_MAX = 12;

/** what is wrong with where the rude pieces stand (none: they may be laid) */
export function rudeFaults(rows: RudeRows & { low?: Set<number>; way?: -1 | 1 }, platforms: readonly Platform[], flags: ReadonlyArray<{ x: number; y: number }>, others: { trolleys?: ReadonlyArray<Pick<Trolley, 'x0' | 'x1' | 'y' | 'rail' | 'body' | 'seatId'>>; width: number }): string[] {
  const out: string[] = [];
  const { cloths = [], pourers = [], thirsty = [], cuppers = [], tugs = [], tagPots = [], sleepers = [], noteChairs = [] } = rows;
  const own = new Set<number | undefined>([...cloths.flatMap((c) => [c.soft, c.bare]), ...thirsty.map((f) => f.bloom), ...tugs.map((g) => g.step)]);
  const world = platforms.filter((q) => !own.has(q.id) && !q.broken);
  /** a floor at `y` runs under all of a..b: 'ok', 'gap' or 'soft' */
  const floor = (a: number, b: number, y: number): 'ok' | 'gap' | 'soft' => {
    const under = world.filter((q) => q.type === 'solid' && Math.abs(q.y - y) < 1 && q.x < b && q.x + q.width > a);
    let x = a;
    for (const q of [...under].sort((p, r) => p.x - r.x)) if (q.x <= x + 0.5 && q.x + q.width > x) x = q.x + q.width;
    if (x < b - 0.5) return 'gap';
    return under.some((q) => q.soft) ? 'soft' : 'ok';
  };
  const bark = (at: string, a: number, b: number, y: number, what: string) => {
    const f = floor(a, b, y);
    if (f === 'gap') out.push(`${at}: ${what}: no floor at ${y} under all of ${a}..${b}`);
    if (f === 'soft') out.push(`${at}: ${what}: soft ground in ${a}..${b} (he would sit there)`);
  };
  /** something of the level's in the box a..b, y0..y1 (its floor's own top line excepted) */
  const block = (a: number, b: number, y0: number, y1: number) => world.find((q) => q.x < b && q.x + q.width > a && q.y < y1 - 1 && q.y + q.height > y0);
  const flagIn = (a: number, b: number, y: number) => flags.find((f) => f.x > a && f.x < b && Math.abs(f.y - y) < 4);
  for (const [i, c] of cloths.entries()) {
    const at = `the cloth at ${c.x0}..${c.x1}`;
    if (c.x1 - c.x0 < CLOTH.min) out.push(`${at}: ${c.x1 - c.x0} px long, shorter than ${CLOTH.min}`);
    bark(at, c.x0 - CLOTH.bark, c.x1 + CLOTH.bark, c.y, `it and ${CLOTH.bark} px past each mouth`);
    const over = block(c.x0, c.x1, c.y - CLOTH.up - (rows.low?.has(i) ? 0 : CLOTH.headroom), c.y);
    if (over) out.push(`${at}: the platform at ${over.x},${over.y} is in it or within ${CLOTH.headroom} px over its top (low: true if under is meant to be the only way)`);
    const lid = rows.low?.has(i) ? block(c.x0, c.x1, c.y - CLOTH.up - CLOTH.headroom, c.y - CLOTH.up) : undefined;
    if (rows.low?.has(i) && (!lid || lid.y + lid.height <= c.y - CLOTH.up - BODY_H)) out.push(`${at}: low, but he still fits over its top (nothing within ${BODY_H} px over it): under is not the only way`);
    const mouth = [block(c.x0 - CLOTH.bark, c.x0, c.y - 100, c.y), block(c.x1, c.x1 + CLOTH.bark, c.y - 100, c.y)].find(Boolean);
    if (mouth) out.push(`${at}: the platform at ${mouth.x},${mouth.y} stands in its mouth`);
    const f = flagIn(c.x0 - HALF - 40, c.x1 + HALF + 40, c.y);
    if (f) out.push(`${at}: a flag in it or at its mouth (${f.x}): a respawn could be inside the table`);
    for (const d of cloths.slice(i + 1)) if (Math.abs(d.y - c.y) < 1 && d.x0 < c.x1 + 2 * CLOTH.bark && d.x1 > c.x0 - 2 * CLOTH.bark) out.push(`${at}: the cloth at ${d.x0} is closer than ${2 * CLOTH.bark} px (a safe gap between them)`);
    const tr = others.trolleys?.find((t) => Math.abs(t.y - c.y) < 1 && t.x0 < c.x1 + CLOTH.bark && t.x1 > c.x0 - CLOTH.bark);
    if (tr) out.push(`${at}: a trolley's stretch (${tr.x0}..${tr.x1}) runs through it: it would roll through the table and onto him`);
  }
  for (const b of pourers) {
    if (b.rail) {
      const at = `the butler over the rail at ${b.x0}`, tr = others.trolleys?.find((t) => t.rail && Math.abs(t.y - b.y) < 1 && b.x0 > t.rail.x0 && b.x0 < t.rail.x1);
      const up = b.y - b.perch;
      if (!tr) { out.push(`${at}: over no trolley's rail (only there may a butler stand over a gap)`); continue; }
      const d = Math.min(b.x0 - tr.rail!.x0, tr.rail!.x1 - b.x0);
      if (d < RAIL_POUR.bank) out.push(`${at}: he pours ${d} px from a bank (${RAIL_POUR.bank} or more: his beat is read from the bank, and nobody waits in it)`);
      if (up < POUR.high[0] || up > POUR.high[1]) out.push(`${at}: his bough is ${up} px over the road (${POUR.high[0]} to ${POUR.high[1]})`);
      const bough = boughSpan(b), mid = world.find((q) => q.id !== tr.body && q.id !== tr.seatId && q.id !== tr.rail!.plank && q.x < bough.x1 && q.x + q.width > bough.x0 && q.y > b.perch - 110 && q.y < b.y - 1);
      if (mid) out.push(`${at}: the platform at ${mid.x},${mid.y} is where he stands or in the way of his pour`);
      if (pourers.some((q) => q !== b && q.rail && Math.abs(q.y - b.y) < 1 && Math.abs(q.x0 - b.x0) < RAIL_POUR.apart)) out.push(`${at}: another butler within ${RAIL_POUR.apart} px (he could not get up between them)`);
      continue;
    }
    const at = `the pouring butler at ${b.x0}..${b.x1}`;
    if (b.x1 - b.x0 < POUR.min) out.push(`${at}: his range is ${b.x1 - b.x0} px, shorter than ${POUR.min} (he could not be late)`);
    // (the side Pokey comes from: room to wait; the far side: room to stand clear, a ledge may stand there)
    const [l, m] = (rows.way ?? 1) > 0 ? [POUR.bark, POUR.clear] : [POUR.clear, POUR.bark];
    bark(at, b.x0 - l, b.x1 + m, b.y, `his range, ${POUR.bark} px before it and ${POUR.clear} past it, where no pour reaches`);
    const up = b.y - b.perch;
    if (up < POUR.high[0] || up > POUR.high[1]) out.push(`${at}: his bough is ${up} px over the road (${POUR.high[0]} to ${POUR.high[1]}: over Pokey on a cloth, and on a sideways phone's screen)`);
    const bough = boughSpan(b);
    const mid = world.find((q) => q.x < bough.x1 && q.x + q.width > bough.x0 && q.y > b.perch - 110 && q.y < b.y - 1);
    if (mid) out.push(`${at}: the platform at ${mid.x},${mid.y} is where he stands or in the way of his pour (his bough is his own: no floor there)`);
    const f = flagIn(b.x0 - POUR.bark, b.x1 + POUR.bark, b.y);
    if (f) out.push(`${at}: a flag (${f.x}) where he pours`);
  }
  for (const f of thirsty) {
    const at = `the thirsty flower at ${f.x}`;
    bark(at, f.x - THIRST.w, f.x + THIRST.w, f.y, 'it');
    if (!pourers.some((b) => Math.abs(b.y - f.y) < 1 && f.x >= b.x0 + THIRST.reach && f.x <= b.x1 - THIRST.reach)) out.push(`${at}: in no pouring butler's range (${THIRST.reach} px inside it, on his floor): nobody could water it`);
    if (cloths.some((c) => Math.abs(c.y - f.y) < 1 && f.x + THIRST.w / 2 + HALF * 2 > c.x0 && f.x - THIRST.w / 2 - HALF * 2 < c.x1)) out.push(`${at}: in a cloth or in its mouth`);
    if (flagIn(f.x - 60, f.x + 60, f.y)) out.push(`${at}: a flag on it`);
  }
  for (const b of cuppers) {
    const at = `the butler with the cup at ${b.x}`;
    bark(at, Math.min(b.x - CUP.past, b.x + b.dir * CUP.offer), Math.max(b.x + CUP.past, b.x + b.dir * CUP.offer), b.y, 'where he offers');
    if (cloths.some((c) => Math.abs(c.y - b.y) < 1 && b.x + 60 > c.x0 && b.x - 60 < c.x1)) out.push(`${at}: in a cloth`);
    if (pourers.some((q) => Math.abs(q.y - b.y) < 1 && b.x + b.dir * CUP.offer > q.x0 - 40 && b.x + b.dir * 60 < q.x1 + 40 && b.x > q.x0 - 40)) out.push(`${at}: he asks Pokey to stand still where a butler pours`);
    if (flagIn(b.x - 70, b.x + 70, b.y)) out.push(`${at}: a flag on him`);
  }
  for (const g of tugs) {
    if (g.kind !== 'drawer') continue;
    const at = `the drawer at ${g.x}`, d = drawerSpan(g), left = (g.side ?? -1) < 0;
    if (!(g.up! >= 40 && g.up! <= TUG.upMax)) out.push(`${at}: its step is ${g.up} px up (40 to ${TUG.upMax}: one plain hop)`);
    bark(at, left ? d.x0 - TUG.bark : g.x - TUG.chestW / 2, left ? g.x + TUG.chestW / 2 : d.x1 + TUG.bark, g.y, `it, its chest and ${TUG.bark} px past it (where he is eased to)`);
    const q = block(left ? d.x0 - TUG.bark : g.x - TUG.chestW / 2, left ? g.x + TUG.chestW / 2 : d.x1 + TUG.bark, g.y - TUG.chestH, g.y);
    if (q) out.push(`${at}: the platform at ${q.x},${q.y} is in it or in the way of its drawer`);
    if (flagIn(d.x0 - HALF, d.x1 + HALF, g.y)) out.push(`${at}: a flag where the drawer comes out: it would come out onto him`);
  }
  for (const p of tagPots) {
    if (floor(p.x - 30, p.x + 30, p.y) === 'gap') out.push(`the tagged pot at ${p.x}: no floor under it`);
    if (!p.tag.trim() || p.tag.length > TAG_MAX) out.push(`the tagged pot at ${p.x}: its tag '${p.tag}' is empty or over ${TAG_MAX} letters`);
  }
  for (const s of sleepers) if (floor(s.x - CAMP.w / 2, s.x + CAMP.w / 2, s.y) === 'gap') out.push(`the sleeper at ${s.x}: no floor under his chair`);
  for (const s of noteChairs) bark(`the empty chair at ${s.x}`, s.x - CAMP.reach, s.x + CAMP.reach, s.y, 'where he stands by it');
  if (noteChairs.length > 1) out.push(`${noteChairs.length} empty chairs with a note (one a level)`);
  return out;
}
