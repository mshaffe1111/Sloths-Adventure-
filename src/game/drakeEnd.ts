/**
 * drakeEnd — FOR VISITORS (9-10, the end; ENG-W5F, W8-PITCH-1's reference/design/v2/w9-10.md "The end" 1 to 7): one stone is left, and he steps over it. All he has in him is one white coal, slow. A THUMB THAT LIES STILL lifts Pokey's pot, and it hisses.
 * His most terrible fire of all is a square ring of smoke. The spark lies down under the pot; he puts a foot forward, and stops one hop away. THE LAST HOP IS POKEY'S.
 * THE LAST PICTURE (the lead's, from SCOUT-W7): he asked for something and Pokey said no. Now Pokey has one thing in his pocket, a cup. "Is it for me?" gets a nod, and no word.
 * Then, without a word (the lead's, 11:53): he rolls the coal over, cold and soft, and waits. Whoever taps it back has said it too.
 * Nobody can fail here: no heart goes, a coal that was hit comes again, slower, and the third one waits over him; who does nothing at all gets there too.
 * Pure rules (no canvas, no engine, no stage). It runs while the frame's end waits for it (guardian.ts GuardRound.scene).
 */
import { FLOOR } from './drakeFloor.ts';
import type { GuardHim, GuardScene } from './guardian.ts';
import type { WallEvent, WallRound } from './drakeWall.ts';

export const END = {
  /** he looks at the stone, steps over it (s); so far, and one foot more (px) */ looks: 0.7, steps: 0.8, over: 44, foot: 44,
  /** Pokey stands so far before the lava's edge, the pot stands there, and there he hops to (px) */ him: 240, pot: 70, to: 174,
  /** the white coal, each time slower (s); how high it flies and where it meets him over the ground (px) */ comes: [2.1, 2.8, 3.5], arch: 70, meets: 128,
  /** a thumb that lies still so long is as good as none (s); a tap so late lifts it too; before that, from here on, it is a blow */ still: 0.6, late: 0.5, near: 1.2, lifts: 0.18, /** hit: it comes to his fist as in round two (FLOOR.rush, FLOOR.fist), and from there it flies back into his mouth, so long (s), so high (px). (It leapt to where it would have met the pot, 80 px over his fist: 12-31) */ backs: 0.4, bow: 60, /** it has hung there so long (s): the pot goes up by itself, Dot helps */ hangs: 9,
  /** the coal is in the pot, and its light shows, so long before it hisses (s) */ glows: 0.6, /** the steam (s): it wells up out of the pot and over him, and as it lies thickest, all is wet and black. A pale light over the picture only as it hisses: so much at the most, so long (s) (the lead, 12-30: never a white picture); the deepest breath, and the ring; he laughs */ hiss: 1.5, thick: 0.5, pale: 0.4, flash: 0.28, breath: 1.4, laughs: 1,
  /** the spark goes to the pot, looks back, lies down (s) */ spark: 1.4, back: 0.7,
  /** the last hop (s, px); nobody hops for so long: Dot leans on him */ hop: 0.5, up: 74, leans: 6, sits: 0.8, /** the cold coal: he pushes it, and it rolls (s); there it lies before Pokey (px); it goes back (s); he waits so long */ rolls: 1.1, lies: 44, goes: 0.6, waits: 6, /** sent back: as Pokey strikes it jumps to his fist, as in round three (px before him, px high, s), and flies home over the pot, so high (px). (It lay there and rolled off under his arm, through the pot: ENG-W5H, 12-31) */ bat: { x: 64, up: 31, s: 0.1 }, sails: 62, /** Pokey holds it up; he nods; it goes over (s); and he has it: so long to look at (s) */ holds: 0.6, nods: 0.8, gives: 0.7, has: 2,
} as const;
export type EndPart = 'steps' | 'white' | 'hiss' | 'ring' | 'quiet' | 'near' | 'hops' | 'sits' | 'ball' | 'gift';

export class EndScene implements GuardScene {
  on = false; over = false; part: EndPart = 'steps'; t = 0; readonly out: WallEvent[] = [];
  /** he has come so far over his wall (px), and is so high for it */ step1 = 0; foot = 0; /** wet, his spikes hang (0..1) */ wet = 0; /** he fills his chest (0..1) */ breath = 0; laughs = 0; sits = 0; /** a pale light over the picture (0..END.pale) */ white = 0; /** the steam: so long already (s); -1: none */ steam = -1; /** the ground stays black (0..1) */ black = 0;
  /** the pot over Pokey's head (0..1), or on the ground (0..1) */ lift = 0; down = 0; lit = false; /** the white coal */ coal: { x: number; y: number } | null = null; hits = 0; hangs = false; ring: { x: number; y: number; t: number } | null = null;
  /** the spark's way to the pot (0..1); it lies there */ spark = 0; lies = 0; /** the pot sings: so long (s) */ sings = 0; /** the cold coal between them: from him (0) to Pokey (1) */ ball = -1; /** Pokey has sent it back */ home = false; /** since then (s) */ private sent = 0; /** the cup: out of his pocket (0..1), over to him (0..1); he has it (s); Pokey nods (s; <0: not yet) */ cup = 0; gave = 0; has = 0; nods = -1;
  x = 0; private hop: { x0: number; to: number; t: number; up: number } | null = null; private swings = -1; private quiet = 0; private lifted = false; private said = false; private spoke = false; private since = 0; private flew = 0; /** a blow has it: so long already (s; 0: no), from there to here */ private rush = 0; private r0 = { x: 0, y: 0 }; private hit = { x: 0, y: 0 }; private thumb = true;
  constructor(readonly one: WallRound) {}
  /** how Pokey stands: under the kettle, with the cup held out, nodding */
  get pose(): 'cheer_c' | 'look_a' | 'look_down' | 'talk_a' | null { if (!this.on || this.hop) return null; if ((this.lifted || this.lift > 0.35) && !this.rush && this.down <= 0) return 'cheer_c'; if (this.nods >= 0 && this.nods < END.nods) return (this.nods / 0.4) % 1 < 0.55 ? 'look_down' : 'talk_a'; return this.cup > 0.2 && this.gave < 0.25 ? 'talk_a' : null; }
  private get R() { return this.one.row; }
  get lifts() { return this.part === 'steps' ? 34 * Math.sin(Math.PI * Math.max(0, Math.min(1, (this.t - END.looks) / END.steps))) : 0; }
  /** all he has come to Pokey (px) */ get come() { return this.step1 * END.over + this.foot * END.foot; }
  /** his thumb means something: the pot, the last hop */ get open() { return this.part === 'white' || (this.part === 'near' && this.t > 0.6) || this.part === 'ball'; }
  /** where the cold coal is: it rolls to him; sent back, it is at his fist first, and then on its way home */
  get ballX() { const a = this.R.x - 56 - this.come, b = this.x + END.lies, M = END.bat, k = Math.min(1, this.sent / M.s); if (this.home) return this.ball >= 1 ? b + (this.x + M.x - b) * k : a + (this.x + M.x - a) * Math.max(0, this.ball); return a + (b - a) * (1 - (1 - Math.max(0, this.ball)) ** 2); }
  /** and how high over the ground (px) */
  get ballUp() { const M = END.bat, u = 1 - Math.max(0, this.ball); return !this.home ? 0 : this.ball >= 1 ? M.up * Math.min(1, this.sent / M.s) : M.up * (1 - u) + 4 * END.sails * u * (1 - u); }
  private mouth() { return { x: this.R.x - 80 - this.come, y: this.R.floor - 62 }; }
  private to(p: EndPart) { this.part = p; this.t = 0; this.said = false; this.spoke = false; this.since = 0; }
  step(dt: number, h: GuardHim, cue: (name: string) => void, silent: boolean) {
    this.out.length = 0; if (!this.on) { this.on = true; this.x = h.x; } this.one.settles(dt); this.t += dt; const E = this.R.edge, n = h.swings ?? 0; if (this.swings < 0) this.swings = n; const tap = n !== this.swings; this.swings = n; this.quiet = tap || h.pushes ? 0 : this.quiet + dt;
    if (this.hop) { this.hop.t += dt; if (this.hop.t >= END.hop) { this.x = this.hop.to; this.hop = null; this.out.push('stands'); } }
    const press = h.thumb && !this.thumb; this.thumb = h.thumb; if (press && (this.part === 'ring' || this.part === 'ball')) this.laughs = Math.min(this.laughs, 0.35); // (a tap hurries what only goes on: the lead, 12-30)
    const says = (name: string) => { if (!this.said) { this.said = true; cue(name); } else { this.since += dt; if (!silent) this.spoke = true; } }, told = () => this.said && silent && (this.spoke || this.since > 1);
    if (this.part === 'steps') {
      const u = Math.max(0, Math.min(1, (this.t - END.looks) / END.steps)); if (u > 0 && this.step1 === 0) { this.out.push('leaps'); this.hop = { x0: this.x, to: E - END.him, t: 0, up: 40 }; } if (u >= 1 && this.step1 < 1) this.out.push('boom'); this.step1 = u;
      if (this.t > END.looks + END.steps + 0.3) { this.to('white'); this.quiet = 0; this.out.push('white'); }
    } else if (this.part === 'white') this.pot(dt, tap, h);
    else if (this.part === 'hiss') { const t = this.t - END.glows; if (t <= 0) { if (this.coal) { this.coal.y += 150 * dt; if (this.t > 0.16) this.coal = null; } } else if (!this.wet && t <= dt * 1.5) this.out.push('hiss'); this.steam = t <= 0 ? -1 : t; this.white = t <= 0 ? 0 : END.pale * Math.max(0, 1 - t / END.flash); if (t > END.thick) { this.wet = 1; this.black = 1; } if (t >= END.hiss) { this.white = 0; this.steam = -1; this.to('ring'); this.out.push('breath'); } }
    else if (this.part === 'ring') {
      if (this.t < END.breath) this.breath = Math.min(1, this.t / (END.breath - 0.35)); else if (!this.ring) { const m = this.mouth(); this.ring = { x: m.x - 12, y: m.y - 4, t: 0 }; this.out.push('pff'); } else this.breath = Math.max(0, this.breath - dt * 7);
      if (this.t > END.breath + 0.3) says('ring'); if (told() && !this.lifted) { this.lifted = true; this.laughs = END.laughs; this.out.push('laughs'); this.t = 9; } if (this.lifted && this.laughs <= 0) { this.lifted = false; this.to('quiet'); }
    } else if (this.part === 'quiet') {
      if (this.t > 0.7) says('quiet'); this.lift = Math.max(0, this.lift - dt * 3); if (this.lift <= 0 && this.down < 1) { this.down = Math.min(1, this.down + dt / 0.5); if (this.down >= 1) this.out.push('sets'); }
      if ((this.said && this.t > 2.6) || (this.said && told() && this.t > 1.2) || this.spark > 0) { const was = Math.floor(this.spark * 4); this.spark = Math.min(1, this.spark + dt / END.spark); if (Math.floor(this.spark * 4) !== was) this.out.push('spark'); if (this.spark >= 1) this.lies += dt; if (this.lies >= END.back + 0.3 && silent) this.to('near'); }
    } else if (this.part === 'near') {
      if (this.foot === 0) this.out.push('foot'); this.foot = Math.min(1, this.foot + dt / 0.8); if (this.t > 0.6) says('pot');
      const asks = this.open && (tap || h.pushes > 0 || (!h.grounded && h.vy < 0)), leans = this.t > END.leans && silent; if (asks || leans) { this.to('hops'); this.hop = { x0: this.x, to: E - END.to, t: 0, up: leans ? 26 : END.up }; this.out.push(leans ? 'leans' : 'hops'); }
    } else if (this.part === 'hops') { if (!this.hop) this.to('sits'); }
    else if (this.part === 'sits') { this.sits = Math.min(1, this.sits + dt / END.sits); if (this.t > 1.1) this.to('ball'); }
    else if (this.part === 'gift') {
      if (this.t > 0.5) { if (this.cup === 0) this.out.push('cup'); this.cup = Math.min(1, this.cup + dt / END.holds); } if (this.cup >= 1 && this.t > 1.2) says('forme');
      if (this.nods < 0 && told()) this.nods = 0; else if (this.nods >= 0 && this.nods < END.nods) { const was = this.nods; this.nods += dt; if (Math.floor(was / 0.4) !== Math.floor(this.nods / 0.4)) this.out.push('pat'); }
      else if (this.nods >= END.nods) { this.gave = Math.min(1, this.gave + dt / END.gives); if (this.gave >= 1) { if (this.has === 0) this.out.push('has'); this.has += dt; if (this.has >= END.has || (press && this.has > 0.6)) this.over = true; } }
    } else if (!this.home) { if (this.t > 0.6) { if (this.ball < 0) { this.ball = 0; this.out.push('rolls'); } this.ball = Math.min(1, this.ball + dt / END.rolls); } if (this.ball > 0.75 && tap) { this.home = true; this.ball = 1; this.sent = 0; this.t = 0; } else if (this.t > END.waits) this.to('gift'); }
    else if (this.sent < END.bat.s) { this.sent += dt; if (this.sent >= END.bat.s) this.out.push('back'); }
    else { this.ball = Math.max(0, this.ball - dt / END.goes); if (this.ball <= 0 && this.laughs <= 0) { if (this.lifted) this.to('gift'); else { this.lifted = true; this.laughs = END.laughs; this.out.push('laughs'); } } }
    this.lives(dt);
  }
  /** what goes on when all has been done */
  lives(dt: number) {
    this.laughs = Math.max(0, this.laughs - dt); if (this.ring) { this.ring.t += dt; this.ring.x -= 34 * dt; this.ring.y -= 26 * dt; if (this.ring.t > 7) this.ring.t = 7; } if (this.sits >= 1) { const was = Math.floor(this.sings / 0.7); this.sings += dt; if (Math.floor(this.sings / 0.7) !== was) this.out.push('sings'); }
  }
  private pot(dt: number, tap: boolean, h: GuardHim) {
    const m = this.mouth(), T = END.comes[Math.min(this.hits, 2)], left = T - this.t, X = this.x, Y = this.R.floor - END.meets;
    if (this.rush > 0) { this.rush += dt; const k = Math.min(1, (this.rush - dt / 2) / FLOOR.rush); this.lift = Math.max(0, this.lift - dt / FLOOR.rush); this.coal = { x: this.r0.x + (this.hit.x - this.r0.x) * k, y: this.r0.y + (this.hit.y - this.r0.y) * k }; if (k >= 1) { this.rush = 0; this.lift = 0; this.flew = END.backs; this.out.push('tap'); } return; }
    if (this.flew > 0) { this.flew -= dt; const u = Math.max(0, this.flew / END.backs); this.coal = { x: m.x + (this.hit.x - m.x) * u, y: m.y + (this.hit.y - m.y) * u - END.bow * u * (1 - u) * 4 }; if (this.flew <= 0) { this.t = -0.5; this.quiet = 0; this.coal = null; } return; }
    if (this.t < 0) return;
    if (tap && !this.hangs && left < END.near && left > END.late && this.hits < 2) { const b = (h.blow ?? '').startsWith('kick') ? FLOOR.foot : FLOOR.fist; this.hits++; this.rush = dt / 2; this.r0 = this.coal ?? m; this.hit = { x: X + b.x, y: this.R.floor - b.y }; this.lifted = false; this.out.push('meets'); return; }
    if ((tap && (this.hangs || left <= (this.hits < 2 ? END.late : END.near))) || -left > END.hangs) this.lifted = true; /* (the third is not hit any more: a tap in the time of a blow lifts the pot. It struck the air, and the pot came down: the lead, 12-31) */ else if (!this.lifted || !this.quiet) this.lifted = this.quiet >= END.still && left < 1.3;
    this.lift = this.lifted ? Math.min(1, this.lift + dt / END.lifts) : Math.max(0, this.lift - dt / END.lifts);
    const u = Math.min(1, this.t / T); this.coal = { x: m.x + (X - m.x) * u, y: m.y + (Y - m.y) * u - 4 * END.arch * u * (1 - u) + (this.hangs ? 4 * Math.sin(this.t * 4) - 6 : 0) };
    if (u >= 1) { if (this.lift >= 1) { this.lit = true; this.lifted = false; this.to('hiss'); this.out.push('pat'); } else this.hangs = true; }
  }
  /** he stands where he stands, and hops when he hops */
  places(p: { x: number; y: number; vx: number; vy: number; grounded: boolean }): boolean {
    p.vx = 0; const H = this.hop, F = this.R.floor; if (!H) { p.x = this.x; if (this.nods < 0 || this.nods >= END.nods) return false; /* (two small dips, up and down: a nod, till there is one drawn) */ p.y = F - 7 * Math.abs(Math.sin((this.nods / 0.4) * Math.PI)); p.vy = 0; p.grounded = true; return true; }
    const u = Math.min(1, H.t / END.hop); p.x = H.x0 + (H.to - H.x0) * u; p.y = F - (u > 0.97 ? 1 : 0) - 4 * H.up * u * (1 - u); p.vy = 0; p.grounded = false; return true;
  }
}
