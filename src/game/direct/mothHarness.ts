/**
 * 8-5 "NEXT BRANCH" in gray (ENG-W5F; the lead's picks of 12-24): DEV only, in no world's list. A toy HARNESS (generalitycheck.ts exempts *Harness.ts): it names its id.
 *  1 THE FIRST GAP   wide, its far bank higher than any double jump: one moth, one bud, which tells him when.
 *  1b BRING HER ALONG  in the whole toy only, and as an entry of its own: ALONG_WAY.
 *  2b MOTHS GO TO LIGHT  after the stairs, in the whole toy, and as an entry of its own: LIGHT_WAY.
 *  2 NOW SHE GRABS HIM  a cliff too high for anything. The second bud shuts over her; he stands on it, his flick bursts it, and she lifts him up the whole cliff: the one time he does not use her.
 *  3 THE LAST GAP    four kicks on one moth over uneven buds. From the third grab she has had enough: she turns her back and drifts the other way; the third bud stands beside her, opens as she turns, and stays
 *                    open till she is past it. Over, she comes down beside him, looks at him, and he says sorry once more. Then she goes.
 *  4 NO MOTH IS LEFT only the great moon, much too near.
 */
import type { MothRow } from '../moth.ts';
import type { Beat, DirectLayout, Floor, Setting } from './lay.ts';

export const MOTH_TOY = '8-95';
/** the same in its paint (mothPaintLayout): a number of its own, so the gray one stays gray */
export const MOTH_PAINT_TOY = '8-96';
/** the first bank's end; her line over a bank, and where she waits past its edge; how deep her buds stand under her line */
export const MOTH_ROW = { edge: 900, line: 128, waits: 150, deep: 250, bank: 430, /** before the last gap: room for the look at it */ look: 640 } as const;
export const FIRST_GAP = { gap: 700, /** so high that nobody gets over without her flower, the leaf held or not (DIRECT-55) */ up: 230, line: 214, waits: 140, bud: 170, near: 50, /** the last push has its light too: a bud so far before the ledge */ home: 100, homeNear: 46, /** ... and it throws her back a little, never into the rock */ homeOn: -60, /** so long she can hold him here (s) */ holds: 1.8 } as const;
export const STAIRS = { first: 150, every: 230, rise: 50, on: 130, n: 2, near: 54, gap: 650, up: 460, /** one petal beside the way up, on the side away from the cliff: how far beside, how high */ petal: [56, 430], /** from the cliff's top on up into the open sky (px; the lead, 12-26) */ sky: 520 } as const;
/** each bud: how far on from where she waits, how much lower than the rest, how far on it throws her */
export const LAST_GAP = { gap: 1130, /** the far bank so much lower */ down: 60, enough: 3, holds: 1.8, buds: [{ at: 110, low: 0, on: 200 }, { at: 440, low: 60, on: 250, near: 36 }, { at: 610, low: 80, on: 140, near: 50, stays: true }, { at: 750, low: 20, on: 110, near: 36 }, /** the last push's light */ { at: 872, low: 60, on: 90, near: 46 }] } as const;
/** THE WAY OUT, in the whole toy: she sets him down so far on from where she hung and so high over that bank; the bank begins so far before it and ends so far past it; its door */
export const HOME_BANK = { on: 1650, up: 90, before: 240, past: 900, door: 740 } as const;
export const GREAT_MOON = { off: 262, up: 132, r: 150, /** the stage goes on so far past the last bank: the view must be able to stay with them to the end */ sky: 1600 } as const;

const down = (x0: number, x1: number, y: number, H: number): Floor => ({ x0, x1, y, style: 'moss_stone', thin: H - y });
const firstMoth = (a: number, b: number, F: number): MothRow => { const y = F - FIRST_GAP.line, x = a + FIRST_GAP.waits; return { x, y, x1: b - 40, buds: [{ x: x + FIRST_GAP.bud, y: y + MOTH_ROW.deep, on: 150, near: FIRST_GAP.near, tells: true }, { x: b - FIRST_GAP.home, y: y + MOTH_ROW.deep, on: FIRST_GAP.homeOn, near: FIRST_GAP.homeNear, tells: true }], holds: FIRST_GAP.holds, free: true }; };
const stairsMoth = (a: number, b: number, F: number): MothRow => { const S = STAIRS, y = F - MOTH_ROW.line, x = a + MOTH_ROW.waits; return { x, y, x1: b - 40, buds: Array.from({ length: S.n }, (_, k) => ({ x: x + S.first + k * S.every, y: y + MOTH_ROW.deep - k * S.rise, on: S.on, rise: S.rise, near: S.near, ...(k === S.n - 1 ? { shuts: true as const } : { tells: true as const }) })),
  lift: { x: b + 120, y: F - S.up, ...(S.sky ? { sky: S.sky } : {}), petals: [{ x: x + S.first + (S.n - 1) * S.every - S.petal[0], y: F - S.petal[1] }] } }; };
const lastMoth = (a: number, b: number, F: number): MothRow => { const y = F - MOTH_ROW.line, x = a + MOTH_ROW.waits; return { x, y, x1: b - 40, enough: LAST_GAP.enough, holds: LAST_GAP.holds, parts: true, shows: true, free: true, buds: LAST_GAP.buds.map((q) => ({ x: x + q.at, y: y + MOTH_ROW.deep + q.low, on: q.on, ...('near' in q ? { near: q.near } : {}), ...('stays' in q ? { stays: true as const } : {}) })) }; };

/** BRING HER ALONG (idea 1, a trial of its own; pieces/alongPiece.ts): she hovers over the first bank; a gap to walk over; a low log; a gap that nobody gets over without her: `gap` wide, `up` higher */
export const ALONG_WAY = { edge: 860, she: 520, first: 200, bank: 1130, log: [560, 660, 44], /** the firefly comes as he is so far on the bank with her; the middle of its rounds: over the log (flyChase.ts) */ chase: { from: 250, mid: 610 }, gap: 440, up: 150, end: 620, /** two petals (from the edge before them; over that floor), higher than his own two hops: over the firefly's rounds (from the bank's beginning), a push off her near the top of either has it; over the last gap the push that brings him over, a little early */ petals: { first: [610, 592], last: [365, 315] } } as const;
export type MothPart = 'whole' | 'first' | 'stairs' | 'last' | 'along' | 'light' | 'throw' | 'way' | 'quiet' | 'fly';
/** MOTHS GO TO LIGHT (pieces/mothLightPiece.ts): each gap has its lamps: how far on from the edge, how high over the floor, how far round; the ledge past it: how far from the edge, how much higher. The second has a
 *  petal: a little early he has it; over the third hang two, and she goes round the last one the other way */
export const LIGHT_WAY = { edge: 760, waits: [-40, 128], bank: 560, gaps: [
  { lamps: [{ on: 270, up: 225, r: 122 }], gap: 450, high: 100 },
  { lamps: [{ on: 270, up: 225, r: 122 }], gap: 450, high: 100, petal: [315, 395] },
  { lamps: [{ on: 230, up: 225, r: 118 }, { on: 550, up: 225, r: 122, dir: -1, after: true }], gap: 750, high: 100 },
  // LAMP, FLOWER, LAMP (the lead, 12-26): the second jar is dark till the flower throws her up to it
  { lamps: [{ on: 230, up: 235, r: 118 }, { on: 870, up: 245, r: 122, dir: -1, after: true, flower: [625, 30, 56, 120] }], gap: 1070, high: 100 }] } as const;
/** HE THROWS THE LIGHT (a trial by itself; pieces/mothLightPiece.ts THROW): the jar hangs so far back from the edge and so high; she sulks so far back and so high over the bank: that high she passes over him. The first is
 *  wide open to a miss, the second higher */
export const THROW_WAY = { edge: 900, bank: 700, gaps: [{ lamps: [{ on: 235, up: 265, r: 118, jar: [150, 60, 106], waits: [-310, 175] }], gap: 412, high: 138 }, { lamps: [{ on: 240, up: 270, r: 118, jar: [150, 60, 94], waits: [-275, 184] }], gap: 418, high: 138 },
  // (the third is a cliff, too high for his two hops: the hook hangs over HIS bank, she sulks up on the cliff, and comes down toward him, to the foot of the light)
  { lamps: [{ on: -186, up: 328, r: 122, foot: true, jar: [360, 60, 96], waits: [120, 330] }], gap: 0, high: 205 }] } as const;
/** THE LIGHT FLIES AWAY (pieces/mothFlyPiece.ts): she waits so far before the edge and so high; the far ledge is so far off and so much higher; the bank he comes from is so wide, in the whole toy (its jar is the last he threw) */
export const FLY_WAY = { waits: [-30, 128], gap: 440, high: 90, bank: 620, jar: [-300, 190], edge: 900, /** the ledge is an island so wide, the firefly rests so far on it and so high; from there the second flight: its far ledge */ island: 330, rests: [215, 26], next: { gap: 345, high: 90 } } as const;
const flyRow = (edge: number, F: number, jar: { x: number; y: number }, second = false): MothRow => { const W = FLY_WAY, S = second ? W.next : W, x = edge + W.waits[0], y = F - W.waits[1], ledge = edge + S.gap, top = F - S.high; return { x, y, x1: ledge - 100, buds: [], fly: { jar, x, y, ledge, top, ...(second ? { second: true as const } : { rests: { x: ledge + W.rests[0], y: top - W.rests[1] } }) } }; };
/** both flights, from where their bank ends (`edge`) on floor F: the island and the last bank, `end` wide */
const flights = (edge: number, F: number, H: number, end: number, jar: { x: number; y: number }): { rows: MothRow[]; beats: Beat[]; x: number; F: number } => { const W = FLY_WAY, a = flyRow(edge, F, jar), i0 = a.fly!.ledge, i1 = i0 + W.island, Fi = a.fly!.top, b = flyRow(i1, Fi, a.fly!.rests!, true), l = b.fly!.ledge, Fl = b.fly!.top;
  return { rows: [a, b], x: l + end, F: Fl, beats: [{ name: 'the island', x0: i0, x1: l, floors: [down(i0, i1, Fi, H)], flags: [{ x: i0 + 110, floor: Fi }] }, { name: 'the light has flown', x0: l, x1: l + end, floors: [down(l, l + end, Fl, H)], flags: [{ x: l + 130, floor: Fl }] }] }; };
/** its two gaps and the log, from where its first bank ends (`edge`) on floor F; its last bank reaches to `end` */
function alongRun(edge: number, F: number, H: number, end: number): { beats: Beat[]; row: MothRow; b2: number; F2: number } {
  const A = ALONG_WAY, o = edge - A.edge, b1 = edge + A.first, e1 = b1 + A.bank, b2 = e1 + A.gap, F2 = F - A.up, log: Floor = { x0: b1 + A.log[0], x1: b1 + A.log[1], y: F - A.log[2], style: 'moss_stone', thin: A.log[2] };
  return { b2, F2, beats: [{ name: 'the log', x0: b1, x1: b2, floors: [down(b1, e1, F, H), log], flags: [{ x: b1 + 150, floor: F }] }, { name: 'over', x0: b2, x1: b2 + end, floors: [down(b2, b2 + end, F2, H)], flags: [{ x: b2 + 200, floor: F2 }] }],
    row: { x: o + A.she, y: F - 128, x1: b2, buds: [], along: true, chase: { from: b1 + A.chase.from, mid: b1 + A.chase.mid, floor: F, petal: 0 }, petals: [{ x: b1 + A.petals.first[0], y: F - A.petals.first[1] }, { x: e1 + A.petals.last[0], y: F - A.petals.last[1] }] } };
}
/** the lamps' gaps, from where the bank before them ends (`edge`) on floor F; the last bank is `end` wide */
interface Lamps { bank: number; gaps: ReadonlyArray<{ gap: number; high: number; petal?: readonly number[]; lamps: ReadonlyArray<{ on: number; up: number; r: number; dir?: -1; after?: true; flower?: readonly number[]; foot?: true; jar?: readonly number[]; waits?: readonly number[] }> }> }
function lightRun(edge: number, F: number, H: number, end: number, L: Lamps = LIGHT_WAY): { beats: Beat[]; row: MothRow; x: number; F: number } {
  const beats: Beat[] = [], lamps: NonNullable<MothRow['lamps']>[number][] = [], petals: Array<{ x: number; y: number }> = [];
  let e = edge, b = edge;
  L.gaps.forEach((q, k) => {
    for (const z of q.lamps) lamps.push({ x: e + z.on, y: F - z.up, r: z.r, waits: { x: e + (z.waits ?? LIGHT_WAY.waits)[0], y: F - (z.waits ?? LIGHT_WAY.waits)[1] }, ...(z.dir ? { dir: z.dir } : {}), ...(z.after ? { after: z.after } : {}), ...(z.flower ? { flower: { x: e + z.flower[0], y: F + z.flower[1], near: z.flower[2], on: z.flower[3], tells: true as const } } : {}), ...(z.foot ? { foot: z.foot } : {}), until: e + q.gap - 18, ...(z.jar ? { jar: { x: e - z.jar[0], y: F - z.jar[1], near: z.jar[2] } } : {}) });
    if (q.petal) petals.push({ x: e + q.petal[0], y: F - q.petal[1] });
    b = e + q.gap; F -= q.high; e = b + (k === L.gaps.length - 1 ? end : L.bank);
    if (beats.length) beats[beats.length - 1].x1 = b;
    beats.push({ name: `past the lamps, ${k + 1}`, x0: b, x1: e, floors: [down(b, e, F, H)], flags: [{ x: k === L.gaps.length - 1 ? e - 160 : b + 140, floor: F }] });
  });
  return { beats, x: e, F, row: { x: lamps[0].waits.x, y: lamps[0].waits.y, x1: b - 40, buds: [], lamps, petals, /** (in the dark, from lamp to flower) */ holds: 2.6 } };
}
function lightLayout(L: Lamps & { edge: number } = LIGHT_WAY): DirectLayout {
  const edge = L.edge, F = 1700, H = F + 620, R = lightRun(edge, F, H, MOTH_ROW.look, L);
  return { width: R.x, height: H, spawn: { x: 200, floor: F }, exit: { x: R.x - 100, floor: R.F }, gray: 'night', shrineQuiet: true, fall: 'heart', moths: [R.row], beats: [{ name: 'the bank', x0: 0, x1: R.beats[0].x0, floors: [down(0, edge, F, H)], flags: [{ x: 330, floor: F }] }, ...R.beats] };
}
function alongLayout(): DirectLayout {
  const A = ALONG_WAY, F = 1300, H = F + 620, R = alongRun(A.edge, F, H, A.end), width = R.b2 + A.end;
  return { width, height: H, spawn: { x: 200, floor: F }, exit: { x: width - 90, floor: R.F2 }, gray: 'night', shrineQuiet: true, fall: 'heart', moths: [R.row],
    beats: [{ name: 'the bank', x0: 0, x1: A.edge + A.first, floors: [down(0, A.edge, F, H)], flags: [{ x: 330, floor: F }] }, ...R.beats] };
}
/** THE WAY IN (pieces/mothMeetPiece.ts): a dark wood; three great roots, each a hop higher than the last (from, how high over its floor), solid, so that nobody walks on under them into the dark; the trunk at `out`, up to the roof itself: nowhere in its leaves can he stand (DIRECT-55); up through its leaves; on its roof she sits on her flower, so far before a bank that is
 *  too high for his own two hops */
export const WAY_IN = { roots: [[560, 92], [790, 184], [1010, 276]], /** the last step like the others: one hop (DIRECT-55) */ roof: 368, out: 1230, she: 470, /** so near that who runs on to the bank stands under her */ before: 62, bank: 236, end: 620 } as const;
function wayRun(F: number, H: number): { beats: Beat[]; row: MothRow; x: number; F: number } {
  const W = WAY_IN, roof = F - W.roof, top = roof - W.bank, sx = W.out + W.she, wall = sx + W.before;
  return { x: wall, F: top, row: { x: sx, y: roof - 120, x1: wall, buds: [], meets: { gleam: 330, x0: -200, x1: wall, floor: F, roof, top, light: { x: W.roots[2][0] + 110, y: F - W.roots[2][1], half: 110 }, goes: { x: wall + 520, y: top - 210 } } },
    beats: [{ name: 'the wood', x0: 0, x1: wall, floors: [down(0, W.roots[0][0], F, H), ...W.roots.map(([x0, up], k) => down(x0, W.roots[k + 1]?.[0] ?? W.out, F - up, H)), down(W.out, wall, roof, H), { x0: 0, x1: wall, y: roof, style: 'moss_stone', thin: 40 }], flags: [] }] }; // (nothing can be lost in here)
}
function wayLayout(): DirectLayout {
  const F = 1700, H = F + 400, R = wayRun(F, H), width = R.x + WAY_IN.end;
  return { width, height: H, spawn: { x: 200, floor: F }, exit: { x: width - 90, floor: R.F }, gray: 'night', shrineQuiet: true, fall: 'heart', moths: [R.row], beats: [...R.beats, { name: 'on the bank', x0: R.x, x1: width, floors: [down(R.x, width, R.F, H)], flags: [{ x: R.x + 200, floor: R.F }] }] };
}
/** THE QUIET PLACE (pieces/mothQuietPiece.ts): so wide; the old trunk, she, and the great bough with ferns on it, where no hop reaches (from its near end; how high); World 8's keepsake lies in them (finds.ts: "Crouch beside a fern") */
export const QUIET_PLACE = { /** the hunters' net, tied shut with a bow: the first thing he comes to, and well apart from the keepsake */ net: 130, wide: 1330, trunk: 480, she: 1190, bough: [440, 710, 420], ferns: 600, /** a stump to hop over, on the way on to her (from, to, how high) */ stump: [640, 718, 72] } as const;
/** in the whole toy: so far on from the cliff's edge, where she has set him down */
const QUIET_AT = 200;
const quietRow = (x: number, F: number): MothRow => { const P = QUIET_PLACE; return { x: x + P.she, y: F - 36, x1: x + P.wide - 60, buds: [], quiet: { x0: x + 60, x1: x + P.wide, floor: F, net: x + P.net, trunk: x + P.trunk, bough: { x0: x + P.bough[0], x1: x + P.bough[1], y: F - P.bough[2] }, ferns: x + P.ferns, top: F - P.bough[2] - 120 - 80 } }; };
const quietBough = (x: number, F: number): Floor => { const P = QUIET_PLACE; return { x0: x + P.bough[0], x1: x + P.bough[1], y: F - P.bough[2], style: 'branch', thin: 30 }; };
const quietStump = (x: number, F: number): Floor => { const S = QUIET_PLACE.stump; return { x0: x + S[0], x1: x + S[1], y: F - S[2], style: 'moss_stone', thin: S[2] }; };
const quietFind = (x: number, F: number) => ({ id: 'w8_keepsake', wordUp: 46, x: x + QUIET_PLACE.ferns, floor: F - QUIET_PLACE.bough[2] });
function quietLayout(): DirectLayout {
  const F = 1300, H = F + 500, at = 160, width = at + QUIET_PLACE.wide + 420;
  return { width, height: H, spawn: { x: 200, floor: F }, exit: { x: width - 90, floor: F }, gray: 'night', shrineQuiet: true, fall: 'heart', moths: [quietRow(at, F)], beats: [{ name: 'the quiet place', x0: 0, x1: width, floors: [down(0, width, F, H), quietBough(at, F), quietStump(at, F)], finds: [quietFind(at, F)], flags: [{ x: 110, floor: F }] }] };
}
export function mothLayout(part: MothPart, _s: Setting): DirectLayout {
  if (part === 'way') return wayLayout();
  if (part === 'quiet') return quietLayout();
  if (part === 'along') return alongLayout();
  if (part === 'light') return lightLayout();
  if (part === 'throw') return lightLayout(THROW_WAY);
  if (part === 'fly') {
    const W = FLY_WAY, F = 1300, H = F + 620, R = flights(W.edge, F, H, 620, { x: W.edge + W.jar[0], y: F - W.jar[1] }); return { width: R.x, height: H, spawn: { x: 200, floor: F }, exit: { x: R.x - 90, floor: R.F }, gray: 'night', shrineQuiet: true, fall: 'heart', moths: R.rows,
      beats: [{ name: 'the bank', x0: 0, x1: R.beats[0].x0, floors: [down(0, W.edge, F, H)], flags: [{ x: 330, floor: F }] }, ...R.beats] };
  }
  // (the whole begins in the wood, so much lower)
  const W0 = WAY_IN.roof + WAY_IN.bank, F0 = part === 'whole' ? 3300 : part === 'last' ? 2000 : 1700, H = F0 + (part === 'whole' ? W0 : 0) + 560, beats: Beat[] = [], moths: MothRow[] = [], way = part === 'whole' ? wayRun(F0 + W0, H) : null, from = way ? way.x : 0;
  if (way) { beats.push(...way.beats); moths.push(way.row); }
  let x: number = from + (way ? MOTH_ROW.edge - 120 : MOTH_ROW.edge), F = F0;
  const beat = (name: string, x0: number, x1: number, y: number, flag: number) => beats.push({ name, x0, x1, floors: [down(x0, x1, y, H)], flags: [{ x: flag, floor: y }] });
  beat('the bank', from, x, F, from + 330);
  /** a gap, and the bank past it */
  const gap = (name: string, wide: number, up: number, moth: (a: number, b: number, F: number) => MothRow, bank: number = MOTH_ROW.bank) => { const a = x, b = a + wide; moths.push(moth(a, b, F)); F -= up; x = b + bank; beats[beats.length - 1].x1 = b; beat(name, b, x, F, b + (moths[moths.length - 1].parts || moths[moths.length - 1].lift ? (part === 'whole' ? 180 : 300) /* (well before the hunters' net) */ : 150)); };
  if (part === 'whole' || part === 'first') gap('over the first gap', FIRST_GAP.gap, FIRST_GAP.up, firstMoth, part === 'whole' ? ALONG_WAY.edge - 160 : MOTH_ROW.bank);
  // (and there he brings her along: one moth all through, pieces/oneMothPiece.ts)
  if (part === 'whole') { const R = alongRun(x, F, H, MOTH_ROW.bank); beats[beats.length - 1].x1 = R.beats[0].x0; beats.push(...R.beats); moths.push(R.row); F = R.F2; x = R.b2 + MOTH_ROW.bank; }
  if (part === 'whole' || part === 'stairs') gap('up the stairs', STAIRS.gap, STAIRS.up, stairsMoth, part === 'whole' ? QUIET_AT + QUIET_PLACE.wide + 260 : MOTH_ROW.bank);
  // (up there it is quiet)
  if (part === 'whole') { const at = x - QUIET_PLACE.wide - 260, b = beats[beats.length - 1]; moths.push(quietRow(at, F)); b.floors!.push(quietBough(at, F), quietStump(at, F)); b.finds = [quietFind(at, F)]; }
  // (she forgets him over a light: pieces/mothLightPiece.ts)
  if (part === 'whole') { const R = lightRun(x, F, H, MOTH_ROW.look); beats[beats.length - 1].x1 = R.beats[0].x0; beats.push(...R.beats); moths.push(R.row); F = R.F; x = R.x; }
  if (part === 'whole' || part === 'last') gap('no moth is left', LAST_GAP.gap, -LAST_GAP.down, lastMoth, part === 'whole' ? THROW_WAY.bank : MOTH_ROW.bank);
  // (and then he tricks her with a light he throws himself; and only then he says he is sorry, on a bank that is a part of its own)
  if (part === 'whole') {
    moths[moths.length - 1] = { ...moths[moths.length - 1], parts: undefined };
    const R = lightRun(x, F, H, FLY_WAY.bank, THROW_WAY); beats[beats.length - 1].x1 = R.beats[0].x0; beats.push(...R.beats); F = R.F; x = R.x;
    // (and that light was a firefly: its jar springs open)
    { const L = R.row.lamps!, last = L[L.length - 1]; moths.push({ ...R.row, lamps: [...L.slice(0, -1), { ...last, opens: true as const }] }); beats[beats.length - 1].flags = [{ x: R.x - FLY_WAY.bank + 150, floor: R.F }]; const Z = flights(x, F, H, MOTH_ROW.bank, { x: last.x, y: last.y }); beats[beats.length - 1].x1 = Z.beats[0].x0; beats.push(...Z.beats); moths.push(...Z.rows); F = Z.F; x = Z.x; }
    moths.push({ x: x - 200, y: F - 220, x1: x, buds: [], parts: true, ends: true });
  }
  const moon = part === 'whole' || part === 'last', width = x + (moon ? GREAT_MOON.sky : 60);
  beats[beats.length - 1].x1 = width;
  if (part === 'whole') {
    // (and there is a door again: the way out)
    const B = HOME_BANK, great = { x: x + GREAT_MOON.off, y: F - GREAT_MOON.up, r: GREAT_MOON.r }, lands = { x: great.x + B.on, y: F - B.up }, x0 = lands.x - B.before, x1 = lands.x + B.past;
    beats[beats.length - 1].x1 = x0; beats.push({ name: 'the way out', x0, x1, floors: [down(x0, x1, lands.y, H)], flags: [{ x: lands.x + 330, floor: lands.y }] });
    return { width: x1, height: H, spawn: { x: 200, floor: F0 + W0 }, exit: { x: lands.x + B.door, floor: lands.y }, gray: 'night', shrineQuiet: true, fall: 'heart', beats, moths, greatMoth: { ...great, lands } };
  }
  return { width, height: H, spawn: { x: 200, floor: way ? F0 + W0 : F0 }, exit: { x: moon ? width - 120 : x - 60, floor: F }, // (the level's wall stands at it: past the moon)
    gray: 'night', shrineQuiet: true, fall: 'heart', beats, moths, ...(moon ? { endsSelf: true as const, greatMoth: { x: x + GREAT_MOON.off, y: F - GREAT_MOON.up, r: GREAT_MOON.r } } : {}) };
}
/** 8-5 IN ITS PAINT (ART-W6, a trial): World 8's boughs, the starry night with no moon in it */
export const mothPaintLayout = (part: MothPart, s: Setting): DirectLayout => { const { gray: _gray, ...l } = mothLayout(part, s); return { ...l, /* (upright the edge's shade the right way round: the moon was gray) */ lean: true as const, clearNight: true as const, beats: l.beats.map((b) => ({ ...b, /* (the wood's roof is its leaves, and the low log on the walk a stump: their pieces draw them) */ floors: b.floors?.map((f) => ({ ...f, style: "moss_stone" as const, ...(f.thin === 40 || f.thin === ALONG_WAY.log[2] ? { kit: true as const } : {}) })) })) }; };
