/**
 * pieces/sentryPiece — THE STONE SENTRIES on the piece hook (sentryMan.ts has the rule; direct/lay.ts Beat.sentries lays them): hears his knock (a tap facing one of them),
 * runs them over the stage's own floors, says what they did as moments a line or a door may wait on. Where he has crossed an edge they stop at, stands, and looks back at
 * them, a breath later their mosses go up, the flower first. They hurt nobody and are no floor and no wall. Other pieces (7-9's) reach them by `men`.
 */
import { HEAVY, HeavyHall, type HeavyLaid, type HeavyWhat } from '../heavyHall.ts';
import { drawHallDoor, drawPlate, drawTile } from '../heavyHallArt.ts';
import type { Platform } from '../types.ts';
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import { sound } from '../audio.ts';
import { drawGift, drawSentryMan, drawWindow, warmSentries } from '../sentryArt.ts';
import { SENTRY, Sentries, type Man, type SentryEvent, type SentryRow } from '../sentryMan.ts';

export class SentryPiece implements StagePiece {
  readonly kind = 'sentry';
  readonly layers: readonly PieceLayer[] = ['world', 'front', 'screen'];
  men: Sentries;
  readonly log: Array<{ t: number; what: SentryEvent['what'] | HeavyWhat | 'knock' | 'goodbye' | 'got'; who: number }> = [];
  private hit = false; private looks = 0; private bye = false; private tock = 0;
  /** the piece he stands still on (its two ends), if the last sentry should be shoved up on to it: 7-9 says so */
  piece?: readonly [number, number];
  /** the hall they come along in, if there is one: its tiles, its plate, its door; what is said in it now, and until when */
  hall?: HeavyHall;
  line: { text: string; until: number } | null = null;
  private readonly told = new Set<string>(); private sunk = 0; private atDoor = 0; private wasAt = false; private bits: Array<{ x: number; y: number; vx: number; vy: number; t: number }> = [];
  constructor(readonly rows: readonly SentryRow[], private readonly easy: boolean, private readonly laid?: HeavyLaid, private readonly floors: readonly Platform[] = []) { this.men = new Sentries(rows, easy); this.enter(); warmSentries(); }
  private enter() {
    const h = this.laid; if (!h) return;
    this.hall = new HeavyHall(h, this.floors, this.men.breath);
    this.men.plate = { ...h.plate, dents: [h.plate.x0 + HEAVY.dents[0], h.plate.x0 + HEAVY.dents[1]] }; this.men.byeFrom = h.door + HEAVY.past;
  }
  settle() { warmSentries(); }
  /** he is through the door they hold: he stops and looks back, till their mosses are down */
  stops(): boolean { return !!this.hall?.through && !(this.bye && this.men.men.every((m) => m.phase !== 'moss')); }

  step(dt: number, host: PieceHost) {
    const p = host.player, tap = (p.punching || p.kicking) && !this.hit, say = (what: (typeof this.log)[number]['what'], who: number) => this.log.push({ t: host.t, what, who });
    this.hit = !!(p.punching || p.kicking);
    if (tap) { const i = this.men.near(p.x, p.y, p.facing); if (i >= 0) { say('knock', i); this.men.knock(i); } else { const j = this.men.near(p.x, p.y, p.facing, SENTRY.close); if (j >= 0 && this.men.men[j].phase === 'asleep') { say('stirs', j); this.men.stirs(j); sound.playLand(0.15); } } }
    const had = this.men.men.map((m) => !!m.gift?.got);
    for (const e of this.men.step(dt, p, host.platforms, this.piece)) {
      const m = this.men.men[e.who], id = m.row.id; say(e.what, e.who);
      if (e.what === 'heard') sound.playStoneHears();
      else if (e.what === 'opens') { sound.playPuzzle('lift'); if (id) host.moment?.(`sentry:awake:${id}`); }
      else if (e.what === 'thanked') { if (id) host.moment?.(`sentry:thanked:${id}`); }
      else if (e.what === 'shivers') sound.playCrumble();
      else if (e.what === 'taps') sound.playStoneHears();
      else if (e.what === 'sinks') { sound.playLand(0.8); this.sunk++; }
      else if (e.what === 'moss' && this.laid?.words) this.says(this.laid.words.moss, host);
      else if (e.what === 'gift') sound.playLand(0.3);
    }
    if (this.hall) this.inHall(this.hall, dt, host);
    this.men.men.forEach((m, i) => { if (m.gift?.got && !had[i]) { say('got', i); sound.playFlowerPickup(1); if (m.row.id) host.moment?.(`sentry:gift:${m.row.id}`); } });
    // (the foot of a spear on the floor as they walk, one for all of them)
    if (this.men.men.some((m) => m.goes)) { this.tock -= dt; if (this.tock <= 0) { this.tock = 0.42; sound.playLand(0.1); } } else this.tock = 0.1;
    // he is over an edge they stop at: a breath from there, or as soon after it as he looks back at them (ruled 12-23)
    const left = this.men.left(p), back = p.grounded && left.every((m) => (m.x - p.x) * p.facing > 0);
    if (left.length) { this.looks += dt; if (back && this.looks >= this.men.breath && !this.bye) { this.bye = true; this.men.hats(); say('goodbye', -1); host.moment?.('sentry:goodbye'); } } else { this.looks = 0; if (!left.length) this.bye = false; }
  }
  /** a line, once a play */
  private says(text: string, host: PieceHost) { if (this.told.has(text)) return; this.told.add(text); this.line = { text, until: host.t + 4 }; }
  private inHall(h: HeavyHall, dt: number, host: PieceHost) {
    const p = host.player;
    for (const e of h.step(dt, { x: p.x, y: p.y, down: p.grounded }, this.men)) {
      this.log.push({ t: host.t, what: e.what, who: e.at });
      if (e.what === 'cracks') sound.playCrumble();
      else if (e.what === 'breaks') { const c = h.tiles[e.at]; sound.playRock(); host.shake(0.12); for (let i = 0; i < 10; i++) this.bits.push({ x: c.x0 + 8 + ((i * 41) % (c.x1 - c.x0 - 16)), y: c.floor + 6, vx: (i % 5 - 2) * 30, vy: -60 - (i % 3) * 40, t: 0 }); }
      else if (e.what === 'one eye' || e.what === 'both') sound.playPuzzle('lift');
      else if (e.what === 'opens') { sound.playRock(); host.shake(0.2); }
    }
    for (const b of this.bits) { b.t += dt; b.vy += 900 * dt; b.x += b.vx * dt; b.y += b.vy * dt; } while (this.bits.length && this.bits[0].t > 0.8) this.bits.shift();
    const w = h.row.words, q = h.row.plate, at = p.grounded && p.x > q.x0 - 60 && !h.open;
    if (at && !this.wasAt && h.count === 1) this.atDoor++; if (p.x < q.x0 - 200) this.wasAt = false; else if (at) this.wasAt = true;
    if (w) { if (this.sunk >= 2) this.says(w.keep, host); if (this.atDoor >= 2) this.says(w.two, host); }
    // (a friend down in the sand, or on his way after him, is in the picture as long as it can hold them both)
    let far = p.x; for (const m of this.men.men) if (m.pit && Math.abs(m.x - p.x) < 520 && Math.abs(m.x - p.x) > Math.abs(far - p.x)) far = m.x;
    if (far !== p.x) host.frame({ x0: Math.min(p.x, far) - 50, x1: Math.max(p.x, far) + 50, y0: p.y - 130, y1: p.y + 60 });
    // he is through: he stops, and looks back, and they are all in the picture
    if (h.through) { if (p.grounded && this.stops()) { p.vx = 0; p.facing = -1; } host.frame({ x0: q.x0 - 10, x1: p.x + 60, y0: p.y - 130, y1: p.y + 60 }); }
  }
  respawn() { const was = this.men; this.men = new Sentries(this.rows, this.easy); this.enter(); was.men.forEach((m, i) => { if (m.gift?.got) { const n = this.men.men[i]; n.given = true; } }); this.looks = 0; }

  /** who of those who come along is out of the picture, and on which side: a small round window at that edge shows him there, in the sand up to his chin while he is down in it */
  behind(v: PieceHost['view']): Array<{ m: Man; side: -1 | 1 }> {
    const a = v.x - 8, b = v.x + v.w / v.zoom + 8;
    return this.men.men.filter((m) => m.row.comes && (m.phase === 'awake' || !!m.pit) && !m.stands && (m.x < a || m.x > b)).map((m) => ({ m, side: m.x < a ? -1 : 1 }));
  }
  private drawLeft(ctx: CanvasRenderingContext2D, host: PieceHost) {
    const v = host.view, seen = { [-1]: 0, [1]: 0 };
    for (const { m, side } of this.behind(v)) {
      const y = Math.max(150, Math.min(v.h - 120, (this.hall!.row.plate.floor - v.y) * v.zoom - 44 - 62 * seen[side]++)), x = side < 0 ? 40 : v.w - 40; drawWindow(ctx, m, x, y, side, host.t);
    }
  }
  /** (as he opens his eyes and lifts his moss he is drawn over Pokey: that is the second to see him in) */
  draw(ctx: CanvasRenderingContext2D, layer: PieceLayer, host: PieceHost) {
    if (layer === 'screen') { if (this.hall && !this.hall.through) this.drawLeft(ctx, host); return; }
    const v = host.view, a = v.x - 80, b = v.x + v.w / v.zoom + 80, h = this.hall;
    if (h && layer === 'world') {
      if (h.row.door < b && h.row.door + 240 > a) drawHallDoor(ctx, h);
      if (h.row.plate.x0 < b && h.row.plate.x1 > a) drawPlate(ctx, h);
      for (const c of h.tiles) if (c.x0 < b && c.x1 > a) drawTile(ctx, c, host.t);
      ctx.fillStyle = '#8d8472'; for (const q of this.bits) { ctx.globalAlpha = Math.max(0, 1 - q.t / 0.8); ctx.fillRect(q.x - 4, q.y - 4, 9, 9); } ctx.globalAlpha = 1;
    }
    for (const m of this.men.men) { if (m.x > a && m.x < b && (layer === 'front') === (m.phase === 'opens' || m.phase === 'moss')) drawSentryMan(ctx, m, host.t + m.row.x * 0.013); if (layer === 'world' && m.gift && m.gift.x > a && m.gift.x < b) drawGift(ctx, m.gift); }
  }
}
export const SENTRY_PIECE: PieceKind = { id: 'sentry', start: (stage, host) => (stage.sentries?.length ? new SentryPiece(stage.sentries, host.easy, stage.heavy, stage.platforms) : null) };
