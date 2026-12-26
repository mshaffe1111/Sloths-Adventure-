/**
 * pieces/darePiece — runs 5-5's pieces (ENG-W5F; rules w5Dare.ts, look w5DareLook.ts, laid by direct/lay.ts Beat.posts, Beat.steam and
 * Beat.basketRows): the golden orchid posts, the teapots' warm steam and the hanging baskets of a stage (GeneratedStage.dare).
 *   POSTS    each stands on one of the stage's checkpoints, which saves him as any flag does. Taking its orchid shuts that checkpoint
 *            (PieceHost.savePlace): he comes back to the one before; on Easy only once the bud has saved him once more. A wilted post's
 *            checkpoint is shut from the start and opens as he plants. An orchid picked is never lost to a lost life.
 *   STEAM    lifts an open leaf (StagePiece.lifts, the engine's own glideLift) while its own clock says it pours. `restartRoom` puts the pots
 *            inside a box back to their start (ROOM-RESTART: 5-9's rooms); a post is never restarted by a room.
 *   BASKETS  hard platforms the maker laid; here they are only drawn, dipping a little under him.
 * No stage id, world number, seed or x of its own: all of it from the stage's data.
 */
import { sound } from '../audio.ts';
import { heroFeet, heroMid } from '../heroPoint.ts';
import type { GeneratedStage } from '../stageGenerator.ts';
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import { DARE_MOMENTS, DARE_TEACH, lidHop, newPost, newSteam, orchidCount, POST, postOffers, POST_PHASES, REST_SAY, steamAt, steamLifts, stepPost, stepSteam, type DareLaid, type PostState, type SteamState } from '../w5Dare.ts';
import { BLOOM_UP, POT_FIT, drawBasket, drawBloomFlight, drawBunch, drawPost, drawSteamPot, warmDareArt, warmSteam } from '../w5DareLook.ts';
import { inSight } from '../w5Sight.ts';

/** a piece comes into view for its line this far ahead (px); heard this far off; an orchid's flight (s); he has walked on (px past); he has
 *  ridden a pot's steam (px up) */
const SEE = 560, HEAR = 760, FLY = 0.8, PAST = 170, RIDDEN = 120;
/** how long each line stays up (s) */
const SAY_S = 4;
/** he stands by pot n (`pot:1` on, in their order): on its own floor, this near its middle (px). A moment a line may wait for; it goes as he goes */
export const POT_BY = 330;
/** keepCard's times (s) */
const CARD = { each: 0.5, after: 15, past: 420, again: 45 } as const;
/** his satchel's mouth, from his middle (px behind him, the way he faces) and his feet (px up), standing and crouched, measured on his
 *  painted frames: where a picked orchid goes, and where the ones he carries peep out */
const SATCHEL = { back: 13, up: 33, duckBack: 18, duckUp: 27 } as const;
/** the dare shown (s): how long he stands by a post first, how often, and how long the pale orchid takes */
const SHOWN = { after: 0.5, every: 2, takes: 1.2 } as const;
const satchelAt = (p: { x: number; y: number; facing: number; ducking?: boolean }) => ({ x: heroMid(p) - p.facing * (p.ducking ? SATCHEL.duckBack : SATCHEL.back), y: heroFeet(p) - (p.ducking ? SATCHEL.duckUp : SATCHEL.up) });

type Checkpoint = NonNullable<GeneratedStage['checkpoints']>[number];

export class DarePiece implements StagePiece {
  readonly kind = 'dare';
  readonly layers: readonly PieceLayer[] = ['world', 'front'];
  readonly posts: PostState[];
  steams: SteamState[];
  /** each post's checkpoint (the engine's own object: `reached`, `closed`) */
  private readonly cps: Array<Checkpoint | undefined>;
  private flights: Array<{ post: number; t: number; home: boolean }> = [];
  private readonly dips: number[];
  private readonly heard: number[];
  /** where his ride on each pot began (NaN: he is not riding it), and whether he has ridden one on this stage */
  private readonly rideFrom: number[];
  private ridden = false;
  private resumed = false;
  /** put back at a post that is his rest: how long he has yet to stand before its moment comes (s; 0 none) */
  private rested = 0;
  private mid = -1e9;

  constructor(readonly laid: DareLaid, checkpoints: readonly Checkpoint[]) {
    this.posts = laid.posts.map(newPost);
    this.steams = laid.steams.map(newSteam);
    this.cps = laid.posts.map((p) => checkpoints.find((c) => c.x === p.x && c.y === p.y));
    this.dips = laid.baskets.map(() => 0);
    this.heard = laid.steams.map(() => -1);
    this.rideFrom = laid.steams.map(() => NaN);
    warmDareArt();
    if (laid.steams.length) warmSteam();
  }

  get count(): { picked: number; carries: number; of: number } {
    return orchidCount(this.laid.posts, this.posts);
  }
  /** post `i` has saved him and is still his rest */
  saves(i: number): boolean {
    return !!this.cps[i]?.reached && !this.cps[i]?.closed;
  }

  /**
   * THE POST'S CARD GOES WITH ITS ORCHID: it is about the golden one in front of him, and it came back 8 s after he had picked it, beside the bare
   * stump, and again 1,500 px on (READ-1, 12-23: a story line had pushed it aside to wait, and one word that it was done came too soon). So for
   * `CARD.after` s once none is near him any more (picked, or `CARD.past` px behind; a hop never counts as gone), every `CARD.each`, the word goes
   * again: up or waiting, it is done. Whoever has picked none hears it once more at a later one, `CARD.again` s on
   */
  private cardOut = Infinity;
  private told = false;
  private by: boolean[] = [];
  /** since the card was first said (s) */
  private since = 0;
  private keepCard(dt: number, h: PieceHost, inView: boolean): void {
    if (inView) { this.cardOut = 0; return; }
    if (this.cardOut >= CARD.after) return;
    if (Math.floor(this.cardOut / CARD.each) !== Math.floor((this.cardOut - dt) / CARD.each)) h.passTip?.(DARE_TEACH.post);
    this.cardOut += dt;
  }

  step(dt: number, h: PieceHost): void {
    const p = h.player, mid = (this.mid = heroMid(p)), feet = heroFeet(p);
    this.keepCard(dt, h, this.laid.posts.some((q, i) => !q.wilted && this.posts[i].phase === 'whole' && q.x - mid < SEE && mid - q.x < CARD.past));
    this.since += dt;
    for (const f of this.flights) f.t += dt;
    if (this.flights.some((f) => f.t >= FLY)) this.flights = this.flights.filter((f) => f.t < FLY);

    if (this.rested > 0 && p.grounded && (this.rested -= dt) <= 0) h.moment?.(DARE_MOMENTS.rested);
    this.laid.posts.forEach((post, i) => {
      const saved = this.saves(i), { carries } = this.count;
      const free = p.grounded && !p.climbing && !p.hanging && !p.isVineSwinging && !p.sleepy?.seat;
      const r = stepPost(post, this.posts[i], { dx: mid - post.x, dy: feet - post.y, free, duck: !!p.ducking, vx: p.vx, saved, carries, easy: h.easy }, dt);
      this.posts[i] = r.s;
      // (picking or planting, he shuffles to the side he stands on (dead centre: the left), facing it: his hand goes to the flower, and the post
      //  is seen beside him, not behind him)
      if (r.s.hold > 0 && p.ducking && free) {
        const side = mid - post.x > 6 ? 1 : -1, to = post.x + side * POST.beside;
        p.x += (to - p.x) * Math.min(1, dt * 9);
        p.facing = -side as 1 | -1;
      }
      if (inSight(p, post.x, post.y, SEE)) {
        if (!post.wilted && r.s.phase === 'whole') {
          // (asked every frame: while he is still gliding in, the engine says nothing yet; each key once a stage)
          if (!this.told) { this.told = true; this.since = 0; }
          h.tip?.(!this.count.picked && this.since > CARD.again ? 'tip:w5.post:again' : 'tip:w5.post', DARE_TEACH.post, SAY_S);
        }
        if (post.wilted && r.s.phase === 'bare' && carries > 0) h.tip?.('tip:w5.plant', DARE_TEACH.plant, SAY_S);
      }
      if (!post.wilted && saved && r.s.phase === 'whole' && Math.abs(mid - post.x) > PAST && !this.posts.some((q, k) => k !== i && q.phase !== 'whole' && !this.laid.posts[k].wilted)) h.moment?.(DARE_MOMENTS.kept);
      if (r.did === 'took') {
        this.flights.push({ post: i, t: 0, home: true });
        // (Easy: the bud keeps the rest once more; the app's kept flag still learns that the orchid is his)
        h.savePlace?.(post.x, post.y, r.s.phase === 'bud' ? 'same' : 'shut');
        h.moment?.(this.count.picked > 1 ? DARE_MOMENTS.taken2 : DARE_MOMENTS.taken);
        sound.playRelicFound();
        h.passTip?.(DARE_TEACH.post);
      }
      if (r.did === 'planted') {
        this.flights.push({ post: i, t: 0, home: false });
        h.savePlace?.(post.x, post.y, 'open');
        h.moment?.(DARE_MOMENTS.planted);
        sound.playShrineUnlocked();
        h.passTip?.(DARE_TEACH.plant);
      }
      if (r.did) h.moment?.(DARE_MOMENTS.carried, this.count.carries > 0);
    });

    this.laid.steams.forEach((s, i) => {
      const by = p.grounded && Math.abs(s.x - mid) < POT_BY && Math.abs(feet - s.floor) < 40;
      if (by !== this.by[i]) { this.by[i] = by; h.moment?.(`pot:${i + 1}`, by); }
      const was = steamAt(s, this.steams[i].t);
      const riding = !p.grounded && steamLifts(s, this.steams[i].t, mid, feet - 32) && p.vy < 0;
      this.steams[i] = stepSteam(this.steams[i], riding, dt);
      // (he has ridden: up RIDDEN px on the leaf. The steam's card has said it: it leaves, and never lies over a pot again)
      if (!riding) this.rideFrom[i] = NaN;
      else if (Number.isNaN(this.rideFrom[i])) this.rideFrom[i] = feet;
      else if (!this.ridden && this.rideFrom[i] - feet > RIDDEN) { this.ridden = true; h.passTip?.(DARE_TEACH.warmSteam); }
      const now = steamAt(s, this.steams[i].t);
      // (its column stands from its pot, often down in a hollow, to its top: it is on his road wherever his feet are along it)
      if (!this.ridden && inSight(p, s.x, Math.max(s.top, Math.min(s.floor, feet)), SEE)) h.tip?.('tip:w5.warmSteam', DARE_TEACH.warmSteam, SAY_S);
      if (Math.abs(s.x - mid) > HEAR) return;
      // (heard as well as seen: the lid's rattle in quickening taps, then the whoosh of the pour)
      if (now.phase === 'rattle') {
        const tap = lidHop(now.u).n;
        if (tap !== this.heard[i]) { this.heard[i] = tap; sound.playPot(tap); }
      } else this.heard[i] = -1;
      if (now.phase === 'pour' && was.phase === 'rattle') sound.playWhoosh();
    });

    this.laid.baskets.forEach((b, i) => {
      const on = p.grounded && Math.abs(feet - b.y) < 2 && Math.abs(mid - b.x) < b.w / 2 + 12;
      this.dips[i] += ((on ? 5 : 0) - this.dips[i]) * Math.min(1, dt * 9);
    });
  }

  lifts(x: number, y: number): boolean {
    return this.laid.steams.some((s, i) => steamLifts(s, this.steams[i].t, x, y));
  }

  /** put back (a lost life, or a drop whose price is his last rest): every orchid he picked stays his. On Easy the bud he has just come back to has now saved him once more: it goes */
  respawn(h: PieceHost): void {
    const p = h.player, resumed = this.resumed;
    this.resumed = false;
    this.rested = 0;
    this.posts.forEach((s, i) => {
      const post = this.laid.posts[i], here = !resumed && Math.abs(p.x - post.x) < 1 && Math.abs(p.y - post.y) < 1;
      this.posts[i] = { ...s, hold: 0, stood: 0, armed: false };
      if (here && (s.phase === 'whole' || s.phase === 'planted') && this.saves(i)) this.rested = REST_SAY;
      if (s.phase === 'bud' && here) {
        this.posts[i].phase = 'bare';
        h.savePlace?.(post.x, post.y, 'shut');
      }
    });
  }

  /** has the post at (x, floor) given its orchid and its rest: a miss in the rooms that share its door goes back to the first (only asks; `rest` spends a bud) */
  spent(x: number, floor: number): boolean {
    return this.posts[this.laid.posts.findIndex((p) => p.x === x && Math.abs(p.y - floor) < 1)]?.phase === 'bare';
  }

  /** is the post at (x, floor) still a rest for a miss in the rooms that share its door (w5Rooms.ts SharedDoorRow)? A bud is, this once */
  rest(x: number, floor: number, h: PieceHost): boolean {
    const i = this.laid.posts.findIndex((p) => p.x === x && Math.abs(p.y - floor) < 1), s = this.posts[i];
    if (s?.phase === 'bud') {
      this.posts[i] = { ...s, phase: 'bare' };
      h.savePlace?.(this.laid.posts[i].x, this.laid.posts[i].y, 'shut');
      return true;
    }
    return s?.phase !== 'bare';
  }

  /** ROOM-RESTART: every pot inside the box back to its start, its clock at 0. A post is never undone by a room */
  restartRoom(box: { x0: number; x1: number; y0: number; y1: number }, _t: number): void {
    this.laid.steams.forEach((s, i) => {
      if (s.x0 >= box.x0 && s.x1 <= box.x1 && s.floor <= box.y1 && s.high >= box.y0) { this.steams[i] = newSteam(s); this.heard[i] = -1; }
    });
  }

  /** what the app keeps of the posts with a flag (flagResume.ts HeldRun.posts), and puts back: each one's state */
  held(): number[] {
    return this.posts.map((s) => POST_PHASES.indexOf(s.phase));
  }
  restore(held: readonly number[] | undefined, h: PieceHost): void {
    if (!held || held.length !== this.posts.length) return;
    this.resumed = true;
    held.forEach((k, i) => {
      const phase = POST_PHASES[k], c = this.cps[i];
      if (!phase || (this.laid.posts[i].wilted ? phase === 'whole' || phase === 'bud' : phase === 'planted')) return;
      this.posts[i] = { ...newPost(this.laid.posts[i]), phase };
      if (c) { if (phase === 'bare') c.closed = true; else delete c.closed; }
    });
    const n = this.count;
    if (n.picked > 0) h.moment?.(DARE_MOMENTS.taken);
    if (n.picked > 1) h.moment?.(DARE_MOMENTS.taken2);
    h.moment?.(DARE_MOMENTS.carried, n.carries > 0);
  }

  stats(): { orchids: { got: number; of: number } } | undefined {
    const n = this.count;
    return n.of ? { orchids: { got: n.carries, of: n.of } } : undefined;
  }

  /** Dot's card stays off the post he stands at, and off a pot near him: its lid's rattle is the warning, seen with the sound off */
  guideWants(out: Array<{ x0: number; y0: number; x1: number; y1: number }>): void {
    // (every post in sight, not only the one he stands at: the orchid is the dare, and it is never read from behind a card. The lead, 12-22)
    for (const q of this.laid.posts) if (Math.abs(q.x - this.mid) < SEE) out.push({ x0: q.x - 60, y0: q.y - 172, x1: q.x + 60, y1: q.y });
    for (const s of this.laid.steams) {
      if (Math.abs(s.x - this.mid) > SEE) continue;
      const px = s.x - (s.flip ? -1 : 1) * POT_FIT.tipX;
      out.push({ x0: Math.min(px - 100, s.x - 20), y0: s.floor - 170, x1: Math.max(px + 100, s.x + 20), y1: s.floor });
    }
  }

  draw(ctx: CanvasRenderingContext2D, layer: PieceLayer, h: PieceHost): void {
    const v = h.view, x0 = v.x, x1 = v.x + v.w, seen = (x: number, pad: number) => x > x0 - pad && x < x1 + pad;
    const p = h.player, mid = heroMid(p);
    if (layer === 'front') {
      const bag = satchelAt(p);
      // (the ones he carries, in a bunch out of his satchel: a child counts his treasures on Pokey himself. One still flying is not in it yet)
      drawBunch(ctx, bag.x, bag.y, this.count.carries - this.flights.filter((f) => f.home).length, p.facing, p.vx, h.t);
      // (standing by an orchid he may take, or a bare post he may give one to: a pale orchid shows the way it would go, over and over, till he ducks)
      this.laid.posts.forEach((q, i) => {
        const st = this.posts[i];
        if (st.stood < SHOWN.after || st.hold > 0 || this.flights.length || !this.offers(i)) return;
        const u = ((st.stood - SHOWN.after) % SHOWN.every) / SHOWN.takes, top = { x: q.x, y: q.y - BLOOM_UP };
        if (u >= 1) return;
        if (this.posts[i].phase === 'whole') drawBloomFlight(ctx, u, top.x, top.y, bag.x, bag.y, h.t, true);
        else drawBloomFlight(ctx, u, bag.x, bag.y, top.x, top.y, h.t, true);
      });
      for (const f of this.flights) {
        const q = this.laid.posts[f.post], u = Math.min(1, f.t / FLY), e = u * u * (3 - 2 * u);
        const top = { x: q.x, y: q.y - BLOOM_UP };
        if (f.home) drawBloomFlight(ctx, e, top.x, top.y, bag.x, bag.y, h.t);
        else drawBloomFlight(ctx, e, bag.x, bag.y, top.x, top.y, h.t);
      }
      return;
    }
    this.laid.steams.forEach((s, i) => { if (seen(s.x, 320)) drawSteamPot(ctx, s, this.steams[i]); });
    this.laid.baskets.forEach((b, i) => { if (seen(b.x, 160)) drawBasket(ctx, b, this.dips[i], v.y, h.t); });
    this.laid.posts.forEach((q, i) => {
      if (!seen(q.x, 120)) return;
      // (a planted orchid is still on its way: the post sleeps until it lands)
      const waking = this.flights.some((f) => f.post === i && !f.home);
      const s = waking ? { ...this.posts[i], phase: 'bare' as const } : this.posts[i];
      drawPost(ctx, q, s, !!this.cps[i]?.reached, Math.max(-1, Math.min(1, (mid - q.x) / 40)), h.t);
    });
  }

  /** is there something for his crouch at post `i` now (the bots' DARE_SKILL reads it) */
  offers(i: number): boolean {
    return postOffers(this.laid.posts[i], this.posts[i], { saved: this.saves(i), carries: this.count.carries });
  }
}

export const DARE_PIECE: PieceKind = {
  id: 'dare',
  start(stage: GeneratedStage): StagePiece | null {
    return stage.dare ? new DarePiece(stage.dare, stage.checkpoints ?? []) : null;
  },
};
