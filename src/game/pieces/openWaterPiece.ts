/**
 * pieces/openWaterPiece — OPEN WATER running on a stage (openWater.ts, ENG-SWIM; direct/lay.ts Beat.water): the water's pictures
 * (openWaterArt.ts), the mud as it comes, the rings behind each stroke, his bubbles, the drops he shakes off on the bank, how he is drawn
 * swimming (heroSwim.ts drawOpenSwim), and THE FISH: small ones that school up behind him as he swims, where he has just been, so when he
 * leaps they leap after him, one by one. The engine asks it three things: the pool at an x, whether the water there has him (gray), and
 * whether he is wading. And LIGHT ON GRAY WATER (waterLight.ts, ENG-W6A): the lights' clock, where they fall now, the second he has out of them. All of it from the stage's rows; no stage id, world number or x of its own.
 */
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import { sound } from '../audio.ts';
import { drawOpenSwim, swimAtlasReady } from '../heroSwim.ts';
import { drawHeroSloth } from '../vectorArt.ts';
import { GRAY_ANKLE, GRAY_HOLD, GRAY_UNDER, graySwum, MUD, mudStart, mudStep, OPEN_FEEL, poolOf, swimView, type OpenWaterRow } from '../openWater.ts';
import { MOVED } from '../ringsUp.ts';
import { drawFx } from '../bossFx.ts';
import { skyHour } from '../skyHours.ts';
import { dropTails, openUnder, murkTop, MURK_ROWS, warmMurkEnds, type Face, type MurkFaces, FACE_ROWS, FACE_STEP, SAND_UP, bodyPast, bodyUnder, drawBankToes, drawClearBed, drawClearBody, drawClearEnds, drawSand, sandPast, drawClearFront, drawClearBehind, drawGray, drawCones, drawDeep, drawGrayBody, drawMud, drawMudBehind, drawMudLaps, warmMudLap, drawPatchTop, snapWater, letMirrorGo, warmRow, warmTails, stamp, warmOpenWater, WATER_FRAMES, type Bed, type LampOn, type Stand, UNDER_BED, drawUnderDeep, drawClearSteps, drawBedEnds, drawPatchEnds, underBank } from '../openWaterArt.ts';
import type { WaterCover } from '../protoArt.ts';
import type { GeneratedStage } from '../stageGenerator.ts';
import { bankOpen, bankSoil, groundBanks, groundCeilings, protoArtReady } from '../protoArt.ts';
import { depthAt, SWIM, type CalmPool } from '../swim.ts';
import type { Platform, PlayerState } from '../types.ts';
import type { VeilLight } from '../lightField.ts';
import { LIGHT, lightNow, swimsGray, type LitNow, type WaterLight } from '../waterLight.ts';
import { CROWN_HALF, drawLight, warmLight } from '../waterLightArt.ts';
import { drawWarning, warmRings } from '../ringsArt.ts';
import { drawLashed, drawStiltDecor, drawStiltLedges, SET_FRAMES, stiltArtReady, type StiltDecor, type StiltLedge } from '../w6StiltArt.ts';
import { DECK } from '../w6Deck.ts';
import { FOOT, type Stilt } from '../w6Stilt.ts';
import { GrayShallows } from '../grayShallows.ts'; // [ENG-W6MUD]
import { drawChannelBack, drawChannelFront, loadChannel, standsIn } from '../channelWater.ts'; // [ENG-W6MUD]
import { CHAIR } from '../chairWall.ts'; // [ENG-W6MUD]

/** the school: how near they notice him, how he has to be swimming, how far behind him the first comes and each after it (frames) */
export const SCHOOL = { see: 420, from: 110, after: 0.45, first: 8, each: 5, top: 620, circle: 74, home: 90 } as const;
/** he shakes himself dry on the bank: once still this long (s), for this long (s); any thumb ends it */
export const SHAKE = { still: 0.25, lasts: 0.85, within: 8 } as const;
/** from a deck's top to the underside of its planks (px) */
const PLANKS = Math.floor((DECK.h - DECK.top) / DECK.k) - 1;
/** how far down a post goes in a water: to its bed, or till the gray has it */
const bedOf = (r: OpenWaterRow): number => Math.max(r.y + FOOT.gray, r.bed + 4);
/** a bank's end rounds off over this much of it (px) */
const EDGE = 34;
const TRAIL = 72, RINGS = 28, DROPS = 64, /** a crown's life (s) */ CROWN = 0.55;

interface Fish { row: number; kind: number; hx: number; hy: number; x: number; y: number; dir: 1 | -1; join: number; rot: number; out: boolean; ph: number }

/** a lit stretch of gray water at its top (patches) */
interface Patch { a: number; b: number }

/** what hangs over a water (px): it begins to be drawn up at the first depth and is gone at the second; `edge`: how far from the water's end it hangs whole again; `seen`: how much of the water shows before it counts */
export const HANG_LIFT = { depth: [120, 200], edge: 220, seen: 80 } as const;
const part = (v: number, of: number): number => Math.max(0, Math.min(1, v / of));

/** where a piece holds a light: its middle, how far open; `later`: the same, s from now (unset: as it is now) */
export interface Driven { x?: number; k?: number; later?: (s: number) => { x?: number; k?: number } }
export class OpenWaterPiece implements StagePiece {
  readonly kind = 'openWater';
  readonly layers: readonly PieceLayer[] = ['under', 'back', 'world', 'front'];
  readonly rows: readonly OpenWaterRow[];
  private readonly pools: Array<CalmPool | null>;
  /** each water's floors as beds (a piece that moves the water reads them: ENG-W6TIDE) */
  readonly beds: Bed[][];
  /** and what hangs in each and may stand out of it (ENG-W6TIDE) */
  readonly stands: Stand[][];
  /** the waters a tide draws the far side of itself, once its deep is in: a tall one's deep would cover it (ENG-W6TIDE) */
  readonly late = new Set<number>();
  /** waters gray still under their clear part: from this height down (y) nothing in them is seen, no sand either (tidePiece.ts) */
  readonly shut = new Map<number, number>();
  /** the beds' ends have been fitted to the banks' painted faces (once the ground's art is in) */
  fitted = false;
  private readonly platforms: readonly Platform[];
  /** each row's roots, as World 6's painted root shelves */
  private readonly roots: StiltLedge[][];
  /** what each row is dressed in, its stilts left out: those are `stilts`, behind the decks they hold; `earth`: it stands on a bank, then `behind` is as it stands while dry, its
   *  foot hidden by the earth in front, or gone down past the bank's end into the water there, `by` */
  private readonly dress: ReadonlyArray<readonly StiltDecor[] | undefined>;
  private readonly stilts: ReadonlyArray<{ post: Stilt; earth: boolean; behind?: Stilt; by?: OpenWaterRow }>;
  /** each water's top as it was laid: one that has moved since is a tide's (tidePiece.ts) */
  private readonly laidAt: readonly number[];
  /** where each row's mud is (its front: the x where full gray ends), NaN: it has not started */
  readonly mudAt: number[];
  readonly fish: Fish[] = [];
  private readonly tx = new Float32Array(TRAIL);
  private readonly ty = new Float32Array(TRAIL);
  private tn = 0;
  private swum = 0;
  private lastStroke = -1;
  private ringN = 0;
  private readonly rings = Array.from({ length: RINGS }, () => ({ x: 0, y: 0, at: -9, s: 1 }));
  private dropN = 0;
  /** the crowns of water thrown up, painted (bossFx.ts 'splash'): BEHIND him, so none is ever over his face */
  private readonly crowns = Array.from({ length: 3 }, () => ({ x: 0, y: 0, w: 0, at: -9 }));
  private crownN = 0;
  private readonly drops = Array.from({ length: DROPS }, () => ({ x: 0, y: 0, vx: 0, vy: 0, at: -9, up: false, s: 1, end: 0 }));
  private bubbleT = 0;
  /** [ENG-W6MUD] gray with a floor close under it bubbles (grayShallows.ts) */
  readonly shallows: GrayShallows;
  private readonly stoodIn: ReadonlyArray<ReadonlyArray<readonly [number, number]>>; // [ENG-W6MUD]
  private readonly frontOf = (i: number): number | undefined => this.front(i);
  private rippleT = 0;
  private wetAt = NaN;
  private still = 0;
  /** seconds into his shake, NaN: not shaking */
  shakeT = NaN;
  /** how he is turned in the water, eased (rad; nose down is +) */
  private tilt = 0;

  constructor(stage: GeneratedStage, private readonly easy = false) {
    dropTails();
    this.rows = stage.openWater!;
    this.swims = this.rows.map((r) => swimsGray(r, this.rows));
    // (from the highest its tide ever brings it)
    this.rows.forEach((r, i) => { r.past = r.trough ? undefined : openUnder(r, Math.min(r.y, ...(stage.tides ?? []).filter((t) => t.water === i).flatMap((t) => t.moves.map((m) => (typeof m.to === 'number' ? m.to : Infinity)))), stage.platforms); });
    this.lit = this.rows.map((r) => (r.lights ?? []).map((l) => lightNow(l, 0, this.easy)));
    if (this.swims.some(Boolean)) warmRings([]);
    this.pools = this.rows.map((r, i) => (r.kind === 'clear' || this.swims[i] ? poolOf(r) : null));
    this.platforms = stage.platforms;
    this.beds = this.rows.map((r) => (r.kind === 'clear' || swimsGray(r, stage.openWater!) ? bedsOf(r, stage.platforms) : []));
    this.stands = this.rows.map((r) => (r.kind === 'clear' ? standsOf(r, stage.platforms) : []));
    this.roots = this.rows.map((r) => (r.roots ?? []).flatMap((q, k) => rootLook(q.x0, q.x1, r.y - q.up, k, q.up).map((l) => (q.wet !== undefined ? { ...l, wet: { y: r.y, up: q.wet } } : l))));
    if (this.rows.some((r) => r.roots?.length || r.dress?.length)) stiltArtReady();
    this.laidAt = this.rows.map((r) => r.y);
    this.dress = this.rows.map((r) => r.dress?.filter((d) => d.n !== 'stilt'));
    this.stilts = this.rows.flatMap((r) => (r.dress ?? []).filter((d) => d.n === 'stilt')).map((d) => {
      // (lashed right under the planks it holds, wherever behind them it was laid from)
      const deck = this.platforms.find((p) => p.art !== 'hidden' && p.height < 60 && d.x > p.x - 4 && d.x < p.x + p.width + 4 && d.b >= p.y - 6 && d.b <= p.y + PLANKS);
      const foot = d.foot ?? d.b, half = d.w / 2, ground = this.platforms.find((p) => p.height >= 60 && Math.abs(p.y + 6 - foot) <= 8 && d.x > p.x - half && d.x < p.x + p.width + half);
      const post = { x: d.x, top: deck ? deck.y + PLANKS - 1 : d.b, foot, w: d.w, v: d.v ?? 0, flip: d.flip };
      if (!ground) {
        // (laid into the water: down to its bed)
        const w = this.waterAt(d.x, foot);
        if (w) post.foot = Math.max(foot, bedOf(w));
        return { post, earth: false };
      }
      // (the earth in front hides its foot: a little way into it. Where the bank rounds off there is none in front: there it goes on down behind it, into the water beside)
      const by = this.rows.find((q) => q.y > ground.y && d.x + half > q.x0 && d.x - half < q.x1), end = !!by && (d.x - half < ground.x + EDGE || d.x + half > ground.x + ground.width - EDGE);
      return { post, earth: true, behind: { ...post, foot: end ? bedOf(by!) : foot + Math.min(54, ground.height - 14) }, by: end ? by : undefined };
      // (a taller stand is behind a lower one: its posts first)
    }).sort((a, b) => a.post.top - b.post.top);
    this.mudAt = this.rows.map(() => NaN);
    this.shallows = new GrayShallows(stage, this.rows); // [ENG-W6MUD]
    this.stoodIn = this.rows.map((r) => (r.look && loadChannel(), r.look ? standsIn(r, (stage.chairWalls ?? []).map((w) => ({ x: w.row.x, wide: CHAIR.cols * CHAIR.col }))) : [])); // [ENG-W6MUD]
    this.gaps = this.rows.flatMap((r) => {
      if (r.kind !== 'gray') return [];
      const tops = [...(r.roots ?? [])].sort((a, b) => a.x0 - b.x0), xs = [r.x0, ...tops.flatMap((q) => [q.x0, q.x1]), r.x1];
      return Array.from({ length: xs.length / 2 }, (_, k) => ({ x0: xs[2 * k], x1: xs[2 * k + 1], y: r.y })).filter((g) => g.x1 - g.x0 <= 240);
    });
    this.school();
    swimAtlasReady();
    this.bake();
  }
  private bake() {
    if (this.swims.some(Boolean)) warmLight();
    warmOpenWater(this.rows.some((r) => r.kind === 'gray' || r.mud));
    this.rows.forEach((r, i) => { if (r.mud) warmMudLap(r, this.beds[i]); if (this.swims[i]) warmRow(r, { l: !this.joins(r, r.x0), r: !this.joins(r, r.x1) }); });
  }
  /** under the title card, its strips in: the gray's pictures made again with the trees in them, never in play (its first gray cost a slow phone a quarter of a second as he came to it; REL-51) */
  settle() {
    this.bake();
    this.fit();
    letMirrorGo();
    // (its roots and the wood it stands dressed in, each cut in the stage's hour as it is first drawn: once here, onto a scrap nobody sees)
    const g = document.createElement('canvas').getContext('2d'), all = { x0: -Infinity, x1: Infinity, y0: -Infinity, y1: Infinity };
    if (g) this.rows.forEach((r, i) => { drawStiltLedges(g, this.roots[i], all); if (r.dress) drawStiltDecor(g, r.dress, all); });
    if (g) { this.drawStilts(g, 'under', all); this.drawStilts(g, 'back', all); }
  }

  /** its beds' ends to the banks' painted faces, once the ground's art is in, and each end's picture cut: as it settles, or at the first draw after */
  private fit() {
    if (this.fitted || !protoArtReady()) return;
    this.fitted = true;
    this.rows.forEach((r, i) => { fitBeds(r, this.beds[i], this.platforms); warmTails(this.beds[i]); });
    const banks = groundBanks(this.platforms), cs = groundCeilings(this.platforms, banks);
    this.rows.forEach((r, i) => {
      if (!this.swims[i]) return;
      const at = (x: number, dir: 1 | -1) => faceAt(x, dir, r.bed, murkTop(r), MURK_ROWS, banks, () => cs), l = this.joins(r, r.x0) ? undefined : at(r.x0, -1), q = this.joins(r, r.x1) ? undefined : at(r.x1, 1);
      this.murkFaces[i] = { ...(l ? { l } : {}), ...(q ? { r: q } : {}) };
      warmMurkEnds(r, this.murkFaces[i]);
    });
  }

  /** the banks' painted faces at each lit gray's two ends */
  private readonly murkFaces: MurkFaces[] = [];
  /** each clear water's fish, where they live */
  private school() {
    this.fish.length = 0;
    this.rows.forEach((r, row) => {
      if (r.kind !== 'clear') return;
      const n = r.fish ?? Math.max(3, Math.min(8, Math.round((r.x1 - r.x0) / 380)));
      for (let i = 0; i < n; i++) {
        const hx = r.x0 + (r.x1 - r.x0) * ((i + 0.5) / n), hy = r.y + Math.min(r.bed - r.y - 50, 110 + ((i * 47) % 90));
        this.fish.push({ row, kind: i % 3, hx, hy, x: hx, y: hy, dir: 1, join: 0, rot: 0, out: false, ph: i * 1.9 });
      }
    });
  }

  // ───────────── what the engine asks
  /** the clear water at x to swim in, or none: gray is one where a light falls on it, and, to one who `swims` already, all the way across */
  pool(x: number, swims = false): CalmPool | undefined {
    for (let i = 0; i < this.rows.length; i++) {
      const w = this.pools[i];
      if (w && x >= w.x0 && x < w.x1) return this.swims[i] && !swims && !this.litIn(i, x) ? undefined : w;
    }
    return undefined;
  }
  // ───────────── the light on gray water (waterLight.ts)
  /** which gray rows he can swim in, each row's lights as they are now, their clock (s), and how long he has been out of the light in one */
  private readonly swims: boolean[];
  private readonly lit: LitNow[][];
  private lightT = 0;
  darkT = 0;
  /** he has been swimming and has touched nothing dry since: he comes down in the dark as a swimmer, with his second */
  wet = false;
  private fromLit = false;
  /** lights another piece holds: at this x, this far open (drive) */
  private readonly driven = new Map<string, Driven>();
  /** a light named `id` goes where another piece says from now (its middle x, how far open 0..1; `later`: where it will be, s from now, for who asks
   *  ahead), null: by its own row again */
  drive(id: string, to: Driven | null) { if (to) this.driven.set(id, to); else this.driven.delete(id); }
  private setLights(t: number) {
    this.rows.forEach((r, i) => r.lights?.forEach((l, k) => {
      this.held(l, lightNow(l, t, this.easy, this.lit[i][k]), 0);
    }));
  }
  /** a light as its own row has it, moved to where the piece that drives it has it now, or says it will be `later` s from now */
  private held(l: WaterLight, q: LitNow, later: number): LitNow {
    const now = l.id !== undefined ? this.driven.get(l.id) : undefined, d = later && now?.later ? now.later(later) : now;
    if (d?.x !== undefined) q.x = d.x;
    if (d?.k !== undefined) { q.k = Math.max(0, Math.min(1, d.k)); q.r = l.r * (this.easy ? LIGHT.easyR : 1) * q.k; }
    return q;
  }
  /** a light falls on row i's water at x (a little kind at its edge); one all but shut lights nothing */
  private litIn(i: number, x: number): boolean {
    for (const q of this.lit[i]) if (q.r > 24 && Math.abs(x - q.x) < q.r + LIGHT.kind) return true;
    return false;
  }
  /** is the water at x lit now, or `later` s from now by the lights' own rows (a player who has watched one go round); one that is driven, as `held` */
  litAt(x: number, later = 0): boolean {
    const i = this.rows.findIndex((r) => x >= r.x0 && x < r.x1);
    if (i < 0) return false;
    if (!later) return this.litIn(i, x);
    return !!this.rows[i].lights?.some((l) => { const q = this.held(l, lightNow(l, this.lightT + later, this.easy, this.peek), later); return q.r > 24 && Math.abs(x - q.x) < q.r + LIGHT.kind; });
  }
  private readonly peek: LitNow = { x: 0, r: 0, k: 0 };
  /** how long he may be out of the light (s) */
  get grace(): number { return this.easy ? LIGHT.grace.easy : LIGHT.grace.normal; }
  /** nothing comes up at x now: it is lit, or he is being warned there */
  hushed(x: number): boolean {
    return this.litAt(x) || (this.darkT > 0 && Math.abs(x - this.warnX) < 110);
  }
  private warnX = 0;
  private stepLights(dt: number, host: PieceHost) {
    if (!this.swims.some(Boolean)) return;
    this.setLights((this.lightT += dt));
    const p = host.player, i = this.rows.findIndex((r) => p.x >= r.x0 && p.x < r.x1);
    // (in it, or over it in a leap out of it, a second jump and the leaf with it: only wood under him or in his hands is a way out)
    if (p.swim?.open) this.wet = true;
    else if (p.grounded || p.climbing || p.hanging || p.isVineSwinging) this.wet = false;
    const out = i >= 0 && this.swims[i] && this.wet && !this.litIn(i, p.x);
    if (out && this.darkT === 0) sound.playSplash(2);
    this.darkT = out ? this.darkT + dt : 0;
    // (a leap out of the light, a second jump with it, lasts as long as the second itself: he has LIGHT.down of it left when he is down. One out of the
    //  dark runs on, or he could leap across all of it)
    if (p.swim) this.fromLit = !out;
    else if (this.fromLit) this.darkT = Math.min(this.darkT, this.grace - LIGHT.down);
    this.warnX = p.x;
  }
  /** the lights cut the dark where a stage has one */
  veil(_host: PieceHost, out: VeilLight[]): void {
    this.rows.forEach((r, i) => r.lights?.forEach((l, k) => { const q = this.lit[i][k]; if (q.r > 8) out.push({ x: q.x, y: r.y + 40, r: q.r * 1.15 + 30, ry: 250, a: q.k, still: true }); }));
  }
  /** the gray water at x that has him, his feet this far down in it, or none (its price: engine.ts pricedFall). In gray he can swim in: never where
   *  it is lit, and one who `swims` only once his second is over (waterLight.ts) */
  costs(x: number, feet: number, swims = false): OpenWaterRow | undefined {
    for (let i = 0; i < this.rows.length; i++) {
      const r = this.rows[i];
      if (this.swims[i] && x >= r.x0 && x < r.x1) {
        if (this.litIn(i, x) || (swims && this.darkT < this.grace)) return undefined;
        // (his second over, the water's touch is enough: leaping again the moment he is down is no way to stay)
        if (swims && feet > r.y + 4 && feet < r.bed + 40) return r;
      }
      if (x > r.x0 && x < r.x1 && feet > r.y + (this.ankleT >= GRAY_HOLD ? GRAY_ANKLE : GRAY_UNDER) && feet < r.bed + 40 && graySwum(r, x, this.front(i))) return r;
    }
    return undefined;
  }
  /** ground (x, feet) that gray stands over as it is now */
  drowned(x: number, feet: number): boolean {
    return this.rows.some((r, i) => x > r.x0 && x < r.x1 && feet > r.y + GRAY_ANKLE && feet < r.bed + 40 && graySwum(r, x, this.front(i)));
  }
  /** ground (his x and feet) that is in gray, now or once its mud has come: nobody is put back there (engine.ts pricedFall) */
  grayAt(x: number, feet: number): boolean {
    return this.rows.some((r) => (r.kind === 'gray' || !!r.mud) && x > r.x0 && x < r.x1 && feet > r.y + GRAY_ANKLE && feet < r.bed + 40);
  }
  private floors: Platform[] | null = null;
  /** the stage's floors with clear water a floor at its top (openWater.ts swimView), for the lessons' eye */
  asFloors(stage: GeneratedStage): Platform[] {
    return (this.floors ??= swimView(stage).platforms);
  }
  /** Dot's card keeps off him, the water ahead of him and what lies in it: over it, or at the top of the view; and, on his feet by gray water, off
   *  them and the gap he has to read next (a card lay over both as he was put back, 6-61, ENG-W6A) */
  guideWants(out: Array<{ x0: number; y0: number; x1: number; y1: number }>) {
    if (this.want) out.push(this.want);
    // (and off the gray as it comes: its front is what he has to see)
    this.rows.forEach((r, i) => {
      const x = this.front(i);
      if (x === undefined || x < r.x0 || x > r.x1 || Math.abs(this.px - x) > FRONT_SEEN || Math.abs(this.py - r.y) > 400) return;
      out.push({ x0: x - 190, x1: x + 190, y0: r.y - 60, y1: r.y + 200 });
    });
    if (!this.dry) return;
    let by = false;
    for (const g of this.gaps) {
      if (this.px < g.x0 - 260 || this.px > g.x1 + 120 || Math.abs(this.py - g.y) > 160) continue;
      out.push({ x0: g.x0 - 14, x1: g.x1 + 14, y0: g.y - 50, y1: g.y + 40 });
      by = true;
    }
    // (and where a light falls on the water, shut or open: he waits for it on the bank and must see it come)
    this.rows.forEach((r, i) => r.lights?.forEach((l, k) => {
      const x = this.lit[i][k].x, w = Math.min(LIGHT_CLEAR, l.r);
      if (Math.abs(this.py - r.y) > 160 || this.px < x - l.r - 260 || this.px > x + l.r + 120) return;
      out.push({ x0: x - w, x1: x + w, y0: r.y - 50, y1: r.y + 90 });
      by = true;
    }));
    if (by) out.push({ x0: this.px - 34, x1: this.px + 34, y0: this.py - 40, y1: this.py + 12 });
  }
  /** out of the light: the rings round him are a warning like any other */
  guideDangers(out: Array<{ x0: number; y0: number; x1: number; y1: number }>) {
    if (this.darkT > 0) out.push({ x0: this.px - 80, x1: this.px + 80, y0: this.py - 130, y1: this.py + 30 });
  }
  private dry = false;
  private px = 0;
  private py = 0;
  /** the strips of gray a hop crosses, each between two dry tops */
  private readonly gaps: Array<{ x0: number; x1: number; y: number }>;
  /** the root over x shivers this step (PieceHost.waterShiver) */
  shiver(x: number, k: number) { this.shakeX = x; this.shakeK = k; }
  private shakeX = NaN;
  private shakeK = 0;
  private want: { x0: number; y0: number; x1: number; y1: number } | null = null;
  /** where the open air ends at x: the water's top, or the ground's (what floats in the air stays over it, scenery.ts setWeatherFloor) */
  airTop(x: number): number {
    for (const r of this.rows) if (x > r.x0 && x < r.x1 && r.y < r.bed) return r.y; // (r.y under its bed: a tide that is out; ENG-W6TIDE)
    let y = Infinity;
    for (const p of this.platforms) if (p.height >= 90 && x >= p.x && x <= p.x + p.width && p.y < y) y = p.y;
    return y;
  }
  /** how far what hangs into the view's top at x is drawn up out of it, 0..1: nothing hangs over deep open water (life.ts setHangLift; ENG-LIGHT).
   *  It goes with the place and the water's height alone, so a tide coming in draws it up slowly; `half`: how far it reaches to its sides, `foot`: the view's bottom (world y) */
  hangLift(x: number, half: number, foot: number): number {
    let up = 0;
    for (const r of this.rows) {
      const deep = part(r.bed - r.y - HANG_LIFT.depth[0], HANG_LIFT.depth[1] - HANG_LIFT.depth[0]);
      if (deep > 0) up = Math.max(up, deep * part(foot - r.y, HANG_LIFT.seen) * (1 - part(Math.max(r.x0 - x, x - r.x1) - half, HANG_LIFT.edge)));
    }
    return up;
  }
  /** he is on his feet in clear water too shallow to swim */
  wading(p: Pick<PlayerState, 'x' | 'y' | 'grounded'>): CalmPool | undefined {
    const w = p.grounded ? this.pool(p.x) : undefined;
    return w && p.y > w.surfaceY + 4 && p.y < w.surfaceY + SWIM.minDepth ? w : undefined;
  }
  /** where he was put back, till he moves from there */
  private spared = NaN;
  front(i: number): number | undefined {
    return Number.isNaN(this.mudAt[i]) ? undefined : this.mudAt[i];
  }

  // ───────────── running
  ring(x: number, y: number, t: number, s = 1) {
    const r = this.rings[this.ringN++ % RINGS];
    r.x = x; r.y = y; r.at = t; r.s = s;
  }
  /** a crown of water thrown up at x, `w` px wide */
  crown(x: number, y: number, t: number, w: number) { const c = this.crowns[this.crownN++ % 3]; c.x = x; c.y = y; c.w = w; c.at = t; }
  private drawCrowns(ctx: CanvasRenderingContext2D, t: number, v: { x0: number; x1: number }) {
    for (const c of this.crowns) {
      const u = (t - c.at) / CROWN;
      if (u < 0 || u >= 1 || c.x + c.w < v.x0 || c.x - c.w > v.x1) continue;
      const h = c.w * 0.75 * (0.75 + 0.35 * Math.sin(Math.PI * Math.min(1, u * 1.3))), w = c.w * (0.7 + 0.45 * u);
      drawFx(ctx, 'splash', c.x, c.y + 6, w, { ay: 1, h, alpha: Math.min(1, (1 - u) * 2.2), cut: true, recolor: skyHour()?.clear[1] });
    }
  }
  /** water thrown up where he goes in or out: `n` drops, `v` px/s at the most */
  burst(x: number, y: number, t: number, n: number, v: number) {
    for (let i = 0; i < n; i++) {
      const u = (i + 0.5) / n, a = -Math.PI / 2 + (u - 0.5) * 1.7, k = 0.55 + 0.45 * (((i * 7 + this.dropN) % 5) / 4);
      this.drop(x + (u - 0.5) * 40 + (u < 0.5 ? -14 : 14), y - 2, Math.cos(a) * v * k, Math.sin(a) * v * k, t, 0.6 + 0.35 * ((i * 3) % 4) / 3, false, y);
    }
  }
  private drop(x: number, y: number, vx: number, vy: number, t: number, s: number, up = false, end = 0) {
    const d = this.drops[this.dropN++ % DROPS];
    d.x = x; d.y = y; d.vx = vx; d.vy = vy; d.at = t; d.s = s; d.up = up; d.end = end;
  }

  step(dt: number, host: PieceHost) {
    this.stepLights(dt, host);
    this.px = host.player.x; this.py = host.player.y; this.dry = host.player.grounded;
    // (asked again each step while it lasts: pieces/ringsPiece.ts steps after this one)
    this.shakeX = NaN;
    const p = host.player, t = host.t, w = this.pool(p.x, !!p.swim);
    const open = p.swim?.open;
    this.want = open || p.leapt !== undefined ? { x0: p.x - 150, y0: (w?.surfaceY ?? p.y) - 60, x1: p.x + 150 + p.facing * 330 * (p.facing > 0 ? 1 : 0), y1: (w?.surfaceY ?? p.y) + 700 } : null;
    if (this.want && p.facing < 0) this.want.x0 = p.x - 480;
    // his trail: where he has been in the water, and in the air out of it
    const wet = !!open || p.leapt !== undefined;
    if (wet) {
      this.tx[this.tn % TRAIL] = p.x;
      this.ty[this.tn % TRAIL] = p.y - 26;
      this.tn++;
    } else this.tn = 0;
    this.swum = open && Math.abs(p.vx) > SCHOOL.from ? this.swum + dt : wet ? this.swum : 0;
    // the mud starts as he passes its point
    // (put back, he may stand there as long as he likes: it does not come till he has moved. It came on under a deck he waited on and filled the picture, and his next leap cost him
    //  another heart: 6-4, READ-2. As the V and what comes up through rings do, ringsUp.ts MOVED)
    if (!Number.isNaN(this.spared) && (Math.abs(p.x - this.spared) > MOVED || !!p.swim || (!p.grounded && p.vy < 0 && p.invincibleTimer <= 0))) this.spared = NaN;
    this.rows.forEach((r, i) => {
      if (!r.mud || !Number.isNaN(this.spared)) return;
      if (!Number.isNaN(this.mudAt[i])) { this.mudAt[i] = mudStep(r, this.mudAt[i], p.x, dt, host.easy); return; }
      if (p.x <= r.x0 || p.x >= r.x1) return;
      if (r.mud.from === 'left' ? p.x < r.mud.at : p.x > r.mud.at) return;
      if (p.y < r.y - 200) return;
      this.mudAt[i] = mudStart(r);
      host.shake(0.12);
      sound.playRock();
    });
    // each stroke: a ring where his arm went in, a small sound
    const s = open?.stroke ?? -1;
    if (s >= 0 && (this.lastStroke < 0 || s < this.lastStroke) && p.swim!.under < 0.3) {
      this.ring(p.x + p.facing * 34, p.swim!.surfaceY, t, 0.8);
      sound.playSplash(2);
    }
    this.lastStroke = s;
    // lying still, a slow ring; under water, his bubbles; wading, a ring a step
    this.rippleT -= dt;
    const wade = this.wading(p);
    if (this.rippleT <= 0 && ((open && open.back > 0.4) || (wade && Math.abs(p.vx) > 40))) {
      this.ring(p.x, wade ? wade.surfaceY : p.swim!.surfaceY, t, wade ? 0.5 : 0.9);
      this.rippleT = wade ? 0.3 : 1.5;
    }
    this.stepAnkles(dt, host);
    this.bubbleT -= dt;
    if (open && p.swim!.under > 0.4 && this.bubbleT <= 0) {
      this.drop(p.x + p.facing * 58, p.y - 44, p.facing * 10, -95, t, 0.6 + 0.4 * ((this.dropN * 7) % 5) / 4, true, p.swim!.surfaceY);
      this.bubbleT = 0.16;
    }
    // (turned the way he goes: nose down in a dive, up in a kick, over the top of a leap)
    const want = p.leapt !== undefined ? Math.atan2(p.vy, Math.max(150, Math.abs(p.vx))) : open && (p.swim!.under > 0.12 || open.kick) ? Math.atan2(p.vy, Math.max(110, Math.abs(p.vx))) : 0;
    this.tilt += (Math.max(-1.25, Math.min(1.25, want)) - this.tilt) * Math.min(1, dt * 13);
    this.stepShake(dt, host, !!w);
    this.stepFish(dt, host);
  }

  /** GRAY HE STANDS IN, on a shelf so near its top that he never sinks: it has him all the same, after GRAY_HOLD (costs()). Till then it says so: bubbles come up
   *  at his feet, a ring goes out, and his step is held; one leap out of it is enough */
  private stepAnkles(dt: number, host: PieceHost) {
    const p = host.player, r = p.grounded && !p.swim ? this.rows.find((q, i) => p.x > q.x0 && p.x < q.x1 && p.y > q.y + GRAY_ANKLE && p.y <= q.y + GRAY_UNDER && graySwum(q, p.x, this.front(i)) && !this.litIn(i, p.x)) : undefined;
    if (!r) { this.ankleT = 0; return; }
    const was = this.ankleT;
    if (was === 0) { this.ring(p.x, r.y, host.t, 0.9); sound.playSplash(2); }
    this.ankleT += dt;
    if (was === 0 || Math.floor(was / ANKLES.bubble) !== Math.floor(this.ankleT / ANKLES.bubble)) for (const d of [-1, 1]) { const k = (this.dropN * 7) % 5; this.drop(p.x + d * (8 + k * 5), p.y - 3, d * 6, -70, host.t, 0.85 + 0.14 * k, true, r.y); }
    p.vx *= Math.max(0, 1 - dt * ANKLES.held);
  }
  private ankleT = 0;

  /** once, on dry ground after a swim: he stands still a moment and shakes himself dry */
  private stepShake(dt: number, host: PieceHost, inWater: boolean) {
    const p = host.player, t = host.t;
    if (p.swim) { this.wetAt = t; this.shakeT = NaN; this.still = 0; return; }
    if (Number.isNaN(this.wetAt)) return;
    const calm = p.grounded && !inWater && Math.abs(p.vx) < 30 && !p.punching && !p.kicking && !p.ducking;
    if (!Number.isNaN(this.shakeT)) {
      this.shakeT += dt;
      for (let i = 0; i < 2; i++) {
        const a = -Math.PI / 2 + ((this.dropN * 37) % 100 / 100 - 0.5) * 2.7, v = 170 + ((this.dropN * 53) % 100) * 1.7;
        this.drop(p.x + Math.cos(a) * 18, p.y - 46, Math.cos(a) * v, Math.sin(a) * v, t, 0.55 + ((this.dropN * 29) % 10) / 22, false, p.y);
      }
      if (!calm || this.shakeT > SHAKE.lasts) { this.shakeT = NaN; this.wetAt = NaN; }
      return;
    }
    this.still = calm ? this.still + dt : 0;
    if (this.still >= SHAKE.still) { this.shakeT = 0; sound.playWhoosh(); }
    else if (t - this.wetAt > SHAKE.within) this.wetAt = NaN;
  }

  private stepFish(dt: number, host: PieceHost) {
    const p = host.player, t = host.t, wet = !!p.swim?.open || p.leapt !== undefined;
    let n = 0;
    for (const f of this.fish) {
      const r = this.rows[f.row], here = wet && p.x > r.x0 && p.x < r.x1;
      let tx: number, ty: number, top = 130;
      const front = this.front(f.row);
      if (front !== undefined) {
        // the mud is coming: they go first, past him, to the far end
        const d = r.mud!.from === 'left' ? 1 : -1;
        tx = (d > 0 ? r.x1 - 30 : r.x0 + 30) - d * (f.ph * 11);
        ty = r.y + 70 + f.ph * 6;
        top = 430;
        f.join = 0;
      } else {
        if (here && this.swum > SCHOOL.after && Math.abs(f.x - p.x) < SCHOOL.see) f.join = 1;
        else if (!here) f.join = Math.max(0, f.join - dt * 0.8);
        if (f.join > 0 && here) {
          const lag = SCHOOL.first + SCHOOL.each * n++;
          const idle = !!p.swim?.open && p.swim.open.back > 0.3;
          if (idle || this.tn <= lag + 1) {
            // he floats: they go round him, slowly
            const a = t * 1.1 + f.ph * 1.3;
            tx = p.x + Math.cos(a) * SCHOOL.circle;
            ty = r.y + 62 + Math.sin(a) * 22;
          } else {
            const k = (this.tn - 1 - Math.min(lag, TRAIL - 2)) % TRAIL;
            tx = this.tx[k] - p.facing * 6;
            ty = this.ty[k] + (n % 2 ? 16 : -4);
          }
          top = SCHOOL.top;
        } else {
          tx = f.hx + Math.sin(t * 0.5 + f.ph) * SCHOOL.home;
          ty = f.hy + Math.sin(t * 0.9 + f.ph * 2) * 14;
        }
      }
      tx = Math.max(r.x0 + 24, Math.min(r.x1 - 24, tx));
      const px = f.x, py = f.y;
      const dx = (tx - f.x) * Math.min(1, dt * 11), dy = (ty - f.y) * Math.min(1, dt * 11), d = Math.hypot(dx, dy), cap = d > top * dt ? (top * dt) / d : 1;
      f.x += dx * cap;
      f.y += dy * cap;
      const vx = (f.x - px) / dt, vy = (f.y - py) / dt;
      if (Math.abs(vx) > 14) f.dir = vx > 0 ? 1 : -1;
      const rot = Math.atan2(vy, Math.max(60, Math.abs(vx)));
      f.rot += (rot - f.rot) * Math.min(1, dt * 12);
      // through the top, either way: its own small ring
      const out = f.y < r.y;
      if (out !== f.out) {
        f.out = out;
        if (this.beds[f.row].some((b) => f.x >= b.w0 && f.x <= b.w1 && b.y > r.y)) this.ring(f.x, r.y, t, 0.38);
        for (let i = 0; i < 2; i++) this.drop(f.x, r.y - 2, (i ? 1 : -1) * 45, -120, t, 0.4, false, r.y);
      }
    }
  }

  /** the mud is gone and the fish are home: the water he met */
  respawn(host?: PieceHost) {
    this.mudAt.fill(NaN);
    this.spared = host ? host.player.x : NaN;
    this.school();
    this.lightT = this.darkT = this.ankleT = 0;
    this.wet = false;
    this.setLights(0);
    this.tn = 0;
    this.swum = 0;
    this.wetAt = this.shakeT = NaN;
    this.tilt = 0;
    for (const r of this.rings) r.at = -9;
    for (const d of this.drops) d.at = -9;
    for (const c of this.crowns) c.at = -9;
  }

  // ───────────── drawing
  private readonly v = { x0: 0, x1: 0, y0: 0, y1: 0 };
  private view(host: PieceHost) {
    const v = this.v, q = host.view;
    v.x0 = q.x - 8; v.y0 = q.y - 8;
    v.x1 = q.x + q.w + 8; v.y1 = q.y + q.h + 8;
    return v;
  }
  /** a water's beds, less those the murk in it has shut over: none of their sand or weed is seen */
  private bedsSeen(i: number): readonly Bed[] { const shut = this.shut.get(i); return shut === undefined ? this.beds[i] : this.beds[i].filter((b) => b.y - 24 < shut); }
  /** THE STILTS, behind every deck: one that stands on the ground behind the ground too, one in the water over the water's own picture */
  private drawStilts(ctx: CanvasRenderingContext2D, layer: 'under' | 'back', v: { x0: number; x1: number; y0: number; y1: number }) {
    for (const { post, earth, behind, by } of this.stilts) {
      // (asked now: a tide comes over a post that stood on dry ground, and a puddle goes)
      const r = this.waterAt(post.x, post.foot - 7), hid = earth && !r;
      if (hid !== (layer === 'under')) continue;
      const w = hid ? by : r;
      drawLashed(ctx, hid ? behind! : post, v, w ? { y: w.y, deep: w.kind === 'gray' ? FOOT.gray : Math.max(1, (hid ? behind! : post).foot - w.y), gray: w.kind === 'gray', moves: w.y !== this.laidAt[this.rows.indexOf(w)] } : undefined);
    }
  }
  /** the water over a foot at (x, y) as it stands now: the highest, where two lie over each other */
  private waterAt(x: number, y: number): OpenWaterRow | undefined {
    let at: OpenWaterRow | undefined;
    for (const q of this.rows) if (x > q.x0 && x < q.x1 && q.y < y && !(at && at.y <= q.y)) at = q;
    return at;
  }
  /** every water whose body is one solid picture from bank to bank: clear, or gray with no light in it. (2 px under its top: that row is only half its own) */
  covers(host: PieceHost, out: WaterCover[]) {
    const v = this.view(host);
    this.rows.forEach((r, i) => {
      if (r.x1 < v.x0 || r.x0 > v.x1 || r.y > v.y1 || r.bed + 60 < v.y0) return; // (one whose bed is over the view is not drawn: drawRows)
      // (a gray that lights open is solid too, gray, lit water and murk together, from end to end of it; in under its banks the plain gray goes on, but never where clear water meets it)
      if (this.swims[i]) out.push({ x0: r.x0 - (this.joins(r, r.x0) ? 0 : bodyPast(r)), x1: r.x1 + (this.joins(r, r.x1) ? 0 : bodyPast(r)), top: r.y + 2, foot: r.bed + UNDER_BED });
      else out.push({ x0: r.x0 - bodyPast(r, 'l'), x1: r.x1 + bodyPast(r, 'r'), top: r.y + 2, foot: r.kind === 'gray' ? Infinity : r.y + Math.min(r.bed + bodyUnder(r) - r.y, WATER_FRAMES.clearBody.h) });
    });
  }
  draw(ctx: CanvasRenderingContext2D, layer: PieceLayer, host: PieceHost) {
    this.drawRows(ctx, layer, host);
    // THE ORDER: the pictures a water is dressed in, then the posts, and only then the floors (every one is drawn after this layer), and him. No floor is ever behind a picture
    // (each picture by its own place: it may stand past its water's ends, on the land beside it)
    if (layer === 'back') for (let i = 0; i < this.dress.length; i++) { const d = this.dress[i], r = this.rows[i]; if (d?.length) drawStiltDecor(ctx, d, this.v, r.kind === 'gray' ? r.y : undefined); }
    if (this.stilts.length && (layer === 'under' || layer === 'back')) this.drawStilts(ctx, layer, this.v);
  }
  private drawRows(ctx: CanvasRenderingContext2D, layer: PieceLayer, host: PieceHost) {
    const v = this.view(host), t = host.t;
    snapWater(ctx);
    this.fit();
    for (let i = 0; i < this.rows.length; i++) {
      const r = this.rows[i];
      if (r.x1 + 80 < v.x0 || r.x0 - 80 > v.x1 || r.y - 40 > v.y1 || r.bed + 80 < v.y0) {
        continue;
      }
      if (r.look && (layer === 'under' ? drawChannelBack(ctx, r, v, t, underBank()) : layer === 'front' && drawChannelFront(ctx, r, v, t, this.stoodIn[i]))) continue; // [ENG-W6MUD] a painted channel
      const front = this.front(i), left = r.mud?.from === 'left';
      if (layer === 'under') {
        if (r.kind === 'clear') { drawClearBody(ctx, r, v); if (!this.late.has(i)) { if (!r.trough) drawClearEnds(ctx, r, this.beds[i], t, v, { l: !this.meets(r, r.x0), r: !this.meets(r, r.x1) }); drawClearBehind(ctx, r, this.stands[i], t, v); if (!r.trough) drawClearSteps(ctx, r, this.beds[i], v); } if (front !== undefined && !this.late.has(i)) drawMudBehind(ctx, r, front, left ? 1 : -1, t, v, this.beds[i], this.stands[i]); }
        if (r.kind === 'gray') {
          if (!this.swims[i]) drawGrayBody(ctx, r, v, r.x0, r.x1);
          else {
            // (behind the banks' faces at each end: the gray, and what of a light's water reaches in there; the rest over its bed, next layer)
            // (never where clear water meets it: that end is the clear water's own)
            const on = this.lamps(i, v);
            // (and behind the ground's first blades, down to where its soil is whole: nothing of the backdrop is under this water either, covers)
            drawUnderDeep(ctx, r, v, r.x0 - (this.joins(r, r.x0) ? 0 : bodyPast(r)), r.x1 + (this.joins(r, r.x1) ? 0 : bodyPast(r)));
            if (!this.joins(r, r.x0)) { drawGrayBody(ctx, r, v, r.x0, r.x0 + 1); drawBedEnds(ctx, r, on, r.x0, -1, v); drawCones(ctx, r, on, v, r.x0 - underBank(), r.x0); drawPatchEnds(ctx, r, on, r.x0, -1, LIGHT.soft, t, v); }
            if (!this.joins(r, r.x1)) { drawGrayBody(ctx, r, v, r.x1 - 1, r.x1); drawBedEnds(ctx, r, on, r.x1, 1, v); drawCones(ctx, r, on, v, r.x1, r.x1 + underBank()); drawPatchEnds(ctx, r, on, r.x1, 1, LIGHT.soft, t, v); }
          }
        }
      } else if (layer === 'back') {
        // (over the ground's earth and under the petals in it)
        if (this.swims[i]) this.drawPatches(ctx, i, v, t);
      } else if (layer === 'world') {
        if (r.kind === 'clear') drawClearBed(ctx, r, this.bedsSeen(i), t, v);
        const shy = Number.isNaN(this.shakeX) ? -1 : this.roots[i].findIndex((q) => this.shakeX >= q.x && this.shakeX <= q.x + q.w);
        if (shy < 0) { if (this.roots[i].length) drawStiltLedges(ctx, this.roots[i], v); }
        else this.roots[i].forEach((q, k) => {
          // (a root with something under it: a quick shiver, side to side and a hair up)
          const d = k === shy ? this.shakeK : 0;
          if (d) { ctx.save(); ctx.translate(Math.sin(t * 61) * 2.6 * d, -Math.abs(Math.sin(t * 47)) * 1.6 * d); }
          drawStiltLedges(ctx, [q], v);
          if (d) ctx.restore();
        });
        for (const f of this.fish) {
          if (f.row !== i || f.x < v.x0 - 30 || f.x > v.x1 + 30) continue;
          // (none in the earth of a floor the water has not come over yet: ENG-W6TIDE)
          if (r.kind === 'clear' && !this.beds[i].some((b) => f.x >= b.w0 && f.x <= b.w1 && b.y > f.y - 12)) continue;
          stamp(ctx, 'fish', f.kind * 2 + (Math.floor(t * (f.join ? 11 : 5) + f.ph) & 1), f.x, f.y, 1, f.dir, f.rot);
        }
      } else if (r.kind === 'gray') {
        // (gray hides whoever goes in: the same picture again over him, between the banks' faces)
        const p = host.player;
        if (this.swims[i]) this.drawPatchFronts(ctx, i, v, t, p);
        else if (p.y > r.y + 2 && p.x > r.x0 && p.x < r.x1) drawGray(ctx, r, v, Math.max(r.x0 + 26, p.x - 90), Math.min(r.x1 - 26, p.x + 90));
      } else {
        drawClearFront(ctx, r, this.beds[i], t, v, this.stands[i]);
        const past = front === undefined ? undefined : sandPast(r, front, left);
        drawSand(ctx, r, this.bedsSeen(i), t, v, undefined, past);
        if (front !== undefined) { drawMud(ctx, r, front, left ? 1 : -1, t, v, this.beds[i], this.stands[i]); drawMudLaps(ctx, r, past!, v, this.beds[i]); }
        drawBankToes(ctx, this.beds[i], v);
      }
    }
    if (layer === 'world') this.drawCrowns(ctx, t, v);
    if (layer !== 'front') return;
    this.shallows.draw(ctx, t, v, this.frontOf); // [ENG-W6MUD]
    const g = ctx.globalAlpha;
    for (const r of this.rings) {
      const u = (t - r.at) / 1.1;
      if (u < 0 || u >= 1 || r.x < v.x0 - 80 || r.x > v.x1 + 80) continue;
      ctx.globalAlpha = g * 0.85 * (1 - u);
      stamp(ctx, 'ring', 0, r.x, r.y + 1, r.s * (0.35 + 0.95 * u));
    }
    for (const d of this.drops) {
      const u = t - d.at;
      if (u < 0 || u > 1.6) continue;
      const x = d.x + d.vx * u, y = d.y + d.vy * u + (d.up ? 0 : 480 * u * u);
      if (d.up ? y < d.end : d.vy + 960 * u > 0 && y > d.end) continue;
      ctx.globalAlpha = g * (d.up ? 0.9 : 1);
      stamp(ctx, d.up ? 'bubble' : 'drop', 0, x + (d.up ? Math.sin(u * 9 + d.x) * 4 : 0), y, d.s);
    }
    ctx.globalAlpha = g;
  }

  /** another water, of any kind, meets row r at its end x */
  private meets(r: OpenWaterRow, x: number): boolean { return this.rows.some((q) => q !== r && (Math.abs(q.x0 - x) < 1 || Math.abs(q.x1 - x) < 1)); }
  /** clear water meets row r at its end x */
  private joins(r: OpenWaterRow, x: number): boolean { return this.rows.some((q) => q !== r && q.kind === 'clear' && (Math.abs(q.x0 - x) < 1 || Math.abs(q.x1 - x) < 1)); }
  /** row i's lights in view as they are drawn, left to right: as wide at the top as he is safe under, no wider */
  private lamps(i: number, v: { x0: number; x1: number }): readonly LampOn[] {
    const r = this.rows[i], out = this.on;
    let n = 0;
    for (const q of this.lit[i]) {
      const w = q.r + LIGHT.kind;
      if (q.r < 6 || q.x + w < v.x0 - 80 || q.x - w > v.x1 + 80) continue;
      const l = (out[n++] ??= { x: 0, r: 0 });
      l.x = q.x; l.r = w;
    }
    out.length = n;
    return out.sort((p, q) => p.x - q.x);
  }
  private readonly on: LampOn[] = [];
  /** row i's lit stretches at the water's top, left to right, none overlapping */
  private patches(i: number): readonly Patch[] {
    const r = this.rows[i], out = this.spans;
    let n = 0;
    const add = (a: number, b: number) => { const s = (out[n] ??= { a: 0, b: 0 }); s.a = Math.max(r.x0, a); s.b = Math.min(r.x1, b); if (s.b >= s.a) n++; };
    if (this.joins(r, r.x0)) add(r.x0, r.x0 + LIGHT.soft);
    if (this.joins(r, r.x1)) add(r.x1 - LIGHT.soft, r.x1);
    for (const q of this.lit[i]) if (q.r >= 6) add(q.x - q.r - LIGHT.kind, q.x + q.r + LIGHT.kind);
    out.length = n;
    out.sort((p, q) => p.a - q.a);
    for (let k = out.length - 1; k > 0; k--) if (out[k].a <= out[k - 1].b) { out[k - 1].b = Math.max(out[k - 1].b, out[k].b); out.splice(k, 1); }
    return out;
  }
  private readonly spans: Patch[] = [];
  /** over the ground, behind him: the bed under its murk, the gray, the lights' water in it, and what each light comes from */
  private drawPatches(ctx: CanvasRenderingContext2D, i: number, v: { x0: number; x1: number; y0: number; y1: number }, t: number) {
    const r = this.rows[i], on = this.lamps(i, v);
    // (soft pictures near their own size: plain smoothing looks the same, at two thirds of the time)
    const q = ctx.imageSmoothingQuality;
    ctx.imageSmoothingQuality = 'low';
    drawDeep(ctx, r, this.beds[i], on, t, v, { l: !this.joins(r, r.x0), r: !this.joins(r, r.x1) }, this.murkFaces[i]);
    drawCones(ctx, r, on, v, r.x0, r.x1);
    ctx.imageSmoothingQuality = q;
    r.lights?.forEach((l, k) => {
      const q = this.lit[i][k], from = l.from ?? (l.to !== undefined ? 'firefly' : 'leaf');
      const wide = Math.max(l.r * 1.4, from === 'leaf' ? CROWN_HALF : 0);
      if (q.x + wide < v.x0 || q.x - wide > v.x1) return;
      drawLight(ctx, from, q.x, r.y, q.r, q.k, l.up ?? (from === 'firefly' ? LIGHT.flyUp : LIGHT.leafUp), t, v.y0);
      // (small fish keep to the light, nearer its middle the deeper they are)
      if (q.r > 60) for (let n = 0; n < 3; n++) {
        const w = t * (0.5 + n * 0.13) + n * 2.1 + k, fx = q.x + Math.sin(w) * (q.r * (0.72 - 0.14 * n)), fy = r.y + Math.min(r.bed - r.y - 60, 70 + n * 44) + Math.sin(w * 1.7) * 10;
        if (fx > r.x0 + 20 && fx < r.x1 - 20) stamp(ctx, 'fish', n * 2 + (Math.floor(t * 6 + n) & 1), fx, fy, 1, Math.cos(w) > 0 ? 1 : -1);
      }
    });
  }
  /** over him: the lit water's scalloped top; out in the dark he shows through the gray, faintly, the rings round him */
  private drawPatchFronts(ctx: CanvasRenderingContext2D, i: number, v: { x0: number; x1: number; y0: number; y1: number }, t: number, p: PlayerState) {
    const r = this.rows[i], here = p.x >= r.x0 && p.x < r.x1, g = ctx.globalAlpha;
    let dark0 = r.x0, dark1 = r.x1;
    for (const s of this.patches(i)) {
      if (s.b < p.x) dark0 = Math.max(dark0, s.b); else if (s.a > p.x) dark1 = Math.min(dark1, s.a); else dark0 = dark1 = p.x;
      // (thinning out inside its width, never past it: he is safe as far as the scallops go)
      const softL = s.a > r.x0 + 1, softR = s.b < r.x1 - 1, w = Math.min(LIGHT.soft, (s.b - s.a) / ((softL ? 1 : 0) + (softR ? 1 : 0) || 1));
      drawPatchTop(ctx, r, softL ? s.a + w : s.a, softR ? s.b - w : s.b, softL, softR, w, t, v);
    }
    if (!here || p.y <= r.y + 2) return;
    if (dark1 > dark0) { ctx.globalAlpha = g * (p.swim ? 0.5 : 1); drawGray(ctx, r, v, Math.max(dark0, p.x - 110), Math.min(dark1, p.x + 110), r.bed - r.y - 100); ctx.globalAlpha = g; }
    if (this.darkT > 0) drawWarning(ctx, p.x, r.y, Math.min(1, this.darkT / this.grace), this.darkT, 62);
  }

  /** him in the water, in a leap out of it, or shaking himself dry */
  drawHero(ctx: CanvasRenderingContext2D, host: PieceHost): boolean {
    const p = host.player;
    if (!Number.isNaN(this.shakeT)) {
      const k = Math.sin(Math.min(1, this.shakeT / SHAKE.lasts) * Math.PI);
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.transform(1 + 0.05 * k * Math.sin(this.shakeT * 74), 0, 0.2 * k * Math.sin(this.shakeT * 46), 1 - 0.05 * k, 0, 0);
      ctx.translate(-p.x, -p.y);
      drawHeroSloth(ctx, p, host.t);
      ctx.restore();
      return true;
    }
    return drawOpenSwim(ctx, p, host.t, this.tilt);
  }

  /** for the tests and the bots: how many fish follow him now, how many are in the air */
  schooling(): { join: number; air: number } {
    return { join: this.fish.filter((f) => f.join > 0).length, air: this.fish.filter((f) => f.out).length };
  }
}

/** half the width of a light's water that Dot's card keeps off (px): its middle, so a card still finds room beside it on an upright phone */
const LIGHT_CLEAR = 110;
/** how near a coming front is to be kept clear for him (px) */
const FRONT_SEEN = 900;
/** gray he stands in: two bubbles every so often (s), and how hard it holds his step (a share of his speed a second) */
const ANKLES = { bubble: 0.09, held: 5 } as const;
/** how far in under a bank's face that leans back the bed's sand runs (px), thinning out to nothing */
const UNDER_FACE = 84;
/** a shelf's sand against the bank it grows from runs in this far (px): a tongue, no more (ENG-W6HERD). A shelf's own side over a deeper bed always leans back as
 *  it is painted: that bed runs in under it as under any face, where it had stopped at a straight cut */
const UNDER_SLAB = 48;
/** a thing standing on a bed narrower than this (px) has the sand run on past its foot: two ends thinning out under it left a dark notch at each side */
const POST = UNDER_FACE * 2 + 40;
/** two floors this near in height (px) have one sand between them under such a thing */
const SLIGHT = 14;
/** a wall this low (px) has no lean to run in under */
const LOW_WALL = 120;
/** the top of the bank whose `side` stands at x, or nothing's: far up */
const bankTop = (banks: readonly Platform[], x: number, side: 'left' | 'right'): number => banks.find((q) => Math.abs((side === 'left' ? q.x : q.x + q.width) - x) < 6)?.y ?? -Infinity;
/** the beds' ends against the painted ground: worn off at a shelf's open edge, run on in under a face that leans back, flush to a straight one */
export function fitBeds(r: OpenWaterRow, all: Bed[], platforms: readonly Platform[]): void {
  const beds = all.filter((b) => b.top === undefined);
  // (one step of the reading, 5 px, where a floor's end and a hanging thing's are not at one x: no bed)
  for (const b of all) if (b.top !== undefined && b.w1 - b.w0 < 8) b.bare = true;
  /** whose sand drifts in against a low step */
  const drifts = new Set<Bed>();
  /** a bed whose sand comes on from the one before it, under a narrow thing's foot */
  const on = new Set<Bed>();
  const banks = groundBanks(platforms);
  // (the bank whose side stands at x over this bed: does its face lean back?)
  const leans = (x: number, side: 'left' | 'right', y: number) => {
    const p = banks.find((q) => Math.abs((side === 'left' ? q.x : q.x + q.width) - x) < 6 && q.y < y);
    return !!p && !!bankOpen(p, banks)?.open[side];
  };
  // (a low wall that hangs, its face leaning back over open air: nothing meets the sand there, it ends worn off)
  const hangs = (x: number, side: 'left' | 'right', y: number) => {
    const p = banks.find((q) => Math.abs((side === 'left' ? q.x : q.x + q.width) - x) < 6 && q.y < y), o = p && bankOpen(p, banks)?.open;
    return !!o?.underside && !!o[side];
  };
  // (the floor goes on lower there, under something that hangs over it: this one ends in the open)
  const drops = (x: number, at: 'w0' | 'w1', y: number) => all.some((k) => k.top !== undefined && !k.bare && Math.abs(k[at] - x) < 7 && k.y > y + 4) && !platforms.some((p) => p.type === 'solid' && !p.mud && p.height > 80 && x + (at === 'w0' ? 3 : -3) > p.x && x + (at === 'w0' ? 3 : -3) < p.x + p.width && p.y < y - 6 && p.y + p.height > y - 20);
  // (the sand of the floors at both sides of a narrow thing goes on past its foot: never a stair's steps, whose sand is a cushion worn off at its open side)
  const past = (i: number) => {
    const m = beds[i], l = beds[i - 1], q = beds[i + 1];
    return !!m && !!l && !!q && m.y < q.y && l.y === q.y && m.w1 - m.w0 < POST && !((beds[i - 2]?.y ?? 0) > l.y) && !((beds[i + 2]?.y ?? 0) > q.y);
  };
  beds.forEach((b, i) => {
    const l = beds[i - 1], q = beds[i + 1];
    // (the wall over it at that end: another bed's side, or the bank's. A low one, a shelf's bank, stands straight: the sand meets it flush)
    const upL = b.y - (l ? l.y : bankTop(banks, b.w0, 'right')), upR = b.y - (q ? q.y : bankTop(banks, b.w1, 'left'));
    if ((l && l.y > b.y) || drops(b.w0, 'w1', b.y) || (upL > 0 && upL <= LOW_WALL && hangs(b.w0, 'right', b.y))) b.endL = 'open';
    else if (upL > LOW_WALL && (l || leans(b.w0, 'right', b.y))) { b.endL = 'under'; b.x0 = b.w0 - (q && q.y > b.y ? UNDER_SLAB : UNDER_FACE); }
    // (a step of its own ground: the sand has drifted in against it and thins out, it never ends on a cut. Not on a
    // shelf with an open edge: that is a thin slab of its own; ENG-W6TIDE)
    else if (l && upL > 0 && upL <= LOW_WALL && !(q && q.y > b.y)) { b.endL = 'under'; b.x0 = b.w0 - UNDER_FACE; drifts.add(b); }
    // (a step of a stair, the wall behind it and a drop before it: a cushion of sand, worn off at both ends. Cut square against the wall it hung there like a brick)
    else if (upL > 0 && upL <= LOW_WALL && q && q.y > b.y) b.endL = 'open';
    // (its foot stands over the water's and the sand's end there)
    if (!l && upL > 0 && upL <= LOW_WALL) b.lowL = b.y - upL;
    if (!q && upR > 0 && upR <= LOW_WALL) b.lowR = b.y - upR;
    // (the same floor goes on under what hangs there, with sand of its own: the two meet flush, or their feet lay twice over one another)
    if (all.some((k) => k.top !== undefined && !k.bare && k.w1 === b.w0 && k.y === b.y)) { b.endL = undefined; b.x0 = b.w0; }
    const onR = all.some((k) => k.top !== undefined && !k.bare && k.w0 === b.w1 && k.y === b.y);
    // (between two feet of the same bed, a post narrower than two such ends: one bed runs on through under it)
    if (past(i - 1)) { b.endL = undefined; b.x0 = b.w0; on.add(b); }
    if (onR) b.x1 = b.w1;
    else if ((q && q.y > b.y) || drops(b.w1, 'w0', b.y) || (upR > 0 && upR <= LOW_WALL && hangs(b.w1, 'left', b.y))) b.endR = 'open';
    else if (q && past(i + 1)) b.x1 = q.w1;
    else if ((q && upR > 0 && upR <= LOW_WALL && b.endL !== 'open') || (upR > LOW_WALL && (q || leans(b.w1, 'left', b.y)))) { b.endR = 'under'; b.x1 = b.w1 + (b.endL === 'open' ? UNDER_SLAB : UNDER_FACE); if (upR <= LOW_WALL) drifts.add(b); }
    else if (upR > 0 && upR <= LOW_WALL && b.endL === 'open') b.endR = 'open';
  });
  // (a floor under what hangs over it that stands higher than the one beside it, a hill under a ship's hull: that end is worn off, as in the open. It was a
  // brick, ruled at both sides: the loop over it sees only the floors with nothing over them; 6-4, DIRECT-64)
  const seen = all.filter((b) => !b.bare);
  for (const b of seen) if (b.top !== undefined) {
    const low = (x: number, at: 'w0' | 'w1') => { const by = seen.filter((k) => k !== b && Math.abs(k[at] - x) < 7); return by.length > 0 && by.every((k) => k.y > b.y + 4); };
    if (!b.endL && low(b.w0, 'w1')) b.endL = 'open';
    if (!b.endR && low(b.w1, 'w0')) b.endR = 'open';
  }
  // (the foot of a wall under what hangs on it, broken earth, protoArt.ts nooks: the sand thins out just inside it, or on a thin shelf meets it flush)
  const nooked = (x: number, side: 'left' | 'right', y: number) => {
    const p = banks.find((q) => Math.abs((side === 'left' ? q.x : q.x + q.width) - x) < 6 && q.y < y), o = p && bankOpen(p, banks)?.open;
    return !!(side === 'left' ? o?.nookL : o?.nookR);
  };
  const NOOK = 26;
  const tall = (x: number, side: 'left' | 'right', y: number) => y - bankTop(banks, x, side) > LOW_WALL && Number.isFinite(bankTop(banks, x, side));
  // (ground beside it, a low step higher, wide enough for the sand to thin out on)
  const steps = (x: number, side: 'left' | 'right', y: number) => {
    const at = (d: number) => platforms.some((p) => p.type === 'solid' && !p.broken && !p.mud && p.height > 80 && x + d > p.x && x + d < p.x + p.width && y - p.y > 0 && y - p.y <= LOW_WALL * 2 && p.y + p.height > y + 40), d = side === 'right' ? -1 : 1;
    return platforms.some((p) => p.type === 'solid' && !p.mud && p.height > 80 && Math.abs((side === 'left' ? p.x : p.x + p.width) - x) < 8 && y - p.y > 0 && y - p.y <= LOW_WALL && p.y + p.height > y + 40) && at(d * 30) && at(d * (UNDER_FACE - 4));
  };
  // (one floor, some of it open and some under what hangs there: one run of sand from end to end, drawn once, with the ends of its two outer beds)
  const run = all.filter((b) => !b.bare).sort((a, b) => a.w0 - b.w0 || a.y - b.y), used = new Set<Bed>();
  for (const b of run) {
    if (used.has(b)) continue;
    let last = b;
    for (let next: Bed | undefined = b; next; ) { next = run.find((q) => !used.has(q) && q !== last && q.y === b.y && Math.abs(q.w0 - last.w1) < 1); if (next) { used.add(next); next.bare = true; last = next; } }
    if (last !== b) {
      b.x1 = last.x1; b.endR = last.endR;
      // (a run that is a slab at its other end meets a step flush, as one bed alone does)
      if (b.endR === 'open' && drifts.has(b)) { b.endL = 'open'; b.x0 = b.w0; }
      if (b.endL === 'open' && drifts.has(last)) { b.endR = 'open'; b.x1 = last.w1; }
    }
    if (!b.endL && b.endR !== 'open' && b.x0 === b.w0 && nooked(b.w0, 'right', b.y)) { b.endL = 'under'; b.x0 = b.w0 - NOOK; }
    if (!b.endR && b.endL !== 'open' && b.x1 === last.w1 && nooked(last.w1, 'left', b.y)) { b.endR = 'under'; b.x1 = last.w1 + NOOK; }
    // (any other tall wall, one with something hanging over the floor or one a shelf grows from: a tongue in under it, as at a face that leans. Flush, the
    //  sand stood there ruled beside earth that is not; 6-4, x 360)
    if (!b.endL && !on.has(b) && b.x0 === b.w0 && tall(b.w0, 'right', b.y)) { b.endL = 'under'; b.x0 = b.w0 - UNDER_SLAB; }
    if (!b.endR && b.x1 === last.w1 && tall(last.w1, 'left', b.y)) { b.endR = 'under'; b.x1 = last.w1 + UNDER_SLAB; }
    // (under a hanging thing and up to a low step of its own ground: its neighbour in the open is another bed's, so it had no end at all and began on a cut. It drifts in like any other)
    if (!b.endL && !on.has(b) && b.x0 === b.w0 && steps(b.w0, 'right', b.y)) { if (b.endR === 'open') b.endL = 'open'; else { b.endL = 'under'; b.x0 = b.w0 - UNDER_FACE; } }
    if (!b.endR && b.x1 === last.w1 && steps(last.w1, 'left', b.y)) { if (b.endL === 'open') b.endR = 'open'; else { b.endR = 'under'; b.x1 = last.w1 + UNDER_FACE; } }
  }
  // (and under a narrow hill that stands there itself: the sand goes on past its foot)
  const laid = all.filter((b) => !b.bare);
  for (const a of laid) if (a.endR === 'under') {
    const end = a.x1 - UNDER_FACE, b = laid.find((k) => Math.abs(k.y - a.y) <= SLIGHT && k.endL === 'under' && k.x0 === k.w0 - UNDER_FACE && k.w0 > end && k.w0 - end < POST);
    if (!b) continue;
    // (a foot's width higher on one side: each whole to the middle and thinning out over the other)
    if (b.y !== a.y) { const m = (end + b.w0) / 2, w = WATER_FRAMES.sandUnder.w; a.x1 = m + w; b.x0 = m - w; continue; }
    a.x1 = b.x0 = b.w0;
    a.endR = b.endL = undefined;
  }
  faces(laid, all, banks, platforms, r.kind === 'gray');
}

/** where the paint of the banks that stand over a bed at y `bed` begins, the way in (`dir`) past x `from`: `rows` rows from `top` down (openWaterArt.ts Face); nothing: no bank's near */
function faceAt(from: number, dir: 1 | -1, bed: number, top: number, rows: number, banks: readonly Platform[], cs: () => ReturnType<typeof groundCeilings>): Face | undefined {
  const walls = banks.filter((p) => p.y < bed - 4 && p.y + p.height > bed - SAND_UP && (dir === 1 ? p.x < from + UNDER_FACE && p.x + p.width > from + 4 : p.x < from - 4 && p.x + p.width > from - UNDER_FACE));
  const soils = walls.map((p) => bankSoil(p, banks, bed + 120, cs())).filter((q) => q !== null);
  if (!soils.length) return undefined;
  const at = Array.from({ length: rows }, (_, k) => {
    const y = top + k * FACE_STEP + 0.25;
    let best = Infinity;
    for (const pts of soils) {
      const xs: number[] = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) if ((pts[i][1] > y) !== (pts[j][1] > y)) xs.push((pts[i][0] + ((y - pts[i][1]) / (pts[j][1] - pts[i][1])) * (pts[j][0] - pts[i][0]) - from) * dir);
      xs.sort((p, q) => p - q);
      // (its stretches of soil at this height, counted the way in: the first that goes on in past the floor's end)
      for (let i = 0; i + 1 < xs.length; i += 2) if (xs[i + 1] > 2) { best = Math.min(best, Math.max(-30, xs[i])); break; }
    }
    return best < UNDER_FACE ? Math.round(best * 2) / 2 : Infinity;
  }), on = Math.ceil((bed - top) / FACE_STEP);
  // (under the bed the outline steps out to the floor's end, where the two earths are one: no face there, the sand's foot goes on in as far as over it)
  for (let k = on; k < rows; k++) if (at[k] < at[k - 1] - 4) at[k] = at[k - 1];
  const seen = at.slice(Math.max(0, on - 7), on + 17), least = Math.min(...seen);
  return Number.isFinite(least) ? { at, from, least, most: Math.max(...seen) } : undefined;
}
/** each end that runs in under a bank: where that bank's paint begins, and the sand's own end no further in than it needs */
function faces(beds: readonly Bed[], all: readonly Bed[], banks: readonly Platform[], platforms: readonly Platform[], gray: boolean): void {
  let cs: ReturnType<typeof groundCeilings> | undefined;
  for (const b of beds) for (const [end, dir] of [['L', -1], ['R', 1]] as const) {
    if (b[`end${end}`] !== 'under') continue;
    // (a run of several floors ends where its last one does; one that goes on past a narrow hill's foot has no face)
    const slab = b[end === 'L' ? 'endR' : 'endL'] === 'open', from = end === 'L' ? (b.w0 - b.x0 <= UNDER_FACE ? b.w0 : NaN) : Math.max(...all.filter((k) => k.y === b.y && k.w1 <= b.x1 && k.w1 > b.x1 - UNDER_FACE - 1).map((k) => k.w1));
    const face = Number.isFinite(from) ? faceAt(from, dir, b.y, b.y - SAND_UP, FACE_ROWS, banks, () => (cs ??= groundCeilings(platforms, banks))) : undefined;
    if (!face) continue;
    if (gray) face.murk = true;
    b[`face${end}`] = face;
    // (its picture begins on whole sand, well before the rock, and reaches it)
    const far = Math.max(dir === 1 ? b.x1 - from : from - b.x0, Math.round(Math.min(face.most, UNDER_FACE - 4) + 4));
    if (dir === 1) b.x1 = from + far; else b.x0 = from - far;
    face.wide = far - Math.round(face.least) + 32;
  }
}

/** how much wider than the ground it covers a root's picture is drawn: its wood is seven tenths of the picture at the height he stands on */
const ROOT_OVER = 1.38;
/** the root shelves' pictures over one solid top: its long one, its perch on a narrow one, two or three side by side on a wide one, so there is wood
 *  under him from end to end; turned about so two never look alike */
export function rootLook(x0: number, x1: number, y: number, k: number, up = 0): StiltLedge[] {
  // (one that stands higher than he climbs out is all narrow ones, whose legs are long enough to go down into the water)
  const high = up > SWIM.climbOut, n = high ? Math.max(1, Math.round((x1 - x0) / 130)) : Math.max(1, Math.round((x1 - x0) / 270)), w = (x1 - x0) / n, set = w >= 150 && !high ? 'root-shelf-ledge-tall' : 'root-shelf-perch-tall';
  if (!SET_FRAMES[set]) throw new Error(`no picture ${set}`);
  return Array.from({ length: n }, (_, i) => ({ id: k * 10 + i, look: 'root-shelf', set, x: x0 + i * w, y, w, n: 1, over: ROOT_OVER, flip: (k + i) % 2 === 1 }));
}

/** what hangs in a water, stack by stack: its top and where the open water begins again under it (ENG-W6TIDE) */
export function standsOf(r: OpenWaterRow, platforms: readonly Platform[]): Stand[] {
  const hung = platforms.filter((p) => p.height > 80 && p.type === 'solid' && !p.mud && !p.broken && p.x < r.x1 && p.x + p.width > r.x0 && p.y + p.height < r.bed - 2).sort((a, b) => a.y - b.y);
  // (two on one another are one, where both are)
  const cuts = [...new Set([r.x0, r.x1, ...hung.flatMap((p) => [p.x, p.x + p.width])])].filter((x) => x >= r.x0 && x <= r.x1).sort((a, b) => a - b), out: Stand[] = [];
  for (let k = 0; k + 1 < cuts.length; k++) {
    const x0 = cuts[k], x1 = cuts[k + 1], here: Stand[] = [];
    for (const p of hung) {
      if (p.x > x0 + 0.5 || p.x + p.width < x1 - 0.5) continue;
      const on = here.find((s) => p.y <= s.foot + 2);
      if (on) on.foot = Math.max(on.foot, p.y + p.height);
      else here.push({ x0, x1, top: p.y, foot: p.y + p.height });
    }
    for (const s of here) {
      const last = out.find((q) => q.x1 === s.x0 && q.top === s.top && q.foot === s.foot);
      if (last) last.x1 = s.x1; else out.push(s);
    }
  }
  // (the land at the water's end it hangs on)
  const land = (x: number, s: Stand) => platforms.some((p) => p.type === 'solid' && !p.bed && !p.mud && p.height >= 90 && p.y < s.foot && p.y + p.height >= r.bed - 2 && x >= p.x - 2 && x <= p.x + p.width + 2);
  for (const s of out) { if (s.x0 <= r.x0 + 2 && land(r.x0, s)) s.l = true; if (s.x1 >= r.x1 - 2 && land(r.x1, s)) s.r = true; }
  // (what stands on the ground to its foot is a bank of the ground, no hung thing)
  return out.filter((s) => !platforms.some((p) => p.height > 80 && !p.mud && p.type === 'solid' && p.y > s.top && p.y <= s.foot + 2 && p.y + p.height >= r.bed - 2 && p.x < s.x1 && p.x + p.width > s.x0));
}

/** the floors under a clear water, as beds: each solid top in it, where nothing solid lies over it under the water */
export function bedsOf(r: OpenWaterRow, platforms: readonly Platform[]): Bed[] {
  const out: Bed[] = [];
  const w = poolOf(r);
  let at: Bed | null = null;
  // (soft mud is no bed: dug, it is gone, and its sand would hang in the hole; softMud.ts. Nor is a tree that stands in the water, however tall: a cap of sand lay on 6-8's
  //  stumps in the risen sea, and the floor's sand under them was cut into slivers; DIRECT-68)
  const floors = platforms.filter((p) => p.height > 80 && !p.mud && p.art !== 'claw');
  for (let x = r.x0; x < r.x1; x += 5) {
    const y = r.y + depthAt(w, Math.min(r.x1 - 5, Math.max(r.x0 + 5, x + 2)), floors);
    if (at && at.y === y) at.x1 = Math.min(r.x1, x + 5);
    else out.push((at = { x0: x, x1: Math.min(r.x1, x + 5), y, w0: 0, w1: 0 }));
  }
  for (const b of out) { b.w0 = b.x0; b.w1 = b.x1; }
  // (a wreck's wood: water over it, no sand and no weed; hull.ts, ENG-W6TIDE)
  const wood = floors.filter((p) => p.hull);
  if (wood.length) for (const b of out) if (wood.some((p) => Math.abs(p.y - b.y) < 1.5 && p.x < (b.x0 + b.x1) / 2 && p.x + p.width > (b.x0 + b.x1) / 2)) { b.bare = true; b.wood = true; }
  // (nor in a channel of planks, on its floor or on a post in it: trough.ts)
  if (r.trough) for (const b of out) { b.bare = true; b.wood = true; }
  // (what hangs in the water has a floor under it too: its own water, and its sand where the hanging thing is wide. It had none: a strip with a hard edge; ENG-W6TIDE)
  const low: Bed[] = [];
  /** down from a top at y through all that stands or hangs on it at x: where the open water begins again (several may lie on one another, a wreck's deck and its bow) */
  const through = (x: number, y: number): number => {
    let at = y + 1;
    for (let more = true; more; ) { more = false; for (const q of floors) if (q.type === 'solid' && !q.broken && x > q.x - 4 && x < q.x + q.width + 4 && q.y <= at + 2 && q.y + q.height > at) { at = q.y + q.height; more = true; } }
    return at;
  };
  for (const b of out) {
    let last: Bed | null = null;
    for (let x = b.x0; x < b.x1; x += 5) {
      const from = through(x + 2, b.y), y = from >= r.bed - 2 ? r.bed : r.y + depthAt({ ...w, surfaceY: from - 0.5 }, x + 2, floors) + (from - 0.5 - r.y), x1 = Math.min(b.x1, x + 5);
      if (from >= r.bed - 2 || y - from < 20) { last = null; continue; }
      if (last && last.y === y) last.x1 = last.w1 = x1;
      else low.push((last = { x0: x, x1, y, w0: x, w1: x1, top: b.y + 8 }));
    }
  }
  // (one floor under several of them is one bed)
  low.sort((a, b) => a.x0 - b.x0);
  for (let k = low.length - 1; k > 0; k--) if (low[k].x0 === low[k - 1].x1 && low[k].y === low[k - 1].y && low[k].top === low[k - 1].top) { low[k - 1].x1 = low[k - 1].w1 = low[k].x1; low.splice(k, 1); }
  // (fitBeds runs the sand of two sides that lie level through under a narrow one by itself)
  for (const b of low) if (b.x1 - b.x0 < UNDER_FACE * 2 && out.some((q) => q.x1 === b.x0 && q.y === b.y) && out.some((q) => q.x0 === b.x1 && q.y === b.y)) b.bare = true;
  return [...out, ...low];
}

export const OPEN_WATER_PIECE: PieceKind = { id: 'openWater', start: (stage, host) => (stage.openWater?.length ? new OpenWaterPiece(stage, host.easy) : null) };
export { OPEN_FEEL };
