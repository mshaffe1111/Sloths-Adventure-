/**
 * pieces/copyHandPiece — THE GIANT WHOSE HAND DOES WHAT HE DID (copyHand.ts; SCOUT-W7's w7-10-minute.txt; ENG-W7DIG), only the minute before the fight: it hurts nobody, nothing is won and
 * nothing lost. Its breath is seen three ways on the frame he does something: one finger goes up, the eyes go wide, his print glows on the floor and burns down in exactly one breath; and it
 * is heard (audio/stoneBreath.ts, ENG-W6MUD's): one breath in, however many things he does in it, out as the last of them lands. NAMED STAND-INS, code-drawn, for a gray toy.
 */
import { sound } from '../audio.ts';
import { drawHallSides } from '../hallSides.ts';
import { golemBack, golemBody, golemFloor, golemHead, golemThing, golemVine, loadGolem, type GolemLook } from '../golemStone.ts';
import { breathNow } from '../faceStone.ts';
import { askIdle } from '../heroClips.ts';
import { COPY, CopyHand, type CopyRow } from '../copyHand.ts';
import { loadGolemHand, paintedArm, paintedHand } from '../golemHandArt.ts';
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';

const C = { hall: '#2b2f38', post: '#323742', far: '#525966', body: '#5d6470', brow: '#6d7582', ink: '#3a3f49', dark: '#23262d', eye: '#ffd98a', glint: '#fff6dc', floor: '#777f8c', edge: '#9aa2ae', slab: '#a0a8b4', hand: '#8b93a0', arm: '#737c89', arm2: '#5c6470', moss: '#6f8069', dust: '#b9b09a', vine: '#7f9468', leaf: '#94ab78' } as const;
/** one voice, whatever he does in it */
const VOICE = 'golem';
interface Dust { x: number; y: number; vx: number; vy: number; t: number; r: number }
/** a small random of its own: the same dust every time */
const some = (n: number) => { const q = Math.sin(n * 91.7) * 43758.5; return q - Math.floor(q); };

type Path = ReadonlyArray<readonly [number, number]>;
/** a line through points, and one with a dark rim */
const pens = (ctx: CanvasRenderingContext2D) => {
  const line = (p: Path, w: number, c: string) => { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); p.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke(); };
  return { line, both: (p: Path, w: number, c: string) => { line(p, w + 4, C.ink); line(p, w, c); } };
};

export class CopyHandPiece implements StagePiece {
  readonly kind = 'copyHand';
  readonly layers: readonly PieceLayer[] = ['world', 'front'];
  /** (its hall is the whole picture) */
  readonly paintsOver = 'world' as const;
  get limp() { return this.it.rolled > 1e-9; }
  /** its breath is heard (the toy's switch) */
  static breathes = true;
  /** the sheet's open question, for the toy: a hop is remembered where he took off */
  static off = false;
  readonly it: CopyHand;
  /** eyes wide (0..1), the hall shaking (px), the word over his head (s) */
  private wide = 0;
  private jolt = 0;
  private oof = 0;
  private roll = { vx: 0, up: false };
  private dust: Dust[] = [];
  /** the hand: where it was, which way its last stroke went, which way it faced and how long it is still turning (s) */
  private was = 0;
  private stroke = 0;
  private faced: 1 | -1 = -1;
  private turning = 0;
  private seed = 1;
  /** what was done and what came of it, for the play log: [s, what] */
  readonly told: Array<{ t: number; what: string }> = [];

  /** what one stands on in the room besides its floor: whatever low thing lies on it, as long as it is whole */
  private readonly low: PieceHost['platforms'];
  private ground(x: number) { return this.low.reduce((a, q) => (!q.broken && x >= q.x && x <= q.x + q.width ? Math.min(a, q.y) : a), this.row.floor); }

  constructor(private readonly row: CopyRow, easy: boolean, host: PieceHost) {
    loadGolemHand('awake');
    sound.warmVoices(['Stone Idol Golem']); // (he says 'mm' as he wakes, and laughs)
    this.low = host.platforms.filter((q) => q.type === 'solid' && q.y > row.floor - 60 && q.y < row.floor && q.x + q.width > row.x0 && q.x < row.x1);
    this.it = new CopyHand(row, breathNow(easy), (x) => this.ground(x), CopyHandPiece.off);
  }

  step(dt: number, host: PieceHost) {
    const p = host.player, it = this.it, ev = it.step(dt, { x: p.x, y: p.y, facing: p.facing, grounded: p.grounded, climbing: !!p.climbing, vy: p.vy, swings: host.swings ?? 0 });
    this.wide = Math.max(0, this.wide - dt * 0.8);
    this.jolt = Math.max(0, this.jolt - dt * 22);
    this.oof = Math.max(0, this.oof - dt);
    // (the giant's belly, on the side Pokey is not: he would stand before it)
    { const { k, lift } = this.sized(host), R = this.row, mid = (R.x0 + R.x1) / 2; it.belly.y = R.floor - 92 * k - lift * 0.45; if (it.hand.act !== 'scratch') it.belly.x = mid + (p.x < mid ? 1 : -1) * 78; }
    for (const e of ev) {
      if (e.what === 'itches') { askIdle('belly-scratch', host.t); this.told.push({ t: it.t, what: 'he scratches' }); continue; }
      if (e.what === 'scratches') { sound.playCrumble(); this.told.push({ t: it.t, what: 'the hand scratches' }); continue; }
      if (e.what === 'heard') { this.wide = 1; this.told.push({ t: it.t, what: e.k }); }
      else if (e.what === 'landed') this.lands(e, host);
    }
    // THE BREATH: in, on its clock, till a tenth of a second before the next thing lands; done two things close together, it goes on and never begins over
    const q = it.todo[0];
    if (q && CopyHandPiece.breathes) sound.breathIn(VOICE, 1 - (q.at - it.t) / it.breath, q.at - it.t, 0);
    // (it scratches: dust comes down out of him at every stroke)
    if (it.hand.act === 'scratch' && it.hand.k >= 1) { const way = Math.sign(it.hand.x - this.was); if (way && way !== this.stroke) { this.stroke = way; sound.playStep(); for (let k = 0; k < 5; k++) { const s = this.seed++; this.dust.push({ x: it.hand.x + (some(s) - 0.5) * 70, y: it.hand.y + 20 + some(s + 0.3) * 18, vx: way * -30 * some(s + 0.6), vy: 20 + 60 * some(s + 0.8), t: 0.9, r: 2.5 + some(s + 0.2) * 3 }); } } }
    // (and it turns after him as he turned)
    if (it.hand.f !== this.faced) { this.faced = it.hand.f; this.turning = 0.2; }
    this.turning = Math.max(0, this.turning - dt);
    this.was = it.hand.x;
    // (on his back he goes where he was sent, and his thumb does nothing)
    if (this.limp) {
      if (this.roll.up) { this.roll.up = false; host.toss?.(430, this.roll.vx); p.isDoubleJumping = true; p.somersaultAngle = 0; }
      p.vx = p.grounded && it.rolled < COPY.roll - 0.15 ? 0 : this.roll.vx;
      if (p.grounded && it.rolled < COPY.roll - 0.15) p.ducking = true;
    }
    for (const d of this.dust) { d.t -= dt; d.x += d.vx * dt; d.vy += 700 * dt; d.y += d.vy * dt; if (d.y > this.row.floor - 3) { d.y = this.row.floor - 3; d.vy *= -0.2; d.vx *= 0.5; } }
    if (this.dust.length) this.dust = this.dust.filter((d) => d.t > 0);
  }
  private lands(e: { k: 'hop' | 'punch'; x: number; y: number; f: 1 | -1; hit: boolean; more: boolean }, host: PieceHost) {
    const R = this.row, hop = e.k === 'hop', p = host.player;
    this.told.push({ t: this.it.t, what: `the hand ${hop ? 'hops' : 'punches'}` });
    if (CopyHandPiece.breathes && !e.more) sound.breathOut(VOICE, 0);
    // (a hop shakes all of the hall, and it comes down out of the roof: more than anything he can do)
    host.shake(hop ? 0.75 : 0.3);
    this.jolt = hop ? 13 : 5;
    sound.playKnock();
    if (hop) { sound.playLand(1); sound.playCrumble(); } else sound.playHitImpact(true);
    const puff = (n: number, make: (k: number) => Dust) => { for (let k = 0; k < n; k++) this.dust.push(make(k)); };
    if (hop) {
      puff(10, (k) => ({ x: e.x + (k - 4.5) * 11, y: e.y - 5, vx: (k - 4.5) * 46, vy: -90 - 60 * (k % 3), t: 0.8, r: 5 }));
      puff(22, () => { const s = this.seed++; return { x: R.x0 + some(s) * (R.x1 - R.x0), y: R.floor - 620 + some(s + 0.4) * 260, vx: 0, vy: 40 + some(s + 0.7) * 160, t: 1.5, r: 2.5 + some(s + 0.2) * 4 }; });
    } else puff(6, (k) => ({ x: e.x + e.f * 34, y: e.y - 44, vx: e.f * (40 + 24 * k), vy: -70 + 34 * k, t: 0.5, r: 4 }));
    if (e.hit) {
      const away = p.x < e.x || e.x > R.x1 - 100 ? -1 : 1, to = p.x + away * 110 < R.x0 + 30 ? 1 : p.x + away * 110 > R.x1 - 30 ? -1 : away;
      this.tumble(to);
      this.told.push({ t: this.it.t, what: 'Oof!' });
    }
  }
  /** on his back, that way: under the hand, or by whatever a fight throws at him (DIRECT-65's wave). It costs nothing, and what he does meanwhile is no doing of his */
  tumble(way: 1 | -1, vx = 200) {
    this.it.throws();
    this.roll = { vx: way * vx, up: true };
    this.oof = 1.2;
    sound.playHitImpact(false);
  }
  /** WHAT LIES ON THE FLOOR IS WALKED UP ON, not hopped on: low things let him through at their sides, so his feet are set on the one he walks into, and the engine's floors hold him there (DIRECT-65) */
  rock(host: PieceHost) {
    const p = host.player, F = this.row.floor;
    if (p.climbing || p.vy < 0 || p.y <= F - 60 || p.y > F + 12) return;
    const top = this.ground(p.x);
    if (p.y > top && top < F) { p.y = top; p.vy = 0; }
  }
  respawn() { sound.cutBreath(); }
  exit() { sound.cutBreath(); }

  draw(ctx: CanvasRenderingContext2D, layer: PieceLayer, host: PieceHost) {
    ctx.save();
    ctx.lineCap = ctx.lineJoin = 'round';
    // (his arm is behind Pokey, and so is the hand while it lies: only what comes down on him is before him)
    if (layer === 'world') { this.drawHall(ctx, host); this.drawUnder(ctx, host); this.drawArm(ctx, host); if (this.it.awake <= 0 || this.it.hand.act === 'scratch') this.drawHand(ctx); } else { if (this.it.awake > 0 && this.it.hand.act !== 'scratch') this.drawHand(ctx); this.drawFront(ctx, host); }
    ctx.restore();
  }
  /** what a piece laid over this one draws behind the arm and before the hall (DIRECT-65: the room under the floor he reaches down into) */
  protected drawUnder(_ctx: CanvasRenderingContext2D, _host: PieceHost) {}
  /** what his face does (golemStone.ts), and how far his head is off its place (px, down): a piece laid over this one has looks of its own */
  protected look(): GolemLook & { dy?: number } {
    const it = this.it, idle = it.awake <= 0 && !it.todo.length, mid = (this.row.x0 + this.row.x1) / 2;
    return { eyes: 'open', x: Math.max(-1, Math.min(1, (it.hand.x - mid) / 170)), wide: idle ? 0 : Math.max(this.wide, 0.3), mouth: 'smile', smile: Math.min(1, 0.15 + it.count.copied * 0.09) };
  }
  private drawHall(ctx: CanvasRenderingContext2D, host: PieceHost) {
    const R = this.row, F = R.floor, v = host.view, x0 = v.x - 60, w = v.w / Math.min(1, v.zoom) + 160, y0 = v.y - 60, h = v.h / Math.min(1, v.zoom) + 160, mid = (R.x0 + R.x1) / 2, it = this.it, t = it.t;
    const stone = loadGolem('face') && loadGolem('room');
    ctx.fillStyle = stone ? '#0f0f12' : C.hall; ctx.fillRect(x0, y0, w, h);
    if (stone) golemBack(ctx, R.x0, R.x1, y0, F); else ctx.fillStyle = C.post; if (!stone) for (let k = -6; k < 12; k++) ctx.fillRect(R.x0 + k * 110 - 30, y0, 34, F - y0);
    // the giant, all of him that there is room for: shaken with the hall
    ctx.save();
    ctx.translate(mid + Math.sin(t * 90) * this.jolt * 0.5, F + Math.cos(t * 70) * this.jolt * 0.4);
    // (as big as the view has room for: upright he goes up and up)
    const { k: big, lift } = this.sized(host), aside = this.aside(host);
    if (stone) { const L = this.look(); golemBody(ctx, 0, 0, big, lift); golemHead(ctx, -aside, -lift + (L.dy ?? 0) * big, big, L); }
    else {
    const round = (x: number, y: number, ww: number, hh: number, r: number, f: string, o?: string) => { ctx.fillStyle = f; ctx.beginPath(); ctx.roundRect(x, y, ww, hh, r); ctx.fill(); if (o) { ctx.strokeStyle = o; ctx.lineWidth = 2; ctx.stroke(); } };
    round(-200 * big, -180 * big - lift, 400 * big, 180 * big + lift, 50, C.far, C.ink);
    ctx.translate(-aside, -lift); ctx.scale(big, big);
    round(-158, -480, 316, 330, 46, C.body, C.ink);
    round(-136, -412, 272, 40, 16, C.brow);
    // (his eyes go with his hand, and wide the moment he has seen something)
    const wide = Math.max(this.wide, 0.35), look = Math.max(-1, Math.min(1, (it.hand.x - mid) / 170)), shut = it.awake > 0 || it.todo.length ? 1 : 0.55;
    for (const s of [-1, 1]) {
      ctx.fillStyle = C.dark; ctx.beginPath(); ctx.ellipse(s * 70, -330, 40, (17 + wide * 13) * shut, 0, 0, 7); ctx.fill();
      ctx.fillStyle = C.eye; ctx.beginPath(); ctx.ellipse(s * 70 + look * 13, -330 + (1 - wide) * 3, 13 + wide * 3, (13 + wide * 3) * shut, 0, 0, 7); ctx.fill();
      ctx.fillStyle = C.glint; ctx.beginPath(); ctx.arc(s * 70 + look * 13, -331, 4.5, 0, 7); ctx.fill();
    }
    ctx.fillStyle = C.brow; ctx.beginPath(); ctx.moveTo(-17, -318); ctx.lineTo(17, -318); ctx.lineTo(30, -252); ctx.lineTo(-30, -252); ctx.fill();
    // (his smile: a little wider each time)
    const m = Math.min(1, 0.15 + it.count.copied * 0.09);
    ctx.strokeStyle = C.dark; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(-52 - m * 22, -222 - m * 12); ctx.quadraticCurveTo(0, -214 + m * 26, 52 + m * 22, -222 - m * 12); ctx.stroke();
    ctx.fillStyle = C.moss; ctx.beginPath(); ctx.ellipse(-90, -414, 40, 8, 0, 0, 7); ctx.ellipse(70, -476, 60, 9, 0, 0, 7); ctx.fill();
    }
    ctx.restore();
    // the room: its floor, what lies on it, the vine on its wall
    if (!stone || !golemFloor(ctx, R.x0, R.x1, F, y0 + h)) { ctx.fillStyle = C.floor; ctx.fillRect(x0, F, w, h); ctx.fillStyle = C.edge; ctx.fillRect(x0, F, w, 5); }
    for (const q of host.platforms) if (q.type === 'solid' && !q.broken && q.y < F && q.x < R.x1 && q.x + q.width > R.x0) { if (stone && golemThing(ctx, q.height < 12 ? 'tier' : q.height > 30 ? 'heap' : 'step', q.x - (q.height < 12 ? 5 : 0), q.y, q.width + (q.height < 12 ? 10 : 0), q.height + 1)) continue; ctx.fillStyle = C.slab; ctx.beginPath(); ctx.moveTo(q.x - 10, q.y + q.height); ctx.lineTo(q.x + 3, q.y); ctx.lineTo(q.x + q.width - 3, q.y); ctx.lineTo(q.x + q.width + 10, q.y + q.height); ctx.fill(); }
    if (!drawHallSides(ctx, R.x0, R.x1, F, x0, x0 + w, y0, y0 + h)) { ctx.fillStyle = C.post; ctx.fillRect(x0, y0, R.x0 - x0, F - y0 + 5); ctx.fillRect(R.x1, y0, x0 + w - R.x1, F - y0 + 5); }
    if (!stone) { ctx.fillStyle = C.ink; ctx.fillRect(R.x0 - 6, y0, 6, F - y0); ctx.fillRect(R.x1, y0, 6, F - y0); }
    if (!this.vineOver) this.drawVine(ctx);
    // HIS PRINTS: each burns down for exactly one breath, and when it is out the hand is there
    for (const q of it.prints) {
      const k = Math.max(0, (q.at - it.t) / it.breath), px = q.k === 'punch' ? q.x + q.f * COPY.fist : q.x;
      ctx.strokeStyle = C.eye; ctx.lineWidth = 5; ctx.globalAlpha = 0.95; ctx.beginPath(); ctx.ellipse(px, q.y + 8, 9 + 36 * k, 3 + 8 * k, 0, 0, 7); ctx.stroke();
      ctx.globalAlpha = 0.35; ctx.fillStyle = C.eye; ctx.beginPath(); ctx.ellipse(px, q.y + 8, 9 + 36 * k, 3 + 8 * k, 0, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
    }
  }
  /** a piece laid over this one draws the vine itself, over what it adds (DIRECT-65: his shoulder hid it) */
  protected readonly vineOver: boolean = false;
  protected drawVine(ctx: CanvasRenderingContext2D) {
    const R = this.row, F = R.floor;
    if (R.vine) {
      const { x, high } = R.vine;
      if (golemVine(ctx, x, F - high, F)) return;
      ctx.strokeStyle = C.vine; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(x, F); for (let y = 0; y <= high; y += 20) ctx.lineTo(x + Math.sin(y * 0.06) * 4, F - y); ctx.stroke();
      ctx.fillStyle = C.leaf; for (let y = 18; y < high; y += 30) for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(x + s * 12, F - y - (s > 0 ? 12 : 0), 10, 5, s * 0.5, 0, 7); ctx.fill(); }
    }
  }
  /** how much bigger than in a sideways view he is, how much higher his head, and how far it is to the left (px): the hand going up the vine has the wall behind it, not his face (the lead, 12-23) */
  /** how far to the side he sits (px): a piece laid over this one may have him sit elsewhere (DIRECT-65's round 3) */
  protected aside(host: PieceHost): number { return this.sized(host).aside; }
  /** (and how big he is, and how high: DIRECT-65, where the view stands over the buttons) */
  protected sized(host: PieceHost) { return CopyHandPiece.size(host); }
  static size(host: PieceHost) { const k = Math.max(0, Math.min(1, (host.view.h - 560) / 400)); return { k: 1 + 0.4 * k, lift: 200 * k, aside: 80 * (1 - k) }; }
  /** his arm, from the shoulder on the hand's side */
  private drawArm(ctx: CanvasRenderingContext2D, host: PieceHost) {
    const it = this.it, H = it.hand, R = this.row, F = R.floor, mid = (R.x0 + R.x1) / 2, a = H.x, b = H.y - H.up, l = a < mid ? -1 : 1, { k, lift } = this.sized(host), sh = [mid + l * 190, F - 158 * k - lift * 0.6 + (b - F) * 0.2] as const;
    const { line, both } = pens(ctx);
    if (it.awake <= 0) { if (paintedArm(ctx, [a + 34, b - 16], [a + 104, b - 40], sh)) return; both([[a + 34, b - 16], [a + 104, b - 40], sh], 34, C.arm); return; }
    // (turning over and up: it comes up out of that)
    const rise = it.awake * it.awake * (3 - 2 * it.awake), up = 92 * rise + 16 * (1 - rise), elbow = [a + l * 34, (b + F) / 2 - 146 + (F - b) * 0.1 - lift * 0.3] as const, w = H.act === 'climb' ? 70 : H.act === 'scratch' ? 22 : up;
    // (the carved arm ends at his fist, which is thrown out before him)
    const back = 1 - H.k, end: readonly [number, number] = H.act === 'punch' && H.k > 0 ? [a - H.f * (back * 62 + 10), b - 68 - back * 34] : [a, b - w];
    if (paintedArm(ctx, end, elbow, sh)) return;
    both([[a, b - w], elbow, sh], 38, C.arm); line([elbow, sh], 34, C.arm2); line([[a, b - w], elbow], 34, C.arm);
  }
  private drawHand(ctx: CanvasRenderingContext2D) {
    const it = this.it, H = it.hand, a = H.x, b = H.y - H.up, f = H.f, R = this.row, { line, both } = pens(ctx);
    if (this.carved(ctx)) return;
    const round = (x: number, y: number, w: number, h: number, r: number) => { ctx.fillStyle = C.hand; ctx.strokeStyle = C.ink; ctx.lineWidth = 2; ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill(); ctx.stroke(); };
    if (it.awake <= 0) {
      // palm up on the floor, as it lay in 7-6: four fingers loosely open
      round(a - 40, b - 26, 80, 24, 11);
      for (let k = 0; k < 4; k++) both([[a - 34 + k * 5, b - 14], [a - 66 + k * 4, b - 20 - k * 4], [a - 78 + k * 7, b - 36 - k * 5]], 10, C.hand);
      both([[a + 14, b - 22], [a - 6, b - 40]], 12, C.hand);
      return;
    }
    const rise = it.awake * it.awake * (3 - 2 * it.awake);
    if (H.act === 'punch' && H.k > 0) {
      const back = (1 - H.k) * 62, p = a - f * back, y = b - 44 - (1 - H.k) * 34;
      round(p - 38, y - 35, 76, 68, 20);
      for (let k = 0; k < 3; k++) line([[p + f * 12, y - 16 + k * 18], [p + f * 34, y - 16 + k * 18]], 3, C.ink);
      return;
    }
    if (H.act === 'scratch') {
      // (flat on his belly, the back of it to us, its fingers a little bent, and they work)
      const s = Math.sin(it.t * COPY.strokes * Math.PI * 4) * 3;
      round(a - 30, b - 36, 60, 46, 18);
      for (let k = 0; k < 4; k++) both([[a - 22 + k * 14.6, b + 4], [a - 24 + k * 15.6, b + 24 + (k === 1 || k === 2 ? 5 : 0)], [a - 23 + k * 15.4 + s, b + 36 + (k === 1 || k === 2 ? 6 : 0)]], 11, C.hand);
      both([[a - 26, b - 16], [a - 44, b - 2]], 12, C.hand);
      return;
    }
    if (H.act === 'climb') {
      // (hand over hand: two fingers on the vine's side, one after the other)
      const s = Math.sin(H.walk) * 14, to = R.vine ? R.vine.x - a - 12 : 60;
      for (const [k, d] of [[0, s], [1, -s]] as const) both([[a + 16, b - 66 + k * 16], [a + to * 0.6, b - 84 + k * 30 + d], [a + to, b - 74 + k * 30 + d]], 14, C.hand);
      round(a - 34, b - 100, 66, 58, 19);
    } else {
      const w = Math.sin(H.walk) * 13;
      // (it turns round on its two fingers: narrow for a moment)
      if (this.turning > 0) { ctx.translate(a, 0); ctx.scale(Math.max(0.3, Math.abs(Math.cos((this.turning / 0.2) * Math.PI))), 1); ctx.translate(-a, 0); }
      for (const [q, h] of [[a - 9 + w, -9], [a + 11 - w, 11]] as const) both([[a + h, b - 58 * rise], [q, b - 28 * rise], [q + f * 3, b - 6]], 15, C.hand);
      round(a - 33, b - 50 * rise - 52, 66, 52, 19);
    }
    // ONE FINGER UP: it will remember that
    if (it.finger < 0.7) both([[a + f * 26, b - 84], [a + f * 33, b - 134]], 14, '#b3bac5'); else both([[a + f * 24, b - 72], [a + f * 42, b - 62]], 13, C.hand);
  }
  /** the same out of carved stone (golemHandArt.ts, ART-W6): false while its picture is not in */
  private carved(ctx: CanvasRenderingContext2D): boolean {
    const it = this.it, H = it.hand, a = H.x, b = H.y - H.up, lies = it.awake <= 0, rise = it.awake * it.awake * (3 - 2 * it.awake);
    const act = lies ? 'lies' as const : H.act === 'punch' && H.k > 0 ? 'punch' as const : H.act === 'scratch' ? 'scratch' as const : H.act === 'climb' ? 'climb' as const : 'stands' as const;
    ctx.save();
    if (act === 'stands' && this.turning > 0) { ctx.translate(a, 0); ctx.scale(Math.max(0.3, Math.abs(Math.cos((this.turning / 0.2) * Math.PI))), 1); ctx.translate(-a, 0); }
    const drew = paintedHand(ctx, { a, b, f: H.f, act, rise, k: H.k, walk: H.walk, work: act === 'scratch' ? Math.sin(it.t * COPY.strokes * Math.PI * 4) * 3 : 0, says: it.finger < 0.7, to: this.row.vine ? this.row.vine.x - a - 12 : 60 });
    ctx.restore();
    return drew;
  }
  private drawFront(ctx: CanvasRenderingContext2D, host: PieceHost) {
    ctx.fillStyle = C.dust;
    for (const d of this.dust) { ctx.globalAlpha = Math.min(1, d.t * 2); ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, 7); ctx.fill(); }
    ctx.globalAlpha = 1;
    if (this.oof > 0) {
      const p = host.player, x = Math.max(this.row.x0 + 50, Math.min(this.row.x1 - 50, p.x)), y = p.y - 128;
      ctx.fillStyle = '#fffdf2'; ctx.beginPath(); ctx.roundRect(x - 36, y - 30, 72, 34, 14); ctx.fill();
      ctx.beginPath(); ctx.moveTo(x - 8, y + 2); ctx.lineTo(x + 8, y + 2); ctx.lineTo(x, y + 13); ctx.fill();
      ctx.fillStyle = C.dark; ctx.font = "700 20px 'Outfit', sans-serif"; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.fillText('Oof!', x, y - 6);
    }
  }
}
export const COPY_HAND_PIECE: PieceKind = { id: 'copyHand', start: (stage, host) => (stage.copies ? new CopyHandPiece(stage.copies, host.easy, host) : null) };
