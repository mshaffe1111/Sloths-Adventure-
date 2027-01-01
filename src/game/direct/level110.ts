/**
 * 1-10, Venom Fang, World 1's guardian and the first one anybody meets: THE KNOT (design W8-PITCH-2, reference/design/v2/bosses-1-2.md; the lead 12-29; ENG-W6LIGHTS). Nobody is beaten in it: he is a snake on a leash, and the
 * leash is himself. The rule is knot.ts and knotRounds.ts, the picture knotArt.ts and knotPaint.ts, on the guardians' frame (guardian.ts). Three rooms of World 1's grove stand side by side, each with his hollow tree at its left.
 *   The boughs hang 120 up: he walks under them with his head clear, and two hops go 47 px over them. A stump stands at a bough's very end (round two's is walked past; 9 to 15 px: he comes up through the wood, and a nudge is enough, one thumb steering
 *   late): at 141 off a hand half a second late never got home (12-29).
 * THE WORDS: the builder's and W8-PITCH-2's, kept by the lead 12-29; three he had in the game already (storyBosses.ts 1).
 */
import { sound } from '../audio.ts';
import { warmDot } from '../dotSprite.ts';
import { GUARD, GUARDIANS, type GuardDoes, type GuardHim, type Guardian, type GuardianCast, type GuardianRow } from '../guardian.ts';
import { knotFaults, type KnotRow } from '../knot.ts';
import { drawAsk, drawBody, drawHead, drawHole, drawLoop, drawMarks, drawWood } from '../knotArt.ts';
import { warmGrove, warmKnot } from '../knotPaint.ts';
import { Felt, pulled, RoundHim, ThroughHim, UpHim, type KnotRound, type ThroughRow, type UpRow } from '../knotRounds.ts';
import type { FocusBox } from '../stagePiece.types.ts';
import type { DirectLayout, DirectLevel, Floor, Setting } from './lay.ts';

const F = 1000, WIDE = 620, /* (from tree to tree under 4 s, with nothing to do on the way: handMadePace.test.ts) */ X = [500, 1670, 2790] as const, W = X[2] + WIDE + 500;
export const KNOT_ROW: KnotRow & { start: number } = { x0: X[0], x1: X[0] + 600, floor: F, start: X[0] + 200, boughs: [{ x0: X[0] + 300, x1: X[0] + 541, y: F - 120, thick: 18 }], stumps: [{ x0: X[0] + 545, x1: X[0] + 600, up: 64, past: true }], hole: { x: X[0] + 26, y: F - 46 }, turns: { normal: 3, easy: 2 } };
/** (its stump is one he walks past: solid, a hop had to clear it on the way back under him, and one thumb was at it for 30 to 55 s; and broad and low, or who is a third of a second late has walked off it before he hops, 12-30)
 *  the low one to go round, and his own upstairs: no higher than sideways can show with Pokey 50 px (two good hops reach it; who comes so is put out again) */
export const UP_ROW: UpRow = { x0: X[1], x1: X[1] + WIDE, floor: F, start: X[1] + 110, boughs: [{ x0: X[1] + 334, x1: X[1] + 460, y: F - 120, thick: 18 }, { x0: X[1], x1: X[1] + 136, y: F - 240, thick: 24 }], stumps: [{ x0: X[1] + 464, x1: X[1] + 545, up: 64, past: true }], hole: { x: X[1] + 26, y: F - 178 }, turns: { normal: 1, easy: 1 } };
export const THROUGH_ROW: ThroughRow = { x0: X[2], x1: X[2] + WIDE, floor: F, start: X[2] + 110, bough: { x0: X[2] + 225, x1: X[2] + 455, y: F - 222, thick: 24 }, hole: { x: X[2] + 26, y: F - 254 }, loop: X[2] + 350, times: { normal: 2, easy: 1 }, gate: X[2] + 520 };
const room = (i: number) => ({ x0: X[i], x1: i ? X[i] + WIDE : KNOT_ROW.x1 });
export const KNOT_GUARD: GuardianRow = {
  cast: 'knot', name: 'Venom Fang', helpAgain: true, need: 2, won: 'SAME TIME TOMORROW?', seam: { secs: 1.6 }, gives: { misses: 12, secs: 75 },
  // (each on his own tree; from one to the next Pokey walks, in the light, Dot before him: the lead, 12-30. It was dark between them)
  rounds: [{ start: KNOT_ROW.start, floor: F, need: 3, easyNeed: 2 }, { start: UP_ROW.start, floor: F, comes: 'walks' }, { start: THROUGH_ROW.start, floor: F, comes: 'walks', need: 2, easyNeed: 1 }],
  words: [
    // (his key first, for who skipped the scene: the lead, 12-30)
    { when: 'opens', round: 0, who: 'Dot', text: 'He is only so long. Go round him.' }, { when: 'cue', cue: 'hit', cuts: true, text: 'Do you mind?' }, /* (at once, or it is no answer) */
    { when: 'opens', round: 0, text: 'Little branch. I will ssqueeze you.' }, { when: 'help', round: 0, who: 'Dot', text: 'Go round the log! He\'s only so long!' }, { when: 'free', round: 0, text: 'That was a warning.' }, { when: 'won', round: 0, text: 'I sstopped because I wanted to.' },
    { when: 'cue', cue: 'on', who: 'Dot', text: 'On to the next tree!' },
    { when: 'opens', round: 1, text: 'I live upstairs. You can\'t.' }, { when: 'cue', cue: 'out', round: 1, text: 'Out! Thiss iss my bedroom!' }, { when: 'cue', cue: 'up', round: 1, who: 'Dot', text: 'He\'s a bridge! Walk up him!' }, { when: 'help', round: 1, who: 'Dot', text: 'Once round him, then up!' }, { when: 'cue', cue: 'here', round: 1, text: '…Downstairs is nice too.' }, { when: 'cue', cue: 'tickles', round: 1, text: 'Sstop! It tickles!' },
    { when: 'opens', round: 2, text: 'I know this game. I stay here.' }, { when: 'cue', cue: 'vain', round: 2, text: 'Ha! I wasn\'t even looking!' }, { when: 'cue', cue: 'still', round: 2, who: 'Dot', text: 'Stand still. He\'ll come and look.' }, { when: 'cue', cue: 'nose', round: 2, text: 'A branch. With a nose?' }, { when: 'cue', cue: 'once', round: 2, text: 'That was only a loop.' }, { when: 'help', round: 2, who: 'Dot', text: 'Now go through his loop!' },
    { when: 'given', text: 'Oh. That was my own fault.' }, { when: 'cue', cue: 'knot', round: 2, text: 'If anyone asks, I tied myself in this knot on purpose.' }, { when: 'end', at: 2.6, text: 'Don\'t look at the collar. It itches…' }, { when: 'end', at: 6, text: 'You asked. Nobody asks.' }, { when: 'end', at: 8.8, text: 'Little branch?' }, /* (Pokey turns round; and what he wants to say stands on the card, once) */
  ],
  end: { moments: [[0.6, 'falls'], [2.6, 'itches'], [4.9, 'scratched'], [7, 'lifts']], lasts: 12 },
};
const now = (g: { round: unknown }) => g.round as KnotRound;
/** he is back in his hollow so soon (s), and Pokey on his way */ const PULLS = 1.1;
const WOODS: ReadonlyArray<{ boughs: KnotRow['boughs']; stumps: NonNullable<KnotRow['stumps']> }> = [{ boughs: KNOT_ROW.boughs, stumps: KNOT_ROW.stumps ?? [] }, { boughs: UP_ROW.boughs, stumps: UP_ROW.stumps ?? [] }, { boughs: [THROUGH_ROW.bough], stumps: [] }];
/** what is to be heard of it */
const NOISE: Record<string, () => void> = { turn: () => sound.playPuzzle('lift'), rears: () => sound.playWhoosh(), strikes: () => sound.playKnock(), gk: () => sound.playLog(), taut: () => sound.playKnock(), out: () => sound.playWhoosh(), vain: () => sound.playWhoosh(), back: () => sound.playWhoosh(), step: () => sound.playRoadStep(0), shies: () => sound.playWhoosh(), nose: () => sound.playRoadStep(4), falls: () => sound.playLand(1), scratched: () => sound.playRoadStep(7), lifts: () => sound.playExitChime() };
/** round the low bough and round again, for one who knows it: under it to the stump at its far end, up, and back over it; on the stump he finds his feet before he hops the other way */
const laps = (h: GuardHim, row: KnotRow): GuardDoes => {
  const B = row.boughs[0], S = row.stumps![0]; if (h.y < B.y + 6) return { goes: -1 }; if (h.y < F - S.up + 6 && h.x > B.x1 + (S.past ? 0 : 20)) return h.grounded ? { goes: -1, jump: h.vx < 60 } : { goes: h.facing < 0 ? -1 : 1 };
  if (!h.grounded) return { goes: h.x < B.x0 ? 0 : h.facing < 0 || (S.past && h.x > S.x1 + 8) ? -1 : 1 }; if (S.past && (h.x > S.x1 + 8 || (h.x > S.x0 && h.facing < 0))) return { goes: -1, jump: h.x < S.x1 + 70 }; /* (he has run past it: up from the other side) */ return { goes: 1, jump: h.x > S.x0 - 76 };
};
const partOf = (g: { round: unknown }) => (g.round as { part?: string }).part;
/** a line of hers is for these parts of the round; the help line, for the part it is said in */
const UNTIL: Record<string, readonly string[]> = { up: ['bears'], still: ['home'] };
/** the line of Dot's that stands now, and when it has done its work */
/** so long it stands at the least, while the round goes on (s, from when it is sent: she flies up with it first, and then a child has 2.5 to read it; it was 2.5 in all, and stood there for 1.4 to 1.9, 12-30) */ const STANDS = GUARD.reads.flies + GUARD.reads.hers;
/** how far he has come to the next tree, and how long no further */ const ways = new WeakMap<object, { i: number; x: number; t: number }>(), IDLES = 4;
const told = new WeakMap<object, { t: number; on: boolean; text: string; i: number; done: (g: Guardian) => boolean }>();
export const KNOT_CAST: GuardianCast = {
  /** (his hollow is on the left in all three rooms, and up there Pokey goes: "Walk up him!" stood in his way, 12-31) */ corner: 'right',
  rounds: (_row, easy) => { warmDot(); warmKnot(); warmGrove(); const felt = new Felt(); return [new RoundHim(KNOT_ROW, easy, felt), new UpHim(UP_ROW, easy, felt), new ThroughHim(THROUGH_ROW, easy, felt)]; },
  /** a tap is a blow: he answers it, once (knotRounds.ts Felt) */ fists: true,
  // (round three: the loop, and then the knot, are what one looks at: his words stand on the side where they are not)
  mouth: (g) => { const r = now(g), h = r.view.pts.at(-1)!, third = r instanceof ThroughHim, end = third && r.part === 'tied', free = !third || end ? -1 : h.x < THROUGH_ROW.loop ? -1 : 1, top = r instanceof RoundHim && r.view.head === 'gk' ? Math.min(h.y - 40, KNOT_ROW.boughs[0].y - 84) : third && !end ? h.y - 62 : h.y - 44;
    // (round one won: over all his loops, for they are what one wants to see. The end: always over him, or the bubble hops from side to side as he falls)
    return { x: h.x, y: end ? h.y - 48 : top, ...(end ? {} : { head: { x0: h.x - 34, x1: h.x + 34, y: h.y } }), ...(third ? { mid: h.x + (end ? 90 : 150) * free } : {}) }; },
  // (one tree, one picture, both ways up; the view never moves in it. The frame keeps 44 units of air on either side: upright that makes Pokey 50 px on a phone 390 wide. On the way to the next tree it goes with him)
  look: (g, p, v): FocusBox => ({ ...(g.part === 'walks' ? { x0: p.x - 230, x1: p.x + 298 } : { x0: X[g.i] + (g.i ? 45 : 35), x1: X[g.i] + (g.i ? 573 : 563) }), y0: F - [270, 314, 290][g.i], y1: F + 10, /* (sideways, as he is lifted, the ground sinks to the picture's foot: his line stands over him and right of the trunk; the lead, 12-30) */ /* (and while the level's board hangs there, or it hangs over Pokey) */ foot: v.w > v.h && (g.part === 'waits' || (now(g).view.weave && (now(g) as ThroughHim).act === 'lifts')) ? 0.93 : 0.7, still: 'both', wide: 2.2, rate: 3, /* (round two is as high as it is: nearer, the high bough were cut off) */ ...(g.i === 1 ? {} : { near: true as const }) }),
  draw(c, layer, host, g) {
    const r = now(g), i = g.i, walks = g.part === 'walks', back = walks ? Math.min(1, g.t / PULLS) : 1, was = walks ? pulled((g.rounds[i - 1] as KnotRound).view, back) : null; if (layer === 'world') { for (const n of r.noise.splice(0)) { NOISE[n]?.(); if (n === 'gk' || n === 'falls') host.shake(0.3); } }
    if (layer === 'back') { if (i) drawHole(c, was ?? { ...(g.rounds[i - 1] as KnotRound).view, coil: 0 }, F, host.view.y); drawHole(c, r.view, F, host.view.y); }
    else if (layer === 'world') { for (const k of i ? [i - 1, i] : [i]) drawWood(c, WOODS[k].boughs, WOODS[k].stumps, F, true); if (was && back < 1) { c.save(); c.globalAlpha = Math.min(1, (1 - back) * 8); drawBody(c, was, host.t); drawHead(c, was, host.t); c.restore(); } if (walks && back < 1) return; const v = r.felt.winces ? { ...r.view, head: 'winces' as const } : r.view; drawBody(c, v, host.t); drawLoop(c, v, false); /* (Pokey is before him, always to be seen) */ drawHead(c, v, host.t); }
    else if (layer === 'front') { /* (the near half of his ring too, as soon as the ring hangs there: it came as he arrived, from one picture to the next) */ if (walks && back >= 1) drawLoop(c, r.view, true); if (walks) { const p = host.player, at = (t: number) => ({ x: p.x + 128 + 16 * Math.sin(t * 1.7), y: F - 128 + 9 * Math.sin(t * 2.9) }); drawMarks(c, { ...r.view, dot: [at(host.t), { x: p.x + 2000, y: 0 }] }, host.t, true); return; } const v = r.view; drawLoop(c, v, true); if (v.asks) drawAsk(c, host.player.x, host.player.y - 104, v.since); drawMarks(c, v, host.t, !!g.word && (g.word.word.who ?? 'guardian') === 'guardian'); }
  },
  dotOut: (g) => g.part === 'walks' || !!now(g).view.dot,
  // (DOT'S LINES WAIT TO BE READ, and one whose moment is past kept the next one waiting till it was too late: "He's a bridge!" when he had long been up, 12-30. So each comes down as he has done it, or as she says the next)
  // (and between two trees she says where to, to who has come no further for 4 s: the lead, 12-30)
  runs(host, g, dt) {
    if (g.part === 'walks') { const x = host.player.x, W = ways.get(g) ?? { i: -1, x, t: 0 }; if (W.i !== g.i || x > W.x + 20) Object.assign(W, { i: g.i, x, t: 0 }); else if ((W.t += dt) > IDLES) now(g).felt.tell?.cue('on'); ways.set(g, W); }
    const L = told.get(g); if (L && (L.on ? g.part !== 'walks' : g.part !== 'plays' || g.i !== L.i || L.done(g)) && (g.part !== 'plays' && g.part !== 'opens' || host.t - L.t > STANDS)) { told.delete(g); host.passTip?.(L.text); }
  },
  hears(e, host, g) {
    if (e.what === 'word' && e.word.who === 'Dot') { const was = told.get(g); if (was && was.text !== e.word.text) host.passTip?.(was.text); /* (the same help again is up already: taken down here it was never seen, 12-31) */ const have = g.have, parts = UNTIL[e.word.cue ?? ''] ?? [partOf(g) ?? '']; told.set(g, { t: host.t, on: e.word.cue === 'on', text: e.word.text, i: g.i, done: g.i === 0 ? (q) => q.have > have : (q) => !parts.includes(partOf(q) ?? '') || (q.round instanceof UpHim && q.round.part === 'bears' && !!q.round.leads) /* (she flies the way now: one Dot, not two) */ }); }
    if (e.what === 'round' && e.how === 'walks') sound.playWhoosh(); if (e.what === 'moment') (now(g) as ThroughHim).comes(e.name); else if (e.what === 'got') sound.playRoadStep(g.have > 1 ? 7 : 4);
  },
  /** (a heart goes only as he strikes: guardianAll.test.ts) */
  winds: (g) => { const r = now(g), k = r instanceof ThroughHim ? r.part : (r as RoundHim | UpHim).K.mode; return k === 'rears'; },
  /** who knows it (on the stump he finds his feet before he hops the other way): round and round by the stump; round once and up; still, and then through */
  knows(g, h): GuardDoes {
    if (g.part === 'walks') return { goes: 1 }; if (g.part !== 'plays') return {}; const r = g.round;
    if (r instanceof ThroughHim) { if (r.part === 'home' || r.part === 'back' || r.part === 'slips') return { off: true }; if (r.part === 'nose' || r.part === 'rears') return { goes: r.side < 0 ? 1 : -1 }; return {}; }
    if (r instanceof RoundHim) return laps(h, KNOT_ROW);
    if (r instanceof UpHim) { const [L, H] = UP_ROW.boughs; if (r.part === 'there') return { goes: 1 }; if (r.part === 'over' || r.part === 'gk') return {}; 
      // (taut: on him, up; else along the ground to where his head lies, and up from there)
      if (r.part === 'bears') { if (h.x < H.x1 + 20 && h.y < H.y + 6) return { goes: h.x > H.x1 - 60 ? -1 : 0 }; return (h.x < r.foot - 4 && h.y < r.bears(h.x) + (h.x > L.x0 - 19 && h.x < L.x1 ? 20 : h.y < F - 30 ? 24 : 6)) || h.x > r.foot + 8 || (h.x > r.foot - 24 && h.facing < 0) ? { goes: -1 } : { goes: 1 }; }
      return laps(h, UP_ROW); }
    return {};
  },
};
GUARDIANS.knot = KNOT_CAST;
const block = (x0: number, x1: number, y: number, thick: number, kit = false): Floor => ({ x0, x1, y, thick, ...(kit ? { kit: true as const } : {}) }) as Floor;
const shelf = (b: KnotRow['boughs'][0]): Floor => ({ x0: b.x0, x1: b.x1, y: b.y, thin: b.thick, style: 'branch' }) as Floor;
const wood = (r: { boughs?: KnotRow['boughs']; stumps?: KnotRow['stumps']; bough?: KnotRow['boughs'][0] }) => [...(r.boughs ?? (r.bough ? [r.bough] : [])).map(shelf), ...(r.stumps ?? []).map((s) => (s.past ? ({ x0: s.x0, x1: s.x1, y: F - s.up, thin: 12, kit: true }) as Floor : block(s.x0, s.x1, F - s.up, s.up, true)))];
const faults = knotFaults(KNOT_ROW); if (faults.length) throw new Error(faults.join('; '));
export const layout110 = (_s: Setting = 'normal'): DirectLayout => ({ width: W, height: F + 900, spawn: { x: KNOT_ROW.start, floor: F }, exit: { x: W - 120, floor: F } /* (no shrine is laid: it ends with him) */, bareAir: true, endsSelf: true, beats: [{ name: 'the knot', x0: 0, x1: W, floors: [{ x0: 0, x1: W, y: F }, ...wood(KNOT_ROW), ...wood(UP_ROW), ...wood(THROUGH_ROW)], guardian: KNOT_GUARD }] });

export const LEVEL_110: DirectLevel = { id: '1-10', layouts: [{ normal: layout110('normal'), easy: layout110('easy') }] };
