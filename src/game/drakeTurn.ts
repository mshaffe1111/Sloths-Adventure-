/**
 * drakeTurn — YOUR TURN: MINE, HIS, OURS (9-10, round three; ENG-W5F, W8-PITCH-1's reference/design/v2/w9-10.md): the floor is firm again. He has rolled the coal over and looks at Pokey, and nobody serves: Pokey begins. All day he copied in
 * secret; now he does it to his face, and he is far too big to copy a sloth behind a wall: whatever he copies costs him a stone.
 *   MINE  Pokey hops, or ducks, or taps; 0.6 s later so does he, and the top stone is off. He copies all the rest as well, a run, a turn, for fun.
 *         The first he copies right. In HIS he gets it WRONG: he showed it himself, Pokey does it after him, and he does the other one, and is proud of it. The stone goes all the same.
 * HELP COUNTS FROM WHAT GOT HIM ON, not from the last touch: whoever does one thing only, tap, hop, run, or holds on, has the next stone within 15 s.
 *   HIS   he shows the one Pokey did not do, and Pokey does it after him. The other one: he copies that, laughs, and shows his own again.
 *   OURS  the coal hops on the spot between them, three times, each higher; at the top of the third they both hit it. Missed twice: he waits for Pokey, and hits when Pokey hits.
 * NOTHING CAN BE LOST HERE. Who only stands: he pushes the coal nearer, he hops first, a very small one, Dot whispers, and at last a stone falls off by itself.
 * Pure rules (no canvas, no engine, no stage). The wall is round one's.
 */
import type { GuardHim, GuardRound, GuardTell } from './guardian.ts';
import { EndScene } from './drakeEnd.ts';
import type { WallRound } from './drakeWall.ts';

export type Deed = 'hop' | 'duck' | 'tap' | 'turn' | 'run';
export const TURN = {
  /** he does it so long after Pokey (s) */ copies: 0.6,
  /** how long each takes him (s): of that he is up, or down, in the middle */ lasts: { hop: 0.8, duck: 0.9, tap: 0.45, turn: 0.7, run: 0.9 } as Readonly<Record<Deed, number>>,
  /** he is proud of it for so long (s) */ pleased: 1.3,
  /** he thinks, and then he shows (s); shows it again after so long (s) */ thinks: 1.3, again: 3.6,
  /** the coal's three hops: how high (px), how long each (s); the pause before, and before another try (s); so early or late is at once (s) */
  hops: [70, 125, 190], each: [0.62, 0.78, 0.95], before: 1, retry: 1.6, near: { normal: 0.3, easy: 0.4 },
  /** THEY HIT IT BETWEEN THEM: as Pokey strikes it shoots to his fist, so far before him (px; from where it hops at the most so far to him, and past it), so high (px), as long as his arm takes (s); and there the Drake's forehead comes from the other side (before 12-30 it burst a hundred px over his fist) */
  meets: { x: 70, to: 120, past: 50, up: 31, s: 0.1 },
  /** they have missed it so often: now he waits for Pokey */ waits: 2,
  /** nobody has done anything yet: Dot (s) */ hint: 2.4,
  /** nothing done for so long: he pushes the coal nearer; hops first, a small one; Dot; a stone falls off by itself (s) */ nudge: 5, first: 8, dot: 15, falls: 25,
  /** help comes sooner to who tries (s): a stone falls by itself; so many wrong ones, then he copies no more and shows his own; after so many Dot says where to look */ tries: 10, wrong: 2, look: 4, /** he has shown his, and nobody does anything for so long (s): Dot */ waits4: 4,
  /** a run is one after so long (s) */ runs: 0.35,
  /** the coal lies so far before the lava's edge (px) */ lies: 46,
} as const;
export type TurnPart = 'mine' | 'his' | 'ours' | 'done';

export class TurnRound implements GuardRound {
  readonly hurries = 0.4;
  part: TurnPart = 'mine'; t = 0; idle = 0; /** what Pokey did for "mine" */ did: Deed | null = null; /** he does this now: so long (s), so big (a very small one: less) */ now: { deed: Deed; t: number; size: number; shows: boolean; wrong?: boolean; /** the coal was so high as he began (px): his head goes up to it */ up: number } | null = null; laughs = 0; /** he got it wrong, and is proud (s) */ pleased = 0; /** since the last stone: so long (s); he did something; not what was asked, so often */ since = 0; private tried = false; private off = 0; /** he shakes his head (s) */ no = 0; private from = 0;
  /** the coal: where it is, how high over the ground */ x: number; up = 0; hopping = -1; ht = 0; misses = 0; /** it goes through the wall (s; <0: no) */ through = -1; nudged = false; firm = 0; count = 0;
  private line: Array<{ deed: Deed; at: number }> = []; private hold: number = TURN.before; private swings = -1; private was = { air: false, duck: false, face: 0, run: 0, x: 0 }; private small = false; private leant = false; /** it is on its way to his fist (s; 0: no), from there */ private meet = 0; private m0 = { x: 0, up: 0, to: 0 };
  constructor(readonly one: WallRound, readonly need: number, readonly easy: boolean, /** so many stones stand as it begins */ readonly stands: number) { this.x = one.row.edge - TURN.lies; this.scene = new EndScene(one); }
  readonly scene: EndScene;
  get out() { return this.one.out; }
  /** the one he shows in "his" */ get shows(): Deed { return this.did === 'duck' ? 'hop' : 'duck'; }
  /** the top of the third hop is so far off (s): under 0 it is past; the hand's */ get beat(): number { if (this.part !== 'ours' || this.hopping < 0) return 9; let s = -this.ht; for (let k = this.hopping; k < 3; k++) s += k < 2 ? TURN.each[k] : TURN.each[2] / 2; return s; }
  /** they have missed it twice: he looks at Pokey, and waits */ get waits(): boolean { return this.part === 'ours' && this.misses >= TURN.waits; }
  again() { this.one.sets(this.stands); Object.assign(this, { part: 'mine', t: 0, idle: 0, did: null, now: null, up: 0, hopping: -1, ht: 0, misses: 0, pleased: 0, since: 0, tried: false, off: 0, no: 0, through: -1, nudged: false, firm: 1, count: 0, line: [], hold: TURN.before, small: false, leant: false, meet: 0, x: this.one.row.edge - TURN.lies }); }
  given() { while (this.count < this.need) this.stone(); this.part = 'done'; }
  private stone(tell?: GuardTell) { this.count++; this.since = 0; this.tried = false; this.off = 0; this.one.tops(); this.out.push('out'); tell?.got(1); }
  private does(deed: Deed, size = 1, shows = false, wrong = false) { this.now = { deed, t: 0, size, shows, wrong, up: this.up }; this.out.push(deed === 'hop' ? 'leaps' : deed === 'duck' ? 'ducks' : 'copies'); }
  private next(p: TurnPart, tell: GuardTell) { this.part = p; this.t = 0; this.idle = 0; this.small = false; this.leant = false; this.nudged = false; this.line = []; if (p !== 'done') tell.cue(p); if (p === 'ours') { this.hold = TURN.before + 1.2; this.hopping = -1; } }
  /** what he does this step, of all that he copies */
  private deeds(h: GuardHim, dt: number): Deed[] {
    const W = this.was, o: Deed[] = [], n = h.swings ?? 0; if (this.swings < 0) { this.swings = n; W.face = h.facing; W.air = !h.grounded; W.duck = !!h.ducks; }
    if (!h.grounded && !W.air && h.vy < -60) o.push('hop'); if (h.ducks && !W.duck) o.push('duck'); if (n !== this.swings) o.push('tap'); if (h.facing !== W.face && h.grounded) o.push('turn');
    const ran = h.grounded && Math.abs(h.vx) > 90 ? W.run + dt : 0; if (ran > TURN.runs && W.run <= TURN.runs) o.push('run'); W.run = ran; W.air = !h.grounded; W.duck = !!h.ducks; W.face = h.facing; this.swings = n; return o;
  }
  step(dt: number, h: GuardHim, tell: GuardTell) {
    this.out.length = 0; this.one.settles(dt); this.lives(dt); this.t += dt; const did = this.deeds(h, dt); this.idle = did.length || h.pushes ? 0 : this.idle + dt; this.since += dt; if (did.length || h.pushes) this.tried = true; if (did.length) this.small = this.leant = false;
    if (this.part === 'done') return;
    for (const d of did) {
      if (this.part === 'ours') { if (d === 'tap' || (this.waits && this.hopping < 0)) this.strikes(h); else this.line.push({ deed: d, at: this.t + TURN.copies }); continue; }
      if (this.part === 'his' && d !== this.shows && !this.now?.shows) { this.off++; if (this.off === TURN.look) tell.cue('look'); if (this.off > TURN.wrong) { if (!this.now && this.no <= 0) { this.no = 0.7; this.out.push('no'); this.hold = this.t + 0.7; } continue; } }
      if (this.line.length < 3) this.line.push({ deed: d, at: this.t + TURN.copies });
    }
    // (he does it: 0.6 s later, and never two at once)
    if (this.now) { const q = this.now, L = TURN.lasts[q.deed], half = L * 0.62, was = q.t; q.t += dt; if (was < half && q.t >= half) this.lands(q, tell); if (q.t >= L) this.now = null; }
    else if (this.line.length && this.t >= this.line[0].at) { const d = this.line.shift()!.deed, wrong = this.part === 'his' && d === this.shows; if (wrong) this.line = []; this.does(wrong ? (d === 'hop' ? 'duck' : 'hop') : d, 1, false, wrong); }
    if (this.part === 'his' && !this.now && !this.line.length && this.t >= this.hold) { this.hold = this.t + TURN.again; this.does(this.shows, 1, true); }
    if (this.part === 'ours') this.together(dt, tell);
    // who only stands
    if (this.idle > TURN.nudge && !this.nudged && this.part !== 'ours') { this.nudged = true; this.out.push('nudge'); }
    if (this.part === 'mine' && !this.tried && this.t > TURN.hint) tell.cue('hop'); /* (who has done something knows it: said to him after it, it stood in the way of the Drake's own word) */
    if (this.idle > TURN.first && !this.small && this.part === 'mine' && !this.now) { this.small = true; this.does('hop', 0.3); }
    if (this.part === 'his' && this.idle > TURN.waits4 && this.t > TURN.waits4) tell.cue('look'); if (this.idle > TURN.dot) tell.help();
    if ((this.idle > TURN.falls || (this.tried && this.since > TURN.tries && (this.part !== 'ours' || this.waits)) || this.since > TURN.falls) && !this.now && this.through < 0 && !this.leant) { this.leant = true; this.idle = 0; this.stone(tell); this.laughs = 0.8; if (this.part === 'mine') this.did ??= 'hop'; this.after(tell); }
  }
  private after(tell: GuardTell) { if (this.count >= this.need) this.next('done', tell); else { this.next(this.part === 'mine' ? 'his' : 'ours', tell); if (this.part === 'his') this.hold = TURN.thinks; } }
  /** his deed at its middle: he comes down, or his chin is on the wall */
  private lands(q: { deed: Deed; size: number; shows: boolean; wrong?: boolean }, tell: GuardTell) {
    if (q.deed === 'hop') this.out.push(q.size > 0.5 ? 'boom' : 'pat'); else if (q.deed === 'duck') this.out.push('clonk'); if (q.wrong) { this.pleased = TURN.pleased; this.out.push('pleased'); this.stone(tell); this.after(tell); this.hold += TURN.pleased; return; } if (q.shows || q.size < 0.5 || (q.deed !== 'hop' && q.deed !== 'duck' && q.deed !== 'tap')) return; if (q.deed === 'tap' && this.part === 'mine') this.out.push('clonk');
    if (this.part === 'mine') { this.did = q.deed; this.stone(tell); this.laughs = 1; this.after(tell); }
    else if (this.part === 'his') { this.laughs = 0.9; this.hold = this.t + 1.3; }
  }
  /** ours: the coal on the spot, three times */
  private together(dt: number, tell: GuardTell) {
    if (this.through >= 0) { this.through += dt; if (this.through >= 0.42) { this.through = -1; this.x = this.one.row.edge - TURN.lies; this.stone(tell); this.laughs = 1.4; this.after(tell); } return; }
    if (this.meet > 0) { const M = TURN.meets, q = this.now, k = Math.min(1, (this.meet += dt) / M.s); this.x = this.m0.x + (this.m0.to - this.m0.x) * k; this.up = this.m0.up + (M.up - this.m0.up) * k; if (q) { q.up += (M.up - q.up) * k; if (q.t > 0.16) q.t = Math.max(0.16, q.t - 3.5 * dt); } if (k >= 1) { this.meet = 0; this.tock(); } return; }
    if (this.hopping < 0) { this.up = 0; this.hold -= dt; if (this.hold <= 0 && !this.waits) { this.hopping = 0; this.ht = 0; this.out.push('hop'); } return; }
    this.ht += dt; const k = this.hopping, u = Math.min(1, this.ht / TURN.each[k]); this.up = 4 * TURN.hops[k] * u * (1 - u);
    // (he hits it at its top; and Pokey a little before, or after)
    const near = this.easy ? TURN.near.easy : TURN.near.normal; if (k === 2) { const s = -this.beat; if (s >= 0 && !this.now) { if (s < dt * 1.5) this.does('tap'); } if (s > near) { this.misses++; this.hopping = -1; this.hold = this.waits ? 0.6 : TURN.retry; this.laughs = 0.8; this.out.push('lands'); this.up = 0; return; } }
    if (this.ht >= TURN.each[k] && k < 2) { this.hopping++; this.ht = 0; this.out.push('hop'); }
  }
  private strikes(h: GuardHim) {
    if (this.through >= 0 || this.meet > 0) return; if (this.waits && this.hopping < 0 ? this.hold > 0 : Math.abs(this.beat) > (this.easy ? TURN.near.easy : TURN.near.normal)) return;
    const M = TURN.meets; this.m0 = { x: this.x, up: this.up, to: Math.max(this.x - M.to, Math.min(this.x + M.past, h.x + M.x)) }; this.meet = 1e-6; this.out.push('meets'); if (this.now?.deed !== 'tap') { this.does('tap'); this.now!.up = M.up; }
  }
  private tock() { this.from = this.up; this.through = 0; this.hopping = -1; this.out.push('tock'); }
  private lives(dt: number) { this.firm = Math.min(1, this.firm + dt / 0.9); this.laughs = Math.max(0, this.laughs - dt); this.pleased = Math.max(0, this.pleased - dt); this.no = Math.max(0, this.no - dt); }
  /** how high it is as it goes through (px) */ get flew(): number { return this.from; }
  rests(dt: number, h: GuardHim) { if (this.scene.on) { this.out.length = 0; this.out.push(...this.scene.out); this.scene.out.length = 0; if (this.scene.over) { this.one.settles(dt); this.scene.lives(dt); } return; } this.out.length = 0; if (this.one.stones.length > this.stands) this.one.sets(this.stands); this.one.settles(dt); this.lives(dt); this.deeds(h, dt); if (this.now && (this.now.t += dt) >= TURN.lasts[this.now.deed]) this.now = null; }
  /** the lava before the wall is still there: here he stops, and that is all */
  places(p: { x: number; y: number; vx: number; vy: number; grounded: boolean }): boolean { if (this.scene.on) return this.scene.places(p); const x = this.one.row.edge - 16; if (this.firm > 0 && p.x > x) { p.x = x; p.vx = Math.min(0, p.vx); } return false; }
}
