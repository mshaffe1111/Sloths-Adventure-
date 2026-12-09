/**
 * gaitDraw — a walking giant, PAINTED (the lead's set on Hugging Face, giantArtData.ts; loaded by giantArt.ts with the stage): its body
 * frame for what its head is doing (walk: head low; up: lifting before a stop, listening; turn: its face to the camera for the tell, a
 * look stop, standing for him; sniff: nose to the floor), its four hinged lower legs, and lying asleep its own picture. Far legs and
 * its body BEHIND him (the piece's 'world' layer), its near legs IN FRONT of him ('front'), so he can walk in under it. Its prints,
 * its ring and the wall its stamp breaks are their painted pictures too. The code draws only small touches: a stamp's dust, a spared
 * miss's rumble lines, a falling foot's shadow, the cave light on a held print and a lit ring, and the sign over him (drawHush).
 * Nothing is drawn until its pictures have loaded (no stand-in shapes).
 *
 * Its feet stand where its footfalls put them (GaitRun.feet): a front foot lands on the lead print, a hind foot one body's length
 * behind it (hindOf: a whole number of strides, so it comes down on a print a front foot has left). Its shoulders ride over its front
 * feet's reach and its hips a body's length behind them, at its own steady pace. What it is doing shows on its head (its frame):
 * low as it walks, lifting before a stop (gait.ts headUp), up while it listens, its face to him for the tell, down to the floor for
 * the closing's sniff.
 *
 * A stride reads as a walk when four of them (one foot's own step) are about three quarters of how tall it stands; a stage that
 * wants it faster makes it taller or its steps quicker. Nothing here rolls or keeps time: every pose is read from the gait's own
 * state. No stage id, world number, seed or x.
 */
import { FOOT_HALF, HERO_DRAWN, HOLD_U, beatOfGait, bodyBefore, gaitX, headOf, lying, markOf, strideNow, tallOf, type GaitDef } from './gait.ts';
import type { GaitRun } from './pieces/gaitPiece.ts';
import type { PieceLayer } from './stagePiece.types.ts';
import { giantPic, type GiantPic } from './giantArt.ts';
import { GIANT_BODY, GIANT_COVER, GIANT_LEGS, GIANT_LIE, GIANT_TALL_PX, PRINT_ART, RING_ART, WALL_ART, underAt, type GiantFrame } from './giantArtData.ts';

/** its feet in the order they land, one a footfall: near front, far hind, far front, near hind */
export const FEET = ['frontNear', 'hindFar', 'frontFar', 'hindNear'] as const;
/** how far behind the lead print a hind foot lands (px): about its body's length, an ODD number of strides. A hind foot lands one
 *  footfall after a front foot, its lead a stride on, so an odd count back puts it on a print a front foot has used (gait.ts
 *  usedPrints: the odd strides' places; with an even count the hind feet made a second line of prints between the first) */
export const hindOf = (def: GaitDef, tall: number): number => (2 * Math.max(0, Math.round(((1.1 * tall) / def.stride - 1) / 2)) + 1) * def.stride;
/** how far behind the lead print foot `i` lands (px, along its way; 0 for a front foot) */
export const footOffset = (def: GaitDef, i: number, hind: number): number => (i % 2 ? -def.dir * hind : 0);
/** where foot `i` stands as its stretch starts (world x): the stance a walk leaves, each foot a stride behind the one that landed after
 *  it. `first`: the foot that lifts first (gait.ts footOfStart; 0 for a body of its own): it is the rearmost of the stance */
export const footStart = (def: GaitDef, i: number, hind: number, first = 0): number => def.x - def.dir * ((3 - ((i - first + 4) % 4)) * def.stride + (i % 2 ? hind : 0));

/** how many prints behind its newest print its hindmost foot still stands as that print is laid (a whole number: hindOf is odd) */
export const rearPrints = (def: GaitDef): number => (hindOf(def, tallOf(def)) / def.stride + 3) / 2;

/**
 * a frog line on a giant's beat LIVES IN ITS PRINTS (3-3.md; frogLine.ts): what is wrong with such a line's seats, in words. Every seat
 * is a print its feet land on (usedPrints: never a place between two), in the order it lays them with none skipped, and every frog
 * keeps behind its hindmost foot. A line on a beat no giant writes is not this check's.
 */
export function seatFaults(defs: readonly GaitDef[], lines: ReadonlyArray<{ id: number; beat: string; prints: ReadonlyArray<{ x: number; y: number }>; slots: readonly number[] }>): string[] {
  const bad: string[] = [];
  const on = (d: GaitDef, p: { x: number; y: number }) => {
    const k = (p.x - d.x) / d.stride, n = Math.round(k);
    return Math.abs(k - n) < 1e-6 && Math.abs(n % 2) === 1 && Math.abs(p.y - d.y) < 1e-6;
  };
  for (const l of lines) {
    const mine = defs.filter((d) => d.beat === l.beat);
    if (!mine.length) continue;
    // (its prints: the odd strides' places from the end of its trail to the end of its path, and on through a closing's walk off.
    //  ONE BODY (GaitDef.after): the floor the stretches before it marked is behind it, and the stretches after it mark on ahead)
    const own = (d: GaitDef) => d.far / d.stride + (d.closing ? d.closing.steps + d.closing.out : 0);
    const back = (d: GaitDef): number => { const p = bodyBefore(defs, d); return p ? back(p) + p.far / p.stride : hindOf(d, tallOf(d)) / d.stride + 4 + (d.trail ?? 0); };
    const fore = (d: GaitDef): number => { const n = defs.find((q) => q.after === d.id && q !== d && defs.indexOf(q) > defs.indexOf(d)); return n ? d.far / d.stride + fore(n) : own(d); };
    const laid = (d: GaitDef, p: { x: number; y: number }) => { const k = ((p.x - d.x) * d.dir) / d.stride; return on(d, p) && k >= -back(d) - 1e-6 && k <= fore(d) + 1e-6; };
    const g = mine.find((d) => l.prints.every((p) => laid(d, p)));
    if (!g) {
      const d = mine[0], off = l.prints.find((p) => !laid(d, p))!;
      bad.push(on(d, off)
        ? `frog line ${l.id}: its seat at x ${off.x} is floor no foot of a giant on its beat "${l.beat}" has marked (gait ${d.id}'s prints run from ${back(d)} strides behind x ${d.x} to ${fore(d)} past it): give it a longer \`trail\`, or start the line nearer`
        : `frog line ${l.id}: its seat at x ${off.x} is not a print of a giant on its beat "${l.beat}" (gait ${d.id} lands on every second stride's place from x ${d.x}, on the floor y ${d.y}): the frogs live in the prints, never between two (gait.ts usedPrints)`);
      continue;
    }
    const skip = l.prints.findIndex((p, i) => i > 0 && Math.abs((p.x - l.prints[i - 1].x) * g.dir - 2 * g.stride) > 1e-6);
    if (skip > 0) bad.push(`frog line ${l.id}: seat ${skip} (x ${l.prints[skip].x}) is not the next print after seat ${skip - 1} (x ${l.prints[skip - 1].x}) the way gait ${g.id} walks: the seats are its prints in the order it lays them, none skipped`);
    const need = rearPrints(g) + 1, least = Math.min(...l.slots);
    if (least < need) bad.push(`frog line ${l.id}: a frog ${least} prints behind gait ${g.id}'s newest print sits under its hind feet (they stand ${rearPrints(g)} prints back as a print is laid): keep ${need} or more`);
  }
  return bad;
}

/**
 * THE DRAWN BOX of a giant whose lead foot stands at `lead` (world x: its left and right, written into `out`): everything drawGait and
 * its falling foot's shadow can paint lies inside it, in every pose (walking, a foot reaching a stride on, its head out ahead or
 * swung round, a stamp's dust, lying down), with DARK_PAD to spare. What "out of the view" means for one that comes out of the dark or
 * goes into it (gait.ts GaitDef.fromDark, intoDark): gaitDark.test.ts holds every coordinate the drawer paints to it.
 *   ahead    its head hangs up to 0.6 of its height past its lead, a stamp's dust a little less, the foot in the air a stride and its claws
 *   behind   its hindmost foot stands up to three strides and its body's length (`hind`) back; its rump and tail end short of that
 */
export const DARK_PAD = 24;
export function gaitSpan(def: Pick<GaitDef, 'dir' | 'stride'>, tall: number, hind: number, lead: number, out: { x0: number; x1: number }): { x0: number; x1: number } {
  const fore = lead + def.dir * (0.8 * tall + DARK_PAD), aft = lead - def.dir * (hind + 3 * def.stride + 0.4 * tall + DARK_PAD);
  out.x0 = Math.min(fore, aft);
  out.x1 = Math.max(fore, aft);
  return out;
}

/** how long a stamp's dust and a spared miss's rumble lines show (s) */
const DUST_S = 0.7;
/** the pose's sizes as shares of how tall it stands: how high a foot is lifted, its head's size (noseHead) and a leg's width (the dust) */
const S = { head: 0.15, lift: 0.09, legW: 0.12 } as const;

/** a giant's pose on a frame (GaitRun.look: one record a giant, written each frame it is drawn; nothing is made per frame) */
export interface GaitLook {
  /** the game time it was read at (both layers of a frame read it once) */
  at: number;
  /** where each foot is (world x) and how far off the ground */
  feet: number[];
  lift: number[];
  /** where its shoulders and its hips ride (world x) */
  shoulder: number;
  hip: number;
  /** its head, each 0..1: lifted (the announce, the listen), swung round to him (the tell), swung back along its path (a 'look' stop),
   *  down at the ground (a 'sniff' stop a little, the closing's sniff all the way) */
  up: number;
  turn: number;
  back: number;
  sniff: number;
  /** NOSE TO NOSE (gait.ts GaitClosing.nose): how far its head has come down over the mark (0 not at all .. 1 its nose a hand over
   *  him): down as its last foot lands, there through its stand, its tell and its sniff, up again on its first step on */
  nose: number;
  /** the way the tell swings its head: toward him */
  toHim: 1 | -1;
  /** s since its last stamp landed, and since its last spared miss */
  dust: number;
  rumble: number;
  /** how far down it lies (0 standing .. 1 asleep on the floor: gait.ts lying) and its breath (-1 out .. 1 in; 0 unless it lies) */
  down: number;
  breath: number;
  /** how far each painted leg was turned from how it is painted, as last drawn (radians, + toward the way it walks; drawLeg writes it):
   *  the stills and the tests read it */
  lean: number[];
}
export const newLook = (): GaitLook => ({ at: NaN, feet: [0, 0, 0, 0], lift: [0, 0, 0, 0], shoulder: 0, hip: 0, up: 0, turn: 0, back: 0, sniff: 0, nose: 0, toHim: 1, dust: Infinity, rumble: Infinity, down: 0, breath: 0, lean: [0, 0, 0, 0] });

/** a sleeping giant breathes in and out once in this many seconds */
export const BREATH_S = 4.4;
/** lying, its paws are tucked this far ahead of the joint they hang from (a share of how tall it stands): the forepaws out under its
 *  chin, the hind paws folded in beside its belly */
const TUCK = { front: 0.2, hind: 0.13 } as const;

/** NOSE TO NOSE, THE VIEW'S FRAME (gaitPiece.ts): the place the view holds for its head through the hold, over its mark, its
 *  underside a hand (NOSE_HAND) over his height; `r` the head's size. (The painted head's own place is NOSE_PAINT: it hangs over
 *  the mark, raised and listening, and the box this gives holds it.) */
export const NOSE_HAND = 0.1 * HERO_DRAWN;
export function noseHead(def: Pick<GaitDef, 'dir'>, tall: number, mark: number): { x: number; up: number; r: number } {
  const r = S.head * tall;
  return { x: mark - def.dir * r, up: HERO_DRAWN + NOSE_HAND + 0.74 * r, r };
}

/** how long its head takes to swing into a stop's own pose and out of it again (s) */
const SWING_S = 0.4;

/** read the pose from the gait's state into the giant's own record. `heroX`: where he is (the tell turns to him) */
export function gaitLook(r: GaitRun, t: number, heroX: number): GaitLook {
  const L = r.look;
  if (L.at === t) return L;
  const { def, set, s, tall } = r;
  const d = def.dir, lead = gaitX(def, s);
  // (standing for him, gait.ts KEEP_IN, all four feet are down: `t` counts the s it has stood. A still step too, gait.ts
  //  GaitState.still: a foot that would come down on its own print by him does not lift)
  // (a foot it stopped with raised for him, gait.ts GaitState.up: held high through its stop, a stride on its way)
  const up = !!s.up && (s.phase === 'stop' || s.phase === 'tell' || s.phase === 'stamp');
  const walks = ((s.phase === 'walk' || s.phase === 'off' || s.phase === 'home') && !s.kept && !s.still) || up;
  const u = up ? HOLD_U : walks ? Math.min(s.upNext ? HOLD_U : 1, Math.max(0, s.t / set.stepS)) : 0;
  const b = s.phase === 'walk' || s.phase === 'stop' ? beatOfGait(set, s) : undefined;
  const stride = up ? def.stride : strideNow(def, set, s);
  const air = walks ? s.foot % FEET.length : -1;
  const ease = 0.5 - 0.5 * Math.cos(Math.PI * u);
  for (let i = 0; i < FEET.length; i++) {
    const x = r.feet[i];
    // (a foot taking no stride, a half-step's or one marking time, comes down on its own print)
    L.feet[i] = i === air && stride > 0 ? x + (lead + d * stride + footOffset(def, i, r.hind) - x) * ease : x;
    L.lift[i] = i === air ? Math.sin(Math.PI * u) * S.lift * tall : 0;
  }
  // (the tell's stamp: its leading front foot raised through the tell, down on the stamp)
  if (s.phase === 'tell') L.lift[L.feet[0] * d > L.feet[2] * d ? 0 : 2] = Math.min(1, s.t / Math.max(0.2, set.tell * 0.6)) * S.lift * 1.8 * tall;
  // (its shoulders ride over the middle of its front feet's reach and its hips a body's length behind them, at its own steady pace:
  //  the mean of its feet moved in surges, 6 px a frame and then none, and its body stretched and shrank by a stride as it walked)
  L.shoulder = lead + d * (stride * u - 1.5 * def.stride);
  L.hip = L.shoulder - d * r.hind;
  L.up = headOf(def, set, s);
  L.turn = s.phase === 'tell' ? Math.min(1, s.t / 0.25) : s.phase === 'stamp' ? Math.max(0, 1 - s.t / 0.5) : 0;
  // (a stop's own pose, swung into and out of: a look back along its path, a short sniff at the ground)
  const inStop = s.phase === 'stop' ? Math.max(0, Math.min(1, s.t / SWING_S, (s.stopLen - s.t) / SWING_S)) : 0;
  L.back = b?.kind === 'look' ? inStop : 0;
  // (IT KEEPS TO HIM: standing for him its head swings back along its path to him; walking on, it swings ahead again through that step)
  if (s.phase === 'walk' && s.kept) L.back = Math.min(1, s.t / SWING_S);
  else if (s.phase === 'walk' && s.unkept) L.back = Math.max(0, 1 - s.t / SWING_S);
  L.sniff = s.phase === 'sniff' ? Math.min(1, s.t / 0.5) : b?.kind === 'sniff' ? inStop * 0.45 : 0;
  // (NOSE TO NOSE: its head comes down over him as its last foot to him lands (gait.ts comeOn), and lifts on its first step on. Read
  //  from its own place, so a tell and a stamp in its stand come back to the same pose with no jump)
  L.nose = 0;
  if (def.closing?.nose) {
    const lastStep = s.phase === 'walk' && s.come === 1 && stride > 0;
    L.nose = lastStep ? ease : s.phase === 'stand' || s.phase === 'tell' || s.phase === 'stamp' || s.phase === 'sniff' ? 1 : s.phase === 'off' && s.step === 0 ? 1 - ease : 0;
  }
  L.toHim = heroX >= L.shoulder ? 1 : -1;
  L.dust = t - r.stampAt;
  L.rumble = t - r.sparedAt;
  // (THE REST: as it lies down each paw is picked up off its print and tucked in by its joint, the forepaws out ahead under its chin;
  //  getting up it sets them back on the prints they stood on. Its breath is the game's clock: slow, and only while it lies)
  L.down = lying(s);
  L.breath = L.down > 0 ? Math.sin((2 * Math.PI * t) / BREATH_S) * L.down : 0;
  if (L.down > 0) {
    for (let i = 0; i < FEET.length; i++) {
      const joint = i % 2 ? L.hip : L.shoulder;
      const tuck = joint + d * (i % 2 ? TUCK.hind : TUCK.front) * tall;
      L.feet[i] += (tuck - L.feet[i]) * L.down;
      L.lift[i] = Math.sin(Math.PI * L.down) * S.lift * 0.6 * tall;
    }
  }
  L.at = t;
  return L;
}

/**
 * THE LEGS. A foot stands on its print for three footfalls while the body walks three strides over it (252 px in 3-3), and the painted
 * lower legs are about 110 px from join to sole, so no leg can reach from one fixed join: each one LEANS, and its join moves along the
 * body's underside: its join follows its sole LEG_FOLLOW of the way from where it is painted, as far as the body covers it (giantArtData.ts
 * GIANT_COVER: rump to chest), and the leg leans the rest. Its join is always tucked up under the body's real underside where it is
 * (underAt), and the leg turns and gives along itself to stand its sole exactly on its print: no foot slides, no gap opens at a join
 */
export const LEG_FOLLOW = 0.7;
const LEG_STRETCH = { lo: 0.86, hi: 1.42 } as const;
/** a lifted foot's toes turn down this far at the top of its lift (radians) */
const TOE_DOWN = 0.28;
/**
 * HOW BIG IT IS DRAWN, AND WHERE ITS BODY RIDES. Its feet stand from a stride and a half behind its hips to a stride and a half ahead of
 * its shoulders (672 px in 3-3), and the body covers leg joins from its rump to its chest only: at its back's height (`tall`) the
 * painted body is too short to stand on all of them (planted soles 50 to 90 px off the floor at the ends of a stride, ENG-33T's
 * probe). Drawn `size` times that, its body riding `on` (a share of how tall it stands) ahead of midway between its shoulders and its
 * hips, every planted sole stands on its print (within 3 px; a far hind foot within 7, behind the body)
 */
export const GIANT_DRAW = { size: 1.08, on: 0.1, spread: 672 / 445.5 } as const;
/** its pictures' scale (world px a canvas px): GIANT_DRAW.size at 3-3's spread of feet for its height (GIANT_DRAW.spread: a stride and a
 *  half each way past its hips and shoulders, over how tall it stands), and as much bigger as a wider spread needs; never smaller */
export const giantScale = (stride: number, tall: number, hind: number): number =>
  ((tall / GIANT_TALL_PX) * GIANT_DRAW.size * Math.max(1, (hind + 3 * stride) / tall / GIANT_DRAW.spread));

/** the body frame for each head state, and how far into it the giant is (0..1): the strongest, and the next under it */
function frameWeights(L: GaitLook): { top: GiantFrame; w: number; under: GiantFrame } {
  const up = L.up, turn = Math.max(L.turn, L.back), sniff = Math.min(1, L.sniff / 0.45);
  // (on a tie the turn wins, then the sniff: the tell turns its face to him with its head up)
  const all: Array<[GiantFrame, number]> = [['turn', turn], ['sniff', sniff], ['up', up]];
  all.sort((a, b) => b[1] - a[1]);
  const [top, w] = all[0];
  return { top: w > 0 ? top : 'walk', w: w > 0 ? Math.min(1, w) : 1, under: all[1][1] >= 0.5 ? all[1][0] : 'walk' };
}
/** ONE HEAD AT A TIME: the body frame painted, the strongest once it is half way in, the one under it before. The frames are whole bodies
 *  whose heads stand in different places, so the old cross-fade (the next frame at full strength and this one over it at its weight)
 *  painted two heads at once through every head-lift, turn, look and sniff (ENG-33U, the lead's ruling: at no frame two heads). A cut,
 *  as the lying picture's quick swap (LIE_SWAP); paintedNose reads the same frame */
export const shownFrame = (F: { top: GiantFrame; w: number; under: GiantFrame }): GiantFrame => (F.w >= 0.5 ? F.top : F.under);

/**
 * HE READS AT ITS FEET (ENG-33U, the lead's ruling; ENG-33T's bar: he reads at every moment, under it or at its feet): its near legs are
 * painted over him (he walks in under it), and at its heel or under a near leg its painted leg and claws all but hid him (12 px behind
 * its hindmost foot, the stills). A near leg he is behind is painted see-through, down to LEG_SEE, eased by how near his middle is to
 * the leg (its join to its sole, and SEE_PAD past either), so it never pops as he walks by. Only while his feet are below its middle
 */
export const LEG_SEE = 0.45;
export const SEE_PAD = 46;
export const legSee = (x0: number, x1: number, heroX: number): number => {
  const off = heroX < x0 ? x0 - heroX : heroX > x1 ? heroX - x1 : 0, u = Math.max(0, Math.min(1, 1 - off / SEE_PAD));
  return 1 - (1 - LEG_SEE) * u * u * (3 - 2 * u);
};

/**
 * one hinged lower leg, in the giant's own frame (x along the way it faces, y down from its floor, world px), its sole on (tx, ty):
 * `lift` 0 on the floor .. 1 at the top of its lift (its toes turn down), `drop` how far its body has sunk (lying down). See LEG_LEAN
 */
function drawLeg(ctx: CanvasRenderingContext2D, pic: GiantPic, g: (typeof GIANT_LEGS)[number], k: number, tx: number, ty: number, lift: number, drop: number, him = NaN): number {
  const vx = (g.foot[0] - g.pivot[0]) * k, vy = (g.foot[1] - g.pivot[1]) * k, home = (g.at[0] - GIANT_BODY.mid) * k;
  const lo = (GIANT_COVER.x0 - GIANT_BODY.mid) * k, hi = (GIANT_COVER.x1 - GIANT_BODY.mid) * k;
  // (its join's height at x: its painted one, or tucked up under the body's underside there, a few px into the fur)
  const joinY = (x: number) => (Math.min(g.at[1], underAt(GIANT_BODY.mid + x / k) + g.pivot[1] - 4) - GIANT_BODY.floor) * k + drop;
  // (its join follows its sole along the underside for LEG_FOLLOW of the way, as far as the body covers it; the leg leans the rest)
  let jx = Math.max(lo, Math.min(hi, home + LEG_FOLLOW * (tx - (home + vx))));
  let jy = joinY(jx), sY = 1, a = 0;
  for (let n = 0; n < 3; n++) {
    // (the leg turned and given along itself so its sole is exactly on (tx, ty) from its join: |(vx, vy sY)| is the join to the sole)
    const X = tx - jx, Y = ty - jy, want = Math.sqrt(Math.max(0, (X * X + Y * Y - vx * vx) / (vy * vy)));
    sY = Math.max(LEG_STRETCH.lo, Math.min(LEG_STRETCH.hi, want));
    a = Math.atan2(X, Y) - Math.atan2(vx, vy * sY);
    if (want <= LEG_STRETCH.hi) break;
    // (too far to reach: its join comes on toward its sole, under the body as long as it can)
    jx = Math.max(lo, Math.min(hi, jx + 0.5 * (X - Math.sign(X) * Math.sqrt(Math.max(0, (vx * vx + (vy * LEG_STRETCH.hi) ** 2) - Y * Y)))));
    jy = joinY(jx);
  }
  a -= TOE_DOWN * lift;
  const c = Math.cos(a), sn = Math.sin(a);
  // (squeezed as far as it goes, a foot in the air rides up into the body: its join goes up with it)
  const oy = Math.min(jy, ty - (-vx * sn + vy * sY * c));
  ctx.save();
  // (a near leg he is behind: see-through, legSee, from its join to its sole; `him` is his middle in the giant's own frame, NaN: none)
  if (!Number.isNaN(him)) ctx.globalAlpha *= legSee(Math.min(jx, tx), Math.max(jx, tx), him);
  ctx.translate(tx - (vx * c + vy * sY * sn), oy);
  ctx.rotate(-a);
  ctx.scale(k, k * sY);
  ctx.drawImage(pic, -g.pivot[0], -g.pivot[1], g.w, g.h);
  ctx.restore();
  return a;
}

/**
 * NOSE TO NOSE, PAINTED: through the hold its head hangs over him, its nose tip right over its mark (gait.ts markOf; NOSE_PAINT.hold past it), high
 * over his head; in its sniff its nose comes down to the floor NOSE_PAINT.sniff px short of its mark, behind wherever he stands in its
 * room (noseRoom), so it never sits on him. Its head is part of its painted body, so its body leans on over its planted feet (or back)
 * to put it there: eased in as its last foot to him lands and out on its first step on (GaitLook.nose), never more than
 * NOSE_PAINT.lean. Read from its mark, never from him: he can move in the hold and its body does not follow him
 */
export const NOSE_PAINT = { hold: 0, sniff: 76, lean: 130 } as const;
function noseLean(r: GaitRun, L: GaitLook, F: { top: GiantFrame; w: number; under: GiantFrame }, k: number): number {
  if (!r.def.closing?.nose || L.nose <= 0) return 0;
  const to = r.def.dir * (markOf(r.def, r.s) - (L.shoulder + L.hip) / 2) - GIANT_DRAW.on * r.tall;
  // (each frame drawn puts its own nose at its place: the two in a cross-fade weighed as they show)
  const lean = (f: GiantFrame) => to + (f === 'sniff' ? -NOSE_PAINT.sniff : NOSE_PAINT.hold) - (GIANT_BODY.frames[f].nose[0] - GIANT_BODY.mid) * k;
  const want = lean(F.top) * F.w + lean(F.under) * (1 - F.w);
  return Math.max(-NOSE_PAINT.lean, Math.min(NOSE_PAINT.lean, L.nose * want));
}

/** where its painted nose tip is this frame (world px: `y` up from its floor), read the way drawGait places its body: the tests and
 *  the stills measure the painted truth here */
export function paintedNose(r: GaitRun, t: number, heroX: number): { x: number; up: number; frame: GiantFrame } {
  const L = gaitLook(r, t, heroX), k = giantScale(r.def.stride, r.tall, r.hind), F = frameWeights(L), d = r.def.dir;
  const ax = (L.shoulder + L.hip) / 2 + d * (GIANT_DRAW.on * r.tall + noseLean(r, L, F, k));
  const f = shownFrame(F), n = GIANT_BODY.frames[f].nose;
  return { x: ax + d * (n[0] - GIANT_BODY.mid) * k, up: (GIANT_BODY.floor - n[1]) * k, frame: f };
}

/** draw one giant's parts for a layer (world px): 'world' its far legs, its body and head (or, asleep, the lying picture); 'front' its
 *  near legs (over him: he walks in under it) and a stamp's dust. All painted (giantArt.ts); nothing until its pictures have loaded */
/** (`heroY`: his feet, for HE READS AT ITS FEET; unset, on its floor) */
export function drawGait(ctx: CanvasRenderingContext2D, layer: PieceLayer, r: GaitRun, t: number, heroX: number, heroY = r.def.y): void {
  if (layer !== 'world' && layer !== 'front') return;
  const L = gaitLook(r, t, heroX);
  const tall = r.tall, y = r.def.y, d = r.def.dir;
  const k = giantScale(r.def.stride, tall, r.hind);
  const F = frameWeights(L);
  // (its body's middle rides midway between its shoulders and its hips; drawn in its own frame: facing the way it walks, its floor at 0.
  //  NOSE TO NOSE: over its mark it leans its body on, or back, so its painted nose is where NOSE_PAINT says)
  const ax = (L.shoulder + L.hip) / 2 + d * (GIANT_DRAW.on * tall + noseLean(r, L, F, k));
  const base = ctx.globalAlpha;
  // (lying down: the standing giant sinks and gives way to the lying picture; getting up the other way)
  const lie = smooth(Math.max(0, Math.min(1, (L.down - LIE_SWAP.at) / LIE_SWAP.over)));
  const sink = L.down * 0.55 * (GIANT_BODY.floor - GIANT_LEGS[0].at[1]) * k;
  ctx.save();
  ctx.transform(d, 0, 0, 1, ax, y);
  const legAt = (i: number, him = NaN) => { const g = GIANT_LEGS[i], pic = giantPic(g.url); if (pic) L.lean[i] = drawLeg(ctx, pic, g, k, d * (L.feet[i] - ax), -L.lift[i], Math.min(1, L.lift[i] / (S.lift * tall)), sink, him); };
  // (HE READS AT ITS FEET: his middle in its own frame, for its near legs, while his feet are below its middle)
  const him = heroY > y - 0.5 * tall ? d * (heroX - ax) : NaN;
  if (layer === 'front') {
    if (lie < 1) {
      ctx.globalAlpha = base * (1 - lie);
      legAt(0, him);
      ctx.globalAlpha = base * (1 - lie);
      legAt(3, him);
    }
    ctx.restore();
    drawDust(ctx, L, tall, y, d);
    return;
  }
  if (lie < 1) {
    ctx.globalAlpha = base * (1 - lie);
    legAt(1);
    // (the sniff frame paints its far front leg in the body: that piece fades as it comes)
    // (ONE HEAD AT A TIME: one body frame, shownFrame; the sniff frame paints its far front leg in the body, so that piece goes with it)
    const shown = shownFrame(F);
    if (shown !== 'sniff') legAt(2);
    const B = GIANT_BODY, bx = -B.mid * k, by = sink - B.floor * k;
    const p = giantPic(B.frames[shown].url);
    if (p) ctx.drawImage(p, bx, by, B.w * k, B.h * k);
  }
  if (lie > 0) {
    const pic = giantPic(GIANT_LIE.url);
    if (pic) {
      // (its breath: its back rises and falls a little over its belly on the floor)
      const sy = k * (1 + 0.012 * L.breath);
      ctx.globalAlpha = base * lie;
      ctx.drawImage(pic, -GIANT_LIE.mid * k, -GIANT_LIE.floor * sy, GIANT_LIE.w * k, GIANT_LIE.h * sy);
    }
  }
  ctx.restore();
}
const smooth = (u: number): number => u * u * (3 - 2 * u);
/** lying down, the standing giant sinks, and at `at` of the way down gives way to the lying picture over `over` of it (a quick swap:
 *  a long cross-fade showed two animals at once, the stills of ENG-33T); getting up the other way */
const LIE_SWAP = { at: 0.45, over: 0.2 } as const;

/** a stamp's dust at its front feet, and a spared miss's rumble: a few short strokes off the ground (code-drawn touches) */
function drawDust(ctx: CanvasRenderingContext2D, L: GaitLook, tall: number, y: number, d: number) {
  const dust = L.dust >= 0 && L.dust < DUST_S ? 1 - L.dust / DUST_S : 0;
  const rum = L.rumble >= 0 && L.rumble < DUST_S ? 1 - L.rumble / DUST_S : 0;
  if (dust <= 0 && rum <= 0) return;
  const legW = S.legW * tall;
  const a = Math.max(dust, rum * 0.6), spread = (1 - a) * tall * 0.45 + legW, fx = Math.max(L.feet[0] * d, L.feet[2] * d) * d;
  ctx.save();
  ctx.strokeStyle = `rgba(222, 214, 184, ${(0.8 * a).toFixed(3)})`;
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.beginPath();
  for (let q = 0; q < 6; q++) {
    const side = q < 3 ? -1 : 1, k = (q % 3) + 1;
    const bx = fx + (side * spread * k) / 3;
    ctx.moveTo(bx, y - 3);
    ctx.lineTo(bx + side * 9, y - 8 - a * 9 * k);
  }
  ctx.stroke();
  ctx.restore();
}

/**
 * THE MARK a nose-to-nose closing's giant comes to (gait.ts markOf): the painted ring of pale pebbles round a worn hollow (giantArtData.ts
 * RING_ART), laid on the floor under its head, as wide as the room he has there (`room`: gait.ts noseRoom), its bottom edge a little
 * below the floor line. `lit`: he stands on it and his hold counts: it shows a little of the cave's light (a code-drawn glow), as the
 * firm print he holds does (drawPrint)
 */
export const RING_DRAW = { wide: 2.3, flat: 0.36, sink: 6 } as const;
export function drawMark(ctx: CanvasRenderingContext2D, x: number, y: number, room: number, lit: boolean): void {
  const pic = giantPic(RING_ART.url);
  if (!pic) return;
  const w = RING_DRAW.wide * room, h = w * RING_DRAW.flat, sx = w / RING_ART.w, sy = h / RING_ART.h;
  ctx.save();
  ctx.drawImage(pic, x - RING_ART.base[0] * sx, y + RING_DRAW.sink - RING_ART.base[1] * sy, w, h);
  if (lit) glow(ctx, x, y + RING_DRAW.sink - h * 0.5, w * 0.48, h * 0.42);
  ctx.restore();
}

/** the cave's light on a piece he holds (a code-drawn touch): a soft teal wash over it */
function glow(ctx: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number) {
  ctx.globalCompositeOperation = 'lighter';
  ctx.fillStyle = 'rgba(90, 190, 160, 0.32)';
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalCompositeOperation = 'source-over';
}

/**
 * the mud wall a closing's stamp breaks (giantArtData.ts WALL_ART), painted. WHOLE: its packed column drawn at one scale, its column
 * WALL_DRAW.over px a side wider than the wall piece; the side he walks up to (the one the giant comes from) stands exactly on the
 * piece's face, so he stops where the paint stops and never walks into it, and the rest goes past the far side. Its flat top under the
 * roof, its spilled foot on the floor, and between them its mud bands repeated (the band rows of the painting, squeezed a little to
 * fit a whole number), so a wall of any height stands whole without stretching. BROKEN: the low heap and its two stumps at the same
 * scale, its middle on the column's, its bottom on the floor, its chunks thrown the way the giant walks. Mirrored for one walking left
 */
export const WALL_DRAW = { over: 8, top: 209, band: 18 } as const;
export function drawWall(ctx: CanvasRenderingContext2D, wall: { x: number; y: number; w: number; h: number }, dir: 1 | -1, broken: boolean): void {
  const A = broken ? WALL_ART.broken : WALL_ART.whole, pic = giantPic(A.url);
  if (!pic) return;
  const C = WALL_ART.whole.column, s = (wall.w + 2 * WALL_DRAW.over) / (C.x1 - C.x0);
  const foot = wall.y + wall.h, face = dir > 0 ? wall.x : wall.x + wall.w;
  ctx.save();
  ctx.translate(face, foot);
  ctx.scale(dir, 1);
  // (in its own frame: x 0 the face he walks up to, x on the way the giant walks)
  const mid = (C.mid - WALL_ART.whole.face) * s;
  if (broken) {
    ctx.drawImage(pic, mid - A.column.mid * s, -A.h * s, A.w * s, A.h * s);
    ctx.restore();
    return;
  }
  // (its foot: the painting's rows from the last band down, on the floor; its top: the rows down to there, under the roof; between:
  //  the band rows from the first crease down, as many whole times as fit)
  const W = A.w * s, x0 = -WALL_ART.whole.face * s, T = WALL_DRAW.top, footH = (A.h - T) * s, topH = T * s;
  const room = wall.h - footH - topH, unit = (T - WALL_DRAW.band) * s, n = Math.max(0, Math.round(room / unit)), each = n ? room / n : 0;
  for (let i = n - 1; i >= 0; i--) ctx.drawImage(pic, 0, WALL_DRAW.band, A.w, T - WALL_DRAW.band, x0, -wall.h + topH + i * each, W, each + 0.5);
  ctx.drawImage(pic, 0, 0, A.w, T, x0, -wall.h, W, topH + 0.5);
  ctx.drawImage(pic, 0, T, A.w, A.h - T, x0, -footH, W, footH);
  ctx.restore();
}

/**
 * a firm print on the floor: the painted sole with its three claw scrapes (giantArtData.ts PRINT_ART), seen from above, laid flat on
 * the floor at the print (`size`: about the sole's length), its claws the way the giant walks. `held`: it is the print a stamp would put
 * him back on now, and shows a little of the cave's light (a code-drawn glow)
 */
export const PRINT_DRAW = { long: 1.15, flat: 0.24, sink: 4 } as const;
export function drawPrint(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, dir: 1 | -1, held: boolean): void {
  const pic = giantPic(PRINT_ART.url);
  if (!pic) return;
  const w = PRINT_DRAW.long * size, h = w * PRINT_DRAW.flat;
  ctx.save();
  ctx.translate(x, y + PRINT_DRAW.sink);
  ctx.scale(dir, 1);
  ctx.drawImage(pic, -w / 2, -h, w, h);
  if (held) glow(ctx, 0, -h / 2, w * 0.52, h * 0.6);
  ctx.restore();
}

/**
 * a falling foot's shadow on its print (world px): `u` 0 as it first shows .. 1 as the foot lands; it darkens and closes in to the
 * sole's own size, so the place to be clear of reads before the foot is down
 */
export function drawFootShadow(ctx: CanvasRenderingContext2D, x: number, y: number, tall: number, u: number): void {
  const half = FOOT_HALF * tall * (1.9 - 0.8 * u);
  ctx.save();
  ctx.fillStyle = `rgba(6, 10, 8, ${(0.22 + 0.45 * u).toFixed(3)})`;
  ctx.beginPath();
  ctx.ellipse(x, y - 4, half, 7 + 3 * u, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = `rgba(216, 210, 182, ${(0.25 + 0.5 * u).toFixed(3)})`;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(x, y - 4, half, 7 + 3 * u, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

/** THE SIGN NEAR HIM (gait.ts hushOf): its disc's radius (world px), how far over his drawn head it floats, and its pulse (s) */
export const HUSH = { r: 56, over: 16, pulse: 1.1 } as const;
const HUSH_ICE = '#e4f6ff', HUSH_INK = 'rgba(10, 24, 36, 0.78)', HUSH_RING = '#9fdcff', HUSH_ALARM = '#ff7a52';
/** where the sign's middle floats over him (world px): over his drawn head, whatever he is doing */
export const hushAt = (p: { x: number; y: number }): { x: number; y: number } => ({ x: p.x, y: p.y - HERO_DRAWN - HUSH.over - HUSH.r });
/**
 * THE SIGN NEAR HIM: a snowflake in a dark disc over his head, "when it stops, we freeze". `n` (0..1) is how strongly it shows
 * (gait.ts hushOf: it grows in as the giant's head lifts to announce a stop, whole while it listens); `alarm`: it heard him (its tell,
 * its stamp), the ring goes hot. A slow pulse while it listens, so it reads as alive and not as a HUD badge. Nothing made per frame
 */
export function drawHush(ctx: CanvasRenderingContext2D, p: { x: number; y: number }, n: number, alarm: boolean, t: number): void {
  if (!(n > 0)) return;
  const c = hushAt(p), k = Math.min(1, n);
  const beat = k >= 1 ? 1 + 0.06 * Math.sin((2 * Math.PI * t) / HUSH.pulse) : 1;
  const R = HUSH.r * (0.72 + 0.28 * k) * beat;
  ctx.save();
  ctx.globalAlpha *= 0.35 + 0.65 * k;
  // (the disc, and its ring: ice, hot when it heard him)
  ctx.fillStyle = HUSH_INK;
  ctx.beginPath();
  ctx.arc(c.x, c.y, R, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = alarm ? HUSH_ALARM : HUSH_RING;
  ctx.lineWidth = R * 0.1;
  ctx.stroke();
  // (the flake: six arms, each with a V near its tip; dark under, ice over, so it reads on light ground and dark)
  const arm = R * 0.64, v = R * 0.2, at = arm * 0.58;
  ctx.lineCap = 'round';
  for (const [w, col] of [[R * 0.2, 'rgba(6, 16, 24, 0.9)'], [R * 0.11, alarm ? '#fff1ea' : HUSH_ICE]] as const) {
    ctx.strokeStyle = col;
    ctx.lineWidth = w;
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3 - Math.PI / 2, ca = Math.cos(a), sa = Math.sin(a);
      ctx.moveTo(c.x, c.y);
      ctx.lineTo(c.x + ca * arm, c.y + sa * arm);
      const bx = c.x + ca * at, by = c.y + sa * at;
      for (const sgn of [-1, 1]) {
        const b = a + sgn * 0.75;
        ctx.moveTo(bx, by);
        ctx.lineTo(bx + Math.cos(b) * v, by + Math.sin(b) * v);
      }
    }
    ctx.stroke();
  }
  ctx.restore();
}
