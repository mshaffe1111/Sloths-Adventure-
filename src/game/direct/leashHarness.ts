/**
 * THE KNOT: 1-10 anew, GRAY, all three rounds and the end (knot.ts, knotRounds.ts, knotArt.ts on guardian.ts; design W8-PITCH-2, reference/design/v2/bosses-1-2.md; the lead 12-29; ENG-W6LIGHTS).
 * `window.__play('1-83')`, `?fixture=leash`, or its own page (tools/testlink/build.py --toy leash); in no world's list. THE WORDS ARE THE BUILDER'S, for the toy alone, but Dot's two and the three he has in the game already (storyBosses.ts 1).
 * Its bough hangs 120 up: he walks under it with his head clear, and two hops go 47 px over it (at 150 they went 17 over it, and by touch nobody got up). The stump is wide and near: one hop from STANDING on it is enough, and one at once on landing, his speed still the other way
 * (at 74 wide, 62 up and 141 off only a hop at its very lip was, and a hand half a second late never got home, 12-29). A toy HARNESS (generalitycheck.ts exempts *Harness.ts).
 */
import { sound } from '../audio.ts';
import { warmDot } from '../dotSprite.ts';
import { GUARDIANS, type GuardDoes, type GuardianCast, type GuardianRow } from '../guardian.ts';
import { knotFaults, type KnotRow } from '../knot.ts';
import { drawBody, drawHead, drawHole, drawLoop, drawMarks, drawWood } from '../knotArt.ts';
import { RoundHim, ThroughHim, UpHim, type KnotRound, type ThroughRow, type UpRow } from '../knotRounds.ts';
import type { FocusBox } from '../stagePiece.types.ts';
import type { DirectLayout, Floor, Setting } from './lay.ts';

export const LEASH_TOY = '1-83';
const F = 1000, WIDE = 640, X = [500, 1700, 2900] as const, W = X[2] + WIDE + 500;
export const KNOT_ROW: KnotRow & { start: number } = { x0: X[0], x1: X[0] + 600, floor: F, start: X[0] + 200, boughs: [{ x0: X[0] + 262, x1: X[0] + 482, y: F - 120, thick: 18 }], stumps: [{ x0: X[0] + 558, x1: X[0] + 600, up: 77 }], hole: { x: X[0] + 26, y: F - 46 }, turns: { normal: 2, easy: 1 } };
/** the low one to go round, the high one out of any hop (180 over the low one: two hops are 167) */
export const UP_ROW: UpRow = { x0: X[1], x1: X[1] + WIDE, floor: F, start: X[1] + 110, boughs: [{ x0: X[1] + 340, x1: X[1] + 460, y: F - 120, thick: 18 }, { x0: X[1], x1: X[1] + 136, y: F - 300, thick: 24 }], stumps: [{ x0: X[1] + 194, x1: X[1] + 264, up: 77 }], hole: { x: X[1] + 26, y: F - 236 }, turns: { normal: 1, easy: 1 } };
export const THROUGH_ROW: ThroughRow = { x0: X[2], x1: X[2] + WIDE, floor: F, start: X[2] + 110, bough: { x0: X[2] + 225, x1: X[2] + 455, y: F - 250, thick: 24 }, hole: { x: X[2] + 26, y: F - 300 }, loop: X[2] + 350, times: { normal: 2, easy: 1 }, gate: X[2] + 520 };
const room = (i: number) => ({ x0: X[i], x1: i ? X[i] + WIDE : KNOT_ROW.x1 });
export const KNOT_GUARD: GuardianRow = {
  cast: 'knot', name: 'Venom Fang', need: 2, won: 'VICTORY', seam: { secs: 1.6, dark: true }, gives: { misses: 12, secs: 75 },
  rounds: [{ start: KNOT_ROW.start, floor: F, room: room(0), need: 2, easyNeed: 1 }, { start: UP_ROW.start, floor: F, room: room(1) }, { start: THROUGH_ROW.start, floor: F, room: room(2), need: 2, easyNeed: 1 }],
  words: [
    { when: 'opens', round: 0, text: 'Little branch. I will ssqueeze you.' }, { when: 'help', round: 0, who: 'Dot', text: 'Go round! He\'s only so long!' }, { when: 'free', round: 0, text: 'That was a warning.' }, { when: 'won', round: 0, text: 'I sstopped because I wanted to.' },
    { when: 'opens', round: 1, text: 'I live upstairs. You can\'t.' }, { when: 'cue', cue: 'up', round: 1, who: 'Dot', text: 'He\'s a bridge! Walk up him!' }, { when: 'help', round: 1, who: 'Dot', text: 'Once round him, then up!' }, { when: 'cue', cue: 'tickles', round: 1, text: 'Sstop! That tickless!' },
    { when: 'opens', round: 2, text: 'I know this game. I stay here.' }, { when: 'cue', cue: 'still', round: 2, who: 'Dot', text: 'Stand still. He\'ll come and look.' }, { when: 'cue', cue: 'nose', round: 2, text: 'A branch. In a hat?' }, { when: 'cue', cue: 'once', round: 2, text: 'That was only a loop.' }, { when: 'help', round: 2, who: 'Dot', text: 'Now go through his loop!' },
    { when: 'given', text: 'Oh. That was my own fault.' }, { when: 'won', round: 2, text: 'If anyone asks, I tied myself in this knot on purpose.' }, { when: 'end', at: 4.4, text: 'Don\'t look at the collar. It itches…' }, { when: 'end', at: 8.3, text: 'You asked. Nobody asks.' },
  ],
  end: { moments: [[0.9, 'falls'], [4.2, 'itches'], [6.6, 'scratched'], [9.2, 'lifts']], lasts: 11.8 },
};
const now = (g: { round: unknown }) => g.round as KnotRound;
/** what is to be heard of it */
const NOISE: Record<string, () => void> = { turn: () => sound.playPuzzle('lift'), rears: () => sound.playWhoosh(), strikes: () => sound.playKnock(), gk: () => sound.playLog(), taut: () => sound.playKnock(), step: () => sound.playRoadStep(0), shies: () => sound.playWhoosh(), nose: () => sound.playRoadStep(4), falls: () => sound.playLand(1), scratched: () => sound.playRoadStep(7), lifts: () => sound.playExitChime() };
export const KNOT_CAST: GuardianCast = {
  rounds: (_row, easy) => { warmDot(); return [new RoundHim(KNOT_ROW, easy), new UpHim(UP_ROW, easy), new ThroughHim(THROUGH_ROW, easy)]; },
  mouth: (g) => { const h = now(g).view.pts.at(-1)!; return { x: h.x, y: h.y - 34, head: { x0: h.x - 34, x1: h.x + 34, y: h.y } }; },
  // (one room, one picture, both ways up; the view never moves in it. The frame keeps 40 px of air of its own: so much less is asked)
  look: (g): FocusBox => ({ x0: X[g.i] + 40, x1: room(g.i).x1 - 40, y0: F - [270, 390, 330][g.i], y1: F + 10, foot: 0.7, still: 'both', wide: 2.2, rate: 3 }),
  draw(c, layer, host, g) {
    const r = now(g), v = r.view, i = g.i; if (layer === 'world') { for (const n of r.noise.splice(0)) { NOISE[n]?.(); if (n === 'gk' || n === 'falls') host.shake(0.3); } }
    const boughs = i === 0 ? KNOT_ROW.boughs : i === 1 ? UP_ROW.boughs : [THROUGH_ROW.bough], stumps = (i === 0 ? KNOT_ROW : i === 1 ? UP_ROW : { stumps: [] }).stumps ?? [];
    if (layer === 'world') { drawHole(c, v); if (!v.bears) drawWood(c, boughs, stumps, F); drawBody(c, v); if (v.bears) drawWood(c, boughs, stumps, F); drawLoop(c, v, false); /* (in the end Pokey is before him: it is his hand that is to be seen) */ if (i < 2 || g.part === 'end' || g.part === 'over') drawHead(c, v, host.t); }
    else if (layer === 'front') { drawLoop(c, v, true); if (i === 2 && g.part !== 'end' && g.part !== 'over') drawHead(c, v, host.t); drawMarks(c, v, host.t, !!g.word && (g.word.word.who ?? 'guardian') === 'guardian'); }
  },
  hears(e, _host, g) { if (e.what === 'moment') (now(g) as ThroughHim).comes(e.name); else if (e.what === 'got') sound.playRoadStep(g.have > 1 ? 7 : 4); },
  /** who knows it (on the stump he finds his feet before he hops the other way): round and round by the stump; round once and up; still, and then through */
  knows(g, h): GuardDoes {
    if (g.part !== 'plays') return {}; const r = g.round;
    if (r instanceof ThroughHim) { if (r.part === 'home' || r.part === 'back' || r.part === 'slips') return { off: true }; if (r.part === 'nose' || r.part === 'rears') return { goes: r.side < 0 ? 1 : -1 }; return {}; }
    if (r instanceof RoundHim) { const B = KNOT_ROW.boughs[0], S = KNOT_ROW.stumps![0]; if (h.y < B.y + 6) return { goes: -1 }; if (h.y < F - S.up + 6 && h.x > B.x1 + 20) return h.grounded ? { goes: -1, jump: h.vx < 60 } : { goes: h.facing < 0 ? -1 : 1 }; if (!h.grounded) return { goes: h.x < B.x0 ? 0 : h.facing < 0 ? -1 : 1 }; return { goes: 1, jump: h.x > S.x0 - 76 }; }
    if (r instanceof UpHim) { const [L, H] = UP_ROW.boughs, S = UP_ROW.stumps![0]; if (r.part === 'over' || r.part === 'gk') return {}; 
      // (taut: on him, up; else along the ground to where his head lies, and up from there)
      if (r.part === 'bears') { const over = h.x > S.x0 - 80 && h.x < S.x1 + 19; if (h.x < H.x1 + 20 && h.y < H.y + 6) return { goes: h.x > H.x1 - 60 ? -1 : 0 }; return (h.x < r.foot - 4 && h.y < r.bears(h.x) + 6) || h.x > r.foot + 8 || (h.x > r.foot - 24 && h.facing < 0) ? { goes: -1 } : { goes: 1, jump: over }; }
      if (h.y < L.y + 6 && h.x > L.x0 - 30) return { goes: 1 };
      if (!h.grounded) return { goes: h.x > L.x1 ? 0 : h.facing < 0 ? -1 : 1 }; // (once off the ground he keeps his way)
      if (h.x > S.x1 + 19) return { goes: -1, jump: h.x < S.x1 + 80 }; if (h.x > S.x0 - 19 && h.y < F - S.up + 6) return { goes: 1, jump: h.vx > -60 }; return { goes: 1, jump: h.x > S.x0 - 80 }; }
    return {};
  },
};
GUARDIANS.knot = KNOT_CAST;
const block = (x0: number, x1: number, y: number, thick: number, kit = false): Floor => ({ x0, x1, y, thick, ...(kit ? { kit: true as const } : {}) }) as Floor;
const shelf = (b: KnotRow['boughs'][0]): Floor => ({ x0: b.x0, x1: b.x1, y: b.y, thin: b.thick, kit: true }) as Floor;
const wood = (r: { boughs?: KnotRow['boughs']; stumps?: KnotRow['stumps']; bough?: KnotRow['boughs'][0] }) => [...(r.boughs ?? (r.bough ? [r.bough] : [])).map(shelf), ...(r.stumps ?? []).map((s) => block(s.x0, s.x1, F - s.up, s.up, true))];
const faults = knotFaults(KNOT_ROW); if (faults.length) throw new Error(faults.join('; '));
export const leashLayout = (_s: Setting = 'normal'): DirectLayout => ({ width: W, height: F + 900, spawn: { x: KNOT_ROW.start, floor: F }, exit: { x: W - 20, floor: -900 }, gray: true, ownLight: true, beats: [{ name: 'the knot', x0: 0, x1: W, floors: [block(0, W, F, 900), ...[[0, X[0]], [KNOT_ROW.x1, X[1]], [X[1] + WIDE, X[2]], [X[2] + WIDE, W]].map(([a, z]) => block(a, z, F - 900, 900)), ...wood(KNOT_ROW), ...wood(UP_ROW), ...wood(THROUGH_ROW)], guardian: KNOT_GUARD }] });
export const leashToyLayout = leashLayout;
