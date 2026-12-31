/**
 * visit — SOMEBODY WHO KNOCKS (World 9's 9-9, its last room; w9-picks.md; ENG-W5D). Behind the door somebody says a speech, very low, over and over; a page of it slides out under the door. He walks over
 * it and has it in his hand; ONE tap at the door pushes it back in and, a breath later, he knocks (SCOUT-W7 stood there 57 s: the sheet back was one tap, the knock another, and nobody said so; the lead, 12-30); a tap
 * anywhere else lays it down. The door has no lock and nothing opens it but this: WITH EMPTY HANDS HE KNOCKS. A whole speech falls down
 * behind it; then it is quiet; then the door goes open.
 * THE ONE WHO LIVES IN THE SOCK has got down from the wall and come with him. It has no hands. Before the door it hops against it, once in a while, and looks up at him: he has two. As the door opens it is in
 * one of them. Nothing here can be lost, missed or done wrong. Pure of drawing and of sound (pieces/visitPiece.ts); names no level.
 */
export interface VisitRow {
  /** the door, x its middle, and the floor all of it stands on */
  door: { x: number; top: number }; floor: number;
  /** the sock gets down here, once he is past `past` */
  guest: { x: number; past: number };
  /** what there is to see: a twig with one green leaf under a glass; a table for two, a little new chair and a very large one */
  twig: number; table: number;
}
export const VISIT = {
  /** he is so near the door, and a page comes out; so far from the door it lies (px); it takes so long (s) */
  hears: 420, lies: 104, slides: 0.8,
  /** he has it from so near, and again once he was so far off it (px) */
  takes: 26, away: 54,
  /** he is at the door (px): from where the page came into his hand on; to knock he goes up to it so near (px), after a breath (s; with nothing to give back, less) */
  at: 134, knocks: 64, breath: 0.5, soon: 0.15,
  /** he stands there and does nothing: with the page in his hand so long (s), with none so long, and it is said, each once */
  gives: 4, now: 3,
  /** after his knock (s): the speech falls down; it is quiet; the door begins to open; it is open */
  falls: 0.4, opens: 3.3, open: 3.9,
  /** the sock: how fast it hops, how high (px/s), so far behind him it stays (px) */
  runs: 330, hop: 250, behind: 58, g: 1500,
  /** he stands at the door, the page in his hand or none: after so long it hops against it, and again every so often (s) */
  asks: 1.6, again: 2.6,
} as const;
/** what Dot says to who stands before the door and does nothing */
export const VISIT_SAYS = { gives: 'Give the sheet back first. Then knock.', now: 'Now knock.' } as const;
export type VisitEvent = 'gives' | 'now' | 'page' | 'takes' | 'puts' | 'in' | 'knocks' | 'speech' | 'opens' | 'hops' | 'thud' | 'hand';
export interface VisitHim { x: number; y: number; facing: 1 | -1; grounded: boolean }

export class Visit {
  t = 0;
  /** the page: not yet; on its way out; on the floor; in his hand; back under the door */
  page: 'no' | 'out' | 'lies' | 'held' | 'in' = 'no';
  pageX: number;
  private pageT = 0;
  private free = true;
  /** since he knocked (s), or -1; how far open the door is (0..1) */
  knocked = -1;
  /** the sock: not here yet; coming along; in his hand */
  guest: { x: number; up: number; v: number; face: 1 | -1; is: 'wall' | 'comes' | 'hand'; /** it looks up at him */ looks: number };
  /** since he stands at the door (s) */
  private waits = 0;
  private butts = 0;
  /** a breath, and he knocks by himself (s left), or -1 */
  auto = -1;
  /** when he last got the page (s of its own clock) */
  took = -9;
  /** since he stands before the door and does nothing (s); what has been said */
  private stood = 0; private had: boolean | null = null;
  private readonly told = new Set<'gives' | 'now'>();
  readonly count = { knocks: 0, puts: 0, butts: 0 };
  constructor(readonly row: VisitRow) { this.pageX = row.door.x; this.guest = { x: row.guest.x, up: 0, v: 0, face: 1, is: 'wall', looks: 0 }; }
  get opened() { return this.knocked < 0 ? 0 : Math.max(0, Math.min(1, (this.knocked - VISIT.opens) / (VISIT.open - VISIT.opens))); }
  private near(him: VisitHim) { return Math.abs(him.y - this.row.floor) < 40 && him.x < this.row.door.x && this.row.door.x - him.x < VISIT.at; }
  /** a tap is worth something to him: the page in his hand, or he is at the door */
  taps(him: VisitHim) { return this.auto < 0 && this.page === 'held' || (this.near(him) && this.knocked < 0); }
  /** a tap. True: it was for the page, and no fist goes out; at the door with nothing in his hands it IS his fist */
  tap(him: VisitHim, out: VisitEvent[]): boolean {
    if (this.auto >= 0) return true;
    if (this.page === 'held') {
      this.pageT = 0;
      if (this.near(him)) { this.page = 'in'; this.pageX = him.x + 20; this.auto = VISIT.breath; out.push('in'); return true; }
      this.page = 'lies'; this.free = false; this.pageX = Math.min(this.row.door.x - 40, him.x + him.facing * 26); this.count.puts++; out.push('puts'); return true;
    }
    if (this.near(him) && this.knocked < 0 && this.row.door.x - him.x > VISIT.knocks + 16) { this.auto = VISIT.soon; return true; }
    if (this.near(him) && this.knocked < 0) { this.knocked = 0; this.count.knocks++; out.push('knocks'); }
    return false;
  }
  step(dt: number, him: VisitHim, out: VisitEvent[]) {
    const V = VISIT, D = this.row.door.x, G = this.guest, here = Math.abs(him.y - this.row.floor) < 60;
    this.t += dt; this.pageT += dt;
    if (this.page === 'no' && here && D - him.x < V.hears) { this.page = 'out'; this.pageT = 0; out.push('page'); }
    if (this.page === 'out') { const u = Math.min(1, this.pageT / V.slides); this.pageX = D - 12 - (V.lies - 12) * (1 - (1 - u) * (1 - u)); if (u >= 1) this.page = 'lies'; }
    const d = Math.abs(him.x - this.pageX);
    if (d > V.away) this.free = true;
    if (this.page === 'lies' && this.free && here && d < V.takes) { this.page = 'held'; this.took = this.t; out.push('takes'); }
    if (this.page === 'in') this.pageX = Math.min(D + 30, this.pageX + 260 * dt);
    // A BREATH, AND HE KNOCKS (he has gone up to it meanwhile: pieces/visitPiece.ts)
    if (this.auto >= 0) { if (!this.near(him)) this.auto = -1; else if ((this.auto -= dt) < 0) { if (D - him.x > V.knocks + 16) this.auto = 0; else { this.auto = -1; this.knocked = 0; this.count.knocks++; out.push('knocks'); } } }
    // (he stands there and does nothing: it is said. A hop at the door is nothing too, and begins no clock anew)
    const holds = this.page === 'held'; if (holds !== this.had || !(him.x < D && D - him.x < V.at) || this.knocked >= 0 || this.auto >= 0) { this.stood = 0; this.had = holds; } else if (this.page !== 'out' && this.page !== 'no') this.stood += dt;
    if (this.stood >= (holds ? V.gives : V.now)) { const say = holds ? 'gives' : 'now'; if (!this.told.has(say)) { this.told.add(say); out.push(say); } }
    // HE HAS KNOCKED
    if (this.knocked >= 0) {
      const was = this.knocked; this.knocked += dt;
      if (was < V.falls && this.knocked >= V.falls) out.push('speech');
      if (was < V.opens && this.knocked >= V.opens) out.push('opens');
    }
    // THE ONE IN THE SOCK
    if (G.is === 'wall') { if (him.x > this.row.guest.past) { G.is = 'comes'; G.v = V.hop; G.up = 11; } return; }
    if (G.is === 'hand') { G.x = him.x; return; }
    if (this.opened >= 0.4 && Math.abs(G.x - him.x) < 150 && G.up <= 0) { G.is = 'hand'; out.push('hand'); return; }
    const empty = this.auto < 0 && this.page !== 'out' && this.near(him) && him.grounded && this.knocked < 0;
    this.waits = empty ? this.waits + dt : 0;
    G.looks = Math.max(0, G.looks - dt);
    // (it asks: up to the door beside him, a soft bump, and it looks at him)
    const asks = this.waits > V.asks && (this.waits - V.asks) % V.again < 1.1, /* (before the door always on his near side: on the far one it stood in the wall, 45 s out of sight; SCOUT-W7) */ goal = asks && !this.butts ? D - 24 : him.x - V.behind * (him.x > G.x || D - him.x < 200 ? 1 : -1), far = goal - G.x;
    if (!asks) this.butts = 0;
    if (G.up > 0 || G.v > 0) { G.v -= V.g * dt; G.up = Math.max(0, G.up + G.v * dt); if (Math.abs(far) > 6) G.x += Math.sign(far) * Math.min(Math.abs(far), V.runs * dt); if (G.up <= 0) G.v = 0; }
    else if (Math.abs(far) > (asks && !this.butts ? 6 : 26)) { G.face = far > 0 ? 1 : -1; G.v = V.hop; out.push('hops'); }
    if (asks && !this.butts && G.x > D - 32) { this.butts = 1; this.count.butts++; G.looks = 1.5; out.push('thud'); }
  }
}
/** what is wrong with a row, in words */
export function visitFaults(r: VisitRow): string[] {
  const bad: string[] = [];
  if (r.floor - r.door.top < 90) bad.push(`its door is ${r.floor - r.door.top} px tall`);
  if (!(r.guest.past > r.guest.x + 100 && r.guest.past < r.door.x - VISIT.hears)) bad.push('the sock gets down while he looks on, or not before he is at the door');
  if (r.door.x - r.table < VISIT.lies + 160) bad.push('the page would lie under the table');
  return bad;
}
