/** SLEEPWALKERS AND THE SLOTH WHO IS THEIR BRIDGE, in gray (8-7; ENG-W6HERD): sleepwalk.ts is the rule, this runs it on a stage and draws it. A stage with no such row gets none */
import { sound } from '../audio.ts';
import { PHYS } from '../physics.ts';
import { GroundWalk } from '../sleepGround.ts';
import { belly, BRIDGE, Sleepwalk, WALK, type Gap, type Walker } from '../sleepwalk.ts';
import { drawHeroSloth } from '../vectorArt.ts';
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';

const FUR = '#a8794f', DARK = '#7b5537', PALE = '#e3c9a3', INK = '#2b2b30', TINT = ['#7fa0d8', '#e08a72', '#7dbb68', '#e0b94c', '#a986d0', '#5cb8bd', '#dd7fae'], /** a lullaby everybody knows: three little ones over him are its first line, the four its second; and with all of them in bed it plays to its end */ SONG = [4, 4, 7, 4, 7, 12, 11], END = [4, 4, 7, 4, 4, 7, 4, 7, 12, 11, 9, 9, 7], /** they walk into him, and into one another: up a chord */ BUMP = [-8, -5, 0, 4], BEAT = [0, 0.3, 0.6, 1.3, 1.6, 1.9, 2.6, 2.9, 3.2, 3.8, 4.4, 4.7, 5];
type G = CanvasRenderingContext2D;
/** nobody stirs for so long, and he is shown where (s) */
const SIGN = 1.5;
/** his spring from one bridge to the one over it: times a jump's speed, for 140 px and a little */
const NUMBER = ['', 'One.', 'Two.', 'Three.', 'Four...', 'Fi...ve......'], SPRING = 1.32, /** the little ones are drawn so much larger than they are to walk among: upright they were 20 px on a phone */ BIG = 1.25, /** to the other gap on the same floor */ HOP = 1.05;
const dot = (c: G, x: number, y: number, r: number, f: string, ry = r) => { c.fillStyle = f; c.beginPath(); c.ellipse(x, y, r, ry, 0, 0, 7); c.fill(); };

export class SleepwalkPiece implements StagePiece {
  readonly kind = 'sleepwalk'; readonly layers: readonly PieceLayer[] = ['world', 'front'];
  run: Sleepwalk; /** the way his thumb already pushed when he came into the gap (0: let go since); how fast he flies to the gap he is off to (px/s) */ private came = 0; private fly = 0; /** s into the lullaby, from when the last of them is in bed (-1: not yet) */ private sung = -1; /** how many stand against him, one behind the other */ private bumps = 0; /** which ways off a bridge he has gone once: till then the way he needs is shown */ private readonly done = { up: false, side: false, down: false }; /** lights on their way from him to where he is needed: each flies straight there, wherever he goes meanwhile */ private lights: Array<{ x: number; y: number; tx: number; ty: number; t: number; secs: number }> = []; private spark = 0; /** notes yet to come */ private after: Array<{ t: number; semi: number }> = []; /** s till they mumble again */ private mumble = 0;
  constructor(readonly row: Sleepwalk['row'], easy: boolean) { this.run = this.fresh(easy); }
  private fresh(easy: boolean): Sleepwalk { return this.row.ground ? new GroundWalk(this.row, easy) : new Sleepwalk(this.row, easy); }
  /** over the ground: Dot flies beside him and counts whom he finds, slower and slower, and after five not at all (`say` s ago; so many) */
  private dot: { x: number; y: number; n: number; say: number } | null = null;
  /** the ground's rule, while one of them sleeps on his tummy */
  private get asleep(): GroundWalk | null { const r = this.run; return r instanceof GroundWalk && r.dozer ? r : null; }
  /** (his tummy goes up and down under it) */
  private get breath(): number { return this.asleep ? Math.sin(this.run.t * 2.4) * 3 : 0; }
  /** he hangs across: no thumb but a flick moves him */
  places(host: PieceHost): boolean {
    const r = this.run, p = host.player;
    if (r.hangs) {
      const g = r.row.gaps[r.hangs.gap], mid = (g.x0 + g.x1) / 2, under = () => this.row.boxes.concat(r.row.gaps.map((q) => ({ ...q, bottom: q.y }))).some((q) => q.y - g.y > 40 && q.y - g.y < 320 && mid > q.x0 && mid < q.x1), dir = host.steer ?? 0;
      if (!dir || dir !== this.came) this.came = 0;
      // (a flick up springs him out of his own stretched arms, a whole floor: into the gap over him, or over the other one where it leans)
      if (!p.grounded && p.vy < -60 && r.hangs.t > 0.1) { this.asleep?.tip(dir); r.leave(); this.done.up = true; sound.playSleepNote(12, true); if (!dir || this.row.tree) this.fling(host, r.row.gaps.indexOf(g), dir, PHYS.jumpV * SPRING, true); return false; }
      // (a push to one side, begun since he hangs there: a hop to the other gap on this floor)
      if (dir && !this.came && r.hangs.t > 0.12) { this.asleep?.tip(dir); r.leave(); this.done.side = true; sound.playSleepNote(9, true); this.fling(host, r.row.gaps.indexOf(g), dir, PHYS.jumpV * HOP, false); return false; }
      if (p.ducking && r.hangs.t > 0.12 && under()) { r.drop(); this.done.down = true; sound.playSleepNote(0, true); p.vy = 120; p.grounded = false; return false; }
    }
    if (this.fly) { if (p.grounded || host.steer === -Math.sign(this.fly)) this.fly = 0; else p.vx = this.fly; }
    // (his claws hold at a bough's end: he does not run off it. A leap takes him over)
    if (!r.hangs && p.grounded) for (const e of this.row.ends ?? []) if (Math.abs(p.y - e.y) < 8 && (p.x - e.x) * e.dir > -16 && (p.x - e.x) * e.dir < 12) { p.x = e.x - 16 * e.dir; if (p.vx * e.dir > 0) p.vx = 0; }
    if (!r.hangs) { const k = r.into(p); if (k < 0) return false; r.take(k, p); this.fly = 0; this.came = host.steer ?? 0; sound.playSleepNote(-5, true); }
    const h = r.hangs!, g = r.row.gaps[h.gap], u = Math.min(1, h.t / BRIDGE.take), mid = (g.x0 + g.x1) / 2;
    p.x = h.from.x + (mid - h.from.x) * u; p.y = h.from.y + (g.y + 6 - h.from.y) * u; p.vx = 0; p.vy = 0; p.grounded = true;
    return true;
  }
  /** off he goes: straight into the next gap that way, on this floor or the one above, if there is one there; else as far as it carries him */
  private fling(host: PieceHost, from: number, dir: number, v: number, up: boolean) {
    const G = this.row.gaps, g = G[from], x = (q: Gap) => (q.x0 + q.x1) / 2, to = dir ? G.filter((q) => (x(q) - x(g)) * dir > 40 && (x(q) - x(g)) * dir < 360 && (up ? g.y - q.y > 60 && g.y - q.y < 200 : q.y === g.y)).sort((a, b) => Math.abs(x(a) - x(g)) - Math.abs(x(b) - x(g)))[0] : undefined;
    const high = (v * v) / (2 * PHYS.gravUp), t = to ? v / PHYS.gravUp + Math.sqrt((2 * Math.max(1, high - (g.y - to.y) + 10)) / PHYS.gravDown) : 0; this.fly = to ? (x(to) - x(g)) / t : 0; host.toss?.(v, to ? this.fly : dir * PHYS.maxRun);
  }
  step(dt: number, host: PieceHost) {
    const p = host.player;
    // (while they cross him he already sees where they go next)
    // (the whole width of the tree, and what is over him: that is where they go next)
    const t = this.row.tree, near = (this.row.ends ?? []).filter((e) => p.y - e.y < 190 && e.y - p.y < 60 && Math.abs(e.x - (t ? (t.x0 + t.x1) / 2 : 0)) < 420).map((e) => e.x + e.dir * 14); if (t) host.frame({ x0: Math.min(t.x0, p.x - 40, ...near), x1: Math.max(t.x1, p.x + 40, ...near), y0: p.y - 330, y1: p.y + 100 });
    const h = this.run.hangs; if (h && this.row.ground) { const g = this.row.gaps[h.gap]; host.frame({ x0: g.x0 - 250, x1: g.x1 + 250, y0: g.y - 260, y1: g.y + 140 }); }
    if (h && !t && !this.row.ground) { const g = this.row.gaps[h.gap], on = this.row.gaps.filter((q) => q !== g && Math.abs(q.y - g.y) < 20 && q.x0 > g.x0).sort((a, b) => a.x0 - b.x0)[0]; if (on) host.frame({ x0: g.x0 - 70, x1: on.x1 + 30, y0: g.y - 220, y1: g.y + 90 }); }
    if (this.sung >= 0) { const was = this.sung; this.sung += dt; BEAT.forEach((b, i) => { if (b >= was && b < this.sung) sound.playSleepNote(END[i]); }); }
    if (this.row.ground) { const d = (this.dot ??= { x: p.x - 60, y: p.y - 120, n: 0, say: 99 }), k = Math.min(1, dt * 7); d.x += (p.x + p.facing * 26 - d.x) * k; d.y += (p.y - 118 + Math.sin(host.t * 2.2) * 6 - d.y) * k; d.say += dt; const near = this.run.walkers.find((w) => w.how === 'lost' && w.turn > 0 && Math.abs(w.x - p.x) < 60); if (near && !this.run.hangs && p.grounded && Math.abs(p.vx) < WALK.still) p.facing = near.x < p.x ? -1 : 1; }
    // (they pile up against his belly: he turns to them, whichever way he stood)
    const P = this.run.piles.find((q) => !q.nose); if (P && !this.run.hangs && p.grounded && Math.abs(p.vx) < WALK.still && Math.abs(p.x - P.who[0].x) < 60) p.facing = P.who[0].x < p.x ? -1 : 1;
    for (const a of this.after) { a.t -= dt; if (a.t <= 0) sound.playSleepNote(a.semi); } this.after = this.after.filter((a) => a.t > 0);
    // (somebody waits, and he is not on his way: they mumble in their sleep)
    this.mumble = this.run.idle > SIGN ? this.mumble - dt : 0; if (this.run.idle > SIGN && this.mumble <= 0) { this.mumble = 2; sound.playSleepNote(-8, true); }
    for (const l of this.lights) l.t += dt; this.lights = this.lights.filter((l) => l.t < l.secs); this.spark = Math.max(0, this.spark - dt);
    if (this.run.idle > SIGN && !this.spark) { const q = this.run.want(p); if (q) { this.spark = 0.2; const y = p.y - 34, ty = q.y - 6; this.lights.push({ x: p.x, y, tx: q.x, ty, t: 0, secs: Math.max(0.5, Math.min(2, Math.hypot(q.x - p.x, ty - y) / 230)) }); } }
    for (const e of this.run.step(dt, p)) {
      if (e.what === 'on') sound.playSleepNote(this.row.ground ? SONG[e.n! % SONG.length] : this.note(this.run.walkers[e.who!]));
      else if (e.what === 'bump' && e.n === 4) { sound.playSleepNote(-5); this.after.push({ t: 0.5, semi: 0 }); if (this.dot) { this.dot.n = (this.run as GroundWalk).found; this.dot.say = 0; } }
      else if (e.what === 'bump' && e.n === 3) { sound.playSleepNote(-5); this.after.push({ t: 0.75, semi: 0 }); }
      else if (e.what === 'bump') { this.bumps = e.n ? this.bumps + 1 : 0; sound.playSleepNote(BUMP[Math.min(3, this.bumps)]); }
      else if (e.what === 'home') { if (this.run.walkers[e.who!].den >= 0) sound.playSleepNote(SONG[(e.n! - 1) % SONG.length]); }
      else if (e.what === 'eighth') this.sung = 0;
      else if (e.what === 'dozes') { sound.playSleepNote(0, true); this.after.push({ t: 0.7, semi: -5 }, { t: 1.4, semi: -8 }); }
      else if (e.what === 'falls') sound.playSleepNote(-12, true);
    }
  }
  /** its note over him: by its place in its bunch as they come, not by who it is, so that the line is right in any order. Three are the first line, four the second */
  private note(w: Walker): number {
    if (w.den < 0) return 0; const own = this.run.walkers.filter((m) => m.den === w.den && m !== w), before = own.filter((m) => m.how !== 'home' && m.rung === w.rung && (m.across >= w.rung || (m.how === 'walks' && this.run.over().includes(m) && ((m.x - w.x) * w.dir > 0 || (m.x === w.x && this.run.walkers.indexOf(m) < this.run.walkers.indexOf(w)))))).length;
    return w.den === 0 && own.length <= 2 ? SONG[Math.min(2, before)] : SONG[3 + Math.min(3, before)];
  }
  respawn(host: PieceHost) { this.fly = 0; this.lights = []; this.sung = -1; this.run = this.fresh(host.easy); this.dot = null; }
  ends(): boolean { return this.run.done && this.run.walkers.every((w) => w.how !== 'home' || w.t > (this.row.last ? 2.6 : 2.2)) && (this.sung < 0 || this.sung > BEAT[BEAT.length - 1] + 0.8); }

  drawHero(c: G, host: PieceHost): boolean {
    const h = this.run.hangs, P = this.run.piles.find((q) => !q.nose), p = host.player;
    // (a wall: he bends over them, and his tummy gives)
    if (!h) { if (!P || !p.grounded || Math.abs(p.vx) > WALK.still || Math.abs(p.x - P.who[0].x) > 60) return false; const u = Math.min(1, P.who[0].turn / 0.25), q = 0.06 * Math.sin(this.run.shook * 30) * (this.run.shook > 0 ? 1 : 0); c.save(); dot(c, p.x, p.y + 1, 32, 'rgba(60,60,75,.45)', 6); c.translate(p.x, p.y); c.rotate(p.facing * 0.2 * u); c.scale(1 + q, 1 - q); c.translate(-p.x, -p.y); drawHeroSloth(c, { ...p, noShadow: true }, host.t); c.restore(); return true; }
    const g = this.run.row.gaps[h.gap], on = this.run.over(), u = Math.min(1, h.t / BRIDGE.take);
    /** his belly's line, and a foot's dent in it under each who stands on him */
    const y = (x: number) => belly(g, h.s, x) + this.breath * 4 * Math.max(0, ((x - g.x0) * (g.x1 - x)) / (g.x1 - g.x0) ** 2) + on.reduce((s, w) => s + BRIDGE.dent * Math.max(0, 1 - Math.abs(w.x - x) / 16), 0) + (this.run.piles.some((q) => q.nose) ? Math.sin(this.run.t * 46) * 1.6 : 0);
    const mid = (g.x0 + g.x1) / 2, a = mid + (g.x0 + 22 - mid) * u, b = mid + (g.x1 - 22 - mid) * u;
    c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
    // his arms and legs, to the two edges
    c.strokeStyle = DARK; c.lineWidth = 11; for (const [x, to] of [[a + 4, g.x0 - 5], [b - 4, g.x1 + 5]] as const) { c.beginPath(); c.moveTo(x, y(x) + 14); c.quadraticCurveTo((x + to) / 2, g.y + 8, mid + (to - mid) * u, g.y + 1); c.stroke(); }
    for (const x of [g.x0 - 6, g.x1 + 6]) for (const k of [-4, 0, 4]) { c.strokeStyle = INK; c.lineWidth = 2.5; c.beginPath(); c.moveTo(x + k, g.y - 3); c.lineTo(x + k * 1.3, g.y + 5); c.stroke(); }
    const line = (dy: number, w: number, col: string, x0: number, x1: number) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); for (let x = x0; x <= x1; x += 4) if (x === x0) c.moveTo(x, y(x) + dy); else c.lineTo(x, y(x) + dy); c.stroke(); };
    line(16, 32, FUR, a, b); line(8, 15, PALE, a + 8, b - 8);
    // his head, back over the edge he looks along, eyes wide: they go with whoever is on him; three or more, and he holds his breath
    const x = b - 2, hy = y(x) + 20, look = on.length ? on[on.length - 1].x - x : 30, ex = this.run.piles.some((q) => q.nose) ? Math.sign(Math.sin(this.run.t * 9)) * 3 : Math.max(-3, Math.min(3, look / 12)), full = on.length >= 3, nose = this.run.piles.some((q) => q.nose); // (two bunches nose to nose on him: his cheeks are full, his eyes go from one to the other, he shakes)
    dot(c, x, hy, 19, FUR); dot(c, x - 1, hy + 1, 15, PALE, 13); for (const k of [-7, 6]) { dot(c, x + k, hy, 6.5, DARK, 7.5); dot(c, x + k, hy - 1, 4.6, '#fff'); dot(c, x + k + ex, hy - 2, 2.3, INK); }
    if (full) { const k = nose ? 7.5 : 5; dot(c, x - 13, hy + 7, k, '#e79a8a'); dot(c, x + 12, hy + 7, k, '#e79a8a'); } dot(c, x, hy + 9, full ? 2 : 3.2, INK, full ? 2 : 2.4);
    c.restore(); return true;
  }
  draw(c: G, layer: PieceLayer, host: PieceHost) {
    const r = this.run, { nest, dens } = r.row;
    if (layer === 'world') {
      for (const d of dens) if (!r.row.meets?.includes(d.y)) { dot(c, d.x, d.y - 24, 30, '#3a3a42', 34); }
      // (their way up: pegs in the bark, as small as they are. No vine: he caught hold of it whenever he leapt by)
      for (const l of r.row.ladders ?? []) for (let y = l.y0 - 14; y > l.y1 + 4; y -= 16) dot(c, l.x + ((l.x1 ?? l.x) - l.x) * ((l.y0 - y) / (l.y0 - l.y1)) + (Math.round((l.y0 - y) / 16) % 2 ? 6 : -6), y, 7, '#8a7358', 2.6);
      if (!r.row.ground) { c.strokeStyle = '#6b5a48'; c.lineWidth = 9; c.beginPath(); c.arc(nest.x, nest.y - 26, 46, 0.15, Math.PI - 0.15); c.stroke(); }
      if (r.row.ground) this.land(c, host);
      else r.walkers.forEach((w, i) => { if (w.how === 'home' && w.den >= 0) this.head(c, nest.x - 30 + (i % 4) * 20, nest.y - 20 - Math.floor(i / 4) * 15, i, 0); });
      // (the last to bed is Dot: she lies on top of them all, and says it in her sleep)
      if (r.eighth?.how === 'home') { this.bird(c, nest.x, nest.y - 56, 1, 0, false); if (r.eighth.t > 0.5) { c.font = 'bold 21px sans-serif'; c.textAlign = 'center'; const say = 'I was counting them.', wide = c.measureText(say).width; c.fillStyle = '#fffdf4'; c.fillRect(nest.x - wide / 2 - 12, nest.y - 128, wide + 24, 34); c.fillStyle = INK; c.fillText(say, nest.x, nest.y - 104); } }
      return;
    }
    r.walkers.forEach((w, i) => { if (w.den < 0) { if (w.how !== 'home') this.bird(c, w.x, w.y, w.dir, w.way, true, w.teeters ? w.edge : 0); } else if (w.how !== 'home' && !(w.how === 'lost' && w.edge < 0) && (w.how !== 'in' || w.slot !== undefined || (r.row.dens[w.den].waits && w.t >= 0))) this.little(c, w, i, host.t); });
    for (const l of r.row.ground?.leaves ?? []) for (let k = -2; k <= 2; k++) dot(c, l.x + k * 21, l.y - 66 + Math.abs(k) * 5, 17, k % 2 ? '#7f9a78' : '#6c8a68', 34);
    if (this.dot) this.count(c, this.dot, host.t);
    // (a row he has touched: "mm?")
    for (const q of r.stirs) { const own = r.walkers.filter((w) => w.den === q.den), x = own.reduce((n, w) => n + w.x, 0) / own.length, y = own[0].y - 62, u = Math.min(1, q.t * 6); c.save(); c.translate(x, y); c.scale(u, u); c.fillStyle = '#fffdf4'; c.beginPath(); c.ellipse(0, 0, 27, 15, 0, 0, 7); c.fill(); dot(c, -8, 18, 4, '#fffdf4'); c.fillStyle = INK; c.font = 'bold 18px sans-serif'; c.textAlign = 'center'; c.fillText('mm?', 0, 6); c.restore(); }
    this.sign(c, host);
    // (asleep on their pegs: a z, which grows; and the moment it is their turn, none)
    r.walkers.forEach((w) => { if (!w.nap || w.next || r.walkers.some((m) => m.den === w.den && m.how === 'climbs' && m.y < w.y)) return; const u = (host.t * 0.7) % 1; c.fillStyle = INK; c.globalAlpha = 1 - u; c.font = `bold ${Math.round(13 + u * 9)}px sans-serif`; c.textAlign = 'center'; c.fillText('z', w.x + 16 + u * 10, w.y - 40 - u * 22); c.globalAlpha = 1; });
  }
  /** what stands on the land: their door, their prints, the stone and the stump, the water; who is home already */
  private land(c: G, host: PieceHost) {
    const r = this.run, { home, strays, water } = r.row.ground!;
    for (const w of water ?? []) { c.fillStyle = '#8fb6cf'; c.fillRect(w.x0, w.y, w.x1 - w.x0, 500); c.fillStyle = '#c4dbe8'; c.fillRect(w.x0, w.y, w.x1 - w.x0, 4); }
    dot(c, home.x - 70, home.y - 46, 50, '#3a3a42', 52);
    // (their prints: from the door on, over the edges, and at two places off the path)
    c.fillStyle = 'rgba(70,70,84,.55)'; const print = (x: number, y: number) => { if (r.row.boxes.some((b) => b.y === y && x > b.x0 + 8 && x < b.x1 - 8)) { c.beginPath(); c.ellipse(x, y + 5, 4.5, 2.4, 0, 0, 7); c.fill(); c.beginPath(); c.ellipse(x + 9, y + 9, 4.5, 2.4, 0, 0, 7); c.fill(); } };
    for (let x = home.x; x < Math.max(...strays.map((s) => s.x)) - 20; x += 34) print(x, home.y); for (const s of strays) if (s.y !== home.y) for (let k = 0; k < 4; k++) print(s.x - 110 + k * 24, s.y);
    for (const [i, s] of strays.entries()) {
      if (s.does === 'butts') { dot(c, s.x + 26, s.y - 28, 17, '#8d8d98', 30); dot(c, s.x + 22, s.y - 36, 8, '#a3a3ad', 14); }
      if (s.does === 'rounds') { r.walkers.forEach((w, k) => { if (w.how === 'lost' && w.edge < 0 && !w.turn && Math.abs(w.x - s.x) <= s.r! + 1) this.little(c, w, k, host.t); }); if (!strays.slice(i + 1).some((q) => q.does === 'rounds' && q.x === s.x)) { c.fillStyle = '#7b6a5a'; const h = s.tall ?? 46; c.fillRect(s.x - 30, s.y - h, 60, h); dot(c, s.x, s.y - h + 3, 30, '#a08c78', 8); } }
    }
    r.walkers.forEach((w, i) => { if (w.how === 'home') this.head(c, w.x, w.y - 12, i, 0); });
  }
  /** Dot, awake, on the wing; and her number: each one later and longer than the one before */
  private count(c: G, d: { x: number; y: number; n: number; say: number }, t: number) {
    c.save(); const f = Math.sin(t * 40) * 9; c.strokeStyle = '#1f7a50'; c.lineWidth = 5; c.lineCap = 'round'; for (const k of [-1, 1]) { c.beginPath(); c.moveTo(d.x, d.y); c.lineTo(d.x + k * 13, d.y - 6 + f); c.stroke(); }
    dot(c, d.x, d.y, 8, '#2f9e6b', 9); dot(c, d.x + 5, d.y - 9, 6.5, '#38b87c'); dot(c, d.x + 7, d.y - 10, 1.8, INK); c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.moveTo(d.x + 11, d.y - 9); c.lineTo(d.x + 22, d.y - 8); c.stroke();
    const n = d.n, u = d.say - 0.12 * n * n * 0.6; if (n && n < NUMBER.length && u > 0 && u < 1.1 + 0.35 * n) { c.font = 'bold 19px sans-serif'; c.textAlign = 'center'; const say = NUMBER[n], wide = c.measureText(say).width; c.fillStyle = '#fffdf4'; c.fillRect(d.x - wide / 2 - 11, d.y - 54, wide + 22, 30); c.fillStyle = INK; c.fillText(say, d.x, d.y - 33); }
    c.restore();
  }
  /** nobody moves till he comes: whoever is first on the pegs looks down to its own, they mumble on their leaf, and fireflies run from him to where he is needed. And a way off a bridge that he has not gone
   *  yet is shown the first time it is the one he needs: himself, faint, in the gap it takes him to, and a thumb that does it */
  private sign(c: G, host: PieceHost) {
    for (const l of this.lights) { const u = l.t / l.secs, x = l.x + (l.tx - l.x) * u, y = l.y + (l.ty - l.y) * u; c.save(); c.globalAlpha = Math.min(1, u * 6, (1 - u) * 6); dot(c, x, y, 7, 'rgba(246,216,96,.45)'); dot(c, x, y, 3.4, '#f0c020'); c.restore(); }
    const z = this.asleep; if (z && z.dozing > SIGN + 1) { const g = z.row.gaps[z.hangs!.gap]; this.thumb(c, (g.x0 + g.x1) / 2, g.y + 78, -1, 0, (host.t * 0.8) % 1); return; }
    const r = this.run, p = host.player, q = r.want(p); if (!q || r.at(q, p)) return;
    if (r.idle > SIGN) {
      const a = Math.min(1, (r.idle - SIGN) * 3); c.save(); c.globalAlpha = a;
      c.globalAlpha = a; if ((host.t * 0.5) % 1 < 0.7) { const x = q.who.x + 26, y = q.who.y - 58; c.fillStyle = '#fffdf4'; c.beginPath(); c.ellipse(x, y, q.who.den < 0 ? 38 : 23, 13, 0, 0, 7); c.fill(); dot(c, x - 16, y + 15, 3.5, '#fffdf4'); c.fillStyle = INK; c.font = 'bold 15px sans-serif'; c.textAlign = 'center'; c.fillText(q.who.den < 0 ? '…eight…' : 'mm…', x, y + 4); } c.restore();
    }
    const h = r.hangs;
    // (he stands about, and has been told a good while: the thumb alone, the way to go. Needed below: to the nearer open end of the floor he stands on)
    if (!h && p.grounded && r.idle > SIGN + 1.5) {
      const on = r.row.boxes.filter((b) => Math.abs(b.y - p.y) < 6 && p.x >= b.x0 - 4 && p.x <= b.x1 + 4)[0], shut = (x: number) => r.row.boxes.some((b) => x > b.x0 && x < b.x1 && b.y < p.y - 30 && b.bottom > p.y - 60);
      const ways = on ? [-1, 1].filter((d) => !shut((d < 0 ? on.x0 : on.x1) + d * 6)).sort((a, b) => Math.abs((a < 0 ? on.x0 : on.x1) - p.x) - Math.abs((b < 0 ? on.x0 : on.x1) - p.x)) : [];
      const sx = q.y > p.y + 60 ? ways[0] ?? 0 : q.y < p.y - 60 ? 0 : Math.sign(q.x - p.x), sy = q.y < p.y - 60 ? -1 : 0; if (sx || sy) this.thumb(c, p.x, p.y + 62, sx, sy, (host.t * 0.8) % 1); return;
    }
    if (!h || h.t < 0.35 || r.over().length || r.walkers.some((w) => w.how === 'walks' && w.den >= 0 && w.across < w.rung && Math.abs(w.y - r.row.gaps[h.gap].y) < 20)) return;
    const g = r.row.gaps[h.gap], mid = (g.x0 + g.x1) / 2, col = r.row.gaps.some((z) => z !== g && z.y === g.y && Math.abs((z.x0 + z.x1) / 2 - q.x) < 20), way = q.y < g.y - 60 ? 'up' : q.y > g.y + 60 && !(Math.abs(q.x - mid) > 60 && col) ? 'down' : 'side'; if (this.done[way] && r.idle < SIGN + 1.5) return; // (down in the other row of gaps: first over to that one)
    const x = (z: Gap) => (z.x0 + z.x1) / 2, to = r.row.gaps.filter((z) => z !== g && (way === 'side' ? z.y === g.y : way === 'up' ? g.y - z.y > 60 && g.y - z.y < 200 : z.y - g.y > 60 && z.y - g.y < 200 && Math.abs(x(z) - mid) < 20)).sort((m, n) => Math.abs(x(m) - q.x) - Math.abs(x(n) - q.x))[0] as Gap | undefined, X = to ? x(to) : mid, Y = to?.y ?? 0;
    const u = (host.t * 0.8) % 1, sx = way === 'down' ? 0 : to ? Math.sign(Math.round((X - mid) / 60)) : way === 'side' ? Math.sign(q.x - mid) : 0, sy = way === 'up' ? -1 : way === 'down' ? 1 : 0;
    c.save(); c.lineCap = 'round'; c.globalAlpha = 0.38 * Math.min(1, u * 5) * Math.min(1, (1 - u) * 4); // (a floor with no gap that way: the thumb alone)
    if (to) { c.strokeStyle = DARK; c.lineWidth = 11; c.beginPath(); c.moveTo(to.x0 - 4, Y); c.lineTo(to.x0 + 24, Y + 18); c.moveTo(to.x1 + 4, Y); c.lineTo(to.x1 - 24, Y + 18); c.stroke(); c.strokeStyle = FUR; c.lineWidth = 30; c.beginPath(); c.moveTo(to.x0 + 26, Y + 20); c.quadraticCurveTo(X, Y + 32, to.x1 - 26, Y + 20); c.stroke(); dot(c, to.x1 - 24, Y + 24, 19, FUR); dot(c, to.x1 - 25, Y + 25, 14, PALE); }
    c.restore(); this.thumb(c, mid, g.y + 62, sx, sy, u);
  }
  /** a thumb that slides `sx`, `sy`; u: 0..1 through it */
  private thumb(c: G, x: number, y: number, sx: number, sy: number, u: number) {
    const e = 1 - (1 - Math.min(1, u / 0.45)) ** 2, n = Math.hypot(sx, sy) || 1, tx = x + (sx / n) * 62 * e, ty = y + (sy / n) * 62 * e, fade = Math.min(1, (1 - u) * 3); c.save(); c.lineCap = 'round'; c.globalAlpha = 0.5 * fade; c.strokeStyle = '#fff'; c.lineWidth = 16; c.beginPath(); c.moveTo(x, y); c.lineTo(tx, ty); c.stroke();
    c.globalAlpha = fade; dot(c, tx, ty, 16, '#fff'); c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.arc(tx, ty, 16, 0, 7); c.stroke(); c.restore();
  }
  private head(c: G, x: number, y: number, i: number, dir: number) {
    dot(c, x, y, 10.5, TINT[i % TINT.length]); c.strokeStyle = INK; c.lineWidth = 1.6;
    for (const k of [-4, 4]) { c.beginPath(); c.arc(x + k + dir * 2, y, 2.6, 0.2, Math.PI - 0.2); c.stroke(); }
  }
  /** Dot, on foot, her eyes shut */
  private bird(c: G, x: number, y: number, dir: number, way: number, legs: boolean, hop = 0) {
    const s = Math.sin(way / 5); c.save(); if (hop) c.translate(0, -Math.abs(Math.sin(hop * 5)) * 7); c.lineCap = 'round'; if (legs) { c.strokeStyle = '#5c5c66'; c.lineWidth = 2.6; for (const k of [1, -1]) { c.beginPath(); c.moveTo(x + k * 3, y - 9); c.lineTo(x + k * 3 + s * k * 5, y); c.stroke(); } }
    const b = y - Math.abs(s) * 2; dot(c, x - dir * 3, b - 15, 11, '#2f9e6b', 9); dot(c, x + dir * 6, b - 25, 8.5, '#38b87c'); dot(c, x + dir * 1, b - 13, 6, '#f4efe0', 5);
    c.strokeStyle = INK; c.lineWidth = 2.4; c.beginPath(); c.moveTo(x + dir * 14, b - 25); c.lineTo(x + dir * 28, b - 23); c.stroke(); c.lineWidth = 1.7; c.beginPath(); c.arc(x + dir * 8, b - 27, 2.8, 0.2, Math.PI - 0.2); c.stroke();
    c.strokeStyle = '#1f7a50'; c.lineWidth = 5; c.beginPath(); c.moveTo(x - dir * 12, b - 15); c.lineTo(x - dir * 22, b - 10); c.stroke(); c.restore();
  }
  private little(c: G, w: Walker, i: number, t: number) {
    const s = w.teeters ? 1 : Math.sin(w.way / 5.5 + i), up = Math.abs(s) * 2.5 + (w.start ? Math.sin(Math.min(1, w.start / 0.28) * Math.PI) * 13 : 0), x = w.x, y = w.y - up;
    const lies = this.asleep?.dozer === w ? Math.min(1, this.asleep.dozing / 0.45) : 0; // (it lies down on him, on its side)
    c.save(); if (lies) { c.translate(x, w.y + this.breath - 9 * lies); c.rotate(w.dir * 1.45 * lies); c.translate(-x, -w.y); } c.translate(x, w.y); c.scale(BIG, BIG); c.translate(-x, -w.y); if (w.how === 'floats' && w.t < WALK.rest) { const q = Math.exp(-w.t * 7) * Math.cos(w.t * 22) * 0.3; c.translate(x, w.y); c.scale(1 + q, 1 - q); c.translate(-x, -w.y); } if (w.turn > 0) { const q = 0.66 + Math.exp(-w.turn * 6) * Math.cos(w.turn * 22) * 0.22; c.translate(x + w.dir * 8, w.y); c.scale(q, 1.16); c.translate(-x - w.dir * 8, -w.y); } if (w.nap && !w.next && this.run.idle > 0.5 && this.run.walkers.some((m) => m.den === w.den && m.how === 'floats')) { c.translate(x, y - 16); c.rotate(w.dir * 0.75); c.translate(-x, -(y - 16)); } if (w.teeters) { c.translate(x, w.y); c.rotate(Math.sin(t * 15) * 0.14 + w.dir * 0.12); c.translate(-x, -w.y); } c.lineCap = 'round';
    c.strokeStyle = '#5c5c66'; c.lineWidth = 4; for (const k of [1, -1]) { c.beginPath(); c.moveTo(x + k * 4, y - 8); c.lineTo(x + k * 4 + s * k * 5, w.y - (s * k > 0 ? 3 : 0)); c.stroke(); }
    dot(c, x, y - 12, 9.5, TINT[i % TINT.length], 9); c.strokeStyle = TINT[i % TINT.length]; c.lineWidth = 5; c.beginPath(); c.moveTo(x + w.dir * 4, y - 15); c.lineTo(x + w.dir * 16, y - 16 + s); c.stroke();
    this.head(c, x + w.dir * 2, y - 25, i, w.dir);
    if (w.how === 'floats' || w.how === 'joins') { c.fillStyle = '#6fae54'; c.beginPath(); c.ellipse(x, w.y + 3, 24, 7, 0, 0, 7); c.fill(); c.strokeStyle = '#4c8239'; c.lineWidth = 2; c.beginPath(); c.moveTo(x - 21, w.y + 3); c.lineTo(x + 24, w.y + 2); c.stroke(); }
    if (w.how === 'floats' || w.how === 'joins') for (let k = 0; k < 6; k++) { const a = t * 3 + k * 1.05; dot(c, x + Math.cos(a) * 21, y - 16 + Math.sin(a * 1.3) * 18, 2.6, '#f6d860'); }
    c.restore();
  }
}
export const SLEEPWALK_PIECE: PieceKind = { id: 'sleepwalk', start: (stage, host) => (stage.sleepwalk ? new SleepwalkPiece(stage.sleepwalk, host.easy) : null) };
