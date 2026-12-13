/**
 * friends — THE FRIENDS' CHIMNEY (ENG-39C B5; 3-9 beat 9, reference/design/v2/3-9.md §2): a tall shaft he cannot climb alone. When he
 * reaches its foot the ones he helped come back, each only once its want is calmed (its Wire, `want:<id>`), and each lends its thing,
 * bottom to top, one after another, so he climbs while the next one comes:
 *
 *   'steps'  the pangolin mum and her pup roll in (the balls, rocked, never spun) and curl into a STEP, the pup on her back: a solid
 *            block the size of the two painted curls stacked (FRIENDS.step), laid broken (not there) and made whole the step they land
 *   'root'   the bats fly in carrying a root and hang it across the shaft: a real root (a Rope, as direct/lay.ts lays a Root) he hangs
 *            and creeps, added to the stage's ropes the step they land (PieceHost.addRope), never there before
 *   'light'  the salamander climbs into the crack and LIGHTS it: its light opens in the dark (pieces/darkLights.ts), and the ledge its
 *            row names (the chimney's top hold) is laid broken and made whole the step the light comes up: the light is the key
 *
 * A lost heart in or after the chimney comes back with every piece in place (a calmed want stays calm): every piece whose Wire is on is
 * landed at once on the respawn, nothing replays. A row whose foot he has not reached yet waits for him.
 *
 * Pure: the rows, the schedule, one step, the builder's check (friendsFaults: the SOFTLOCK GUARD) and the stage as the check walks it
 * (friendsSolved). pieces/friendsPiece.ts runs it; friendsArt.ts draws it. No canvas, no engine, no stage id.
 */
import { evalWire, wireIds, type Wire } from './puzzleKit.ts';
import { HANG_DROP, ROOT_SPEED } from './rope.ts';
import type { GeneratedStage } from './stageGenerator.ts';
import type { Platform, Rope } from './types.ts';
import type { Zone } from './zones.ts';

/** one piece of the chimney as a level writes it (direct/lay.ts Beat.friends), bottom to top */
export type FriendRow =
  /** the pangolins curl into a step on the floor at `floor`, its middle at `x`; they roll in from that side (`from` -1: from smaller x) */
  | { kind: 'steps'; on: Wire; x: number; floor: number; from: -1 | 1 }
  /** the bats hang a root across: its ends, the floor under its near end and how far over it (as a lay.ts Root), and the floor under
   *  its far end when that is another height (the ledge across the shaft; unset: the same floor) */
  | { kind: 'root'; on: Wire; x0: number; x1: number; floor: number; up: number; far?: number }
  /** its home crack (the painted crack, w3-39/crack.webp) stands on the floor at `floor`, its middle at `x`: the salamander comes along
   *  that floor from that side (`from`, unset -1), slips in and LIGHTS it, `r` px round the crack's middle (FRIENDS.crackUp over its
   *  foot); `ledge` the hold its light makes (its middle, its top, its width) */
  | { kind: 'light'; on: Wire; x: number; floor: number; r: number; from?: -1 | 1; ledge?: { x: number; y: number; w: number } };

export interface FriendsRow {
  /** he reaches the chimney's foot at this x (the way he walks): the friends come */
  foot: number;
  pieces: FriendRow[];
}

/** a piece as the stage carries it: its row and the id of its platform (a step, a light's ledge) */
export type FriendLaid = FriendRow & { plat?: number };

/** the chimney as the stage carries it (GeneratedStage.friends) */
export interface FriendsLaid {
  foot: number;
  /** the way he walks to it (1: toward bigger x) */
  dir: 1 | -1;
  pieces: FriendLaid[];
}

export const FRIENDS = {
  /** the step: the mum's painted curl (w3-39/mum-curl.webp, 42.0 x 38.2) with her pup curled on her back (pup-curl.webp, 22.2 x 16.0),
   *  the two pictures stacked at their own sizes: 42 wide, 54 tall (the lead's ruling 12-12: a 38 px curl alone leaves a cliff only a
   *  6 px window between his reach alone and the check's credit from the step; 54 leaves 28) */
  step: { w: 42, h: 54, curl: 38 },
  /** the light's ledge is this thick (px) */
  ledgeH: 22,
  /** one piece begins coming this long after the one under it (s), and takes `come` s to land. The first lands `come` s after he reaches
   *  the foot: never more than 2 s standing at a step */
  gap: 1.2,
  come: 1.0,
  /** the ball rolls in from this far off (px); the bats fly in from this far off along the root, from his side (px); the salamander walks
   *  in from this far along its crack's floor (px) */
  roll: 320,
  fly: 280,
  walk: 130,
  /** the light's middle stands this far over the crack's foot (px: the painted crack's middle, 108 tall) */
  crackUp: 54,
  /** its light opens over this long once it is home (s), and glows this far round it while it walks in (px) */
  glow: 0.6,
  climbGlow: 46,
  /** THE FRAMING (ENG-BAT): a coming piece, and a landed one until he has reached it, is kept in the view with him (PieceHost.focus)
   *  for at most `hold` s after it lands, while he is within `near` px of it across. The carried bats reach `batsUp` px over the root's
   *  line (it lifts 40 as they fly in, the bats ride 16 over it, the flying cycle's frames reach 43 over that: batArt.ts FLY_K), its sag
   *  hangs ~20 under; the crack stands 108 (w3-39/crack.webp) */
  hold: 4,
  near: 240,
  batsUp: 100,
  rootSag: 20,
  crackH: 108,
} as const;

export type FriendPhase = 'away' | 'coming' | 'landed';

export interface FriendRun {
  phase: FriendPhase;
  /** game time it began coming, and landed */
  begin: number;
  landed: number;
  /** landed at once on a respawn (nothing arrived: not framed, friendsFocus) */
  snap?: boolean;
}

export interface FriendsRun {
  /** he has reached the foot, and when */
  started: boolean;
  at: number;
  pieces: FriendRun[];
}

export const newFriendsRun = (f: FriendsLaid): FriendsRun => ({ started: false, at: 0, pieces: f.pieces.map(() => ({ phase: 'away', begin: -1, landed: -1 })) });

/** a want-kit Wire read through the want kit (a leaf `want:<id>`; any other leaf reads off: the chimney is the wants' piece) */
export const friendOn = (w: Wire, wantOut: (id: string) => boolean): boolean => evalWire(w, (id) => id.startsWith('want:') && wantOut(id.slice(5)));

/** is he at or past the foot, the way he walks? */
export const atFoot = (f: Pick<FriendsLaid, 'foot' | 'dir'>, heroX: number): boolean => (heroX - f.foot) * f.dir >= 0;

/**
 * One fixed step: the pieces that LANDED this step (indices, onto `landed`: the piece makes them real). Piece i begins coming FRIENDS.gap
 * s after piece i - 1 began (from his reaching the foot), and never before its Wire is on
 */
export function friendsStep(f: FriendsLaid, run: FriendsRun, t: number, heroX: number, on: (w: Wire) => boolean, landed: number[]): void {
  landed.length = 0;
  if (!run.started) {
    if (!atFoot(f, heroX)) return;
    run.started = true;
    run.at = t;
  }
  let prev = run.at - FRIENDS.gap;
  for (let i = 0; i < f.pieces.length; i++) {
    const q = run.pieces[i];
    if (q.phase === 'away' && t >= prev + FRIENDS.gap && on(f.pieces[i].on)) {
      q.phase = 'coming';
      q.begin = t;
    }
    if (q.phase === 'coming' && t >= q.begin + FRIENDS.come) {
      q.phase = 'landed';
      q.landed = t;
      landed.push(i);
    }
    // (the next one comes FRIENDS.gap after this one began; one not begun holds every one over it)
    if (q.phase === 'away') return;
    prev = q.begin;
  }
}

/** a respawn: once he has reached the foot, every piece whose Wire is on is in place at once (onto `landed`, the ones landed now) */
export function friendsRespawn(f: FriendsLaid, run: FriendsRun, t: number, on: (w: Wire) => boolean, landed: number[]): void {
  landed.length = 0;
  if (!run.started) return;
  for (let i = 0; i < f.pieces.length; i++) {
    const q = run.pieces[i];
    if (q.phase === 'landed' || !on(f.pieces[i].on)) continue;
    q.phase = 'landed';
    if (q.begin < 0) q.begin = t - FRIENDS.come;
    q.landed = t;
    q.snap = true;
    landed.push(i);
  }
}

/** how far a coming piece is (0 just begun .. 1 landed) */
export const comeU = (q: FriendRun, t: number): number => (q.phase === 'landed' ? 1 : q.phase === 'away' ? 0 : Math.max(0, Math.min(1, (t - q.begin) / FRIENDS.come)));

/** the box a piece fills as it comes and once landed (world px): its whole path in, its friend's art and the hold it makes */
export function friendBox(p: FriendRow, dir: 1 | -1): { x0: number; y0: number; x1: number; y1: number; top: number } {
  if (p.kind === 'steps') {
    const off = p.x + p.from * FRIENDS.roll;
    return { x0: Math.min(p.x, off) - FRIENDS.step.w / 2, x1: Math.max(p.x, off) + FRIENDS.step.w / 2, y0: p.floor - FRIENDS.step.h, y1: p.floor, top: p.floor - FRIENDS.step.h };
  }
  if (p.kind === 'root') {
    // (the bats fly in from his side: drawn from -dir, friendsPiece.ts)
    const dx = -dir * FRIENDS.fly, y = p.floor - p.up;
    return { x0: Math.min(p.x0, p.x0 + dx), x1: Math.max(p.x1, p.x1 + dx), y0: y - FRIENDS.batsUp, y1: y + FRIENDS.rootSag, top: y };
  }
  const off = p.x + (p.from ?? -1) * FRIENDS.walk;
  const b = { x0: Math.min(p.x, off) - 30, x1: Math.max(p.x, off) + 30, y0: p.floor - FRIENDS.crackH, y1: p.floor, top: p.floor - FRIENDS.crackH };
  if (p.ledge) {
    b.x0 = Math.min(b.x0, p.ledge.x - p.ledge.w / 2);
    b.x1 = Math.max(b.x1, p.ledge.x + p.ledge.w / 2);
    b.y0 = Math.min(b.y0, p.ledge.y);
    b.y1 = Math.max(b.y1, p.ledge.y + FRIENDS.ledgeH);
    b.top = p.ledge.y;
  }
  return b;
}

/**
 * THE FRAMING (ENG-BAT): the box the view keeps in with him this step, or null. A piece COMING, and a landed one until he has reached it
 * (his feet at or over the hold it makes) or FRIENDS.hold s have passed, while he is within FRIENDS.near px of it across: sideways the bats
 * brought the root along the top edge, under the HUD, while he stood at the foot (DIRECT-39). Respawned pieces (landed at once) are not
 * framed: nothing arrives. The engine places it between the HUD band and the view's foot (PieceHost.focus, cameraFollow.ts focusY)
 */
export function friendsFocus(f: FriendsLaid, run: FriendsRun, t: number, hx: number, hy: number): { x0: number; y0: number; x1: number; y1: number } | null {
  let out: { x0: number; y0: number; x1: number; y1: number } | null = null;
  for (let i = 0; i < f.pieces.length; i++) {
    const q = run.pieces[i];
    if (q.phase === 'away') continue;
    if (q.phase === 'landed' && (q.snap || t - q.landed > FRIENDS.hold)) continue;
    const b = friendBox(f.pieces[i], f.dir);
    if (q.phase === 'landed' && hy <= b.top) continue;
    if (hx < b.x0 - FRIENDS.near || hx > b.x1 + FRIENDS.near) continue;
    out = out ? { x0: Math.min(out.x0, b.x0), y0: Math.min(out.y0, b.y0), x1: Math.max(out.x1, b.x1), y1: Math.max(out.y1, b.y1) } : { x0: b.x0, y0: b.y0, x1: b.x1, y1: b.y1 };
  }
  return out;
}

/** the root a 'root' piece hangs (a lay.ts Root: bare ends, the bats at them), with its id */
export function friendRope(p: Extract<FriendRow, { kind: 'root' }>, id: number): Rope {
  return { id, x0: p.x0, x1: p.x1, y: p.floor - p.up, g0: p.floor, g1: p.far ?? p.floor, required: true, look: 'root', speed: ROOT_SPEED } as Rope;
}

/** the platforms a row lays (its steps' and its light's ledge), every one BROKEN (not there) until its friend lands; ids from `next` */
export function friendPlatforms(row: FriendsRow, next: () => number): { laid: FriendLaid[]; platforms: Platform[] } {
  const platforms: Platform[] = [];
  const laid = row.pieces.map((p): FriendLaid => {
    if (p.kind === 'steps') {
      const id = next();
      // (drawn by the friends' art, the painted curl: 'kit' art, never the ground's)
      platforms.push({ id, x: p.x - FRIENDS.step.w / 2, y: p.floor - FRIENDS.step.h, width: FRIENDS.step.w, height: FRIENDS.step.h, type: 'solid', art: 'kit', broken: true } as Platform);
      return { ...p, plat: id };
    }
    if (p.kind === 'light' && p.ledge) {
      const id = next();
      // (drawn by the friends' art once the light is up, as World 3's glow-cap shelf: 'kit' art, never the ground's)
      platforms.push({ id, x: p.ledge.x - p.ledge.w / 2, y: p.ledge.y, width: p.ledge.w, height: FRIENDS.ledgeH, type: 'solid', art: 'kit', broken: true } as Platform);
      return { ...p, plat: id };
    }
    return { ...p };
  });
  return { laid, platforms };
}

/** what the guard reads of the stage */
export interface FriendsWorld {
  platforms: readonly Platform[];
  zones: readonly Zone[];
  /** the stage's wants: each its id and where its `opens` wall stands (x), if it has one */
  wants: ReadonlyArray<{ id: string; opens?: { x: number } }>;
  spawnX: number;
  width: number;
}

const floorAt = (ps: readonly Platform[], x: number, y: number): boolean => ps.some((p) => !p.broken && p.x <= x && p.x + p.width >= x && Math.abs(p.y - y) < 1);

/**
 * THE BUILDER'S CHECK, in lay.ts's style (what is wrong, in words; none: it may be laid). THE SOFTLOCK GUARD: every piece's Wire names
 * only wants (`want:<id>`) of the stage that the way REQUIRES before the chimney: the want's `opens` wall stands between his start and
 * the foot (wants/check.ts wantFaults proves that wall shut), so he cannot reach the foot with that want uncalmed. A piece on a want he
 * could skip would leave him at a chimney that never fills. And each piece stands where it can: a step on a floor, a root hung clear
 * over a floor, a light inside a dark row, its ledge inside its light
 */
export function friendsFaults(row: FriendsRow, w: FriendsWorld, beat?: string): string[] {
  const out: string[] = [];
  const at = `the friends' chimney${beat ? ` in beat '${beat}'` : ''}`;
  const say = (m: string) => out.push(`${at}: ${m}`);
  if (!(row.foot >= 0 && row.foot <= w.width)) say(`its foot (x ${row.foot}) is outside the world`);
  if (!row.pieces.length) say('it has no pieces');
  row.pieces.forEach((p, i) => {
    const what = `piece ${i + 1} (${p.kind})`;
    const ids = wireIds(p.on);
    if (!ids.length) say(`${what} is on no want`);
    for (const id of ids) {
      if (!id.startsWith('want:')) { say(`${what} reads '${id}': a chimney piece is on a want (want:<id>)`); continue; }
      const want = w.wants.find((q) => q.id === id.slice(5));
      if (!want) { say(`${what} is on want '${id.slice(5)}', which the stage does not lay`); continue; }
      // (required: its wall stands on the way, between his start and the foot)
      const wx = want.opens?.x;
      if (wx === undefined || !((wx - w.spawnX) * (row.foot - wx) > 0)) say(`${what} is on want '${want.id}', which the way does not require before the chimney (its opens wall ${wx === undefined ? 'is not laid' : `at x ${wx} is not between the start (x ${w.spawnX}) and the foot (x ${row.foot})`}): he could reach the foot with it uncalmed and the piece would never come`);
    }
    if (p.kind === 'steps' && !floorAt(w.platforms, p.x, p.floor)) say(`${what}: no floor under it (x ${p.x}, y ${p.floor})`);
    if (p.kind === 'root') {
      if (!(p.x1 > p.x0)) say(`${what} has no length`);
      if (!(p.up >= HANG_DROP + 10)) say(`${what} (${p.up} px up) hangs him with his feet on the floor: it must be ${HANG_DROP + 10} px up or more`);
    }
    if (p.kind === 'light') {
      if (!w.zones.some((z) => z.kind === 'dark' && p.x >= z.x0 && p.x <= z.x1)) say(`${what} at x ${p.x} is in no dark row: its light would show nothing`);
      if (!floorAt(w.platforms, p.x, p.floor)) say(`${what}: its crack stands on no floor (x ${p.x}, y ${p.floor})`);
      if (p.ledge && Math.hypot(p.ledge.x - p.x, p.ledge.y - (p.floor - FRIENDS.crackUp)) > p.r) say(`${what}: its ledge (x ${p.ledge.x}, y ${p.ledge.y}) is outside its light (${p.r} px)`);
    }
  });
  return out;
}

/** the stage as the check and the bots' route walk it: every friend come (its steps and ledges whole, its roots hung). The guard makes
 *  that so before he can reach the foot */
export function friendsSolved(stage: GeneratedStage): GeneratedStage {
  const rows = stage.friends;
  if (!rows?.length) return stage;
  const whole = new Set<number>();
  const roots: Rope[] = [];
  let id = Math.max(0, ...(stage.ropes ?? []).map((r) => r.id));
  for (const f of rows) for (const p of f.pieces) {
    if (p.plat !== undefined) whole.add(p.plat);
    if (p.kind === 'root') roots.push(friendRope(p, ++id));
  }
  return {
    ...stage,
    // (walked once: a check inside the check, kitSolved's, finds it solved already and adds no root twice)
    friends: undefined,
    platforms: stage.platforms.map((p) => (whole.has(p.id) ? { ...p, broken: false } : p)),
    ropes: [...(stage.ropes ?? []), ...roots],
  };
}
