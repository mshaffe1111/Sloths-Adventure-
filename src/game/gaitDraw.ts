/**
 * gaitDraw — a walking giant's body, drawn in parts (gait.ts walks it; pieces/gaitPiece.ts runs it): body, head, tail and its two far
 * legs BEHIND him (the piece's 'world' layer), its two near legs IN FRONT of him ('front'), so he can walk in under it. STAND-IN
 * SHAPES, sized from how tall the stage says it stands (GaitDef.tall; unset, five times his height), until the painted giant lands:
 * a dark, long, low-slung body with the cave's light along its back, a heavy head with a pale snout, three long claws a foot.
 *
 * Its feet stand where its footfalls put them (GaitRun.feet): a front foot lands on the lead print, a hind foot one body's length
 * behind it (hindOf: a whole number of strides, so it comes down on a print a front foot has left). Its shoulders ride over its front
 * feet's reach and its hips a body's length behind them, at its own steady pace. What it is doing shows on its head: low as it walks, lifting before a stop (gait.ts headUp),
 * up while it listens, swung round toward him for the tell, down at the ground for the closing's sniff.
 *
 * A stride reads as a walk when four of them (one foot's own step) are about three quarters of how tall it stands; a stage that
 * wants it faster makes it taller or its steps quicker. Nothing here rolls or keeps time: every pose is read from the gait's own
 * state. No stage id, world number, seed or x.
 */
import { FOOT_HALF, GAIT_REST, HERO_DRAWN, beatOfGait, bodyBefore, gaitX, headUp, lying, noseMark, strideNow, tallOf, type GaitDef } from './gait.ts';
import type { GaitRun } from './pieces/gaitPiece.ts';
import type { PieceLayer } from './stagePiece.types.ts';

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

const INK = '#1c2721', INK_FAR = '#141c18', BELLY = '#243229', RIM = 'rgba(126, 226, 196, 0.5)', CLAW = '#d8d2b6', SNOUT = '#3a4a40';
/** how long a stamp's dust and a spared miss's rumble lines show (s) */
const DUST_S = 0.7;
/** the parts' sizes as shares of how tall it stands */
const S = { leg: 0.5, legW: 0.12, head: 0.15, lift: 0.09, tail: 0.18, rump: 0.2, chest: 0.14 } as const;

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
}
export const newLook = (): GaitLook => ({ at: NaN, feet: [0, 0, 0, 0], lift: [0, 0, 0, 0], shoulder: 0, hip: 0, up: 0, turn: 0, back: 0, sniff: 0, nose: 0, toHim: 1, dust: Infinity, rumble: Infinity, down: 0, breath: 0 });

/** a sleeping giant breathes in and out once in this many seconds */
export const BREATH_S = 4.4;
/** lying, its paws are tucked this far ahead of the joint they hang from (a share of how tall it stands): the forepaws out under its
 *  chin, the hind paws folded in beside its belly */
const TUCK = { front: 0.2, hind: 0.13 } as const;

/** NOSE TO NOSE: how far over his height (HERO_DRAWN) its nose's underside hangs through the hold, and in its sniff (px). His drawn
 *  head, standing, is about 10 px under that measure (the first stills, upright and sideways): seen, the hold's gap is "a hand" of
 *  his, about 19 px, and the sniff's a touch, about 4 px, never into his head */
export const NOSE_HAND = 0.1 * HERO_DRAWN, NOSE_TOUCH = -6;
/** where its head hangs over the mark through the hold (world px; `y` up from its floor; `r` the head's size): its snout over the
 *  mark, its underside a hand above his head. The drawer's pose, the view's frame and the tests read this one place */
export function noseHead(def: Pick<GaitDef, 'x' | 'dir' | 'far' | 'stride'>, tall: number): { x: number; up: number; r: number } {
  const r = S.head * tall;
  return { x: noseMark(def) - def.dir * r, up: HERO_DRAWN + NOSE_HAND + 0.74 * r, r };
}

/** how long its head takes to swing into a stop's own pose and out of it again (s) */
const SWING_S = 0.4;

/** read the pose from the gait's state into the giant's own record. `heroX`: where he is (the tell turns to him) */
export function gaitLook(r: GaitRun, t: number, heroX: number): GaitLook {
  const L = r.look;
  if (L.at === t) return L;
  const { def, set, s, tall } = r;
  const d = def.dir, lead = gaitX(def, s);
  // (standing for him, gait.ts KEEP_IN, all four feet are down: `t` counts the s it has stood)
  const walks = (s.phase === 'walk' || s.phase === 'off' || s.phase === 'home') && !s.kept;
  const u = walks ? Math.min(1, Math.max(0, s.t / set.stepS)) : 0;
  const b = s.phase === 'walk' || s.phase === 'stop' ? beatOfGait(set, s) : undefined;
  const stride = strideNow(def, set, s);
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
  L.up = headUp(set, s);
  L.turn = s.phase === 'tell' ? Math.min(1, s.t / 0.25) : s.phase === 'stamp' ? Math.max(0, 1 - s.t / 0.5) : 0;
  // (a stop's own pose, swung into and out of: a look back along its path, a short sniff at the ground)
  const inStop = s.phase === 'stop' ? Math.max(0, Math.min(1, s.t / SWING_S, (s.stopLen - s.t) / SWING_S)) : 0;
  L.back = b?.kind === 'look' ? inStop : 0;
  // (IT KEEPS TO HIM: standing for him its head swings back along its path to him; walking on, it swings ahead again through that step)
  if (s.phase === 'walk' && s.kept) L.back = Math.min(1, s.t / SWING_S);
  else if (s.phase === 'walk' && s.unkept) L.back = Math.max(0, 1 - s.t / SWING_S);
  L.sniff = s.phase === 'sniff' ? Math.min(1, s.t / 0.5) : b?.kind === 'sniff' ? inStop * 0.45 : 0;
  // (NOSE TO NOSE: its head comes down over the mark as its script's last foot lands, and lifts on its first step on. Read from the
  //  script's own place, so a tell and a stamp in its stand come back to the same pose with no jump)
  L.nose = 0;
  if (def.closing?.nose) {
    const over = s.beat >= set.beats.length, lastStep = s.phase === 'walk' && s.beat === set.beats.length - 1 && !!b && !b.half && s.step === b.steps - 1 && stride > 0 && lead + d * stride === def.x + d * def.far;
    L.nose = lastStep ? ease : s.phase === 'stop' && s.beat === set.beats.length - 1 ? 1 : over && (s.phase === 'stand' || s.phase === 'tell' || s.phase === 'stamp' || s.phase === 'sniff') ? 1 : s.phase === 'off' && s.step === 0 ? 1 - ease : 0;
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

function leg(ctx: CanvasRenderingContext2D, topX: number, topY: number, footX: number, footY: number, w: number, d: number, far: boolean) {
  ctx.strokeStyle = far ? INK_FAR : INK;
  ctx.lineWidth = w;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  // (a knee, bent back a little: thigh, then shin down to the foot)
  const kx = (topX + footX) / 2 - d * w * 0.55, ky = (topY + footY) / 2 - w * 0.2;
  ctx.beginPath();
  ctx.moveTo(topX, topY);
  ctx.lineTo(kx, ky);
  ctx.lineTo(footX, footY - w * 0.42);
  ctx.stroke();
  // three long claws, curled forward
  ctx.strokeStyle = far ? '#a9a48e' : CLAW;
  ctx.lineWidth = Math.max(2, w * 0.16);
  ctx.beginPath();
  for (let k = 0; k < 3; k++) {
    const cx = footX + d * w * (0.02 + k * 0.24);
    ctx.moveTo(cx, footY - w * 0.5);
    ctx.quadraticCurveTo(cx + d * w * 0.34, footY - w * 0.42, cx + d * w * 0.4, footY - 1);
  }
  ctx.stroke();
}

/** draw one giant's parts for a layer (world px): 'world' its body, head and tail and its two far legs; 'front' its two near legs */
export function drawGait(ctx: CanvasRenderingContext2D, layer: PieceLayer, r: GaitRun, t: number, heroX: number): void {
  if (layer !== 'world' && layer !== 'front') return;
  const L = gaitLook(r, t, heroX);
  const tall = r.tall, y = r.def.y, d = r.def.dir;
  const legLen = S.leg * tall, legW = S.legW * tall;
  // (lying, its belly is on the floor: its joints come down to a leg's thickness over it, its back to GAIT_REST.low of its height, and
  //  its back rises and falls a little with its breath)
  const jointY = y - legLen + L.down * (legLen - legW * 0.8);
  const top = y - tall * (1 - (1 - GAIT_REST.low) * L.down) - L.breath * 0.012 * tall;
  // (the body, rump to chest)
  const x0 = L.hip - d * S.rump * tall, x1 = L.shoulder + d * S.chest * tall;
  ctx.save();
  if (layer === 'front') {
    leg(ctx, L.shoulder, jointY, L.feet[0], y - L.lift[0], legW, d, false);
    leg(ctx, L.hip, jointY, L.feet[3], y - L.lift[3], legW, d, false);
    // (a stamp's dust at its front feet, and a spared miss's rumble: a few short strokes off the ground)
    const dust = L.dust >= 0 && L.dust < DUST_S ? 1 - L.dust / DUST_S : 0;
    const rum = L.rumble >= 0 && L.rumble < DUST_S ? 1 - L.rumble / DUST_S : 0;
    if (dust > 0 || rum > 0) {
      const a = Math.max(dust, rum * 0.6), spread = (1 - a) * tall * 0.45 + legW, fx = Math.max(L.feet[0] * d, L.feet[2] * d) * d;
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
    }
    ctx.restore();
    return;
  }
  leg(ctx, L.hip + d * legW * 0.5, jointY, L.feet[1], y - L.lift[1], legW * 0.9, d, true);
  leg(ctx, L.shoulder + d * legW * 0.5, jointY, L.feet[2], y - L.lift[2], legW * 0.9, d, true);
  // the tail: short and thick, behind the rump
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.moveTo(x0 + d * 0.05 * tall, top + tall * 0.2);
  ctx.quadraticCurveTo(x0 - d * S.tail * tall, top + tall * 0.3, x0 - d * S.tail * 0.75 * tall, jointY + legW * 0.2);
  ctx.quadraticCurveTo(x0, jointY, x0 + d * 0.12 * tall, jointY - legW * 0.2);
  ctx.fill();
  // the body: a long back, humped over the hips and the shoulders, a belly slung a little under the joints
  const len = x1 - x0;
  ctx.beginPath();
  ctx.moveTo(x0, jointY - legW * 0.3);
  ctx.bezierCurveTo(x0 - d * 0.06 * tall, top + tall * 0.12, x0 + len * 0.22, top - tall * 0.01, x0 + len * 0.5, top + tall * 0.03);
  ctx.bezierCurveTo(x0 + len * 0.78, top + tall * 0.0, x1 + d * 0.05 * tall, top + tall * 0.14, x1, jointY - legW * 0.5);
  ctx.bezierCurveTo(x0 + len * 0.72, jointY + legW * 0.75, x0 + len * 0.28, jointY + legW * 0.75, x0, jointY - legW * 0.3);
  ctx.fill();
  // (its belly's shade, and the cave's light along its back)
  ctx.fillStyle = BELLY;
  ctx.beginPath();
  ctx.ellipse(x0 + len * 0.5, jointY - legW * 0.1, Math.abs(len) * 0.34, legW * 0.55, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = RIM;
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x0 + len * 0.08, top + tall * 0.13);
  ctx.bezierCurveTo(x0 + len * 0.26, top + tall * 0.005, x0 + len * 0.7, top + tall * 0.035, x0 + len * 0.95, top + tall * 0.13);
  ctx.stroke();
  // the head on its neck: low as it walks, up as it listens, swung round toward him for the tell, down at the ground for the sniff
  const hr = S.head * tall;
  const neckX = x1 - d * 0.03 * tall, neckY = top + tall * 0.2;
  // (where the head hangs: forward and low; lifted; or round toward him and level with its shoulder; asleep, down on its forepaws)
  const fwdX = neckX + d * 0.24 * tall, fwdY = neckY + (0.2 - 0.26 * L.up) * tall + L.down * (y - hr * 0.95 - (neckY + 0.2 * tall));
  const himX = neckX + L.toHim * 0.2 * tall * (L.toHim === d ? 1.2 : 0.55), himY = neckY + 0.06 * tall;
  // (a look back: its head swung right round over its shoulder, level, the way it came)
  const backX = neckX - d * 0.12 * tall, backY = neckY - 0.02 * tall;
  let hx = fwdX + (backX - fwdX) * L.back, hy = fwdY + (backY - fwdY) * L.back;
  // (NOSE TO NOSE: down over the mark, its nose a hand above his head; its sniff brings it down to him, a touch)
  if (L.nose > 0) {
    const H = noseHead(r.def, tall);
    hx += (H.x - hx) * L.nose;
    hy += (y - H.up - hy) * L.nose;
  }
  hx += (himX - hx) * L.turn;
  hy += (himY - hy) * L.turn;
  if (r.def.closing?.nose) hy += L.sniff * (NOSE_HAND - NOSE_TOUCH);
  else {
    hy += L.sniff * (y - hr * 0.75 - hy);
    hx += L.sniff * d * 0.04 * tall;
  }
  const face = L.turn > 0.5 ? L.toHim : L.back > 0.5 ? -d : d;
  ctx.strokeStyle = INK;
  ctx.lineWidth = hr * 1.45;
  ctx.beginPath();
  ctx.moveTo(neckX, neckY);
  ctx.lineTo(hx, hy);
  ctx.stroke();
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.ellipse(hx, hy, hr * 1.1, hr * 0.92, 0, 0, Math.PI * 2);
  ctx.fill();
  // (its long pale snout shows which way its head points; blind: no eye, only the ear its listening shows on)
  ctx.fillStyle = SNOUT;
  ctx.beginPath();
  ctx.ellipse(hx + face * hr * 1.0, hy + hr * 0.3, hr * 0.62, hr * 0.44, face * 0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = CLAW;
  ctx.beginPath();
  ctx.ellipse(hx + face * hr * 1.48, hy + hr * 0.28, hr * 0.13, hr * 0.1, 0, 0, Math.PI * 2);
  ctx.fill();
  const hear = Math.max(L.up, L.turn, L.back);
  ctx.fillStyle = `rgba(126, 226, 196, ${(0.22 + 0.6 * hear).toFixed(3)})`;
  ctx.beginPath();
  ctx.ellipse(hx - face * hr * 0.45, hy - hr * 0.82, hr * 0.2, hr * 0.36, face * 0.45, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = RIM;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.ellipse(hx, hy, hr * 1.1, hr * 0.92, 0, Math.PI * 1.05, Math.PI * 1.9);
  ctx.stroke();
  // (the tell: it has heard him. Two short arcs off its ear, toward him)
  if (L.turn > 0) {
    ctx.strokeStyle = `rgba(190, 245, 225, ${(0.85 * L.turn).toFixed(3)})`;
    ctx.lineWidth = 3;
    const ex = hx - face * hr * 0.45, ey = hy - hr * 0.95;
    ctx.beginPath();
    for (let k = 1; k <= 2; k++) {
      ctx.moveTo(ex + Math.cos(face > 0 ? -Math.PI * 0.42 : Math.PI * 1.08) * hr * (0.45 + 0.32 * k), ey + Math.sin(face > 0 ? -Math.PI * 0.42 : Math.PI * 1.08) * hr * (0.45 + 0.32 * k));
      ctx.arc(ex, ey, hr * (0.45 + 0.32 * k), face > 0 ? -Math.PI * 0.42 : Math.PI * 1.08, face > 0 ? -Math.PI * 0.08 : Math.PI * 1.42);
    }
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * THE MARK a nose-to-nose closing's giant comes to (gait.ts noseMark; a STAND-IN for its painted art): the middle of the circle its
 * prints make, read as part of the cave floor and not as a sign: a worn hollow of pressed mud, the prints' own colour, midway between
 * two of them, with a ring of pale river pebbles round its rim, as wide as the room he has there. Laid out by number alone: the
 * same every frame, nothing rolled. `lit`: he stands on it and his hold counts: it shows a little of the cave's light, as the
 * firm print he holds does (drawPrint)
 */
export function drawMark(ctx: CanvasRenderingContext2D, x: number, y: number, room: number, lit: boolean): void {
  ctx.save();
  ctx.fillStyle = lit ? 'rgba(150, 226, 200, 0.3)' : 'rgba(122, 102, 78, 0.5)';
  ctx.beginPath();
  ctx.ellipse(x, y - 4, room * 0.82, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = lit ? 'rgba(170, 240, 215, 0.9)' : 'rgba(196, 190, 166, 0.8)';
  ctx.beginPath();
  for (let k = 0; k < 9; k++) {
    const a = (k / 9) * Math.PI * 2 + 0.35, px = x + Math.cos(a) * room, py = y - 4 + Math.sin(a) * 6, r = 3 + (k % 3);
    ctx.moveTo(px + r, py);
    ctx.ellipse(px, py, r, r * 0.62, 0, 0, Math.PI * 2);
  }
  ctx.fill();
  ctx.restore();
}

const MUD = ['#5a4733', '#4a3a2a', '#3c2f22'] as const;
/**
 * the wall piece a closing's stamp breaks, a STAND-IN for its painted art: standing, a packed column of mud from its top to the floor,
 * cracked; broken, a low heap of its lumps where it stood, more of them thrown the way the giant was walking, so the way out reads as
 * broken open and not as a wall that was never there. Laid out by number alone: the same every frame, nothing rolled
 */
export function drawWall(ctx: CanvasRenderingContext2D, wall: { x: number; y: number; w: number; h: number }, dir: 1 | -1, broken: boolean): void {
  const foot = wall.y + wall.h, cx = wall.x + wall.w / 2, half = wall.w / 2 + 10;
  ctx.save();
  if (!broken) {
    ctx.fillStyle = MUD[1];
    ctx.beginPath();
    ctx.moveTo(cx - half - 8, foot);
    ctx.bezierCurveTo(cx - half - 2, foot - wall.h * 0.4, cx - half + 6, wall.y + wall.h * 0.2, cx - half + 2, wall.y - 6);
    ctx.lineTo(cx + half - 2, wall.y - 6);
    ctx.bezierCurveTo(cx + half - 6, wall.y + wall.h * 0.2, cx + half + 2, foot - wall.h * 0.4, cx + half + 8, foot);
    ctx.fill();
    // (packed in layers: darker bands, and one long crack)
    ctx.strokeStyle = MUD[2];
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let k = 1; k < 6; k++) {
      const by = wall.y + (wall.h * k) / 6;
      ctx.moveTo(cx - half + 4, by);
      ctx.quadraticCurveTo(cx, by + (k % 2 ? 7 : -6), cx + half - 4, by + 2);
    }
    ctx.moveTo(cx - 6, wall.y + wall.h * 0.12);
    ctx.lineTo(cx + 8, wall.y + wall.h * 0.34);
    ctx.lineTo(cx - 4, wall.y + wall.h * 0.55);
    ctx.lineTo(cx + 6, wall.y + wall.h * 0.8);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(126, 226, 196, 0.3)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx - dir * (half - 1), wall.y + 4);
    ctx.lineTo(cx - dir * (half + 4), foot - 8);
    ctx.stroke();
    ctx.restore();
    return;
  }
  // (the two stumps left at its sides, then the heap)
  for (let k = 0; k < 9; k++) {
    const side = k < 3 ? (k - 1) * 0.7 : (k - 2) * 0.55 * dir;
    const r = Math.max(9, wall.w * (0.5 - 0.04 * k));
    ctx.fillStyle = MUD[k % 3];
    ctx.beginPath();
    ctx.ellipse(cx + side * wall.w * 1.1, foot - r * 0.5 - (k < 3 ? r * 0.5 * (1 - Math.abs(k - 1)) : 0), r, r * 0.66, (k * 0.7) % 1.1, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/**
 * a firm print on the floor (a STAND-IN for the painted three-claw mud print): a pressed oval and three long toes, the way the giant
 * walks. `held`: it is the print a stamp would put him back on now, and shows a little of the cave's light
 */
export function drawPrint(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, dir: 1 | -1, held: boolean): void {
  ctx.save();
  // (pressed mud, paler than the floor's moss so it reads in the dark; its heel, then three toes ahead of it)
  ctx.fillStyle = held ? 'rgba(150, 226, 200, 0.5)' : 'rgba(122, 102, 78, 0.8)';
  ctx.beginPath();
  ctx.ellipse(x - dir * size * 0.14, y - 5, size * 0.3, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = held ? 'rgba(170, 240, 215, 0.9)' : 'rgba(122, 102, 78, 0.9)';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  for (let k = -1; k <= 1; k++) {
    ctx.moveTo(x + dir * size * 0.2, y - 5 + k * 3);
    ctx.lineTo(x + dir * size * 0.5, y - 5 + k * 5);
  }
  ctx.stroke();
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
