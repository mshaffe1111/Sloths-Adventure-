/**
 * THE MAGMA DRAKE, 9-10, GRAY: all three rounds, and doing nothing (drakeWall.ts, drakeFloor.ts, drakeTurn.ts, drakeWallArt.ts on guardian.ts; W8-PITCH-1's reference/design/v2/w9-10.md, accepted by the lead 12-29; ENG-W5F). Its end is not built: he laughs, and
 * one stone is left.
 * `window.__play('9-81')`, `?fixture=drake`, or its own page (tools/testlink/build.py --toy w910); in no world's list. A toy HARNESS (generalitycheck.ts exempts *Harness.ts).
 */
import { sound } from '../audio.ts';
import { FloorRound } from '../drakeFloor.ts';
import { TurnRound } from '../drakeTurn.ts';
import { WALL, WallRound, type WallRow } from '../drakeWall.ts';
import { drawCoal, drawEnd, drawFlight, drawOurs, drawWall, WallLook } from '../drakeWallArt.ts';
import { GUARDIANS, type GuardDoes, type Guardian, type GuardianCast, type GuardianRow } from '../guardian.ts';
import type { DirectLayout, Floor, Setting } from './lay.ts';

export const DRAKE_TOY = '9-81';
/** (upright the view is as high as the level: this high, he is about 77 px on the glass, and the wall with room for a word over it is all in it) */
const F = 640, HIGH = 970, X0 = 640, EDGE = X0 + 290, W = 1900;
export const DRAKE_WALL: WallRow = { x: EDGE + 62 + WALL.w / 2, floor: F, edge: EDGE, plays: X0 + 130 };
export const DRAKE_ROW: GuardianRow = {
  cast: 'magmaDrake', name: 'Magma Drake', won: 'WELCOME', need: 5, easyNeed: 4, /** (the wall is what counts, and nothing else does) */ windows: false, /** (he notices that the wall hides him no more, drakeWall.ts WALL.ducks0 to up) */ seam: { secs: 4.4 },
  rounds: [{ start: X0 + 110, floor: F, room: { x0: X0 - 420, x1: W } }, { start: EDGE - 138, floor: F, room: { x0: X0 - 420, x1: W }, comes: 'stays', need: 9, easyNeed: 4, seam: 2.2 }, { start: X0 + 170, floor: F, room: { x0: X0 - 420, x1: W }, comes: 'stays', need: 3, easyNeed: 3 }],
  words: [
    { when: 'opens', round: 0, text: 'There is nobody here.' }, { when: 'opens', round: 0, who: 'Pokey', text: 'All right. I\'ll wait.' }, { when: 'cue', cue: 'hello', round: 0, text: 'Hello?' },
    { when: 'cue', cue: 'tidy', round: 0, text: 'You came. And I did not tidy.' }, { when: 'cue', cue: 'speech', round: 0, text: 'I am to burn you. There is a speech.' }, { when: 'cue', cue: 'place', round: 0, text: 'I have lost my place.' }, { when: 'cue', cue: 'ow', round: 0, text: 'Ow.' }, { when: 'won', round: 0, text: 'Oh.' }, { when: 'won', round: 0, who: 'Pokey', text: 'It starts with "I am to burn you." You did that part.' },
    { when: 'help', round: 0, who: 'Dot', text: 'Tap it back!' }, { when: 'given', text: 'That was my elbow.' },
    /* (it has spilt over Pokey's whole floor: everybody hears it) */ { when: 'opens', round: 1, text: 'Sorry. I mean, roar.' }, { when: 'cue', cue: 'wrist', round: 1, text: 'What is that? On your wrist. It glows. Is it for me?' }, { when: 'cue', cue: 'wrist', round: 1, who: 'Pokey', text: 'No.' }, { when: 'cue', cue: 'wrist', round: 1, text: 'No. Of course not.' }, { when: 'cue', cue: 'can', round: 1, text: 'Oh. I can do this.' }, { when: 'cue', cue: 'again', round: 1, text: 'Again!' }, { when: 'help', round: 1, who: 'Dot', text: 'Hit it before it lands!' }, { when: 'cue', cue: 'light', round: 1, who: 'Dot', text: 'Hop to the light!' },
    { when: 'opens', round: 2, text: 'Do something. I am not looking.' }, { when: 'opens', round: 2, who: 'Dot', text: 'Hop! He\'ll copy you.' }, { when: 'cue', cue: 'look', round: 2, who: 'Dot', text: 'Look what he does!' }, { when: 'cue', cue: 'his', round: 2, text: 'Now me. Is this anything?' }, { when: 'cue', cue: 'ours', round: 2, text: 'Both of us. Now.' }, { when: 'help', round: 2, who: 'Dot', text: 'Your turn.' },
    /* (the end: drakeEnd.ts asks for them) */ { when: 'cue', cue: 'ring', round: 2, text: 'That was a practice one.' }, { when: 'cue', cue: 'ring', round: 2, who: 'Pokey', text: 'You sound terrible. Have some water. Actually, don\'t.' }, { when: 'cue', cue: 'quiet', round: 2, text: 'My fire. A hundred years I kept that going.' }, { when: 'cue', cue: 'quiet', round: 2, text: 'And the first visitor puts it out.' },
    { when: 'cue', cue: 'pot', round: 2, text: 'That is my pot.' }, { when: 'cue', cue: 'pot', round: 2, who: 'Pokey', text: 'It says for visitors. So sit down.' }, { when: 'cue', cue: 'forme', round: 2, text: 'Is it for me?' }, /* (and Pokey nods) */
    { when: 'cue', cue: 'bye', round: 2, text: 'Will you come back? After. Bring tea. Two cups.' }, { when: 'cue', cue: 'bye', round: 2, who: 'Pokey', text: 'Maybe. If you tidy.' }, { when: 'cue', cue: 'bye', round: 2, text: 'Go. Now. Before I say something nice.' },
  ],
  end: { moments: [], lasts: 1 },
};
const turnOf = (g: Guardian) => (g.i > 1 ? (g.rounds[2] as TurnRound) : undefined), floorOf = (g: Guardian) => (g.i > 0 || (g.part === 'seam' && (g.rounds[0] as WallRound).rise > 0) ? (g.rounds[1] as FloorRound) : undefined), wallOf = (g: Guardian) => g.rounds[0] as WallRound, looks = new WeakMap<WallRound, WallLook>(), lookOf = (q: WallRound) => { let L = looks.get(q); if (!L) looks.set(q, (L = new WallLook())); return L; };
/** one note higher for each stone (semitones) */
const TUNE = [0, 2, 4, 7, 9, 12] as const;
export const DRAKE_CAST: GuardianCast = {
  fists: true,
  rounds: (row, easy) => { const one = new WallRound(DRAKE_WALL, (easy ? row.easyNeed : undefined) ?? row.need, easy, easy ? WALL.easyStones : WALL.stones), n = (k: number) => (easy ? row.rounds[k].easyNeed : undefined) ?? row.rounds[k].need!; return [one, new FloorRound(one, n(1), easy, one.stands - one.need), new TurnRound(one, n(2), easy, one.stands - one.need - n(1))]; },
  mouth: (g) => { const q = wallOf(g); if (floorOf(g)) { const y = F - q.top - 104; const X = q.row.x - (turnOf(g)?.scene.come ?? 0); return { x: X - 14, y, head: { x0: X - 84, x1: X + 52, y: y + 60 } }; } const y = F - q.high - q.shows - 52; return { x: q.row.x, y, head: { x0: q.row.x - 42, x1: q.row.x + 42, y: y + 60 } }; },
  // (it holds still: Pokey, the lava, the wall, and room over it for two eyes and a word. Upright that is all there is; sideways his tail too)
  look: (g, _p, v) => { const q = wallOf(g), up = v.h > v.w; return { x0: X0 + (up ? 24 : -40), x1: q.row.x + (up ? 34 : 260), y0: F - (up ? 440 : q.stands * WALL.h + 20), y1: F + (up ? 70 : -50), wide: 1.9, still: 'both', foot: up ? 0.62 : 0.9, rate: 3 }; },
  steps(dt, host, g) {
    const q = wallOf(g), L = lookOf(q), p = host.player, R = q.row, u = turnOf(g), f = u ? undefined : floorOf(g), c = u ? { x: u.x, y: F - u.up } : f ?? q.coal;
    if (f && g.i === 0) f.head = q.rise;
    for (const e of q.out) {
      if (e === 'comes') { sound.playWhoosh(); L.shiver = Math.max(L.shiver, 0.2); } else if (e === 'lands') { L.squash = 0.7; L.burst(c.x, F - 2, 6, 80, false); sound.playPuzzle('land'); } else if (e === 'hop') L.squash = 0.84;
      else if (e === 'tap' || e === 'high') { if (Math.abs(c.x - p.x) > 8) p.facing = c.x > p.x ? 1 : -1; L.ring = { t: 0, x: c.x, y: c.y, big: e === 'high' }; L.burst(c.x, c.y, e === 'high' ? 14 : 9, 230, true); host.shake(e === 'high' ? 0.18 : 0.1); sound.playHitImpact(e === 'high'); }
      else if (e === 'loose') { L.burst(R.x - WALL.w / 2, F - WALL.h / 2, 8, 200, true); L.shiver = 0.4; host.shake(0.12); sound.playStoneClick(); } else if (e === 'out') { L.burst(R.x - WALL.w / 2, F - WALL.h / 2, 8 + 5 * q.took, 260, true); L.shiver = 0.5; sound.playStoneClick(); }
      else if (e === 'thunk') { L.burst(R.x - WALL.w / 2, F - 4, 6, 150, false); L.burst(R.x + WALL.w / 2, F - 4, 6, 150, false); host.shake(0.16 + 0.14 * q.took); sound.playLand(q.took > 1 ? 1 : 0.7); sound.playRoadStep(TUNE[Math.min(TUNE.length - 1, g.have)]); }
      else if (e === 'spikes') sound.playRoadStepSoft(14); else if (e === 'peep') sound.playRoadStepSoft(5); else if (e === 'eyes') sound.playRoadStepSoft(9); else if (e === 'gone') { L.shiver = 0.35; sound.playRoadStepSoft(19); }
      else if (e === 'nose') { L.ring = { t: 0, x: c.x, y: c.y, big: false }; L.burst(c.x, c.y, 8, 190, true); host.shake(0.1); sound.playHitImpact(false); sound.playRoadStep(9); } else if (e === 'cup') sound.playRoadStepSoft(14); else if (e === 'has') { sound.playRoadStep(12); sound.playRoadStepSoft(19); } else if (e === 'white') sound.playStoneSigh(); else if (e === 'hiss') { sound.playSplash(); host.shake(0.2); } else if (e === 'breath') sound.playWhoosh(); else if (e === 'pff') sound.playRoadStepSoft(2); else if (e === 'sets') sound.playPuzzle('land'); else if (e === 'spark') sound.playRoadStepSoft(19); else if (e === 'foot') { host.shake(0.12); sound.playLand(0.5); } else if (e === 'leans') sound.playRoadStepSoft(12); else if (e === 'rolls') sound.playStoneClick(); else if (e === 'back') { sound.playHitImpact(false); L.burst(u!.scene.ballX, F - 14, 6, 120, false); } else if (e === 'sings') sound.playPot(Math.min(7, Math.floor(u!.scene.sings / 0.7)));
      else if (e === 'offers') sound.playStoneSigh(); else if (e === 'spills') { host.shake(0.35); L.burst(X0 + 150, F, 24, 330, true); sound.playCrumble(); } else if (e === 'hops') sound.playRoadStepSoft(12); else if (e === 'stands') { L.burst(p.x, F, 5, 70, false); sound.playPuzzle('land'); } else if (e === 'no') sound.playStoneClick(); else if (e === 'tells') sound.playRoadStepSoft(7);
      else if (e === 'splash') { L.burst(c.x, F, 12, 210, true); host.shake(0.14); sound.playLand(0.5); } else if (e === 'laughs') sound.playKnock(); else if (e === 'boom') { host.shake(0.5); L.burst(R.x + 90, F, 16, 260, false); sound.playLand(1); } else if (e === 'pat') { host.shake(0.08); sound.playLand(0.3); } else if (e === 'clonk') { host.shake(0.18); sound.playPuzzle('land'); } else if (e === 'leaps') sound.playWhoosh(); else if (e === 'nudge') sound.playRoadStepSoft(5); else if (e === 'proud') { sound.playRoadStep(7); sound.playRoadStepSoft(12); } else if (e === 'tock') { L.ring = { t: 0, x: u!.x, y: F - u!.up - 16, big: true }; L.burst(u!.x, F - u!.up - 16, 18, 330, true); host.shake(0.35); sound.playHitImpact(true); sound.playRoadStep(16); } else if (e === 'burnt') { L.burst(p.x, F + 6, 14, 260, true); sound.playPuzzle('land'); }
    }
    L.step(dt, q, p.x, u ?? f);
  },
  hears(e, host, g) { if (e.what === 'won' && g.i === 0) wallOf(g).known = host.shownBefore?.('the drake stands up') ?? false; if (e.what === 'miss') { sound.playLand(0.5); host.shake(0.2); } else if (e.what === 'won') sound.playRoadStep(16); },
  draw(c, layer, host, g) { const q = wallOf(g), L = lookOf(q), f = floorOf(g), u = turnOf(g); if (layer === 'world') drawWall(c, q, L, host.t, u ?? f); else if (layer === 'front') { if (u?.scene.on) drawEnd(c, u.scene, host.player, host.view, host.t); else if (u) drawOurs(c, u, L, host.t); else if (f) drawFlight(c, f, L, host.t); else drawCoal(c, q, L, host.t); } },
  knows(g): GuardDoes { const q = wallOf(g), f = floorOf(g), s = turnOf(g)?.scene; if (s?.on && !s.over) return s.part === 'near' && s.open ? { jump: true } : s.part === 'ball' && s.ball >= 1 ? { punch: true } : { off: true }; if (g.part !== 'plays') return {}; const u = turnOf(g); if (u) return u.part === 'mine' ? (u.did || u.now || u.proud > 0 || u.t < 1 ? {} : { jump: true }) : u.part === 'his' ? (u.t > 3 && !u.now ? (u.shows === 'duck' ? { ducks: true } : { jump: true }) : {}) : u.part === 'ours' && (u.waits || Math.abs(u.beat) < 0.2) ? { punch: true } : {}; if (f) { const to = f.aims, hot = f.stones[f.at]?.hot > 0; return f.his ? { punch: true } : to !== null && to !== f.at && !f.hop ? { goes: to > f.at ? 1 : -1 } : hot && !f.hop && to === null ? { goes: f.at > 1 ? -1 : 1 } : {}; } return g.part === 'plays' && q.his ? { punch: true } : {}; },
};
GUARDIANS.magmaDrake = DRAKE_CAST;
const block = (x0: number, x1: number, y: number, thick: number): Floor => ({ x0, x1, y, thick }) as Floor;
export const drakeLayout = (_s: Setting): DirectLayout => ({ width: W, height: HIGH, spawn: { x: X0 + 110, floor: F }, exit: { x: W - 20, floor: -900 }, gray: 'night', ownLight: true, beats: [{ name: 'nobody is home', x0: 0, x1: W, floors: [block(0, EDGE, F, HIGH - F), block(EDGE, DRAKE_WALL.x - WALL.w / 2, F + 90, HIGH - F - 90), block(DRAKE_WALL.x - WALL.w / 2, W, F, HIGH - F), block(0, X0, 40, F - 40), block(W - 40, W, 40, F - 40)], guardian: DRAKE_ROW }] });
