/**
 * pieces/coatPiece — THE COAT OF WET MUD on the piece hook (ENG-W9HEAT for 9-6; mudCoat.ts has the rule, coatArt.ts the look; direct/lay.ts Beat.coat lays it). A wet coat and whoever sleeps in one say
 * so to the hot ground each step (heatGround.ts HeatDoor). It names no stage. `log`: what happened and when, for the tests.
 */
import type { Vine } from '../types.ts';
import type { PieceHost, PieceHurt, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import { sound } from '../audio.ts';
import { drawCool, drawStoryHim } from '../heatArt.ts';
import { drawCoated, drawHoldsOut, drawHunter, drawPaw, drawPuddle, drawShorts, drawSplat, drawTired, warmCoat } from '../coatArt.ts';
import { COAT, COAT_MOMENTS, HELP, HUNTER, PILE, bedOf, mudFrom, newCoatRun, stepCoat, type CoatEvent, type CoatLaid, type CoatRun, type HunterRun } from '../mudCoat.ts';

/** the shade beside who sleeps: so far past each end of him (px) */
const BESIDE = 34;
export class CoatPiece implements StagePiece {
  readonly kind = 'coat';
  readonly layers: readonly PieceLayer[] = ['back', 'world', 'front'];
  run: CoatRun;
  readonly log: Array<{ t: number; what: CoatEvent['what']; who: number }> = [];
  private readonly now: CoatEvent[] = [];
  private readonly vines: Array<Vine | undefined>;
  /** (Easy: a bump only throws him back) */
  readonly neverOnEasy = true;
  private bump: PieceHurt | null = null;
  private flung = 0;
  /** when who lifts called him back last (game time), and from then on the paws go up */
  private called = -1e9;
  private splat = { x: 0, y: 0, t: -9 };
  /** he steps aside after a coat is taken, looks at his shorts, then at us: from x to x, for so long now; `held`: the first time */
  private aside: { from: number; to: number; t: number; held: boolean } | null = null;
  private seen = false;
  constructor(readonly laid: CoatLaid, /** each hunter: a wall stands at his right end as he sleeps */ private readonly walls: readonly boolean[] = [], vines: readonly Vine[] = []) {
    this.vines = laid.tails.map((id) => vines.find((v) => v.id === id)); for (const v of this.vines) if (v) v.off = true; this.run = newCoatRun(laid); }
  settle() { warmCoat(); }

  step(dt: number, host: PieceHost) {
    const p = host.player, r = this.run, heat = host.heat?.() ?? null, L = this.laid;
    // (the engine's own knock of a hit is a step to the side: he is to fly back where he came from, as on Easy)
    if (this.flung) { host.toss?.(300, this.flung * 400); this.flung = 0; }
    this.now.length = 0; this.bump = null;
    HIM.x = p.x; HIM.y = p.y; HIM.grounded = this.grounded = p.grounded; HIM.still = Math.abs(p.vx) < 12 && !host.steer && !this.aside;
    stepCoat(L, r, dt, HIM, host.easy, this.now);
    for (const e of this.now) {
      this.log.push({ t: host.t, ...e });
      if (e.what === 'mud' || e.what === 'plop') { sound.playSplash(1); this.splat = { x: p.x, y: e.what === 'mud' ? p.y : p.y - 84, t: host.t }; host.moment?.(COAT_MOMENTS.mud); }
      else if (e.what === 'shivers') sound.playHiss(0);
      else if (e.what === 'pops') sound.playWhoosh();
      else if (e.what === 'given') { sound.playSplash(2); sound.playStoneSighs(1); host.moment?.(COAT_MOMENTS.takes); this.aside = { from: p.x, to: L.hunters[e.who].gives! + COAT.aside.small, t: 0, held: !this.seen }; this.seen = true; }
      else if (e.what === 'takes') { sound.playHiss(1); host.moment?.(COAT_MOMENTS.takes); const h = L.hunters[e.who]; this.aside = { from: p.x, to: h.tail ? p.x : this.liesAt(e.who) + COAT.aside[h.who], t: 0, held: !this.seen }; this.seen = true; }
      else if (e.what === 'nosed') host.moment?.(COAT_MOMENTS.nosed);
      else if (e.what === 'wakes') host.moment?.(COAT_MOMENTS.wakes);
      else if (e.what === 'rolls') sound.playStoneSighs(0.6);
      else if (e.what === 'lies') sound.playStoneSighs(0.8);
      else if (e.what === 'lifts') sound.playWhoosh();
      else if (e.what === 'gives') sound.playSplash(2);
      else if (e.what === 'sleeps') { sound.playStoneSighs(1.2); host.moment?.(COAT_MOMENTS.sleeps); }
      // (a fright, back to where he came from, and bare a heart: with the coat it had cost the coat. Easy: the fright alone. Ghosts 'n Goblins; the lead, 12-29)
      else if (e.what === 'bump') { const back = Math.abs(p.vx) > 40 ? -Math.sign(p.vx) : p.x < r.hunters[e.who].x ? -1 : 1; if (host.easy) { sound.playLand(0.8); host.toss?.(300, back * 400); } else { this.bump = { amount: 1, fromX: p.x - back * 20 }; this.flung = back; } }
    }
    for (const h of r.hunters) if (h.nosed > 0 && (h.nosed % COAT.nose.every) < dt) sound.playSniff();
    this.springs(p);
    this.stepAside(dt, host);
    // (nor is he warmed while he is made to stand there)
    // (nor in the moment after a coat is gone, or a bump: one mistake, one price)
    // (robbed on hot ground: the mud left in his fur, till he stands on cool ground)
    if (r.damp > 0 && !this.aside && p.grounded && heat && !heat.isHot(p.x, p.y)) r.damp = 0;
    if (r.on || this.aside || this.lifted || r.safe > 0 || r.damp > 0) heat?.coolHim();
    this.watch(host); this.shows(host);
    // (his small one is helped, he would lift Pokey up, and Pokey runs off for more mud: one sigh, a look, and the paws go up: DIRECT-65, the lead, 12-29)
    if (!r.on) L.hunters.forEach((h, i) => { const q = r.hunters[i], d = p.x - q.x; if (this.waits(i, p) && r.asks === 0 && p.vx * d > 0 && Math.abs(p.vx) > 60 && Math.abs(d) > 90 && host.t - this.called > COAT.calls.again) { this.called = host.t; sound.playStoneSighs(1); } });
    L.hunters.forEach((h, i) => {
      const q = r.hunters[i], bed = bedOf(h, q), on = q.phase === 'sleeps';
      this.lies(host, L.ids[i], on, q.x, h.y, bed.w, bed.lift + bed.h);
      if (h.gives !== undefined) this.lies(host, L.tired[i], q.given, h.gives, h.y, HUNTER.small.w, HUNTER.small.h);
      const v = this.vines[i]; if (v) { const down = on && q.t > HELP.tail; if (v.off && down) sound.playVineGrab(); v.off = !down; }
    });
    // (after the paw a cloud comes, stands over him and goes along: shade, from somebody)
    if (r.paw >= COAT.plop) { const door = Math.max(0, Math.min(1, (p.x - L.paw!.x - 60) / 180)); /* (before the door it drifts back, so that the door's own top is seen: the lead, 12-29) */ CLOUD.x = p.x + 260 * Math.max(0, 1 - (r.paw - COAT.plop) / 1.1) - 96 * door; CLOUD.y = L.paw!.y; heat?.coolNow(CLOUD.x - 90, CLOUD.x + 90, CLOUD.y, true); }
  }
  /** he hops off a big sleeper's back: up he goes, a little faster than from the ground */
  private springs(p: PieceHost['player']) {
    const off = this.onBack && !p.grounded && p.vy < 0 && !p.climbing; if (off) p.vy *= COAT.springs;
    this.onBack = p.grounded && this.laid.hunters.some((h, i) => h.who === 'big' && this.run.hunters[i].phase === 'sleeps' && Math.abs(p.y - (h.y - HUNTER.big.h)) < 3 && Math.abs(p.x - this.run.hunters[i].x) < HUNTER.big.w / 2 + 14);
  }
  private onBack = false;
  /** where he will lie: here, or (one who follows, near the end of his way) up at the wall */
  private liesAt(i: number): number { const h = this.laid.hunters[i], s = this.run.hunters[i], end = h.follows?.[1]; return end !== undefined && (h.gives === undefined || s.given) && end - s.x < COAT.shuffles ? end : s.x; }
  /** one step to the side he goes on to: whoever has the coat keeps his face free */
  private stepAside(dt: number, host: PieceHost) {
    const a = this.aside, p = host.player;
    if (!a) return;
    if (a.t === 0) { if (!p.grounded) return; a.from = p.x; }
    a.t += dt;
    if (a.t <= COAT.steps + dt) { const u = Math.min(1, a.t / COAT.steps); p.x = a.from + (a.to - a.from) * u * (2 - u); p.vx = 0; p.facing = -1; }
    // (he goes on when he likes; only the first time he is held till he has looked at us)
    else if (a.t > COAT.us || (!a.held && (Math.abs(p.vx) > 12 || !p.grounded))) this.aside = null;
  }
  /** a coat is handed on: the picture stays with him till he is home again, as long as Pokey is near; it never cuts */
  private watch(host: PieceHost) {
    const p = host.player;
    this.laid.hunters.forEach((h, i) => {
      const s = this.run.hunters[i];
      if (h.gives === undefined || !(s.phase === 'looks' || s.phase === 'brings' || s.phase === 'comes' || (s.phase === 'puts' && !s.given)) || Math.abs(p.x - s.x) > 520 || Math.abs(p.y - h.y) > 200) return;
      BOX.x0 = Math.min(p.x - 40, h.gives - 70, s.x - 80); BOX.x1 = Math.max(p.x + 40, s.x + 90); BOX.y0 = h.y - 190; BOX.y1 = h.y + 40;
      host.frame(BOX);
    });
  }
  /** at the bare wall in his coat: the picture goes back so far that the nearer of the two who beg is in it */
  private shows(host: PieceHost) {
    const p = host.player;
    // (who sits up on a shelf: in the picture before he gives his coat to the one under it, and after, till he sleeps)
    for (let k = 0; k < this.laid.hunters.length; k++) { const h = this.laid.hunters[k], up = p.y - h.y; if (!h.shown || this.run.hunters[k].phase !== 'shy' || up < 60 || up > 320 || Math.abs(p.x - h.x) > COAT.shown) continue; BOX.x0 = Math.min(h.x - 25, p.x - 12); BOX.x1 = Math.max(h.x + 25, p.x + 12); BOX.y0 = h.y - 150; BOX.y1 = Math.max(p.y, h.y) + 30; host.frame(BOX); return; }
    // (who would lift him is in it too as he goes off: upright he had run out of her sight)
    if (!this.run.on) for (let k = 0; k < this.laid.hunters.length; k++) { const h = this.run.hunters[k], y = this.laid.hunters[k].y; if (!this.waits(k, p) || Math.abs(p.x - h.x) > COAT.calls.seen) continue; BOX.x0 = Math.min(h.x - 30, p.x - 16); BOX.x1 = Math.max(h.x + 30, p.x + 16); if (host.t - this.called < COAT.calls.looks) { if (h.x > p.x) BOX.x1 = h.x + COAT.calls.whole; else BOX.x0 = h.x - COAT.calls.whole; } BOX.y0 = y - 190; BOX.y1 = y + 40; host.frame(BOX); return; }
    // (who sleeps in the wrong place and smells mud: as far as an upright picture goes)
    const n = this.run.hunters.findIndex((h) => h.nosed > 0 && Math.abs(h.x - p.x) < COAT.calls.seen); if (n >= 0) { const x = this.run.hunters[n].x, y = this.laid.hunters[n].y; BOX.x0 = Math.min(x - 60, p.x - 16); BOX.x1 = Math.max(x + 30, p.x + 16); BOX.y0 = y - 150; BOX.y1 = y + 40; host.frame(BOX); return; }
    const i = this.run.hunters.findIndex((h) => h.phase === 'begs' && h.first); if (i < 0) return;
    const h = this.run.hunters[i], y = this.laid.hunters[i].y; if (Math.abs(p.x - h.x) > COAT.begs.seen) return;
    BOX.x0 = Math.min(h.x, p.x) - 44; BOX.x1 = Math.max(h.x, p.x) + 30; BOX.y0 = y - 190; BOX.y1 = y + 40;
    host.frame(BOX);
  }
  /** how he is drawn now: who lifts, and has not been understood, shows it (DIRECT-65 took it for a happy cat, twice): paws up over his head, empty, and down again; who has helped his small one points to the mud
   *  when Pokey waits by him for something that does not come */
  private waits(i: number, p: PieceHost['player']): boolean { const h = this.run.hunters[i]; return h.phase === 'offers' && !(h.glad >= 0 && h.glad < COAT.over) && Math.abs(p.x - h.x) < COAT.calls.far && Math.abs(p.y - this.laid.hunters[i].y) < 260; }
  private asSeen(i: number, host: PieceHost): HunterRun {
    const h = this.run.hunters[i];
    if (this.run.asks === 0 && this.waits(i, host.player)) {
      // (called: at once)
      const c = host.t - this.called, u = (c < COAT.calls.every * 3 ? c % COAT.calls.every : (h.t % COAT.calls.every) - 0.7), rise = HELP.up - HELP.on; if (u < 0 || u > 1.5) return h;
      Object.assign(SEEN, h); SEEN.phase = 'lifts'; SEEN.t = HELP.on + rise * Math.min(1, u / 0.45, (1.5 - u) / 0.45); return SEEN;
    }
    if (h.phase === 'shy' && h.bides > COAT.bides) { Object.assign(SEEN, h); SEEN.glad = -1; SEEN.sad = COAT.points + h.bides - COAT.bides; return SEEN; }
    return h;
  }
  /** he holds the coat out */
  private get holds(): boolean { return this.run.on && this.run.hold > COAT.give.shows && this.grounded; }
  private grounded = false;
  /** what he does aside now: he looks down, he looks at us; null: neither */
  private get looks(): 'look_down' | 'shock' | null { const a = this.aside; return !a || a.t <= COAT.steps ? null : a.t < COAT.down ? 'look_down' : 'shock'; }
  /** who sleeps is a floor, and shade */
  private lies(host: PieceHost, id: number, on: boolean, x: number, y: number, w: number, tall: number) {
    const q = host.platforms.find((f) => f.id === id);
    if (q) { q.broken = !on; if (on) { q.width = w - 12; q.x = x - q.width / 2; q.y = y - tall; } }
    if (on) host.heat?.()?.coolNow(x - w / 2 - BESIDE, x + w / 2 + BESIDE, y, true);
  }
  /** he is lifted: on to the paws, up with them, and over on to the ledge */
  places(host: PieceHost): boolean {
    const i = this.run.hunters.findIndex((h) => h.phase === 'lifts'); if (i < 0) return false;
    const p = host.player, h = this.run.hunters[i], row = this.laid.hunters[i], to = row.lifts!, t = h.t, ease = (u: number) => { const k = Math.max(0, Math.min(1, u)); return k * k * (3 - 2 * k); };
    if (t <= HELP.up) { p.x += (h.x - p.x) * ease(t / HELP.on); p.y = row.y - 34 * ease(t / HELP.on) - (row.y - to.y - 14) * ease((t - HELP.on) / (HELP.up - HELP.on)); }
    else { const u = ease((t - HELP.up) / (HELP.down - HELP.up)); p.x = h.x + (to.x - h.x) * u; p.y = to.y - 20 * (1 - u) - 24 * Math.sin(u * Math.PI); }
    p.vx = 0; p.vy = 0; p.facing = 1;
    return true;
  }
  hurts() { return this.bump; }
  private get lifted(): boolean { return this.run.hunters.some((h) => h.phase === 'lifts'); }
  stops() { if (this.lifted) return true; const a = this.aside; return (this.run.paw >= 0 && this.run.paw < COAT.paw) || (!!a && a.t > 0 && a.t < (a.held ? COAT.us : COAT.steps)); }
  holdsHim() { return this.stops(); }
  /** (a lost life takes his coat; who sleeps sleeps on, and who is on his way with a coat has brought it) */
  respawn() { const r = this.run; r.on = false; r.hold = 0; r.at = -1e9; this.aside = null; r.safe = r.damp = 0; r.paw = -1; this.bump = null; this.flung = 0; r.hunters.forEach((h, i) => { const l0 = this.laid.hunters[i]; if (h.phase === 'sleeps' || h.phase === 'shy') return; if (h.phase === 'follows') { h.phase = 'shy'; h.t = 0; return; } if (h.phase === 'offers' || h.phase === 'lifts') { h.phase = 'offers'; h.t = 0; return; } if (l0.goes && (h.phase === 'trots' || h.phase === 'puts')) { h.x = l0.follows![1]; h.phase = 'sleeps'; h.t = 0; return; } if (h.phase === 'trots' || (h.phase === 'puts' && l0.pile !== undefined)) { if (h.nth < 0) h.nth = r.hunters.filter((q, k) => q.nth >= 0 && this.laid.hunters[k].pile === l0.pile).length; h.x = l0.pile! - PILE[h.nth].off; h.phase = 'sleeps'; h.t = 0; return; } const l = this.laid.hunters[i]; if (l.gives !== undefined && (h.phase === 'looks' || h.phase === 'brings' || h.phase === 'comes' || (h.phase === 'puts' && !h.given))) { h.given = true; h.x = l.x; h.phase = l.lifts ? 'offers' : 'shy'; } else h.phase = h.phase === 'puts' ? 'sleeps' : 'ash'; h.t = 0; }); }

  draw(ctx: CanvasRenderingContext2D, layer: PieceLayer, host: PieceHost) {
    const v = host.view, L = this.laid, r = this.run, t = host.t, sees = (x: number, y: number) => x > v.x - 200 && x < v.x + v.w + 200 && y > v.y - 60 && y < v.y + v.h + 200;
    if (layer === 'world') {
      for (const q of L.puddles) if (sees(q.x, q.y)) drawPuddle(ctx, q);
      L.hunters.forEach((h, i) => { if (h.gives !== undefined && sees(h.gives, h.y)) drawTired(ctx, h.gives, h.y, r.hunters[i].given, t); });
      L.hunters.forEach((h, i) => { if (sees(r.hunters[i].x, h.y)) { const q = this.asSeen(i, host); drawHunter(ctx, h, q, t, this.walls[i], host.player.x, q.sad > COAT.points ? mudFrom(L, i, q.x) : null); } });
      if (L.paw) { drawPaw(ctx, L.paw.x, L.paw.y, r.paw); if (r.paw >= COAT.plop) cloud(ctx, t, v, false); }
      return;
    }
    if (layer === 'back') { if (L.paw && r.paw >= COAT.plop) cloud(ctx, t, v, true); return; }
    if ((r.bare && !r.on) || this.holds) drawShorts(ctx, host.player, t, !!this.looks || this.holds);
    drawSplat(ctx, this.splat.x, this.splat.y, t - this.splat.t);
  }
  drawHero(ctx: CanvasRenderingContext2D, host: PieceHost): boolean {
    const look = this.looks, p = host.player;
    if (this.lifted) return drawStoryHim(ctx, p, 'cheer_c');
    if (look && p.grounded) return drawStoryHim(ctx, p, look);
    if (this.holds) return drawHoldsOut(ctx, p, this.run.to, (this.run.hold - COAT.give.shows) / (this.run.need - COAT.give.shows), host.t, this.run.high);
    return this.run.on && drawCoated(ctx, p, host.t);
  }
}
const SEEN = {} as HunterRun;
const HIM = { x: 0, y: 0, grounded: false, still: false };
const BOX = { x0: 0, x1: 0, y0: 0, y1: 0 };
const CLOUD = { kind: 'cloud' as const, x: 0, w: 180, y: 0 };
/** the cloud hangs behind the door's frame, and its cool lies in front, on the ground: cut under its belly (the lead, 12-29: it stood on the lintel in his last step) */
const cloud = (ctx: CanvasRenderingContext2D, t: number, v: { x: number; w: number }, belly: boolean) => { const cut = CLOUD.y - 128; ctx.save(); ctx.beginPath(); ctx.rect(v.x - 20, belly ? cut - 400 : cut, v.w + 40, belly ? 400 : 300); ctx.clip(); drawCool(ctx, CLOUD, t, v.x, v.x + v.w); ctx.restore(); };
export const COAT_PIECE: PieceKind = { id: 'coat', start: (stage) => (stage.coat ? new CoatPiece(stage.coat, stage.coat.hunters.map((h) => { const x = (h.follows?.[1] ?? h.x) + HUNTER[h.who].w / 2; return stage.platforms.some((q) => q.x >= x - 2 && q.x < x + 16 && q.y < h.y - 60); }), stage.vines) : null) };
