/**
 * A HAND FOR THE NIGHT TREE (8-8; ENG-W6LIGHTS; src/game/nightTree.ts): it sees what the screen shows, and plays by the phone's own pad. `react` steps pass between what it sees and what it does.
 * It looks ahead as anybody does by eye: the rules run on without him for a few seconds (`ahead`), and it goes where somebody will come by over it soonest. It picks one: on its back, it goes up by the gap and rolls it to an end that is open; up and about, it goes under it and hops. `blind` hops wherever it stands and never looks.
 */
import type { NightTreePiece } from '../../src/game/pieces/nightTreePiece.ts';
import { BEASTS, boughY, NightTree, TREE, topOf, type Beast } from '../../src/game/nightTree.ts';
export interface Pad { left?: boolean; right?: boolean; press?: boolean; jump?: boolean }
interface Me { x: number; y: number; vx: number; vy: number; grounded: boolean }

const FAR = { x: -9999, y: 9999, vx: 0, vy: 0, grounded: false, steer: 0 } as const;
export class TreeHand {
  private air = 0; private second = false; private wait = 0; private past: Array<{ beasts: Beast[] }> = [];
  private off0 = 99;
  private going: { gap: number; side: number } | null = null;
  constructor(private readonly P: NightTreePiece, private readonly react = 6, private readonly blind = false, private seed = 1, /** it reads where she will be from how she goes, and is up to 0.13 s off with it; else it only goes by where it sees her, walking straight on */ private readonly reads = true) {}
  private rnd() { this.seed = (this.seed * 48271) % 2147483647; return this.seed / 2147483647; }
  /** how well it aims this time (px) */
  private aim = 0; private off = 0;
  private storey(p: Me): number { const r = this.P.tree.r; for (let k = topOf(r); k > 0; k--) if (p.y <= boughY(r, k) + 3) return k; return 0; }
  /** the gap of storey `up`, its middle and half its width */
  private gap(up: number): { x: number; half: number; x0: number; x1: number } { const r = this.P.tree.r, row = [{ x0: 0, x1: 0 }, ...r.boughs.filter((b) => b.up === up).sort((a, b) => a.x0 - b.x0), { x0: r.w, x1: r.w }]; let best = { x: 0, half: 0, x0: 0, x1: 0 }; row.slice(1).forEach((b, i) => { const a = row[i].x1; if ((b.x0 - a) / 2 > best.half) best = { x: r.x + (a + b.x0) / 2, half: (b.x0 - a) / 2, x0: r.x + a, x1: r.x + b.x0 }; }); return best; }
  /** with late thumbs he runs as people do: one look, one run of about the right length, a stop, and a look again. (Correcting all the while, always a moment too late, it swung across a gap for ten seconds) */
  private step = 0;
  private pressed = -99;
  private run = { x: 0, d: 0, until: 0, free: 0 };
  private go(p: Me, x: number, near: number): Pad {
    const r = this.run, d: Pad = r.d > 0 ? { right: true } : { left: true };
    if (this.step < r.free && Math.abs(x - r.x) < 60) return this.step < r.until ? d : {};
    const far = x - p.x; if (Math.abs(far) < Math.max(near, 20)) return {};
    const n = Math.max(2, Math.min(60, Math.round(Math.abs(far) / 9.5)));
    this.run = { x, d: Math.sign(far), until: this.step + n, free: this.step + n + this.thumb + 6 };
    return far > 0 ? { right: true } : { left: true };
  }
  private to(p: Me, x: number, near = 8): Pad { return this.thumb ? this.go(p, x, near) : Math.abs(p.x - x) < near ? {} : p.x < x ? { right: true } : { left: true }; }
  private across = 0;
  /** up through the gap of the storey over him, and over to its `side` */
  private climb(p: Me, up: number, side: number): Pad {
    const g = this.gap(up);
    if (p.grounded) { this.across = 0; this.air = 0; this.second = false; const r = this.P.tree.r, edge = Math.max(Math.min(20, g.half - 26), g.half - 45), at = g.x + side * edge + this.miss.x, own = up > 1 ? r.boughs.find((b) => b.up === up - 1 && p.x > r.x + b.x0 - 8 && p.x < r.x + b.x1 + 8) : undefined;
      // (a wide gap, and that side of it is over the other bough of this storey: he runs, and hops across to it)
      if (own && (at < r.x + own.x0 - 4 || at > r.x + own.x1 + 4)) { const d = at > p.x ? 1 : -1, end = r.x + (d > 0 ? own.x1 : own.x0), on: Pad = d > 0 ? { right: true } : { left: true }; if ((end - p.x) * d < 34 + Math.abs(p.vx) * this.thumb / 60) { this.across = d; return { press: true, jump: true, ...on }; } return on; }
      const near = this.thumb ? 20 : 12; if (Math.abs(p.x - at) > near || (this.thumb && Math.abs(p.vx) > 30)) return this.to(p, at, 6); this.miss = { x: (this.rnd() - 0.5) * 2 * this.sloppy.x, vy: (this.rnd() - 0.5) * 2 * this.sloppy.vy }; return { press: true, jump: true }; }
    this.air++;
    if (this.across) { const on: Pad = this.across > 0 ? { right: true } : { left: true }; return { jump: this.air < 9, ...on }; }
    const y = boughY(this.P.tree.r, up), lean = p.y < y + 30 ? (side > 0 ? { right: true } : { left: true }) : this.thumb ? {} : this.to(p, g.x + side * (g.half - 24), 5);
    if (!this.second && p.vy > -260 + this.miss.vy) { this.second = true; return { press: true, jump: true, ...lean }; }
    return { jump: true, ...lean };
  }
  /** the one it is after, and for how long (it does not change its mind at every step) */
  private after = -1; private long = 0;
  /** he minds the sleepers: goes under nobody there where the bough is snored over, as long as there is another place (HEED=0: he never does) */
  private minds = (globalThis as { process?: { env: Record<string, string | undefined> } }).process?.env?.HEED !== '0';
  /** would a bump there wake somebody */
  private loud(up: number, x: number): boolean { return this.minds && this.P.tree.hears(up, x).length > 0; }
  private round = false; private slyFor = 0; private slys = (globalThis as { process?: { env: Record<string, string | undefined> } }).process?.env?.SLY !== '0';
  private zs = (globalThis as { process?: { env: Record<string, string | undefined> } }).process?.env?.ZS !== '0';
  private waits = (globalThis as { process?: { env: Record<string, string | undefined> } }).process?.env?.FRIEND === '1';
  /** how often he found no quiet place, and bumped a loud one */
  forced = 0;
  /** steps a real touch takes longer than the pad: he has got used to it (treeTouch.mjs) */
  lag = 0;
  /** its thumbs come so many steps after what it wants, its own running and leaping too. (`react` is only how late it sees THEM: a hand half a second late by that alone ran and climbed as well as any) */
  thumb = 0;
  /** and he is not exact: he leaps from so far beside where he means to (px), and presses the second time so much too soon or too late (px/s of his rise). Drawn anew for each leap */
  sloppy = { x: 0, vy: 0 };
  private miss = { x: 0, vy: 0 };
  private due: Pad[] = [];
  /** among the three doors: he goes, stands while an ear is up, and lets go when she looks at him (`react` steps late, as he sees all else; DOORS=run: he only lets go) */
  private seenDoors: Array<{ ear: number; eye: boolean; stare: boolean; lies: boolean }> = []; private going1 = true;
  private doors(): Pad {
    const t = this.P.doors!.run, q = t.sleepers.filter((s) => s.door === t.at), runs = (globalThis as { process?: { env: Record<string, string | undefined> } }).process?.env?.DOORS === 'run';
    this.seenDoors.push({ ear: Math.max(...q.map((s) => s.ear)), eye: q.some((s) => s.eye >= 0), stare: !!t.stare, lies: q.some((s) => s.lies >= 0) }); while (this.seenDoors.length > this.react + 1) this.seenDoors.shift(); const s = this.seenDoors[0];
    this.going1 = s.stare || s.lies ? false : runs ? true : s.eye || s.ear > 0.5 ? false : s.ear < 0.12 ? true : this.going1;
    return !this.going1 ? {} : t.at % 2 ? { left: true } : { right: true };
  }
  pad(p: Me): Pad {
    if (this.P.doors) { this.step++; this.due.push(this.doors()); this.going = null; this.meet = null; this.after = -1; return this.due.length > this.thumb ? this.due.shift()! : {}; }
    if (!this.thumb) { this.step++; return this.want(p); }
    // (he knows his thumbs are late, and goes by where he will be: running on, or in the air by his rise)
    this.step++;
    const me = this.soonMe(p), now = this.want(me);
    // (one press for one leap: it has pressed, and its thumb is on the way)
    if (now.press && me.grounded) { if (this.step - this.pressed <= this.thumb + 3) delete now.press; else this.pressed = this.step; }
    this.due.push(now);
    return this.due.length > this.thumb ? this.due.shift()! : {};
  }
  /** where he will be when his thumbs do it: he runs on, or flies on and comes down on what is under him */
  private soonMe(p: Me): Me {
    const r = this.P.tree.r, q = { ...p };
    if (p.grounded && Math.abs(p.vx) < 5) return q;
    for (let k = 0; k < this.thumb; k++) {
      q.x = Math.max(r.x + TREE.half, Math.min(r.x + r.w - TREE.half, q.x + q.vx / 30));
      const at = (y0: number, y1: number) => { const f = r.boughs.filter((b) => q.x > r.x + b.x0 - 8 && q.x < r.x + b.x1 + 8).map((b) => boughY(r, b.up)).concat(r.floor).filter((y) => y >= y0 - 1 && y <= y1 + 1); return f.length ? Math.min(...f) : null; };
      if (q.grounded) { if (at(q.y, q.y) === null) { q.grounded = false; q.vy = 0; } continue; }
      const y0 = q.y; q.vy += 1600 / 30; q.y += q.vy / 30; const f = q.vy > 0 ? at(y0, q.y) : null; if (f !== null) { q.y = f; q.vy = 0; q.grounded = true; }
    }
    return q;
  }
  /** as they see him: the last one comes to him, and he knows it */
  private here: { x: number; y: number; vx: number; vy: number; grounded: boolean; steer: 0 } = { ...FAR };
  private want(p: Me): Pad {
    this.here = this.P.tree.beasts.filter((b) => b.mode !== 'bed').length === 1 && p.grounded ? { x: p.x, y: p.y, vx: 0, vy: 0, grounded: true, steer: 0 } : { ...FAR };
    const T = this.P.tree, r = T.r;
    this.past.push({ beasts: T.beasts.map((b) => ({ ...b })) }); while (this.past.length > this.react + 1) this.past.shift();
    if (this.blind) { this.wait = (this.wait + 1) % 24; return this.wait === 0 ? { press: true, jump: true } : this.wait < 6 ? { jump: true } : {}; }
    const seen = this.past[0].beasts, me = this.storey(p);
    // (he has pressed and is not off the ground yet, his thumbs or the glass being late: he has not forgotten what for)
    if (this.going) { const g = this.going; if (!p.grounded) { this.off0 = 99; return this.climb(p, g.gap, g.side); } if (++this.off0 <= this.thumb + this.lag + 2) return { jump: true }; this.going = null; }
    if (!p.grounded) { this.air++; return { jump: this.air < 4, ...this.lean }; }
    this.air = 0; this.lean = {};
    const open = T.hollows.filter((h) => h.full === null);
    // (one of them only pretends: her eye; he goes for his own bed; she is out: up to her, to the side of her where the edge is, and at her. SLY=0: he goes for his bed and no more)
    if (T.sly && T.sly.phase !== 'in') {
      const s = T.sly, h = open.filter((q) => q !== T.hollows[T.beasts[T.r.sly!].hollow])[0]; this.meet = null; this.slyFor = s.phase === 'out' ? this.slyFor + 1 : 0;
      if (this.slyFor <= this.react || !this.slys) return !h ? {} : h.up === me ? (Math.abs(p.x - h.x) < TREE.his - 8 ? {} : this.to(p, h.x, 20)) : this.travel(p, me, h.up, h.x);
      const on: Pad = s.end > 0 ? { right: true } : { left: true }, off: Pad = s.end > 0 ? { left: true } : { right: true }, side = (s.x - p.x) * s.end, up = T.beasts[T.r.sly!].up;
      // (Dot has said it, "Look at her, and walk!": from where he stands, whichever bough that is. Past under her he turns round, goes back a little, and at her again)
      if (up !== me && s.asked > 0) { this.round = side < -16 ? true : side > 70 ? false : this.round; return this.round ? off : on; }
      if (up !== me) return this.travel(p, me, up, s.x - s.end * 60);
      return side > 0 ? on : off;
    }
    if (T.calm >= 0 && (this.thumb || this.lag)) return {}; // (all in bed, nothing to do: he lets go)
    if (T.calm >= 0) { const h = open[0]; if (!h) return {}; if (h.up === me) return Math.abs(p.x - h.x) < TREE.his - 8 ? {} : this.to(p, h.x); return this.travel(p, me, h.up, h.x); }
    // (z's over one of them, and nobody lies: he goes under her and knocks, as READ-2 did, 12-24; anywhere near is near enough. ZS=0: he knows nothing of it)
    const z = this.zs && !seen.some((b, i) => b.mode === 'over' && T.beasts[i].mode === 'over') ? seen.find((b, i) => b.nods && b.mode === 'stroll' && b.sits > 0 && b.up > 0 && T.beasts[i].mode === 'stroll') : undefined;
    if (z) { const k = r.boughs.find((q) => q.up === z.up && z.x > r.x + q.x0 - 1 && z.x < r.x + q.x1 + 1), x = [0, -40, 40, -80, 80].map((d) => z.x + d).find((q) => !!k && q > r.x + k.x0 + 6 && q < r.x + k.x1 - 6 && !this.loud(z.up, q)) ?? z.x; this.meet = null; if (z.up - 1 !== me) return this.dodge(p, seen, this.travel(p, me, z.up - 1, x)); if (Math.abs(p.x - x) < 30 && Math.abs(p.x - z.x) < TREE.near - 15) return { press: true, jump: true }; return this.dodge(p, seen, this.to(p, x, 10)); }
    const wild = T.nest && this.fled(T) ? T.beasts.find((b) => b.mode === 'stroll') : undefined;
    if (wild && T.r.nest) return this.rock(p, me, T.r.nest.up);
    this.long++;
    const now = this.after >= 0 ? T.beasts[this.after] : undefined, lies = seen.some((b, i) => b.mode === 'over' && b.t > 2 && T.beasts[i].mode === 'over');
    if (lies || now?.mode === 'over') { if (now?.mode !== 'over') { this.after = this.pick(p, seen, me); this.long = 0; } }
    else if (this.chases) return this.chase(p, seen, me);
    else {
      // (nobody lies: where will somebody walk over a place it can be at in time)
      if (this.meet === null || this.long >= 10) { this.meet = this.ahead(p, me) ?? this.ahead(p, me, true); this.after = this.meet?.i ?? -1; this.long = 0; this.aim = (this.rnd() - 0.5) * 16; this.off = Math.round((this.rnd() - 0.5) * 8); }
      const m = this.meet;
      if (!m) return this.dodge(p, seen, this.idle(p, me));
      m.t -= 1 / 30;
      // (where it will be as his head comes up there, from what he saw: it goes on as it went. A harpy, where she is coming down)
      const lag = (this.react + this.lag) / 30 + 0.12, then = this.reads ? this.soon(seen, this.react + 4 + this.lag + this.off) : seen.map((b) => ({ ...b, x: b.x + b.d * (b.hits ? BEASTS[b.kind].cross : BEASTS[b.kind].v) * lag, hop: b.hop < 0 ? b.hop : 0 })), over = then.findIndex((b) => b.mode === 'stroll' && b.up === me + 1 && (b.hop < 0 || b.hop > 0.3) && Math.abs((b.hop < 0 ? b.x : b.from + b.d * b.far) + this.aim - p.x) < 26 && r.boughs.some((q) => q.up === b.up && p.x > r.x + q.x0 + 4 && p.x < r.x + q.x1 - 4));
      if (over >= 0 && (m.loud || !this.loud(me + 1, p.x))) { if (this.loud(me + 1, p.x)) this.forced++; this.after = over; this.meet = null; return { press: true, jump: true }; }
      return this.dodge(p, seen, m.up - 1 === me ? this.to(p, m.x, 10) : this.travel(p, me, m.up - 1, m.x));
    }
    const b = this.after >= 0 ? seen[this.after] : undefined;
    if (!b || b.up < 0) return this.dodge(p, seen, b ? {} : this.idle(p, me));
    if (b.mode === 'over') {
      if (b.up !== me) return this.dodge(p, seen, this.travel(p, me, b.up, b.x));
      // (FRIEND=1: he has seen that her friend comes and lies down by her, and waits for it before he rolls her)
      const o = T.beasts[b.twin]; if (this.waits && o?.wings && o.mode === 'stroll' && b.t > 1.2) { const c = b.x - p.x; return Math.abs(c) < 62 ? (c > 0 ? { left: true } : { right: true }) : {}; }
      const side = this.plan(b.up, b.x).d, d = b.x - p.x;
      const on: Pad = side > 0 ? { right: true } : { left: true }, back: Pad = side > 0 ? { left: true } : { right: true };
      if (d * side > 0) return on;
      // (on the wrong side of it: over it first)
      if (Math.abs(d) < 80) { this.lean = back; return { press: true, jump: true, ...back }; }
      return back;
    }
    return {};
  }
  private lean: Pad = {};
  /** CHASE=1: he does not look ahead. He runs after the nearest one, under where he SEES her, and hops when she is over him; to and fro, as she turns. (W8-PITCH-1 went to and fro like that for most of a
   *  minute, where the hand that looks ahead never waited) */
  private chases = (globalThis as { process?: { env: Record<string, string | undefined> } }).process?.env?.CHASE === '1';
  private hopped = -99;
  private chase(p: Me, seen: Beast[], me: number): Pad {
    // (a flick holds the leap long enough for a whole one)
    if (this.step - this.hopped <= 4) return { jump: true };
    const up = seen.map((b, i) => ({ b, i })).filter(({ b }) => b.mode === 'stroll' && b.up > 0);
    if (!up.length) return this.dodge(p, seen, this.idle(p, me));
    const cost = (b: Beast) => Math.abs(b.up - 1 - me) * 400 + Math.abs(b.x - p.x); up.sort((q, z) => cost(q.b) - cost(z.b));
    const now = up.find((q) => q.i === this.after) && this.long < 90 ? up.find((q) => q.i === this.after)! : (this.long = 0, up[0]), b = now.b; this.after = now.i;
    if (b.up - 1 !== me) return this.dodge(p, seen, this.travel(p, me, b.up - 1, b.x));
    if (Math.abs(b.x - p.x) < 34 && this.step - this.hopped > 14 + this.thumb && !this.loud(b.up, p.x)) { this.hopped = this.step; return { press: true, jump: true }; }
    return this.dodge(p, seen, this.to(p, b.x, 12));
  }
  /** the last one has fluttered off so often that he looks for another way (GUESS: how often; 99: he never does, and waits till she is tired) */
  private fled(T: NightTree): boolean { const n = Number((globalThis as { process?: { env: Record<string, string | undefined> } }).process?.env?.GUESS ?? 3), left = T.beasts.filter((b) => b.mode !== 'bed'); return left.length === 1 && left[0].wings && left[0].mode === 'stroll' && this.P.log.filter((e) => e.what === 'flutter').length >= n; }
  /** to and fro across the gap by the nest */
  private rock(p: Me, me: number, up: number): Pad {
    const g = this.gap(up); if (me !== up) return this.travel(p, me, up, g.x0 - 40);
    const d = p.x < g.x ? 1 : -1, edge = d > 0 ? g.x0 : g.x1, far = (edge - p.x) * d, on: Pad = d > 0 ? { right: true } : { left: true };
    if (far > 60 || Math.abs(p.vx) < 60) return far < 16 ? (d > 0 ? { left: true } : { right: true }) : on;
    if (far < 34) { this.lean = on; return { press: true, jump: true, ...on }; }
    return on;
  }
  /** the next one to walk over a place it can be at in time: who, on which storey, where, in how long (s) */
  private meet: { i: number; up: number; x: number; t: number; loud?: boolean } | null = null;
  /** what he saw, gone on for so many steps by itself */
  private soon(seen: Beast[], steps: number): Beast[] { const g = this.copy(seen); for (let k = 0; k < steps; k++) g.step(1 / 30, this.here); return g.beasts; }
  private copy(beasts: Beast[]): NightTree { const T = this.P.tree, { sly: _none, ...row } = T.r, g = new NightTree(row, T.set === 'easy'); /* (she who only pretends is not to be read ahead) */ g.beasts = beasts.map((b) => ({ ...b })); T.hollows.forEach((h, i) => Object.assign(g.hollows[i], h)); g.night = T.night; g.time = T.time; g.log = { ...T.log }; return g; }
  private ahead(p: Me, me: number, loud = false): { i: number; up: number; x: number; t: number; loud?: boolean } | null {
    const T = this.P.tree, g = this.copy(T.beasts), r = T.r;
    for (let k = 1; k < 7 * 30; k++) {
      g.step(1 / 30, this.here);
      for (const [i, b] of g.beasts.entries()) {
        if (b.mode !== 'stroll' || b.up < 1 || b.hop >= 0 || b.yawn >= 0 || (!loud && (this.loud(b.up, b.x - 10) || this.loud(b.up, b.x + 10)))) continue;
        const s = b.up - 1 - me, way = s ? Math.abs(this.gap(s > 0 ? me + 1 : me).x - p.x) + Math.abs(b.x - this.gap(s > 0 ? b.up - 1 : b.up).x) : Math.abs(b.x - p.x);
        if (k / 30 > Math.abs(s) * (s > 0 ? 1.1 : 0.7) + way / 285 + this.react / 30 + 0.1 && r.boughs.some((q) => q.up === b.up && b.x > r.x + q.x0 + 14 && b.x < r.x + q.x1 - 14)) return { i, up: b.up, x: b.x, t: k / 30, loud };
      }
    }
    return null;
  }
  /** which way to roll one that lies on storey `up` at x, by what is open: to an end; down by the gap and on from there; or, all full from here down, at an end, and up the bark she goes; and how far
   *  that is (px, a turn as 200, a storey up and another bump as 500) */
  private plan(up: number, x: number, deep = 0): { d: -1 | 1; far: number } {
    const T = this.P.tree, g = up > 0 ? this.gap(up) : null, closed = up < topOf(T.r) && T.hollows.every((h) => h.up > up || h.full !== null), go = (d: -1 | 1): number => {
      if (deep > 6) return 9999;
      if (g && (g.x - x) * d > 0) { const at = d > 0 ? g.x0 + 30 : g.x1 - 30, on = this.plan(up - 1, at, deep + 1); return Math.abs(at - x) + 60 + on.far + (on.d === d ? 0 : 200); }
      const h = T.hollowAt(up, d), end = d < 0 ? T.r.x : T.r.x + T.r.w, far = Math.abs(end - x); if (h && h.full === null) return far;
      return closed ? far + 500 + (T.hollowAt(up + 1, d)?.full === null ? 0 : this.plan(up + 1, end - d * 60, deep + 1).far) : 9999;
    }, l = go(-1), R = go(1);
    return l < R ? { d: -1, far: l } : { d: 1, far: R };
  }
  /** whom to go for: one on its back it can reach in time, else one up and about, the nearest storey first */
  private pick(p: Me, seen: Beast[], me: number): number {
    let best = -1, cost = Infinity;
    seen.forEach((b, i) => { if (b.up < 0 || (b.mode !== 'over' && b.mode !== 'stroll') || (b.mode === 'stroll' && b.up === 0)) return; const s = Math.abs((b.mode === 'over' ? b.up : b.up - 1) - me), comes = b.mode === 'stroll' && b.up === me + 2, c = (comes ? 2 : s * 3) + Math.abs(b.x - p.x) / 285 - (b.mode === 'over' && b.t > s * 1.4 + 0.6 ? 20 : 0); if (c < cost) { cost = c; best = i; } });
    return best;
  }
  /** nobody to go for: under the log if they are all at the foot, else to the lowest gap */
  private idle(p: Me, me: number): Pad {
    const T = this.P.tree, r = T.r, low = T.beasts.some((b) => b.mode === 'stroll' && b.up === 0);
    if (low && r.log && T.log.left > 0) { if (me) return this.travel(p, me, 0, 0); const x = r.x + r.log.x; return Math.abs(p.x - x) < 14 ? { press: true, jump: true } : this.to(p, x, 10); }
    return me > 1 ? {} : this.travel(p, me, 1, r.x + r.w * 0.5);
  }
  /** one who is up comes at him on his own storey: at a run, over it; standing, a run at it first */
  private dodge(p: Me, seen: Beast[], go: Pad): Pad {
    const near = seen.filter((b) => b.mode === 'stroll' && Math.abs(b.y - p.y) < 12).sort((a, b) => Math.abs(a.x - p.x) - Math.abs(b.x - p.x))[0];
    if (!near || this.P.tree.him.safe > 0.5) return go;
    const d = near.x - p.x, side = Math.sign(d), v = BEASTS[near.kind].v || 90, comes = near.d === -side, gap = Math.abs(d) - (comes ? v * this.react / 30 : 0), into = (side > 0 && !!go.right) || (side < 0 && !!go.left);
    if (gap > 120 || (!comes && !into)) return go;
    const at: Pad = side > 0 ? { right: true } : { left: true };
    if (gap < 78 && gap > 30) { this.lean = at; return { press: true, jump: true, ...at }; }
    return into || comes ? at : go;
  }
  private travel(p: Me, me: number, to: number, x: number): Pad {
    if (to > me) { const g = this.gap(me + 1), on = to > me + 1 ? this.gap(me + 2).x : x, side = on < g.x ? -1 : 1, q = this.climb(p, me + 1, side); if (q.press) { this.going = { gap: me + 1, side }; this.off0 = 0; } return q; }
    if (to === me) return this.to(p, x);
    return this.to(p, this.gap(me).x, 4);
  }
}
