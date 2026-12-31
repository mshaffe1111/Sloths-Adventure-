/**
 * pieces/waysPiece — YOU GO ONE WAY, HE GOES THE OTHER, running on a stage (twoWays.ts has the rule; direct/lay.ts Beat.twoWays lays it; ENG-W6MUD). It hears Pokey's knock (he walks
 * against the worn spot, or taps at it) and his foot on a face, runs the sentry, his floors, the stones and the tiles, and keeps the
 * whole width of the tower in the picture, so he always sees both of them. It never hurts him and names no stage. `log`: what each did and when.
 */
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import type { WaterCover } from '../protoArt.ts';
import type { Collectible, Platform } from '../types.ts';
import { drawCheckpointArt } from '../stageArt.ts';
import { sound } from '../audio.ts';
import { WORLD_VIEW_H } from '../cameraFollow.ts';
import { breathNow } from '../faceStone.ts';
import { wasThanked } from '../friendThanked.ts';
import type { Man } from '../sentryMan.ts';
import { drawSentryMan, sentryLight, warmLights, warmSentries } from '../sentryArt.ts';
import { atTop, WAYS, crackHolds, harks, newWays, restWays, shutHolds, inWind, showNow, slotLit, spotNear, stepWays, stoneHolds, windOf, windOn, type Him, type WaysEvent, type WaysLaid, type WaysRun } from '../twoWays.ts';
import { drawCollectible, drawHeroSloth } from '../vectorArt.ts';
import { drawCrack, drawDark, drawEndDoor, drawFloorFace, drawHalo, drawShutter, drawSlot, drawLift, drawSpot, drawStone, drawTower, TOWER_SEES, drawSpray, drawWave, drawWind, painted, pushing } from '../waysArt.ts';
import { loadHall } from '../hallStone.ts';
import { loadLights, loadTower } from '../towerStone.ts';
import { loadWalls, towerBeam, towerSight } from '../towerWalls.ts';

/** the picture opens this wide for the tower, times the usual upright one */
const WIDE = 1.7;
/** what a sentry can do in other levels and not here (World 7's own base knows more of it than this one: spread in, so it fits both) */
const REST = { stands: false, blocked: false, brushed: false, ears: 0, sandy: false, sneeze: 0, stir: 0, peeks: 0, snores: false };
/** the wind bends him so far (of his height, sideways), and this fast (a second) */
const BEND = 0.27, BENDS = 6;
/** how high on the wall a paw knocks (px over his feet) */
const PAW = 46;

/** the face he is to tread on first shivers now and then (px) */
const stirs = (s: WaysRun, k: number): number => (s.first === k && s.t % 1.1 < 0.4 ? Math.sin(s.t * 55) * 1.8 : 0);

export class WaysPiece implements StagePiece {
  readonly kind = 'ways';
  /** (ENG-W6LEAF: the tower itself stands BEHIND all the engine draws, 'wall': in 'world' it hid the flags, the finds with their fern and the heart; DIRECT-56, 12-24) */
  readonly layers: readonly PieceLayer[] = ['wall', 'world', 'front'];
  runs: WaysRun[];
  readonly log: Array<{ t: number; what: WaysEvent; id: string }> = [];
  private men: Man[];
  private floors: Array<{ lifts: Platform[]; stones: Platform[]; cracks: Platform[]; shuts: Array<Platform | undefined> }> = [];
  private hit = false;
  /** how far the wind bends him now: -1 to 1, its sign the way */
  bent = 0;
  private readonly rung: number[][];
  private readonly box = { x0: 0, y0: 0, x1: 0, y1: 0, wide: WIDE };
  private step_ = 0;
  /** how far each of them leans to look: down 1, up -1 */
  private readonly leans: number[] = [];
  readonly rows: readonly WaysLaid[];
  constructor(laid: readonly WaysLaid[], private readonly out: { x: number; y: number }, private readonly petals: readonly Collectible[] = [], private readonly flags: ReadonlyArray<{ x: number; y: number; reached?: boolean }> = [], private readonly at: { worldIndex: number; miniIndex: number } = { worldIndex: 1, miniIndex: 1 }) { const rows = laid.map((r) => (r.asleep === 'unthanked' ? { ...r, asleep: wasThanked() ? undefined : (true as const) } : r)); this.rows = rows; /* (a petal in the dark is drawn by the tower, over its dark, as the engine draws all the others) */ for (const c of petals) if (rows.some((r) => r.dark && c.x > r.dark.x0 && c.x < r.dark.x1 && c.y > r.dark.y0 && c.y < r.dark.y1)) c.own = true; this.runs = rows.map(newWays); this.men = rows.map((r, i) => this.man(r, i)); this.rung = rows.map((r) => r.stones.map(() => NaN)); warmSentries(); loadHall(); /* (his crown) */ loadTower(); loadLights(); loadWalls(); }
  settle() { warmSentries(); warmLights(); loadTower(); loadLights(); loadWalls(); }
  private man(_r: WaysLaid, i: number): Man { const s = this.runs[i]; return { row: { x: s.x, floor: s.y, flower: true }, x: s.x, y: s.y, face: s.face, phase: 'awake', t: 0, eyes: 1, moss: 0, down: 0, looksDown: false, goes: false, gone: 0, dust: 0, gift: null, given: false, ...REST }; }
  /** the thick wall, from its outer face to its inner one: what they push at from each side */
  private wall(r: WaysLaid): readonly [number, number] { const w = r.stands.map((q) => q.wall); return [Math.min(...w), Math.max(...w)]; }
  private find(host: PieceHost) {
    if (this.floors.length && this.floors.every((f) => [...f.lifts, ...f.stones, ...f.cracks].every((p) => host.platforms.includes(p)))) return;
    const get = (id: number) => host.platforms.find((p) => p.id === id)!;
    this.floors = this.rows.map((r) => ({ lifts: r.liftIds.map(get), stones: r.stoneIds.map(get), cracks: r.crackIds.map(get), shuts: r.shutIds.map((id) => (id < 0 ? undefined : get(id))) }));
  }
  /** its floors as the rule has them (the engine keeps whoever stands on one that goes up on it) */
  private sync(i: number) {
    const f = this.floors[i], s = this.runs[i];
    f.lifts.forEach((q, k) => { q.y = s.liftY[k]; });
    f.stones.forEach((q, k) => { q.broken = !stoneHolds(s, k); });
    f.cracks.forEach((q, k) => { q.broken = !crackHolds(s, k); });
    f.shuts.forEach((q, k) => { if (q) q.broken = !shutHolds(s, k, this.rows[i]); });
  }

  step(dt: number, host: PieceHost) {
    this.find(host);
    const w = this.rows.map((r) => inWind(r, host.player.x, host.player.y)).find(Boolean), bend = w ? w.dir : 0;
    this.bent += Math.sign(bend - this.bent) * Math.min(Math.abs(bend - this.bent), dt * BENDS);
    const p = host.player, tap = (p.punching || p.kicking) && !this.hit, on = host.standingOnId;
    this.hit = !!(p.punching || p.kicking);
    this.rows.forEach((r, i) => {
      const s = this.runs[i], f = this.floors[i];
      if (p.x < r.x0 - 420 || p.x > r.x1 + 420) return;
      const thumb = host.steer ?? 0, him: Him = { x: p.x, y: p.y, grounded: p.grounded, facing: p.facing, taps: tap, pushes: thumb !== 0 && thumb === p.facing && Math.abs(p.vx) < 30, stone: f.stones.findIndex((q) => q.id === on), crack: f.cracks.findIndex((q) => q.id === on), ...(host.view.y <= p.y && p.y <= host.view.y + host.view.h ? { sees: host.view.y } : {}) };
      stepWays(r, s, dt, him, host.easy, (what, id) => this.said(i, what, id, host));
      this.sync(i);
      // (the top: he stands, looks down once, and turns to his friend; then his thumbs are his own again)
      this.leans[i] = (this.leans[i] ?? 0) + (harks(r, s) - (this.leans[i] ?? 0)) * Math.min(1, dt * 9);
      const top = atTop(r, s); if (top) { if (p.grounded) p.vx = 0; p.facing = top === 'down' ? r.ends.door!.edge : p.x < s.x ? 1 : -1; host.show(); }
      p.x += windOn(r, p.x, p.y, p.grounded) * dt;
      this.rung[i].forEach((t, k) => { this.rung[i][k] = t + dt; });
      const m = this.men[i];
      m.phase = s.doing === 'sleeps' ? (Number.isNaN(s.woken) ? 'asleep' : 'hears') : 'awake'; m.eyes = s.eyes; if (s.woken < dt * 1.5) m.t = 0;
      m.x = s.x; m.y = s.y; m.face = s.face; m.goes = s.going; m.gone = s.gone; m.t += dt;
      m.moss = s.ended ? Math.min(1, m.moss + dt * 2.2) : 0;
      if (s.going) { this.step_ -= dt; if (this.step_ <= 0) { this.step_ = 0.42; sound.playLand(0.1); } } else this.step_ = 0.1;
      const b = this.box;
      // (held sideways the picture is wider than the tower: then the tower stands in the middle of it, and only up and down moves)
      const half = Math.max((r.x1 - r.x0) / 2 + 6, host.view.w > host.view.h ? (WORLD_VIEW_H * host.view.w) / host.view.h / 2 - 4 : 0), mid = (r.x0 + r.x1) / 2;
      b.x0 = mid - half; b.x1 = mid + half; b.y0 = Math.min(p.y - 330, s.y - 150); b.y1 = Math.max(p.y, Math.min(s.y, p.y + 200)) + 30;
      if (b.y1 - b.y0 > 520) b.y0 = p.y - 330;
      // (sideways never higher than the plain view: it would open wider, and the tower would leave the middle)
      if (host.view.w > host.view.h) { b.y0 = Math.min(p.y, s.y) - 130; b.y1 = Math.max(p.y, s.y) + 30; if (b.y1 - b.y0 > 400) { b.y0 = p.y - 130; b.y1 = p.y + 30; } }
      // (a stone he has called to the end of his climb is in the picture with him, from its slot's first light on)
      const c = r.stones.findIndex((q, k) => q.climb && (s.stones[k].heard >= 0 || (s.stones[k].out > 0 && !s.stones[k].good)) && p.y <= q.spot.floor + 4 && p.y > q.y - 20); if (c >= 0) b.y0 = Math.min(b.y0, r.stones[c].y - 104);
      // (the face he is to tread on first is in the picture with him)
      if (s.first >= 0 && r.treads[s.first].floor > p.y && r.treads[s.first].floor < p.y + 330) b.y1 = Math.max(b.y1, r.treads[s.first].floor + 64);
      if (top === 'down') { b.y0 = p.y - 150; b.y1 = p.y + (host.view.w > host.view.h ? 190 : 330); }
      host.frame(b);
    });
  }
  private said(i: number, what: WaysEvent, id: string, host: PieceHost) {
    const r = this.rows[i];
    this.log.push({ t: host.t, what, id });
    if (what === 'knock') { sound.playStoneHears(); this.rung[i][r.stones.findIndex((q) => q.id === id)] = 0; }
    else if (what === 'tread') { sound.playStoneHears(); host.moment?.(`ways:${r.id}:tread:${id}`); }
    else if (what === 'pushes' || what === 'lifts') sound.playStoneMoves(0.6);
    else if (what === 'out') { sound.playKnock(); host.moment?.(`ways:${r.id}:out:${id}`); }
    else if (what === 'shut') sound.playKnock();
    else if (what === 'hears') sound.playStoneHears();
    else if (what === 'wakes') { sound.playStoneMoves(0.5); host.moment?.(`ways:${r.id}:awake`); }
    else if (what === 'gone') sound.playCrumble();
    else if (what === 'there') { sound.playLand(0.35); host.moment?.(`ways:${r.id}:there:${id}`); }
    else if (what === 'you first') { sound.playStoneHears(); host.moment?.(`ways:${r.id}:first:${id}`); }
    else if (what === 'door') { sound.playKnock(); host.moment?.(`ways:${r.id}:door`); }
    else if (what === 'both up') { sound.playStoneMoves(0.8); host.moment?.(`ways:${r.id}:both-up`); }
  }
  /** the top's moment holds his thumbs */
  stops(): boolean { return this.runs.some((s, i) => !!atTop(this.rows[i], s)); }
  /** he has walked in at the last door */
  ends(): boolean { return this.runs.some((s) => s.over); }
  respawn(host: PieceHost) { this.find(host); this.runs = this.rows.map((r) => restWays(r, host.player.y)); this.men = this.rows.map((r, i) => this.man(r, i)); this.rows.forEach((_r, i) => this.sync(i)); }

  /** in the wind he is bent from his feet up, and shaken (his shadow stays flat on the floor) */
  drawHero(ctx: CanvasRenderingContext2D, host: PieceHost): boolean {
    const p = host.player, b = this.bent;
    if (Math.abs(b) < 0.02) return false;
    ctx.save(); ctx.translate(p.x, p.y); ctx.transform(1, 0, -b * (BEND + 0.035 * Math.sin(host.t * 17) + 0.03 * Math.sin(host.t * 5.3)), 1, 0, 0); ctx.translate(-p.x, -p.y); drawHeroSloth(ctx, p, host.t); ctx.restore();
    return true;
  }

  /** (ENG-W6LEAF) a tower in view paints its own sky over all of it: the world's backdrop behind it is not painted for nobody (6 ms of 27 a frame, 12-23) */
  covers(host: PieceHost, out: WaterCover[]) { const v = host.view; if (this.rows.some((r, i) => this.inView(r, i, v))) out.push({ x0: v.x - 60, x1: v.x + v.w + 60, top: v.y - 60, foot: Infinity, floors: true }); }
  private inView(r: WaysLaid, i: number, v: PieceHost['view']): boolean { return !(r.x1 + TOWER_SEES < v.x || r.x0 - TOWER_SEES > v.x + v.w) && !!this.floors[i]; }
  draw(ctx: CanvasRenderingContext2D, layer: PieceLayer, host: PieceHost) { this.drawAll(ctx, layer, host); sentryLight(null); }
  private drawAll(ctx: CanvasRenderingContext2D, layer: PieceLayer, host: PieceHost) {
    const v = host.view, y0 = v.y - 60, y1 = v.y + v.h + 60, p = host.player, breath = breathNow(host.easy);
    this.rows.forEach((r, i) => {
      const s = this.runs[i], f = this.floors[i];
      if (!this.inView(r, i, v) || !f) return;
      // (ENG-W6LEAF: a tower is eight pictures high: only what is in this one is drawn. From a to b: how high a thing reaches and how low, all it does counted in)
      const seen = (a: number, b: number) => b > v.y - 24 && a < v.y + v.h + 24, winds = (r.winds ?? []).filter((w) => seen(w.floor - w.high - 12, w.floor + 12));
      const inner = r.lifts[0];
      if (layer === 'front') {
        if (r.dark) drawDark(ctx, r, r.dark, s, p);
        for (const w of winds) drawSpray(ctx, w, s.t, p, Math.abs(this.bent));
        r.stones.forEach((q, k) => seen(q.y - 24, q.y + WAYS.thick + 24) && drawSlot(ctx, q.x0, q.x1, q.y, q.from, slotLit(s, k, host.easy), s.t));
        for (const c of this.petals) if (c.own && !c.collected && c.x > r.x0 && c.x < r.x1 && seen(c.y - 32, c.y + 32)) drawCollectible(ctx, c, host.t, this.at.worldIndex, this.at.miniIndex);
        // (a flag that stands in the dark, over it too: under it, it was all but gone. Near him it is in his own light, and he stands before it)
        const d = r.dark; if (d) for (const q of this.flags) if (q.x > d.x0 && q.x < d.x1 && q.y > d.y0 && q.y <= d.y1 && seen(q.y - 130, q.y + 10) && Math.hypot(q.x - p.x, q.y - p.y) > 78) drawCheckpointArt(ctx, q.x, q.y, !!q.reached, host.t);
        // (and the gap the evening comes in by: daylight is not dimmed by the dark)
        if (d) for (const q of r.sights ?? []) if (q.what === 'crack' && q.y > d.y0 && q.y < d.y1 && Math.hypot(q.x - p.x, q.y - p.y + 34) > 90) towerSight(ctx, q, host.t, { x0: v.x, y0: v.y, x1: v.x + v.w, y1: v.y + v.h });
        // (over the dark: what he is to find. A spot on a window's shutter is there with the shutter)
        const near = p.grounded ? spotNear(r, p) : -1;
        r.stones.forEach((q, k) => { if (seen(q.spot.floor - PAW - 64, q.spot.floor - PAW + 64) && !s.stones[k].good && !r.changes.some((c, j) => c.shut && s.shut[j] < 1 && q.spot.floor === c.floor)) drawSpot(ctx, q.spot.looks > 0 ? q.x1 : q.x0, q.spot.floor - PAW, q.spot.looks, this.rung[i][k] / breath, near === k); });
        return;
      }
      if (layer === 'wall') {
        drawTower(ctx, r, this.wall(r), host.platforms, r.ends.door ? null : this.out, { x0: v.x - 60, y0, x1: v.x + v.w + 60, y1 }, host.t);
        if (r.ends.door) drawEndDoor(ctx, r.ends.door.x, r.stands.find((q) => q.id === r.ends.stand)!.floor, s.inward, host.t);
        r.changes.forEach((c, k) => { if (c.shut && s.shut[k] > 0 && seen(c.shut.y - 8, c.floor + 8)) drawShutter(ctx, c.shut, c.floor, s.shut[k]); });
        r.lifts.forEach((l, k) => { const y = s.liftY[k], up = l === inner ? r.stands.find((q) => q.id === l.through.at(-1))!.floor - 150 : y; if (seen(Math.min(up, y - 4), y + 32)) drawLift(ctx, l.x0, l.x1, y, Math.min(y, Math.max(y0, up)), y1); if (painted() && y - up > 2 && up > y0 - 30) towerBeam(ctx, l.x0, up, l.x1 - l.x0); });
        r.cracks.forEach((c, k) => seen(c.y - 6, c.y + 30 + (s.cracks[k].gone ? 230 : 0)) && drawCrack(ctx, c.x0, c.x1, c.y, s.cracks[k].t, s.cracks[k].gone));
        r.treads.forEach((q, k) => seen(q.floor - 10, q.floor + 96) && drawFloorFace(ctx, q.x0 + stirs(s, k), q.x1 + stirs(s, k), q.floor, s.first === k ? 0.42 + 0.22 * Math.sin(s.t * 5) : s.treads[k].eyes, s.treads[k].on, !s.treads[k].done && p.grounded && Math.abs(p.y - q.floor) < 12 && Math.abs(p.x - (q.x0 + q.x1) / 2) < 260, p.x, q.hold ? windOf(r, q) : 0, s.t));
        r.stones.forEach((q, k) => {
          if (!seen(q.y - 10, q.y + 60)) return;
          // (nothing hangs in an open window)
          if (r.changes.some((c, j) => c.shut && s.shut[j] < 1 && q.y > c.shut.y && q.y < c.floor)) return;
          const n = s.stones[k], going = n.pushed && !n.good && n.stay > 3.2;
          drawStone(ctx, q.x0, q.x1, q.y, q.from, n.out, pushing(s, k) ? Math.sin(s.t * 60) * 0.8 : going ? Math.sin(s.t * 50) * 1.2 : 0);
        });
        for (const w of winds) drawWind(ctx, w, s.t);
        return;
      }
      drawHalo(ctx, s.x, s.y, s.x > this.wall(r)[1]);
      if (p.x > this.wall(r)[1] && p.x < r.x1 && p.y > r.top - 340) drawHalo(ctx, p.x, p.y, false);
      const m = this.men[i]; if (!seen(m.y - 160, m.y + 24)) return; sentryLight(painted() ? (m.x > this.wall(r)[1] ? 'room' : 'sun') : null); const sits = s.doing === 'waits' && s.idle > 1.6 && !s.ended;
      const show = showNow(s);
      if (show.leans > 0.01) { ctx.save(); ctx.translate(m.x, m.y); ctx.transform(1, 0, -m.face * show.leans * (0.36 + 0.03 * Math.sin(host.t * 17)), 1, 0, 0); ctx.translate(-m.x, -m.y); drawSentryMan(ctx, m, host.t); ctx.restore(); return; }
      const lean = this.leans[i] ?? 0;
      if (Math.abs(lean) > 0.03) { const up = s.first >= 0 ? 5 * Math.max(0, Math.sin(s.t * 6)) : 0; ctx.save(); ctx.translate(m.x, m.y - up); ctx.rotate(m.face * (lean > 0 ? 0.24 : 0.17) * lean); ctx.translate(-m.x, -m.y); drawSentryMan(ctx, m, host.t); const w = s.t % 2.4; if (s.first >= 0 && w < 1.3) drawWave(ctx, m.x, m.y, m.face, Math.sin((w / 1.3) * Math.PI) ** 0.5, host.t); ctx.restore(); return; }
      if (!sits) { drawSentryMan(ctx, m, host.t); drawWave(ctx, m.x, m.y, m.face, show.waves, host.t); return; }
      // (he sits: his feet out of the picture, the floor's own line over them)
      ctx.save(); ctx.beginPath(); ctx.rect(m.x - 60, m.y - 200, 120, 201); ctx.clip(); ctx.translate(0, 15 * Math.min(1, (s.idle - 1.6) * 4)); drawSentryMan(ctx, m, host.t); ctx.restore();
    });
  }
}
export const WAYS_PIECE: PieceKind = { id: 'ways', start(stage) { return stage.ways?.length ? new WaysPiece(stage.ways, { x: stage.exitTotemX, y: stage.exitTotemY }, stage.collectibles.filter((c) => c.type === 'flower'), stage.checkpoints ?? [], stage.config) : null; } };
