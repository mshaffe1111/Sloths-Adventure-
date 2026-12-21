/**
 * World 4's smaller pieces of play (the Mist Cascades):
 *
 *   chimes   bamboo wind chimes on wooden posts beside a gust lane (4-2, 4-4). They hang still between gusts, start to swing and ring the
 *            way the next gust will blow while it warns, and lean hard with it while it blows. Reading them is the whole lesson: open
 *            the leaf, or let go of the vine, with the wind behind you.
 *   dot help a knot Pokey cannot reach (a vine tied up high, a rope looped over a branch): standing still under it for a moment sends
 *            Dot up to pick it loose, and the vine or rope drops down for him (4-4, 4-8). No button: stand in the right place and she
 *            knows what to do.
 *
 * Pure (no canvas, no engine): the stage builder, the engine and the tests agree on what each one is doing.
 */
import { zoneState, type Zone } from './zones.ts';
import { DOT_LINES } from './dotLinesData.ts';

// ───────────────────────────── chimes ─────────────────────────────

export interface Chime {
  /** the post's foot (world px) and the gust lane it listens to (an index into the stage's zones) */
  x: number;
  y: number;
  zone: number;
  /** it hangs from a soldiers' post's top (4-4, direct/lay.ts): `x` the post, `y` the line it carries, the arm out this way (+1 right).
   *  Drawn with no upright of its own (w4Play.ts drawChime) */
  post?: 1 | -1;
}

/** how near (world px) he hears a chime ring, and sees it: 700, about a sideways phone's view */
export const CHIME_HEAR = 700;

/**
 * Does he hear this chime ring, standing at `x`? It rings for its LANE, wherever its pole hangs (the lead's ruling, ENG-CHIME2): while
 * he is within CHIME_HEAR of the lane's box (its zone's x0..x1) or of the pole itself. A pole-only test let a pole hung inside its lane, or
 * past its far end, first ring with him already in the wind (REL-44 on 0.10.14: 4-3's second lane, 4-4's second lane). A warning heard
 * only inside the wind is no warning.
 */
export function chimeHeard(c: Pick<Chime, 'x'>, z: Pick<Zone, 'x0' | 'x1'>, x: number): boolean {
  return chimeSeen(c, x) || Math.max(z.x0 - x, x - z.x1) <= CHIME_HEAR;
}

/** is the chime's pole itself near enough to be in his view? (Dot's first-time line names the chimes swinging: she says it only here) */
export function chimeSeen(c: Pick<Chime, 'x'>, x: number): boolean {
  return Math.abs(c.x - x) <= CHIME_HEAR;
}

/** the chimes' lean (radians, + toward the right) at time t: still, then swinging and ringing toward the gust, then leaning with it */
export function chimeLean(z: Zone, t: number): { angle: number; ringing: boolean } {
  const s = zoneState(z, t);
  if (s.phase === 'idle') return { angle: Math.sin(t * 1.3) * 0.03, ringing: false };
  if (s.phase === 'warn') {
    // a swing that grows, and tips further toward the coming wind each time
    const amp = 0.12 + 0.35 * s.u;
    return { angle: z.dir * amp * (0.6 + 0.4 * Math.sin(t * 9)), ringing: true };
  }
  return { angle: z.dir * (0.25 + 0.4 * s.strength) + Math.sin(t * 14) * 0.05, ringing: s.strength > 0.5 };
}

// ───────────────────────────── Dot's help ─────────────────────────────

export interface DotKnot {
  /** the knot (world px) Dot flies up to; a knotted vine hangs tied up down to it until she frees it (w4Play.ts tiedBottom) */
  x: number;
  y: number;
  /** where Pokey stands to ask: his middle within [x0, x1], his feet near `ground` */
  x0: number;
  x1: number;
  ground: number;
  /** what comes free: the vine, rope or net it releases (by id; a net tied up out of reach, net.ts Net.off, unrolls: w4Play.ts) */
  releases: { kind: 'vine' | 'rope' | 'net'; id: number };
  /** his spot is on a net's mesh, not on ground (he hangs still there: net.ts stillOnNet); drawn on the mesh (w4Play.ts drawKnot) */
  mesh?: true;
  /**
   * old netting snags her as she picks it (4-5, "the tangle, once"): she is CAUGHT there, never hurt and out of every harm's way, until
   * he comes beside her and keeps still for CAUGHT's time; then she is free and so is the knot
   */
  snag?: true;
  /** where she sets off from, when not from beside his head (a far knot she reaches through a slit: w4Net.ts) */
  from?: { x: number; y: number };
  /**
   * her trip is TIMED (4-5, "send her between rocks, or after the chimes go quiet"): a gust blowing over her path, or a rock warning or
   * falling across it, turns her back to him, unhurt (w4Net.ts tripHazard), and the knot stays tied. Only time is lost
   */
  timed?: true;
  /** the level's name for it (direct/netLay.ts KnotRow.id): its moments, `knot:<name>:caught` and `knot:<name>:free`, are published as
   *  they happen (w4Play.ts, engine.ts moments), so a laid line can wait on one (lay.ts Say.on) */
  name?: string;
}

/** the moments a named knot publishes (a laid line may wait on one: lay.ts Say.on) */
export const knotMoment = (name: string, what: 'caught' | 'free'): string => `knot:${name}:${what}`;

export const DOT_HELP = {
  /** seconds of standing still under the knot before Dot goes */
  ask: 0.6,
  /** seconds she takes to fly up, and to pick the knot */
  fly: 0.9,
  pick: 1.1,
  /** feet this far from the ground line still count as standing there (px) */
  reach: 40,
  /** caught (DotKnot.snag): seconds he keeps still beside her before she is out */
  free: 1.8,
} as const;

/** her times on Easy (World 4's mix, 4-5: "Easy: Dot picks faster"): asked sooner, up quicker, picked quicker (1.7 s to Normal's 2.6 s) */
export const DOT_HELP_EASY = { ask: 0.4, fly: 0.6, pick: 0.7, reach: 40, free: 1.0 } as const;
/** `free`: seconds he keeps still beside her, caught (DotKnot.snag), before she is out (Normal 1.8, Easy 1.0) */
export type KnotTimes = { readonly ask: number; readonly fly: number; readonly pick: number; readonly reach: number; readonly free: number };
/** how near he must be to a caught Dot (px, from his middle to her) to count as beside her */
export const CAUGHT = { beside: 72 } as const;
export const knotTimes = (easy: boolean): KnotTimes => (easy ? DOT_HELP_EASY : DOT_HELP);

/**
 * what Dot says about a knot, the same wherever it is heard: the stage's lesson as he comes up to the first one (protoStage.ts) and her
 * line once he is on its spot (w4Play.ts). Asking, flying up and picking take DOT_HELP's 2.6 s, and the vine drops in under a second.
 */
export const KNOT_TEACH = "That vine is tied up too high! Stand still on the glowing spot beside it, and I'll fly up and untie it. It takes me about three seconds";

/** what Dot says once he is under a knot whose spot is on a net's mesh (DotKnot.mesh: he asks by hanging still there; the lead, 4-5) */
export const KNOT_TEACH_NET = "Hang still under the knot. I'll untie it.";

/**
 * Dot's teach for one knot, held here only (w4Play.ts says it once per stage under its id): a net knot has its own words and its own id,
 * so a player who has heard the vine teach still hears how a net knot is asked for, and it goes out as the stage's own teach (`teach`:
 * GuideOpts.teach, so Tips, Normal's default, lets it through: dotGuideHelp.ts helpAllows; the lead's ruling A, 12-17). Vine and ground
 * knots keep KNOT_TEACH and 'w4:knot' as they were (4-4 and 4-8 have protoStage's stage hint for it on Normal: no second card)
 */
export const knotTeach = (k: { readonly mesh?: true }): { readonly id: string; readonly text: string; readonly teach?: true } =>
  k.mesh ? { id: 'w4:knotNet', text: KNOT_TEACH_NET, teach: true } : { id: 'w4:knot', text: KNOT_TEACH };

export type KnotPhase = 'tied' | 'flying' | 'picking' | 'caught' | 'back' | 'free';

export interface KnotState {
  phase: KnotPhase;
  /** seconds in the current phase (or of asking, while tied) */
  t: number;
  /** turned back (phase 'back'): by a gust or a rock, and where she was when she turned */
  by?: 'gust' | 'rock';
  turnedAt?: { x: number; y: number };
}

export const newKnot = (): KnotState => ({ phase: 'tied', t: 0 });

/** one frame: `asking` = he stands still in the knot's spot */
/** a timed trip turned back (DotKnot.timed): seconds she takes to come back to him, and the knot is tied again */
export const KNOT_BACK = 0.8;

export function stepKnot(k: KnotState, asking: boolean, dt: number, T: KnotTimes = DOT_HELP, o: { snag?: boolean; freeing?: boolean; hazard?: 'gust' | 'rock' | null } = {}): KnotState & { by?: 'gust' | 'rock' } {
  if (k.phase === 'free') return k;
  if (k.phase === 'back') {
    const t = k.t + dt;
    return t >= KNOT_BACK ? { phase: 'tied', t: 0 } : { ...k, t };
  }
  // on her way, or at it: a gust over her path or a rock across it turns her back (a beat early for a rock: on its warning)
  if ((k.phase === 'flying' || k.phase === 'picking') && o.hazard) return { phase: 'back', t: 0, by: o.hazard };
  if (k.phase === 'caught') {
    // she is out only once he has kept still beside her for the whole of it (he moves, it starts again)
    const t = o.freeing ? k.t + dt : 0;
    return t >= T.free ? { phase: 'free', t: 0 } : { phase: 'caught', t };
  }
  if (k.phase === 'tied') {
    const t = asking ? k.t + dt : 0;
    return t >= T.ask ? { phase: 'flying', t: 0 } : { phase: 'tied', t };
  }
  // once she has gone she finishes, whatever he does
  const t = k.t + dt;
  if (k.phase === 'flying') return t >= T.fly ? { phase: 'picking', t: 0 } : { phase: 'flying', t };
  return t >= T.pick ? (o.snag ? { phase: 'caught', t: 0 } : { phase: 'free', t: 0 }) : { phase: 'picking', t };
}

/** where a caught Dot is (beside the knot, on his side of it: where she was picking it) */
export function caughtAt(k: DotKnot): { x: number; y: number } {
  const face = k.x <= knotSpotX(k) ? -1 : 1;
  return { x: k.x - face * 26, y: k.y + 4 };
}

/** is he beside a caught Dot (his middle, feet at feetY, within CAUGHT.beside of her)? */
export function besideDot(k: DotKnot, px: number, feetY: number): boolean {
  const d = caughtAt(k);
  return Math.hypot(px - d.x, feetY - 45 - d.y) <= CAUGHT.beside;
}

/** where Dot hovers at a knot's spot, by his head as he waits there (dotAtKnot's asking place) */
export const dotAskAt = (x: number, feet: number, face: -1 | 1): { x: number; y: number } => ({ x: x + face * 22, y: feet - 92 });
/**
 * where Dot keeps once he is ON a wait place (the lead 12-20, ENG-W4MID: beside him, never over his body): her middle `side` px from his
 * middle on the piece's side (his drawn body reaches about 31 px from his middle, heroSprite.ts; her flying frame 40 at her scale 0.6,
 * dotAtlasData.ts fly2 132 px; and a hair), at his shoulders, `up` px over his feet (he is drawn about 89 tall)
 */
export const DOT_BESIDE = { side: 72, up: 58 } as const;
export const dotBeside = (x: number, feet: number, face: -1 | 1): { x: number; y: number } => ({ x: x + face * DOT_BESIDE.side, y: feet - DOT_BESIDE.up });
/** where he is while he waits on a place: his middle and his feet (the engine's player x and y: heroPoint.ts) */
export type HimAt = { readonly x: number; readonly feet: number };

/** where Dot waits for him at a wait place (WAIT HELP): just over its glowing mark, low, so she and the mark read as one place and she is
 *  clear of her card (with her out, the page puts the card in the band under the top HUD, over the middle: DotGuide.tsx planFor) */
export const dotWaitAt = (x: number, feet: number, face: -1 | 1): { x: number; y: number } => ({ x: x + face * 22, y: feet - WAIT_CUE.over });

/** where he keeps still to free a caught Dot (DotKnot.snag): beside her on his side of the knot, his feet under her middle's height
 *  (besideDot: his middle within CAUGHT.beside of her). Its glowing mark is drawn here while she is caught (w4Play.ts drawKnot) */
export function besidePlace(k: DotKnot): { x: number; feet: number } {
  const d = caughtAt(k);
  const face = k.x <= knotSpotX(k) ? -1 : 1;
  return { x: d.x - face * 36, feet: d.y + 45 };
}

// ───────────────────────────── showing and saying where to wait ─────────────────────────────

/**
 * WAIT HELP (ENG-WAITHELP; the lead's rule 12-20: every place he must wait or stand still is SHOWN, and if he waits still in the wrong
 * place, Dot says where). The tear's cue (w4Net.ts SLIT_CUE, ENG-SLITCUE) as one piece for every World 4 wait place (w4Play.ts):
 * near a piece but keeping still off its place for `stuck` s, Dot goes to the place and waits there (`out`: until he leaves the piece or it
 * is done), the view eases over in `frame` s (w4Play.ts look), and she says the row's line (WAIT_LINE) ONCE a stage (the page says the same
 * words once a stage, dotSay.ts REPEAT.plain), through W4Host.say as the tear's line goes; the card comes down the moment the piece is done
 * (W4Host.unsay). `far`: how near (px) to a ground knot's or a frond's spot counts as near it (as SLIT_CUE.far). `over`: how high over
 * the place's ground Dot waits (dotWaitAt). `lift`: how far over the place's ground the view's middle goes as it eases over (w4Play.ts
 * look): the place below the screen's middle, clear of her card in the top band, held sideways too
 */
export const WAIT_CUE = { stuck: 2, far: 200, frame: 1, over: 52, lift: 130 } as const;

/** the wait places: a knot on a net's mesh (timed or not), a caught Dot on her net, a knot over the ground, a frond's spot */
export type WaitKind = 'netKnot' | 'tangle' | 'groundKnot' | 'frond';
/** each one's row in dotLinesData.ts (a change of words is a text edit in that one row) */
export const WAIT_LINE_ID: Readonly<Record<WaitKind, string>> = { netKnot: 'w4.wait.netKnot', tangle: 'w4.wait.tangle', groundKnot: 'w4.wait.groundKnot', frond: 'w4.wait.frond' };
/** the rows whose words say he is in the WRONG place ("Not there!"): said at a piece, their card comes down the moment he is on its place,
 *  done or not (ENG-MIDPLAY, the lead 12-20: the card said "Not there!" while he hung on the glowing spot until the knot was picked). The
 *  others' words still hold on the place ("Hang still right beside me", "Stand still right here"): they come down once the piece is done */
export const WAIT_OFF_LINE: Readonly<Record<WaitKind, boolean>> = { netKnot: true, tangle: false, groundKnot: true, frond: false };
export const WAIT_LINE: Readonly<Record<WaitKind, string>> = Object.fromEntries(
  (Object.keys(WAIT_LINE_ID) as WaitKind[]).map((k) => [k, DOT_LINES.find((q) => q[0] === WAIT_LINE_ID[k])?.[5] ?? '']),
) as Record<WaitKind, string>;

export interface WaitCue {
  /** which wait it is for (null: none now; a change starts the cue again) */
  kind: WaitKind | null;
  /** seconds he has kept still off the place */
  t: number;
  /** the clock when she said where at this piece (-Infinity: not here) */
  at: number;
  /** Dot is out at the place, waiting for him */
  out: boolean;
  /** its "Not there!" card was taken down as he got on the place (WAIT_OFF_LINE) */
  down?: boolean;
}
export const newWaitCue = (kind: WaitKind | null = null): WaitCue => ({ kind, t: 0, at: -Infinity, out: false });

/**
 * one frame: `near` = he is at the piece (on a net knot's net, on a caught Dot's net, on a ground knot's or a frond's ground nearby: its
 * place included); `stuck` = near, keeping still, off its place. `heard`: the row's line was said already this stage (at any piece).
 * `say`: she says it now. She goes out to the place once he has kept still off it `stuck` s, and stays while he is near
 */
export function stepWaitCue(c: WaitCue, near: boolean, stuck: boolean, dt: number, clock: number, heard: boolean): WaitCue & { say: boolean } {
  const t = near && stuck ? c.t + dt : 0;
  const out = near && (c.out || t >= WAIT_CUE.stuck);
  const say = t >= WAIT_CUE.stuck && c.at === -Infinity && !heard;
  return { kind: c.kind, t, at: say ? clock : c.at, out, say };
}

/** is he near a spot on the ground (his feet on its ground, his middle within WAIT_CUE.far of it)? `gap`: the side its gap is on (a
 *  frond's spot: the way it unrolls, +1 right, -1 left), where he is never near it: only on the spot and back from it */
export function nearSpot(s: { x0: number; x1: number }, ground: number, px: number, feetY: number, gap?: 1 | -1): boolean {
  if (Math.abs(feetY - ground) > DOT_HELP.reach) return false;
  const lo = gap === -1 ? s.x0 : s.x0 - WAIT_CUE.far;
  const hi = gap === 1 ? s.x1 : s.x1 + WAIT_CUE.far;
  return px >= lo && px <= hi;
}

/** which wait a knot is in now (null: none): tied on a net's mesh, or tied over the ground; a caught Dot (DotKnot.snag) waits for him
 *  beside her. A far knot (DotKnot.from: only a slit frees it) has the tear's own cue (w4Net.ts SLIT_CUE) */
export function knotWaitKind(k: Pick<DotKnot, 'mesh' | 'from'> & Partial<DotKnot>, phase: KnotPhase): WaitKind | null {
  if (k.from) return null;
  if (phase === 'tied') return k.mesh ? 'netKnot' : 'groundKnot';
  if (phase === 'caught') return 'tangle';
  return null;
}

/** is he standing in the knot's spot? */
export const underKnot = (k: DotKnot, px: number, feetY: number): boolean =>
  px >= k.x0 && px <= k.x1 && Math.abs(feetY - k.ground) <= DOT_HELP.reach;

/** the middle of a knot's spot, where its glowing mark is painted on the ground */
export const knotSpotX = (k: DotKnot): number => (k.x0 + k.x1) / 2;

/**
 * a wait place's glowing mark (w4Play.ts drawSpotMark; ENG-W4MID, the lead 12-20: the mark tells the truth). Its rim is drawn at the
 * place's own ends, so his middle (the engine's player x: heroSprite.ts draws him round it) inside the rim is on the place and outside
 * it is not; the soft glow reaches `past` beyond the rim, and at least `least` from the middle. A rim drawn wider than its place (it was
 * 10 px past each end) showed him standing on the mark while the place did not count him (castBots' child on 4-3's fronds)
 */
export const SPOT_MARK = { past: 16, least: 34 } as const;
/** the mark's soft glow, for a rim of half-width `rim` (px) */
export const spotGlow = (rim: number): number => Math.max(SPOT_MARK.least, rim + SPOT_MARK.past);

/** how long the mark under a freed knot takes to fade away (s) */
export const KNOT_MARK_FADE = 0.5;

/** how bright the knot's mark on the ground is (0 = gone): it glows while the knot is tied or Dot is at it, and fades once it is free */
export function knotMark(st: KnotState, sinceFree: number): number {
  if (st.phase === 'free') return Math.max(0, 1 - sinceFree / KNOT_MARK_FADE);
  return 1;
}

/**
 * where Dot is while she helps (null when she is not out): hovering by his head as he waits on the spot, then flying up in an arc to
 * the knot, then pecking at it from beside it. `face` is the way she looks (toward the knot). `waiting`: he has kept still near it but off
 * its spot (WAIT HELP), so she hovers at the spot for him before he asks
 */
export function dotAtKnot(k: DotKnot, st: KnotState, t: number, T: KnotTimes = DOT_HELP, waiting = false, him?: HimAt): { x: number; y: number; face: -1 | 1; pecking: boolean; caught?: true; startled?: true } | null {
  const sx = knotSpotX(k);
  const face: -1 | 1 = k.x <= sx ? -1 : 1;
  // beside the knot, on his side of it
  const px = k.x - face * 26;
  const py = k.y + 4;
  // (`him`: he is on the spot (w4Play.ts knotHim): she keeps beside him at his shoulders, never over him, on his side AWAY from the knot:
  //  4-5's timed knot drops its rocks between him and the knot, across her trip, so the knot's side is in their lane (netTimeRow.test.ts);
  //  ENG-W4MID. Else by the spot's head)
  const a = him && !k.from ? dotBeside(him.x, him.feet, (-face) as -1 | 1) : dotAskAt(sx, k.ground, face);
  const hx = k.from ? k.from.x : a.x;
  const hy = k.from ? k.from.y : a.y;
  if (st.phase === 'tied') {
    // (`waiting`: he kept still off the spot, so she waits for him at it, just over its mark (WAIT HELP); as he asks she rises from there)
    const w = dotWaitAt(sx, k.ground, face);
    const wx = waiting && !k.from ? w.x : hx;
    const wy = waiting && !k.from ? w.y : hy + 14;
    if (st.t <= 0) return waiting ? { x: wx, y: wy + Math.sin(t * 6) * 3, face, pecking: false } : null;
    // she comes out and hovers beside him while he keeps still (from her wait over the mark, if she was there)
    const u = Math.min(1, st.t / T.ask);
    return { x: wx + (hx - wx) * u, y: wy + (hy - wy) * u + Math.sin(t * 6) * 3, face, pecking: false };
  }
  if (st.phase === 'flying') {
    const u = Math.min(1, st.t / T.fly);
    const e = u * u * (3 - 2 * u);
    // an arc: up first, then across to the knot
    const x = hx + (px - hx) * e;
    const y = hy + (py - hy) * Math.sin((e * Math.PI) / 2) - 30 * Math.sin(e * Math.PI);
    return { x, y, face, pecking: false };
  }
  if (st.phase === 'back') {
    // turned back: a startled flap back to him (a gust carries her a little its way first), never touched by what turned her
    const from = st.turnedAt ?? { x: px, y: py };
    const u = Math.min(1, st.t / KNOT_BACK);
    const e = 1 - (1 - u) * (1 - u);
    const wob = st.by === 'gust' ? 18 * Math.sin(u * Math.PI) : 0;
    return { x: from.x + (hx - from.x) * e + wob, y: from.y + (hy - from.y) * e - 14 * Math.sin(u * Math.PI) + Math.sin(t * 20) * 2, face: hx < from.x ? -1 : 1, pecking: false, startled: true };
  }
  if (st.phase === 'caught') {
    // tangled at the knot: wriggling where she was picking it (never hurt: she tugs and flaps, she does not fall)
    const c = caughtAt(k);
    return { x: c.x + Math.sin(t * 17) * 2.5, y: c.y + Math.sin(t * 11) * 1.5, face, pecking: false, caught: true };
  }
  if (st.phase === 'picking') {
    // darting in to peck at the knot and back, a few times a second
    const peck = Math.max(0, Math.sin(st.t * 16));
    return { x: px + face * 8 * peck, y: py + Math.sin(t * 9) * 2, face, pecking: true };
  }
  return null;
}
