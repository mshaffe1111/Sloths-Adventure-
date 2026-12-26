/**
 * pieces/golemPiece — THE GOLEM (golemFight.ts, DIRECT-65), on ENG-W7DIG's giant whose hand does what he did (copyHandPiece.ts), whose rules and drawing it leaves as they are: it only watches
 * what lands, and adds the rune, the wave and what costs a heart. A level that lays `fight` beside `copies` has this one hand and not two (pieces/index.ts). NAMED STAND-INS, code-drawn.
 */
import { laughBeat } from '../../audio/stoneVoice.ts';
import { sound } from '../audio.ts';
import { drawHallSides, loadHallSides } from '../hallSides.ts';
import { golemBack, golemBeam, golemChest, golemFloor, golemPacket, golemPlace, golemShoulder, golemCrumb, golemShiver, golemThing, golemWave, loadGolem, type GolemLook } from '../golemStone.ts';
import { HUD_BAND, PORTRAIT_VIEW_W } from '../cameraFollow.ts';
import { controlStyle } from '../controlPrefs.ts';
import { heartRow } from '../heartRow.ts';
import { FONT_DISPLAY } from '../fonts.ts';
import { padClear } from '../padControl.ts';
import { COPY, type CopyRow } from '../copyHand.ts';
import { GolemFight, POKEY_SAYS, RUNE, type FightRow, type Landed } from '../golemFight.ts';
import { GolemHoles, HOLES } from '../golemHoles.ts';
import { GolemSentence, SAID } from '../golemSentence.ts';
import { drawCheckpointArt } from '../stageArt.ts';
import type { PieceHost, PieceHurt, PieceKind, PieceLayer } from '../stagePiece.types.ts';
import { drawSentryMan, warmSentries } from '../sentryArt.ts';
import type { Man } from '../sentryMan.ts';
import type { Platform, Vine } from '../types.ts';
import { COPY_HAND_PIECE, CopyHandPiece } from './copyHandPiece.ts';

const C = { asleep: '#4f5663', lit: '#5ee0d0', glow: '#5ee0d033', dark: '#191b21', wave: '#cfc6ae', bits: '#b9b09a' };
interface Bit { x: number; y: number; vx: number; vy: number; t: number }
/** a place he has knocked on: a round stone gone gold, its number cut into it in the game's own hand (SCOUT-W6, 12-24: in a page's font it looked like another game's coin) */
function goldStone(g: CanvasRenderingContext2D, x: number, y: number, n: number, lit: boolean) {
  const disc = (r: number, f: string, dy = 0) => { g.fillStyle = f; g.beginPath(); g.arc(x, y + dy, r, 0, 7); g.fill(); };
  disc(20.5, C.dark); disc(18.5, lit ? '#e9c987' : '#b5853a'); disc(17, lit ? '#fff3d0' : '#f3c566', -1); disc(13.5, lit ? '#f1d79b' : '#cf9d4b'); disc(13, lit ? '#fff9e8' : '#ffd98a', 1);
  g.font = `400 20px ${FONT_DISPLAY}`; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = '#ffffffb0'; g.fillText(String(n), x, y + 2.4); g.fillStyle = '#4a3416'; g.fillText(String(n), x, y + 1);
}
/** (two things of the hand's own piece that have no door: how he lies as he rides a slab down, and its arm, drawn again over the storey under the floor) */
interface Inside { roll: { vx: number; up: boolean }; itch: unknown }
/** SCOUT-W7's line, accepted by the lead (12-23, 6:34 PM): the first thing he has ever said without a stop in it */
export const GOLEM_ITCH = 'I have had that itch for a thousand years.';

export class GolemPiece extends CopyHandPiece {
  readonly fight: GolemFight;
  readonly holes: GolemHoles | null;
  private readonly slab: Platform[];
  /** the second ring's floor: its slabs, what lies of each below (low tiers, broken till it has fallen), the heap */
  private readonly floors: Platform[] = [];
  private readonly fallen: Platform[][] = [];
  private readonly heap: Platform | null = null;
  /** the big wave: where it is (px), null: not on its way. The second round's light, coming up (0..1) */
  private sweep: number | null = null;
  private dawn = 0;
  /** a place has just been lit, and all of them (0..1) */
  private flash = 0;
  private glee = 0;
  /** the third ring: what he lets him finish; its stairs and the plain stone, there only from its round on */
  readonly said: GolemSentence | null;
  private readonly stairs: Platform[] = [];
  private readonly stone: Platform[] = [];
  /** since he began to lift him out, or since the last ring (s), and from where */
  private since = 0;
  private from: { x: number; hole: number } | null = null;
  private swings = -1;
  private strokes = 0;
  /** he feels about in the hole he has made: which, for how long yet (s) */
  private feels: { i: number; t: number } | null = null;
  /** a slab that has been knocked on: it gives, light flickers through, and his foot shows on it (s) */
  private gives: { i: number; t: number } | null = null;
  /** HE HAS AN ITCH he cannot reach: his hand at the rune on his chest, how long since (s); the sigh at each crack: how long yet (s), and how happy by now (0..1) */
  private itchy = -1;
  private sigh = 0;
  private happy = 0;
  /** THE THREE SENTRIES, on his left shoulder, out of play: they came down with him in 7-9. They lift their mosses when a ring is broken, a breath late; and turn round for the photograph */
  private readonly men: Array<Man & { /** to the wall */ turned?: boolean }> = [0, 1, 2].map((i) => ({ row: { x: 0, floor: 0, awake: true, ...(i ? {} : { flower: true as const }) }, x: 0, y: 0, face: 1, phase: 'awake', t: 0, eyes: 1, moss: 0, down: 0, looksDown: false, goes: false, gone: 0, dust: 0, gift: null, given: false, stands: true, blocked: false, brushed: false, ears: 0, sandy: false, sneeze: 0, peeks: 0, snores: false, stir: 0 }));
  /** when they lift them (s) */
  private hats = Infinity;
  /** his hand has him, for the last time: since when, from where (s, px) */
  private last: { t: number; x: number; y: number } | null = null;
  private won = false;
  /** nothing has been done yet, and he has stood so long (s) */
  private quiet = 0;
  /** asleep so long (s), and how far his hand is up at the itch by now (0..1) */
  private slept = 0;
  private reach = 0;
  /** where the fist or the hand has just come down: the ring stands there a moment longer (s) */
  private stood: Array<{ x: number; y: number; t: number }> = [];
  private readonly room: CopyRow;
  private hurt: PieceHurt | null = null;
  private pulse = 0;
  private bits: Bit[] = [];

  constructor(laid: CopyRow, row: FightRow, host: PieceHost, private readonly vines: Vine[] = []) {
    // (a row of its own: the big wave takes the vine out of it)
    const copies = { ...laid };
    super(copies, host.easy, host);
    this.room = copies;
    this.it.fists = true;
    loadHallSides();
    this.fight = new GolemFight(row, copies, host.easy);
    const F = copies.floor;
    this.slab = host.platforms.filter((q) => q.type === 'solid' && q.y < F && q.y > F - 60 && q.x >= row.slab.x0 - 1 && q.x + q.width <= row.slab.x1 + 1);
    const U = row.under;
    this.holes = U ? new GolemHoles(U, host.easy) : null;
    this.said = U ? new GolemSentence(host.easy) : null;
    if (U) {
      const on = (x0: number, x1: number, y0: number, y1: number) => host.platforms.filter((q) => q.type === 'solid' && q.x >= x0 - 1 && q.x + q.width <= x1 + 1 && q.y >= y0 - 1 && q.y <= y1 + 1);
      for (let i = 0; i < HOLES.n; i++) {
        this.floors.push(...on(U.x + i * U.w, U.x + (i + 1) * U.w, F, F));
        this.fallen.push(on(U.x + i * U.w, U.x + (i + 1) * U.w, F + U.deep - 40, F + U.deep - 2));
      }
      const S = SAID.stone, X = copies.x0;
      for (const [a, b, up] of SAID.steps) this.stairs.push(...on(X + a, X + b, F - up, F - up).slice(0, 1));
      this.stone.push(...on(X + S.x0, X + S.x1, F - S.h, F - 6).filter((q) => q.height < 10 && !this.slab.includes(q)));
      this.heap = on(U.heap.x0, U.heap.x1, F - U.heap.h, F - U.heap.h)[0] ?? null;
      for (const q of [...this.fallen.flat(), ...(this.heap ? [this.heap] : []), ...this.stairs, ...this.stone]) q.broken = true;
    }
  }
  /** (his three sentries' poses are cut as the level is made, never in a frame of play) */
  settle() { warmSentries(); }
  step(dt: number, host: PieceHost) {
    const it = this.it, due = [...it.todo], oofs = it.count.oofs, p = host.player, H = this.holes, two = this.fight.part === 'two', F0 = this.room.floor;
    // (what he did down there comes down on the slab over it where the hand cannot get in: his print goes up to that slab for the last of its breath)
    const below = new Set(due.filter((q) => q.y > F0 + 60 || this.wasDown.has(q)));
    this.wasDown = below;
    if (two && H) for (const q of due) if (below.has(q) && q.at - it.t < COPY.goes + dt) q.y = H.fromAbove(q.k, q.k === 'punch' ? q.x + q.f * COPY.fist : q.x) ? F0 : F0 + this.fight.row.under!.deep;
    super.step(dt, host);
    // (he has come down for nothing too often: this time his fist goes to the place itself, and the ring on the floor with it, from the start)
    if (two && H?.helps) for (const q of it.todo) if (q.k === 'punch' && !due.includes(q) && q.y > F0 + 60) { const x = it.comesAt(q), to = H.aim(x); if (to !== x) { q.x += to - x; this.told.push({ t: it.t, what: 'he is helped' }); } }
    // (what has left the list has landed, in its order; he can be hit by one of them at the most)
    const landed: Landed[] = due.filter((q) => !it.todo.includes(q)).map((q) => ({ k: q.k, x: q.x, f: q.f, hit: false, did: q.t, at: it.t }));
    if (landed.length && it.count.oofs > oofs) (landed.find((q) => Math.abs(it.comesAt(q) - p.x) < COPY.hits + 8) ?? landed[0]).hit = true;
    this.hurt = null;
    this.pulse += dt;
    this.flash = Math.max(0, this.flash - dt * 1.4);
    for (const q of landed) this.stood.push({ x: q.k === 'punch' ? q.x + q.f * COPY.fist : q.x, y: due.find((d) => d.t === q.did)!.y, t: 0.35 });
    for (const q of this.stood) q.t -= dt;
    if (this.stood.length) this.stood = this.stood.filter((q) => q.t > 0);
    this.stepAsks(dt, host);
    this.stepSleep(dt, host);
    if (this.gives && (this.gives.t -= dt) <= 0) this.gives = null;
    this.sigh = Math.max(0, this.sigh - dt);
    if (landed.length) this.itchy = 0;
    this.stepItch(dt, host);
    this.stepMen(dt);
    // (from the first crack on nobody talks over him: no lesson on flags or trunks lies on a sign, or on the one thing he says)
    this.stepWords(dt, host);
    if (this.fight.awake && this.speaks <= 0) host.show();
    this.view(host);
    heartRow.keepAway(!this.fight.hearts && !this.fight.down);
    if (H) this.stepUnder(dt, host, H, two ? due.filter((q) => !it.todo.includes(q)).map((q, k) => ({ k: q.k, x: q.x, at2: q.k === 'punch' ? q.x + q.f * COPY.fist : q.x, hit: landed[k].hit, down: below.has(q), did: q.t, at: it.t })) : []);
    const f = this.fight, F = this.room.floor;
    for (const e of f.step(dt, landed, { x: p.x, feet: F - p.y, safe: p.invincibleTimer > 0 || (it.rolled > 0 && !landed.some((q) => q.hit)) })) {
      this.told.push({ t: it.t, what: e.what === 'hurt' ? `${e.free ? 'rolled over' : 'A HEART'} by the ${e.by}` : e.what });
      if (e.what === 'crack' || e.what === 'over') { sound.playCrumble(); host.shake(e.what === 'over' ? 0.9 : 0.5); this.puff(f.wall - f.row.side * 14, F - f.row.high, e.what === 'over' ? 14 : 6); this.sighs(); if (e.what === 'over') this.ring(); }
      else if (e.what === 'slab') { for (const q of this.slab) q.broken = true; sound.playCrumble(); this.puff((f.row.slab.x0 + f.row.slab.x1) / 2, F - 20, 10); }
      else if (e.what === 'hurt') {
        if (e.by === 'wave') this.tumble(f.row.side < 0 ? 1 : -1, 160);
        if (!e.free) this.hurt = { amount: 1, fromX: e.x, hold: true };
      }
    }
    const foot = F + (this.dawn > 0 ? f.row.under!.deep : 0) - 3;
    for (const b of this.bits) { b.t -= dt; b.x += b.vx * dt; b.vy += 700 * dt; b.y = Math.min(foot, b.y + b.vy * dt); }
    if (this.bits.length) this.bits = this.bits.filter((b) => b.t > 0);
  }
  private wasDown: ReadonlySet<unknown> = new Set();
  /** the rune on his chest: stone and dim, for it is not what he is to knock on (px of world) */
  private chest(host: PieceHost) { const big = Math.min(1, (this.sized(host).k - 1) / 0.4); return { x: this.middle + 112 * (1 - big), y: this.room.floor - 122 - 204 * big }; }
  /** BETWEEN COPIES HE TRIES FOR HIS ITCH (the lead, 12-23: nobody saw him itch): up to the rune on his chest, and it is a hand's breadth too far; he strains, twice, and gives it up. Whatever he is to do comes first */
  private stepItch(dt: number, host: PieceHost) {
    const it = this.it, part = this.fight.part, I = RUNE.itch;
    if (this.itchy < 0) return;
    this.itchy += dt;
    const s = this.itchy - I.after, scratches = (it as unknown as Inside).itch as { from: number } | null;
    if ((part !== 'game' && part !== 'one') || it.todo.length || s > I.for || (scratches && it.t - it.breath >= scratches.from - dt)) { if (s > 0) it.landedAt = -9; this.itchy = -1; return; }
    if (s < 0) return;
    const C2 = this.chest(host), H = it.hand, side = H.x < C2.x ? -1 : 1, strain = s > 0.45 ? Math.sin((s - 0.45) * 22) * 4 - 12 * Math.max(0, Math.sin((s - 0.45) * 5.2)) : 0, share = Math.min(1, dt * 8);
    if (s - dt < 0) this.told.push({ t: it.t, what: 'he tries for his itch' });
    it.landedAt = it.t;
    H.x += (C2.x + side * (I.short + strain) - H.x) * share; H.y += (C2.y + 26 - H.y - H.up) * share; H.up += -H.up * share;
    H.act = 'scratch'; H.k = 0.5;
  }
  private stepMen(dt: number) {
    const s = this.it.t - this.hats, e = this.fight.part === 'end' ? this.since - RUNE.end.breaks - 0.6 : -1;
    this.men.forEach((m, i) => {
      const u = s - i * 0.16;
      m.moss = u > 0 && u < 1.6 ? Math.min(1, u * 5, (1.6 - u) * 5) : 0;
      // (what is in there is his to see, and nobody else's: they turn round, one after the other)
      const turned = e > i * 0.35; m.turned = turned; m.down += ((turned ? 1 : 0) - m.down) * Math.min(1, dt * 6);
    });
  }
  /** a ring is broken: a breath later they lift their mosses */
  private ring() { this.hats = this.it.t + this.it.breath; }
  /** at every crack he shuts his eyes and sighs, and each time he is a little happier */
  /** (`laughs`: he laughs at this one, and does not sigh and laugh at once) */
  private sighs(laughs = false) { this.sigh = RUNE.itch.sighs; this.happy = Math.min(1, this.happy + 0.14); this.itchy = -1; if (!laughs) sound.playStoneSigh(); }
  /** HE BEGINS HIMSELF, if nobody does: two taps on the floor, and he waits (the lead, 12-23: no word) */
  private stepAsks(dt: number, host: PieceHost) {
    const it = this.it, A = RUNE.asks;
    if (this.fight.part !== 'game' || it.awake || it.todo.length || it.count.hops + it.count.punches > 0) { if (this.quiet) { this.quiet = 0; it.hand.up = 0; } return; }
    const was = this.quiet, still = host.player.grounded && Math.abs(host.player.vx) < 10;
    if (was < A.after && !still) { this.quiet = 0; return; }
    this.quiet += dt;
    const s = this.quiet - A.after;
    it.hand.up = s > 0 && s < A.tap * 2 ? 44 * Math.sin(Math.PI * ((s / A.tap) % 1)) : 0;
    for (const k of [1, 2]) if (s >= A.tap * k && was - A.after < A.tap * k) { sound.playKnock(); host.shake(0.35); this.puff(it.hand.x - 30, this.room.floor - 4, 7); this.stood.push({ x: it.hand.x - 30, y: this.room.floor, t: 0.5 }); this.told.push({ t: it.t, what: 'taps' }); }
    if (s > A.again) this.quiet = A.after;
  }
  /** Pokey's two lines, each once: golemFight.ts POKEY_SAYS */
  private speaks = 0;
  private readonly spoken = new Set<string>();
  private lost = 0;
  private stepWords(dt: number, host: PieceHost) {
    const f = this.fight, S = this.said, W = POKEY_SAYS, say = (text: string) => { if (this.spoken.has(text)) return; this.spoken.add(text); this.speaks = W.reads; host.says?.(text, 'Pokey'); this.told.push({ t: this.it.t, what: `Pokey: ${text}` }); };
    this.speaks = Math.max(0, this.speaks - dt);
    if (f.part === 'one' && f.hearts) say(W.rule);
    if (f.part !== 'three' || !S || S.count.said > 0 && S.count.hearts + S.count.free < W.hits) return;
    this.lost += dt;
    if (S.count.hearts + S.count.free >= W.hits || this.lost > W.after) say(W.still);
  }
  /** he sleeps till Pokey does the first thing, or till he has waited long enough for it */
  private dozes = true;
  private asleep() { const it = this.it; return this.fight.part === 'game' && it.awake <= 0 && !it.todo.length && it.count.hops + it.count.punches === 0 && this.quiet < RUNE.asks.after; }
  /** IN HIS SLEEP HIS HAND GOES UP TO THE ITCH, strains, and falls back: seen before anything is done (drawn only: what the hand knows of itself is that it lies) */
  private stepSleep(dt: number, host: PieceHost) {
    const D = RUNE.dozes;
    const slept = this.dozes;
    this.dozes = this.asleep();
    if (slept && !this.dozes) { this.told.push({ t: this.it.t, what: 'his eyes open' }); sound.stoneSays('wakes'); }
    if (!this.dozes) { this.reach = Math.max(0, this.reach - dt * 5); return; }
    // (each breath out, as his mouth comes open: drawSleep)
    { const n = (v: number) => Math.floor((v * 1.5) / (2 * Math.PI)); if (!this.slept || n(this.pulse) !== n(this.pulse - dt)) sound.playGiantSleeps(); }
    this.slept += dt;
    const s = this.slept - D.first, u = s < 0 ? -1 : s % D.every, was = this.reach;
    this.reach = u < 0 ? 0 : u < D.goes ? u / D.goes : u < D.goes + D.strains ? 1 : Math.max(0, 1 - (u - D.goes - D.strains) / D.falls);
    if (was === 1 && this.reach < 1) { sound.playStoneSigh(); this.told.push({ t: this.it.t, what: 'gives his itch up in his sleep' }); }
    // (it comes down like a stone)
    if (was > 0 && this.reach === 0) { sound.playKnock(); host.shake(0.15); this.puff(this.it.hand.x - 30, this.room.floor - 4, 4); }
  }
  private withReach(host: PieceHost, draws: () => void) {
    const it = this.it, H = it.hand;
    if (this.reach <= 0 || it.awake > 0) { draws(); return; }
    const was = { ...H }, u = this.reach, e = u * u * (3 - 2 * u), C2 = this.chest(host), side = was.x < C2.x ? -1 : 1, strain = u < 1 ? 0 : Math.sin(this.pulse * 22) * 4 - 12 * Math.max(0, Math.sin(this.pulse * 5.2)), to = C2.x + side * (RUNE.itch.short + strain);
    Object.assign(H, { x: was.x + (to - was.x) * e, y: was.y + (C2.y + 26 - was.y) * e, up: was.up * (1 - e), act: e > 0.45 ? 'scratch' : 'walk', k: 0.5 });
    it.awake = Math.min(1, 0.05 + e * 1.6);
    try { draws(); } finally { Object.assign(H, was); it.awake = 0; }
  }
  private shut = false;
  /** where the second round begins, and he comes back to: its flag, there until the third (from there on he comes back to the plain stone in the middle) */
  private rest: { x: number; away: number; lit?: boolean } | null = null;
  /** both storeys, once there are two; before, no more than the floor he plays on */
  private view(host: PieceHost) {
    const f0 = this.fight, R = this.room, U = f0.row.under;
    if (!U) return;
    // (the second round's flag stands where the big wave sets him down: shut till then)
    if (!this.shut) { this.shut = true; host.savePlace?.(f0.row.side < 0 ? U.heap.x1 + 22 : U.heap.x0 - 22, R.floor, 'shut'); }
    const p = host.player, part = f0.part, two = part === 'two' || part === 'after', v = host.view, tall = v.h * v.zoom, F = R.floor;
    // ON THE BUTTONS, UPRIGHT, the view stands higher: the floor over the top of them, and as much wider as he needs to see (the lead, 12-23)
    if (this.buttons(host)) {
      const foot = padClear(tall), z = Math.max(0.5, Math.min(1.8, (v.w * v.zoom) / PORTRAIT_VIEW_W)), usual = tall / z, band = HUD_BAND.port / z, y1 = F + (two ? U.deep : 0) + 12;
      const wide = Math.max(1, ((part === 'after' ? U.deep + 225 : part === 'two' ? U.deep + 110 : 372) + 12) / (usual * foot - band));
      host.frame({ x0: this.middle - 150, x1: this.middle + 150, y0: y1 - (wide * (usual * 0.9 - band) - 48), y1, foot, still: true, wide: 2 });
      return;
    }
    // (upright by touch the two storeys stand at the view's foot)
    if (two && v.h > v.w) { host.frame({ x0: this.middle - 150, x1: this.middle + 150, y0: F + U.deep - 200, y1: F + U.deep + 12, foot: 0.94, still: true }); return; }
    // (sideways the view draws back for his laugh: all of his face, and Pokey below)
    if (part === 'after' && v.w > v.h) { host.frame({ x0: R.x0, x1: R.x1, y0: F - 245, y1: F + U.deep + 8, wide: 1.7 }); return; }
    host.focus({ x0: Math.min(p.x - 30, R.x0), x1: Math.max(p.x + 30, R.x1), y0: part === 'two' ? F - 150 : F - 900, y1: F + (two ? U.deep + 44 : 44) });
  }
  private buttons(host: PieceHost) { return controlStyle() === 'pad' && host.view.h > host.view.w; }
  protected sized(host: PieceHost) {
    // (sideways, however wide the view is drawn, and over the buttons: and he bends down to look, laughing, into his hole)
    const S = host.view.w > host.view.h || this.buttons(host) ? { k: 1, lift: 0, aside: 80 } : super.sized(host);
    // (asleep, his head goes up and down with his breath)
    if (this.dozes) return { ...S, lift: S.lift + 5 * Math.sin(this.pulse * 1.5) };
    return this.fight.part === 'after' ? { ...S, lift: S.lift - 130 * this.glee } : S;
  }
  private stepUnder(dt: number, host: PieceHost, H: GolemHoles, landed: Parameters<GolemHoles['step']>[1]) {
    const f = this.fight, U = f.row.under!, F = this.room.floor, p = host.player, it = this.it, away = f.row.side < 0 ? 1 : -1;
    if (f.part === 'broken' && this.sweep === null && f.over >= RUNE.falls + RUNE.sweep.after) { this.sweep = f.wall; it.todo.length = it.prints.length = 0; sound.playKnock(); host.shake(0.6); }
    if (f.part === 'broken' && this.sweep !== null) {
      this.sweep += away * RUNE.sweep.v * dt;
      const end = away > 0 ? U.heap.x1 + 22 : U.heap.x0 - 22, to = Math.abs(this.sweep - f.wall) > Math.abs(end - f.wall) ? end : this.sweep;
      // (and the vine goes with it: at the third ring's stairs it would catch him at every hop)
      if (this.room.vine && Math.abs(this.sweep - f.wall) >= Math.abs(this.room.vine.x - f.wall) - 20) { for (const v of this.vines) if (Math.abs(v.x - this.room.vine.x) < 2) v.x = -9999; this.room.vine = undefined; if (p.climbing) { p.climbing = false; p.vy = 0; } sound.playCrumble(); }
      if (p.y > F - RUNE.sweep.h - 200 && (p.x - to) * away < 0) { p.x = to; p.vx = away * RUNE.sweep.v; if (to === end) p.vx = 0; }
      if (to === end && Math.abs(this.sweep - end) > 40) {
        for (const q of this.slab) q.broken = true;
        if (this.heap) this.heap.broken = false;
        this.sweep = null;
        f.part = 'two';
        f.hearts = false;
        host.savePlace?.(end, F, 'open');
        this.rest = { x: end, away };
        this.told.push({ t: it.t, what: 'round two' });
      }
      return;
    }
    if (f.part === 'after') { this.dawn = Math.min(1, this.dawn + dt * 2); this.stepLift(dt, host, H); return; }
    if (f.part === 'three' || f.part === 'end') { this.dawn = Math.max(0, this.dawn - dt * 2); this.inside = Math.min(1, this.inside + dt * 1.5); this.high = this.sized(host).lift > 0 ? 0 : Math.max(0, Math.min(1, this.high + (f.part === 'three' ? dt : -dt) * 1.5)); if (!this.dawn) this.glee = 0; this.stepSaid(dt, host); return; }
    if (f.part !== 'two') return;
    this.dawn = Math.min(1, this.dawn + dt * 2);
    for (const e of H.step(dt, landed, { x: p.x, down: p.y > F + 60, safe: p.invincibleTimer > 0 })) {
      this.told.push({ t: it.t, what: e.what === 'hurt' ? `${e.free ? 'rolled over' : 'A HEART'} by the ${e.by}` : 'i' in e ? `${e.what} ${e.i + 1}` : e.what });
      if (e.what === 'slab') { this.floors[e.i].broken = true; sound.playCrumble(); host.shake(0.6); this.puff(H.mid(e.i), F + 10, 12); this.feels = { i: e.i, t: 4 };
        // (standing on it still, he rides it down, on his back: he is not thrown clear)
        if (this.limp && p.y < F + 8 && Math.abs(p.x - H.mid(e.i)) < U.w) { (this as unknown as Inside).roll = { vx: (H.mid(e.i) - p.x) * 3, up: false }; p.vx = 0; p.vy = 40; } }
      else if (e.what === 'lies') { for (const q of this.fallen[e.i]) q.broken = false; sound.playRockFalls(2); this.puff(H.mid(e.i), F + U.deep - 14, 8); }
      else if (e.what === 'bursts') { sound.playKnock(); sound.playCrumble(); for (const s of [-1, 1]) this.puff(H.mid(e.i) + s * 24, F + U.deep - 14, 7); }
      else if (e.what === 'gives') { this.gives = { i: e.i, t: 2.6 }; sound.playCrumble(); host.shake(0.3); for (const k of [-1, 0, 1]) this.bits.push({ x: H.mid(e.i) + k * 16, y: F + 36, vx: k * 6, vy: 10 + 20 * Math.abs(k), t: 1.1 }); }
      else if (e.what === 'bits') { for (const q of this.fallen[e.i]) q.broken = true; sound.playCrumble(); this.puff(H.mid(e.i), F + U.deep - 14, 12); }
      else if (e.what === 'place') { sound.playCrumble(); sound.playStar(H.places.filter((k) => H.broken[k]).length - 1); this.flash = 1; this.puff(H.mid(e.i), F + U.deep - 50, 14); this.sighs(H.done); }
      else if (e.what === 'tock') sound.playKnock();
      else if (e.what === 'done') { f.part = 'after'; this.since = 0; this.from = null; this.told.push({ t: it.t, what: 'he laughs' }); this.ring(); }
      else if (e.what === 'hurt') { if (e.by === 'slab') this.tumble(p.x < e.x ? -1 : 1, 160); if (!e.free) this.hurt = { amount: 1, fromX: e.x, hold: true }; }
    }
    // HE FEELS ABOUT in the hole he has made, in to the elbow, till there is something to do
    if (this.feels && ((this.feels.t -= dt) <= 0 || it.todo.length)) this.feels = null;
    if (this.feels) {
      it.landedAt = it.t;
      const k = Math.min(1, (4 - this.feels.t) * 3) * Math.min(1, this.feels.t * 3);
      Object.assign(it.hand, { x: H.mid(this.feels.i) + Math.sin((4 - this.feels.t) * 2.4) * 34 * k, y: F + (U.deep - 60) * k, up: 0, act: 'walk', walk: this.pulse * 6 });
    }
  }
  /** HE LIFTS HIM OUT, on his open hand, up the nearest hole, and sets him down in the middle; and puts the slabs back, one at a time, tidily */
  private stepLift(dt: number, host: PieceHost, H: GolemHoles) {
    const it = this.it, p = host.player, L = RUNE.lift, f = this.fight, F = this.room.floor;
    it.todo.length = it.prints.length = 0;
    this.feels = null;
    this.glee = Math.min(1, this.glee + dt * 4);
    // (HE LAUGHS: the hall shakes with it, and what is loose comes down)
    if (this.since < L.waits) { const k = Math.floor(this.since / 0.2); if (k !== Math.floor((this.since - dt) / 0.2)) { host.shake(0.45); if (k % 3 === 0) sound.playStoneMoves(0.35); this.puff(this.room.x0 + 40 + ((k * 151) % 360), F + 40, 5); } }
    if (this.since + dt >= L.waits && !p.grounded) return;
    // (slow and deep, his own voice: a beat to every second bob of his face)
    { const n = laughBeat(this.since, dt); if (n >= 0) sound.stoneSays('ha', n); }
    this.since += dt;
    if (!this.from) { const holes = H.whole.map((q, i) => (q ? -1 : i)).filter((i) => i >= 0); this.from = { x: p.x, hole: H.mid(holes.sort((a, b) => Math.abs(H.mid(a) - p.x) - Math.abs(H.mid(b) - p.x))[0] ?? 2) }; }
    const t = this.since, up = t - L.waits - L.over;
    // (the slabs: once he is over the floor, from the ends in)
    const back = Math.floor((up - L.up) / (L.sets / HOLES.n)) + 1;
    [0, 4, 1, 3, 2].slice(0, Math.max(0, back)).forEach((i) => { if (!H.whole[i]) { H.whole[i] = true; H.lying[i] = false; for (const q of this.fallen[i]) q.broken = true; this.floors[i].broken = false; sound.playStep(); } });
    if (t < L.waits + L.over + L.up + L.sets) return;
    for (let i = 0; i < HOLES.n; i++) { H.whole[i] = true; H.lying[i] = false; this.floors[i].broken = false; for (const q of this.fallen[i]) q.broken = true; }
    if (this.heap) this.heap.broken = true;
    for (const q of this.stone) q.broken = false;
    f.part = 'three';
    this.swings = host.swings ?? 0;
    host.flagAt?.(this.middle, F);
    this.told.push({ t: it.t, what: 'round three' });
  }
  private get middle() { return (this.room.x0 + this.room.x1) / 2; }
  /** his hand has him: his thumb does nothing */
  stops() { return !!this.last || (this.fight.part === 'after' && this.since > RUNE.lift.waits); }
  places(host: PieceHost) {
    if (this.last) {
      const E = RUNE.end, p = host.player, c = this.chest(host), ease = (k: number) => { const q = Math.max(0, Math.min(1, k)); return q * q * (3 - 2 * q); }, on = ease(this.last.t / E.takes), up = ease((this.last.t - E.takes) / E.up), F = this.room.floor;
      // (on to the palm; and up, to stand beside the hollow, his face to it)
      // (upright on its right, for his arm comes from there and would lie across it)
      const side = c.x > this.middle + 40 ? -1 : 1, x = this.last.x + (c.x + side * 64 - this.last.x) * up, y = this.last.y + (F - 26 - this.last.y) * on + (c.y + 58 - (F - 26)) * up;
      p.x = x; p.y = y; p.vx = p.vy = 0; p.grounded = true; p.facing = up > 0.5 ? (-side as 1 | -1) : p.facing;
      Object.assign(this.it.hand, { x: x + 12, y: y + 24, up: 0, act: 'lies', k: 0 });
      this.it.landedAt = this.it.t;
      return true;
    }
    if (!this.stops() || !this.from) return false;
    const p = host.player, L = RUNE.lift, F = this.room.floor, deep = this.fight.row.under!.deep, ease = (k: number) => { const q = Math.max(0, Math.min(1, k)); return q * q * (3 - 2 * q); };
    const t = this.since - L.waits, over = ease(t / L.over), up = ease((t - L.over) / L.up), set = ease((t - L.over - L.up) / L.sets), low = SAID.stone.h;
    p.x = this.from.x + (this.from.hole - this.from.x) * over + (this.middle - this.from.hole) * set;
    p.y = F + deep - 18 * over - (deep + 40 - 18) * up + (40 - low) * set;
    p.vx = p.vy = 0;
    p.grounded = true;
    Object.assign(this.it.hand, { x: p.x, y: p.y + 30, up: 0, act: 'scratch', k: 1 });
    this.it.landedAt = this.it.t;
    return true;
  }
  /** LET HIM FINISH: his hand behind his ear till Pokey stands still, then all of it, by the road he took; and at the end his itch */
  private stepSaid(dt: number, host: PieceHost) {
    const S = this.said!, it = this.it, p = host.player, R = this.room, F = R.floor, f = this.fight, { k: big, lift } = this.sized(host), aside = this.aside(host), hand = it.hand;
    it.todo.length = it.prints.length = 0;
    it.landedAt = it.t;
    // (with something laid, his scratching belongs to the sentence: the hand does not go off and copy it on its own)
    if (S.knocks.length || S.mode !== 'ear' || S.itch > 0 || f.part === 'end') (it as unknown as Inside).itch = null;
    const swung = (host.swings ?? 0) > this.swings && !this.limp;
    this.swings = host.swings ?? 0;
    // (a stair holds him from above, and lets him up through it)
    for (const q of this.stairs) q.broken = f.part !== 'three' || p.y > q.y + 3;
    const to = (x: number, y: number, act: 'walk' | 'punch' | 'scratch', k: number) => { const s = Math.min(1, dt * (S.mode === 'says' ? 30 : 7)); hand.walk += Math.abs(x - hand.x) * s * 0.045; hand.x += (x - hand.x) * s; hand.y += (y - hand.y) * s; hand.up = 0; hand.act = act; hand.k = k; };
    const scratch = () => { this.strokes += dt; const at = f.part === 'end' ? this.chest(host) : it.belly; to(at.x + Math.sin(this.strokes * 15) * 30, at.y, 'scratch', 1); if (Math.floor(this.strokes * 5) !== Math.floor((this.strokes - dt) * 5)) { sound.playStep(); this.puff(hand.x, hand.y + 30, f.part === 'end' ? 9 : 4); if (f.part === 'end') host.shake(0.12); } };
    if (f.part === 'end') {
      const E = RUNE.end;
      this.since += dt;
      const s = this.since, at = (w: number) => s >= w && s - dt < w;
      if (s > E.waits && s < E.waits + E.scratches) scratch(); else if (s < E.offers) to(this.middle + (this.chest(host).x > this.middle + 40 ? -120 : 120), F, 'walk', 0); // (never before the hollow)
      else this.stepOffers(dt, host);
      if (at(E.breaks)) { const c = this.chest(host); sound.playCrumble(); sound.playKnock(); host.shake(0.8); for (const k of [-1, 0, 1]) this.puff(c.x + k * 22, c.y, 7); this.told.push({ t: it.t, what: 'the rune comes off' }); }
      if (at(E.says)) this.told.push({ t: it.t, what: 'he says it' });
      return;
    }
    const steer = host.steer ?? 0, air = !p.grounded && !p.climbing;
    for (const e of S.step(dt, { x: p.x - R.x0, up: F - p.y, f: p.facing, calm: p.grounded && !steer && Math.abs(p.vx) < 10 && !this.limp, moved: !this.limp && (steer !== 0 || air || !!p.climbing), swung, rolled: this.limp })) {
      this.told.push({ t: it.t, what: e.what === 'hit' ? (e.free ? 'rolled over by the knock' : 'A HEART by the knock') : 'q' in e ? `${e.what} ${['left', 'high', 'right'][e.q]}` : e.what });
      if (e.what === 'knocks') { const [x, up] = SAID.places[e.q]; sound.playCrumble(); host.shake(0.5); this.puff(R.x0 + x, F - up, 8); }
      else if (e.what === 'hit') { this.tumble(p.x - R.x0 <= e.x ? -1 : 1, 170); if (!e.free) this.hurt = { amount: 1, fromX: R.x0 + e.x, hold: true }; }
      else if (e.what === 'sentence') this.sighs();
      else if (e.what === 'walked') this.tumble(S.hand.f, 110);
      else if (e.what === 'done') { this.ring(); host.hush?.(); f.part = 'end'; this.since = 0; this.strokes = 0; host.shake(1); for (const [x, up] of SAID.places) this.puff(R.x0 + x, F - up, 14); }
    }
    if (f.part !== 'three') return;
    if (S.mode === 'says') { const px = S.at2; to(R.x0 + (px ?? S.hand.x), F - S.hand.up, S.hand.knock > 0 ? 'punch' : 'walk', S.hand.knock); hand.f = S.hand.f; }
    else if (S.itch > 0) scratch();
    else to(this.middle - aside + 176 * big, F - lift - 316 * big, 'scratch', 1); // (behind his ear)
  }
  /** AFTER IT: his hand lies down by Pokey, palm up, as it lay when he came in; and lifts him to what he has kept */
  private stepOffers(dt: number, host: PieceHost) {
    const it = this.it, E = RUNE.end, p = host.player, H = it.hand, s = this.since - E.offers, F = this.room.floor;
    // (palm up: as it lies)
    it.awake = 0;
    if (!this.last) {
      const x = Math.max(this.room.x0 + 84, Math.min(this.room.x1 - 40, p.x + 12)), k = Math.min(1, dt * 7);
      H.x += (x - H.x) * k; H.y += (F - H.y) * k; H.up = 0; H.act = 'lies';
      if (s < E.comes || !p.grounded || this.limp) return;
      this.last = { t: 0, x: p.x, y: p.y };
      this.told.push({ t: it.t, what: 'lifts him to it' });
      sound.playStoneSigh();
    }
    const was = this.last.t; this.last.t += dt;
    const top = E.takes + E.up;
    if (this.last.t >= top && was < top) sound.playRelicFound();
    if (this.last.t >= top + E.looks && !this.won) { this.won = true; this.told.push({ t: it.t, what: 'won' }); host.wins?.(RUNE.worth.won + RUNE.worth.heart * host.player.hp); }
  }
  /** THE SLAB IS WALKED UP ON, not hopped on: its low tiers let him through at the floor, so his feet are set on the one he walks into, and the engine's own floors hold him there */
  rock(host: PieceHost) {
    const p = host.player, F = this.room.floor;
    if (p.climbing) return;
    const H = this.holes, down = p.y > F + 60;
    // A HOLE IS A HOLE: it is hardly wider than he is, and the next slab's lip took him up again (a foot on it, or its hoist). With his middle over one he goes down it, clear of both
    if (H && this.fight.part === 'two' && p.vy >= 0 && p.y >= F - 1 && !down) {
      const i = H.at(p.x), x0 = H.row.x + i * H.row.w, x1 = x0 + H.row.w;
      if (!H.whole[i] && p.x > x0 + 8 && p.x < x1 - 8) { p.x = Math.max(x0 + 24, Math.min(x1 - 24, p.x)); if (p.y < F + 17) p.y = F + 17; return; }
    }
    // (under a slab that is whole his head stops at it)
    if (down && p.vy < 0) { if (H?.whole[H.at(p.x)] && p.y - 84 < F + 34) { p.y = F + 34 + 84; p.vy = 0; } return; }
    const base = down ? F + (this.fight.row.under?.deep ?? 0) : F, low = down ? this.fallen.flat() : [...this.slab, ...this.stone];
    if (p.vy < 0 || p.y <= base - 60 || p.y > base + 12) return;
    const top = low.reduce((a, q) => (!q.broken && p.x >= q.x && p.x <= q.x + q.width ? Math.min(a, q.y) : a), base);
    if (p.y > top) { p.y = top; p.vy = 0; }
  }
  private puff(x: number, y: number, n: number) { for (let k = 0; k < n; k++) this.bits.push({ x: x + (k - n / 2) * 8, y, vx: (k - n / 2) * 34, vy: -120 - 50 * (k % 3), t: 0.8 }); }
  hurts(): PieceHurt | null { return this.hurt; }
  respawn() {
    super.respawn();
    this.it.todo.length = this.it.prints.length = 0;
    this.fight.again();
    if (this.fight.slab === 'whole' && this.fight.part !== 'two' && this.fight.part !== 'after') for (const q of this.slab) q.broken = false;
    this.feels = null;
    this.gives = null;
    this.itchy = -1;
    this.said?.again();
    if (this.holes && this.fight.part === 'two') { this.holes.again(); for (const q of this.floors) q.broken = false; for (const q of this.fallen.flat()) q.broken = true; }
  }

  draw(ctx: CanvasRenderingContext2D, layer: PieceLayer, host: PieceHost) {
    this.watched = host.player;
    this.withReach(host, () => super.draw(ctx, layer, host));
    if (layer !== 'world') this.drawWaves(ctx, host);
  }
  /** the rune, edge on in its wall: three rings, the outer one the first. Asleep it is stone, awake it glows */
  private drawRune(ctx: CanvasRenderingContext2D) {
    const f = this.fight, F = this.room.floor, x = f.wall - f.row.side * 8, y = F - f.row.high, beat = 0.5 + 0.5 * Math.sin(this.pulse * 3);
    ctx.save();
    ctx.lineCap = 'round';
    const ring = (cx: number, cy: number, r: number, flat: number, w: number, c: string) => { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.ellipse(cx, cy, r * flat, r, 0, 0, 7); ctx.stroke(); };
    if (f.awake && !f.down) { ctx.fillStyle = C.glow; ctx.beginPath(); ctx.ellipse(x, y, 34 + 6 * beat, 62 + 8 * beat, 0, 0, 7); ctx.fill(); }
    const fell = f.down ? Math.min(1, f.over / RUNE.falls) : 0, stone = golemPlace(ctx, x - f.row.side * 26 * fell, Math.min(F - 34, y + 460 * fell * fell), 0, 2 * (0.42 + 0.5 * fell), 2);
    if (stone) { if (f.awake && !f.down) ring(x, y, 46, 0.42, 4.5, C.lit); }
    else for (let i = 2; i >= 1; i--) ring(x, y, 46 - i * 14, 0.42, 5, f.awake ? '#3b8f88' : C.asleep);
    if (stone) { /* (it is one round stone) */ } else if (!f.down) ring(x, y, 46, 0.42, 7, f.awake ? C.lit : C.asleep);
    else { const k = Math.min(1, f.over / RUNE.falls); ring(x - f.row.side * 26 * k, Math.min(F - 12, y + 460 * k * k), 46, 0.42 + 0.5 * k, 7 * (1 - 0.3 * k), C.asleep); }
    ctx.strokeStyle = C.dark; ctx.lineWidth = 4;
    const cracks = [[[-14, -36], [-4, -48], [6, -40]], [[-16, 14], [-6, 26], [4, 20]], [[8, -8], [18, 0], [10, 12]], [[-6, 38], [4, 46], [14, 36]]];
    for (let i = 0; i < Math.min(4, f.part === 'game' || f.down ? 0 : f.cracks + 1); i++) { ctx.beginPath(); cracks[i].forEach(([a, b], k) => (k ? ctx.lineTo(x + a, y + b) : ctx.moveTo(x + a, y + b))); ctx.stroke(); }
    // (THE SLAB SAVES HIM, and looks it: a light edge of its own, and gold from a second before the knock that sends the wave till the wave is by)
    if (f.slab !== 'gone' && !f.down) {
      const S = f.row.slab, next = this.it.todo[0], warm = f.waves.length > 0 || (f.awake && !!next && next.k === 'punch' && f.onRune(next.x, next.f) && next.at - this.it.t < 1);
      ctx.beginPath(); ctx.moveTo(S.x0 + 2, F - 4); ctx.lineTo(S.x0 + 24, F - 29); ctx.lineTo(S.x1 - 24, F - 29); ctx.lineTo(S.x1 - 2, F - 4);
      if (warm) { ctx.strokeStyle = '#ffd98a55'; ctx.lineWidth = 16; ctx.stroke(); }
      if (warm || !stone) { ctx.strokeStyle = warm ? '#ffd98a' : '#d5dbe4'; ctx.lineWidth = warm ? 6 : 4; ctx.stroke(); }
      ctx.strokeStyle = C.dark; ctx.lineWidth = 4;
    }
    if (f.slab === 'cracked') { const m = (f.row.slab.x0 + f.row.slab.x1) / 2; ctx.beginPath(); ctx.moveTo(m - 8, F - 28); ctx.lineTo(m + 6, F - 17); ctx.lineTo(m - 4, F - 4); ctx.moveTo(m + 6, F - 17); ctx.lineTo(m + 26, F - 9); ctx.stroke(); }
    ctx.restore();
  }
  /** every look of his face, in the order the gray ones are drawn (drawUnder): asleep, laughing, glad and sighing; in the third round his eyes go along the road and stop at Pokey */
  protected look(): GolemLook & { dy?: number } {
    const f = this.fight, part = f.part;
    const up = -this.high * SAID.high;
    if (this.dozes) return { eyes: 'sleep', mouth: 'doze', open: Math.max(0, Math.sin(this.pulse * 1.5)) };
    if (part === 'after' && this.glee > 0) { const ha = Math.abs(Math.sin(this.since * 15)), k = this.since < RUNE.lift.waits ? 1 : 0.35; return { eyes: 'laugh', mouth: 'laugh', open: ha * k, dy: -10 * ha * k }; }
    if (this.sigh > 0 || (part === 'end' && this.since > RUNE.end.waits && this.since < RUNE.end.says) || !!this.last) { const u = this.sigh > 0 ? 1 - this.sigh / RUNE.itch.sighs : 0.5; return { eyes: 'glad', mouth: 'smile', smile: this.happy, dy: up + 5 * Math.sin(Math.PI * u) }; }
    const p = this.watched, e = part === 'three' && p ? this.said!.eyes({ x: p.x - this.room.x0, up: this.room.floor - p.y }) : null;
    if (e) return { eyes: 'open', x: Math.max(-1, Math.min(1, (e.x - (this.middle - this.room.x0)) / 120)), y: 0.4, wide: e.on ? 1 : 0.45, blink: e.on && this.said!.still % 0.5 < 0.12 ? 1 : 0, mouth: 'smile', smile: this.happy * 0.6, dy: up };
    return up ? { ...super.look(), dy: up } : super.look();
  }
  /** Pokey, as the last frame saw him */
  private watched: { x: number; y: number } | null = null;
  /** the third ring: he sits in the middle, for the high place is between his eyes and not on one of them; he slides there as the round begins */
  protected aside(host: PieceHost) { return super.aside(host) * (1 - this.inside); }
  private inside = 0;
  /** the third ring where he sits low (sideways, and over the buttons): his head stands higher, only its picture, so that no ledge lies across his mouth and no place in his eyes (golemSentence.ts SAID.high; the lead, 12-24) */
  private high = 0;
  protected readonly vineOver = true;
  /** the storey under the floor: dark, but for what falls in through his holes; the slabs over it, and the places to knock on */
  protected drawUnder(ctx: CanvasRenderingContext2D, host: PieceHost) {
    const part = this.fight.part;
    this.drawShoulders(ctx, host);
    if (part !== 'three' && part !== 'after') this.drawChest(ctx, host);
    if (this.dozes) this.drawSleep(ctx, host); else if (part === 'after' && this.glee > 0) this.drawLaugh(ctx, host); else if (this.sigh > 0 || (part === 'end' && this.since > RUNE.end.waits && this.since < RUNE.end.says) || !!this.last) this.drawSigh(ctx, host);
    // (they stand before his face: whatever is drawn over it, shut eyes or a laugh, goes first, or it cuts their spears)
    this.drawMen(ctx, host);
    // (the vine hangs over his shoulder, whole: sideways most of it was behind it, and it is the way out from the wave; READ-1, 12-23)
    this.drawVine(ctx);
    if (this.dawn > 0) this.drawStorey(ctx, host);
    this.drawRest(ctx, host);
    if (part === 'three' || part === 'end') { if (this.sigh <= 0) this.drawEyes(ctx, host); this.drawSaid(ctx); } else this.drawRune(ctx);
    this.drawRings(ctx);
  }
  /** the flag of the second round, before the hall (the engine's own stands behind it: ENG-W6LEAF, 12-24), its pennant away from the wall */
  private drawRest(ctx: CanvasRenderingContext2D, host: PieceHost) {
    const q = this.rest;
    if (!q || this.inside >= 1) return;
    q.lit ||= host.flag?.()?.x === q.x;
    ctx.save();
    ctx.globalAlpha = 1 - this.inside;
    ctx.translate(q.x, this.room.floor); if (q.away > 0) ctx.scale(-1, 1);
    drawCheckpointArt(ctx, 0, 0, !!q.lit, this.pulse);
    ctx.restore();
  }
  /** the third ring: its stairs, the plain stone, the places to knock on, and the road he has laid: gold what the giant will do, pale what he has walked since */
  private drawSaid(ctx: CanvasRenderingContext2D) {
    const S = this.said!, R = this.room, F = R.floor, at = (x: number, up: number) => [R.x0 + x, F - up] as const, over = this.fight.part === 'end';
    ctx.save();
    ctx.lineCap = ctx.lineJoin = 'round';
    ctx.strokeStyle = '#3a3f49'; ctx.lineWidth = 2;
    if (!over) for (const [a, b, up] of SAID.steps) { const [x, y] = at(a, up); if (golemThing(ctx, 'step', x, y, b - a, 21)) continue; ctx.fillStyle = '#6d7582'; ctx.beginPath(); ctx.moveTo(x + 2, y); ctx.lineTo(x + b - a - 2, y); ctx.lineTo(x + b - a + 11, y + 21); ctx.lineTo(x - 11, y + 21); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#a9b1bd'; ctx.fillRect(x + 3, y, b - a - 6, 5); }
    { const Q = SAID.stone, [x, y] = at(Q.x0, 0); if (!golemThing(ctx, 'stone', x - 13, y - Q.h - 1, Q.x1 - Q.x0 + 26, Q.h + 1)) { ctx.fillStyle = '#8f97a3'; ctx.beginPath(); ctx.moveTo(x - 13, y); ctx.lineTo(x + 12, y - Q.h - 1); ctx.lineTo(x + Q.x1 - Q.x0 - 12, y - Q.h - 1); ctx.lineTo(x + Q.x1 - Q.x0 + 13, y); ctx.fill(); ctx.stroke(); } }
    if (!over) {
      const n = S.knocks.length ? S.knocks[S.knocks.length - 1].i + 1 : 0, dots = (from: number, to: number, r: number, c: string, alpha: number) => { ctx.fillStyle = c; ctx.globalAlpha = alpha; let far = 0; for (let i = Math.max(1, from); i < to; i++) { far += Math.hypot(S.road[i][0] - S.road[i - 1][0], S.road[i][1] - S.road[i - 1][1]); if (far < 17) continue; far = 0; const [x, y] = at(S.road[i][0], S.road[i][1] + 7); ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); } ctx.globalAlpha = 1; };
      dots(1, n, 4, '#ffd98a', 0.95);
      dots(n, S.road.length, 2.6, '#dfe6ee', 0.4);
      SAID.places.forEach(([px, up], q) => {
        const [x, y] = at(px, up), i = S.knocks.findIndex((k) => k.q === q), asks = S.asks.includes(q), beat = 0.5 + 0.5 * Math.sin(this.pulse * 3 + q);
        if (asks) { ctx.fillStyle = i >= 0 ? '#ffd98a55' : C.glow; ctx.beginPath(); ctx.arc(x, y, 30 + 4 * beat, 0, 7); ctx.fill(); }
        if (i >= 0) { goldStone(ctx, x, y, i + 1, S.lit[q]); return; }
        if (golemPlace(ctx, x, y, 0)) { if (asks) { ctx.strokeStyle = C.lit; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(x, y, 24, 0, 7); ctx.stroke(); } return; }
        ctx.strokeStyle = asks ? C.lit : '#3f4753'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(x, y, 19, 0.7, 5.6); ctx.stroke(); ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(x, y, 7, 0, 7); ctx.stroke();
      });
      // (HE STOOD WRONG: here is a place where nothing comes. A soft light on it, from above, and no word)
      if (S.stand) {
        const [x, y] = at(...S.stand), beat = 0.5 + 0.5 * Math.sin(this.pulse * 2.4);
        ctx.fillStyle = '#ffe9b8'; ctx.globalAlpha = 0.2 + 0.07 * beat; ctx.beginPath(); ctx.moveTo(x - 14, y - 118); ctx.lineTo(x + 14, y - 118); ctx.lineTo(x + 40, y); ctx.lineTo(x - 40, y); ctx.fill();
        ctx.globalAlpha = 0.45 + 0.3 * beat; ctx.beginPath(); ctx.ellipse(x, y + 1, 40, 8, 0, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
      }
      if (S.bad) { const [x, y] = at(S.bad.x, S.bad.up); ctx.globalAlpha = 0.6 + 0.4 * Math.sin(this.pulse * 8); ctx.strokeStyle = '#ff6b4a'; ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(x, y + 4, 34, 10, 0, 0, 7); ctx.stroke(); ctx.globalAlpha = 1; }
    }
    ctx.restore();
  }
  /** WHERE IT WILL COME DOWN: his print burns down there (copyHandPiece.ts), and its rim stands, whole, till the hand has come; so the reason is in the picture */
  private drawRings(ctx: CanvasRenderingContext2D) {
    ctx.save();
    ctx.strokeStyle = '#ffd98a'; ctx.lineWidth = 3.5;
    const ring = (x: number, y: number) => { ctx.beginPath(); ctx.ellipse(x, y + 8, 46, 12, 0, 0, 7); ctx.stroke(); };
    for (const q of this.it.prints) { const x = q.k === 'punch' ? q.x + q.f * COPY.fist : q.x; ring(x, q.y); this.drawDeed(ctx, q.k, x, q.y + (this.fight.part === 'two' && q.y < this.room.floor + 60 ? 19 : 34), 1); }
    // (a slab that was knocked on: this is what it wants)
    if (this.gives && this.fight.part === 'two' && this.holes!.whole[this.gives.i]) this.drawDeed(ctx, 'hop', this.holes!.mid(this.gives.i), this.room.floor + 17, 0.75 + 0.25 * Math.sin(this.pulse * 9), 1.35);
    for (const q of this.stood) { ctx.globalAlpha = Math.min(1, q.t * 5); ring(q.x, q.y); }
    ctx.restore();
  }
  /** the third ring: his eyes go along the road, and stop at Pokey if he stands on it, wide, and blink; over the ones he has */
  private drawEyes(ctx: CanvasRenderingContext2D, host: PieceHost) {
    if (loadGolem('face')) return;
    const R = this.room, p = host.player, e = this.fight.part === 'three' ? this.said!.eyes({ x: p.x - R.x0, up: R.floor - p.y }) : null;
    if (!e) return;
    const { k: big, lift } = this.sized(host), aside = this.aside(host), look = Math.max(-1, Math.min(1, (e.x - (this.middle - R.x0)) / 120)), blink = e.on && this.said!.still % 0.5 < 0.12 ? 0.15 : 1, r = e.on ? 19 : 15;
    ctx.save();
    ctx.translate(this.middle - aside, R.floor - lift); ctx.scale(big, big);
    for (const s of [-1, 1]) {
      ctx.fillStyle = '#5d6470'; ctx.beginPath(); ctx.ellipse(s * 70, -330, 42, 33, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#23262d'; ctx.beginPath(); ctx.ellipse(s * 70, -330, e.on ? 42 : 40, (e.on ? 34 : 23) * blink, 0, 0, 7); ctx.fill();
      ctx.fillStyle = e.on ? '#fff6dc' : '#ffd98a'; ctx.beginPath(); ctx.ellipse(s * 70 + look * 18, -330 + (e.on ? 5 : 2), r, r * blink, 0, 0, 7); ctx.fill();
      if (e.on) { ctx.fillStyle = '#23262d'; ctx.beginPath(); ctx.ellipse(s * 70 + look * 18, -325, 6, 6 * blink, 0, 0, 7); ctx.fill(); }
    }
    ctx.restore();
  }
  /** WHAT IT WILL DO THERE: a foot, or a fist, in the stone under the ring. A knock and a jump are two things, and only one of them opens a floor */
  private drawDeed(ctx: CanvasRenderingContext2D, k: 'hop' | 'punch', x: number, y: number, alpha: number, big = 1) {
    ctx.save();
    ctx.translate(x, y); ctx.scale(big, big); ctx.globalAlpha = alpha; ctx.fillStyle = '#ffd98a'; ctx.strokeStyle = '#23262d'; ctx.lineWidth = 3;
    ctx.beginPath();
    if (k === 'hop') { ctx.ellipse(-3, 1, 11, 7, 0, 0, 7); for (const [a, b] of [[10, -6], [13, 0], [11, 6]]) { ctx.moveTo(a + 3.4, b); ctx.arc(a, b, 3.4, 0, 7); } } else { ctx.roundRect(-11, -9, 22, 18, 6); }
    ctx.stroke(); ctx.fill();
    if (k === 'punch') { ctx.lineWidth = 2; ctx.beginPath(); for (const a of [-4, 1, 6]) { ctx.moveTo(a, -7); ctx.lineTo(a, 1); } ctx.stroke(); }
    ctx.restore();
  }
  /** HIS SHOULDERS, both, always there: what his arm hangs from. The one it hangs from moves with it */
  private drawShoulders(ctx: CanvasRenderingContext2D, host: PieceHost) {
    const { k, lift } = this.sized(host), H = this.it.hand, F = this.room.floor, l = H.x < this.middle ? -1 : 1, R = this.room;
    ctx.save();
    ctx.beginPath(); ctx.rect(R.x0, F - 1200, R.x1 - R.x0, 1200); ctx.clip();
    for (const s of [-1, 1]) {
      const x = this.middle + s * 190, y = F - 158 * k - lift * 0.6 + (s === l ? (H.y - H.up - F) * 0.2 : 0);
      if (golemShoulder(ctx, s as 1 | -1, x, y, (1 + k) / 2)) continue;
      ctx.fillStyle = '#5d6470'; ctx.strokeStyle = '#3a3f49'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(x + s * 60, y + 120); ctx.lineTo(x - s * 46, y + 96); ctx.quadraticCurveTo(x - s * 66, y - 6, x - s * 30, y - 42); ctx.quadraticCurveTo(x + s * 6, y - 66, x + s * 60, y - 50); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#6f8069'; ctx.beginPath(); ctx.ellipse(x + s * 10, y - 52, 26, 6, s * 0.1, 0, 7); ctx.fill();
    }
    ctx.restore();
  }
  private drawMen(ctx: CanvasRenderingContext2D, host: PieceHost) {
    // (on the shoulder that has no face behind it: sideways and over the buttons he sits to the left, and that is the right one)
    const { k, lift } = this.sized(host), H = this.it.hand, F = this.room.floor, s = k > 1.05 ? -1 : 1, y = F - 158 * k - lift * 0.6 - 52 + ((H.x < this.middle ? -1 : 1) === s ? (H.y - H.up - F) * 0.2 : 0);
    this.men.forEach((m, i) => { m.x = this.middle + s * (186 - i * 20); m.y = y + [3, -2, 0][i]; m.face = (m.turned ? s : -s) as 1 | -1; drawSentryMan(ctx, m, 1); });
  }
  /** the rune on his chest, three rings of dead stone; a little warmer with every crack, and at the end it glows */
  private drawChest(ctx: CanvasRenderingContext2D, host: PieceHost) {
    const { x, y } = this.chest(host), end = this.fight.part === 'end', g = end ? 1 : this.happy * 0.5, off = end ? this.since - RUNE.end.breaks : -1;
    if (off >= 0) {
      // (behind it: a hollow, and something in it, wrapped in cloth)
      const near = this.last ? Math.max(0, Math.min(1, (this.last.t - RUNE.end.takes - RUNE.end.up + 0.3) * 2)) : 0, beat = 0.5 + 0.5 * Math.sin(this.pulse * 3);
      ctx.save();
      const stone = golemChest(ctx, 'hollow', x, y);
      if (!stone) { ctx.fillStyle = '#15171c'; ctx.strokeStyle = '#3a3f49'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(x, y, 35, 0, 7); ctx.fill(); ctx.stroke(); }
      ctx.fillStyle = '#ffd98a'; ctx.globalAlpha = 0.12 + 0.1 * beat + 0.3 * near; ctx.beginPath(); ctx.arc(x, y + 6, 26 + 3 * beat, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
      if (!golemPacket(ctx, x, y)) {
      ctx.fillStyle = '#d9c9a3'; ctx.strokeStyle = '#4a4030'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x - 19, y + 24); ctx.quadraticCurveTo(x - 23, y + 2, x - 8, y - 2); ctx.lineTo(x - 13, y - 13); ctx.lineTo(x, y - 7); ctx.lineTo(x + 13, y - 13); ctx.lineTo(x + 8, y - 2); ctx.quadraticCurveTo(x + 23, y + 2, x + 19, y + 24); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#9c4a3c'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x - 9, y - 2); ctx.lineTo(x + 9, y - 2); ctx.stroke();
      }
      ctx.restore();
      if (off < 1 && !golemChest(ctx, 'rune', x + 26 * off, Math.min(this.room.floor - 20, y + 900 * off * off), off * 2.6)) { ctx.save(); ctx.lineWidth = 5; ctx.strokeStyle = '#8a7a58'; for (const [k, q] of [[30, -1], [19, 0], [8, 1]] as const) { ctx.beginPath(); ctx.arc(x + q * 40 * off, Math.min(this.room.floor - 8, y + 900 * off * off), k, 0.5 + off * 4 * q, 3.2 + off * 4 * q); ctx.stroke(); } ctx.restore(); }
      return;
    }
    ctx.save();
    if (golemChest(ctx, 'rune', x, y)) { if (g > 0) golemPlace(ctx, x, y, g, 1.42, 1.42, true); ctx.restore(); return; }
    ctx.lineWidth = 5; ctx.strokeStyle = '#454b57';
    for (const r of [30, 19, 8]) { ctx.beginPath(); ctx.arc(x, y, r, 0.5, 5.9); ctx.stroke(); }
    if (g > 0) { ctx.globalAlpha = g; ctx.strokeStyle = end ? '#ffd98a' : '#8a7a58'; for (const r of [30, 19, 8]) { ctx.beginPath(); ctx.arc(x, y, r, 0.5, 5.9); ctx.stroke(); } }
    ctx.restore();
  }
  /** his eyes shut and a long breath out, over the face he has: his mouth a little wider each time */
  private drawSigh(ctx: CanvasRenderingContext2D, host: PieceHost) {
    if (loadGolem('face')) return;
    const { k: big, lift } = this.sized(host), aside = this.aside(host), F = this.room.floor, w = 44 + 40 * this.happy, d = 8 + 26 * this.happy, u = this.sigh > 0 ? 1 - this.sigh / RUNE.itch.sighs : 0.5;
    ctx.save();
    ctx.lineCap = 'round';
    ctx.translate(this.middle - aside, F - lift + 5 * Math.sin(Math.PI * u)); ctx.scale(big, big);
    ctx.fillStyle = '#5d6470'; ctx.fillRect(-124, -366, 100, 72); ctx.fillRect(24, -366, 100, 72); ctx.fillRect(-98, -248, 196, 62);
    ctx.strokeStyle = '#23262d'; ctx.lineWidth = 9;
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * 70 - 36, -334); ctx.quadraticCurveTo(s * 70, -308, s * 70 + 36, -334); ctx.stroke(); }
    ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(-w, -228); ctx.quadraticCurveTo(0, -228 + d * 2, w, -228); ctx.stroke();
    ctx.restore();
  }
  /** ASLEEP: his eyes shut, heavy, and his mouth a little open as he breathes out; over the ones he has */
  private drawSleep(ctx: CanvasRenderingContext2D, host: PieceHost) {
    if (loadGolem('face')) return;
    const { k: big, lift } = this.sized(host), aside = this.aside(host), F = this.room.floor, out = Math.max(0, Math.sin(this.pulse * 1.5));
    ctx.save();
    ctx.lineCap = 'round';
    ctx.translate(this.middle - aside, F - lift); ctx.scale(big, big);
    ctx.fillStyle = '#5d6470'; ctx.fillRect(-124, -366, 248, 48); ctx.fillRect(-124, -318, 100, 24); ctx.fillRect(24, -318, 100, 24); ctx.fillRect(-98, -248, 196, 62);
    ctx.strokeStyle = '#23262d'; ctx.lineWidth = 9;
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * 70 - 38, -326); ctx.quadraticCurveTo(s * 70, -308, s * 70 + 38, -326); ctx.stroke(); }
    ctx.fillStyle = '#23262d'; ctx.beginPath(); ctx.ellipse(0, -218, 30 - 8 * out, 4 + 9 * out, 0, 0, 7); ctx.fill();
    ctx.restore();
  }
  /** his mouth open and his eyes shut, over the ones he has */
  private drawLaugh(ctx: CanvasRenderingContext2D, host: PieceHost) {
    if (loadGolem('face')) return;
    const { k: big, lift } = this.sized(host), aside = this.aside(host), F = this.room.floor, /** (from the laugh's own start, so that its sound can fall on it: his head is up at 0.1 s and every 0.21 s after) */ ha = Math.abs(Math.sin(this.since * 15)), k = this.since < RUNE.lift.waits ? 1 : 0.35;
    ctx.save();
    ctx.lineCap = 'round';
    ctx.translate(this.middle - aside, F - lift - 10 * ha * k); ctx.scale(big, big);
    ctx.fillStyle = '#5d6470'; ctx.fillRect(-122, -364, 244, 68); ctx.fillRect(-88, -248, 176, 52);
    ctx.strokeStyle = '#23262d'; ctx.lineWidth = 10;
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * 70 - 34, -318); ctx.quadraticCurveTo(s * 70, -362, s * 70 + 34, -318); ctx.stroke(); }
    ctx.fillStyle = '#23262d'; ctx.beginPath(); ctx.moveTo(-76, -240); ctx.quadraticCurveTo(0, -226, 76, -240); ctx.quadraticCurveTo(60, -196 + 26 * ha * k, 0, -188 + 30 * ha * k); ctx.quadraticCurveTo(-60, -196 + 26 * ha * k, -76, -240); ctx.fill();
    ctx.restore();
  }
  private drawStorey(ctx: CanvasRenderingContext2D, host: PieceHost) {
    const H = this.holes!, U = this.fight.row.under!, R = this.room, F = R.floor, L = F + U.deep, w = U.w, wide = R.x1 - R.x0;
    ctx.save();
    ctx.globalAlpha = this.dawn;
    const stone = golemBack(ctx, R.x0, R.x1, F, F + U.deep);
    if (stone) { ctx.fillStyle = 'rgba(12,12,16,0.45)'; ctx.fillRect(R.x0, F, wide, U.deep); } else { ctx.fillStyle = '#1d2129'; ctx.fillRect(R.x0, F, wide, U.deep); }
    // (the third one lit: the whole storey is light)
    if (this.glee > 0) { ctx.globalAlpha = this.dawn * this.glee * (stone ? 0.32 : 0.75); ctx.fillStyle = stone ? '#ffcf7e' : '#a8895a'; ctx.fillRect(R.x0, F, wide, U.deep); ctx.globalAlpha = this.dawn; }
    if (!stone) ctx.fillStyle = '#272c36'; if (!stone) for (let k = 0; k < 7; k++) ctx.fillRect(R.x0 + ((k * 83) % (wide - 60)), F + 60 + ((k * 47) % 170), 58, 3);
    // (the light falls on just what he reaches)
    for (let i = 0; i < HOLES.n; i++) if (!H.whole[i]) {
      if (golemBeam(ctx, U.x + (i + 0.5) * w, F, w, U.deep)) continue;
      ctx.fillStyle = '#ffd98a2e'; ctx.beginPath(); ctx.moveTo(U.x + i * w, F); ctx.lineTo(U.x + (i + 1) * w, F); ctx.lineTo(Math.min(U.x + HOLES.n * w, U.x + (i + 2) * w), L); ctx.lineTo(Math.max(U.x, U.x + (i - 1) * w), L); ctx.fill();
      ctx.fillStyle = '#ffd98a'; ctx.fillRect(Math.max(U.x, U.x + (i - 1) * w), L, (Math.min(HOLES.n, i + 2) - Math.max(0, i - 1)) * w, 4);
    }
    // THE PLACES: cut in the stone and asleep, paler where the light falls; once he has knocked on one it is lit FOR GOOD, gold and whole, and nothing puts it out (READ-1, 12-23)
    const sign = (i: number) => {
      const x = H.mid(i), y = L - 52, beat = 0.5 + 0.5 * Math.sin(this.pulse * 3 + i);
      if (H.broken[i]) {
        const r = 34 + 5 * beat + 60 * Math.max(this.flash, this.glee * 0.5);
        ctx.fillStyle = '#ffd98a40'; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
        ctx.strokeStyle = '#ffd98a'; ctx.lineWidth = 4; ctx.beginPath(); for (let k = 0; k < 8; k++) { const a = k * 0.785 + this.pulse * 0.3; ctx.moveTo(x + Math.cos(a) * 27, y + Math.sin(a) * 27); ctx.lineTo(x + Math.cos(a) * (33 + 4 * beat), y + Math.sin(a) * (33 + 4 * beat)); } ctx.stroke();
        if (golemPlace(ctx, x, y, 1, 1.08, 1.08)) return;
        ctx.fillStyle = '#ffd98a'; ctx.beginPath(); ctx.arc(x, y, 22, 0, 7); ctx.fill(); ctx.fillStyle = '#fff6dc'; ctx.beginPath(); ctx.arc(x, y, 12, 0, 7); ctx.fill();
        return;
      }
      if (golemPlace(ctx, x, y, H.lit(i) ? 0.35 : 0)) return;
      ctx.strokeStyle = H.lit(i) ? '#cfc5a8' : '#3f4753'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(x, y, 19, 0.7, 5.6); ctx.stroke(); ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(x, y, 7, 0, 7); ctx.stroke();
    };
    for (const i of H.places) if (!H.broken[i]) sign(i);
    if (!golemFloor(ctx, R.x0, R.x1, L, L + 624)) { ctx.fillStyle = '#777f8c'; ctx.fillRect(R.x0, L + 4, wide, 620); }
    const slab = (x: number, y: number, crack = false) => { if (golemThing(ctx, crack ? 'slabCracked' : 'slab', x, y, w, 34)) return; ctx.fillStyle = '#a0a8b4'; ctx.strokeStyle = '#3a3f49'; ctx.lineWidth = 2; ctx.beginPath(); ctx.rect(x + 1, y, w - 2, 34); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x + w * 0.35, y); ctx.lineTo(x + w * 0.5, y + 14); ctx.lineTo(x + w * 0.42, y + 34); ctx.moveTo(x + w * 0.5, y + 14); ctx.lineTo(x + w * 0.75, y + 22); ctx.stroke(); };
    for (let i = 0; i < HOLES.n; i++) {
      const gives = this.gives?.i === i ? Math.max(0, this.gives.t - 1.6) : 0;
      if (H.whole[i]) slab(U.x + i * w, F + (gives > 0 ? 5 * Math.abs(Math.sin(gives * 14)) : 0), this.gives?.i === i);
      // (and through its cracks a little light falls, flickering)
      if (gives > 0 && H.whole[i]) { ctx.save(); ctx.globalAlpha = this.dawn * gives * (0.45 + 0.4 * Math.sin(this.pulse * 31)); ctx.fillStyle = '#ffd98a'; ctx.beginPath(); ctx.moveTo(U.x + (i + 0.4) * w, F + 34); ctx.lineTo(U.x + (i + 0.6) * w, F + 34); ctx.lineTo(U.x + (i + 0.95) * w, L); ctx.lineTo(U.x + (i + 0.05) * w, L); ctx.fill(); ctx.restore(); }
      if (H.lying[i] && !golemThing(ctx, 'heap', U.x + i * w + 6, L - 28, w - 12, 29)) { ctx.fillStyle = '#a0a8b4'; ctx.strokeStyle = '#3a3f49'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(U.x + i * w + 2, L); ctx.lineTo(U.x + i * w + 14, L - 28); ctx.lineTo(U.x + (i + 1) * w - 14, L - 28); ctx.lineTo(U.x + (i + 1) * w - 2, L); ctx.fill(); ctx.stroke(); }
    }
    // (what burst on a place lies in crumbs to its sides)
    ctx.fillStyle = '#8d8674'; for (const i of H.places) if (!H.whole[i] && !H.falling.some((q) => q.i === i)) for (const [a, b] of [[8, 11], [17, 7], [w - 9, 10], [w - 19, 8]]) if (!golemCrumb(ctx, i + a, U.x + i * w + a, L, b)) { ctx.beginPath(); ctx.roundRect(U.x + i * w + a - b / 2, L - b + 1, b, b, 2); ctx.fill(); }
    for (const i of H.places) if (H.broken[i]) sign(i);
    for (const q of H.falling) slab(U.x + q.i * w, F + (U.deep - 34) * (1 - q.t / HOLES.fall) ** 2);
    { const x = U.x + HOLES.n * w; if (golemThing(ctx, 'slab', x, F, R.x1 - x, 34)) { if (U.x > R.x0) golemThing(ctx, 'slab', R.x0, F, U.x - R.x0, 34); } else { ctx.fillStyle = '#777f8c'; if (U.x > R.x0) ctx.fillRect(R.x0, F, U.x - R.x0, 34); ctx.fillRect(x, F, R.x1 - x, 34); } }
    const v = host.view; if (!drawHallSides(ctx, R.x0, R.x1, F, v.x - 60, v.x + v.w + 60, F, F + U.deep + 620)) { ctx.fillStyle = '#323742'; ctx.fillRect(v.x - 60, F, R.x0 - v.x + 60, U.deep + 620); ctx.fillRect(R.x1, F, v.x + v.w + 60 - R.x1, U.deep + 620); }
    ctx.restore();
  }
  private drawWaves(ctx: CanvasRenderingContext2D, host: PieceHost) {
    const F = this.room.floor, { wide: half, tall, trembles } = RUNE.wave;
    ctx.save();
    ctx.fillStyle = C.wave;
    for (const w of this.fight.waves) {
      if (w.wait > 0) {
        // (THE FLOOR TREMBLES, from the fist outward: stones jump on it, farther out each moment, before anything goes)
        const k = 1 - w.wait / RUNE.wave.swells, far = trembles * k;
        ctx.globalAlpha = 1;
        if (!golemShiver(ctx, w.x, F, w.d as 1 | -1, far, trembles, this.pulse)) {
        for (let i = 0; i * 17 < far; i++) { const x = w.x + w.d * (i * 17 + 6), up = 13 * Math.abs(Math.sin(this.pulse * 17 + i * 1.9)) * (1 - 0.4 * (i * 17) / trembles); ctx.beginPath(); ctx.roundRect(x - 5, F - up - 9, 10, 8, 3); ctx.fill(); }
        ctx.strokeStyle = C.wave; ctx.lineWidth = 4; ctx.beginPath(); for (let d = 0; d <= far; d += 9) ctx.lineTo(w.x + w.d * d, F + 5 + 4 * Math.sin(d * 0.35 + this.pulse * 40)); ctx.stroke();
        }
      }
      // (under the slab it goes by low, and the slab jumps)
      const S = this.fight.row.slab, under = this.fight.slab !== 'gone' && w.x > S.x0 && w.x < S.x1, k = w.wait > 0 ? 0.35 + 0.3 * (1 - w.wait / RUNE.wave.swells) : 1, up = (under ? 12 : tall) * k;
      ctx.globalAlpha = w.free ? 0.75 : 1;
      if (golemWave(ctx, 'wave', w.x + w.d * half * 0.4, F + 1, w.d as 1 | -1, up / 33)) continue;
      ctx.beginPath(); ctx.moveTo(w.x - w.d * half * 2.6, F); ctx.quadraticCurveTo(w.x - w.d * half * 0.4, F - up * 0.5, w.x + w.d * half * 0.2, F - up); ctx.quadraticCurveTo(w.x + w.d * half * 1.5, F - up * 0.95, w.x + w.d * half * 1.2, F - up * 0.45); ctx.quadraticCurveTo(w.x + w.d * half * 0.7, F - up * 0.35, w.x + w.d * half, F); ctx.fill();
    }
    if (this.sweep !== null) { const x = this.sweep, H = RUNE.sweep.h; ctx.globalAlpha = 1; if (!golemWave(ctx, 'sweep', x, F + 1, this.fight.row.side < 0 ? 1 : -1, (0.94 + 0.06 * Math.sin(this.pulse * 23)))) { ctx.globalAlpha = 0.85; ctx.beginPath(); ctx.moveTo(x - 60, F); ctx.quadraticCurveTo(x - 6, F - H * 2.2, x + 34, F - 8); ctx.lineTo(x + 40, F); ctx.fill(); } }
    // (one breath of standing still, over his head: when it is round, the giant speaks)
    const S = this.said, hero = host.player;
    if (S && this.fight.part === 'three' && S.mode === 'ear' && S.laid && S.still > 0.15) { ctx.lineWidth = 5; ctx.strokeStyle = '#ffd98a55'; ctx.beginPath(); ctx.arc(hero.x, hero.y - 116, 12, 0, 7); ctx.stroke(); ctx.strokeStyle = '#ffd98a'; ctx.beginPath(); ctx.arc(hero.x, hero.y - 116, 12, -1.57, -1.57 + (6.283 * Math.min(S.still, SAID.breath)) / SAID.breath); ctx.stroke(); }
    if (this.fight.part === 'end' && this.since >= RUNE.end.says && this.since < RUNE.end.says + RUNE.end.for) {
      const v = host.view, words = GOLEM_ITCH.split(' '), half = v.w > 700 ? words.length : 5;
      // (a little smaller on a short phone: its first word touched the badge of his lives)
      ctx.fillStyle = '#ffe9b8'; ctx.font = `700 ${v.h > v.w && v.h < v.w * 1.9 ? 23 : 27}px 'Outfit', sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = 6; ctx.strokeStyle = '#23262dcc';
      [words.slice(0, half), words.slice(half)].forEach((w, i) => { const y = v.y + v.h * (v.w > v.h ? 0.225 : 0.16) + i * 34; ctx.strokeText(w.join(' '), this.middle, y); ctx.fillText(w.join(' '), this.middle, y); });
    }
    ctx.fillStyle = C.bits;
    for (const b of this.bits) { ctx.globalAlpha = Math.min(1, b.t * 2); ctx.beginPath(); ctx.arc(b.x, b.y, 4.5, 0, 7); ctx.fill(); }
    ctx.restore();
  }
}
/** one hand on a stage: a level that lays a fight has the one that fights */
export const GOLEM_HAND_PIECE: PieceKind = { id: COPY_HAND_PIECE.id, start: (stage, host) => {
  if (!stage.copies || !stage.fight) return COPY_HAND_PIECE.start(stage, host);
  // (no door here: he is what the level is for, and "Reach the shrine" would be a lie)
  if (stage.fight.under) { const i = stage.collectibles.findIndex((c) => c.type === 'exit_totem'); if (i >= 0) stage.collectibles.splice(i, 1); }
  return new GolemPiece(stage.copies, stage.fight, host, stage.vines);
} };
