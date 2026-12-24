/**
 * pieces/headPiece — THE HEAD on the piece hook (headRoll.ts has the rule; direct/lay.ts Beat.heads lays it): Pokey comes down on it and it opens one eye; from there his thumb
 * leans, and it goes that way on the NEXT floor. He trots on top by himself, whatever it does; a hop is his own hop, and it is under him when he comes down. A bar he does
 * not hop has him off: he sits, it waits, and has him up again (no heart). The view holds this floor and where the next one begins. Gray. `log` is the play written down.
 * TWO OF THEM: a hop with the thumb toward the other, near, is a hop over to it; the one he leaves rolls on by its own law. On one that lies in its bed, or sleeps on a landing, he is his own: he walks off, and
 * climbs back for the other. Out of the picture it shows in a round window at that edge.
 */
import type { PieceHost, PieceHurt, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import type { Platform } from '../types.ts';
import { sound } from '../audio.ts';
import { PHYS } from '../physics.ts';
import { drawBreath, drawHead, drawHeadWindow } from '../headArt.ts';
import { drawBar, drawBed, drawLamps, drawPlug, drawPost, drawTrap, drawWallFace, loadHeadRound } from '../headRoundArt.ts';
import { drawRoller, loadTwoHeads, SEAT, twoHeadsReady } from '../twoHeadsArt.ts';
import { drawHouse, drawHousePlain, houseHides, houseOf, loadHouse, type House } from '../houseStone.ts';
import type { WaterCover } from '../protoArt.ts';
import { HEAD_MOMENTS, headOpens } from '../headMoments.ts';
import { HEAD, Pair, shutOf, TWO, type Ball, type HeadEvent, type HeadLaid } from '../headRoll.ts';

/** (`done`: it has come to its end, and he is his own again: it is a stone to stand on; `over`: he is in a hop from one to the other) */
export type HeadOn = 'waits' | 'on' | 'hop' | 'over' | 'off' | 'up' | 'done';
export interface HeadLog { t: number; what: HeadEvent | 'on' | 'over' | 'bar' | 'home' | 'plug' | 'changes' | 'missed' | 'leaves'; k: number; /** which of the two (unset: the first) */ n?: 1 }
const NEAR = 700, WIDE = 84, TALL = 89, SNORE = 3.4;
interface Bit { x: number; y: number; vx: number; vy: number; s: number; t: number }
/** what is drawn of one, and heard */
interface Look { open: [number, number]; look: number; press: number; oh: number; rumble: number; snore: number; /** it has bumped its nose; it lies in its bed: how much of that is left (0..1) */ sorry: number; glad: number }
const plain = (): Look => ({ open: [0, 0], look: 0, press: 0, oh: 0, rumble: 0, snore: 0, sorry: 0, glad: 0 });

export class HeadPiece implements StagePiece {
  readonly kind = 'head'; readonly neverOnEasy = true;
  readonly layers: readonly PieceLayer[];
  pair: Pair;
  /** the one he rides, or rode last */
  who: 0 | 1 = 0;
  on: HeadOn = 'waits';
  readonly log: HeadLog[] = [];
  /** the house round it all */
  private readonly house?: House; private readonly its: readonly Platform[] = [];
  private readonly tops: Platform[];
  private readonly roofs: Platform[];
  private readonly plug?: Platform;
  private readonly traps: Platform[];
  private t = 0; private offT = 0; private sits = NaN; private from = { x: 0, y: 0 };
  readonly looks: [Look, Look] = [plain(), plain()];
  private free = false; private ran = 0; /** the one he has just hopped off (-1: none) */ private loose = -1; private away = 0; private cost = false; private lone = 0; private readonly gone: number[]; private readonly taken: [boolean, boolean] = [false, false];
  private bits: Bit[] = [];
  /** the bar of this floor: he is over it now; it is behind him, or has had him */
  private over = false; private met = -1; /** he has been shown how: he ducked under one */ private shown = false; /** each club on its rope: how far out it swings (rad), and how fast; it is held out while he is brought up again under it */
  private readonly swing = new Map<number, { a: number; v: number }>();

  constructor(readonly row: HeadLaid, platforms: readonly Platform[], private readonly easy: boolean) {
    loadTwoHeads(); loadHeadRound(); this.pair = new Pair(row, easy); this.layers = [...(row.house ? ['wall' as const] : []), 'world', 'front', ...(row.second ? ['screen' as const] : [])]; if (row.house) { loadHouse(); this.house = houseOf(row.house, row.path, row.end, platforms); this.its = platforms; }
    const at = (id?: number) => platforms.filter((p) => p.id === id);
    this.tops = [...at(row.id), ...at(row.id2)]; this.plug = at(row.plug)[0]; this.traps = (row.traps ?? []).flatMap(at); this.gone = this.traps.map(() => 0);
    this.roofs = platforms.filter((p) => !this.tops.includes(p) && p.id !== row.plug && p.type === 'solid' && !p.broken);
  }
  get ball(): Ball { return this.pair.balls[this.who]; }
  /** its eyes, as drawn */
  get look(): number { return this.looks[this.who].look; }
  private get riding(): boolean { return this.on === 'on' || this.on === 'hop'; }
  ducks(): boolean { return this.riding; }
  carries(): boolean { return this.riding || this.on === 'over' || this.on === 'up'; }
  /** head `n` lies still in its place at the bottom: whoever has a body for it takes it from there, once. From then on it is neither drawn nor moved here, and its top is no floor */
  takeHead(n: 0 | 1): { x: number; y: number; turn: number } | null {
    const b = this.pair.balls[n]; if (!b?.ended || this.taken[n]) return null; this.taken[n] = true; this.tops[n].broken = true; if (this.who === n && this.on !== 'waits') this.on = this.pair.two ? 'waits' : 'done'; return { x: b.x, y: b.y, turn: b.turn };
  }
  private say(what: HeadLog['what'], host: PieceHost, n: 0 | 1 = this.who) { this.log.push({ t: host.t, what, k: this.pair.balls[n].k, ...(n ? { n } : {}) }); }
  /** the floor he is on, on foot or on one of them */
  floorOf(y: number): number { if (this.riding || this.on === 'off' || this.on === 'up') return this.ball.k; const k = this.row.path.findIndex((f) => f.y >= y - 10); return k < 0 ? this.row.path.length : k; }
  /** how loud what happens to this one is to him: 1 under him, less by the way to it (0..1) */
  private near(b: Ball, host: PieceHost): number { return Math.max(0, 1 - Math.hypot(b.x - host.player.x, (b.y - host.player.y) * 0.8) / 1500); }

  step(dt: number, host: PieceHost) {
    const p = host.player, P = this.pair, lean = host.steer ?? 0, L = P.balls;
    this.t += dt; this.cost = false;
    // (no window gives them away before he has come to them)
    const f0 = this.row.path[0]; this.begun ||= this.on !== 'waits' || (Math.abs(p.x - f0.x) < NEAR && Math.abs(p.y - f0.y) < NEAR);
    for (const q of this.bits) { q.t += dt; q.vy += 900 * dt; q.x += q.vx * dt; q.y += q.vy * dt; }
    while (this.bits.length && this.bits[0].t > 0.8) this.bits.shift();
    for (const q of this.looks) { q.press = Math.max(0, q.press - dt * 4.5); q.oh = Math.max(0, q.oh - dt * 1.6); q.sorry = Math.max(0, q.sorry - dt * 0.55); q.glad = Math.max(0, q.glad - dt * 0.6); }

    // is he on it: he has come down on its top; or a hop has left it
    const stands = p.grounded && host.standingOnId === this.tops[this.who].id;
    if (this.on === 'waits') this.waits(host);
    else if (this.on === 'on' && p.vy < -60) this.on = 'hop';
    else if (this.on === 'hop' && p.vy >= 0 && (stands || p.y >= this.ball.top - 2)) { this.on = 'on'; this.looks[this.who].press = Math.max(this.looks[this.who].press, 0.35); }
    if (P.two && this.on === 'hop') this.hops(lean, host);
    if (this.on === 'over') this.goesOver(host);

    const b = this.ball, xs = L.map((q) => q.x), riding = this.riding;
    if (b.ended && this.on === 'on' && (this.offT += dt) > 0.7) this.on = P.two ? 'waits' : 'done';
    // (in its bed it stays, and he is his own)
    if (b.bed && this.riding) { this.on = 'waits'; this.say('leaves', host); }
    // (the thumb that ran him onto it is no lean yet: it sleeps till he lets go and leans, or has leaned on for a second)
    if (!lean || this.ran > 1) this.free = true; else if (riding) this.ran += dt;
    for (const { n, what } of P.step(dt, this.on === 'waits' || this.on === 'done' || this.on === 'over' ? -1 : this.who, riding && this.free ? lean : 0, this.on === 'off' || this.on === 'up', this.floorOf(p.y))) this.happens(n, what, host);
    // (out goes the stopper, stone by stone)
    if (this.plug && !this.plug.broken) for (const q of L) if (!this.plug.broken && q.k === 0 && (q.x - this.row.path[0].x) * this.row.path[0].way + HEAD.r > HEAD.open - 8) { this.plug.broken = true; this.say('plug', host); host.shake(0.3); sound.playCrumble(); for (let y = 0; y < HEAD.plug.high; y += 60) this.dust(this.plug.x + HEAD.plug.wide / 2, this.plug.y + y + 60, 3); }
    P.landings.forEach((l, i) => { if (l.open) this.gone[i] = Math.min(1, this.gone[i] + dt * 3.2); });
    L.forEach((q, n) => {
      this.settles(q, dt); this.tops[n].x = q.x - WIDE / 2; this.tops[n].y = q.top; const w = this.looks[n], mine = n === this.who && this.on !== 'waits' && this.on !== 'done';
      // (the round one rolls evenly; the other in threes)
      w.rumble -= Math.abs(q.x - xs[n]);
      if (w.rumble < 0 && !q.air && Math.abs(q.vx) > 40) { const loud = mine ? 1 : this.near(q, host) * 0.8; w.rumble = n ? 45 : 52; if (n) this.beat = (this.beat + 1) % 3; if (loud > 0.1) sound.playLand((n ? (this.beat ? 0.1 : 0.2) : 0.14) * loud); }
      if (P.two && q.after && q.edge) { if ((w.snore += dt) > 2.2) { w.snore = 0; w.oh = 1; sound.playHeadCall(n as 0 | 1, Math.max(0.35, this.near(q, host))); } }
      else if (P.two && q.asleep && (w.snore += dt) > SNORE) { w.snore = n * 0.7; if (!this.taken[n]) sound.playHeadSnore(n as 0 | 1, this.near(q, host) * 0.8); }
    });

    // and he with it: the engine's own step has him over its middle, whatever it does under him
    if (riding && this.riding) {
      if (this.on === 'on') { p.y = b.top; p.vy = 0; p.grounded = true; } else this.roof(p);
      const vx = (b.x - xs[this.who]) / dt; p.vx = Math.abs(vx) < 12 ? 0 : vx; p.x = b.x - p.vx * dt;
      if (lean) p.facing = lean > 0 ? 1 : -1; else if (b.vx) p.facing = b.vx > 0 ? 1 : -1;
      this.bar(host);
    } else if (this.on === 'off') {
      this.offT += dt;
      if (p.grounded) { p.vx = 0; p.x = this.sits = Number.isNaN(this.sits) ? p.x : this.sits; }
      if (this.offT > HEAD.sits) { this.on = 'up'; this.offT = 0; this.from = { x: p.x, y: p.y }; sound.playKnock(); }
    } else if (this.on === 'up') {
      this.offT += dt; const u = Math.min(1, this.offT / HEAD.up);
      p.x = this.from.x + (b.x - this.from.x) * u; p.y = this.from.y + (b.top - this.from.y) * u - 54 * Math.sin(u * Math.PI); p.vx = p.vy = 0; p.grounded = false;
      if (u >= 1) { this.mount(host, this.who); this.say('home', host); }
    }
    for (const [k, q] of this.swing) { const out = k === this.met && (this.on === 'off' || this.on === 'up'); q.v += ((out ? Math.sign(q.a || 1) * 1.25 : 0) - q.a) * 26 * dt; q.v *= Math.exp(-dt * (out ? 6 : 1.6)); q.a += q.v * dt; }
    // their eyes: one opens as he comes down on it; both, once he has leaned; and they go where he leans at once
    const blink = this.t % HEAD.blink < 0.14;
    L.forEach((q, n) => {
      const w = this.looks[n], mine = n === this.who && this.on !== 'waits' && this.on !== 'done', shut = blink || q.bed || q.ended || q.asleep, want = q.asks ? [blink ? 0 : 0.5, blink ? 0 : 0.5] : q.asleep && mine ? [this.t % 5 < 1.6 ? 0.55 : 0, 0] : !P.two && (this.on === 'waits' || this.on === 'done') ? [0, 0] : [shut ? 0 : 1, shut ? 0 : 1];
      for (const i of [0, 1]) w.open[i] += (want[i] - w.open[i]) * Math.min(1, dt * (blink ? 30 : 9)); const to = q.friend !== null ? Math.sign(q.friend - q.x) : q.asks ? (this.t % 2.4 < 1.2 ? 1 : -1) : q.look; // (which way? it looks to the one side and to the other)
      w.look += (to - w.look) * Math.min(1, dt * 16);
    });
    if (P.two && this.riding && P.missed(this.who)) this.looks[this.who].sorry = Math.max(0.5, this.looks[this.who].sorry);
    if (P.two) this.alone(dt, host);
    if (!P.two) { if (Math.abs(p.y - b.y) < 900) this.view(host, b.k + (b.air ? 1 : 0), b.x, b.top, b.ended); }
    // (both are taken: the view is no longer this piece's; ENG-STEPFOOT. And not before he has come to them: it drew the picture to the first one from the hall, 5000 px away, and he stood at its edge)
    else if (this.begun && !(this.taken[0] && this.taken[1])) { const k = this.floorOf(p.y), up = this.riding || this.on === 'off' || this.on === 'up'; this.view(host, up && b.air ? k + 1 : k, p.x, up ? b.top : p.y - 40, k >= this.row.path.length); }
  }
  private beat = 0; private begun = false;
  /** what one of them has just done: heard, felt, and written down */
  private happens(n: 0 | 1, e: HeadEvent, host: PieceHost) {
    const b = this.pair.balls[n], w = this.looks[n], mine = n === this.who && this.on !== 'waits', loud = mine ? 1 : this.near(b, host) * 0.8; this.say(e, host, n);
    if (e === 'lean') sound.playStoneHears();
    else if (e === 'land') { w.press = 1; w.oh = 0.8; if (mine) { this.over = false; host.shake(0.2); if (b.stun <= 0) host.moment?.(HEAD_MOMENTS.heard); } if (loud > 0.3) sound.playKnock(); this.dust(b.x, b.y + HEAD.r, 8); }
    else if (e === 'bump') { w.press = 0.6; w.oh = 1; w.sorry = 1; if (mine) { host.shake(0.16); host.moment?.(HEAD_MOMENTS.wrong); } sound.playLand(loud); this.dust(b.x + b.dir * HEAD.r, b.y + 10, 5); }
    else if (e === 'meet') { for (const q of this.looks) { q.press = 0.6; q.oh = 1; } if (loud > 0.3) host.shake(0.2); sound.playLand(loud); this.dust((this.pair.balls[0].x + this.pair.balls[1].x) / 2, b.y + 10, 6); host.moment?.(HEAD_MOMENTS.met); }
    else if (e === 'goes' || e === 'turns') { if (loud > 0.4) sound.playStoneMoves(0.5 + 0.4 * loud); }
    else if (e === 'bed') { w.press = 0.8; w.glad = 1; host.shake(0.12); sound.playStoneHears(); this.dust(b.x, b.y + HEAD.r, 4); }
    else if (e === 'asks') sound.playHeadCall(n, loud * 0.5);
    else if (e === 'after') { w.oh = 1; if (loud > 0.15) sound.playHeadCall(n, loud); }
    else if (e === 'eye') sound.playStoneMoves(0.35);
    else if (e === 'yawn') { sound.playStoneSigh(); host.shake(0.2); if ((this.pair.landings.find((l) => l.k === b.k)?.misses ?? 0) >= 2) host.moment?.(HEAD_MOMENTS.missed); }
    else if (e === 'opens') { const i = this.pair.landings.findIndex((l) => l.k === b.k), f = this.row.path[b.k]; if (this.traps[i]) this.traps[i].broken = true; host.shake(0.35); sound.playCrumble(); this.dust(f.land!.rest, f.y + 20, 9); host.moment?.(headOpens(i)); }
  }
  /** on a landing, three seconds, and the other is nowhere near */
  private alone(dt: number, host: PieceHost) {
    const k = this.floorOf(host.player.y), here = this.pair.balls.filter((q) => q.k === k || (q.air && q.k === k - 1)), L = this.pair.landings.find((l) => l.k === k && !l.open);
    this.lone = L && here.length === 1 ? this.lone + dt : 0; if (this.lone > 3) host.moment?.(HEAD_MOMENTS.one);
  }
  /** he is on neither: whichever he comes down on takes him; near one that sleeps he is brought over its middle */
  private waits(host: PieceHost) {
    const p = host.player, L = this.pair.balls; if (p.climbing) return;
    // (he has hopped off one: clear of it, not down on it again)
    if (this.loose >= 0 && !p.grounded && this.away) { const b = L[this.loose], d = (p.x - b.x) * this.away; if (d < WIDE / 2 + 26) p.vx = this.away * Math.max(TWO.off, Math.abs(b.vx) + 90); else this.away = 0; }
    if (p.grounded) this.loose = -1; // (down again, on the floor or on the same one: then he is on it as before)
    for (const b of L) {
      if (b.bed || b.ended || this.taken[b.n]) continue;
      if ((p.grounded && host.standingOnId === this.tops[b.n].id && this.loose !== b.n) || (this.loose !== b.n && Math.abs(p.x - b.x) < WIDE / 2 + 12 && p.vy >= 0 && !p.grounded && p.y > b.top - 4 && p.y < b.top + 40)) { sound.playStoneHears(); this.free = false; this.ran = 0; this.mount(host, b.n); return; }
    }
    if (p.grounded || p.vy < 0) return;
    // (not from over the floor it lies under: from there he comes down beside it first)
    let best: Ball | null = null; for (const b of L) if (this.loose !== b.n && (b.k === 0 || p.y - TALL > this.row.path[b.k - 1].y + HEAD.slab) && !b.bed && !b.ended && b.top > p.y && b.top - p.y < 500 && Math.abs(b.x - p.x) < (b.asleep ? HEAD.draw.near : TWO.over / 2) && (!best || Math.abs(b.x - p.x) < Math.abs(best.x - p.x))) best = b;
    if (best) this.aims(best, p, HEAD.draw.most);
  }
  /** across so that he is over its middle as his feet are at its top (the way of every platform he is meant to land on) */
  private aims(b: Ball, p: PieceHost['player'], most: number) {
    const rise = p.vy < 0 ? -p.vy / PHYS.gravUp : 0, h = b.top - p.y + (p.vy < 0 ? (p.vy * p.vy) / (2 * PHYS.gravUp) : 0), v = Math.max(0, p.vy), g = PHYS.gravDown; if (h <= 0) return;
    const t = Math.max(1 / 30, rise + (Math.sqrt(v * v + 2 * g * h) - v) / g); p.vx = Math.max(-most, Math.min(most, (b.x + b.vx * t - p.x) / t));
  }
  /** a hop with his thumb toward the other, near and on this floor: over to it, and that is no word. A hop off the one he is on, on a landing, with the other left up there: he is his own, and can go for it */
  private hops(lean: number, host: PieceHost) {
    const b = this.ball, o = this.pair.balls[1 - this.who], p = host.player; if (!lean || p.vy >= 0) return;
    if (!b.air && !o.air && o.k === b.k && !o.bed && !o.ended && !this.taken[o.n] && (o.x - b.x) * lean > 0 && Math.abs(o.x - b.x) <= TWO.over) { this.on = 'over'; b.unsay(TWO.took); this.over = false; this.met = this.met === b.k ? b.k : -1; return; }
    if (b.land && o.k !== b.k && !b.air && b.hole === null) b.unsay(TWO.took, true);
    if (b.land && o.k < b.k && !b.air && b.hole === null) { this.on = 'waits'; this.loose = this.who; this.away = lean; this.say('leaves', host); }
  }
  private goesOver(host: PieceHost) {
    const p = host.player, n = (1 - this.who) as 0 | 1, o = this.pair.balls[n]; this.roof(p); this.aims(o, p, HEAD.draw.most + Math.abs(o.vx));
    if (p.vy >= 0 && ((p.grounded && host.standingOnId === this.tops[n].id) || (Math.abs(p.x - o.x) < WIDE / 2 + 12 && p.y > o.top - 4 && p.y < o.top + 40))) { sound.playStoneHears(); this.free = false; this.ran = 0; this.mount(host, n); this.say('changes', host); return; }
    // (or on the one he came from: nothing has happened)
    if (p.grounded && host.standingOnId === this.tops[this.who].id) { this.mount(host, this.who); return; }
    // (down between the two: a heart on Normal, if both were on the move; and he stands on the floor)
    if (p.grounded) { this.on = 'waits'; this.loose = -1; this.say('missed', host); this.cost = !this.easy && this.pair.balls.every((q) => !q.resting); }
  }
  hurts(host: PieceHost): PieceHurt | null { return this.cost ? { amount: 1, fromX: host.player.x, hold: true } : null; }
  /** (a floor over him is a roof) */
  private roof(p: PieceHost['player']) { if (p.vy < 0) for (const q of this.roofs) if (p.x > q.x - 8 && p.x < q.x + q.width + 8 && q.y < p.y - TALL && q.y + q.height > p.y - TALL - 8) { p.vy = 0; break; } }
  private mount(host: PieceHost, n: 0 | 1) { this.who = n; this.on = 'on'; this.offT = 0; this.looks[n].press = 0.5; this.say('on', host); const p = host.player; p.y = this.ball.top; p.vy = 0; p.grounded = true; }
  /** THE CLUB that hangs over this floor's open way, on its rope: the head goes under it, and he ducks (his thumb down, as under the slide's low beam), or hops, and it swings away before him. The first one he
   *  ever meets he ducks by himself, thumb or none: so he has seen how, where it hangs. Whoever does nothing is off, no heart; it has swung out, and hangs there till he is up again and past (READ-1: "now it doesn't?") */
  private bar(host: PieceHost) {
    const b = this.ball, f = this.row.path[b.k], p = host.player;
    this.ducksNow = false; if (b.air || !f?.bar || this.met === b.k) return;
    const x = f.x + f.way * f.bar, d = Math.abs(b.x - x), way = Math.sign(b.vx || 1), push = (v: number) => { const q = this.swing.get(b.k) ?? { a: 0, v: 0 }; q.v += way * v; this.swing.set(b.k, q); };
    this.ducksNow = !this.shown && this.on === 'on' && d < HEAD.bar.shows;
    if (d < HEAD.bar.near) {
      const under = this.on === 'on' && (p.ducking || this.ducksNow);
      if (under || b.top - p.y >= HEAD.bar.feet) { if (!this.over) push(under ? 1.6 : 4); this.over = true; return; }
      if (this.over) return;
      push(9); this.met = b.k; this.on = 'off'; this.offT = 0; this.sits = NaN; this.looks[this.who].oh = 1; p.vx = -way * HEAD.off.x; p.vy = -HEAD.off.y; p.x -= way * 16; p.grounded = false; host.shake(0.2); sound.playKnock(); this.say('bar', host);
    } else if (this.over) { this.over = false; this.shown = true; this.met = b.k; this.say('over', host); }
  }
  /** (the backdrop is not drawn where the house hides it: houseStone.ts houseHides. Never `floors`: that takes the soft dark round the screen's edge away too, and it would come and go with every window) */
  private hides(host: PieceHost) { const v = host.view; return this.house ? houseHides(this.house, [v.x - 4, v.x + v.w + 4, v.y - 4, v.y + v.h + 4]) : null; }
  covers(host: PieceHost, out: WaterCover[]) { const v = host.view, q = this.hides(host); if (q) out.push({ x0: v.x - 60, x1: v.x + v.w + 60, top: q.to === Infinity ? v.y - 60 : q.to, foot: Infinity }); }
  coversTo(host: PieceHost): number | undefined { const q = this.hides(host); return q && q.from !== Infinity ? q.from : undefined; }
  private ducksNow = false;
  ducksHim(): boolean { return this.ducksNow && this.riding; }
  private dust(x: number, y: number, n: number) { for (let i = 0; i < n; i++) this.bits.push({ x: x + (i - n / 2) * 15, y: y - 3, vx: (i - n / 2) * 46, vy: -90 - (i % 3) * 55, s: 5 + (i % 3) * 3, t: 0 }); }
  /** this floor whole, and where it comes down on the next one: if that one goes back, its open end is in the picture; if it goes on, its lamps run out of it that way. A landing: both its beds */
  private view(host: PieceHost, at: number, x: number, top: number, ended: boolean) {
    const v = host.view, f = this.row.path[Math.min(at, this.row.path.length - 1)], foot = top + 2 * HEAD.r;
    if (ended) { const h = this.row.homes; host.frame(h ? { x0: Math.max(Math.min(...h) - 90, x - 420), x1: Math.min(Math.max(...h) + 90, x + 420), y0: top - 130, y1: foot + 60 } : { x0: x - 160, x1: x + 380, y0: top - 130, y1: foot + 60 }); return; }
    // (who waits on the floor over a landing to be fetched is in the picture too)
    // (both beds clear of the drawn buttons in the lower corners: sideways between the two of them, upright over them)
    if (f.land) {
      const up = this.pair.balls.some((q) => q.after && q.k === at - 1), [lo, hi] = [Math.min(...f.land.beds), Math.max(...f.land.beds)], tall = v.h > v.w, side = tall ? 100 : (hi - lo + 190) * 0.36 + 95;
      host.frame({ x0: Math.min(lo - side, f.x - 100), x1: Math.max(hi + side, f.x + 100), y0: Math.min(top - 120, up ? this.row.path[at - 1].y - 2 * HEAD.r - 24 : f.y - (f.land.eyes ? 320 : 250)), y1: f.y + (tall ? (0.3 * v.h) / v.zoom : 70), wide: 2 }); return;
    }
    const a = f.x - f.way * (shutOf(f) + 20), c = f.x + f.way * (HEAD.open + HEAD.past + HEAD.r); host.frame({ x0: Math.min(a, c), x1: Math.max(a, c), y0: top - 120, y1: foot + (v.h > v.w ? 480 : 345) });
  }
  respawn(host?: PieceHost) {
    const k = this.pair.two && host ? this.floorOfFlag(host.player.y) : 0; this.free = false; this.ran = 0; this.loose = -1; this.on = 'waits'; this.met = -1; this.over = false; this.shown = false; this.swing.clear(); this.who = 0; this.taken[0] = this.taken[1] = false;
    if (k > 0) this.pair.putBack(k); else { this.pair = new Pair(this.row, this.easy); if (this.plug) this.plug.broken = false; }
    this.pair.landings.forEach((l, i) => { if (l.open) return; this.gone[i] = 0; if (this.traps[i]) this.traps[i].broken = false; });
    this.pair.balls.forEach((q, n) => { this.tops[n].broken = false; this.tops[n].x = q.x - WIDE / 2; this.tops[n].y = q.top; });
  }
  private floorOfFlag(y: number): number { const k = this.row.path.findIndex((f) => f.y >= y - 10); return k < 0 ? this.row.path.length - 1 : k; }

  /** the one he is not on, while it is out of the picture: at which edge of it, and how high (world px from the view's top: the 'screen' layer is drawn in those, zoom and all) */
  behind(v: PieceHost['view']): Array<{ n: 0 | 1; side: -1 | 1; y: number }> {
    // (nor where the ride is nowhere near: back in a hall before it, or past it)
    if (!this.pair.two || !this.begun || !this.row.path.some((f) => f.x > v.x - 900 && f.x < v.x + v.w + 900)) return []; const a = v.x, b = v.x + v.w, c = v.y, d = v.y + v.h, low = v.h > v.w ? 150 : 116; // (under the signs at the top; and sideways clear of the thumbs' corners, where the drawn buttons are)
    return this.pair.balls.filter((q) => (q.n !== this.who || !this.riding) && !q.bed && !q.ended && (q.x < a - 20 || q.x > b + 20 || q.y < c - 20 || q.y > d + 20)).map((q) => ({ n: q.n, side: q.x < (a + b) / 2 ? -1 : 1, y: Math.max(low / v.zoom, Math.min(v.h > v.w ? v.h - 120 / v.zoom : v.h * 0.5, q.y - v.y)) }));
  }
  /** the three-cornered one rocks to rest as it lies down: in its bed with a corner down, on a floor on its flat side (only how it looks: it is 128 high however it lies) */
  private settles(q: Ball, dt: number) {
    if (!q.n || !q.resting || q.glide || q.vx) return; const third = (2 * Math.PI) / 3, to = q.bed ? SEAT[1] : 0; q.turn += ((((to - q.turn) % third) + 1.5 * third) % third - third / 2) * Math.min(1, dt * 7);
  }
  /** one of them: painted, or, till its picture is in, gray; `plain`: in its window */
  private one(ctx: CanvasRenderingContext2D, n: 0 | 1, x: number, y: number, turn: number, w: Look, plain = false) {
    if (!twoHeadsReady()) { drawHead(ctx, x, y, turn, w.open, w.look, plain ? 0 : w.press, plain ? 0 : w.oh, n); return; }
    drawRoller(ctx, n, x, y, turn, { open: w.open, look: w.look, press: plain ? 0 : w.press, oh: w.oh > 0.6 ? w.oh : 0, sorry: w.oh > 0.6 ? 0 : Math.min(1, w.sorry * 2), glad: w.glad });
  }
  draw(ctx: CanvasRenderingContext2D, layer: PieceLayer, host: PieceHost) {
    // (on 'wall', behind the flags: on 'back' it hid all three of the ride's; the lead's play and thingsee, 12-24, as 7-2's old wall had)
    if (layer === 'wall') { const v = host.view; if (this.house && !drawHouse(ctx, this.house, [v.x - 4, v.x + v.w + 4, v.y - 4, v.y + v.h + 4])) drawHousePlain(ctx, this.its); return; }
    loadTwoHeads(); loadHeadRound();
    const b = this.ball, v = host.view, y0 = v.y - 200, y1 = v.y + v.h / v.zoom + 300, P = this.pair, sees = (y: number, x?: number) => y >= y0 && y <= y1 && (x === undefined || (x > v.x - 760 && x < v.x + v.w / v.zoom + 760)); // (nor what is far to a side: the whole house was drawn from the hall)
    if (layer === 'screen') { for (const q of this.behind(v)) { const o = P.balls[q.n], w = this.looks[q.n]; drawHeadWindow(ctx, q.side < 0 ? 40 / v.zoom : v.w - 40 / v.zoom, q.y, 1 / v.zoom, q.side, () => this.one(ctx, q.n, 0, 0, o.turn, w, true), o.asleep, this.t + q.n); } return; }
    if (layer === 'world') {
      const far = v.zoom < 0.4; // (the last look over the whole house: twoBodiesPiece.ts)
      this.row.path.forEach((f, k) => {
        if (!sees(f.y, f.x)) return; const up = (k ? f.y - this.row.path[k - 1].y : 300) - HEAD.slab;
        if (!f.land) { drawPost(ctx, f.x - f.way * (shutOf(f) + HEAD.r + 15), f.y, up, far); drawLamps(ctx, f.x, f.y, f.way, k - b.k, this.t, far); return; }
        const i = P.landings.findIndex((l) => l.k === k), l = P.landings[i], mid = (f.land.beds[0] + f.land.beds[1]) / 2, half = Math.abs(f.land.beds[0] - f.land.beds[1]) / 2 + HEAD.r + 38; for (const s of [-1, 1]) drawPost(ctx, mid + s * half, f.y, up, far);
        const turned = f.land.beds[0] > f.land.beds[1]; if (f.land.eyes) drawWallFace(ctx, f.land.rest, f.y, l.eyes, turned, l.yawn, this.gone[i], Math.max(-1, Math.min(1, (host.player.x - f.land.rest) / 200)), this.t);
        drawTrap(ctx, f.land.rest, f.y, turned, TWO.hole, HEAD.slab, this.gone[i]); f.land.beds.forEach((x, n) => { const q = P.balls[n]; drawBed(ctx, x, f.y, n as 0 | 1, !l.open && !q.bed && q.k === k ? 0.6 + 0.4 * Math.sin(this.t * 4) : 0, q.bed && q.k === k && !this.taken[n] ? 'back' : 'whole'); });
      });
      if (this.row.hollow !== undefined && sees(this.row.path[0].y, this.row.path[0].x)) { drawBed(ctx, this.row.path[0].x, this.row.path[0].y, 0, 0, !P.balls[0].k && P.balls[0].asleep ? 'back' : 'whole'); drawBed(ctx, this.row.hollow, this.row.path[0].y, 1, 0); }
      if (this.plug && !this.plug.broken) drawPlug(ctx, this.plug.x, this.plug.y, HEAD.plug.wide, HEAD.plug.high);
      // (the one he is on last: it goes in front as they roll round each other)
      for (const q of [...P.balls].sort((c, d) => Number(c.n === this.who) - Number(d.n === this.who))) if (!this.taken[q.n] && sees(q.y, q.x)) { const w = this.looks[q.n]; this.one(ctx, q.n, q.x, q.y, q.turn, w); if (q.out >= 0 && !q.ended) drawBreath(ctx, q.x, q.y, q.out, q.look || 1); if (q.bed || (this.row.hollow !== undefined && !q.n && !q.k && q.asleep)) drawBed(ctx, q.x, q.floor().y, q.n, 0, 'front'); }
      return;
    }
    this.row.path.forEach((f, k) => { if (f.bar && sees(f.y, f.x)) { const x = f.x + f.way * f.bar, from = k ? this.row.path[k - 1].y + HEAD.slab : f.y - 300; ctx.save(); ctx.translate(x, from); ctx.rotate(-(this.swing.get(k)?.a ?? 0)); drawBar(ctx, 0, f.y - 2 * HEAD.r - HEAD.bar.gap - 19 - from, 0); ctx.restore(); } });
    ctx.fillStyle = '#b9b9c1'; for (const q of this.bits) { ctx.globalAlpha = Math.max(0, 1 - q.t / 0.8); ctx.fillRect(q.x - q.s / 2, q.y - q.s / 2, q.s, q.s); } ctx.globalAlpha = 1;
  }
}
export const HEAD_PIECE: PieceKind = { id: 'head', start: (stage, host) => (stage.heads?.length ? new HeadPiece(stage.heads[0], stage.platforms, host.easy) : null) };
