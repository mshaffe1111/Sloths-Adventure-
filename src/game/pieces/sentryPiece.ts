/**
 * pieces/sentryPiece — THE STONE SENTRIES on the piece hook (sentryMan.ts has the rule; direct/lay.ts Beat.sentries lays them): hears his knock (a tap facing one of them),
 * runs them over the stage's own floors, says what they did as moments a line or a door may wait on. Where he has crossed an edge they stop at, stands, and looks back at
 * them, a breath later their mosses go up, the flower first. They hurt nobody and are no floor and no wall. Other pieces (7-9's) reach them by `men`.
 */
import { dentsOf, HEAVY, HeavyHall, type HeavyLaid, type HeavyWhat } from '../heavyHall.ts';
import { drawDoorway, drawHallDoor, drawHallPetal, drawPlate, drawTile } from '../heavyHallArt.ts';
import { keepThanks } from '../friendThanked.ts';
import type { Platform } from '../types.ts';
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import { sound } from '../audio.ts';
import { drawGift, drawSentryMan, drawWindow, warmSentries } from '../sentryArt.ts';
import type { LineBack } from '../courtWall.ts';
import { hallCrumb, loadHall } from '../hallStone.ts';
import { archesOf, drawGallery, drawGalleryWall, galleryWall, type Arch } from '../sentryHall.ts';
import { SENTRY, Sentries, type Man, type SentryWay, type SentryEvent, type SentryRow } from '../sentryMan.ts';

/** at the door he stands no longer than this till it opens (s) */
const DOOR = 3.95;
/** and with too few of them awake he has been about it so long, in all: then whoever was forgotten wakes by himself, and comes (s). Nobody is held at a door for good: there is no way back over the holes */
const FORGOTTEN = 6;
/** ABOUT A DOOR is so near its plate (px, half a screen), whatever he does there: a child who waits hops, punches and wanders (READ-1, 12-24). Further off the time stands still */
const ABOUT = 300;
export class SentryPiece implements StagePiece {
  readonly kind = 'sentry';
  /** (the old wall, its arches and the faces are 'wall': behind the flags, the finds and the hearts, which were hidden by them; DIRECT-63 and ENG-W6LEAF, 12-24) */
  readonly layers: readonly PieceLayer[] = ['wall', 'world', 'front', 'screen'];
  men: Sentries;
  readonly log: Array<{ t: number; what: SentryEvent['what'] | HeavyWhat | 'knock' | 'goodbye' | 'got' | 'has it'; who: number }> = [];
  private hit = false; private looks = 0; private bye = false; /** they have said their goodbye on sight: once is all, till he is put back */ private waved = false; private tock = 0;
  /** the piece he stands still on (its two ends), if the last sentry should be shoved up on to it: 7-9 says so */
  piece?: readonly [number, number];
  /** the halls they come along in, by x: tiles, a plate, a door each; and which he is in now, or comes to next. What is said now, and until when */
  halls: HeavyHall[] = []; private at = 0;
  get hall(): HeavyHall | undefined { return this.halls[this.at]; }
  line: { text: string; until: number } | null = null;
  private readonly told = new Set<string>(); /** he has stood at the door this long (s) */ private doorT = 0; /** and been about it in all, whatever he did there (s) */ private stood = 0; private bits: Array<{ x: number; y: number; vx: number; vy: number; t: number; sand?: true }> = [];
  /** what the clean ones shake out of their moss for him: it floats down to him; how many he has */
  petals: Array<{ x: number; y: number; vy: number; t: number; got: boolean }> = [];
  constructor(readonly rows: readonly SentryRow[], private readonly easy: boolean, private readonly laid: readonly HeavyLaid[] = [], private readonly floors: readonly Platform[] = [], readonly ways: readonly SentryWay[] = []) { this.arches = ways.map((w) => archesOf(w, floors)); this.men = new Sentries(rows, easy); this.enter(); warmSentries(); }
  /** the old wall it runs in, once its stones are in */ private backs?: LineBack[];
  /** the gallery over each way's hole */ readonly arches: readonly Arch[][];
  private enter() {
    if (this.ways.length) { this.men.ways = this.ways; this.men.arches = this.arches; }
    this.halls = [...this.laid].sort((a, b) => a.door - b.door).map((h) => new HeavyHall(h, this.floors, this.men.breath)); this.at = 0; if (!this.halls.length) return;
    // (they say goodbye to him who is through a door they stay at; where there is none, at an edge they cannot follow over)
    const stay = this.halls.find((h) => !h.row.goOn); this.men.byeFrom = stay && stay.row.door + HEAVY.past; this.men.tiles = this.halls.flatMap((h) => h.tiles); this.comesTo();
  }
  /** the plate they stop on now */
  private comesTo() { const h = this.hall!, x = h.row.plate.x0; this.men.plate = { ...h.row.plate, dents: dentsOf(h.wants).map((d) => x + d) }; this.doorT = 0; this.stood = 0; }
  settle() { warmSentries(); }
  /** he is through the door they hold: he stops and looks back, till their mosses are down */
  stops(): boolean { return !!this.hall?.through && !this.hall.row.goOn && !(this.bye && this.men.men.every((m) => m.phase !== 'moss')); }

  step(dt: number, host: PieceHost) {
    const p = host.player, tap = (p.punching || p.kicking) && !this.hit, say = (what: (typeof this.log)[number]['what'], who: number) => this.log.push({ t: host.t, what, who });
    this.hit = !!(p.punching || p.kicking);
    if (tap) { const sleeps = (k: number) => k >= 0 && this.men.men[k].phase === 'asleep', i = this.men.near(p.x, p.y, p.facing), j = sleeps(i) ? -1 : this.men.near(p.x, p.y, p.facing, SENTRY.close); if (sleeps(j)) { say('stirs', j); this.men.stirs(j); sound.playLand(0.15); } else if (i >= 0) { say('knock', i); this.men.knock(i); } }
    const had = this.men.men.map((m) => !!m.gift?.got); if (this.ways.length) this.men.trail(this.leftOf(host) - 30);
    for (const e of this.men.step(dt, p, host.platforms, this.piece)) {
      const m = this.men.men[e.who], id = m.row.id; say(e.what, e.who);
      if (e.what === 'heard') sound.playStoneHears();
      else if (e.what === 'opens') { sound.playStoneMoves(0.3); if (id) host.moment?.(`sentry:awake:${id}`); }
      else if (e.what === 'thanked') { if (m.row.keeps) keepThanks(); if (id) host.moment?.(`sentry:thanked:${id}`); }
      else if (e.what === 'shivers') sound.playCrumble();
      else if (e.what === 'late') { sound.playStoneMoves(0.3); if (id) host.moment?.(`sentry:late:${id}`); }
      else if (e.what === 'taps') sound.playStoneHears();
      else if (e.what === 'petal') { this.petals.push({ x: m.x, y: m.y - 80, vy: -150, t: 0, got: false }); sound.playPuzzle('lift'); }
      else if (e.what === 'sneezes') { sound.playWhoosh(); for (let i = 0; i < 9; i++) this.bits.push({ x: m.x + 12, y: m.y - 50 + (i % 4) * 4, vx: 90 + (i % 5) * 45, vy: -70 + (i % 3) * 50, t: 0.1, sand: true }); }
      else if (e.what === 'sinks') { sound.playLand(0.8); }
      else if (e.what === 'moss' && this.halls.some((h) => h.row.words)) this.says(this.halls.find((h) => h.row.words)!.row.words!.moss, host);
      else if (e.what === 'gift') sound.playLand(0.3);
    }
    if (this.halls.length) {
      for (const h of this.halls) if (h !== this.hall) this.tilesOf(h, dt, host, false);
      this.inHall(this.hall!, dt, host);
      // (through a door they need not hold: a breath, and they come along; and the next one is before him)
      if (this.hall!.through && this.hall!.row.goOn) { this.men.release(this.hall!.row.onSight ? SENTRY.heels : undefined); if (this.at < this.halls.length - 1) { this.at++; this.comesTo(); } else { this.men.plate = undefined; this.men.sill = this.hall!.row.sill; } }
    }
    this.shaken(dt, host);
    this.men.men.forEach((m, i) => { if (m.gift?.got && !had[i]) { say('got', i); sound.playFlowerPickup(1); if (m.row.id) host.moment?.(`sentry:gift:${m.row.id}`); } });
    // (the foot of a spear on the floor as they walk, one for all of them)
    if (this.men.men.some((m) => m.goes || m.phase === 'inside')) { this.tock -= dt; if (this.tock <= 0) { this.tock = 0.42; sound.playLand(this.men.men.some((m) => m.goes) ? 0.1 : 0.05); } } else this.tock = 0.1;
    // he is over an edge they stop at: a breath from there, or as soon after it as he looks back at them (ruled 12-23)
    const goodbye = () => { this.bye = true; this.waved = !!this.hall?.row.onSight; this.men.hats(); say('goodbye', -1); host.moment?.('sentry:goodbye'); };
    // (or, where the level asks for it, as soon as he and all of them are in one picture)
    if (this.hall?.row.onSight && !this.waved && this.men.atSill() && this.inPicture(host)) { goodbye(); sound.playStoneMoves(0.3); }
    // (and while their moss is up the picture keeps them and him, as high and as wide as it is: never wider for it, he would be small)
    if (this.waved) { const up = this.men.men.filter((m) => m.phase === 'moss'), x0 = Math.min(p.x, ...up.map((m) => m.x)) - 40, x1 = Math.max(p.x, ...up.map((m) => m.x)) + 40; if (up.length) host.focus({ x0, x1, y0: p.y - 100, y1: up[0].y }); if (up.length && x1 - x0 < host.view.w - 20) host.frame({ x0, x1, y0: p.y - 130, y1: p.y + 60 }); }
    const left = this.men.left(p), back = p.grounded && (this.men.overThem(p, left) || left.every((m) => (m.x - p.x) * p.facing > 0)); // (straight over them he sees them all, whichever way he looks: DIRECT-63)
    if (left.length) { this.looks += dt; if (back && this.looks >= this.men.breath && !this.bye && !this.waved) goodbye(); } else { this.looks = 0; if (!left.length) this.bye = false; }
  }
  /** he, and each of those who come along from his feet to his moss */
  private inPicture(host: PieceHost): boolean {
    const v = host.view, p = host.player, sees = (x: number, y0: number, y1: number) => x > v.x + 24 && x < v.x + v.w - 24 && y0 > v.y && y1 < v.y + v.h;
    return sees(p.x, p.y - 60, p.y) && this.men.men.every((m) => !m.row.comes || m.phase === 'asleep' || sees(m.x, m.y - 110, m.y));
  }
  /** a line, once a play */
  private says(text: string, host: PieceHost) { if (this.told.has(text)) return; this.told.add(text); this.line = { text, until: host.t + 4 }; }
  private tilesOf(h: HeavyHall, dt: number, host: PieceHost, now: boolean) {
    const p = host.player;
    const ev = h.step(dt, { x: p.x, y: p.y, down: p.grounded }, this.men, now), door = ev.some((e) => e.what === 'opens');
    for (const e of ev) {
      this.log.push({ t: host.t, what: e.what, who: e.at });
      if (e.what === 'cracks') sound.playCrumble();
      else if (e.what === 'breaks') { const c = h.tiles[e.at]; sound.playKnock(); host.shake(0.12); for (let i = 0; i < 10; i++) this.bits.push({ x: c.x0 + 8 + ((i * 41) % (c.x1 - c.x0 - 16)), y: c.floor + 6, vx: (i % 5 - 2) * 30, vy: -60 - (i % 3) * 40, t: 0 }); }
      else if (e.what === 'one eye' || e.what === 'both') { if (!door) sound.playStoneMoves(0.4); }
      else if (e.what === 'opens') { sound.playStoneDoor(); host.shake(0.2); host.moment?.(`heavy:open:${this.halls.indexOf(h) + 1}`); }
    }
  }
  /** the petals they shake out for him, and what flies about */
  private shaken(dt: number, host: PieceHost) {
    const p = host.player;
    for (const f of this.petals) if (!f.got) {
      f.t += dt; f.vy = Math.min(70, f.vy + 420 * dt); f.y = Math.min(p.y - 34, f.y + f.vy * dt); if (f.t > 0.5) f.x += Math.sign(p.x - f.x) * Math.min(Math.abs(p.x - f.x), 150 * dt);
      if (f.t > 0.7 && Math.abs(f.x - p.x) < 24 && f.y > p.y - 90) { f.got = true; this.log.push({ t: host.t, what: 'has it', who: this.petals.indexOf(f) }); sound.playFlowerPickup(1 + this.petals.filter((z) => z.got).length); }
    }
    for (const b of this.bits) { b.t += dt; b.vy += 900 * dt; b.x += b.vx * dt; b.y += b.vy * dt; } while (this.bits.length && this.bits[0].t > 0.8) this.bits.shift();
  }
  /** the picture's left edge (no picture drawn yet, a test: the most a sideways phone shows behind him) */
  private leftOf(host: PieceHost): number { const v = host.view, x = host.player.x; return v.x <= x && x <= v.x + v.w / v.zoom ? v.x : x - 465; }
  private inHall(h: HeavyHall, dt: number, host: PieceHost) {
    const p = host.player;
    this.tilesOf(h, dt, host, true);
    const w = h.row.words, q = h.row.plate, at = p.grounded && p.x > q.x0 - 60 && !h.open && Math.abs(p.vx) < 20;
    const about = !h.open && p.x > q.x0 - ABOUT && p.x < h.row.door; if (about) this.stood += dt;
    // (from then on his time at the door runs on, however he hops and wanders: they are not held up by it either)
    const some = about && this.stood > FORGOTTEN; this.doorT = at || some ? this.doorT + dt : p.x < q.x0 - 60 || h.open ? 0 : this.doorT;
    const come = this.men.men.filter((m) => m.row.comes && m.phase !== 'asleep').length;
    // (THE FORGOTTEN FRIEND: he has done nothing wrong, and cannot get back to him. The nearest who sleeps on this side of the door wakes by himself, as many as are missing)
    if (some && come < h.wants) { const left = this.men.men.filter((m) => m.row.comes && m.phase === 'asleep' && m.x < h.row.door).sort((m, o) => Math.abs(m.x - p.x) - Math.abs(o.x - p.x))[0]; if (left) this.men.rouse(this.men.men.indexOf(left)); }
    if (w && this.doorT > 3 && h.count < h.wants && come < h.wants) this.says(w.two, host);
    // (nobody stands with a still thumb: who is waited for at the door hurries; and whoever is still out of the picture as it gets late has come nearer meanwhile, whatever he was
    //  doing: the first in time for the face to take its breath, the last at four seconds. The lead, 12-23)
    this.men.haste = this.doorT > 0.3;
    if (at || some) { const edge = this.leftOf(host) - 30, from = Math.min(edge, q.x0 - 100), need = (q.x0 + dentsOf(h.wants)[h.wants - 1] - from) / SENTRY.hurry; this.men.men.forEach((m, i) => {
      if (!m.row.comes || m.stands || m.phase === 'asleep' || (m.late && (m.phase === 'hears' || m.phase === 'opens')) || m.x > from - 20) return; const by = m.phase === 'awake' || m.phase === 'inside' || m.pit ? DOOR - this.men.breath : DOOR; if (this.doorT <= by - need) return;
      this.men.bring(i, from - (this.men.men.some((o) => o !== m && Math.abs(o.x - from) < SENTRY.gap) ? SENTRY.gap : 0));
    }); }
    // (a friend down in the sand, or on his way after him, is in the picture as long as it can hold them both)
    let far = p.x; for (const m of this.men.men) if (m.pit && Math.abs(m.x - p.x) < 520 && Math.abs(m.x - p.x) > Math.abs(far - p.x)) far = m.x;
    if (far !== p.x) host.frame({ x0: Math.min(p.x, far) - 50, x1: Math.max(p.x, far) + 50, y0: p.y - 130, y1: p.y + 60 });
    // he is through: he stops, and looks back, and they are all in the picture
    if (h.through && !h.row.goOn) { if (p.grounded && this.stops()) { p.vx = 0; p.facing = -1; } host.frame({ x0: q.x0 - 10, x1: p.x + 60, y0: p.y - 130, y1: p.y + 60 }); }
  }
  respawn(host?: PieceHost) {
    const p = host?.player; if (!p || p.x < Math.min(...this.rows.map((q) => q.x))) { this.anew(); return; }
    // (put back somewhere on the way: the doors he is through stay open, and whoever stays at one; every tile is whole; and those who come along are with him)
    // (an open door before the place he is put back at is behind him, whether he has set foot past it or only flown through: else it would be shut on him for good)
    const been = this.halls.map((h) => h.through || (h.open && p.x > h.row.door)), at = this.at, bye = this.bye, so = this.stood; if (this.halls.length) { this.enter(); been.forEach((b, i) => { if (b) this.halls[i].staysOpen(); }); this.at = at; if (been[at] && this.halls[at].row.goOn) this.men.plate = undefined; else { this.comesTo(); this.stood = so; /* (who wanders into the hole before the door has waited all the same) */ } }
    const done = this.halls.find((h, i) => been[i] && !h.row.goOn); this.men.putBack(p.x, p.y, this.floors.length ? this.floors : host.platforms, this.halls.flatMap((h) => h.tiles), (m) => !!done && m.stands && Math.abs(m.x - done.row.door) < 260);
    this.bye = !!done && bye; this.waved = false; this.looks = 0; this.doorT = 0; this.hit = false; for (const f of this.petals) if (!f.got) Object.assign(f, { x: p.x, y: p.y - 90, vy: 0 });
  }
  /** all as it was at first */
  private anew() { const was = this.men; this.waved = false; this.men = new Sentries(this.rows, this.easy); this.petals = []; this.enter(); was.men.forEach((m, i) => { if (m.gift?.got) { const n = this.men.men[i]; n.given = true; } }); this.looks = 0; }

  /** who is out of the picture and wanted, and on which side: a small round window at that edge shows him: down in the sand; walking on, while he is waited for at the door; and, when
   *  Pokey has stood there three seconds, the one who still sleeps. Never one past the shut door: he cannot get to him (READ-1) */
  behind(v: PieceHost['view']): Array<{ m: Man; side: -1 | 1 }> {
    const a = v.x - 8, b = v.x + v.w + 8, h = this.hall, past = h && !h.open ? h.row.door : Infinity; // (the view is in world px, and so is the 'screen' layer, less its left and top)
    return this.men.men.filter((m) => m.row.comes && !m.stands && m.x < past && (!!m.pit || (this.men.haste && (m.phase === 'awake' || m.phase === 'inside' || !!m.late)) || (this.doorT > 3 && m.phase === 'asleep')) && (m.x < a || m.x > b)).map((m) => ({ m, side: m.x < a ? -1 : 1 }));
  }
  private drawLeft(ctx: CanvasRenderingContext2D, host: PieceHost) {
    const v = host.view, seen = { [-1]: 0, [1]: 0 };
    for (const { m, side } of this.behind(v)) {
      const k = 1 / v.zoom, at = seen[side]++, up = v.h > v.w ? 1 : 0, low = side > 0 && !up ? 190 : 120 /* (sideways the right thumb's buttons lie there: over them) */, y = Math.max((low > 120 ? 96 : 150) * k, Math.min(v.h - low * k, this.hall!.row.plate.floor - v.y - 74 * k)) - up * at * 66 * k, n = (40 + (up ? 0 : 72 * at)) * k /* (a window is 54 across, and its point 10 more. Upright one over the other at the edge: beside it the second one lay on his face, DIRECT-63) */, x = side < 0 ? n : v.w - n; drawWindow(ctx, m, x, y, side, host.t, k);
    }
  }
  /** (as he opens his eyes and lifts his moss he is drawn over Pokey: that is the second to see him in) */
  draw(ctx: CanvasRenderingContext2D, layer: PieceLayer, host: PieceHost) {
    if (layer === 'screen') { if (this.hall && !(this.hall.through && !this.hall.row.goOn)) this.drawLeft(ctx, host); return; }
    const v = host.view, a = v.x - 80, b = v.x + v.w / v.zoom + 80;
    if (layer === 'wall') {
      if (this.ways.length && loadHall()) { this.backs ??= this.ways.map(galleryWall); this.backs.forEach((q, i) => { if (q.x < b && q.x + q.w > a) drawGalleryWall(ctx, this.ways[i], q, v.y + v.h + 60); }); }
      for (const [i, w] of this.ways.entries()) if (w.x0 < b && w.x1 > a) drawGallery(ctx, this.arches[i], this.men.men.filter((m) => m.phase === 'inside' && m.way!.i === i), host.t, a, b);
      for (const w of this.ways) for (const x of [w.x0, w.x1]) if (x > a && x < b) drawDoorway(ctx, x, w.floor);
      for (const h of this.halls) if (h.row.door < b && h.row.door + 240 > a) drawHallDoor(ctx, h);
      return;
    }
    if (layer === 'world') {
      for (const h of this.halls) {
      if (h.row.plate.x0 < b && h.row.plate.x1 > a) drawPlate(ctx, h);
      for (const c of h.tiles) if (c.x0 < b && c.x1 > a) drawTile(ctx, c, host.t);
      }
      for (const [i, q] of this.bits.entries()) { ctx.fillStyle = q.sand ? '#d6c79f' : '#8d8472'; ctx.globalAlpha = Math.max(0, 1 - q.t / 0.8); if (!hallCrumb(ctx, i % 3 !== 0, q.x, q.y, q.sand ? 1 : 1.5)) ctx.fillRect(q.x - 4, q.y - 4, 9, 9); } ctx.globalAlpha = 1;
    }
    if (layer === 'front') for (const f of this.petals) if (!f.got) drawHallPetal(ctx, f.x + Math.sin(f.t * 5) * 9, f.y, f.t);
    for (const m of this.men.men) { if (m.phase !== 'inside' && m.x > a && m.x < b && (layer === 'front') === (m.phase === 'opens' || m.phase === 'moss')) drawSentryMan(ctx, m, host.t + m.row.x * 0.013); if (layer === 'world' && m.gift && m.gift.x > a && m.gift.x < b) drawGift(ctx, m.gift); }
  }
}
export const SENTRY_PIECE: PieceKind = { id: 'sentry', start: (stage, host) => (stage.sentries?.length ? new SentryPiece(stage.sentries, host.easy, stage.heavy, stage.platforms, stage.sentryWays) : null) };
