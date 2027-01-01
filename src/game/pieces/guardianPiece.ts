/**
 * pieces/guardianPiece — A GUARDIAN IS MET (guardian.ts; ENG-W6HERD): the frame in the engine. It asks the rounds, and does for all of them what 7-10 and 8-10 each did by hand: his flag and the kept place at a
 * round's start, the last heart that is lost while something holds him, the thumb that was down when the rule turned, the heart row, the windows beside it, the words, the dark, the points at the end.
 */
import { safeInsets } from '../edgeMarker.ts';
import { controlStyle } from '../controlPrefs.ts';
import { FreshThumb } from '../freshThumb.ts';
import { GUARD, Guardian, GUARDIANS, type GuardEvent, type GuardHim, type GuardianCast, type GuardianRow, type GuardWord } from '../guardian.ts';
import { heartRow } from '../heartRow.ts';
import { introCardUp } from '../introCard.ts';
import { padClear } from '../padControl.ts';
import type { GeneratedStage } from '../stageGenerator.ts';
import type { PageCount, PieceHost, PieceHurt, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';

type Ctx = CanvasRenderingContext2D;
/** a touch this short was a tap, wherever it slipped (s) */
const TOUCH = 0.48;

export class GuardianPiece implements StagePiece {
  readonly kind = 'guardian';
  readonly layers: readonly PieceLayer[] = ['back', 'world', 'front', 'glow'];
  readonly g: Guardian;
  readonly neverOnEasy?: true;
  /** what happened, when (s): for the tests, the hand and the toy page */
  readonly log: Array<{ t: number; e: GuardEvent }> = [];
  private readonly cast: GuardianCast;
  private readonly fresh: FreshThumb;
  private hurt: PieceHurt | null = null; private done = false;
  constructor(readonly row: GuardianRow, host: PieceHost, private readonly room: (r: NonNullable<GeneratedStage['room']>) => void) {
    const cast = GUARDIANS[row.cast]; if (!cast) throw new Error(`no guardian's cast '${row.cast}' (guardian.ts GUARDIANS: ${Object.keys(GUARDIANS).join(', ')})`);
    this.cast = cast; this.g = new Guardian(row, host.easy, cast.rounds(row, host.easy)); this.fresh = new FreshThumb(host); if (!row.easyHearts) this.neverOnEasy = true; if (cast.fists) (this as { takesTap?: unknown }).takesTap = undefined; // (ENG-W5F)
   
    if (row.rounds[0].room) room(row.rounds[0].room);
  }
  private him(host: PieceHost): GuardHim { const p = host.player, G = host.glass?.(), old = this.fresh.holds(); return { x: p.x, y: p.y, vx: p.vx, vy: p.vy, grounded: p.grounded, facing: p.facing, thumb: !!G?.on, pushes: old ? 0 : G?.pushes ?? 0, swings: host.swings ?? 0, blow: p.attackMove, ducks: p.ducking, hangs: !!p.hanging, still: p.clawStill ?? 0 }; }
  step(dt: number, host: PieceHost) {
    const g = this.g;
    if (this.stands !== null && !this.done && (this.stands -= dt) <= 0) this.wins(host);
    this.thumbs(host); host.clear?.(); heartRow.keepAway(!g.hearts || this.stands !== null) /* (nor under the card: sideways his line stood over them, 1-10, 12-30) */; this.cast.steps?.(dt, host, g);
    { const v = host.view, m = this.mouth, h = m.head, x = h ? (h.x0 + h.x1) / 2 : m.x, y = h?.y ?? m.y; g.sight = x > v.x && x < v.x + v.w && y > v.y && y < v.y + v.h; } /* (Guardian.sight) */
    this.does(g.step(dt, this.him(host), introCardUp()), host);
    this.cast.runs?.(host, g, dt);
    const turn = g.round.turn?.(); if (turn) { host.player.facing = turn; this.faced = turn; this.turned = true; }
    if (this.aside !== null && g.word?.word.text !== this.aside) this.asideOver(host);
    // (nobody else's aside over a meeting; what he or she says of its own is said)
    if (!g.word || (g.word.word.who ?? 'guardian') === 'guardian') host.show();
    const box = this.cast.look?.(g, host.player, host.view), v = host.view;
    /* (upright with the drawn buttons nobody's floor stands under Kick: on the smallest phones it did, 12-30) */ if (box?.foot && v.h > v.w && controlStyle() === 'pad') box.foot = Math.min(box.foot, padClear(v.h * v.zoom)); if (box) host.frame(box);
  }
  /** (W8-PITCH-2) what Dot or Pokey says of its own, while it is up here. Cut short (a round that turns, a life), it goes from the page's queue too: it waited there, behind `show`, and came out in the NEXT help's place, old, and that help was never seen (S-1, 12-30) */
  private aside: string | null = null;
  private asideOver(host: PieceHost) { if (this.aside !== null) host.passTip?.(this.aside); this.aside = null; }
  private does(events: readonly GuardEvent[], host: PieceHost) {
    const g = this.g, p = host.player;
    for (const e of events) {
      this.log.push({ t: host.t, e });
      if (e.what === 'round') {
        const R = g.at; if (e.how === 'walks') continue; if (R.room) this.room(R.room);
        if (e.how === 'set') { p.hanging = false; /* (ENG-W6BASKET: hanging, he was not set down at all) */ host.setDown?.(R.start, R.floor, R.faces ?? 1); }
        host.flagAt?.(R.start, R.floor); if (g.i > 0 && e.how !== 'back') host.keep?.(R.start, R.floor, [g.i]);
        // (the thumb that was down as the rule turned is the old rule's: he stands till a new one comes. On the way to it he walks on: it is his own way)
        if (g.i > 0 && e.how !== 'back' && R.comes !== 'walks') this.fresh.setBack();
      } else if (e.what === 'miss' && e.cost === 'heart') { this.hurt = { amount: 1, fromX: e.x, hold: this.cast.unstruck ? 'stands' : true }; }
      else if (e.what === 'word' && this.voiced(e.word.who)) this.asideOver(host); /* (he says it himself, in the picture) */ else if (e.what === 'word' && (e.word.who ?? 'guardian') !== 'guardian') { if (this.aside !== e.word.text) this.asideOver(host); this.aside = e.word.text; host.says?.(e.word.text, e.word.who as 'Dot' | 'Pokey' | 'Flicker', e.word.when === 'help' || e.word.again ? true : undefined, LATE); }
      else if (e.what === 'wins' && !this.done) { if (this.row.won) this.stands = GUARD.card; else this.wins(host); }
      this.cast.hears?.(e, host, g);
    }
  }
  /** (DIRECT-64) THE CARD: who has a line of his own (`won`) has it over the last picture, so long (s), and only then is the level won; who has none is done with at once, as ever */
  private stands: number | null = null;
  private wins(host: PieceHost) { this.done = true; host.wins?.(GUARD.worth.won + GUARD.worth.heart * (this.row.hearts === false ? GUARD.worth.all : host.player.hp)); }
  endCard() { if (this.stands === null || !this.row.won) return null; const m = this.mouth, h = m.head ?? { x0: m.x - 50, x1: m.x + 50 }; return { big: this.row.won, small: this.row.name, head: { x0: h.x0, x1: h.x1, y0: m.y } }; }
  /** (ENG-W6BASKET: GuardianCast.voice) */
  voiced(who: GuardWord['who']) { return who && who !== 'guardian' ? this.cast.voice?.(this.g, who) ?? null : null; }
  /** (nobody says a word under it) */
  hushes() { return this.stands !== null; }
  respawn(host: PieceHost) { this.hurt = null; this.does(this.g.life(), host); }
  resume(host: PieceHost, held: readonly number[]): boolean { const e = this.g.resume(held[0]); if (!e) return false; this.does(e, host); return true; }
  hurts(): PieceHurt | null { const h = this.hurt; this.hurt = null; return h; }
  /** (the engine takes no life while a piece holds him. So as a heart goes, and with none left, no round has him, whatever it says: in 8-10, 12-26, his last one was gone and he played on with none) */
  places(host: PieceHost): boolean { const p = host.player; return !this.hurt && p.hp > 0 && !!this.g.round.places?.(p); }
  holdsHim() { return (this.g.part === 'end' && !(this.g.round.scene && !this.g.round.scene.over && this.g.round.scene.open)) || this.stands !== null || !!this.g.round.holds || this.fresh.holds(); }
  /** where his head is now (the end card keeps clear of it) */
  get mouth() { return this.cast.mouth(this.g); }
  /** (ENG-W6BASKET: GuardRound.dotOut; ENG-W6LIGHTS: GuardianCast.dotOut) */
  dotOut() { return !!this.g.round.dotOut?.() || !!this.cast.dotOut?.(this.g); }
  /** (ENG-W6BASKET: GuardianCast.stand) */
  guideStand() { return this.cast.stand?.(this.g); }
  guideCorner() { return this.cast.corner; }
  /** (ENG-W6BASKET: GuardianCast.wants) */
  guideWants(out: Array<{ x0: number; y0: number; x1: number; y1: number }>) { this.guideFaces(out); const w = this.cast.wants?.(this.g); if (w) out.push(...w); }
  /** HIS FACE AND HIS OPEN WORDS, of every guardian by itself (the lead, 12-30): no card of Dot's lies on them, and she does not hover there. (She hung on the Queen's brow, and before the Cat's words for 1.5 s) */
  guideFaces(out: Array<{ x0: number; y0: number; x1: number; y1: number }>) { if (this.g.part === 'waits' || this.g.part === 'over') return; const h = this.mouth.head, up = h && Math.max(44, (h.x1 - h.x0) * 0.55); /* (`y` is its middle: as high over it as he is wide to a side, brow and all) */ if (h) out.push({ x0: h.x0, x1: h.x1, y0: h.y - up!, y1: h.y + 40 }); if (this.g.word && this.g.word.t > 0.35 && this.lies) out.push(this.lies); /* (as he begins, a card of hers that is over fades where it stands: it went and came again on his other side) */ }
  /** where his words stood in the last picture (world px) */ private lies: { x0: number; x1: number; y0: number; y1: number } | null = null;
  /** (ENG-W6BASKET: GuardianCast.tugs) */
  get wantsTugs() { return !!this.cast.tugs; }
  /** (ENG-W5G: a round that makes its own wind) */
  lifts(x: number, y: number) { return this.g.round.lifts?.(x, y) ?? false; }
  /** (DIRECT-64: GuardianCast.drifts) */
  drifts(): number { return this.cast.drifts?.(this.g) ?? 0; }
  /** (W8-PITCH-2: the finger comes down; and it was a flick after all) */
  tapBegins() { if (this.g.part === 'plays') this.g.round.tapBegins?.(); }
  tapUndone() { this.g.round.tapUndone?.(); }
  /** nobody is struck here */
  takesTap() { this.touch = null; if (this.g.part === 'plays' && (this.g.round.tap ? this.g.round.tap() === false : true)) this.g.inVain(); }
  /** A SLOPPY THUMB: a touch that slipped too far to be a tap and not far enough to be anything else came to nothing (18 to 40 px, swept on the glass 12-29). Lifted within TOUCH, and he has gone no step and
   *  not hopped for it, nor turned round by it: it was meant as a tap. One that lies there longer is a thumb at rest, and does nothing */
  private touch: { t: number; x: number; faces: number; came: boolean } | null = null; private wasOn = false;
  private thumbs(host: PieceHost) {
    if (!this.g.round.tap || this.g.round.tapBegins || this.cast.fists) return; /* (one that has already bitten as the finger came down is not asked twice, W8-PITCH-2; nor one whose cast has his fists) */ const G = host.glass?.(), p = host.player, on = !!G?.on;
    if (on && !this.wasOn) this.touch = { t: host.t, x: p.x, faces: this.faced, came: false }; this.faced = p.facing;
    const T = this.touch; /* (a short push the other way turns him: that was all it was for. It threw the light too, 12-29) */ if (T && (Math.abs(p.x - T.x) > 9 || !p.grounded || (p.facing !== T.faces && !this.turned))) T.came = true; if (!on) this.turned = false;
    if (!on && this.wasOn && T) { if (!T.came && host.t - T.t <= TOUCH) this.late = host.t; else this.touch = null; }
    // (the glass says a clean tap itself, a moment after it lifts: that one is not counted twice)
    if (this.late !== null && host.t - this.late > 0.07) { const was = this.touch; this.late = null; if (was && !was.came) this.takesTap(); }
    this.wasOn = on;
  }
  private late: number | null = null; /** which way he looked, a step ago */ private faced = 1; /** the round has turned him itself */ private turned = false;
  private readonly count: PageCount = { rounds: 0, round: 0, need: 0, read: 0, glows: 0, plain: true };
  windows() { const g = this.g; return this.row.windows === false || g.part === 'over' ? null : Object.assign(this.count, { rounds: g.rounds.length, round: g.i, need: g.need, needs: g.needs, read: g.have, glows: g.part === 'plays' ? g.round.glows ?? 0 : 0 }); }
  far() { return this.g.far; }
  /** (a stage that ends by itself, and no boss's: a toy) */
  ends() { return this.done; }
  drawHero(c: Ctx, host: PieceHost) { return this.cast.hero?.(c, host, this.g) ?? false; }
  private beside: { word: object | null; wide: boolean; side: number } = { word: null, wide: false, side: 0 };
  draw(c: Ctx, layer: PieceLayer, host: PieceHost) {
    // (the engine's 'glow' begins at the view's corner; for a cast every layer is the world's)
    const g = this.g, v = host.view, glow = layer === 'glow'; c.save(); if (glow) c.translate(-v.x, -v.y);
    c.save(); this.cast.draw(c, layer, host, g); c.restore();
    const W = glow ? g.word : null; if (W && (W.word.who ?? 'guardian') === 'guardian') { if (this.beside.word !== W || this.beside.wide !== v.w > v.h) this.beside = { word: W, wide: v.w > v.h, side: 0 }; this.lies = bubble(c, W.word.text, this.cast.mouth(g), v, Math.min(1, W.t * 7, W.left * 7), host.player.x, this.beside); } else if (glow && W && this.voiced(W.word.who)) { if (this.beside.word !== W || this.beside.wide !== v.w > v.h) this.beside = { word: W, wide: v.w > v.h, side: 0 }; const f = this.voiced(W.word.who)!; this.lies = bubble(c, W.word.text, { x: f.x, y: f.y - 22, head: { x0: f.x - 26, x1: f.x + 26, y: f.y } }, v, Math.min(1, W.t * 7, W.left * 7), host.player.x, this.beside); } else if (glow) this.lies = null;
    if (glow && g.dims > 0) { c.fillStyle = `rgba(20, 20, 36, ${g.dims.toFixed(3)})`; c.fillRect(v.x - 40, v.y - 40, v.w + 80, v.h + 80); }
    c.restore();
  }
}
type Lines = { key: string; lines: string[]; w: number };
let laid: Lines = { key: '', lines: [], w: 0 };
/** the words in as few lines as they need, and those about as long as each other: no word alone in the last */
function lay(c: Ctx, text: string, most: number): Lines {
  const key = `${text}/${most.toFixed(0)}`; if (laid.key === key) return laid;
  const wrap = (m: number) => { const out = ['']; for (const w of text.split(' ')) { const l = `${out.at(-1)} ${w}`.trim(); if (out.at(-1) && c.measureText(l).width > m) out.push(w); else out[out.length - 1] = l; } return out; };
  let lines = wrap(most); for (let m = most * 0.95; m > most * 0.3; m *= 0.95) { const l = wrap(m); if (l.length > lines.length) break; lines = l; }
  return (laid = { key, lines, w: Math.max(...lines.map((l) => c.measureText(l).width)) });
}
/** (ENG-W5F; the lead, 12-30) a word of the fight still waiting for its turn on the screen after so long (ms) is old news: dropped, for every guardian */
const LATE = 3000;
/** what of the page a word keeps clear of, sideways (css px from the corner): the lives' badge. Over it the hearts, and the menu's leaf at the right, are higher than any word (`high`; ENG-W6HERD) */
const HUD = { lives: { wide: 116, low: 96 } } as const;
/** his words over his head, or beside it where there is no room; never under 17 px on the glass, all of them in the picture, clear of the hearts and the windows; opening and shutting as one. `him`: they stand on the other side */
export function bubble(c: Ctx, text: string, m: ReturnType<GuardianCast['mouth']>, v: PieceHost['view'], open: number, him: number, /** the side it stands on: it keeps it as long as this line is up (it jumped left, right, left in the real 5-10, DIRECT-63 12-30) */ keeps: { side: number } = { side: 0 }): { x0: number; x1: number; y0: number; y1: number } | null {
  if (open <= 0) return null;
  const wide = c.canvas?.clientWidth || v.w, px = v.w / wide, s = 17 * px, L = s * 1.26, tail = 12 * px, ins = safeInsets(wide, c.canvas?.clientHeight || v.h), high = v.y + ((v.h > v.w ? 96 : 56) + ins.top) * px, H = m.head;
  c.save(); c.font = `700 ${s.toFixed(1)}px 'Outfit', sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
  let q = lay(c, text, Math.min(v.w - 40 * px, 16 * s)), h = q.lines.length * L + 14 * px, top = Math.max(high, m.y - tail - h), x = m.x, y = m.y, side = 0;
  /* (ENG-W6BASKET: under his face, for who looks up out of the water) */ const under = !!m.under && m.y + tail + h < v.y + v.h - (10 + ins.bottom) * px; if (under) top = m.y + tail;
  if (H && !under && (m.under || m.y - tail - h < high)) {
    side = keeps.side || ((m.off ?? him) < m.x ? 1 : -1); const room = (d: number) => (d > 0 ? v.x + v.w - H.x1 : H.x0 - v.x) - tail - 40 * px; if (!keeps.side && room(side) < 7 * s && room(-side) > room(side)) side = -side; keeps.side = side;
    q = lay(c, text, Math.max(6 * s, Math.min(room(side), 12 * s))); h = q.lines.length * L + 14 * px; x = side > 0 ? H.x1 : H.x0; y = H.y; top = Math.max(high, y - h / 2);
  }
  const w = q.w / 2 + 14 * px, /* (sideways the lives hang at the left, lower than the hearts: "Th... woke up. Not me.", DIRECT-63, 12-30) */ from = (v.w > v.h && top < v.y + (HUD.lives.low + ins.top) * px ? HUD.lives.wide : 8) + ins.left, X = Math.max(v.x + w + from * px, Math.min(v.x + v.w - w - (8 + ins.right) * px, side ? x + side * (tail + w) : m.mid ?? x));
  /* (never a crumb of tiny writing: its letters are their full size from the first moment, it only comes out of the air; the lead 12-29, ENG-W6BASKET) */ c.globalAlpha *= open; const G = 0.92 + 0.08 * open; c.translate(x, y); c.scale(G, G); c.translate(-x, -y); c.fillStyle = '#fffbe8'; c.strokeStyle = '#26262b'; c.lineWidth = 2.5 * px; c.lineJoin = 'round';
  c.beginPath(); c.roundRect(X - w, top, 2 * w, h, 12 * px); c.fill(); c.stroke();
  // (its tail: down to him, or across)
  const a = 8 * px, e = 1.5 * px, tx = Math.max(X - w + 18 * px, Math.min(X + w - 18 * px, x)), ty = Math.max(top + 14 * px, Math.min(top + h - 14 * px, y)), P: Array<[number, number]> = side ? [[X - side * (w - e), ty - a], [x, y], [X - side * (w - e), ty + a]] : under ? [[tx - a, top + e], [x, y], [tx + a, top + e]] : [[tx - a, top + h - e], [x, y], [tx + a, top + h - e]];
  if (side || under || y > top + h + 4 * px) { c.beginPath(); P.forEach(([u, k], i) => (i ? c.lineTo(u, k) : c.moveTo(u, k))); c.fill(); c.beginPath(); P.forEach(([u, k], i) => (i ? c.lineTo(u, k) : c.moveTo(u, k))); c.stroke(); }
  c.fillStyle = '#26262b'; q.lines.forEach((l, i) => c.fillText(l, X, top + 7 * px + L * (i + 0.5))); c.restore();
  return { x0: X - w, x1: X + w, y0: top, y1: top + h };
}
export const GUARDIAN_PIECE: PieceKind = { id: 'guardian', start: (stage, host) => (stage.guardian ? new GuardianPiece(stage.guardian, host, (r) => { stage.room = r; }) : null) };
