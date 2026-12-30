/**
 * w5Play — World 5's pieces of play, run together during a stage (the Orchid Sanctuary): the soft ground and its seats (w5Kit.ts SOFT),
 * the stumps to stand by, the trolleys, the props and Meeca's carvings, and the pieces with a file of their own (the chairs, the web, the feast, the rude ones, the
 * moonflowers, the rooms). The rules live in w5Kit.ts; this file keeps their state for one run, steps them against Pokey each frame, and draws them. The
 * engine only hands it what it needs through `W5Host`, as World 4 does (w4Play.ts). (The old soft chairs, cakes, tray butlers, pots, threads, closing orchids,
 * cocoons and jumping spiders went on 12-23: no stage laid one.)
 */
import { railLaunch } from './ride.ts';
import { inShy, TemptWatch } from './w5Tempt.ts';
import { drawPetal } from './petalSprites.ts';
import { doorCallShown } from './sanctuaryDoor.ts';
import { drawFx } from './bossFx.ts';
import {
  newSoft, droopStep, onSoftSpan, popLanding, SOFT, stepSoft, W5_TEACH, type SoftSpan, type SoftState, type ViewBox, type W5Extras, WOBBLE,
} from './w5Kit.ts';
import {
  propPiece, CARVING_HIGH, FIREFLY, fireflyAt, HOP_PROP, newTrolley, SHY, SOFT_SINK, stepShy, seatOpen, seatOut, stepTrolley, STUMP, stumpPetalAt,
  stumpSpot, TROLLEY, trolleyHomeX, trolleySeat, type HopPropKind, type Trolley, type TrolleyState,
} from './w5Kit.ts';
import { butlerFaces, cupRock, pourerFace, propSpan, type DangerBox, type HopProp, type ShyState } from './w5Kit.ts'; // ENG-W5T
import type { GuideW5 } from './dotGuideView.ts'; // ENG-W5T
import { drawFigure, warmFigure } from './figuresLook.ts'; // ENG-W5T
import { WALL_H } from './physics.ts';
// ── ENG-W5H ──
import { W5Moon } from './w5Moon.ts';
import { drawMoonBack, drawMoonFront, drawMoonHeart, drawMoonPosts, warmMoonArt } from './w5MoonLook.ts';
import { W5Rooms, type MissWhy, type RoomBox, type RoomPiece } from './w5Rooms.ts';
import { setSilkCeiling } from './hungSilk.ts';
import { drawCrowd, drawHolds, drawMemory, drawOwnChair, OWN_CHAIR, drawRoomsBack, drawRoomsFront } from './w5RoomsLook.ts';
// ── /ENG-W5H ──
import { carvingsForPokey } from './meecaCarved.ts';
import { FLICKER_CLIPS } from './flickerClips.ts';
import { FLICKER_ANIM_FPS, FLICKER_ANIM_H, FLICKER_SEQ } from './flickerAnimData.ts';
import { full, isStill, newPatience, onSpot, stepPatience, type PatienceSpot, type PatienceState } from './patience.ts';
import { heroFeet, heroMid } from './heroPoint.ts';
import { carvingBox, drawCard, drawCarving, drawFern, drawPennant, drawPinkBell, drawShrineArt, drawTeaTable, drawW5Light } from './w5Look.ts';
import { LIGHT_KIND, lightByOf, lightMix, lightPlace, newLight, RISE, stepLight, type LightMoment, type LightState } from './w5LightRow.ts';
import { drawBoughMoss } from './w5NightWood.ts'; // ENG-LIGHT
import { barkAt, drawLightBehind, drawLightRow, lightSnow } from './w5LightLook.ts';
import { drawW5, drawW5b, w5ArtReady, w5bArtReady, w5Width, type W5BPiece } from './w5Art.ts';
import { W5B_FRAMES } from './w5Props2Data.ts';
import { ChairsPlay } from './w5ChairsPlay.ts'; // ENG-W5C
import { drawLapThreads, SEAT_SINK } from './w5ChairsLook.ts'; // ENG-W5C
import { warmW5Spider } from './w5Creatures.ts';
import { W5_FRAMES } from './w5PropsData.ts';
import { drawAura, drawSoftAura } from './readable.ts';
import type { Collectible, Enemy, Platform, PlayerState as Player, Vine } from './types.ts';
// (ENG-W5E: the musical web)
import { PADS, W5Pads, type PadsHost } from './w5Pads.ts';
import { bankVeils, drawPadsAir, drawPadsBack, drawPadsFront, type Veil } from './w5PadsLook.ts';
import type { LessonPlace } from './dotGuide.ts';
// (ENG-W5D: the feast at bug size)
import { FeastPlay } from './w5Feast.ts';
import { drawFeastBack, drawFeastFar, drawFeastFront, drawFeastGround, warmFeast } from './w5FeastLook.ts';
import { viewRect } from './artKit.ts';
const feastView = { x0: 0, x1: 0, y0: 0, y1: 0 };
import { RudePlay } from './w5RudePlay.ts'; // ENG-W5G
import { railSag } from './w5Kit.ts'; // ENG-W5G
import { drawRail } from './w5RudeLook.ts'; // ENG-W5G
import { inSight, onHisLevel, SIGHT } from './w5Sight.ts'; // ENG-W5T

/** what the engine lends World 5 each frame */
export interface W5Host {
  t: number;
  player: Player;
  /** the way he is steering (-1 left, 1 right, 0 neither): his thumb's, read before a seat holding him takes it (engine.ts w5Controls) */
  steer: -1 | 0 | 1;
  /** a tap or a flick this frame (in a seat it is a wiggle too) */
  poke?: boolean;
  /** the Easy setting: a seat stands him up by itself (SOFT.easyUp) */
  easy?: boolean;
  /** what the camera shows (world units): a spider crouches only in full view of it (w5Kit SPIDER5.edge) */
  view?: ViewBox;
  /** the x of the flag he would come back at (w5LightRow.ts HOLD) */
  flag?: number;
  platforms: Platform[];
  collectibles: Collectible[];
  enemies: Enemy[];
  /** his punch landed this frame (at his fist), and which swing it is (one hit per swing) */
  punch: { x: number; y: number } | null;
  swing: number;
  /** a Dot line, once per stage (`key` remembers it) */
  /** (`at`: the thing it is about: a lesson is not said once that has gone by, dotGuide.ts GuideLine.place) */
  tip(key: string, text: string, seconds: number, who?: 'Dot' | 'Pokey', at?: LessonPlace, /** a rule for every room after it: a door does not take it away */ stays?: true, /** help, after it went wrong (w4Play.ts TipOpts.help) */ help?: true): void; // (`who`: a laid line, w5ChairsPlay.ts, ENG-W5C)
  /** (ENG-W5D) a story line for this very moment, by its speaker, once per stage; `again`: till Dot has shown it (w5Feast.ts FeastHost) */
  say?(key: string, text: string, who: 'Dot' | 'Pokey', seconds: number, again?: true): boolean | void;
  /** the warning on screen has had its moment (the wrap came): take it down, so the next line need not wait behind it */
  clearTip?(): void;
  /** take Dot's line down now only if it is still this one (the wiggle card, the frame he stands free) */
  clearTipIf?(text: string): void;
  /** the moment for a line already sent has passed: take it down, up or still waiting (a scene's line he walked away from) */
  passTip?(text: string): void;
  /** a floating word in the world (`life` seconds: the engine's pop-up time when not given) */
  float(text: string, x: number, y: number, color: string, life?: number): void;
  sfx(kind: 'hum' | 'wrap' | 'cake' | 'puff' | 'tray' | 'free' | 'crack' | 'sink' | 'wiggle' | 'pop' | 'roll' | 'ring' | 'patter'): void;
  /** ENG-W5C: a puff of dust on the floor, and a chair's soft thup as it lands (`near`: louder, right behind him) */
  dust?(x: number, y: number): void;
  thup?(near: boolean): void;
  /** a creature freed from a cocoon (a rescue stage counts it) */
  rescue?(): void;
  /** a cake was eaten (World 5's cake record) */
  ate?(): void;
  /** (ENG-W5E) the web's notes for the hum's voices, and a moment of play a story line can wait on (w5Pads.ts PadsHost; ENG-LIGHT's and ENG-W5G's too) */
  notes?: PadsHost['notes'];
  moment?: PadsHost['moment'];
  // ── ENG-W5H ──
  /** the platform he stands on (-1 none) */
  standing?: number;
  /** keep this box in the view this step (the engine's own framing, eased) */
  frame?(box: { x0: number; y0: number; x1: number; y1: number }): void;
  /** set him on his feet here with nothing lost, everything a try leaves behind gone; `cut`: the view goes there at once */
  place?(x: number, y: number, o: { cut?: boolean; facing: 1 | -1 }): void;
  /** a line of the level's own (Dot's, as the crowd runs) */
  roomSay?(text: string, who?: 'Pokey'): void;
  /** a piece is about to cost him something: true when he is in a one-screen room and the room takes it as a miss (then the piece does
   *  nothing more: he is back at the door); false outside one (the contract, ENG-W5H REPORT "What a piece must offer") */
  miss?(why: string): boolean;
  // ── /ENG-W5H ──
  /** hot tea has caught him: one heart, and the usual safe moment (ENG-W5G) */
  hurt?(): void;
  /** [ENG-W5F] a golden orchid post still a rest for this miss (w5Rooms.ts SharedDoorRow; pieces/darePiece.ts rest) */
  rest?(x: number, floor: number): boolean;
  /** has it given its orchid and its rest (asked every frame, for the gold on the shared door) */
  spent?(x: number, floor: number): boolean;
}

/** each hop prop's painted piece (w5-props2.webp): the rug's two takes by where it lies */
const PROP_PIECE = (p: { kind: HopPropKind; x: number }): W5BPiece => propPiece(p);
/** THE GRASS at a trolley's home (off its middle, toward the world's end its home is at; and wide): tufts at its wheels, under its cushion
 *  (fern art 198x144: 36 wide stands 26 tall), so the cart, its cup and its seat are seen whole, parked and through its whole roll. It was
 *  a hedge, two ferns 80 tall over the last 90 px of its road: the biggest thing on the screen, in front of the one that acts (the lead,
 *  12-22: "no tall dressing within a piece's whole path plus 40 px, small grass stays"; w5Draw.test.ts holds it) */
export const TROLLEY_GRASS = [{ dx: -40, w: 30 }, { dx: 6, w: 34 }, { dx: 46, w: 36 }] as const;
/** see trolleyBack (px) */
const TROLLEY_BACK = { px: 8, edge: 3 } as const;
/** sat on soft ground that is no seat (a moss bed, a bolster, a rug, soft floor) he is drawn this far down into it (px; ENG-W5C) */
const BED_SINK = 4;
/** how far ahead (px) a piece is "coming into view" for its first-time line */
const SEE = 560;
const said = (key: string) => `tip:${key}`;
/** what a cake or the tray did to him stays up this long (s): the engine's 0.8 s pop-up was gone before it was read */
export const W5_POP_LIFE = 1.6;
/** THE STARE's view: how far ahead of him the steps are that it must keep (px), and how tall its box is at most then (px: as looking up alone, so the view opens no wider) */
const NEXT_STEPS = 440, STARE_ROOM = 322;
type W5Box = { x0: number; y0: number; x1: number; y1: number };
/** a table's card is held out to him on its floor, and up to this far over it (px: a jump beside it keeps it up); never while he is under it */
const CARD_LEVEL = 240;
/** a table's card is up in full this near it (px), and once it is it stays this long at least (s) */
const CARD_FULL = 200, CARD_READ = 3.2;
/** the table card is drawn at least as large on the screen as at this zoom (upright at 320 x 782, where it reads), up to this scale */
export const CARD_READ_ZOOM = 0.87;
const CARD_MAX_SCALE = 1.8;
/** how many times its size the table card (and World 5's pop-up words, engine.ts drawPopups) is drawn at this zoom */
export const cardScale = (zoom: number): number => Math.max(1, Math.min(CARD_MAX_SCALE, CARD_READ_ZOOM / zoom));

export class W5Play {
  /** the soft-ground rule (w5Kit.ts SOFT): his droop, and a seat holding him */
  private soft: SoftState = newSoft();
  /** where a seat holds him (his feet), the soft he sat on, and the way he came (the pop sets him down past its end that side) */
  private seat: { x: number; y: number; span: SoftSpan; back: -1 | 1; land: { x: number; y: number | null } } | null = null;
  /** a pop stood him up on soft ground, here: it does not take him again at once */
  private spared: { x: number; y: number } | null = null;
  /** the soft platforms (Platform.soft), found once */
  private softPlats: Platform[];
  private platformsRef: Platform[];
  /** stand-to-find: each stump's spot and its state (patience.ts: the fill's timing lives there, once), when its petal came out, and
   *  which stump hides each petal (by the collectible's id) */
  private readonly stumpSpots: PatienceSpot[];
  private stumpSt: PatienceState[];
  private stumpOutAt: number[];
  private readonly stumpOf = new Map<number, number>();
  /** the polite trolleys (w5Kit.ts stepTrolley): each one's state, its body and seat platforms */
  private trolleySt: TrolleyState[] = [];
  private trolleyPl: Array<{ body?: Platform; seat?: Platform }> = [];
  /** ENG-W5G: the rude pieces (the cloth, the pouring butler, the tug, the camp), when the stage lays any */
  readonly rude: RudePlay | null = null;
  /** when the firefly's one pass began (game time; -1 not yet) */
  fireflyAt = -1;
  /** (ENG-LIGHT) the light by his x (w5LightRow.ts); null until his first step, and on a stage with no light row */
  private lightSt: LightState | null = null;
  private lightAtHim = 0;
  private aloft = 0;
  /** the shy orchids by the road (w5Kit.ts stepShy): how open each is, and whether it is shut for him */
  private shySt: ShyState[] = [];
  /** ENG-W5C: the polite chairs, the dining room and the cushions (w5ChairsPlay.ts), where the stage has them */
  readonly chairs: ChairsPlay | null = null;
  /** he has moved since the stage started (or since a respawn): standing on soft at the start, reading Dot's first line, never sits him */
  private moved = false;
  /** the silk lines (World 5's lianas), for Dot's line as the first comes into view */
  /** the climbs laid with holds */
  private heldClimbs: Vine[];
  /** where the table card was drawn last frame (world), for Dot's bubble to keep clear of; null when it is not up */
  private cardBox: W5Box | null = null;
  private last = { x: NaN, y: NaN };
  private player: Player | null = null;
  private clock = 0;
  /** a line held a moment, to follow the warning it replaces (the wrap's line, after the creep's warning comes down) */
  private pendingTip: { key: string; text: string; seconds: number; at: number } | null = null;
  /** when a wiggle in a seat last counted (he wobbles in the silk: wobble) */
  private tugAt = -99;
  /** what tempts him on this level, and what he said no to: the medals' count (w5Tempt.ts) */
  private tempts: TemptWatch;
  /** for the Trophy Room: the times he wiggled free of a soft seat (the Silk Shaker badge) */
  private silkShed = 0;

  /**
   * how far (world px, signed) to draw him off his place this moment: a quick wobble while he pulls against the silk, so being stuck is
   * seen and every push is seen to do something (QA v198: "steering does nothing" with the silk on him). It never moves his body.
   */
  wobble(t: number): number {
    const since = t - this.tugAt, back = this.trolleyBack;
    if (since < 0 || since > WOBBLE.hold || this.soft.phase !== 'held') return back;
    const fade = 1 - since / WOBBLE.hold;
    return back + Math.sin(t * WOBBLE.rate) * WOBBLE.px * fade;
  }

  /** (ENG-W5C, the lead 12-22) sat on a trolley's seat he is drawn back toward its open end, up to TROLLEY_BACK.px, so his nose is off the
   *  teapot; never past TROLLEY_BACK.edge from the cushion's end */
  private get trolleyBack(): number {
    if (!this.onTrolleySeat || !this.seat || (this.soft.phase !== 'sink' && this.soft.phase !== 'held')) return 0;
    const { span, x } = this.seat, body = this.trolleyPl.find(({ seat }) => !!seat && Math.abs(seat.x - span.x0) < 1)?.body;
    if (!body) return 0;
    const left = body.x > span.x0;
    const room = Math.max(0, (left ? x - span.x0 : span.x1 - x) - TROLLEY_BACK.edge);
    return (left ? -1 : 1) * Math.min(TROLLEY_BACK.px, room) * this.silk;
  }

  /**
   * what Dot's card and ring point at by itself (dotGuideView.ts GuideView.w5): the butlers' faces, made once
   */
  readonly guideThings: GuideW5[] = [];
  /** ENG-W5T: of those, the pouring butlers' faces, in their rows' order */
  private pourFaces: GuideW5[] = [];

  /** (ENG-W5E) 5-4's musical web: its leaves, silk lines, far bell and the spider who bows (w5Pads.ts); null where none is laid */
  readonly web: W5Pads | null = null;

  /** the words of the lessons this level takes as known (W5Extras.known): the engine's tip never says them (ENG-W5D) */
  readonly known: ReadonlySet<string>;
  /** ENG-W5D: the feast's run (w5Feast.ts): its state, its rules and its restartRoom; null on a stage that lays none */
  readonly feast: FeastPlay | null;
  /** (ENG-W6LEAF) a feast's far table is painted over the picture, behind him: the flags stand before it (pieces/index.ts seenAfter) */
  readonly paintsOver?: 'under';

  constructor(private readonly w5: W5Extras, platforms: Platform[], vines: Vine[]) {
    if (w5.web) this.web = new W5Pads(w5.web, platforms, vines.reduce((m, v) => Math.max(m, v.id), 0) + 1, W5_TEACH);
    if (w5.web?.bow) warmW5Spider();
    this.known = new Set((w5.known ?? []).map((k) => (W5_TEACH as Record<string, string>)[k]));
    this.feast = w5.feast ? new FeastPlay(w5.feast, platforms) : null; // (ENG-W5D)
    if (this.feast) warmFeast();
    if (this.feast?.row.far.length) this.paintsOver = 'under';
    this.heldClimbs = vines.filter((v) => v.holds);
    this.tempts = new TemptWatch(w5);
    // (ENG-W5T: every butler's face: his own line's card points at him, speaker.ts; the pouring ones, last, walk their boughs: step)
    for (const f of butlerFaces(w5)) this.guideThings.push({ kind: 'butler', ...f });
    this.pourFaces = this.guideThings.slice(this.guideThings.length - (w5.rude?.pourers?.length ?? 0));
    // the painted props: start the sheet now (stagePreload.ts has usually decoded it already); the stand-ins cover the moment until then
    w5ArtReady();
    for (const f of w5.figures ?? []) warmFigure(f.name); // ENG-W5T
    this.softPlats = platforms.filter((q) => q.soft);
    this.stumpSpots = (w5.stumps ?? []).map(stumpSpot);
    this.stumpSt = this.stumpSpots.map(() => newPatience());
    this.stumpOutAt = this.stumpSpots.map(() => -1);
    (w5.stumps ?? []).forEach((s, i) => this.stumpOf.set(s.petalId, i));
    this.platformsRef = platforms;
    this.trolleySt = (w5.trolleys ?? []).map(newTrolley);
    // (a carving laid by a row: the letters as the player cut them in 5-M, high on its trunk if cut high; her own words on a fresh save)
    if (w5.carvings?.some((c) => c.warn)) {
      const cut = carvingsForPokey();
      for (const c of w5.carvings) {
        const k = c.warn ? cut.find((q) => q.id === c.warn) : undefined;
        if (k) Object.assign(c, { lines: [...k.lines], ...(k.high ? { y: c.y - CARVING_HIGH } : {}) });
      }
    }
    if (w5.firefly) FLICKER_CLIPS.only(['glow']);
    if (w5.trolleys?.length || w5.props?.length || w5.beds?.length || w5.stumps?.length) w5bArtReady();
    if (w5.followers?.length || w5.dining?.length || w5.cushions?.length) { this.chairs = new ChairsPlay(w5, platforms); w5bArtReady(); } // ENG-W5C
    this.shySt = (w5.shy ?? []).map(() => ({ open: 1, shut: false }));
    this.trolleyPl = (w5.trolleys ?? []).map((tr) => ({ body: platforms.find((q) => q.id === tr.body), seat: platforms.find((q) => q.id === tr.seatId) }));
    (w5.trolleys ?? []).forEach((tr, i) => { const q = this.trolleyPl[i].body; if (q && tr.rail) q.over = true; });
    this.placeTrolleys();
    for (const tr of w5.trolleys ?? []) { const q = tr.rail && platforms.find((f) => f.id === tr.rail!.plank); if (q) q.broken = true; } // ENG-W5G: the level check's plank
    if (w5.rude) this.rude = new RudePlay(w5.rude, platforms); // ENG-W5G
    // ── ENG-W5H ──
    this.moon = w5.moons?.length ? new W5Moon(w5.moons, platforms) : null;
    this.rooms = w5.rooms ? new W5Rooms(w5.rooms, platforms) : null;
    const over = !!this.rooms || !!w5.storeys, hold = over ? platforms.filter((q) => q.type === 'solid' && !q.broken && !q.soft && !q.pad && q.width > 60).map((q) => ({ x0: q.x, x1: q.x + q.width, under: q.y + q.height - 6 })) : [];
    setSilkCeiling(over ? (x, y) => { let top = -Infinity; for (const q of hold) if (x > q.x0 && x < q.x1 && q.under < y - 46 && q.under > top) top = q.under; return top; } : null);
    if (this.moon) {
      this.moon.stacked = !!this.rooms;
      this.roomPieces.push(this.moon);
      warmMoonArt(w5.moons!.some((q) => q.dark));
    }
    // (ENG-W5JOIN: a room restarts every piece in it, and holds the rooms near him at their first moment by a restart every frame, so a piece joins this list
    //  only once its restartRoom touches nothing of HIS while he is outside the box. ENG-W5F's posts and steam join in engine.ts)
    if (this.web) this.roomPieces.push(this.web);
    if (this.chairs) this.roomPieces.push(this.chairs);
    if (this.feast) this.roomPieces.push(this.feast);
    if (this.rude) this.roomPieces.push(this.rude);
    // ── /ENG-W5H ──
  }

  /** ENG-W5T: the cups that rock (HopProp.rocks): when he last landed on each and on which side of it, and whether he stands on it now */
  private readonly cups = new Map<HopProp, { at: number; side: -1 | 1; on: boolean }>();
  /** he comes down onto a cup: it rocks once (the drawing's alone: its block, his footing and his height are not touched) */
  private stepCups() {
    const p = this.player;
    if (p) for (const pr of this.w5.props ?? []) if (pr.rocks) {
      const sp = propSpan(pr), mid = heroMid(p);
      const on = p.grounded && Math.abs(heroFeet(p) - (pr.y - HOP_PROP[pr.kind].h)) <= 1 && mid > sp.x0 - TROLLEY.half && mid < sp.x1 + TROLLEY.half;
      const c = this.cups.get(pr);
      if (on && !c?.on) this.cups.set(pr, { at: this.clock, side: mid < (sp.x0 + sp.x1) / 2 ? -1 : 1, on });
      else if (c) c.on = on;
    }
  }
  /** how far a cup leans now (radians) */
  cupLean(pr: HopProp, t: number): number {
    const c = this.cups.get(pr);
    return c ? cupRock(t - c.at, c.side) : 0;
  }

  /** px/s: how fast the tray on a rail that he stands on, or hops over, ran this step (0: none does): it moves after the engine has looked at what carries him, so it says so itself (engine.ts groundJump) */
  railVx = 0;
  /** he was in a hop over that tray a step ago */
  private railAir = false;
  /** each trolley's body and seat platforms where its state has them (home: not solid, out of his lane; the seat a floor only when out) */
  private placeTrolleys() {
    (this.w5.trolleys ?? []).forEach((tr, i) => {
      const st = this.trolleySt[i], pl = this.trolleyPl[i];
      // (with its seat out the cart is open over the seat's inner end: its solid body starts TROLLEY.seatUnder in from that end, so he sits
      //  tucked under the tray's end, as painted)
      const open = seatOut(st) ? TROLLEY.seatUnder : 0;
      if (pl.body) Object.assign(pl.body, { x: st.seat < 0 ? st.x + open : st.x, width: TROLLEY.w - open, broken: st.phase === 'home' });
      if (pl.seat) {
        const sp = trolleySeat(tr, st.seat ? st : { ...st, seat: 1 });
        Object.assign(pl.seat, { x: sp.x0, broken: !seatOut(st) });
      }
    });
  }

  // ── ENG-LIGHT ──
  /** the light the backdrop shows now (scenery.ts lightSeen, each frame drawn; null: none of its pictures are in, or nothing is drawn) */
  lightSeen: ReturnType<typeof lightMix> | null = null;
  /** the light all that is drawn in its colours takes: the backdrop's own, never ahead of it */
  get lightDrawn(): ReturnType<typeof lightMix> | null {
    return this.lightView && (this.lightSeen ?? this.lightView);
  }
  /** the light shown now (the two moods, how far between, and which stops' backdrops to hold); null on a stage with no light row */
  get lightView(): (ReturnType<typeof lightMix> & { s: number; pair: number; two: boolean; rise?: boolean }) | null {
    const row = this.w5.light;
    if (!row) return null;
    const { s, pair, two } = this.lightSt ?? newLight(row, lightPlace(this.w5, this.player?.x ?? 0, this.player?.y ?? this.w5.lightFoot ?? 0), undefined, lightByOf(this.w5));
    return { ...lightMix(row, s), s, pair, two, ...(this.w5.lightFoot === undefined ? {} : { rise: true }) };
  }
  /** has this moment come yet ('light:dusk': he has walked into the dusk)? Once come, it stays */
  moment(m: LightMoment): boolean {
    return !!this.lightSt?.seen.includes(m);
  }
  // ── end ENG-LIGHT ──
  // ── ENG-W5H ── the moon steps (w5Moon.ts) and the one-screen rooms (w5Rooms.ts)
  readonly moon: W5Moon | null;
  readonly rooms: W5Rooms | null;
  /** every piece a room can start again (w5Rooms.ts RoomPiece: `restartRoom(box, t)`): a lane adds its own here, one line in the constructor */
  readonly roomPieces: RoomPiece[] = [];
  private moonTold = false;

  /** a piece or a hurt that would cost him, said to the room he is in: true when a room took it as a miss (then it costs nothing) */
  miss(why: MissWhy): boolean {
    return this.rooms?.miss(why) ?? false;
  }
  /** he walks on behind the great flower's light: the engine holds every card and pop-up (engine.ts guideView, addFloatingText) */
  get quiet(): boolean {
    return !!this.moon?.quiet;
  }
  /** and every card up or waiting is let go (dotGuide.ts hushAll) */
  get hushAll(): boolean {
    return !!this.moon?.hushAll;
  }
  /** how far the stare has him (0..1): the music fills in with it (engine.ts musicState) */
  get stare(): number {
    return this.moon?.stare ?? 0;
  }

  private stepW5H(dt: number, h: W5Host): void {
    const p = h.player, rooms = this.rooms, moon = this.moon;
    if (rooms) {
      const seated = this.soft.phase === 'sink' || this.soft.phase === 'held';
      rooms.step(dt, {
        player: p, t: h.t, platforms: h.platforms, held: this.soft.phase === 'held', sat: this.soft.phase !== 'free', poke: !!h.poke,
        place: (x, y, o) => {
          this.calm();
          if (seated) this.dropSeatCard(h);
          h.place?.(x, y, o);
          this.last = { x, y };
        },
        frame: (b) => h.frame?.(b),
        restart: (b: RoomBox) => { for (const q of this.roomPieces) q.restartRoom(b, h.t); },
        on: (b: RoomBox, secs: number) => { for (const q of this.roomPieces) q.roomOn?.(b, secs); },
        rest: (x, floor) => h.rest?.(x, floor) ?? true, // [ENG-W5F]
        spent: (x, floor) => h.spent?.(x, floor) ?? false,
        say: (text, who) => h.roomSay?.(text, who),
        sfx: (k) => h.sfx(k),
      });
      if (rooms.at >= 0) h.tip(said(W5_TEACH.room), W5_TEACH.room, 3.6);
    }
    if (!moon) return;
    moon.step(dt * (rooms?.rate ?? 1), { player: p, easy: !!h.easy, steer: h.steer, standing: h.standing, sfx: (k) => h.sfx(k), moment: (id) => h.moment?.(id),
      note: (k) => h.notes?.([{ g: h.t, kind: 'soft', step: PADS.ladder[Math.min(k + 2, PADS.ladder.length - 1)], dur: 1.1 }]) });
    // (on a level of rooms it is said in the first room that has one, to everyone, and no door takes it away: who ran on through never heard it, the cold read of 12-23)
    if (rooms) {
      const r = rooms.row.rooms[rooms.at];
      if (!this.moonTold && r && !rooms.playing && moon.moons.some((m) => m.x >= r.x0 && m.x < r.x1 && m.y > r.top && m.y <= r.bottom)) {
        this.moonTold = true;
        h.tip(said(W5_TEACH.moon), W5_TEACH.moon, 4, 'Dot', undefined, true);
      }
    } else if (!this.moonTold && moon.moons.some((m) => !m.dark && !m.follow && Math.abs(m.steps[0].x - p.x) < 620 && onHisLevel(p.y, m.y))) {
      this.moonTold = true;
      h.tip(said(W5_TEACH.moon), W5_TEACH.moon, 4);
    }
    // (THE STARE: the view opens a little about him, eased with it; a room holds its own view)
    if (moon.stare > 0 && !(rooms && (rooms.at >= 0 || rooms.playing))) {
      const k = moon.stare * moon.stare * (3 - 2 * moon.stare);
      // (the steps he waits for stay in it: looking up alone it slid the next ones, lower than his bank, off the bottom of a sideways view, 5-8 x 6,750; READ-1)
      const low = moon.stepsBelow(p, NEXT_STEPS), y1 = low === null ? p.y + 12 : low + 30;
      h.frame?.({ x0: p.x - 30 - 194 * k, x1: p.x + 30 + 194 * k, y0: Math.min(p.y - 95, Math.max(p.y - 95 - 215 * k, y1 - STARE_ROOM)), y1 });
    }
  }

  private dropSeatCard(h: W5Host): void {
    this.pendingTip = this.pendingTip?.text === W5_TEACH.sat ? null : this.pendingTip;
    h.clearTipIf?.(W5_TEACH.sat);
  }

  /** he sits on a petal: it carries him; as it goes he is set down on the bark under it (or, with none, popped to the nearest place that
   *  stays); and a pop never throws him off into the drop: it sets him down on a step that will be there (w5Moon.ts landing) */
  private seatOnPetal(h: W5Host, popped: boolean): void {
    const st = this.seat, at = st && this.moon?.petalStep(st.span.x0);
    if (!st || !at) return;
    const p = h.player, s = this.soft;
    if (s.phase === 'sink' || s.phase === 'held') {
      if (!at.petal.broken) st.y = st.span.y = at.petal.y;
      else if (at.bark && !at.bark.broken) {
        Object.assign(s, newSoft(), { droop: 0.6 });
        Object.assign(p, { y: at.bark.y, vx: 0, vy: 0, grounded: true });
        this.seat = null;
        this.dropSeatCard(h);
      } else {
        Object.assign(s, { phase: 'pop', t: 0 });
        popped = true;
      }
    }
    if (popped && this.seat) {
      const to = this.moon!.landing(at, h.platforms, SOFT.pop + 0.4, (x, y) => this.clearOf(x, y));
      st.land = { x: to.x, y: to.y };
    }
  }
  // ── /ENG-W5H ──

  /** the shy orchids, for the tests and the stills: how open each is (1 open .. 0 closed) */
  get shyView(): ReadonlyArray<Readonly<ShyState>> {
    return this.shySt;
  }

  /** the trolleys, for the bots' TROLLEY_SKILL and the tests: each one's row and state */
  get trolleyView(): ReadonlyArray<{ tr: Trolley; st: Readonly<TrolleyState> }> {
    return (this.w5.trolleys ?? []).map((tr, i) => ({ tr, st: this.trolleySt[i] }));
  }

  /** everything about him back to fresh (a respawn, or the test harness placing him somewhere new) */
  calm() {
    this.web?.calm(); // (ENG-W5E)
    this.spared = null;
    this.soft = newSoft();
    this.seat = null;
    if (this.player) this.player.sleepy = undefined;
    this.moved = false;
    this.tugAt = -99;
    this.chairs?.calm(); // ENG-W5C
    this.feast?.letGo(); // (ENG-W5D)
    this.rude?.calm(); // ENG-W5G
  }

  /** a stump's petal is hidden in it until it has popped out (drawn by drawBack while it pops) */
  shut(c: Collectible): boolean {
    if (this.rude?.shut(c)) return true; // ENG-W5G
    const k = this.stumpOf.get(c.id);
    return k !== undefined && !(this.stumpOutAt[k] >= 0 && this.clock - this.stumpOutAt[k] >= STUMP.pop);
  }

  /** the stumps as patience spots, for the bots' STILL_SKILL (firsttimer.ts stillPlan reads World 4's spots the same way). A stump is
   *  done for him once its petal is out AND down where he stands (STUMP.pop after it filled): what he waited for is the petal */
  get stumpView(): { spots: readonly PatienceSpot[]; spot(i: number): PatienceState; spotFull(i: number): boolean; shaded(i: number): boolean } {
    return { spots: this.stumpSpots, spot: (i) => this.stumpSt[i], spotFull: (i) => this.stumpOutAt[i] >= 0 && this.clock - this.stumpOutAt[i] >= STUMP.pop + 0.1, shaded: () => false };
  }
  /** he was on soft ground (free, on the ground) last frame: the bots' SOFT_SKILL keeps him moving there */
  get onSoft(): boolean {
    return this.onSoftNow;
  }
  private onSoftNow = false;
  /** when each table's card was first up (by its x) */
  private readonly cardAt = new Map<number, number>();
  /** he stands or sits on a trolley's seat this frame */
  private onTrolleySeat = false;
  /** how far down to DRAW him this frame (px; never his body): on a trolley's seat he is drawn into the cushion (w5Kit.ts TROLLEY.seatSink,
   *  the lead 12-21: he floated over it). engine.ts adds it to his drawing's shift with the wobble */
  get drawSink(): number {
    if (this.rooms?.seated) return -OWN_CHAIR.up; // (ENG-W5H: up on his own chair's cushion)
    if (this.chairs?.sitting && this.soft.phase !== 'pop') return SEAT_SINK * this.silk - this.chairs.lift; // ENG-W5C: down into the cushion as he sinks
    if (this.onTrolleySeat && !!this.player?.grounded) return TROLLEY.seatSink + this.trayDip; // (ENG-W5G: and down with the silk on a rail)
    // (sat on any other soft ground, a moss bed, a bolster, a rug: down into it as it takes him; ENG-W5C)
    if (this.soft.phase === 'sink' || this.soft.phase === 'held') return BED_SINK * this.silk;
    return this.trayDip + (this.player?.grounded ? this.web?.dip ?? 0 : 0); // (down with the silk on a rail, ENG-W5G; with the leaf he lands on, ENG-W5E)
  }
  /** ENG-W5G: how far the silk dips under the trolley he rides */
  private trayDip = 0;
  /** a soft seat has him (sinking in, held, or popping off): his thumb is not his (engine.ts w5Controls) */
  get held(): boolean {
    return this.soft.phase !== 'free' || !!this.rooms?.playing || !!this.chairs?.tossing; // (ENG-W5H: nor while every try runs at once; ENG-W5C: or a lip chair has just tossed him back down)
  }
  /** the soft rule's state, for the tests, the bots and his sleepy frames (heroSprite.ts): his droop, and the seat's phase and time */
  get softNow(): Readonly<SoftState> {
    return this.soft;
  }
  /** how thick the seat's silk is on him (0..1): it wraps him as he sinks in, holds while he is held, and snaps off as he pops */
  get silk(): number {
    const s = this.soft;
    return s.phase === 'sink' ? Math.min(1, s.t / SOFT.sink) : s.phase === 'held' ? 1 : s.phase === 'pop' ? Math.max(0, 1 - s.t / (SOFT.pop * 0.4)) : 0;
  }

  /**
   * one frame. Returns how much of his walking speed is left (sleepy, or the silk sticking) and the chairs' tug (px/s, + right), which the
   * engine adds to the wind's push.
   */
  step(dt: number, h: W5Host): { speed: number; pull: number } {
    const p = h.player;
    const w5 = this.w5;
    this.clock = h.t;
    if (this.pendingTip && h.t >= this.pendingTip.at) {
      const pt = this.pendingTip;
      this.pendingTip = null;
      h.tip(pt.key, pt.text, pt.seconds);
    }
    this.player = p;
    // back at a flag (or placed there): a fresh start, no silk carried over
    if (Number.isFinite(this.last.x) && Math.hypot(p.x - this.last.x, p.y - this.last.y) > 260) this.calm();
    this.last = { x: p.x, y: p.y };
    // (on his own road: at his level, the way he faces: w5Sight.ts)
    const ahead = (x: number, y: number, far = SEE) => inSight(p, x, y, far), over = (x: number, y: number, far = SEE) => inSight(p, x, y, far, true);

    // the first bounce bloom over water: Dot's line as it comes into view
    for (const b of w5.blooms ?? []) {
      if (!b.wet || !over(b.x, b.y, 700)) continue;
      h.tip(said(W5_TEACH.bloom), W5_TEACH.bloom, 4, undefined, spot(b.x, b.y));
      break;
    }

    // the firefly: once, the first time he reaches its x (drawn at the screen's left edge: drawLight)
    // (ENG-LIGHT: and its moment has come, where its row waits for one)
    if (w5.light) {
      const was = this.lightSt, by = lightByOf(w5), at = h.view && { camX: h.view.x0, vw: h.view.x1 - h.view.x0, flag: h.flag };
      // (by height: where he last stood or held on, so no hop moves the light; a long ride up on steam does)
      this.aloft = p.grounded || p.climbing ? 0 : this.aloft + dt;
      if (!by || !was || this.aloft === 0 || this.aloft > RISE.aloft) this.lightAtHim = lightPlace(w5, p.x, p.y);
      this.lightSt = was ? stepLight(w5.light, was, this.lightAtHim, dt, at, by) : newLight(w5.light, this.lightAtHim, at, by);
      if (this.lightSt.seen !== was?.seen) for (const m of this.lightSt.seen) h.moment?.(m);
    }
    if (w5.firefly && this.fireflyAt < 0 && p.x >= w5.firefly.x && (!w5.firefly.when || this.moment(w5.firefly.when))) this.fireflyAt = h.t;

    // the shy orchids: closing as he passes, open again behind him (dressing only)
    for (let i = 0; i < this.shySt.length; i++) this.shySt[i] = stepShy(w5.shy![i], this.shySt[i], heroMid(p), dt);

    // THE POLITE TROLLEYS (w5Kit.ts stepTrolley): rolling to and fro; toward him it stops within reach and offers its seat (soft ground,
    // the rule below), then goes home; on its top it carries him. Its body and seat platforms follow its state (placeTrolleys)
    this.onTrolleySeat = false;
    this.trayDip = 0; this.railVx = 0; let air = false;
    (w5.trolleys ?? []).forEach((tr, i) => {
      const st = this.trolleySt[i];
      const mid = heroMid(p), feet = heroFeet(p);
      const onTop = p.grounded && !p.climbing && st.phase !== 'home' && Math.abs(feet - (tr.y - TROLLEY.h)) <= 2 && mid > st.x - 12 && mid < st.x + TROLLEY.w + 12;
      const sp = trolleySeat(tr, st);
      const onSeat = (seatOut(st) && p.grounded && mid >= sp.x0 - 6 && mid <= sp.x1 + 6 && Math.abs(feet - sp.y) <= 3) || (this.soft.phase !== 'free' && !!this.seat && this.seat.span.y === sp.y && this.seat.span.x0 === sp.x0);
      if (onSeat && p.grounded) this.onTrolleySeat = true;
      p.noShadow = this.onTrolleySeat || undefined;
      const r = stepTrolley(tr, st, { mid, feet, onTop, onSeat, seen: ahead(st.x + TROLLEY.w / 2, tr.y, TROLLEY.meet) && Math.abs(feet - tr.y) < SIGHT.level }, dt);
      this.trolleySt[i] = r.s;
      // (come down on a tray that runs: he has flown along with it this step, and what was the tray's of his speed is the tray's again; both, and each hop crept 3 px forward)
      const down = !!tr.rail && onTop && this.railAir && !!r.dx; if (down) { const d = Math.sign(r.dx); if (p.vx * d >= 0 && p.vx * d <= Math.abs(r.dx / dt) + 1) p.vx = 0; }
      if (onTop && r.dx && !down) p.x += r.dx;
      // (a plain trolley waits while he is in the air; one on a rail runs on under him. It has set out while he hopped: he goes with it from there)
      if (tr.rail && r.guest && r.dx) { this.railVx = r.dx / dt; if (r.rolled && !onTop) p.vx = railLaunch(p.vx, this.railVx); }
      if (tr.rail && (r.guest || onTop)) air = !onTop;
      // ENG-W5G: on a rail the silk dips under them both, and hums as it rolls out over the gap
      if (tr.rail) {
        const m = (q: TrolleyState) => railSag(tr, q.x + TROLLEY.w / 2);
        if (onTop) this.trayDip = m(r.s);
        if (m(st) === 0 && m(r.s) > 0 && Math.abs(r.s.x - p.x) < 700) h.sfx('hum');
      }
      const seen = Math.abs(r.s.x - p.x) < 700;
      if (r.rolled && seen) h.sfx('roll');
      if (r.offered && seen) h.sfx('ring');
      const words = tr.rail ? W5_TEACH.rail : W5_TEACH.trolley;
      if (r.s.phase !== 'home' && ahead(r.s.x + TROLLEY.w / 2, tr.y)) h.tip(said(words), words, 4, undefined, spot(r.s.x + TROLLEY.w / 2, tr.y));
    });
    this.railAir = air;
    this.placeTrolleys();
    this.stepCups(); // ENG-W5T

    this.chairs?.step(dt, h, this.soft.phase !== 'free', this.soft.phase === 'held'); // ENG-W5C: the chairs move, their seats and backs with them
    if (this.moon || this.rooms) this.stepW5H(dt, h); // ENG-W5H (before the soft rule: the petals are where the breath has them)

    // SOFT GROUND (the world's rule, w5Kit.ts SOFT): soft droops his eyes; stopped on it, he sits, held in silk until he wiggles free
    if (h.steer !== 0 || !p.grounded) this.moved = true;
    // (but for a moonflower's petal that came up under him where he stood on its bark: w5Moon.ts carrying)
    const firm = this.moon?.carrying;
    const spans: SoftSpan[] = [...this.softPlats.filter((q) => !q.broken && q !== firm).map((q) => ({ x0: q.x, x1: q.x + q.width, y: q.y }))];
    // (on soft at all, for the stumps and the bots; a seat only takes him once he has moved since the start or a respawn)
    const under = !p.climbing && !p.hanging ? spans.find((sp) => onSoftSpan(sp, heroMid(p), heroFeet(p), p.grounded)) : undefined;
    this.onSoftNow = !!under;
    // (stood up on soft, the ground there takes him again only once he has gone SOFT.spare from it, or is on another floor)
    if (this.spared && (Math.abs(p.x - this.spared.x) > SOFT.spare || (p.grounded && Math.abs(p.y - this.spared.y) > 3))) this.spared = null;
    const span = this.soft.phase === 'free' && this.moved && !this.spared ? under : undefined;
    const stopped = (p.grounded && Math.abs(p.vx) < SOFT.still && h.steer === 0) || !!this.chairs?.against(p, h.steer); // (ENG-W5C: or up against a seat's wood)
    const r = stepSoft(this.soft, { onSoft: !!span || this.soft.phase !== 'free', stopped, steer: h.steer, poke: !!h.poke }, dt, !!h.easy);
    this.soft = r.s;
    // (ENG-W5C: a chair that carries him takes him along; back where it started it tips him out; and a pop is off it where it stands now)
    if (this.seat && this.chairs?.carried) this.seat.x += this.chairs.carried;
    if (this.chairs?.tips && r.s.phase === 'held') { Object.assign(r.s, { phase: 'pop', t: 0 }); h.sfx('pop'); }
    if (this.seat && r.s.phase === 'pop' && r.s.t === 0) { const l = this.chairs?.landNow(); if (l) this.seat.land = this.clearOf(l.x, l.y) ? l : { x: this.seat.x, y: this.seat.y }; }
    if (span && r.s.droop >= 0.3) h.tip(said(W5_TEACH.soft), W5_TEACH.soft, 3.6, undefined, { x0: span.x0, x1: span.x1, y: span.y });
    if (r.sat && span) {
      // (the way he came: from behind him as he faces; the pop sets him down past the soft's end on that side, on its floor there)
      let back: -1 | 1 = p.facing > 0 ? -1 : 1;
      // (only ever onto a floor, his body in no block, a bank or a trolley's body, nor flung the length of a wide soft floor (SOFT.fling): then the other
      //  way, and with neither end good he stands up where he sat)
      const to = [back, -back as -1 | 1].find((d) => Math.abs(popLanding(span, d) - p.x) <= SOFT.fling && this.clearAt(popLanding(span, d), span.y));
      if (to) back = to;
      const lx = to ? popLanding(span, to) : p.x;
      this.seat = { x: p.x, y: p.y, span, back, land: { x: lx, y: to ? this.floorAt(lx, span.y) : p.y } };
      const off = this.chairs?.popOf(span, back); // ENG-W5C: off a chair's front, or onto the dining seat's wooden back
      if (off && this.clearOf(off.x, off.y)) Object.assign(this.seat, { back: off.back, land: { x: off.x, y: off.y } });
      h.sfx('sink');
      h.clearTip?.();
      this.pendingTip = { key: said(W5_TEACH.sat), text: W5_TEACH.sat, seconds: 3.6, at: h.t + 0.15 };
    }
    if (r.wiggled) {
      this.tugAt = h.t;
      h.sfx('wiggle');
    }
    if (r.popped) {
      h.sfx('pop');
      if (r.popped === 'wiggle') this.silkShed++;
    }
    if (this.moon) this.seatOnPetal(h, !!r.popped); // ENG-W5H
    const st = this.seat;
    if (st && (r.s.phase === 'sink' || r.s.phase === 'held')) {
      Object.assign(p, { x: st.x, y: st.y, vx: 0, vy: 0, grounded: true, ducking: false });
    } else if (st && r.s.phase === 'pop') {
      // thrown off the way he came, in an arc to the floor past the soft's end (puzzlePlay.ts's chair pop, to a floor found there)
      const u = Math.min(1, r.s.t / SOFT.pop);
      const y1 = st.land.y ?? st.y;
      Object.assign(p, { x: st.x + (st.land.x - st.x) * u, y: st.y + (y1 - st.y) * u - Math.sin(u * Math.PI) * SOFT.arc, vx: 0, vy: 0, grounded: false, facing: -st.back as 1 | -1 });
    } else if (st && r.s.phase === 'free') {
      // (set down: on the floor found there, or let fall where there was none)
      Object.assign(p, { x: st.land.x, y: st.land.y ?? st.y, vx: 0, vy: 0, grounded: st.land.y !== null });
      // (never on a moonflower's petal: it folds away under him, and the seat is what sets him down safe then: seatOnPetal)
      if (this.softPlats.some((q) => !q.broken && !q.rises && onSoftSpan({ x0: q.x, x1: q.x + q.width, y: q.y }, p.x, p.y, true))) this.spared = { x: p.x, y: p.y };
      this.seat = null;
      // (the wiggle card goes the frame he stands free: it outlived the sit by its seconds, the lead 12-21, ENG-W5B's stills)
      this.pendingTip = this.pendingTip?.text === W5_TEACH.sat ? null : this.pendingTip;
      h.clearTipIf?.(W5_TEACH.sat);
    }
    // (his sleepy frames: heroStandard.ts stdPick reads this)
    const step = droopStep(this.soft.droop);
    p.sleepy = step === 0 && this.soft.phase === 'free' ? undefined : { droop: step, seat: this.soft.phase === 'free' ? null : this.soft.phase };

    // STAND-TO-FIND (patience.ts kind 'stump'): standing still against a stump fills it, never on soft ground; full, its petal pops out.
    // (Dot's line comes as the FIRST stump comes into view, the taught one. There is NO "fly to the spot" wait help for a stump (World
    //  4's frond has one, w4Play.ts frondCue): the lead's ruling 12-21, the others are secrets and stay secrets)
    const still = isStill(p) && h.steer === 0 && !p.climbing && !this.onSoftNow && this.soft.phase === 'free';
    (w5.stumps ?? []).forEach((s, i) => {
      if (this.stumpOutAt[i] < 0 && over(s.x, s.y)) h.tip(said(W5_TEACH.stump), W5_TEACH.stump, 4, undefined, spot(s.x, s.y));
      const here = onSpot(this.stumpSpots[i], heroMid(p), heroFeet(p));
      const was = this.stumpSt[i];
      const now = stepPatience(this.stumpSpots[i], was, here && !this.onSoftNow, still && (this.chairs?.stumpOk(s.x, s.y, p) ?? true), dt); // (ENG-W5C: never behind a chair's back)
      this.stumpSt[i] = now;
      if (full(this.stumpSpots[i], now) && this.stumpOutAt[i] < 0) {
        this.stumpOutAt[i] = h.t;
        h.sfx('free');
      }
    });

    this.web?.step(h, dt); // (ENG-W5E)
    this.feast?.step(dt, h); // (ENG-W5D)
    // ENG-W5G: the rude pieces, last (a pour's sit shows over the soft rule's faces)
    this.rude?.setEasy(!!h.easy);
    const creep = this.rude && this.soft.phase === 'free' ? this.rude.step(dt, h) : 1;
    if (this.pourFaces.length) this.rude!.view.pourers.forEach((s, i) => Object.assign(this.pourFaces[i], pourerFace(w5.rude!.pourers![i], s.x))); // ENG-W5T
    // (a sniff or a sip is a treat taken: the record the Queen's medal reads)
    if (this.tempts.step(heroMid(p), heroFeet(p), { sniffed: this.feast?.st.sniff.done, cups: this.rude?.view.cuppers, sat: this.seat?.span ?? null })) h.ate?.();
    return { speed: creep, pull: 0 };
  }

  /**
   * what this run did, for the Trophy Room (badges.ts StageStats): what he said no to (w5Tempt.ts, on a clear: the cakes, cups and seats he came by and left
   * alone), flowers picked from the shy orchids by the road, and the
   * times the silk was shaken off; `tookTreat`: a cake sniffed or a cup drunk on the way
   */
  tally(collectibles: readonly Collectible[], win: boolean): { cakesAvoided: number; roadOrchids: number; silkShed: number; tookTreat: boolean } {
    const roadOrchids = collectibles.filter((c) => c.collected && c.type === 'flower' && inShy(this.w5.shy, c)).length;
    return { cakesAvoided: win ? this.tempts.refused : 0, roadOrchids, silkShed: this.silkShed, tookTreat: this.tempts.tookTreat };
  }

  /** the shy orchids, BEHIND him (drawBack only; w5Draw.test.ts checks it): the painted open and closed blooms standing on their floor, each
   *  drawn SHY.h tall, cross-faded as it closes and opens (the painted half frame is grey beside the pink open one: a pink half is OWED) */
  private drawShy(ctx: CanvasRenderingContext2D, vis: (x: number, pad?: number) => boolean) {
    (this.w5.shy ?? []).forEach((o, i) => {
      if (!vis(o.x, 120)) return;
      const u = this.shySt[i].open, flip = i % 2 === 1;
      const tall = (n: 'orchidOpen' | 'orchidClosed') => (SHY.h * W5_FRAMES[n].w) / W5_FRAMES[n].h;
      // (the closed bloom whole underneath, the open one fading over it: never see-through mid-way)
      if (u < 1) drawW5(ctx, 'orchidClosed', o.x, o.y + 4, tall('orchidClosed'), { flip });
      if (u > 0) drawW5(ctx, 'orchidOpen', o.x, o.y + 4, tall('orchidOpen'), { flip, ...(u < 1 ? { alpha: u } : {}) });
    });
  }

  /** a polite trolley, painted (w5-props2.webp): folded, its seat end LEADING its travel (the art's seat end is its left: mirrored when it rolls
   *  right), so it offers on the side it rolled toward him; offered, the offer frame (it grows only toward the seat, TROLLEY.seatOut) on the
   *  seat's side. Home, it stands folded on the same ground, in the grass */
  private drawTrolley(ctx: CanvasRenderingContext2D, tr: Trolley, st: TrolleyState, t: number) {
    const b = tr.y + 1 + railSag(tr, st.x + TROLLEY.w / 2);
    // (a small rock as it rolls: its wheels on the bark)
    const rot = st.phase === 'roll' ? Math.sin(t * 9 + st.x * 0.05) * 0.012 : 0;
    if (st.seat && seatOpen(st) >= 0.5) {
      const w = W5B_FRAMES.trolleyOffer.drawW;
      const x0 = st.seat < 0 ? st.x - TROLLEY.seatOut : st.x;
      drawW5b(ctx, 'trolleyOffer', x0 + w / 2, b, { flip: st.seat > 0, rot });
      return;
    }
    drawW5b(ctx, 'trolleyFolded', st.x + TROLLEY.w / 2, b, { flip: st.dir > 0, rot });
  }

  /** a find stump (the painted bare stump), its sparkle while its petal is still in it, and the petal popping out of it */
  private drawStump(ctx: CanvasRenderingContext2D, s: { x: number; y: number }, i: number, t: number) {
    // (the painted bare stump, its two takes by turn)
    const piece = i % 2 ? 'stumpB' : 'stumpA';
    drawW5b(ctx, piece, s.x, s.y + 2);
    const out = this.stumpOutAt[i];
    if (out < 0) {
      // (the sparkle: the painted spark, twinkling on the stump's top edge; brighter as he fills it)
      const k = Math.min(1, this.stumpSt[i].level);
      const f = Math.floor(t * 10 + i * 3) % 6;
      const a = 0.65 + 0.35 * Math.abs(Math.sin(t * 3.1 + i));
      // (42 world px at the least: it reads on bare bark at phone size, upright and sideways, ENG-W5A stills)
      // (on its flat cut top: the art's topY)
      drawFx(ctx, `spark${f}`, s.x + STUMP.w * 0.12, s.y + 2 - W5B_FRAMES[piece].drawH + W5B_FRAMES[piece].topY + 6, 42 + 16 * k, { alpha: Math.min(1, a + 0.3 * k) });
      return;
    }
    const u = (this.clock - out) / STUMP.pop;
    if (u >= 1) return;
    // (up out of the stump's top in a little arc, and down to walking height where he stands: then the engine draws it as any petal, and
    //  he picks it)
    const to = stumpPetalAt({ x: s.x, y: s.y, petalId: 0 });
    const y0 = s.y - STUMP.h * 0.8;
    drawPetal(ctx, i, to.x, y0 + (to.y - y0) * u - Math.sin(u * Math.PI) * STUMP.arc, 26, u * 6, 1, Math.min(1, u * 3));
  }

  /** may a pop off a seat at y set him down at x: on a floor there (never over a drop), his body in no block. A bank whose top is a storey over
   *  the seat is no floor for him: he was set down inside it, with nothing under him, and fell out of the world */
  private clearAt(x: number, y: number): boolean {
    const feet = this.floorAt(x, y);
    return feet !== null && this.clearOf(x, feet);
  }
  /** his body at x, his feet at `feet`, is in no block: every pop asks it, whatever seat chose the place (a chair, the dining room, a petal) */
  private clearOf(x: number, feet: number): boolean {
    return !this.platformsRef.some((q) => !q.broken && q.type === 'solid' && q.height >= WALL_H && x > q.x - TROLLEY.half && x < q.x + q.width + TROLLEY.half && q.y < feet - 2 && q.y + q.height > feet - WALL_H);
  }

  /** the top of the floor under x nearest to y (a platform's top within a storey of it), or null: none there */
  private floorAt(x: number, y: number): number | null {
    let best: number | null = null;
    for (const q of this.platformsRef) {
      if (q.broken || x < q.x || x > q.x + q.width || q.y < y - 90 || q.y > y + 400) continue;
      if (best === null || Math.abs(q.y - y) < Math.abs(best - y)) best = q.y;
    }
    return best;
  }

  // ───────────────────────────── drawing ─────────────────────────────

  /** the pieces behind Pokey: trunks and their carvings, the table, chairs, sheets, pots and steam, orchids, cocoons, the Butler, threads, cakes */
  drawBack(ctx: CanvasRenderingContext2D, t: number, view: { x0: number; x1: number; y0?: number; y1?: number }) {
    const w5 = this.w5;
    const vis = (x: number, pad = 300) => x > view.x0 - pad && x < view.x1 + pad;
    // (ENG-LIGHT: by night a crust of moonlit moss on every thin bough, or they are lost on the dark wood)
    const nightNow = this.lightView;
    if (nightNow) drawBoughMoss(ctx, this.platformsRef, nightNow, view);
    if (this.feast) { const v = viewRect(ctx, feastView, 4); drawFeastGround(ctx, this.feast, v); drawFeastBack(ctx, this.feast, v); } // (ENG-W5D)
    // (where a level has leaves and flowers, the leaves' threads go behind the flowers' steps: one ran down over 5-9's hanging stump, the cold read of 12-23)
    if (this.moon && this.web) drawPadsBack(ctx, this.web, t, view, this.goldNow());
    if (this.moon) drawMoonBack(ctx, this.moon, t, this.viewH(view), w5.light); // ENG-W5H
    for (const v of this.heldClimbs) if (vis(v.x)) drawHolds(ctx, v, t);
    if (this.rooms) drawRoomsBack(ctx, this.rooms, t, this.viewH(view)); // ENG-W5H
    this.rude?.drawBack(ctx, t, view); // ENG-W5G
    (w5.stumps ?? []).forEach((s, i) => {
      if (vis(s.x, 200)) this.drawStump(ctx, s, i, t);
    });
    this.drawShy(ctx, vis);
    // (ENG-W5E: its lace turns rose with the gold light, where white would be lost on the cream sky)
    if (this.web && !this.moon) drawPadsBack(ctx, this.web, t, view, this.goldNow());
    // (ENG-LIGHT: the lamps, lanterns and candles themselves; their light is laid over the world in drawLight)
    for (const q of w5.lights ?? []) if (vis(q.x, 100)) drawW5(ctx, LIGHT_KIND[q.kind].piece, q.x, q.y + 2, w5Width(LIGHT_KIND[q.kind].piece, LIGHT_KIND[q.kind].h));
    // (the hop props and the soft beds, painted at their own size (w5-props2.webp); a soft piece sunk SOFT_SINK into the ground line)
    for (const pr of w5.props ?? []) if (vis(pr.x, 100)) drawW5b(ctx, PROP_PIECE(pr), pr.x, pr.y + (HOP_PROP[pr.kind].soft ? SOFT_SINK : 1), { flip: !!pr.flip, ...(pr.rocks ? { rot: this.cupLean(pr, t) } : {}) });
    for (const d of w5.beds ?? []) if (vis(d.x, 200)) drawW5b(ctx, d.piece as W5BPiece, d.x, d.y + SOFT_SINK);
    this.chairs?.drawBack(ctx, vis); // ENG-W5C
    (w5.trolleys ?? []).forEach((tr, i) => {
      if (tr.rail && tr.rail.x1 > view.x0 - 60 && tr.rail.x0 < view.x1 + 60) drawRail(ctx, tr, this.trolleySt[i], t); // ENG-W5G
      if (vis(this.trolleySt[i].x, 200)) this.drawTrolley(ctx, tr, this.trolleySt[i], t);
      // (its home: a few low tufts at its wheels, behind Pokey, who walks past in front of them)
      const hx = trolleyHomeX(tr) + TROLLEY.w / 2;
      if (!tr.rail && vis(hx, 200)) for (const k of TROLLEY_GRASS) drawFern(ctx, hx + k.dx * tr.home, tr.y + 4, k.w, t);
    });
    (w5.carvings ?? []).forEach((c, i) => {
      if (vis(c.x, 200)) drawCarving(ctx, c, i * 13 + 5, barkAt(w5.light, lightPlace(w5, c.x, c.trunk?.ground ?? c.y)));
    });
    for (const f of w5.figures ?? []) if (vis(f.x, 200)) drawFigure(ctx, f, t); // ENG-W5T: scenery, behind him
    for (const tb of w5.tables ?? []) if (vis(tb.x)) drawTeaTable(ctx, tb.x, tb.y, t);
    if (this.rooms) drawOwnChair(ctx, this.rooms, false); // ENG-W5H
    if (this.rooms?.crowd) drawCrowd(ctx, this.rooms, t);
  }
  /** ENG-W5H: the view with its height (drawBack is given only its sides: the last height drawFront had) */
  private viewY = { y0: -1e6, y1: 1e6 };
  private viewH(view: { x0: number; x1: number }): { x0: number; x1: number; y0: number; y1: number } {
    return { ...view, ...this.viewY };
  }

  /** over Pokey: the silk creeping up him, the spiders' marks, the card when he is at the table, a flying tray, the falling petals */
  /** `zoom`: the view's (css px a world px); `hud`: the bottom of the HUD band along the top, in the world */
  drawFront(ctx: CanvasRenderingContext2D, t: number, view: { x0: number; x1: number; y0: number; y1: number; zoom?: number; hud?: number }) {
    const w5 = this.w5;
    const p = this.player;
    // ── ENG-W5H ──
    this.viewY = { y0: view.y0 - 60, y1: view.y1 + 60 };
    if (this.moon && p) drawMoonFront(ctx, this.moon, t, view, p);
    if (this.rooms) {
      drawRoomsFront(ctx, this.rooms, t);
      if (this.rooms.seated) drawOwnChair(ctx, this.rooms, true);
      if (this.rooms.crowd) drawMemory(ctx, this.rooms, view);
    }
    // ── /ENG-W5H ──
    if (this.feast) drawFeastFront(ctx, this.feast, p); // (ENG-W5D)
    // SAT ON SOFT (the lead's ruling 12-22, ENG-W5C; it replaced the silk wrap that hid him): he is SEEN, sunk in, his face clear; the Queen's
    // threads creep over his lap and snap one by one as he wiggles. In a polite chair or a dining seat its cushion's front is over his feet
    if (p && this.soft.phase !== 'free') {
      this.chairs?.drawSeatFront(ctx, p.x, this.soft.phase, this.silk);
      drawLapThreads(ctx, p.x + this.wobble(t), p.y + this.drawSink, this.silk, SOFT.wiggles - this.soft.wig, t - this.tugAt);
    }
    this.rude?.drawFront(ctx, t, view); // ENG-W5G
    if (this.web) drawPadsFront(ctx, this.web, t, view); // (ENG-W5E)
    let card: W5Box | null = null;
    if (p) {
      for (const tb of [...(w5.tables ?? []), ...(this.chairs?.cards(p) ?? [])]) { // (ENG-W5C: and a card a chair holds out)
        // (only on its own floor: 5-9's last table held its card out over the room two floors under it, and hid that room's way out)
        // (p.y IS his feet: read from a body's height under them, every card went out as he stood at its table, 5-1 to 5-3, 12-23)
        // (once up it stays until it can have been read, however far along its floor he has run by then, inside the view: he ran by 5-9's menu in a second, the cold read of
        //  12-23. Never from under it: who drops off its floor leaves it behind)
        // (and his own table's plate goes as he takes his chair, and is back once his line has been read: the two stood stacked over the table)
        const seat = this.rooms?.row.crowd, own = !!seat && Math.abs(seat.floor - tb.y) < 4 && (!!this.rooms!.rest || (this.rooms!.satAt < Infinity && t - this.rooms!.satAt < CARD_READ + 1));
        const near = p.y <= tb.y + 40 && p.y >= tb.y - CARD_LEVEL && !this.rooms?.playing && !own, d = near ? Math.abs(p.x - tb.x) : Infinity;
        if (d < CARD_FULL && !this.cardAt.has(tb.x)) this.cardAt.set(tb.x, t);
        const age = t - (this.cardAt.get(tb.x) ?? -Infinity), hold = age < CARD_READ && near ? Math.min(1, (CARD_READ - age) / 0.3) : 0;
        if (d >= 320 && !hold) continue;
        // (as large on the screen as upright at 320 x 782 shows it, where it reads: sideways and short the view is zoomed out, and at
        // 782 x 288 its words were too small to read; QA 5-1, 2026-10-26)
        const s = cardScale(view.zoom ?? CARD_READ_ZOOM);
        // (on a short landscape screen there is no room for it between the HUD and the table: it pops up in the ground under the table)
        const room = { top: view.hud ?? view.y0, below: tb.y + 40, bottom: view.y1 };
        const half = 92 * s + 8, cx = view.x1 - view.x0 > 2 * half ? Math.max(view.x0 + half, Math.min(view.x1 - half, tb.x)) : tb.x;
        card = drawCard(ctx, cx, tb.y - 170, tb.card, Math.max(hold, Math.min(1, (320 - d) / 120)), s, room) ?? card;
      }
    }
    this.cardBox = card;
  }

  /**
   * World 5's painted petals drifting down through the light, tumbling (petalSprites.ts): drawn BEHIND the stage (the engine calls this
   * before the ground), so the ground and its soil hide one that drifts below the ground line; drawn in front they tumbled through the
   * soil band (BUILD-24c, the pair of World 2's weather petals: scenery.ts renderDrift)
   */
  drawDrift(ctx: CanvasRenderingContext2D, t: number, view: { x0: number; x1: number; y0: number; y1: number }) {
    if (this.feast) drawFeastFar(ctx, this.feast, view); // (ENG-W5D)
    // (ENG-LIGHT: in the moonlight they come down slow as snow, hardly turning)
    const lit = this.lightDrawn, snow = lit ? lightSnow(lit) : 0;
    if (snow > 0.02) {
      const vw = view.x1 - view.x0, vh = view.y1 - view.y0, wrap = (v: number, n: number) => ((v % n) + n) % n;
      ctx.save();
      for (let i = 0; i < 18; i++) {
        const x = view.x0 + wrap(i * 173.3 - view.x0 * 0.9 + t * 5, vw + 80) - 40 + Math.sin(t * 0.5 + i) * 16;
        const y = view.y0 + wrap(i * 97.1 - view.y0 * 0.9 + t * (13 + (i % 4) * 3), vh + 80) - 40;
        drawPetal(ctx, i * 0.137, x, y, 10 + (i % 3) * 3, t * 0.35 + i, Math.cos(t * 0.4 + i * 2), 0.9 * snow);
      }
      ctx.restore();
    }
    if (this.moon) drawMoonPosts(ctx, this.moon, view, this.w5.light); // (a step's post stands behind the floors: a bough hangs in front of it)
  }

  /** how much of the gold light there is now (0 .. 1) */
  private goldNow(): number {
    const lv = this.lightDrawn;
    return lv ? (lv.a === 'gold' ? 1 - lv.k : 0) + (lv.b === 'gold' ? lv.k : 0) : 0;
  }
  /** the light a trunk at x stands in (w5LightLook.ts barkAt): a colour laid on its bark, none in the gold */
  barkAt(x: number): string | null {
    return barkAt(this.w5.light, x);
  }
  /** where the webs' leaves hang (world x): the mist lies lower under them (w5GapMist.ts LOW) */
  get webSpans(): Array<{ x0: number; x1: number }> {
    return (this.spans ??= (this.web?.groups ?? []).map((g) => { const xs = g.pads.map((q) => q.x); return { x0: Math.min(...xs), x1: Math.max(...xs) }; }));
  }
  private spans: Array<{ x0: number; x1: number }> | null = null;
  /** (ENG-W5E) the haze behind a web's leaves (world space, after the backdrop, before the mist and the ground) */
  drawAir(ctx: CanvasRenderingContext2D, view: { x0: number; x1: number; y1: number }, platforms: readonly Platform[], foot: number, bankTop?: number) {
    if (this.web) drawPadsAir(ctx, this.web, view, this.goldNow(), (this.veils ??= bankVeils(this.web, platforms, foot, bankTop)));
  }
  private veils: Veil[] | null = null;

  /** (ENG-LIGHT) a light row's sun or moon in the sky (screen space, after the backdrop, before the world) */
  drawSky(ctx: CanvasRenderingContext2D, vw: number, vh: number, t: number) {
    const row = this.lightDrawn;
    if (row) drawLightBehind(ctx, vw, vh, row, t);
  }

  /** whether the stage stands in one light all through, World 5's older way (w5Look.ts drawW5Light) */
  get oldLight(): boolean { return !this.lightView && !!this.w5.mood; }

  /** the light of the stage (screen space, after the world is drawn) */
  drawLight(ctx: CanvasRenderingContext2D, vw: number, vh: number, t: number, cam?: { x: number; y: number }, under: { pic: HTMLCanvasElement; key: string } | null = null) {
    const row = this.lightDrawn;
    if (row) drawLightRow(ctx, vw, vh, row, t, this.w5.lights, cam, under);
    else if (this.w5.mood) drawW5Light(ctx, vw, vh, this.w5.mood, t, under);
    if (this.moon && cam) drawMoonHeart(ctx, this.moon, t, cam, vw);
    // (the firefly's one pass, in the view's own space at its left edge: his painted glow clip, small; no touch, no cost)
    const u = this.fireflyAt < 0 ? 1 : (t - this.fireflyAt) / FIREFLY.life;
    if (u >= 0 && u < 1) {
      const f = fireflyAt(u, vw, vh);
      const seq = FLICKER_SEQ.glow;
      const name = seq[Math.floor((t - this.fireflyAt) * FLICKER_ANIM_FPS) % seq.length];
      ctx.save();
      ctx.globalAlpha *= f.a;
      ctx.translate(f.x, f.y);
      FLICKER_CLIPS.draw(ctx, name, FIREFLY.h / FLICKER_ANIM_H);
      ctx.restore();
    }
  }

  /**
   * World 5's own look for a pickup the engine would draw plainly: Pell's note on its pink bell, and the exit as the painted totem. True
   * when it drew (the engine then skips its own); false leaves the engine's (a sealed exit, a hidden find, or the sheet still loading).
   */
  drawItem(ctx: CanvasRenderingContext2D, c: Collectible, t: number, world: number): boolean {
    if (c.collected) return false;
    if (c.type === 'find' && !c.hidden && !c.findId?.endsWith('_snail')) return drawPinkBell(ctx, c.x, c.y + 26, t, c.id);
    if (c.type === 'exit_totem' && !c.isLocked && w5ArtReady()) {
      ctx.save();
      ctx.translate(c.x, c.y - 100);
      drawAura(ctx, 'take', world, 58, 104, t, 0, 1);
      ctx.restore();
      return drawShrineArt(ctx, c.x, c.y + 30, t, false, doorCallShown(c));
    }
    return false;
  }

  /** a checkpoint as the painted lace pennant (its pole's foot at the flag's spot); false leaves the engine's plain flag */
  drawFlag(ctx: CanvasRenderingContext2D, cp: { x: number; y: number; reached: boolean }, t: number, world: number): boolean {
    if (!w5ArtReady()) return false;
    if (!cp.reached) {
      ctx.save();
      ctx.translate(cp.x + 14, cp.y - 58);
      drawSoftAura(ctx, 66, 84, t, cp.x * 0.01); // (one soft light round the whole of it: neither the dark pool nor a hollow ring, readable.ts)
      ctx.restore();
    }
    return drawPennant(ctx, cp.x, cp.y, cp.reached, t);
  }

  /**
   * What Dot's bubble must leave clear (world units): Meeca's carvings, the words she is pointing at. The engine marks each on screen
   * the way the HUD marks its own pieces (guideKeepOut.ts), so the guide keeps her bubble off it without knowing about World 5.
   */
  keepOuts(view: { x0: number; x1: number }, out: Array<{ x0: number; y0: number; x1: number; y1: number }>): void {
    out.length = 0;
    for (const c of this.w5.carvings ?? []) {
      const b = carvingBox(c);
      if (b.x1 > view.x0 && b.x0 < view.x1) out.push(b);
    }
    this.chairs?.keepOuts(view, out); // ENG-W5C
    this.rude?.keepOuts(view, out); // ENG-W5G
    // (and the table's card while it is up: Dot's bubble does not cover it)
    if (this.cardBox) out.push(this.cardBox);
    // ── ENG-W5H ── (in a one-screen room, the door he wants: a card stays its whole reading time, and never lies over the way out)
    const room = this.rooms?.crowd ? undefined : this.rooms?.row.rooms[this.rooms.at];
    if (room) out.push({ x0: room.out.x - 60, y0: room.out.floor - 152, x1: room.out.x + 92, y1: room.out.floor + 6 });
    // ── /ENG-W5H ──
  }

  /**
   * What is LIVE now and may cost him (a heart, a sit, a sleepy spell), boxed for the guide's view (GuideView.dangers): no card is put on one, and
   * one that comes under a card moves it (dotGuidePerch.ts cardOnWant). keepOuts are marks on the page a card is only placed by: a butler who walked in
   * under a card already up was hidden as he poured (DIRECT-56, 12-22). World 5's pieces, gone through once:
   *   in:  the pouring butlers and their tea, a cup held out (w5RudePlay.ts), the chairs that hop (w5ChairsPlay.ts), a trolley rolling or with its seat
   *        out; a moonflower's head and its steps, near him: they cost him nothing, but its opening is what he goes by (w5Moon.ts guideLive)
   *   not: the animals (v.enemies); cards and carvings (they stand still: keepOuts); a trolley on a rail (his own
   *        ride); the soft beds and seats that never move; the feast, the web, the posts and the steam that lifts (they cost him nothing)
   */
  guideDangers(out: DangerBox[], him: { x: number; y: number }): void {
    this.rude?.dangers(out);
    this.chairs?.dangers(out);
    this.moon?.guideLive(him, out);
    (this.w5.trolleys ?? []).forEach((tr, i) => {
      const s = this.trolleySt[i];
      if (tr.rail || s.phase === 'home') return;
      const seat = seatOut(s) ? trolleySeat(tr, s) : null;
      out.push({ x0: Math.min(s.x, seat?.x0 ?? s.x), x1: Math.max(s.x + TROLLEY.w, seat?.x1 ?? s.x), y0: tr.y - TROLLEY.drawH, y1: tr.y });
    });
  }

}

/** a lesson's thing in one place (W5Host.tip `at`) */
const spot = (x: number, y: number): LessonPlace => ({ x0: x, x1: x, y });
