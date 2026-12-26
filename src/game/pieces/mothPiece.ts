/**
 * pieces/mothPiece — THE OFFENDED MOTH on the piece hook (moth.ts has the rule; ENG-W5F, 8-5's gray toy). While he hangs from her this piece places him, and the engine's own second hop is the kick off
 * her: it reads his flick as ever, and its hop becomes `MOTH.up`. No stage id, world number or x of its own. `log`: every take, kick and miss (game time), for the hands and the tests.
 */
import { SecondFlick } from './secondFlick.ts';
import { flowerPetal, MOTH_INK, mothPaint, mothPic, mothReady, mothWings, paintGreat, stalk } from '../mothArt.ts';
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import { sound } from '../audio.ts';
import { FreshThumb } from '../freshThumb.ts';
import { drawHeroSloth } from '../vectorArt.ts';
import { BUD, budOpens, budUnder, burstMoth, callMoth, kickMoth, liftHim, MOTH, mothHolds, mothTaken, newMoth, partMoth, restMoth, roundRock, sulks, sendHome, setsDown, turnMoth, stepMoth, takeMoth, type GreatMoth, type BudRow, type Moth, type MothRow } from '../moth.ts';

/** the great moon's end (s after his hands close): its eyes open, its wings, it flies, the stage ends; its wings' beat (1/s) */
export const GREAT = { /** his hands close from so far off its edge (px) */ near: 34, /** it comes to who falls past it (px/s) */ sinks: 1300, eyes: 0.8, wings: 1.7, flies: 2.3, /** from here on the picture stands still and they fly out of it; only then is it over: not before `ends` */ leaves: 4.3, ends: 6.4, beat: 5 } as const;
/** under a lip his paws take the edge: from so deep (px, his feet under it), so near its face (px); they hold it so long, and he is up after so long (s) */
export const PAWS = { deep: 118, near: 24, holds: 0.14, up: 0.5 } as const;
/** he has every petal: she is not cross at the end, waits for him by the edge, and flies him round the great moon before she sets him on it: so far off its edge, one round so long (s), so many rounds to the top (his hands reach it
 *  there); her pace to it (px/s) */
export const FRIEND = { off: 85, round: 2.9, turns: 1.25, pace: 420, near: 62, /** with fewer petals she does not carry him: she hovers so high by the edge, out of his reach (px), and flies round him and the moon all the same; with none she goes there so soon (s) */ high: 235, soon: 1.9, /** before it, as he says he is sorry: his petals leave his pouch (s after she has come down), one after the other (s), each so long on its way (s); then her brows go up (s), and she goes to the edge (s) */ gives: 0.9, each: 0.18, flies: 0.6, glad: 2.15, goes: 2.9 } as const;
/** so deep under her line (px) his hands let go of her, and where a fall costs nothing he is put back, so far back from where he left the bank (px) */
const FREE = { deep: 520, back: 70, moon: 330 } as const;
/** so near the far ledge (px) he does not take her any more */
const THERE = 70;
const LEARNS = 0.6;
/** at the gap where she turns her back, from the second miss on: the light stays on half as long again (BUD's reach grows by MOTH.kind.bud times this; the lead, 12-25) */
const LAST_KIND = 0.84;
/** a flower that is not lit yet opens no wider than this as she comes near (0..1): it says 'soon', and nothing of its light is seen */
const OPENING = 0.2;
/** a push counts so long after the light was seen (s): what looks lit counts from its first frame to its last (DIRECT-55) */
const SEEN = 0.1;
/** the shut bud: he stands on it from this near across (px), so high over its middle (px); it wobbles upward once he has waited so long (s), and again every so often (s); how his flick lifts him before
 *  she has him (px/s); on the way up a push swings him so far (px), so fast (1/s), and a petal is his from this near (px) */
export const SHUT = { /** the view goes up to the cliff's top for so long (s) */ shows: 1.7, half: 106, top: 34, waits: 4, again: 1.5, hop: 330, swing: 56, by: 8, petal: 42, /** up in the open sky his thumb leans her over, him with her: so far (px), so quickly (1/s), so slanting (radians) */ sky: { swing: 170, by: 3.2, lean: 0.34 } } as const;
/** she is in the picture from so far before where she waits (px), the view so wide at most (times the usual: he stays 34 px and more). The look at the whole gap: from so far before her (px); out, held and back
 *  so long (s), so wide at most; and he stands while it is wider than he may run in */
export const LOOK = { ahead: 920, near: 2.05, /** ... upright */ nearUp: 1.6, /** (so far that a thumb held down through it still has over a second of bank before him) */ from: 540, out: 0.9, hold: 0.7, back: 0.8, wide: 4.6, /** sideways, while he hangs from her or flies: never wider than this (times): 44 px of him and more wherever he has to act (the lead, 12-26) */ flat: 1.17, /** upright only so far that he is plain beside the flowers (40 px on a phone): the first of them, and the rest as he comes to them (READ-1: "as small as a bud"; the lead, 12-25) */ upright: 1.55 } as const;
/** once more, properly, on the ground */
const LAST_SORRY = 'I\'m sorry.';
/** she has run him against the rock, and he is off her */
const BUMP = 'Oof!';
/** he waits on the shut bud: Dot, once (at most 8 words) */
export const SHUT_SAYS = 'Jump! She wants out!';
const SAYS = ['Sorry!', '...Sorry!', 'SORRY!', 'So sorry!'] as const;
/** THE WAY OUT: so long she flies on with him (s), so high over the straight way (px); his thumb swings him so far (px), so quickly (1/s); she stays so long after she has set him down (s), while the little one looks at him
 *  once more, and then they are off, faster and faster (px/s per s) */
export const HOME = { flies: 5.2, over: 210, swing: 66, by: 5, /** he stands a moment as he is down (s) */ stands: 0.8, stays: 1.9, off: 420 } as const;
const BOX = { x0: 0, y0: 0, x1: 0, y1: 0 };

export class MothPiece implements StagePiece {
  readonly kind = 'moth';
  readonly layers: readonly PieceLayer[] = ['world', 'front'];
  readonly moths: Moth[];
  /** another part of the level has her now (oneMothPiece.ts): not drawn here */
  quiet = false;
  /** the one he hangs from */
  on: Moth | null = null;
  misses = 0;
  /** how far his body still hangs from right under her (it swings in) */
  private ox = 0;
  private oy = 0;
  /** where his feet were a step ago, while he hangs */
  private feet = 0;
  /** the one he had last: a miss is hers */
  private last = 0;
  /** the great moon: how long he has hung on it (s; NaN: not yet), and where it is now */
  /** they leave: the picture stands where he was then (the engine's view goes with him), and he is drawn where she is; `out`: they are out of it */
  private stays: { x: number; y: number; x0: number; x1: number; y0: number; y1: number } | null = null;
  private out = false;
  moon: { at: GreatMoth; t: number; x: number; y: number; ox: number; oy: number } | null;
  readonly log: Array<{ t: number; what: 'take' | 'stand' | 'burst' | 'lift' | 'down' | 'edge' | 'slid' | 'kick' | 'miss' | 'over' | 'moon' | 'home'; x: number; y: number }> = [];
  /** s since each bud threw (its spring) */
  private readonly sprung: number[][] = [];
  /** she is coming down beside him, or looks at him: he stands still for it */
  private parting: Moth | null = null;
  /** he has every petal of the level (oneMothPiece.ts) */
  friend = false;
  /** how many petals he has, and how many there are */
  petals = 0;
  petalsInAll = 0;
  private looksFor = 0;
  /** the bank before the moon is a part of its own, and she has come down beside him there */
  private readonly finale: boolean;
  private met = false;
  /** her round with him: where she waits for it, where on it she is (radians; NaN: not yet), has she him */
  round: { m: Moth; x: number; y: number; a: number; from: number; has: boolean; rides: boolean; ox: number; oy: number } | null = null;
  private flew = false;
  /** his paws on an edge: how long (s), and where from and to */
  private edge: { t: number; x0: number; y0: number; x: number; y: number } | null = null;
  /** he has slid off her down a face: his hands do not close again till he stands */
  private slid = false;
  /** he stands on the bud that shut over her (which bud's row, and how long, s) */
  stand: { m: Moth; t: number } | null = null;
  private told = false;
  /** the flower that is lit under her now, or was a moment ago: which, and how long ago (s) */
  private lit = { bud: -1, ago: 9 };
  private lastY = 0;
  /** the view's usual width (px), and is he too small in it now to run */
  private usual = Infinity;
  /** how long each row has been shown whole (s) */
  private readonly looked: number[];
  readonly got: number[][];
  private readonly stood = { x: 0, y: 0 };
  /** how wide each bud stands now (0..1) */
  private readonly wide: number[][];
  private said: { text: string; t: number } | null = null;
  /** put back with his thumb still down he stands, till it does something new */
  private readonly fresh: FreshThumb;
  private readonly second = new SecondFlick();
  /** she lifts him: so far his thumb has swung them aside (px) */
  private swung = 0;
  private readonly easy: boolean;
  constructor(host: PieceHost, rows: readonly MothRow[], great?: GreatMoth) { this.finale = !!rows[0]?.ends; this.fresh = new FreshThumb(host); this.easy = host.easy; this.moon = great ? { at: great, t: NaN, x: great.x, y: great.y, ox: 0, oy: 0 } : null; this.moths = rows.map(newMoth); for (const m of this.moths) m.easy = host.easy; this.looked = rows.map(() => 0); this.got = rows.map((r) => (r.lift?.petals ?? []).map(() => 0)); this.sprung = rows.map((r) => r.buds.map(() => 9)); this.wide = rows.map((r) => r.buds.map(() => 0)); }

  /** from the second miss on she is kinder; from the fourth, all the way. Where he learns it (`free`), and on Easy, she is from the first: who kicks when the bud is open must meet her again */
  private get soon(): number { const n = this.misses < 2 ? 0 : Math.max(this.moths[this.last]?.row.enough ? LAST_KIND : 0, Math.min(1, (this.misses - 0.5) / 3.5)); const free = this.moths[this.last]?.row.free; return this.easy ? free ? MOTH.kind.easy : Math.max(LEARNS, n) : free ? Math.max(LEARNS, n) : n; }
  /** he is in the middle of something with her */
  busy(): boolean { return !!this.on || !!this.stand || !!this.edge || !!this.parting || ['shut', 'bursts', 'lifts'].includes(this.moths[0].mode); }
  leaves() { this.on = null; this.said = null; }
  /** she comes here from (x, y), where she was */
  comes(x: number, y: number) { const m = this.moths[0]; m.x = x; m.y = y; m.vx = m.vy = 0; m.mode = 'home'; m.t = 0; this.last = 0; this.misses = 0; }
  /** nobody is here: only what still springs */
  idle(dt: number) { for (const s of this.sprung) for (let k = 0; k < s.length; k++) s[k] += dt; for (const g of this.got) for (let k = 0; k < g.length; k++) if (g[k] > 0) g[k] += dt; }
  carries(): boolean { return !!this.round?.has || !!this.on || !!this.edge || !!this.stand || !!this.moon && this.moon.t >= 0 && !this.home; }
  holdsHim(): boolean { return this.fresh.holds(); }
  stops(): boolean { return !!this.parting || this.way.down < HOME.stands; } // (NaN: no)
  hasTheWord(): boolean { return this.way.down < HOME.stays + 0.3 || !!this.said || !!this.parting || this.flew || (this.finale && !this.quiet && !this.met); }
  /** the great one's way home with him: where it began, how far he swings, and how long he is down again (s; NaN: not yet) */
  private way = { x: NaN, y: 0, sway: 0, down: NaN };
  private get home(): boolean { return this.way.down >= 0; }
  ends(): boolean { return !!this.moon && !this.moon.at.lands && this.moon.t > GREAT.ends && this.out; }
  ending(): boolean { return !!this.moon && this.moon.t >= 0 && !this.home; }
  /** the flower that looks lit (drawn so, and only so): the one a push now would drop her on */
  litNow(): number { return this.on ? budUnder(this.on) : -1; }
  step(dt: number, host: PieceHost) {
    const p = host.player, soon = this.soon, flat = host.view.h < host.view.w;
    this.lit.ago += dt; { const k = this.litNow(); if (k >= 0) { this.lit.bud = k; this.lit.ago = 0; } else if (!this.on) this.lit.ago = 9; }
    for (const m of this.moths) if (m.wears) m.wears.t += dt;
    if (this.said && (this.said.t += dt) > 1) this.said = null;
    const O = this.moon;
    if (O) {
      if (O.t >= 0) {
        // (its eyes; its wings; and it goes up, with him, and the real moon stands small behind it)
        O.t += dt;
        if (O.at.lands && O.t > GREAT.flies) { this.goesHome(O, O.at.lands, dt, host); return; }
        for (const m of this.moths) if (m.mode !== 'friend') stepMoth(m, dt); // (she flies on, out of the picture)
        if (this.round) this.circles(this.round, dt); // (or round them, and out with them)
        const u = Math.max(0, O.t - GREAT.flies);
        O.x += Math.min(170, 70 * u) * dt; O.y -= (Math.min(230, 150 * u) + (u > 0 ? 46 * Math.sin(O.t * GREAT.beat) : 0)) * dt;
        p.jumpsLeft = 0; p.vx = 0; p.vy = -110;
        if (O.t > GREAT.leaves) {
          const S = (this.stays ??= { x: p.x, y: p.y, x0: BOX.x0, x1: BOX.x1, y0: BOX.y0, y1: BOX.y1 });
          O.y -= 620 * (O.t - GREAT.leaves) * dt; this.out = O.y + O.at.r + 90 < host.view.y;
          host.frame({ x0: S.x0, x1: S.x1, y0: S.y0, y1: S.y1, wide: 2 }); host.focus(S); host.show();
          return;
        }
        const wide = O.at.r * (O.t > GREAT.eyes ? 2.35 : 1); // (room for its wings before they come)
        BOX.x0 = O.x - wide; BOX.x1 = O.x + wide; BOX.y0 = O.y - O.at.r - 60; BOX.y1 = Math.max(p.y, O.y + O.at.r) + 30;
        host.frame({ ...BOX, wide: 2 }); host.focus(BOX); host.show();
        return;
      }
      if (Math.abs(p.x - O.x) < O.at.r + 330 && !this.on) { BOX.x0 = p.x - 40; BOX.x1 = O.x + O.at.r; BOX.y0 = Math.min(p.y - 90, O.y - O.at.r); BOX.y1 = Math.max(p.y, O.y + O.at.r * 0.6); host.frame(BOX); host.focus(BOX); }
    }
    if (this.edge) this.edge.t += dt;
    if (p.grounded) {
      this.slid = false; this.stood.x = p.x; this.stood.y = p.y;
      // (down: past her far end he is over; anywhere else it was a miss, and she comes back to where she waits)
      if (this.flew) {
        const far = p.x > this.moths[this.last].row.x1 + 20;
        this.log.push({ t: host.t, what: far ? 'over' : 'miss', x: p.x, y: p.y });
        if (far) { this.misses = 0; const m = this.moths[this.last]; if (m.row.parts && m.mode !== 'gone') { this.parting = m; this.looksFor = 0; } } else { this.misses++; sendHome(this.moths[this.last]); }
        this.flew = false;
      }
      this.on = null; this.stand = null;
      for (const q of this.moths) if (p.x < q.row.x - 60 && !this.finale && q.mode !== 'friend') callMoth(q);
      this.approach(dt, host);
    }
    else {
      // (where he learns it a fall costs nothing: back on the bank he left)
      const m = this.moths.find((q) => q.row.free && this.stood.x < q.row.x1 && p.x < q.row.x1 + 60 && p.y > q.row.y + FREE.deep);
      if (m && !this.on && !this.edge) {
        // (that was the miss, now, and she flies home now: who hops off again the moment he is back was never seen standing, and jumped into an empty gap for ever; found with the mashing hand on Easy, 12-25)
        if (this.flew) { this.flew = false; this.misses++; this.log.push({ t: host.t, what: 'miss', x: p.x, y: p.y }); } sendHome(m);
        host.setBack(this.stood.x - FREE.back, this.stood.y, 'loss'); this.fresh.setBack(); return;
      }
    }
    // (he misses the moon: it sinks to him. And on firm ground again it is where it was)
    if (O && !(O.t >= 0)) {
      const last = this.moths[this.moths.length - 1].row.x1, falls = !p.grounded && !this.on && !this.edge && !this.round?.has && this.stood.x > last && p.x > this.stood.x && p.y > this.stood.y + 6, gx = falls ? p.x : O.at.x, gy = falls ? p.y - 62 : O.at.y, d = Math.hypot(gx - O.x, gy - O.y), by = Math.min(d, (falls ? GREAT.sinks : 260) * dt);
      if (d > 1) { O.x += ((gx - O.x) / d) * by; O.y += ((gy - O.y) / d) * by; }
    }
    // (before the great moon a fall costs nothing either: the end is no place to lose a heart)
    if (O && !(O.t >= 0) && !p.grounded && !this.on && !this.edge && !this.round?.has && p.x > this.stood.x && O.x - this.stood.x < 1000 && p.x > this.moths[this.moths.length - 1].row.x1 && p.y > this.stood.y + FREE.moon) { host.setBack(this.stood.x - FREE.back, this.stood.y, 'loss'); this.fresh.setBack(); return; }
    if (this.finale && !this.quiet && !this.met && p.grounded) { this.met = true; this.looksFor = 0; this.last = 0; this.parting = this.moths[0]; }
    else if (this.finale && this.met && !this.quiet && O && !this.parting && !this.round && p.grounded) { const q = host.platforms.find((z) => p.x > z.x - 20 && p.x < z.x + z.width + 20 && Math.abs(z.y - p.y) < 12); if (q) this.along(this.moths[0], q); } // (he has been back, and comes again)
    const P = this.parting;
    if (P) {
      if (p.grounded && partMoth(P, dt, p.x, p.y, host.platforms.find((q) => p.x > q.x - 20 && p.x < q.x + q.width + 20 && Math.abs(q.y - p.y) < 12)?.x)) p.facing = 1;
      if (O && P.mode === 'looks') {
        // (without a word: his petals settle on her head, and then her brows go up; the lead, 12-24. Has he only some, she wears those)
        this.looksFor += dt; P.t = Math.min(P.t, FRIEND.gives); // (she looks at him as long as it takes)
        if (this.petals && this.looksFor > FRIEND.gives && !P.wears) { P.wears = { n: this.petals, of: this.petalsInAll, t: 0, x: p.x + 10 * p.facing, y: p.y - 40 }; }
        if (this.friend && this.looksFor > FRIEND.glad) P.glad = true;
        // (and she never leaves him here, whatever he has brought: nobody may ask "and her?"; READ-1, the lead 12-25)
        const q = host.platforms.find((z) => p.x > z.x - 20 && p.x < z.x + z.width + 20 && Math.abs(z.y - p.y) < 12);
        if (q && this.looksFor > (this.petals ? FRIEND.goes : FRIEND.soon)) { this.parting = null; this.along(P, q); }
      }
      if (P.mode === 'looks' && P.t > 0.5 && P.t - dt <= 0.5) this.said = { text: LAST_SORRY, t: -0.3 }; // (gone before she flies up through it)
      if (P.mode === 'gone') this.parting = null;
    }
    const R = this.round;
    if (R && R.m.mode !== 'friend') this.round = null; // (he has gone back, and she with him)
    else if (R && O) {
      this.circles(R, dt);
      if (R.has) { p.jumpsLeft = this.second.jumps(host); p.isDoubleJumping = false; p.vx = R.m.vx; p.vy = -110; const w = O.at.r + FRIEND.off; BOX.x0 = Math.min(p.x - 40, O.x - w - 50); BOX.x1 = O.x + w + 50; BOX.y0 = O.y - w - 50; BOX.y1 = Math.max(p.y + 14, O.y + w + 40); host.frame({ ...BOX, wide: 2, rate: 4 }); host.focus(BOX); }
    }
    for (const m of this.moths) {
      if (m.mode === 'friend') continue;
      const was = m.mode, spring = this.sprung[this.moths.indexOf(m)];
      stepMoth(m, dt, soon, p.x);
      if (m !== this.on && m.mode !== 'shut' && m.mode !== 'bud') roundRock(m, host.platforms);
      const wide = this.wide[this.moths.indexOf(m)];
      for (let k = 0; k < wide.length; k++) { const goal = budOpens(m, k); wide[k] = goal > wide[k] ? Math.min(goal, wide[k] + 5 * dt) : Math.max(goal, wide[k] - 6 * dt); }
      for (let k = 0; k < spring.length; k++) spring[k] += dt;
      if (was !== m.mode && m.mode === 'bud') { spring[m.bud] = 0; sound.playBounce(); }
      if (m === this.moths[this.last] && m !== this.on && !['wait', 'home', 'gone', 'away'].includes(m.mode) && Math.abs(m.x - p.x) < host.view.w) { BOX.x0 = Math.min(p.x - 40, m.x - 76); BOX.x1 = Math.max(p.x + 40, m.x + 76); BOX.y0 = Math.min(p.y - (flat ? 74 : 90), m.y - 40); BOX.y1 = Math.max(p.y, m.y + 40);
        // (and the flower that comes next, if it is the one she turns her back before)
        const b = m.row.enough && m.kicks + 1 >= m.row.enough ? m.row.buds.find((q, k) => q.stays && !m.spent[k]) : undefined; if (b && Math.abs(b.x - p.x) < 420) { BOX.x0 = Math.min(BOX.x0, b.x - 70); BOX.x1 = Math.max(BOX.x1, b.x + 70); BOX.y1 = Math.max(BOX.y1, b.y + (flat ? 50 : 96)); }
        if (!p.grounded) { host.focus(BOX); host.frame(flat ? { ...BOX, wide: LOOK.flat } : BOX); } }
    }
    for (const g of this.got) for (let k = 0; k < g.length; k++) if (g[k] > 0) g[k] += dt;
    const S = this.stand;
    if (S) {
      S.t += dt; if (S.t > SHUT.waits && !this.told) { this.told = true; host.say?.(SHUT_SAYS); }
      p.jumpsLeft = this.second.jumps(host); p.isDoubleJumping = false; p.vx = 0; p.vy = -110;
      const b = S.m.row.buds[S.m.bud];
      BOX.x0 = b.x - 130; BOX.x1 = b.x + 150; BOX.y0 = S.m.row.lift && S.t < SHUT.shows ? Math.min(b.y - 330, S.m.row.lift.y - 70) : b.y - 330; BOX.y1 = b.y + 60; host.focus(BOX); host.frame({ ...BOX, wide: 1.7, rate: 3 }); // (the cliff's top is shown him first, then the view comes back to him: DIRECT-55)
    }
    if (this.edge) { p.jumpsLeft = 0; p.vx = 0; p.vy = -110; }
    // (the flower beside her: whole in the picture, sideways too, as long as she has him before it)
    { const m = this.on, b = m && m.mode === 'held' ? m.row.buds.find((q, k) => q.stays && !m.spent[k] && q.x > p.x - 90 && q.x < p.x + 420) : undefined; if (m && b && m.row.enough && m.kicks + 1 >= m.row.enough) { BOX.x0 = Math.min(p.x - 60, b.x - 70); BOX.x1 = Math.max(p.x + 60, b.x + 70); BOX.y0 = m.y - (flat ? 36 : 50); BOX.y1 = b.y + (flat ? 50 : 96); host.frame({ ...BOX, wide: flat ? LOOK.flat : 1.5, rate: 5 }); host.focus(BOX); } }
    // (up into the open sky with her: him, her, and the sky they rise into)
    if (this.on?.mode === 'lifts' && this.on.row.lift?.sky && this.on.y < this.on.row.lift.y + 60) { const q = this.on; BOX.x0 = q.x - 190; BOX.x1 = q.x + 190; BOX.y0 = q.y - (q.crest ? 60 : flat ? 215 : 130); BOX.y1 = p.y + (q.crest ? 90 : 24); host.frame({ ...BOX, wide: flat ? LOOK.flat : 1.3, rate: 3 }); host.focus(BOX); }
    if (this.on) { p.jumpsLeft = this.on.mode === 'lifts' ? 0 : this.litNow() >= 0 || this.on.row.x1 + 40 - p.x < THERE + 20 ? 1 /* (over a lit flower no push is wrong, nor right before the far ledge) */ : this.second.jumps(host); p.isDoubleJumping = false; p.vx = this.on.vx; p.vy = -110; } // (not falling: his leaf stays shut, glide.ts)
  }
  /** THE WAY OUT: on under the stars, his thumb swinging him to and fro; down on the last bank; the little one looks at him once more; and off they fly */
  private goesHome(O: NonNullable<MothPiece['moon']>, to: { x: number; y: number }, dt: number, host: PieceHost) {
    const p = host.player, W = this.way, R = this.round, m = R?.m, hang = O.at.r * 0.66 + 74;
    if (Number.isNaN(W.x)) { W.x = O.x; W.y = O.y; }
    if (!this.home) {
      const s = Math.min(1, (O.t - GREAT.flies) / HOME.flies), e = s * s * (3 - 2 * s);
      O.x = W.x + (to.x - W.x) * e; O.y = W.y + (to.y - hang - W.y) * e - HOME.over * Math.sin(Math.PI * s) + 12 * Math.sin(O.t * GREAT.beat) * Math.sin(Math.PI * s);
      W.sway += ((host.steer ?? 0) * HOME.swing * Math.min(1, 6 * (1 - s)) - W.sway) * Math.min(1, HOME.by * dt); if (host.steer) p.facing = host.steer;
      if (R) this.circles(R, dt);
      p.jumpsLeft = 0; p.vx = 0; p.vy = -110;
      const wide = O.at.r * 2.35; BOX.x0 = O.x - wide; BOX.x1 = O.x + wide + 80; BOX.y0 = O.y - O.at.r - 60; BOX.y1 = Math.max(p.y + 30, s > 0.6 ? to.y + 50 : 0); host.frame({ ...BOX, wide: 2 }); host.focus(BOX); host.show();
      if (s >= 1) { W.down = 0; O.ox = O.oy = 0; p.x = to.x; p.y = to.y - 3; p.vx = 0; p.vy = 60; p.facing = 1; p.jumpsLeft = 2; this.said = { text: 'Thank you!', t: -0.35 }; this.log.push({ t: host.t, what: 'home', x: to.x, y: to.y }); sound.playKnock(); }
      return;
    }
    W.down += dt; const off = Math.max(0, W.down - HOME.stays);
    if (off < 6) { O.x += (90 + HOME.off * off) * Math.min(1, off * 2) * dt; O.y -= (Math.min(60, 60 * W.down) + HOME.off * 0.9 * off) * dt; }
    if (R && m) {
      // (she comes down to his face, and then she is with the great one)
      if (off <= 0) { const tx = p.x + 88, ty = p.y - 96 + 5 * Math.sin(O.t * 3), k = Math.min(1, 5 * dt); m.x += (tx - m.x) * k; m.y += (ty - m.y) * k; m.vx = m.vy = 0; m.mood = 0; R.a = NaN; m.t += dt; } else if (off < 6) { m.x += (O.x - O.at.r - 60 - m.x) * Math.min(1, 1.6 * off * dt * 3); m.y += (O.y + 40 - m.y) * Math.min(1, 1.6 * off * dt * 3); m.vx = 160; }
    }
    if (off < 1) { BOX.x0 = p.x - 60; BOX.x1 = p.x + 260; BOX.y0 = Math.min(p.y - 120, O.y - O.at.r - 40); BOX.y1 = p.y + 40; host.frame({ ...BOX, wide: 1.9, rate: 3 }); }
  }
  /** from now on she is with him: by the edge of the bank before the moon; low enough for his hands only if he has every petal */
  private along(m: Moth, q: { x: number; y: number; width: number }) { m.mode = 'friend'; m.t = 0; m.kicks = 0; m.mood = this.friend ? 0 : 0.45; this.round = { m, x: q.x + q.width - 20, y: q.y - (this.friend ? 128 : FRIEND.high), a: NaN, from: 0, has: false, rides: this.friend, ox: 0, oy: 0 }; }
  /** she waits by the edge; with him she flies to the near side of the great moon, and round it; and once he is on it, round them both */
  private circles(R: NonNullable<MothPiece['round']>, dt: number) {
    const m = R.m, O = this.moon!, w = O.at.r + FRIEND.off, w1 = (Math.PI * 2) / FRIEND.round;
    m.t += dt; if (O.t >= 0 && !m.glad) m.mood = Math.max(0, (m.mood ?? 0) - 0.5 * dt); // (the greatest light of all)
    if (Number.isNaN(R.a) && (R.has || O.t >= 0)) {
      const tx = O.x - w, ty = O.y, d = Math.hypot(tx - m.x, ty - m.y), by = FRIEND.pace * dt * (O.t >= 0 ? 2 : 1);
      if (d <= by) { R.a = Math.PI; R.from = R.a; } else { m.vx = ((tx - m.x) / d) * FRIEND.pace; m.vy = ((ty - m.y) / d) * FRIEND.pace; m.x += ((tx - m.x) / d) * by; m.y += ((ty - m.y) / d) * by; }
    } else if (!Number.isNaN(R.a)) {
      R.a += w1 * dt; m.vx = -Math.sin(R.a) * w * w1; m.vy = Math.cos(R.a) * w * w1; m.x = O.x + Math.cos(R.a) * w; m.y = O.y + Math.sin(R.a) * w;
    } else { const dx = R.x - m.x, dy = R.y + 5 * Math.sin(m.t * 3) - m.y, d = Math.hypot(dx, dy), by = Math.min(d, FRIEND.pace * dt); if (d > 0.1) { m.x += (dx / d) * by; m.y += (dy / d) * by; } m.vx = m.vy = 0; }
  }
  /** he walks toward a gap: she is in the picture long before its edge; and one gap is shown, once: the view eases out and back, sideways to all of it, upright to its first flowers, and he is plain in it all the while */
  private approach(dt: number, host: PieceHost) {
    const p = host.player, usual = (this.usual = Math.min(this.usual, host.view.w));
    this.moths.forEach((q, i) => {
      const r = q.row, from = r.x - p.x, all = LOOK.out + LOOK.hold + LOOK.back;
      if ((q.mode !== 'wait' && q.mode !== 'home') || from < 0 || from > LOOK.ahead) return;
      if (r.shows && from < LOOK.from && this.looked[i] < all && (this.looked[i] > 0 || Math.abs(p.vx) > 60)) {
        const t = (this.looked[i] += dt), u = Math.max(0, Math.min(1, t < LOOK.out ? t / LOOK.out : 1 - (t - LOOK.out - LOOK.hold) / LOOK.back)), k = u * u * (3 - 2 * u);
        const up = host.view.h > host.view.w, most = up ? LOOK.upright : LOOK.wide;
        BOX.x0 = p.x - 24; BOX.x1 = up ? Math.min(r.x1 + 130, p.x + usual * LOOK.upright - 90) : r.x1 + 130; BOX.y0 = r.y - 60; BOX.y1 = p.y + 40;
        const wide = up ? 1 + (most - 1) * k : LOOK.near + (most - LOOK.near) * k;
        host.frame({ ...BOX, wide, rate: 14 });
      } else { BOX.x0 = p.x - 50; BOX.x1 = r.x + 84; BOX.y0 = Math.min(r.y - 50, p.y - 90); BOX.y1 = p.y + 40; host.frame({ ...BOX, wide: host.view.h > host.view.w ? LOOK.nearUp : LOOK.near, rate: 5 }); }
    });
    // (the look is over: a thumb still down moves him again by itself. Only a loss takes the old thumb away; the lead, 12-25)
  }
  /** after the engine's own step: he hangs where she is; or he has kicked; or his hands close */
  places(host: PieceHost): boolean {
    const was = this.lastY, placed = this.put(host, was);
    this.lastY = host.player.y;
    return placed;
  }
  private put(host: PieceHost, was: number): boolean {
    const p = host.player, m = this.on, O = this.moon;
    if (this.home) return false;
    if (this.stand) {
      const M = this.stand.m, b = M.row.buds[M.bud];
      if (p.isDoubleJumping && p.jumpsLeft === 0) {
        // (his flick: the bud bursts, and she is out)
        this.stand = null; this.sprung[this.moths.indexOf(M)][M.bud] = 0; burstMoth(M);
        host.toss?.(SHUT.hop, 0);
        this.log.push({ t: host.t, what: 'burst', x: p.x, y: p.y }); sound.playBounce();
        return false;
      }
      p.x += (b.x - p.x) * 0.25; p.y = b.y - SHUT.top - 26 * wobble(this.stand.t) - 5 * Math.abs(Math.sin(this.stand.t * 9)) * Math.exp(-this.stand.t); p.vx = p.vy = 0;
      return true;
    }
    if (!m && !p.grounded) for (const M of this.moths) {
      const b = M.row.buds[M.bud];
      // (he comes down on the bud that has her)
      if (M.mode === 'shut' && p.vy > -60 && Math.abs(p.x - b.x) < SHUT.half && p.y >= b.y - SHUT.top && was <= b.y - SHUT.top + 14) { this.stand = { m: M, t: 0 }; this.second.took(host); p.y = b.y - SHUT.top; p.vx = p.vy = 0; this.log.push({ t: host.t, what: 'stand', x: p.x, y: p.y }); sound.playKnock(); return true; }
      if (M.mode === 'bursts') {
        // (up past him, and this time it is her feet that close)
        p.jumpsLeft = 0; p.vx = 0;
        if (M.y + MOTH.hang > p.y) return false;
        liftHim(M); this.swung = 0; this.on = M; this.ox = p.x - M.x; this.oy = p.y - MOTH.hang - M.y;
        this.log.push({ t: host.t, what: 'lift', x: p.x, y: p.y }); sound.playKnock();
        return true;
      }
    }
    if (m?.mode === 'lifts') {
      // (his thumb swings them both: his hand is on her all the way)
      { const U = m.row.lift!, sky = !!U.sky && m.y <= U.y - MOTH.hang, s = m.y > U.y - MOTH.hang || (sky && !m.crest) ? host.steer ?? 0 : 0, by = (s * (sky ? SHUT.sky.swing : SHUT.swing) - this.swung) * Math.min(1, (sky ? SHUT.sky.by : SHUT.by) / 30); this.swung += by; m.x += by; this.ox *= 0.6; m.lean = (m.lean ?? 0) + (s * (U.sky ? SHUT.sky.lean : 0) - (m.lean ?? 0)) * 0.16; if (U.sky) this.ox -= (m.lean ?? 0) * 7; } this.oy *= 0.7;
      p.x = m.x + this.ox; p.y = m.y + MOTH.hang + this.oy - Math.abs(this.ox) * 0.16; p.vx = m.vx; p.vy = 0;
      if (host.steer) p.facing = host.steer;
      const G = this.got[this.moths.indexOf(m)];
      m.row.lift!.petals.forEach((q, k) => { if (!G[k] && Math.hypot(q.x - p.x, q.y - (p.y - 50)) < SHUT.petal) { G[k] = 0.01; host.petal?.(q.x, q.y, G.filter((z) => z > 0).length); } });
      if (setsDown(m)) { this.on = null; m.lean = 0; p.vx = 0; p.vy = 60; p.facing = 1; this.log.push({ t: host.t, what: 'down', x: p.x, y: p.y }); }
      return true;
    }
    const R = this.round;
    if (R && O && !(O.t >= 0)) {
      if (R.has) {
        const top = !Number.isNaN(R.a) && R.a - R.from >= FRIEND.turns * Math.PI * 2, off = p.isDoubleJumping && p.jumpsLeft === 0;
        R.ox *= 0.7; R.oy *= 0.7; p.x = R.m.x + R.ox; p.y = R.m.y + MOTH.hang + R.oy; p.vx = R.m.vx; p.vy = 0; p.grounded = false;
        // (over the top she sets him on it; and if he lets go of her before, it has him as well: nobody falls here)
        if (top || off) { R.has = false; O.t = 0; O.ox = p.x - O.x; O.oy = p.y - O.y; this.log.push({ t: host.t, what: 'moon', x: p.x, y: p.y }); sound.playKnock(); }
        return true;
      }
      if (R.rides && Number.isNaN(R.a) && Math.abs(p.x - R.m.x) < FRIEND.near && Math.abs(p.y - MOTH.hang - R.m.y) < 80 && Math.hypot(R.x - R.m.x, R.y - R.m.y) < 12) { R.has = true; this.second.took(host); R.ox = p.x - R.m.x; R.oy = p.y - MOTH.hang - R.m.y; p.jumpsLeft = 1; p.isDoubleJumping = false; p.vy = 0; this.log.push({ t: host.t, what: 'take', x: p.x, y: p.y }); sound.playKnock(); return true; }
    }
    if (O && !m) {
      if (O.t >= 0) { const k = Math.exp(-0.2); O.ox *= k; O.oy = O.oy * k + (O.at.r * 0.66 + 74) * (1 - k); p.x = this.stays?.x ?? O.x + O.ox + this.way.sway; p.y = this.stays?.y ?? O.y + O.oy - Math.abs(this.way.sway) * 0.18; p.vx = 0; p.vy = 0; return true; }
      // (whoever touches it holds it, with his paws up, his body or his feet: nobody falls past the moon with his face on it, READ-1)
      if (!p.grounded && [18, 62, 112].some((h) => Math.hypot(p.x - O.x, p.y - h - O.y) < O.at.r + GREAT.near)) { O.t = 0; O.ox = p.x - O.x; O.oy = p.y - O.y; this.log.push({ t: host.t, what: 'moon', x: p.x, y: p.y }); sound.playKnock(); return true; }
    }
    if (this.edge) {
      // (up over it: first his arms, then his feet on top)
      const E = this.edge, u = Math.max(0, Math.min(1, (E.t - PAWS.holds) / (PAWS.up - PAWS.holds))), up = 1 - (1 - u) * (1 - u), on = Math.max(0, (u - 0.55) / 0.45);
      p.x = E.x0 + (E.x - E.x0) * on; p.y = E.y0 + (E.y - E.y0) * up; p.vx = 0; p.vy = 0; p.facing = 1;
      if (u >= 1) { p.y = E.y - 3; p.vy = 60; this.edge = null; }
      return true;
    }
    if (!p.grounded && p.vy > -40 && !(host.steer && host.steer < 0)) {
      const feet = m ? this.feet : p.y, q = host.platforms.find((z) => !z.broken && z.height >= 50 && p.x > z.x - PAWS.near && p.x < z.x + 6 && feet > z.y + 2 && feet < z.y + PAWS.deep);
      if (q) {
        this.on = null; if (m) { m.kicks = 0; restMoth(m); }
        this.edge = { t: 0, x0: q.x - 16, y0: p.y, x: q.x + 26, y: q.y }; p.x = q.x - 16; p.vx = 0; p.vy = 0;
        this.log.push({ t: host.t, what: 'edge', x: p.x, y: p.y }); sound.playKnock();
        return true;
      }
    }
    if (m) {
      if (p.grounded) { this.on = null; sendHome(m); return false; }
      // (who only hangs on is not carried off under the banks for ever: so deep his hands let go, and it is a fall as any other; DIRECT-64)
      if (m.y > m.row.y + FREE.deep) { this.on = null; this.slid = true; restMoth(m); this.log.push({ t: host.t, what: 'slid', x: p.x, y: p.y }); return false; }
      if (p.isDoubleJumping && p.jumpsLeft === 0) {
        const steer = host.steer ?? 0;
        this.on = null;
        const seen = this.lit.ago < SEEN && !m.spent[this.lit.bud] ? this.lit.bud : -1; kickMoth(m); if (m.bud < 0 && seen >= 0) m.bud = seen; this.lit.ago = 9;
        host.toss?.(MOTH.up, steer ? steer * MOTH.over : m.vx);
        this.said = { text: SAYS[Math.min(SAYS.length - 1, m.kicks - 1)], t: 0 };
        this.log.push({ t: host.t, what: 'kick', x: p.x, y: p.y });
        sound.playKnock();
        return false;
      }
      const k = Math.exp(-MOTH.swing / 30);
      this.ox *= k; this.oy *= k;
      const x = m.x + this.ox, y = m.y + MOTH.hang + this.oy, was = this.feet;
      for (const q of host.platforms) {
        if (q.broken || x < q.x - 18 || x > q.x + q.width + 18) continue;
        // (his feet come down on a floor: he lets go and stands)
        if (y >= q.y - 2 && was <= q.y + 14) { this.on = null; p.x = x; p.y = q.y - 3; p.vx = m.vx; p.vy = 60; m.kicks = 0; restMoth(m); return false; }
        // (a wall: she beats against it, and carries him no further that way)
        if (y > q.y && y - 60 < q.y + q.height) { const left = x < q.x + q.width / 2;
          // (too deep under the lip for his paws: he slides off her, and it is over at once: never hanging there with nothing to do)
          if (left) { this.on = null; this.slid = true; restMoth(m); m.vx = -260; m.vy = -60; m.bump = 0.5; this.said = { text: BUMP, t: 0.2 }; sound.playKnock(); p.x = q.x - 18; p.y = y; p.vx = 0; p.vy = 200; this.log.push({ t: host.t, what: 'slid', x: p.x, y }); return true; }
          m.x = (left ? q.x - 18 : q.x + q.width + 18) - this.ox; m.vx = 0;
            // (she has flown him back against the rock he came from: they bump, and she turns)
            turnMoth(m); this.said = { text: BUMP, t: 0.2 }; sound.playKnock(); }
      }
      this.feet = y;
      p.x = m.x + this.ox; p.y = y; p.vx = m.vx; p.vy = 0;
      return true;
    }
    if (this.slid || p.grounded || p.climbing || p.hanging || p.isVineSwinging) return false;
    for (const q of this.moths) if (mothTaken(q, p.x, p.y, this.soon) && !this.there(host, q)) {
      takeMoth(q, p.vx, p.vy);
      this.ox = p.x - q.x; this.oy = p.y - MOTH.hang - q.y; this.feet = p.y;
      this.on = q;
      this.said = null; // (it would stand across her face)
      if (this.last !== this.moths.indexOf(q)) { this.last = this.moths.indexOf(q); this.misses = 0; }
      this.flew = true; this.second.took(host);
      p.jumpsLeft = 1; p.isDoubleJumping = false; p.vy = 0;
      this.log.push({ t: host.t, what: 'take', x: p.x, y: p.y });
      sound.playKnock();
      return true;
    }
    return false;
  }
  /** the far ledge is right before him, and he is high enough for it: his hands are for that, or she turns round with him an arm's length from it */
  private there(host: PieceHost, m: Moth): boolean { const p = host.player, far = m.row.x1 + 40; if (far - p.x > THERE || p.vx < -20 || p.x > far + 60) return false; const q = host.platforms.find((z) => !z.broken && z.height >= 50 && Math.abs(z.x - far) < 14); return !!q && p.y < q.y + PAWS.deep - 8; }
  respawn() { this.round = null; this.looksFor = 0; this.on = null; this.stand = null; this.edge = null; this.slid = false; for (const m of this.moths) sendHome(m); this.fresh.setBack(); }

  drawHero(ctx: CanvasRenderingContext2D, host: PieceHost): boolean {
    if (this.stand) { drawHeroSloth(ctx, { ...host.player, grounded: true, hanging: false, vx: 0, vy: 0 }, host.t); return true; }
    if (!this.on && !this.edge && !this.round?.has && !(this.moon && this.moon.t >= 0 && !this.home)) return false;
    if (this.on?.lean) { const m = this.on; ctx.save(); ctx.translate(m.x, m.y); ctx.rotate(m.lean! * 0.8); ctx.translate(-m.x, -m.y); drawHeroSloth(ctx, { ...host.player, x: m.x, y: m.y + MOTH.hang, hanging: true, grounded: false }, host.t); ctx.restore(); return true; }
    drawHeroSloth(ctx, { ...host.player, ...(this.stays && this.moon ? { x: this.moon.x + this.moon.ox, y: this.moon.y + this.moon.oy } : {}), hanging: true, grounded: false }, host.t);
    return true;
  }
  draw(ctx: CanvasRenderingContext2D, layer: PieceLayer, host: PieceHost) {
    if (layer === 'world') { if (this.moon) drawGreat(ctx, this.moon, host); for (const m of this.moths) if (m.row.buds.length) { const q = host.platforms.find((z) => z.height >= 120 && Math.abs(z.x - m.row.x1 - 40) < 14); if (q) drawRoot(ctx, q.x, q.y); } for (let i = 0; i < this.moths.length; i++) { const m = this.moths[i], over = m === this.on ? budUnder(m) : -1; m.row.buds.forEach((b, k) => drawBud(ctx, b, m.spent[k], over === k && !!b.tells, (m.mode === 'drop' && m.bud === k) ? 1 : over === k ? Math.max(0.8, this.wide[i][k]) : Math.min(OPENING, this.wide[i][k]), this.sprung[i][k], host.t, m.mode === 'shut' && m.bud === k ? { t: m.t, up: this.stand ? wobble(this.stand.t) : 0 } : null)); m.row.lift?.petals.forEach((q, k) => drawPetal(ctx, q.x, q.y, this.got[i][k], host.t + k)); if (m.mode !== 'shut' && !this.quiet) drawMoth(ctx, m, host.t, m === this.on || !!this.round?.has && this.round.m === m, host.player.x); } return; }
    if (this.said) sayWords(ctx, this.said, host, this.home ? { x: host.player.x - 34, y: host.player.y - 86 } /* (never on the great one's eyes) */ : overHer(host, this.moths[this.last]));
  }
}
/** over his head; and over hers too, as long as they are together: never across her face */
export function overHer(host: PieceHost, m: Moth): { x: number; y: number } { const p = host.player, near = Math.max(0, Math.min(1, (170 - Math.abs(p.x - m.x)) / 60)), y = p.y - 104, top = Math.min(y, m.y - 58); return { x: p.x, y: y + (top - y) * near }; }
/** gray: a young root at the edge of a bank, for his hand on the way up */
function drawRoot(ctx: CanvasRenderingContext2D, x: number, y: number): void { ctx.save(); ctx.translate(x, y); ctx.strokeStyle = '#6f7a6a'; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(34, 4); ctx.quadraticCurveTo(4, -8, -8, -40); ctx.quadraticCurveTo(-14, -66, -2, -86); ctx.moveTo(6, 2); ctx.quadraticCurveTo(-16, 6, -14, 46); if (mothReady()) stalk(ctx, 9, true); else ctx.stroke(); ctx.restore(); }

/** what he says to her, over his head, 1 s */
export function sayWords(ctx: CanvasRenderingContext2D, s: { text: string; t: number }, host: PieceHost, over = { x: host.player.x, y: host.player.y - 104 }): void {
  ctx.save();
  ctx.globalAlpha = Math.min(1, (1 - s.t) * 3);
  ctx.font = "700 20px 'Outfit', sans-serif";
  ctx.textAlign = 'center';
  ctx.lineWidth = 5; ctx.strokeStyle = '#fffbe8'; ctx.fillStyle = '#26262b';
  // (over his head, and never past the edge of the picture)
  const v = host.view, half = ctx.measureText(s.text).width / 2 + 8, x = Math.max(v.x + half, Math.min(v.x + v.w - half, over.x)), y = over.y - 16 * s.t;
  ctx.strokeText(s.text, x, y);
  ctx.fillText(s.text, x, y);
  ctx.restore();
}
/** he waits on the bud: it pushes upward by itself, 0..1 */
const wobble = (t: number): number => { const u = t - SHUT.waits; return u < 0 ? 0 : Math.max(0, Math.sin(Math.min(1, (u % SHUT.again) / 0.5) * Math.PI)); };
/** gray: a petal that hangs in the air; caught, it is gone */
export function drawPetal(ctx: CanvasRenderingContext2D, x: number, y: number, got: number, t: number, big = 1): void {
  if (got > 0.25) return;
  ctx.save(); ctx.translate(x, y + 3 * Math.sin(t * 2.2)); ctx.scale(big, big); ctx.rotate(0.5 + 0.2 * Math.sin(t * 1.7)); ctx.globalAlpha = got ? 1 - got * 4 : 1; if (got) ctx.scale(1 + got * 3, 1 + got * 3);
  if (mothReady()) { ctx.translate(0, 13); mothPic(ctx, 'petal-his', 0.5); ctx.restore(); return; }
  ctx.fillStyle = '#f3c6d3'; ctx.strokeStyle = '#55555c'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(0, 13); ctx.quadraticCurveTo(-14, 0, 0, -14); ctx.quadraticCurveTo(14, 0, 0, 13); ctx.fill(); ctx.stroke(); ctx.restore();
}
/** gray: the bud that has her: shut and fat, it bulges where she pushes, this side and that, and scribbles come out of it. `up`: it pushes upward */
function drawShut(ctx: CanvasRenderingContext2D, b: BudRow, t: number, up: number): void {
  const beat = t / 0.34, k = Math.floor(beat), u = beat - k, side = k % 2 ? 1 : -1, push = Math.sin(Math.min(1, u * 1.4) * Math.PI) * (t < 0.1 ? t * 10 : 1);
  ctx.save(); ctx.translate(b.x, b.y);
  const paint = mothReady();
  ctx.strokeStyle = '#6f7a6a'; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 34); ctx.quadraticCurveTo(-26, 200, 6, 620); if (paint) for (let k = 1; k < 5; k++) ctx.quadraticCurveTo(k % 2 ? 40 : -26, 200 + 620 * k, 6, 620 + 620 * k); /* (it stands deep down there, under every picture) */ if (paint) stalk(ctx); else ctx.stroke();
  ctx.translate(0, 36); ctx.rotate(0.05 * side * push); ctx.scale(1 + 0.06 * push - 0.1 * up, 1 + 0.36 * up);
  ctx.fillStyle = '#e6e1ee'; ctx.strokeStyle = '#55555c'; ctx.lineWidth = 3;
  if (paint) { ctx.save(); ctx.translate(side * 38, -34 - 8 * (k % 3)); ctx.scale((12 + 16 * push) / 17, (15 + 5 * push) / 15); mothPic(ctx, 'bulge'); ctx.restore(); mothPic(ctx, 'shut'); mothPic(ctx, 'cup'); } else {
  ctx.beginPath(); ctx.ellipse(side * 36, -34 - 8 * (k % 3), 12 + 16 * push, 15 + 5 * push, 0, 0, 7); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, 2); ctx.bezierCurveTo(-62, -4, -52, -66, 0, -72); ctx.bezierCurveTo(52, -66, 62, -4, 0, 2); ctx.fill(); ctx.stroke();
  for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * 4, 0); ctx.quadraticCurveTo(s * 30, -36, 0, -71); ctx.stroke(); }
  }
  // (what she says in there)
  ctx.strokeStyle = '#fffbe8'; ctx.lineWidth = 3.5; ctx.lineJoin = 'round'; ctx.globalAlpha = push;
  ctx.beginPath(); for (let i = 0; i < 6; i++) { const x = side * (62 + i * 6), y = -46 - 8 * (k % 3) + (i % 2 ? -8 : 6); if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); } ctx.stroke();
  // (upward: there)
  if (up > 0) { ctx.globalAlpha = up; for (const s of [-1, 0, 1]) { ctx.beginPath(); ctx.moveTo(s * 46, -92 - (s ? 0 : 60)); ctx.lineTo(s * 52, -116 - (s ? 0 : 60)); ctx.stroke(); } }
  ctx.restore();
}
/** gray: a round bud on a stalk. Ready it is pale and a little open; it opens as she comes near, and is wide when a kick is right (`light`: a beam too, where he learns it); it has thrown: shut, dark */
export function drawBud(ctx: CanvasRenderingContext2D, b: BudRow, spent: boolean, light: boolean, wide: number, since: number, t: number, inside: { t: number; up: number } | null): void {
  if (inside) return drawShut(ctx, b, inside.t, inside.up);
  const { x, y } = b, lean = b.on < 0 ? -0.5 : 0.12, give = since < 0.5 ? Math.sin(Math.min(1, since / BUD.holds) * Math.PI * 0.5) * Math.max(0, 1 - Math.max(0, since - BUD.holds) * 5) : 0, open = since < 0.45 ? 1 : spent ? 0 : 0.3 + 0.04 * Math.sin(t * 2 + x) * (1 - wide) + 0.7 * wide;
  ctx.save();
  ctx.translate(x, y + 16 * give);
  const big = (b.near ?? BUD.near) / BUD.near; if (big > 1) ctx.scale(big, 0.5 + big / 2);
  const paint = mothReady();
  ctx.strokeStyle = '#6f7a6a'; ctx.lineWidth = 9; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, 34); ctx.quadraticCurveTo(-26, 200, 6, 620); if (paint) for (let k = 1; k < 5; k++) ctx.quadraticCurveTo(k % 2 ? 40 : -26, 200 + 620 * k, 6, 620 + 620 * k); /* (it stands deep down there, under every picture) */ if (paint) stalk(ctx); else ctx.stroke();
  // (as bright as the lamps: 'now')
  if (!spent && wide > 0.35) { const k = (wide - 0.35) / 0.65, g = ctx.createRadialGradient(0, -14, 8, 0, -14, 150); g.addColorStop(0, `rgba(255,226,130,${0.55 * k})`); g.addColorStop(1, 'rgba(255,226,130,0)'); ctx.fillStyle = g; ctx.fillRect(-150, -164, 300, 300); }
  if (light) { if (paint) { const g = ctx.createLinearGradient(0, 4, 0, -330); g.addColorStop(0, 'rgba(255,246,214,0.24)'); g.addColorStop(1, 'rgba(255,246,214,0)'); ctx.fillStyle = g; } else ctx.fillStyle = 'rgba(255,246,214,0.16)'; ctx.beginPath(); ctx.moveTo(-30, 4); ctx.lineTo(30, 4); ctx.lineTo(BUD.near, -330); ctx.lineTo(-BUD.near, -330); ctx.closePath(); ctx.fill(); }
  // (it leans the way it throws)
  ctx.translate(0, 34); ctx.rotate(lean); ctx.translate(0, -34);
  if (paint) {
    // (five petals: one behind, two broad ones, two before them; and the cup they grow out of)
    const done = spent && open < 0.5;
    for (const [side, wide_] of [[0, 0], [-1, 1.0], [1, 1.0], [-1, 0.5], [1, 0.5]] as const) { ctx.save(); ctx.translate(0, 34); ctx.rotate(side * (0.16 + wide_ * open)); flowerPetal(ctx, !side || wide_ > 0.9, done, open); ctx.restore(); }
    ctx.translate(0, 36); mothPic(ctx, 'cup'); ctx.restore(); return;
  }
  for (const s of [-1, 1]) for (const far of [1, 0]) {
    ctx.save();
    ctx.translate(0, 34);
    ctx.rotate(s * (0.16 + (far ? 1.0 : 0.55) * open));
    ctx.fillStyle = spent && open < 0.5 ? '#6d6d78' : far ? '#cfc9dd' : open > 0.8 ? '#fff6dc' : '#e6e1ee';
    ctx.strokeStyle = '#55555c'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.ellipse(0, -24, 14, 30, 0, 0, 7); ctx.fill(); ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

/** gray: a fat body, two pairs of wings, a face that minds more each time */
export function drawMoth(ctx: CanvasRenderingContext2D, m: Moth, t: number, held: boolean, hisX: number): void {
  const some = !!m.wears && !m.glad && m.wears.t > FRIEND.each * m.wears.n + FRIEND.flies, cross = m.glad ? 0 : some ? 0.45 : m.mode === 'looks' ? Math.max(0.2, 1 - Math.max(0, m.t - 0.9)) : (m.mood ?? 0) + (1 - (m.mood ?? 0)) * Math.min(1, m.kicks / 3), back = sulks(m) || m.mode === 'away', busy = held ? (m.t > mothHolds(m) ? 34 : 22) : m.mode === 'back' ? 26 : 11, flap = Math.sin(t * busy), look = Math.sign(hisX - m.x) || 1;
  ctx.save();
  ctx.translate(m.x, m.y + (m.mode === 'wait' ? 5 * Math.sin(t * 2.4) : 0));
  if (m.bump > 0) { ctx.rotate(0.35 * Math.sin(m.bump * 40) * m.bump * 2); ctx.scale(0.88, 1.1); }
  ctx.rotate(m.mode === 'drop' ? 0.35 * Math.sin(m.t * 26) * Math.max(0, 1 - m.t) : Math.max(-0.2, Math.min(0.2, m.vx / 1200)) + (m.lean ?? 0));
  if (m.mode === 'bud') ctx.scale(1.16, 0.78); else if (m.mode === 'thrown' || m.mode === 'bursts') ctx.scale(0.9, 1.12);
  const paint = mothReady(), line = paint ? MOTH_INK : '#55555c';
  if (paint) mothWings(ctx, flap);
  else for (const s of [-1, 1]) {
    ctx.fillStyle = '#a9a9b4';
    ctx.beginPath(); ctx.ellipse(s * 40, -12 - 10 * flap, 34, 20 + 8 * flap, s * (-0.5 - 0.35 * flap), 0, 7); ctx.fill();
    ctx.fillStyle = '#bcbcc6';
    ctx.beginPath(); ctx.ellipse(s * 32, 8 - 5 * flap, 20, 13, s * 0.4, 0, 7); ctx.fill();
  }
  // (his petals: each comes in a small bow from his pouch, and stands up behind her head: never across her mouth, and no empty places to count; READ-1, the lead 12-25)
  if (m.wears) for (let k = 0; k < m.wears.n; k++) {
    const W = m.wears, u = Math.max(0, Math.min(1, (W.t - k * FRIEND.each) / FRIEND.flies)); if (u <= 0) continue;
    const v = u * u * (3 - 2 * u), a = -Math.PI / 2 + (W.n === 1 ? 0.86 /* (one alone is tucked in at the side: on top it was a horn) */ : (k - (W.n - 1) / 2) * 0.56), x = 44 * Math.cos(a), y = 41 * Math.sin(a), x0 = W.x - m.x, y0 = W.y - m.y;
    ctx.save(); ctx.translate(x0 + (x - x0) * v, y0 + (y - y0) * v - 46 * Math.sin(Math.PI * v)); ctx.rotate((1 - v) * 5 + a + Math.PI / 2);
    if (paint) { ctx.translate(0, 14); mothPic(ctx, 'petal-his', 0.66); ctx.restore(); continue; }
    ctx.fillStyle = '#f3c6d3'; ctx.strokeStyle = '#55555c'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(0, 13); ctx.quadraticCurveTo(-14, 0, 0, -14); ctx.quadraticCurveTo(14, 0, 0, 13); ctx.fill(); ctx.stroke(); ctx.restore();
  }
  if (paint) for (const s of [-1, 1]) { ctx.save(); ctx.translate(s * 9, held ? 23 : 19); mothPic(ctx, 'foot'); ctx.restore(); if (!back) { ctx.save(); ctx.scale(s, 1); ctx.translate(8, -21); ctx.rotate(-0.1 - 0.12 * flap + 0.5 * cross); mothPic(ctx, 'feeler', 1.25); ctx.restore(); } }
  ctx.fillStyle = '#f4efe2'; ctx.strokeStyle = line; ctx.lineWidth = 3;
  if (paint) mothPic(ctx, back ? 'back' : 'body', 0.98); else { ctx.beginPath(); ctx.ellipse(0, 0, 34, 28, 0, 0, 7); ctx.fill(); ctx.stroke(); }
  // (her feet: what he holds)
  if (!paint) { ctx.beginPath(); for (const s of [-1, 1]) { ctx.moveTo(s * 9, 26); ctx.lineTo(s * 9, held ? 40 : 35); } ctx.stroke(); }
  // (she has turned her back: the back of her head, and a tuft)
  if (back) {
    if (paint) { ctx.restore(); return; }
    ctx.beginPath(); for (const s of [-1, 0, 1]) { ctx.moveTo(s * 7, -20); ctx.quadraticCurveTo(s * 10 + 4, -32, s * 9 + 10, -36); } ctx.stroke();
    ctx.strokeStyle = '#c9c1ad'; for (const y of [-6, 4, 14]) { ctx.beginPath(); ctx.arc(0, y - 26, 34, 0.9, Math.PI - 0.9); ctx.stroke(); }
    ctx.restore();
    return;
  }
  const down = held ? 6 : some && m.mode === 'looks' && m.wears!.t < 1.75 ? 9 : 0;
  for (const s of [-1, 1]) {
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(s * 12, -5, 9, 10, 0, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#26262b'; ctx.beginPath(); ctx.arc(s * 12 + (held ? 0 : 3 * look), -5 + down * 0.6, paint ? 5 : 4, 0, 7); ctx.fill(); if (paint) { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(s * 12 + (held ? 0 : 3 * look) - 1.6, -6.8 + down * 0.6, 1.6, 0, 7); ctx.fill(); }
    // (her brows come down)
    ctx.beginPath(); ctx.moveTo(s * 23, -19 - 3 * (1 - cross)); ctx.lineTo(s * 4, -19 + 9 * cross); ctx.lineWidth = 4; ctx.stroke(); ctx.lineWidth = 3;
    if (!paint) { ctx.beginPath(); ctx.moveTo(s * 7, -26); ctx.quadraticCurveTo(s * 12, -44, s * 22, -46 + 3 * flap); ctx.stroke(); }
  }
  ctx.beginPath(); if (m.glad) ctx.arc(0, 8, 8, Math.PI * 0.15, Math.PI * 0.85); else ctx.arc(0, 15 + 4 * cross, 7, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
  ctx.restore();
}

/** gray: the moon, much too near. Hung on, it opens its eyes; then it has wings; and the real one stands behind, small */
function drawGreat(ctx: CanvasRenderingContext2D, O: NonNullable<MothPiece['moon']>, host: PieceHost): void {
  const r = O.at.r, t = Number.isNaN(O.t) ? -1 : O.t, v = host.view, eyes = Math.max(0, Math.min(1, (t - GREAT.eyes) / 0.35)), wings = Math.max(0, Math.min(1, (t - GREAT.wings) / 0.5)), flap = Math.sin(t * GREAT.beat);
  // (no other moon: she was the only one there; the lead, 12-25)
  ctx.save();
  ctx.translate(O.x, O.y + (t < 0 ? 0 : 3 * Math.sin(t * 7) * Math.max(0, 1 - t)));
  if (t < GREAT.wings) { const g = ctx.createRadialGradient(0, 0, r * 0.9, 0, 0, r * 1.8); g.addColorStop(0, 'rgba(251,246,228,0.32)'); g.addColorStop(1, 'rgba(251,246,228,0)'); ctx.fillStyle = g; ctx.fillRect(-2 * r, -2 * r, 4 * r, 4 * r); }
  if (mothReady('great')) { paintGreat(ctx, r, eyes, wings, flap); ctx.restore(); return; }
  if (wings > 0) for (const s of [-1, 1]) {
    ctx.save(); ctx.scale(s * wings, 1);
    ctx.fillStyle = '#b4b2c4'; ctx.strokeStyle = '#55555c'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.ellipse(r * 1.55, -r * (0.35 + 0.3 * flap), r * 1.15, r * (0.62 + 0.14 * flap), -0.45 - 0.3 * flap, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#c8c6d6';
    ctx.beginPath(); ctx.ellipse(r * 1.2, r * (0.45 - 0.12 * flap), r * 0.62, r * 0.42, 0.45, 0, 7); ctx.fill(); ctx.stroke();
    ctx.restore();
  }
  ctx.fillStyle = '#fbf6e4'; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill();
  // (what looked like the moon's own marks)
  ctx.fillStyle = '#ebe3c9'; for (const [x, y, q] of [[-0.5, 0.42, 0.16], [0.44, 0.5, 0.11], [0.1, -0.62, 0.13], [-0.66, -0.3, 0.09]] as const) { ctx.beginPath(); ctx.arc(x * r, y * r, q * r, 0, 7); ctx.fill(); }
  ctx.strokeStyle = '#6d6a5e'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  for (const s of [-1, 1]) {
    const x = s * r * 0.36, y = -r * 0.08, q = r * 0.2;
    // (shut they are two curved marks among the others)
    if (eyes <= 0) { ctx.globalAlpha = 0.13; ctx.beginPath(); ctx.arc(x, y, q * 0.8, 0.25, Math.PI - 0.25); ctx.stroke(); ctx.globalAlpha = 1; continue; }
    ctx.fillStyle = '#26262b'; ctx.beginPath(); ctx.ellipse(x, y, q, q * eyes, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x - q * 0.3, y - q * 0.35 * eyes, q * 0.26 * eyes, 0, 7); ctx.fill();
  }
  if (wings > 0) for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * r * 0.2, -r * 0.95); ctx.quadraticCurveTo(s * r * 0.3, -r * (1 + 0.5 * wings), s * r * 0.72, -r * (1 + 0.42 * wings)); ctx.stroke(); }
  ctx.restore();
}

export const MOTH_PIECE: PieceKind = { id: 'moth', start: (stage, host) => ((mothPaint.on = !stage.gray), stage.moths?.length && !stage.moths.some((r) => r.along || r.lamps || r.meets || r.quiet || r.fly) ? new MothPiece(host, stage.moths, stage.greatMoth) : null) };
