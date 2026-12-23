/**
 * pieces/sentryPiece — THE STONE SENTRIES on the piece hook (sentryMan.ts has the rule; direct/lay.ts Beat.sentries lays them): hears his knock (a tap facing one of them),
 * runs them over the stage's own floors, says what they did as moments a line or a door may wait on. Where he has crossed an edge they stop at, stands, and looks back at
 * them, a breath later their mosses go up, the flower first. They hurt nobody and are no floor and no wall. Other pieces (7-9's) reach them by `men`.
 */
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import { sound } from '../audio.ts';
import { drawGift, drawSentryMan, warmSentries } from '../sentryArt.ts';
import { Sentries, type SentryEvent, type SentryRow } from '../sentryMan.ts';

export class SentryPiece implements StagePiece {
  readonly kind = 'sentry';
  readonly layers: readonly PieceLayer[] = ['world', 'front'];
  men: Sentries;
  readonly log: Array<{ t: number; what: SentryEvent['what'] | 'knock' | 'goodbye' | 'got'; who: number }> = [];
  private hit = false; private looks = 0; private bye = false; private tock = 0;
  /** the piece he stands still on (its two ends), if the last sentry should be shoved up on to it: 7-9 says so */
  piece?: readonly [number, number];
  constructor(readonly rows: readonly SentryRow[], private readonly easy: boolean) { this.men = new Sentries(rows, easy); warmSentries(); }
  settle() { warmSentries(); }

  step(dt: number, host: PieceHost) {
    const p = host.player, tap = (p.punching || p.kicking) && !this.hit, say = (what: (typeof this.log)[number]['what'], who: number) => this.log.push({ t: host.t, what, who });
    this.hit = !!(p.punching || p.kicking);
    if (tap) { const i = this.men.near(p.x, p.y, p.facing); if (i >= 0) { say('knock', i); this.men.knock(i); } }
    const had = this.men.men.map((m) => !!m.gift?.got);
    for (const e of this.men.step(dt, p, host.platforms, this.piece)) {
      const m = this.men.men[e.who], id = m.row.id; say(e.what, e.who);
      if (e.what === 'heard') sound.playStoneHears();
      else if (e.what === 'opens') { sound.playPuzzle('lift'); if (id) host.moment?.(`sentry:awake:${id}`); }
      else if (e.what === 'thanked') { if (id) host.moment?.(`sentry:thanked:${id}`); }
      else if (e.what === 'shivers') sound.playCrumble();
      else if (e.what === 'gift') sound.playLand(0.3);
    }
    this.men.men.forEach((m, i) => { if (m.gift?.got && !had[i]) { say('got', i); sound.playFlowerPickup(1); if (m.row.id) host.moment?.(`sentry:gift:${m.row.id}`); } });
    // (the foot of a spear on the floor as they walk, one for all of them)
    if (this.men.men.some((m) => m.goes)) { this.tock -= dt; if (this.tock <= 0) { this.tock = 0.42; sound.playLand(0.1); } } else this.tock = 0.1;
    // he is over an edge they stop at: a breath from there, or as soon after it as he looks back at them (ruled 12-23)
    const left = this.men.left(p), back = p.grounded && left.every((m) => (m.x - p.x) * p.facing > 0);
    if (left.length) { this.looks += dt; if (back && this.looks >= this.men.breath && !this.bye) { this.bye = true; this.men.hats(); say('goodbye', -1); host.moment?.('sentry:goodbye'); } } else { this.looks = 0; if (!left.length) this.bye = false; }
  }
  respawn() { const was = this.men; this.men = new Sentries(this.rows, this.easy); was.men.forEach((m, i) => { if (m.gift?.got) { const n = this.men.men[i]; n.given = true; } }); this.looks = 0; }

  /** (as he opens his eyes and lifts his moss he is drawn over Pokey: that is the second to see him in) */
  draw(ctx: CanvasRenderingContext2D, layer: PieceLayer, host: PieceHost) {
    const v = host.view, a = v.x - 80, b = v.x + v.w / v.zoom + 80;
    for (const m of this.men.men) { if (m.x > a && m.x < b && (layer === 'front') === (m.phase === 'opens' || m.phase === 'moss')) drawSentryMan(ctx, m, host.t + m.row.x * 0.013); if (layer === 'world' && m.gift && m.gift.x > a && m.gift.x < b) drawGift(ctx, m.gift); }
  }
}
export const SENTRY_PIECE: PieceKind = { id: 'sentry', start: (stage, host) => (stage.sentries?.length ? new SentryPiece(stage.sentries, host.easy) : null) };
