/**
 * THE MAGMA DRAKE, 9-10, GRAY: rounds one and two, and doing nothing (drakeWall.ts, drakeFloor.ts, drakeWallArt.ts on guardian.ts; W8-PITCH-1's reference/design/v2/w9-10.md, accepted by the lead 12-29; ENG-W5F). Round three comes when these two
 * are judged: the row has two rounds, and its end is only that he laughs.
 * `window.__play('9-81')`, `?fixture=drake`, or its own page (tools/testlink/build.py --toy w910); in no world's list. A toy HARNESS (generalitycheck.ts exempts *Harness.ts).
 */
import { sound } from '../audio.ts';
import { FloorRound } from '../drakeFloor.ts';
import { WALL, WallRound, type WallRow } from '../drakeWall.ts';
import { drawCoal, drawFlight, drawWall, WallLook } from '../drakeWallArt.ts';
import { GUARDIANS, type GuardDoes, type Guardian, type GuardianCast, type GuardianRow } from '../guardian.ts';
import type { DirectLayout, Floor, Setting } from './lay.ts';

export const DRAKE_TOY = '9-81';
/** (upright the view is as high as the level: this high, he is about 77 px on the glass, and the wall with room for a word over it is all in it) */
const F = 640, HIGH = 970, X0 = 640, EDGE = X0 + 290, W = 1900;
export const DRAKE_WALL: WallRow = { x: EDGE + 62 + WALL.w / 2, floor: F, edge: EDGE, plays: X0 + 130 };
export const DRAKE_ROW: GuardianRow = {
  cast: 'magmaDrake', name: 'Magma Drake', won: 'WELCOME', need: 5, easyNeed: 4, /** (the wall is what counts, and nothing else does) */ windows: false, /** (he notices that the wall hides him no more, drakeWall.ts WALL.ducks0 to up) */ seam: { secs: 4.4 },
  rounds: [{ start: X0 + 110, floor: F, room: { x0: X0 - 420, x1: W } }, { start: EDGE - 138, floor: F, room: { x0: X0 - 420, x1: W }, comes: 'stays', need: 6, easyNeed: 4 }],
  words: [
    { when: 'opens', round: 0, text: 'There is nobody here.' }, { when: 'opens', round: 0, who: 'Pokey', text: 'All right. I\'ll wait.' }, { when: 'cue', cue: 'hello', round: 0, text: 'Hello?' },
    { when: 'cue', cue: 'tidy', round: 0, text: 'You came. And I did not tidy.' }, { when: 'cue', cue: 'speech', round: 0, text: 'I am to burn you. There is a speech.' }, { when: 'cue', cue: 'place', round: 0, text: 'I have lost my place.' }, { when: 'won', round: 0, text: 'Oh.' }, { when: 'won', round: 0, who: 'Pokey', text: 'It starts with "I am to burn you." You did that part.' },
    { when: 'help', round: 0, who: 'Dot', text: 'Tap it back!' }, { when: 'given', text: 'That was my elbow.' },
    /* (it has spilt over Pokey's whole floor: everybody hears it) */ { when: 'opens', round: 1, text: 'Sorry. I mean, roar.' }, { when: 'cue', cue: 'wrist', round: 1, text: 'What is that? On your wrist. It glows. Is it for me?' }, { when: 'cue', cue: 'wrist', round: 1, who: 'Pokey', text: 'No.' }, { when: 'cue', cue: 'wrist', round: 1, text: 'No. Of course not.' }, { when: 'help', round: 1, who: 'Dot', text: 'Hit it before it lands!' },
  ],
  end: { moments: [[1.3, 'looks']], lasts: 5 },
};
const floorOf = (g: Guardian) => (g.i > 0 || (g.part === 'seam' && (g.rounds[0] as WallRound).rise > 0) ? (g.rounds[1] as FloorRound) : undefined), wallOf = (g: Guardian) => g.rounds[0] as WallRound, looks = new WeakMap<WallRound, WallLook>(), lookOf = (q: WallRound) => { let L = looks.get(q); if (!L) looks.set(q, (L = new WallLook())); return L; };
/** one note higher for each stone (semitones) */
const TUNE = [0, 2, 4, 7, 9, 12] as const;
export const DRAKE_CAST: GuardianCast = {
  fists: true,
  rounds: (row, easy) => { const one = new WallRound(DRAKE_WALL, (easy ? row.easyNeed : undefined) ?? row.need, easy, easy ? WALL.easyStones : WALL.stones), two = row.rounds[1]; return two ? [one, new FloorRound(one, (easy ? two.easyNeed : undefined) ?? two.need!, easy, one.stands - one.need)] : [one]; },
  mouth: (g) => { const q = wallOf(g); if (floorOf(g)) { const y = F - q.top - 104; return { x: q.row.x - 14, y, head: { x0: q.row.x - 84, x1: q.row.x + 52, y: y + 60 } }; } const y = F - q.high - q.shows - 52; return { x: q.row.x, y, head: { x0: q.row.x - 42, x1: q.row.x + 42, y: y + 60 } }; },
  // (it holds still: Pokey, the lava, the wall, and room over it for two eyes and a word. Upright that is all there is; sideways his tail too)
  look: (g, _p, v) => { const q = wallOf(g), up = v.h > v.w; return { x0: X0 + (up ? 24 : -40), x1: q.row.x + (up ? 34 : 260), y0: F - (up ? 440 : q.stands * WALL.h + 20), y1: F + (up ? 70 : -50), wide: 1.9, still: 'both', foot: up ? 0.62 : 0.9, rate: 3 }; },
  steps(dt, host, g) {
    const q = wallOf(g), L = lookOf(q), p = host.player, R = q.row, f = floorOf(g), c = f ?? q.coal;
    if (f && g.i === 0) f.head = q.rise;
    for (const e of q.out) {
      if (e === 'comes') { sound.playWhoosh(); L.shiver = Math.max(L.shiver, 0.2); } else if (e === 'lands') { L.squash = 0.7; L.burst(c.x, F - 2, 6, 80, false); sound.playPuzzle('land'); } else if (e === 'hop') L.squash = 0.84;
      else if (e === 'tap' || e === 'high') { if (Math.abs(c.x - p.x) > 8) p.facing = c.x > p.x ? 1 : -1; L.ring = { t: 0, x: c.x, y: c.y, big: e === 'high' }; L.burst(c.x, c.y, e === 'high' ? 14 : 9, 230, true); host.shake(e === 'high' ? 0.18 : 0.1); sound.playHitImpact(e === 'high'); }
      else if (e === 'loose') { L.burst(R.x - WALL.w / 2, F - WALL.h / 2, 8, 200, true); L.shiver = 0.4; host.shake(0.12); sound.playStoneClick(); } else if (e === 'out') { L.burst(R.x - WALL.w / 2, F - WALL.h / 2, 8 + 5 * q.took, 260, true); L.shiver = 0.5; sound.playStoneClick(); }
      else if (e === 'thunk') { L.burst(R.x - WALL.w / 2, F - 4, 6, 150, false); L.burst(R.x + WALL.w / 2, F - 4, 6, 150, false); host.shake(0.16 + 0.14 * q.took); sound.playLand(q.took > 1 ? 1 : 0.7); sound.playRoadStep(TUNE[Math.min(TUNE.length - 1, g.have)]); }
      else if (e === 'spikes') sound.playRoadStepSoft(14); else if (e === 'peep') sound.playRoadStepSoft(5); else if (e === 'eyes') sound.playRoadStepSoft(9); else if (e === 'gone') { L.shiver = 0.35; sound.playRoadStepSoft(19); }
      else if (e === 'offers') sound.playStoneSigh(); else if (e === 'spills') { host.shake(0.35); L.burst(X0 + 150, F, 24, 330, true); sound.playCrumble(); } else if (e === 'hops') sound.playRoadStepSoft(12); else if (e === 'stands') { L.burst(p.x, F, 5, 70, false); sound.playPuzzle('land'); } else if (e === 'no') sound.playStoneClick(); else if (e === 'tells') sound.playRoadStepSoft(7);
      else if (e === 'splash') { L.burst(c.x, F, 12, 210, true); host.shake(0.14); sound.playLand(0.5); } else if (e === 'laughs') sound.playKnock(); else if (e === 'burnt') { L.burst(p.x, F + 6, 14, 260, true); sound.playPuzzle('land'); }
    }
    L.step(dt, q, p.x, f);
  },
  hears(e, host) { if (e.what === 'miss') { sound.playLand(0.5); host.shake(0.2); } else if (e.what === 'won') sound.playRoadStep(16); },
  draw(c, layer, host, g) { const q = wallOf(g), L = lookOf(q), f = floorOf(g); if (layer === 'world') drawWall(c, q, L, host.t, f); else if (layer === 'front') { if (f) drawFlight(c, f, L, host.t); else drawCoal(c, q, L, host.t); } },
  knows(g): GuardDoes { const q = wallOf(g), f = floorOf(g); if (g.part !== 'plays') return {}; if (f) { const to = f.aims, hot = f.stones[f.at]?.hot > 0; return f.his ? { punch: true } : to !== null && to !== f.at && !f.hop ? { goes: to > f.at ? 1 : -1 } : hot && !f.hop && to === null ? { goes: f.at > 1 ? -1 : 1 } : {}; } return g.part === 'plays' && q.his ? { punch: true } : {}; },
};
GUARDIANS.magmaDrake = DRAKE_CAST;
const block = (x0: number, x1: number, y: number, thick: number): Floor => ({ x0, x1, y, thick }) as Floor;
export const drakeLayout = (_s: Setting): DirectLayout => ({ width: W, height: HIGH, spawn: { x: X0 + 110, floor: F }, exit: { x: W - 20, floor: -900 }, gray: 'night', ownLight: true, beats: [{ name: 'nobody is home', x0: 0, x1: W, floors: [block(0, EDGE, F, HIGH - F), block(EDGE, DRAKE_WALL.x - WALL.w / 2, F + 90, HIGH - F - 90), block(DRAKE_WALL.x - WALL.w / 2, W, F, HIGH - F), block(0, X0, 40, F - 40), block(W - 40, W, 40, F - 40)], guardian: DRAKE_ROW }] });
