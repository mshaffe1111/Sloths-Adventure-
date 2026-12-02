/**
 * The way on through a stage laid as a tower (gen2/tower.ts), for a bot to follow: the stage's OWN route (gen2.tower.route: its legs
 * in the order he meets them) with each turn's climb where its vine STANDS (gen2.tower.turns[k].x, never the leg's entry x: clearClimbs
 * moves a vine off the ledge's face). The inspector's route tracer (route.ts findRoute) cannot trace a tower, and a bot with no route
 * heads in a straight line from the spawn to the shrine: on a tower that line runs through every storey's floor, so he stood under
 * the storey above and dithered (1-4, INT-4, 11-13). The same order tools/engine/towerFly.ts flies: the turn's foot, its top, the
 * leg's entry, the leg's exit; after the last leg, a last turn (if laid) to the shrine's ledge, then the shrine. No stage id or x.
 */
import { walledEnd } from '../../src/game/gen2/tower.ts';
import { GRAB_REACH } from '../../src/game/vinePair.ts';
import { BODY_W } from '../../src/game/narrowBank.ts';

export interface Pt { x: number; y: number }

/** px of height a plain hop takes him (the bots step or jump it; more is a climb) */
const HOP = 60;
/** px from a turn's vine within which a leg's entry is the vine's own top: a step off the vine (Pokey's width and his carry) lands past it */
const ENTRY_NEAR = 90;
type StageLike = {
  gen2?: unknown; exitTotemX?: number; exitTotemY?: number; vines?: ReadonlyArray<{ x: number; topY: number; bottomY: number; vineType?: string }>;
  platforms?: ReadonlyArray<{ x: number; y: number; width: number; height?: number; type?: string }>;
};

interface TowerMeta {
  plan: ReadonlyArray<{ join?: string }>;
  tower?: {
    flow?: string;
    route: { legs: ReadonlyArray<{ entry: Pt; exit: Pt }>; spawn: Pt };
    turns: ReadonlyArray<{ x: number; from: number; to: number }>;
    /** a stage of legs (gen2 legs.ts): each leg as laid, its sections `i0`..`i1` (the route's legs by index); a column's own turns */
    legs?: ReadonlyArray<{ i0: number; i1: number; frame?: unknown; turns?: ReadonlyArray<{ x: number; from: number; to: number }> }>;
  };
}

/** the corners of the way on, in order: null when the stage is not a tower */
export function towerCorners(stage: StageLike, spawn: Pt, o: { noSeamJoin?: boolean } = {}): Pt[] | null {
  const g = stage.gen2 as TowerMeta | undefined;
  const T = g?.tower;
  if (!g || !T || !T.route?.legs?.length) return null;
  const out: Pt[] = [{ x: spawn.x, y: spawn.y }];
  let ti = 0;
  /** a way down: the wood the way dropped to past a turn's storey (climb): a leg whose storey lies over it is passed, never climbed
   *  back to (seed 1's last catches: the way pointed 132 px up to the storey he had dropped past, and he turned on the catch, ENG-DOWNBOT) */
  let past: number | undefined;
  // (from where he is to a turn's foot: across first at his own height, then the climb straight up or down the vine)
  const climb = (t: { x: number; from: number; to: number }, toward?: Pt) => {
    const at = out[out.length - 1];
    // (a way DOWN: the turn's vine top stands just past his ledge's end, so the way on from there is straight down it: a point at the
    //  vine level with the ledge read as a gap to jump, and he jumped past the vine and fell two storeys, ENG-W3a's drafted 3-1)
    if (T!.flow === 'down' && t.to > t.from) {
      // (first along the wood he stands on to its end by the vine, when the lay ran it on past the leg's exit: a slant from the exit
      //  to the vine's foot runs under that wood, and he stood over it, 'the way on is 105 px down', ENG-DOWNBOT)
      const run = runOf(at);
      if (run && (t.x < run[0] || t.x > run[1])) out.push({ x: t.x < run[0] ? run[0] + 8 : run[1] - 8, y: at.y });
      // (the vine's top stands ON that wood (a storey wall to wall, its way down a vine from its floor): across to it at his own height
      //  first; a slant from the leg's exit ran through the floor to the vine's foot and every bot stood under it, 'in a dip 174 px deep,
      //  the way on is 90 px down', the drafted way down's top 'rest' cause, ENG-DOWNBOT)
      else if (run && Math.abs(t.x - at.x) > 8) out.push({ x: t.x, y: at.y });
      // (a vine that stops on a catch over the storey on (gen2 tower.ts stopVines, the lead's ruling (b)): down it onto the catch, then
      //  off the catch's end toward where the way goes on (the leg's exit), down to the storey; straight on down the vine's old line
      //  ran through the catch, and every bot stood on it turning, 'the way on is 84 px down', ENG-DOWNBOT)
      const v = vines.find((q) => Math.abs(q.x - t.x) <= 2 && Math.abs(q.topY - t.from) <= 6);
      if (v && v.bottomY < t.to - HOP) {
        out.push({ x: t.x, y: v.bottomY });
        const land = dropTo({ x: t.x, y: v.bottomY }, { x: toward?.x ?? t.x, y: t.to });
        // (off the catch he can land PAST the turn's storey (the catch lies over all of it): the way goes on from where he lands)
        if (land.y > t.to + HOP) past = land.y;
      } else out.push({ x: t.x, y: t.to });
    } else out.push({ x: t.x, y: at.y }, { x: t.x, y: t.from }, { x: t.x, y: t.to });
  };
  // (a leg that rises or drops inside its own section (a vine field, a climb between two ledges): across to the nearest vine that
  // leads on, up or down it, and on again, storey by storey, never the straight line from its entry to its exit, which cuts through
  // the floors between: at a field's top he read the way on as 300 px down and climbed back. Off vines count: a gate opens.)
  const vines = (stage.vines ?? []).filter((v) => v.vineType === 'tree_climb');
  // (a way DOWN drops: where no vine leads down, he walks off the end of the wood he stands on toward where the way goes on and falls
  // onto the wood under it, ledge after ledge, never the straight line from the leg's entry to its exit, which hangs in the air over
  // the ledges between (ENG-W3a's drafted 3-1: 'the way on is 404 px up' once he had dropped under the line). Every drop lands in view,
  // gen2's towerFalls; a climb never comes here)
  const down = T.flow === 'down';
  const wood = (stage.platforms ?? []).filter((p) => p.type !== 'fragile' && p.type !== 'bouncy');
  /** the widest seam between two pieces of wood at one height that is still one run: narrower than his body (BODY_W, the engine's
   *  player width) he walks over it and cannot fall through. A 2 px join split the 3-1 draft's Normal roll 32 catch at a 5 px seam
   *  (pieces 868-988 and 993-1168, y 6450): the way dropped through the seam, he turned over it 19.5 s and was rescued (ENG-LINE31-k).
   *  Planted: noSeamJoin, the old 2 px join */
  const seam = o.noSeamJoin ? 2 : BODY_W - 1;
  /** the run of wood he walks along at his height (its x ends), or null when he stands on none */
  const runOf = (at: Pt): [number, number] | null => {
    const on = wood.filter((p) => at.x >= p.x - 2 && at.x <= p.x + p.width + 2 && Math.abs(p.y - at.y) <= 4);
    if (!on.length) return null;
    let lo = Math.min(...on.map((p) => p.x)), hi = Math.max(...on.map((p) => p.x + p.width));
    for (let grew = true; grew; ) {
      grew = false;
      for (const p of wood) if (Math.abs(p.y - at.y) <= 4 && p.x <= hi + seam && p.x + p.width >= lo - seam && (p.x < lo || p.x + p.width > hi)) { lo = Math.min(lo, p.x); hi = Math.max(hi, p.x + p.width); grew = true; }
    }
    return [lo, hi];
  };
  const dropTo = (a: Pt, b: Pt): Pt => {
    let at = a;
    for (let n = 0; n < 12 && b.y - at.y > HOP; n++) {
      // (the run of wood he walks along at this height, to its end the way on lies)
      const run = runOf(at);
      if (!run) break;
      const [lo, hi] = run;
      // (the end toward where the way goes on first; when nothing lies under it (the wood runs on into the wall), the other end: the
      //  last catch of a way down ran on into the wall by the shrine, the way slanted through it, and he was stranded on it, ENG-DOWNBOT)
      const toward = b.x < at.x ? -1 : 1;
      const offAt = (d: number) => (d < 0 ? lo - 30 : hi + 30);
      const underAt = (d: number) => wood.filter((p) => offAt(d) >= p.x && offAt(d) <= p.x + p.width && p.y > at.y + 4).sort((p, q) => p.y - q.y)[0];
      // (a walled end, other wood's body inside his past it, is no way off: he walked into the side of a log 17 px past a catch's end and
      //  stood there until rescued (the drafted 3-1 Normal 22), gen2 tower.ts walledEnd, ENG-DARK box 17)
      const open = (d: -1 | 1) => (walledEnd(wood as Parameters<typeof walledEnd>[0], d < 0 ? lo : hi, d, at.y) ? undefined : underAt(d));
      const dir = open(toward) ? toward : (-toward as -1 | 1);
      const off = offAt(dir), under = open(dir);
      if (!under) break;
      // (to the end of the wood, then down to where he lands past it: a point in the air level with the wood read as a gap to jump,
      // and he jumped it onto the catch beyond, ENG-W3a)
      out.push({ x: dir < 0 ? lo + 8 : hi - 8, y: at.y }, { x: off, y: under.y });
      at = { x: off, y: under.y };
    }
    return at;
  };
  const within = (a: Pt, b: Pt) => {
    let at = a;
    for (let n = 0; n < 12 && Math.abs(b.y - at.y) > HOP; n++) {
      const up = b.y < at.y, lo = Math.min(a.x, b.x) - 40, hi = Math.max(a.x, b.x) + 40;
      const inX = vines.filter((v) => v.x >= lo && v.x <= hi);
      const leads = inX.filter((v) => (up ? v.bottomY >= at.y - HOP && v.topY < at.y - HOP : v.topY <= at.y + HOP && v.bottomY > at.y + HOP));
      // (none from his height: the leg first rises by hops (steps, a stair of ledges) to the foot of the nearest vine that leads on;
      // he goes for that foot, then up. 1-4's top section: three 60 px steps, then the field)
      const foot = (v: (typeof vines)[number]) => (up ? v.bottomY : v.topY);
      const next = leads.length ? leads : inX.filter((v) => (up ? v.topY < at.y - HOP && v.bottomY < at.y && v.bottomY > b.y : v.bottomY > at.y + HOP && v.topY > at.y && v.topY < b.y));
      if (!next.length) { if (!up && down) at = dropTo(at, b); break; }
      const v = next.reduce((m, q) => {
        const dq = Math.abs(foot(q) - at.y), dm = Math.abs(foot(m) - at.y);
        return dq < dm - 1 || (Math.abs(dq - dm) <= 1 && Math.abs(q.x - at.x) < Math.abs(m.x - at.x)) ? q : m;
      });
      const end = up ? Math.max(v.topY, b.y) : Math.min(v.bottomY, b.y);
      // (a vine that leads on from his height but stands on a floor below it (a fork: down, then up): down the way to its foot, then up;
      // a route that stays at his height floats in the air over that floor, and from the floor the way on never reads as up: FIX-14.
      // Straight from where he is to the foot (the stair down), never across at his height first: that still hung in the air)
      const sunk = up && leads.length && v.bottomY > at.y + HOP;
      out.push(sunk ? { x: v.x, y: v.bottomY } : { x: v.x, y: leads.length ? at.y : foot(v) }, { x: v.x, y: end });
      at = { x: v.x, y: end };
    }
    out.push({ x: b.x, y: b.y });
  };
  T.route.legs.forEach((leg, k) => {
    const turn = g.plan[k]?.join === 'turn' ? T.turns[ti] : undefined;
    if (turn) { climb(turn, leg.exit); ti++; }
    if (past !== undefined && Math.max(leg.entry.y, leg.exit.y) < past - HOP) return;
    past = undefined;
    // (a leg that starts at the top of the turn just climbed, beside its vine: no corner at its entry. Off the vine he lands up to a
    // step past that entry, and a corner there sent him BACK for it, over the climb's hole or off the ledge into the shaft beside the
    // vine: 2-6 child Easy 2 (entry 599, off at 635, back to 553, down the hole 8 times, rescued) and the expert Normal 1 (about 8 s
    // re-climbing), BUILD-26c. From the vine's top straight on along the leg, as a player does)
    const atTop = turn && Math.abs(leg.entry.y - turn.to) <= HOP && Math.abs(leg.entry.x - turn.x) <= ENTRY_NEAR;
    if (!atTop) out.push({ x: leg.entry.x, y: leg.entry.y });
    within(leg.entry, leg.exit);
    // (a column in a stage of legs: the way off its last storey is its own last turn, down to the next leg's ground, climbed at the
    // column's end. Left for after the stage's last leg, it sent him back from the home leg's end to the column (ENG-27b: 2-7's toy,
    // 17,500 px back and again, drowning in every river) and, at the column's foot, read the way on as straight down through its floor)
    const col = T.legs?.find((L) => L.frame && L.i1 - 1 === k);
    while (col && T.turns[ti] && col.turns?.some((u) => u.x === T.turns[ti].x && u.from === T.turns[ti].from && u.to === T.turns[ti].to)) climb(T.turns[ti++]);
  });
  if (T.turns[ti]) climb(T.turns[ti], stage.exitTotemX !== undefined ? { x: stage.exitTotemX, y: stage.exitTotemY ?? T.turns[ti].to } : undefined);
  if (stage.exitTotemX !== undefined) out.push({ x: stage.exitTotemX, y: stage.exitTotemY ?? out[out.length - 1].y });
  // (a corner on top of the one before it adds nothing)
  const c = out.filter((p, i) => i === 0 || Math.abs(p.x - out[i - 1].x) + Math.abs(p.y - out[i - 1].y) > 0.5);
  return noOutAndBack(c, down);
}

/** (no going on past the climb and back along one floor: a leg's exit beyond the turn's vine (1-4's gate bough runs on past its way
 *  up) made the way on point both ways at once over the bough, and he stood there turning: straight to the vine. The vine counts as on
 *  the way out when it stands within GRAB_REACH (vinePair.ts:17, how far from a climb's line his middle may be to take hold of it) of
 *  that span: one he can take from where he stood on arrival is "here", not "back". BUILD-26g, 1-4 Easy 10: he came up onto s17:top at
 *  781, the exit was 481 and the way on 786, 5 px past the arrival, and the strict span walked him out and back for 23 s, rescued) */
export function noOutAndBack(c: Pt[], down = false): Pt[] {
  for (let i = 1; i + 1 < c.length; ) {
    const a = c[i - 1], b = c[i], d = c[i + 1];
    const flat = Math.abs(b.y - a.y) <= HOP && Math.abs(d.y - b.y) <= HOP;
    // (a way DOWN: and back PAST where he came in, too. A drop off a stopped vine's catch lands him on a shelf whose leg comes in at its
    //  far end and goes back the way he came: out to that end and back over the same wood, the route's cursor flipped between the two
    //  legs and he turned on the shelf until rescued, 'in a dip 174 px deep', the top vine cause once the dark's stop held him on the
    //  catch (castBots Easy seeds 28 and 5, ENG-DOWNBOT). From where he lands, the way back past it is the same walk without the out leg)
    // (and a reach's grip either side of the out leg: main's GRAB_REACH)
    const back = Math.min(a.x, b.x) - GRAB_REACH <= d.x && d.x <= Math.max(a.x, b.x) + GRAB_REACH;
    if (flat && (b.x - a.x) * (d.x - b.x) < 0 && (back || down)) c.splice(i, 1);
    else i++;
  }
  return c;
}

/** the way on as points about `step` px apart along it (the spacing the bots' Progress reads, as sampleRoute gives a traced route) */
export function towerRoutePts(stage: StageLike, spawn: Pt, step = 24): Pt[] | null {
  const c = towerCorners(stage, spawn);
  if (!c) return null;
  const out: Pt[] = [];
  for (let i = 0; i + 1 < c.length; i++) {
    const a = c[i], b = c[i + 1];
    const n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / step));
    for (let j = 0; j < n; j++) out.push({ x: a.x + ((b.x - a.x) * j) / n, y: a.y + ((b.y - a.y) * j) / n });
  }
  out.push({ ...c[c.length - 1] });
  return out;
}
