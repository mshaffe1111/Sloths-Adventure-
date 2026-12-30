/**
 * riseHeat — EVERY HOLE LETS THE HEAT IN (9-2; ENG-W5G, 12-25; direct/lay.ts Beat.rises lays it, pieces/risePiece.ts plays it, riseArt.ts draws it). A shaft of thin crusts, floor over floor, and heat
 * under all of them.
 *
 *   HE KNOCKS a crust with his head from below: it breaks at once, a round hole, and he is up through it with the next hop.
 *   ONE HOLE A FLOOR. The heat goes for the new one, and the old one crusts over. So he can never break a floor to pieces, and any hole he does not want is shut by making another.
 *   THE HEAT COMES AFTER HIM, a moment later (RISE.fill). Out of one hole it floats him up to a low crust and his head knocks on it: that hole is then in one line with the one he stepped into.
 *   TWO IN ONE LINE ARE A CHIMNEY: it throws him up through both and through the crust over them, however high that is. A third in the line, and the lowest shuts as he is over it: he falls two floors, never more.
 *   A HIGH STOREY (RISE.high) is out of reach of hop and second hop, and of one hole's heat: that carries him up, short of the roof, tires (RISE.tires) and lets him down through its hole. Only a
 *   chimney gets there. So he looks up. And so NOBODY IS STUCK: under a high roof the hole on his own floor would else blow him back each time, and the line is made from the floor below.
 *   THE FLOOR ROUND A HOLE THAT BLOWS GETS HOT, further and further out (RISE.spreads): heatGround.ts's own rule for him, time and never a heart. So he does not stay.
 *   THE CORK (`cat`): on the floor it names, the first line he makes is stopped by somebody cross who floats up it and sticks fast. The heat pushes; pop: up he goes, through the roof over him.
 *   THREE LIFTS THAT FALL SHORT of the same roof, and two holes open in one line by themselves (RISE.kind, lineFor).
 *   THE LAST FLOOR (k): no head and no heat breaks it. Thrown at it he leaves a crack; a ring of smoke comes down from above, just as round as his holes, lies down on it, and the heat lifts both.
 *   A LINE UNDER SOLID ROCK bumps his head once, and is spent: cold, and its holes are his way down (SCOUT-W7 knew where to build and never got there, his own draft threw him up each time he passed).
 *   A HIGH ROOF HE HAS COME THROUGH CLOSES BEHIND HIM as soon as his feet are over it: a landing. Nobody falls back past it, and nobody is ever shut in under it with his holes crusted over (blind hands were).
 *   Each new hole takes the heat's breath: it still holds him a moment (RISE.holds), so he can step off, and is gone till it has found its way again.
 *
 * Pure: no engine, no drawing. Floors are counted from the ground, 0, up; `holes[f]` is the column of floor f's hole, or -1.
 */
/** how the hot ground feels here: as 9-2 was built and played (12-25 to 12-28). The hot ground's own numbers were made gentler for 9-1's long ways (heatGround.ts HEAT); his ways here are a few steps, and he would never sit down */
export const RISE_HEAT: import('./heatGround.ts').HeatFeel = { run: 1.45, stand: 3, hops: 0.25, slow: 0.35, least: 0.45, up: 0.3 };
export const RISE = {
  /** a cell of crust, the hole in it, how thick (px): ceilingStone.ts CEIL's own, whose edges and paws these are */
  w: 140, hole: 120, thick: 30,
  /** floor to floor: a low storey (two hops), and a high one: his second hop puts his head 278 over the floor (physics.ts, flown), the roof's underside is 290 over it */
  low: 135, high: 320,
  /** a new hole to the heat in it (s), Normal and Easy; how long the last breath still holds him (s); an old hole to its crust (s) */
  fill: 1.1, fillEasy: 0.9, holds: 0.7, close: 0.45, waits: 1.2,
  /** the column of heat, either side of a hole's middle, and how far under the hole it begins to draw (px) */
  half: 54, under: 74,
  /** one hole: how fast it floats him (px/s), and how high over its floor he hangs with no roof there (px) */
  float: 250, hang: 92,
  /** so long it holds him where there is nothing for his head to break (s); then it has no more for him till he has stood clear of it, or on one spot this long (s) */
  tires: 0.6, rests: 1.6, /** or so many hops */ downs: 2,
  /** so many lifts that fell short of one roof, and he is helped */
  kind: 3,
  /** a chimney: how fast (px/s), and how far over the new floor his feet come out (px) */
  throws: 1250, pop: 52,
  /** a hole that blows heats its floor from so far out (px), and so fast further (px/s) */
  warm: 66, spreads: 38,
  /** the cork: he floats up (s), sticks (s; a knock or a tread on him, and he goes at once), and goes (px/s) */
  comes: 0.8, /** so long he waits for whoever stands in his way (s), then he shoulders him aside */ nudge: 0.35, sticks: 2.2, pops: 1150, /** whoever falls on him as he only sits there, he throws up again (px/s): one low storey and a hand */ catches: 800,
  /** the last floor: the ring on its way down (s), lying there (s), and how fast it lifts him (px/s), how high over that floor (px) */
  ring: 2, lies: 0.7, lifts: 360, out: 230, /** and how near its middle it takes him (px): the whole slab, and a hand more */ takes: 90,
} as const;
/** WHAT RIDES IN A CHIMNEY THAT GOES THROUGH ITS ROOF, once for each: so many petals, the last so far under the roof, and he has one this near (px); over the roof he cheers so long (s) */
export const GIFT = { n: 7, roof: 70, near: 46, cheer: 0.8 } as const;
/** where they hang (y, the lowest first), in the line of holes from floor `foot` up under the roof `roof` */
export const giftYs = (ys: readonly number[], foot: number, roof: number): number[] => { const a = ys[foot] - RISE.low, b = ys[roof] + RISE.thick + GIFT.roof; return Array.from({ length: GIFT.n }, (_, k) => a - ((a - b) * k) / (GIFT.n - 1)); };
/** THE FIRST ANSWER (s from his first hole; he stands and looks up): his puff is gone over the picture; theirs comes; it lies before his feet; he is free; and it melts */
export const FIRST = { off: 102, gone: 0.75, comes: 0.95, lands: 1.6, free: 1.95, melts: 6 } as const;
/** WHERE? ASK UP THERE (s from the hole that asks): a roof whose thin place (h) looks like all the rest. His puff goes up; the answer comes down through that very place, falls under it to the floor he is on, and
 *  leaves its mark there and on the roof till his line stands there; then it fades so long */
export const ASK = { comes: 0.8, lands: 1.55, fades: 2, /** so long he stands under the mark (s), and the stone there gives by itself, more and more cracked and warm till then; whatever he builds there himself puts it off till so long */ opens: 3.6, builds: 1.2 } as const;
/** QUICK! where crust grows back (RiseRow.heals): so long a hole stays open, Normal and Easy (s); a new one in line with it gives both their time again. What has grown back bears him this long (s), no more, and no hop onto it at all: he
 *  always gets down again to where he can begin, and nobody is shut in */
export const HEAL = { open: 5, openEasy: 7, bears: 0.35, /** the line that is opened for him stays so much longer (s) */ helped: 12, /** with every hole shut on the floor he is on, the weak place gives by itself after this long (s), and shivers before */ alone: 3, /** each hole that has grown shut on him in this room keeps the next ones open so much longer, up to so much (s): a slow thumb had twenty of them close */ more: 1, most: 6 } as const;
/** JUST BESIDE HIS OWN HOLE (once; the second time he means the next slab): his head comes up at the next crust no further than this from the hole's cell (px): he slides along under it and into his hole (px/s), feet so far over the floor (px). It cost him the
 *  hole: a child's thumb ran past it, broke the next crust, and began again, thirty times over */
export const SLIP = { near: 36, goes: 520, in: 34, over: 10 } as const;
/** HELP COUNTS TRIES (the lead, 12-27: in every room, whatever he tries, where he stands): a lift that falls short 1, a crust he has broken and walks away from 1 in the room that copies him and `left` elsewhere,
 *  a hole that grew shut `left`, sitting down in the heat 1, and each hop after the first `free` that gets him no higher `hop`. RISE.kind of them, and the line is opened; in the room that copies him first a sign, after `sign` */
/** THE BALCONY'S LEDGE is so far out from the row (px), and higher than one hop: after so many hops that fell short of it, the oven's breath comes up out of the door and carries the next one so high (px). A thumb that
 *  has only single hops stood there for minutes (the sloppy thumb, 12-29) */
export const LEDGE = { out: 134, /** and from so far out a hop counts */ from: 200, short: 1, high: 175, /** and after so long about it (s) it takes every hop, and draws him so fast (px/s) in over the sill, so far (px) */ long: 8, draws: 480, in: 40 } as const;
/** WHERE THE STONE OPENS AND SHUTS BY ITSELF (a room with crust that breathes) the ring comes after so long without a new floor (s), tries or none; and the next one, for the next step, so long after the first has done its work (s). Never
 *  while he is making height: he has stood so long (s). READ-2 walked about there for 40 s and nothing came, 12-29 */
export const JAWS = { waits: 20, next: 8, stands: 0.4 } as const;
export const TRIES = { left: 0.5, hop: 0.2, free: 4, sign: 2 } as const;
/** how much of RISE.fill the heat needs: in the first room, and in every later one, where he knows it comes (READ-2 felt the waits: two of a second in each line) */
export const BRISK = { first: 0.7, later: 0.42 } as const;
/** THE LAST CHIMNEY, NORMAL ONLY: a line that has blown so long, or that has knocked him on solid rock, catches fire: it glows and growls (s), and burns (s): a heart to whoever is in it. Then it is cold */
export const FLARE = { after: 4, warns: 1.3, /** ... of which no more runs down while he still sinks back through it, and he may take so long for that (s) */ falls: 0.25, sinks: 2.6, burns: 0.9, half: 44 } as const;
/** CRUST THAT BREATHES (b): it bears him so long, shivers for the last of it, and is gone so long (s), Normal and Easy. He may be caught in the middle, and falls one floor */
export const BREATH = { shut: 1.9, open: 1.2, shutEasy: 3.2, openEasy: 0.9, warns: 0.9, /** so many falls through it, and it stays shut */ stays: 2 } as const;
/** what it does now, `t` on its clock: gone, how long still so (s), and how near its end it is (0..1 while it shivers) */
export function breathAt(t: number, easy: boolean): { open: boolean; left: number; warns: number } {
  const s = easy ? BREATH.shutEasy : BREATH.shut, o = easy ? BREATH.openEasy : BREATH.open, u = ((t % (s + o)) + s + o) % (s + o);
  return u < s ? { open: false, left: s - u, warns: Math.max(0, 1 - (s - u) / BREATH.warns) } : { open: true, left: s + o - u, warns: 0 };
}
/** HE COPIES ME, THE WRONG WAY ROUND (cells m, a whole roof of them): solid from below; so long after each hole of his (s) somebody up there makes one in it, at the mirrored column, and it stays till the next.
 *  Only in the middle do they meet */
export const COPY = { after: 0.7, /** after so many tries his line waits so much longer before it blows (s): he sees first where the roof has opened */ tries: 2, waits: 1 } as const;
/** WHO NEEDS IT FIRST? (RiseRow.chick): a line blows under the little one, and so long after it hops in it flies (s), so fast (px/s); and so long is the nest on its way out of the thin place (s) */
export const CHICK = { waits: 0.5, /** once he has been helped there: with him, in the same rush */ along: 0.1, flies: 620, off: 1.1 } as const;
/** HE COPIES ME, AND THE OCELOT SITS DOWN IN IT (RiseRow.seat). Whoever copies him makes the first hole in the roof, mirrored; the ocelot drops into it from above, glad, and sits: while he does it stays the only one, whatever is
 *  broken below. So the FIRST hole says where he sits, and it has to be the one that looks wrong. A line under him, so long (s), and up he goes, and the roof is open there for good. A line beside him knocks on rock: that
 *  startles him, he gets up, the hole shuts, and one may try again. `drops`, `leaves` px/s */
export const SEAT = { /** the top of his head over the roof he sits in (px) */ face: 240, /** so many pictures of it, and he has been seen; and so often the view goes up to him at the most */ seen: 8, looks: 4, under: 0.7, drops: 900, leaves: 620, shuts: 0.2, /** four steps, one after the other: here his holes stay open so much longer from the start (s) */ longer: 4 } as const;
/** m, n: see COPY, CHICK (n thin, with the nest in it); q the last floor's, and looks plain. f too thick for him; somebody who is popped at it goes through (RiseRow.friend). t thin crust, p plain rock (never breaks), k the last floor's: too thick; h thin, and looks plain (a high roof's); o none at all, from the first: an old gap, no hole of his, and no heat in it */
export type RiseCell = 't' | 'p' | 'k' | 'h' | 'o' | 'f' | 'm' | 'n' | 'q' | 'b';
/** a floor of solid rock from wall to wall: nothing goes through it; the way on is outside (RiseRow.rest) */
export const solidFloor = (row: RiseRow, f: number): boolean => /^p+$/.test(row.floors[f - 1]?.cells ?? '');
/** where a stretch ends: a high roof, or solid rock */
const ends = (row: RiseRow, f: number): boolean => row.floors[f - 1].up >= RISE.high || solidFloor(row, f);
/** THE DAY FALLS THROUGH CRACKED CRUST, AND STOPS ON BLACK ROCK: the lowest floor that light from the roof reaches in column c. (It lay under black rock too, and said HERE to whoever stood there and knocked in vain: READ-1, 12-28) */
export const dayFoot = (row: RiseRow, base: number, roof: number, c: number): number => { let f = roof - 1; while (f > base && row.floors[f - 1].cells[c] !== 'p') f--; return f; };
/** the column that is thin and does not look it, in floor f; -1: none */
export const hiddenIn = (row: RiseRow, f: number): number => row.floors[f - 1]?.cells.search(/[hq]/) ?? -1;
/** a shaft: its left end, the ground's y, and its floors from the lowest up: how high over the last one, and its cells ('ttt') */
export interface RiseRow { x: number; y: number; floors: ReadonlyArray<{ up: number; cells: string }>; /** the floors (from 1) whose line the cork stops, once each: right under a high roof */ cats?: readonly number[]; /** the floors under which its left wall is broken open: a look out, no way */ windows?: readonly number[]; /** a wall from the floor under floor f up to it, at the left side of column c */ walls?: ReadonlyArray<{ f: number; c: number }>; /** from this floor up a hole in a low floor grows shut again (HEAL) */ heals?: number; /** I CAN'T, WHO CAN? the ocelot, glad to see him, sits on floor f at column c, right under the place (f) only he breaks */ friend?: { f: number; c: number }; /** its last chimney can catch fire (FLARE) */ fire?: true; /** A REST: on floor `rest` the wall is open on the left (the way out of the level stops him on the right), and on the one over it, which is solid rock: out, a breath of air, a step up, and in again */ rest?: number; /** HE KEEPS IT OPEN (SEAT): in this roof (cells m, no line under its middle) the ocelot sits down in the first hole that is made */ seat?: number; /** the little one on floor f at column c, whose nest hangs in the thin place (n) of the roof over it */ chick?: { f: number; c: number }; /** he has had his first answer in a chimney before */ later?: true }
/** how thick such a wall is (px) */
export const WALL_W = 20;
/** each floor's y; [0] the ground */
export const riseYs = (r: RiseRow): number[] => r.floors.reduce<number[]>((a, f) => [...a, a[a.length - 1] - f.up], [r.y]);

export interface RiseRun { holes: number[]; /** the column of a line that has knocked him on solid rock: its heat is spent, till a new hole is made; -1 */ cold: number; /** how much of its time the heat needs here (BRISK) */ brisk: number; /** and so much longer (s; COPY.waits) */ slow: number; /** so much longer his holes stay open (s; HEAL.more) */ grace: number; /** the floor whose hole somebody up there makes, 0: none; it has no heat of its own */ above: number; /** the nest is out of its place */ free: boolean; /** the floor that has given way to let him down, 0: none: that one stays open over his line's third hole too (noThree), or it shut again at once, and he stood there for good */ let: number; /** how long each floor's hole has been open (s), and the column where one grew shut, -1 */ age: number[]; weak: number[]; /** old holes crusting over */ shuts: Array<{ f: number; c: number; t: number; /** it bears him already, it only looks new */ solid?: true }>; /** since the last hole was made (s), and its column */ since: number; last: number }
export const newRise = (floors: number): RiseRun => ({ holes: Array(floors + 1).fill(-1), cold: -1, brisk: 1, slow: 0, grace: 0, above: 0, free: false, let: 0, age: Array(floors + 1).fill(0), weak: Array(floors + 1).fill(-1), shuts: [], since: Infinity, last: -1 });
/** is there a hole in floor f at column c (one crusting over is one still) */
export const openAt = (r: RiseRun, f: number, c: number): boolean => r.holes[f] === c || r.shuts.some((q) => q.f === f && q.c === c && !q.solid);
/** he has broken floor f's crust at column c */
export function breakAt(r: RiseRun, f: number, c: number): void {
  const old = r.holes[f];
  if (old >= 0 && old !== c) r.shuts.push({ f, c: old, t: 0 });
  r.shuts = r.shuts.filter((q) => !(q.f === f && q.c === c));
  r.holes[f] = c;
  r.since = 0; r.last = c; r.weak[f] = -1; r.cold = -1;
  for (const g of [f - 1, f, f + 1]) if (r.holes[g] === c) r.age[g] = 0;
}
export const healsAt = (row: RiseRow, f: number): boolean => row.heals !== undefined && f >= row.heals && row.floors[f - 1]?.up === RISE.low;
/** crust grows back over each hole that has been open so long; `keep`: not over this one now. The floors it has closed */
export function stepHeal(row: RiseRow, r: RiseRun, dt: number, easy: boolean, keep: (f: number, c: number) => boolean): number[] {
  const done: number[] = [];
  for (let f = 1; f < r.holes.length; f++) {
    if (r.holes[f] < 0 || !healsAt(row, f)) continue;
    r.age[f] += dt;
    if (r.age[f] < (easy ? HEAL.openEasy : HEAL.open) + r.grace || keep(f, r.holes[f])) continue;
    r.shuts.push({ f, c: r.holes[f], t: 0 }); r.weak[f] = r.holes[f]; r.holes[f] = -1; done.push(f);
  }
  return done;
}
/** the floor he starts from under the next high roof (0: the ground), and that roof's floor (the last one, if none is high) */
export function sectionOf(row: RiseRow, f: number): { base: number; roof: number } {
  let roof = f + 1, base = Math.min(f, row.floors.length);
  while (roof < row.floors.length && !ends(row, roof)) roof++;
  while (base > 0 && !ends(row, base)) base--;
  return { base, roof: Math.min(roof, row.floors.length) };
}
/** THE MIRROR WITH NO MIDDLE: under a roof of m the middle is solid in the line's floors. So he makes his line at one side, and with the floor that is left over he makes the one up there open the other: his last hole goes in
 *  at the far side. That takes a third low floor */
export const noMiddle = (row: RiseRow, roof: number): boolean => { const m = (row.floors[0].cells.length - 1) / 2; return row.floors[roof - 1]?.cells[m] === 'm' && (row.floors[roof - 2]?.cells[m] !== 't' || row.floors[roof - 3]?.cells[m] !== 't'); };
/** the column a line for this roof can stand in: thin in the two floors under it, and in it; the nearest to column `by` */
export function lineFor(row: RiseRow, roof: number, by: number): number {
  const n = row.floors[roof - 1].cells.length, ok = [...row.floors[roof - 1].cells].flatMap((q, c) => (q !== 'p' && (q !== 'm' || c === n - 1 - c || (noMiddle(row, roof) && c !== n - 1 - c)) && row.floors[roof - 2]?.cells[c] === 't' && row.floors[roof - 3]?.cells[c] === 't' ? [c] : []));
  return ok.sort((a, b) => Math.abs(a - by) - Math.abs(b - by))[0] ?? -1;
}
/** his feet are over floor f: a high one closes behind him, and bears him from this moment */
export function overIt(row: RiseRow, r: RiseRun, f: number): boolean {
  if (f < 1 || row.floors[f - 1].up < RISE.high || r.holes[f] < 0) return false;
  r.shuts.push({ f, c: r.holes[f], t: 0, solid: true }); r.holes[f] = -1;
  return true;
}
/** he is down again under a line that is spent: its upper hole grows shut, and the lower one has its heat back, which carries a small hop up as before (cold, it shut in whoever has only small hops) */
export function warmAgain(r: RiseRun, at: number): void {
  const q = linesOf(r).find((k) => k.c === r.cold && k.n > 1);
  if (!q) { r.cold = -1; return; }
  if (at > q.top - 2) return;
  r.shuts.push({ f: q.top, c: q.c, t: 0 }); r.holes[q.top] = -1; r.cold = -1; r.since = 0; r.last = q.c;
}
/** three in one line: the lowest shuts as soon as he is over it, and bears him: he falls two floors, never three; and there it is weak, and gives after a while (HEAL.alone), or he is shut in on it. While he is still under it, it is his way up, and stays */
export function noThree(r: RiseRun, ys: readonly number[], y: number): void {
  // (he is down through the one that let him: from now on it is a hole like any)
  if (r.let && y > ys[r.let] + 1) r.let = 0;
  for (let f = 1; f + 2 < r.holes.length; f++) { const c = r.holes[f]; if (c >= 0 && f !== r.let && f + 2 !== r.above && r.holes[f + 1] === c && r.holes[f + 2] === c && y <= ys[f]) { r.shuts.push({ f, c, t: 0, solid: true }); r.holes[f] = -1; r.weak[f] = c; } }
}
/** one step; `inIt`: he is in that hole now, so it waits for him. The holes that have just crusted over */
export function stepRise(r: RiseRun, dt: number, inIt: (f: number, c: number) => boolean): Array<{ f: number; c: number }> {
  r.since += dt;
  for (const q of r.shuts) q.t += dt;
  // (he stays in one that would shut: then it is the floor's hole, and the other shuts. It waited for him, the heat held him in it, and that had no end)
  for (const q of r.shuts.filter((k) => !k.solid && k.t >= RISE.waits && inIt(k.f, k.c))) {
    const old = r.holes[q.f]; r.shuts = r.shuts.filter((k) => k !== q); r.holes[q.f] = q.c; r.age[q.f] = 0; r.weak[q.f] = -1;
    if (old >= 0 && old !== q.c) r.shuts.push({ f: q.f, c: old, t: 0 });
  }
  const done = r.shuts.filter((q) => q.t >= RISE.close && (q.solid || !inIt(q.f, q.c)));
  if (done.length) r.shuts = r.shuts.filter((q) => !done.includes(q));
  return done;
}
/** the lines of holes: column, the highest floor of it, and how many, ALL of them: with the roof open too they are three, and counted as the upper two the heat began a floor over his head (READ-1, 12-28). A hole somebody up there has made is none of his: it only lets him through */
export function linesOf(r: RiseRun): Array<{ c: number; top: number; n: number }> {
  const out: Array<{ c: number; top: number; n: number }> = [];
  for (let f = 1; f < r.holes.length; f++) { const c = r.holes[f]; if (c < 0 || f === r.above || (r.holes[f + 1] === c && f + 1 !== r.above)) continue; let n = 1; while (f - n > 0 && r.holes[f - n] === c) n++; out.push({ c, top: f, n }); }
  return out;
}
/** the floor that gets hot round floor f's hole at column c, from x to x: no further than the floor goes (a gap ends it) */
export function warmed(row: RiseRow, f: number, c: number, reach: number): [number, number] {
  const cells = row.floors[f - 1].cells, m = row.x + (c + 0.5) * RISE.w; let a = c, b = c;
  while (a > 0 && cells[a - 1] !== 'o') a--; while (b < cells.length - 1 && cells[b + 1] !== 'o') b++;
  return [Math.max(row.x + a * RISE.w, m - reach), Math.min(row.x + (b + 1) * RISE.w, m + reach)];
}
/** how full of heat the holes are, 0..1; at 1 it blows */
export const fullOf = (r: RiseRun, easy: boolean): number => Math.min(1, r.since / fillOf(r, easy));
export const fillOf = (r: RiseRun, easy: boolean): number => (easy ? RISE.fillEasy : RISE.fill) * r.brisk + r.slow;
/** where a line's heat begins (y), and it is drawn from there: a chimney's from the floor under it, so whoever stands in the rush is taken; one hole's a little way under the hole: he hops into it, and does
 *  not go up by standing still */
export const heatFoot = (ys: readonly number[], q: { top: number; n: number }): number => (q.n > 1 ? ys[q.top - q.n] : ys[q.top] + RISE.thick + RISE.under);
/** the line of heat he is in (x, his feet y), or null. `last`: only its last breath, which holds him and lifts him no more */
export function heatAt(row: RiseRow, ys: readonly number[], r: RiseRun, x: number, y: number, easy: boolean): { c: number; top: number; n: number; last: boolean } | null {
  const c = Math.floor((x - row.x) / RISE.w), full = fullOf(r, easy) >= 1, last = !full && r.since < RISE.holds && r.last === c;
  if ((!full && !last) || Math.abs(x - row.x - (c + 0.5) * RISE.w) > RISE.half) return null;
  for (const q of linesOf(r)) {
    if (q.c !== c || c === r.cold || y > heatFoot(ys, q) + 1 || (ys[q.top + 1] !== undefined && y < ys[q.top + 1] + RISE.thick)) continue;
    return { ...q, last };
  }
  return null;
}
/** how fast he goes (px/s) in it, `vy` as he comes */
export function riseV(row: RiseRow, ys: readonly number[], q: { top: number; n: number; last: boolean }, y: number, vy: number, dt: number): number {
  if (q.last) return Math.min(vy, 0);
  if (q.n > 1) return -RISE.throws;
  // (under a low roof he is held against it; under a high one, or none, he hangs short of it)
  const roof = ys[q.top + 1], low = roof !== undefined && ys[q.top] - roof < RISE.high, to = low ? -Infinity : ys[q.top] - RISE.hang;
  return y > to + 20 ? -RISE.float : Math.max(-RISE.float, Math.min(60, (to - y) * 5)) - 40 * dt;
}
/** may a knock from below break floor f here: thin, and in reach, or he is thrown at it */
export const breaks = (row: RiseRow, f: number, c: number, thrown: boolean): boolean => /[th]/.test(row.floors[f - 1]?.cells[c] ?? '') && (row.floors[f - 1].up < RISE.high || thrown);

/** what is wrong with a shaft, in words (lay.ts throws them) */
export function riseFaults(r: RiseRow): string[] {
  const bad: string[] = [], at = `the shaft at x ${r.x}`, n = r.floors[0]?.cells.length ?? 0;
  if (!r.floors.length || n < 3 || n > 6) bad.push(`${at}: ${n} cells wide: 3 to 6 (upright he sees three)`);
  r.floors.forEach((f, i) => {
    const me = `${at}, floor ${i + 1}`;
    if (/[^tpkhofmnqb]/.test(f.cells) || f.cells.length !== n) bad.push(`${me}: cells '${f.cells}': ${n} letters, t thin, p plain, k the last floor, h thin and hidden, o a gap, f a friend's, m the mirror's, n the nest's, q the last one hidden, b breathes`);
    if (f.cells.includes('b') && (f.up !== RISE.low || !/t/.test(f.cells))) bad.push(`${me}: crust that breathes lies in a low floor with thin crust beside it`);
    if (f.cells.includes('m') && (f.up !== RISE.high || /[^m]/.test(f.cells) || n % 2 === 0)) bad.push(`${me}: m is a whole high roof, of an uneven number of cells`);
    if (f.cells.includes('m') && noMiddle(r, i + 1) && r.seat !== i + 1 && (i < 3 || ends(r, i - 2) || !/^t.*t$/.test(r.floors[i - 3].cells))) bad.push(`${me}: a mirror with no middle needs a third low floor under the line's two, thin at both sides`);
    if (f.cells.includes('n') !== (r.chick?.f === i) || (f.cells.includes('n') && (f.up !== RISE.high || /[^np]/.test(f.cells) || f.cells[r.chick!.c] === 'n'))) bad.push(`${me}: n is one place in a high roof, and the little one sits under it, in another column`);
    if (f.cells.includes('f') && (f.up !== RISE.high || /[tkh]/.test(f.cells) || r.friend?.f !== i || f.cells[r.friend.c] !== 'f')) bad.push(`${me}: f is one place in a high roof of plain rock, right over the friend`);
    if (f.cells.includes('h') && (f.up !== RISE.high || /[tk]/.test(f.cells) || f.cells.indexOf('h') !== f.cells.lastIndexOf('h'))) bad.push(`${me}: h is one place in a high roof of plain rock`);
    if (f.cells.includes('o') && (f.up === RISE.high || r.floors[i + 1]?.up === undefined)) bad.push(`${me}: a gap belongs in a low floor, under another`);
    if (/[kq]/.test(f.cells) && (i < r.floors.length - 1 || f.cells.includes('t') || f.up !== RISE.high)) bad.push(`${me}: k is the last floor's, a high one, plain rock beside it`);
    if (!/[tkhfmnq]/.test(f.cells) && r.rest !== i) bad.push(`${me}: nothing thin in it: no way up`);
    if (f.up !== RISE.low && f.up !== RISE.high) bad.push(`${me}: ${f.up} high: ${RISE.low} he can knock, ${RISE.high} only a chimney`);
    // (a high one: two low ones under it since the last high one, which is shut; and one column thin in all three, or no chimney ever stands there)
    if (f.up === RISE.high && (i < 2 || ends(r, i) || ends(r, i - 1) || lineFor(r, i + 1, 0) < 0)) bad.push(`${me}: high, and no two holes in one line can be made under it`);
  });
  if (r.rest !== undefined && (r.floors[r.rest - 1]?.up !== RISE.high || r.floors[r.rest]?.up !== RISE.low || !solidFloor(r, r.rest + 1) || r.floors[r.rest + 1]?.up !== RISE.low)) bad.push(`${at}: the rest on floor ${r.rest}: a landing, solid rock over it, a low storey over that`);
  if (r.friend && r.floors[r.friend.f]?.cells[r.friend.c] !== 'f') bad.push(`${at}: the friend on floor ${r.friend.f}: he sits right under the place only he breaks`);
  // (a wall: with a gap beside it on the far side, or whoever is on the near one never gets over; he passes it on the floor above)
  for (const w of r.walls ?? []) if (r.floors[w.f - 1]?.up !== RISE.low || w.c < 1 || w.c >= n || !r.floors[w.f - 1].cells.slice(w.c).includes('o') || !r.floors[w.f - 1].cells.slice(0, w.c).includes('t')) bad.push(`${at}: the wall under floor ${w.f}: a low storey's, thin crust on this side of it, a gap on the other`);
  if (r.seat !== undefined && (!r.floors[r.seat - 1]?.cells.includes('m') || !noMiddle(r, r.seat) || !/^t.*t$/.test(r.floors[r.seat - 3]?.cells ?? ''))) bad.push(`${at}: a seat in floor ${r.seat}: a mirror with no middle, and under its line a floor thin at both sides`);
  for (const k of r.cats ?? []) if (r.floors[k]?.up !== RISE.high || k < 2) bad.push(`${at}: the cork on floor ${k}: it belongs under a high roof, on a line of two`);
  return bad;
}
