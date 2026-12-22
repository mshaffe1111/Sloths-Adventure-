/**
 * THE POLITE CHAIRS in a stage (ENG-W5C; the rules: w5Chairs.ts; the look: w5ChairsLook.ts). W5Play holds one of these where a stage has
 * them and calls it: `step` before its soft-ground rule each frame, `popOf` when a seat takes him, `drawBack` behind Pokey. It moves the
 * chairs' platforms (a soft seat, a hard back), carries nothing and hurts nothing.
 */
import { notBehind } from './dotGuide.ts';
import { heroFeet, heroMid } from './heroPoint.ts';
import { beatAt, chairParts, CHAIRS, DINING, LADDER, ladderDir, newStretch, stepChairs, stumpWatched, type ChairState, type ChairStretch, type Cushion, type DiningPiece, type StretchState } from './w5Chairs.ts';
import { drawCushion, drawDining, drawFollower, drawSeatFront } from './w5ChairsLook.ts';
import { popLanding, W5_TEACH, type SoftPhase, type SoftSpan } from './w5Kit.ts';
import type { Platform, PlayerState } from './types.ts';

/** what World 5's play lends the chairs each frame (W5Host's own, w5Play.ts) */
export interface ChairsHost {
  t: number;
  player: PlayerState;
  steer: -1 | 0 | 1;
  easy?: boolean;
  view?: { x0: number; x1: number };
  /** `who`: the level's own laid line, by its speaker (engine.ts sayLaid); left out: Dot's teach line */
  tip(key: string, text: string, seconds: number, who?: 'Dot' | 'Pokey', at?: { x0: number; x1: number; y: number }): void;
  sfx(kind: 'ring' | 'wiggle'): void;
  dust?(x: number, y: number): void;
  thup?(near: boolean): void;
}
export interface ChairRows { followers?: ChairStretch[]; dining?: DiningPiece[]; cushions?: Cushion[] }

/** how near a chair on the road, or a wooden back, is "the first he can stand on" for Dot's line (px), and how long after her line about
 *  looking at it (s) */
const BACK_SEE = 420, BACK_AFTER = 4.5;
const EDGE = 4;
/** it has been out of his sight long enough to hop on the next beat (for its crouch) */
const ready = (row: ChairStretch, c: ChairState, easy: boolean): boolean => !row.still && c.phase !== 'beside' && !c.latched && c.away >= CHAIRS.after[easy ? 'easy' : 'normal'];
/** a landing this near him (px, middles) is the louder thup */
const THUP_NEAR = 170;

export class ChairsPlay {
  private st: StretchState[];
  private readonly pl: Array<Array<{ seat?: Platform; back?: Platform }>>;
  /** the chair whose seat has him: its stretch and its place in it */
  private sat: { s: number; i: number } | null = null;
  private saidFollow = -1;
  private thrown: number[];
  /** how many times each dining piece's seat has had him: the second time it pops him on over the far back, never the same way twice */
  private dined: number[];

  constructor(private readonly rows: ChairRows, platforms: Platform[]) {
    const ss = rows.followers ?? [];
    this.st = ss.map(newStretch);
    this.pl = ss.map((s) => (s.ids ?? []).map((q) => ({ seat: platforms.find((p) => p.id === q.seat), back: platforms.find((p) => p.id === q.back) })));
    this.thrown = (rows.cushions ?? []).map(() => 9);
    this.dined = (rows.dining ?? []).map(() => 0);
    this.place();
    // (solid from the first frame on: whatever reads the stage as it is built, a road traced through it, never counts on a chair that may move)
    for (const row of this.pl) for (const q of row) for (const pl of [q.seat, q.back]) if (pl) pl.broken = true;
  }

  /** the chairs, for the bots (CHAIR_SKILL) and the tests: each stretch's row and state */
  get view(): ReadonlyArray<{ row: ChairStretch; st: Readonly<StretchState> }> {
    return (this.rows.followers ?? []).map((row, i) => ({ row, st: this.st[i] }));
  }

  /** a respawn: every stretch as at the start (its chairs beside the path, not solid; one that starts on the road where he now stands is
   *  not solid till he is clear of it) */
  calm() {
    this.restartRoom({ x0: -Infinity, x1: Infinity, y0: -Infinity, y1: Infinity });
  }

  /** a room starts again (ROOM-RESTART, 5-9): each stretch and cushion inside the box is new, its platforms where that says, and he is let go
   *  of. Says nothing */
  restartRoom(box: { x0: number; x1: number; y0: number; y1: number }) {
    const inBox = (x0: number, x1: number, y: number) => x0 >= box.x0 && x1 <= box.x1 && y >= box.y0 && y <= box.y1;
    (this.rows.followers ?? []).forEach((row, s) => {
      if (!inBox(row.x0, row.x1, row.y)) return;
      this.st[s] = newStretch(row);
      if (this.sat?.s === s) this.sat = null;
    });
    (this.rows.cushions ?? []).forEach((c, i) => { if (inBox(c.x - c.w / 2, c.x + c.w / 2, c.y)) this.thrown[i] = 9; });
    (this.rows.dining ?? []).forEach((d, i) => { if (inBox(d.x0, d.x1, d.y)) this.dined[i] = 0; });
    this.inDining = null;
    this.place();
  }

  /** one of this lane's seats has him */
  get sitting(): boolean {
    return this.sat !== null || !!this.inDining;
  }
  private inDining: DiningPiece | null = null;

  private solid(s: number, i: number): boolean {
    const c = this.st[s].chairs[i];
    return !(c.phase === 'beside' || (c.phase === 'hop' && (c.hop === 'out' || c.hop === 'seat' || c.hop === 'sorry')) || this.st[s].ghost[i]);
  }

  /** each chair's seat and back where it stands (not solid while it is beside the path, coming out, or sliding its seat) */
  private place() {
    (this.rows.followers ?? []).forEach((row, s) => row.at.forEach((_, i) => {
      const q = this.pl[s][i], part = chairParts(row, this.st[s].chairs[i]), broken = !this.solid(s, i);
      if (q?.seat) Object.assign(q.seat, { x: part.seat.x0, width: part.seat.x1 - part.seat.x0, broken });
      if (q?.back) Object.assign(q.back, { x: part.back.x0, width: part.back.x1 - part.back.x0, broken });
    }));
  }

  /** his body is inside a chair's seat or back, not on its top */
  private inside(s: number, i: number, mid: number, feet: number): boolean {
    const { seat, back } = chairParts(this.rows.followers![s], this.st[s].chairs[i]);
    const y = this.rows.followers![s].y;
    return feet <= y + 6 && [seat, back].some((b) => feet > b.y + 6 && mid > b.x0 - CHAIRS.half + 3 && mid < b.x1 + CHAIRS.half - 3);
  }

  step(dt: number, h: ChairsHost, held: boolean) {
    const p = h.player, rows = this.rows.followers ?? [];
    if (!held) {
      if (this.sitting) p.noShadow = undefined;
      this.sat = null;
      this.inDining = null;
    } else if (this.sitting) p.noShadow = true;
    rows.forEach((row, s) => {
      const mid = heroMid(p), feet = heroFeet(p), grounded = p.grounded && !p.climbing;
      const r = stepChairs(row, this.st[s], { mid, feet, vx: p.vx, steer: h.steer, facing: p.facing > 0 ? 1 : -1, grounded, held, seat: this.sat?.s === s ? this.sat.i : -1, easy: !!h.easy }, dt);
      this.st[s] = r.st;
      // (each landing: a puff at its feet, and one soft thup for the beat, the louder take when it is close: his back is turned, he HEARS it)
      const down = r.st.chairs.filter((c, i) => this.st[s].chairs[i].phase === 'hop' && c.phase !== 'hop' && Math.abs(c.x - mid) < 700);
      for (const c of down) if (c.phase === 'stand') h.dust?.(c.x, row.y);
      if (down.length) h.thup?.(down.some((c) => Math.abs(c.x - mid) < THUP_NEAR));
      if (r.ev.told) h.sfx('ring');
      // (the room's beat, heard: a small tap while one is behind his back and does not hop on this beat)
      else if (!row.still && !r.ev.landed && beatAt(r.st.t).n !== beatAt(r.st.t - dt).n && r.st.chairs.some((c) => c.phase === 'stand' && c.away > 0 && !c.latched && Math.abs(c.x - mid) < 420)) h.sfx('wiggle');
      if (r.ev.crept && this.saidFollow < 0 && r.st.chairs.some((c) => c.phase === 'stand' && (h.view ? c.x > h.view.x0 && c.x < h.view.x1 : Math.abs(c.x - mid) < 560))) {
        this.saidFollow = h.t;
        h.tip(`tip:${W5_TEACH.follow}`, W5_TEACH.follow, 4, undefined, { x0: row.x0, x1: row.x1, y: row.y }); // (its place: the stretch the chairs follow him over)
      }
      if (r.ev.seated >= 0) {
        // (the seat is under his feet: up onto its cushion where he stands, still free to walk off: SOFT.settle)
        this.st[s].ghost[r.ev.seated] = false;
        Object.assign(p, { y: row.y - CHAIRS.seatUp, vy: 0, grounded: true });
      }
      r.st.chairs.forEach((c, i) => {
        this.st[s].ghost[i] = c.phase !== 'beside' && this.inside(s, i, heroMid(p), heroFeet(p));
        // (walking into its front: up onto the seat)
        if (!this.solid(s, i) || held || !grounded || Math.abs(feet - row.y) >= 4 || h.steer !== -c.face) return;
        const front = c.x + (c.face * CHAIRS.w) / 2, gap = (mid - front) * c.face - CHAIRS.half;
        if (gap > -3 && gap < 3) Object.assign(p, { x: front - c.face * EDGE, y: row.y - CHAIRS.seatUp, vy: 0, grounded: true });
      });
      if (row.ladder) this.stepLadder(row, this.st[s], h);
    });
    this.place();
    // Dot's line about the wood: the first back he can stand on, once her line about looking has had its time
    const mid = heroMid(p);
    const back = (this.rows.dining ?? []).find((d) => d.kind === 'back' && Math.abs(d.x0 - mid) < BACK_SEE && Math.abs(d.y - p.y) < 260 && notBehind(d.x0, d.x1, p));
    const seat = back ? undefined : rows.flatMap((row, s) => (Math.abs(row.y - p.y) < 260 ? this.st[s].chairs.filter((c, i) => this.solid(s, i) && Math.abs(c.x - mid) < BACK_SEE && notBehind(c.x, c.x, p)).map((c) => ({ x0: c.x, x1: c.x, y: row.y })) : []))[0];
    const near = back ? { x0: back.x0, x1: back.x1, y: back.y } : seat;
    if (near && !held && (this.saidFollow < 0 ? !rows.some((row) => !row.still && mid > row.x0 - CHAIRS.follow && mid < row.x1 + CHAIRS.follow) : h.t - this.saidFollow > BACK_AFTER)) h.tip(`tip:${W5_TEACH.back}`, W5_TEACH.back, 4, undefined, near);
    (this.rows.cushions ?? []).forEach((c, i) => {
      this.thrown[i] = Math.abs(p.x - c.x) < c.w / 2 + 12 && Math.abs(p.y - c.y) < 40 && p.vy < -300 ? 0 : this.thrown[i] + dt;
    });
  }

  /** the ladder's two lines, if the level gave them, said as the level's laid lines (sent bare, Tips, Normal's default, dropped them as story
   *  chatter: DIRECT-52's find): `say` by Dot after LADDER.hint s with no chair under the ledge, and `thanks` by Pokey once, as he steps up off its back */
  private stepLadder(row: ChairStretch, st: StretchState, h: ChairsHost) {
    const L = row.ladder!, p = h.player;
    if (L.say && st.wait >= LADDER.hint && !st.chairs.some((c) => c.latched)) h.tip(`ladder:${L.say}`, L.say, 4, 'Dot');
    if (!p.grounded) return;
    if (Math.abs(p.y - (row.y - CHAIRS.backUp)) < 3 && st.chairs.some((c) => c.latched && Math.abs(c.x - p.x) < CHAIRS.w)) st.onBack = st.t;
    else if (Math.abs(p.y - L.y) < 3 && (p.x - L.x) * ladderDir(row) > -20 && st.t - st.onBack < 3 && !st.thanked) {
      st.thanked = true;
      if (L.thanks) h.tip(`ladder:${L.thanks}`, L.thanks, 3.6, 'Pokey');
    }
  }

  /** a seat of this lane's has taken him: where its pop sets him down. A chair's: off its front, on the floor. A dining seat's: onto the wooden
   *  back beside it, on the side he came from (the next time, the far side: on his way). Null: not one of these (w5Kit.ts popLanding) */
  popOf(span: SoftSpan, back: -1 | 1): { back: -1 | 1; x: number; y: number } | null {
    for (const [s, row] of (this.rows.followers ?? []).entries()) for (const [i, c] of this.st[s].chairs.entries()) {
      const seat = chairParts(row, c).seat;
      if (!this.solid(s, i) || Math.abs(seat.y - span.y) > 1 || Math.abs(seat.x0 - span.x0) > 1) continue;
      this.sat = { s, i };
      // (one that never moves cannot go out of his way: every second time he is set down on its wooden back, the way on)
      if (c.sits++ % 2 === 1 && row.still) { const { back: w } = chairParts(row, c); return { back: -c.face as -1 | 1, x: (w.x0 + w.x1) / 2, y: w.y }; }
      return { back: c.face, x: popLanding(span, c.face), y: row.y };
    }
    const all = this.rows.dining ?? [], k = all.findIndex((q) => q.kind === 'seat' && Math.abs(q.x0 - span.x0) < 1 && Math.abs(q.y - q.up - span.y) < 1);
    if (k < 0) return null;
    const d = (this.inDining = all[k]), side = (this.dined[k]++ % 2 ? -back : back) as -1 | 1;
    const wood = all.find((q) => q.kind === 'back' && q.y === d.y && Math.abs(side < 0 ? q.x1 - d.x0 : q.x0 - d.x1) < 1);
    return wood ? { back: side, x: (wood.x0 + wood.x1) / 2, y: wood.y - wood.up } : null;
  }

  /** he pushes against the wood inside one of these seats: that is stopped too (he walked into the front and can go no further) */
  against(p: PlayerState, steer: -1 | 0 | 1): boolean {
    if (!steer || !p.grounded || Math.abs(p.vx) >= 20) return false;
    const wall = (x0: number, x1: number, seatY: number, inner: boolean) => inner && Math.abs(p.y - seatY) < 3 && Math.abs((steer > 0 ? x0 - p.x : p.x - x1) - CHAIRS.half) < 3;
    return (this.rows.followers ?? []).some((row, s) => this.st[s].chairs.some((c, i) => {
      const { back } = chairParts(row, c);
      return wall(back.x0, back.x1, row.y - CHAIRS.seatUp, this.solid(s, i) && steer === -c.face);
    })) || (this.rows.dining ?? []).some((d) => wall(d.x0, d.x1, d.y - DINING.seatUp, d.kind === 'back'));
  }

  /** may the find stump at (x, y) fill now: not while a chair behind his back is the nearest one (w5Chairs.ts stumpWatched) */
  stumpOk(x: number, y: number, p: PlayerState): boolean {
    const inp = { mid: heroMid(p), feet: heroFeet(p), facing: (p.facing > 0 ? 1 : -1) as -1 | 1 };
    return (this.rows.followers ?? []).every((row, s) => Math.abs(row.y - y) > 1 || stumpWatched(row, this.st[s], x, inp));
  }

  /** behind Pokey: the dining room, the cushions, the chairs */
  drawBack(ctx: CanvasRenderingContext2D, vis: (x: number, pad?: number) => boolean) {
    for (const d of this.rows.dining ?? []) if (vis((d.x0 + d.x1) / 2, (d.x1 - d.x0) / 2 + 40)) drawDining(ctx, d);
    (this.rows.cushions ?? []).forEach((c, i) => { if (vis(c.x, 80)) drawCushion(ctx, c.x, c.y, this.thrown[i]); });
    (this.rows.followers ?? []).forEach((row, s) => this.st[s].chairs.forEach((c, i) => {
      if (vis(c.x, 80)) drawFollower(ctx, c, row.y, this.st[s].t, { card: !!row.card && i === row.at.length - 1, hops: this.st[s].easy ? beatAt(this.st[s].t).n % CHAIRS.every.easy === CHAIRS.every.easy - 1 && ready(row, c, true) : ready(row, c, false) });
    }));
  }

  /** over Pokey while one of these seats has him: the cushion's front over his feet (x: his) */
  drawSeatFront(ctx: CanvasRenderingContext2D, x: number, phase: SoftPhase, silk: number) {
    if (phase === 'pop' || !this.sitting) return;
    const c = this.sat && this.st[this.sat.s].chairs[this.sat.i];
    if (c) drawSeatFront(ctx, c.x, this.rows.followers![this.sat!.s].y, c.face, silk);
    else if (this.inDining) drawSeatFront(ctx, (this.inDining.x0 + this.inDining.x1) / 2, this.inDining.y, 0, silk);
  }

  /** what Dot's card must leave clear: every chair in view (W5Play.keepOuts) */
  keepOuts(view: { x0: number; x1: number }, out: Array<{ x0: number; y0: number; x1: number; y1: number }>) {
    (this.rows.followers ?? []).forEach((row, s) => {
      for (const c of this.st[s].chairs) if (c.x + 46 > view.x0 && c.x - 46 < view.x1) out.push({ x0: c.x - 46, y0: row.y - 116, x1: c.x + 46, y1: row.y + 4 });
    });
  }

  /** the cards held out near him, for W5Play to draw as it draws a table's */
  cards(p: PlayerState): Array<{ x: number; y: number; card: string }> {
    return (this.rows.followers ?? []).flatMap((row, s) => (row.card ? [{ x: this.st[s].chairs[row.at.length - 1].x, y: row.y, card: row.card }] : [])).filter((c) => Math.abs(c.x - p.x) < 320);
  }
}
