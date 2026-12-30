/**
 * HE'S A CAT: 3-10 anew, painted, all three rounds (lightCat.ts, lightCatArt.ts on guardian.ts; W8-PITCH-2's page bosses-3-4.md, first pick; ENG-W6HERD, the lead 12-26). It ends as the third mushroom is lit.
 * `window.__play('8-76')`, `?fixture=cat`, or its own page (tools/testlink/build.py --toy cat); in no world's list. THE WORDS ARE THE BUILDER'S, for the toy alone, but Dot's line of round one, which is the page's.
 * A toy HARNESS (generalitycheck.ts exempts *Harness.ts).
 */
import { sound } from '../audio.ts';
import { GUARDIANS, type GuardDoes, type GuardHim, type GuardianCast, type GuardianRow } from '../guardian.ts';
import { drawHeroSprite } from '../heroSprite.ts';
import { CAT, CatHall, CatRound, type CatRow } from '../lightCat.ts';
import { drawBead, drawCat, drawHall, drawMarks } from '../lightCatArt.ts';
import type { DirectLayout, Floor, Setting } from './lay.ts';

export const CAT_TOY = '8-76';
const F = 900, W = 1800;
export const CAT_HALL: CatRow = { x0: 40, x1: W - 40, floor: F, light: 290, cat: 660, caps: [{ x: 125, high: 92 }, { x: 470, high: 92 }, { x: 800, high: 92 }, { x: 1150, high: 190 }, { x: 1375, high: 92 }, { x: 1600, high: 110, spots: 3 }], guards: 1505 };
const room = { x0: 40, x1: W - 40 };
export const CAT_ROW: GuardianRow = {
  cast: 'lightCat', name: 'Shadow Prowler', need: 3, helpAgain: true, end: { moments: [[1.2, 'flat'], [4.6, 'looks']], lasts: 11.5 },
  rounds: [{ start: 170, floor: F, room, need: 5 }, { start: 170, floor: F, room, comes: 'stays', need: 5 }, { start: 1200, floor: F, room, comes: 'stays' }],
  words: [
    { when: 'opens', round: 0, text: 'Nobody passes me in the dark. Nobody.' }, { when: 'cue', cue: 'home', round: 0, who: 'Dot', text: 'He\'s a cat. Throw it!' }, { when: 'help', round: 0, who: 'Dot', text: 'Tap to throw. Far away from you!' }, { when: 'free', round: 0, text: 'I was aiming for the light.' }, { when: 'cue', cue: 'soft', who: 'Dot', text: 'Let him chase it! Not you!' }, { when: 'cue', cue: 'mine', round: 0, text: 'Mine. Obviously.' }, { when: 'cue', cue: 'there', round: 0, who: 'Dot', text: 'He waits there! Throw the other way!' },
    { when: 'opens', round: 1, text: 'I was only stretching.' }, { when: 'cue', cue: 'lit', round: 1, text: 'That one woke up. Not me.' }, { when: 'cue', cue: 'takes', text: 'Mmf. Mmf mmf.' }, { when: 'cue', cue: 'fetch', who: 'Dot', text: 'Get it back! Go to him!' }, { when: 'help', round: 1, who: 'Dot', text: 'Get it up on the mushroom!' }, { when: 'cue', cue: 'tall', round: 1, who: 'Dot', text: 'That one is tall. Hop, then throw!' },
    { when: 'opens', round: 2, text: 'This one I guard. I see everything.' }, { when: 'cue', cue: 'lit', round: 2, text: 'That was the floor\'s fault.' }, { when: 'help', round: 2, who: 'Dot', text: 'Stand still. He\'ll wash. Then throw!' },
    { when: 'given', text: 'Fine. I touched it. Once.' }, { when: 'end', at: 5, text: 'Did anyone see that?' },
  ],
};
const HEARD = new WeakMap<CatHall, { n: number; purrs: number; fell: boolean }>();
const hallOf = (g: { rounds: readonly unknown[] }) => (g.rounds[0] as CatRound).H;
export const CAT_CAST: GuardianCast = {
  rounds: (_row, easy) => { const H = new CatHall(CAT_HALL, easy ? CAT.easy : CAT.normal, easy); return [0, 1, 2].map((i) => new CatRound(i, H)); },
  mouth: (g) => { const H = hallOf(g), x = H.x + H.d * 80, flat = H.mode === 'flat', y = F - H.h - (flat ? 122 : 150); return { x, y, head: { x0: x - 50, x1: x + 50, y: y + 72 } }; },
  // (Pokey, the light and him: the three are what it is about. As near as they let it)
  look(g, p, v) {
    const H = hallOf(g), b = H.bead, up = v.h > v.w, most = up ? 523 : 900, xs = [p.x - 30, p.x + 30], add = (x0: number, x1: number) => { const a = Math.min(xs[0], x0), z = Math.max(xs[1], x1); if (z - a <= most) { xs[0] = a; xs[1] = z; } }, head = H.x + H.d * 118;
    // (round three opens on the two of them, him and the one he guards; with Pokey, if he is near enough)
    const opens = g.i === 2 && !H.spots && !H.bats && H.bead.mode !== 'flies' && (g.part === 'opens' || (g.part === 'plays' && g.t < 1.7)), great = H.R.caps[H.last].x + 105;
    if (opens) { const x0 = Math.min(H.x - 60, ...(great - p.x + 40 <= most ? [p.x - 40] : [])); return { x0, x1: great, y0: F - (up ? 330 : 190), y1: F + (up ? 50 : 10), wide: up ? 1.39 : 1.52, foot: 0.74, rate: 2.5, near: true }; }
    // (his face before the rest of him: under his paw there is nothing, and that has to be seen)
    if (H.mode === 'leaps' || H.mode === 'wiggles' || H.mode === 'aloof') add(H.to - 30, H.to + 30 + 50 * H.d); if (b.mode !== 'under' && b.h > -50) add(b.x - 24, b.x + 24); add(Math.min(H.x, head), Math.max(H.x, head)); add(Math.min(H.x - 110 * H.d, head), Math.max(H.x - 110 * H.d, head));
    const high = Math.max(...H.R.caps.map((c, k) => (H.wants(k) && Math.abs(c.x - p.x) < 520 ? c.high + 36 : 0)), H.h + 100, 170);
    return { x0: Math.max(H.R.x0, xs[0]), x1: Math.min(H.R.x1, xs[1]), y0: F - (up ? 330 : high), y1: F + (up ? 50 : 10), wide: up ? 1.39 : 1.52, foot: 0.74, rate: 2.5, near: true };
  },
  // (four soft feet come down on the ground, or on a cap; the iron ring on the floor; and, nobody asked him to, he purrs. All of it sounds we own but the purr)
  runs(host, g) {
    const H = hallOf(g), was = HEARD.get(H) ?? { n: 0, purrs: 0, fell: false }; HEARD.set(H, was); if (H.log.length < was.n) was.n = 0;
    for (const l of H.log.slice(was.n)) if (l === 'nothing' || l === 'claws' || l === 'soft' || l === 'hit' || l.startsWith('cap')) { if (l !== 'hit') { sound.playLand(1); host.shake(0.12); } } else if (l === 'mine') sound.playLand(0.45); was.n = H.log.length;
    if (H.mode !== 'flat') { was.purrs = 0; was.fell = false; return; } const T = H.t - CAT.pat; if (!was.fell && T > CAT.falls + 0.42) { was.fell = true; sound.playStoneClick(); }
    if (T > CAT.purrs.from + was.purrs * CAT.purrs.each) { was.purrs++; sound.playCatPurr(0.85); }
  },
  draw(c, layer, host, g) {
    const H = hallOf(g), over = H.mode === 'leaps' || H.flat < 1.2;
    if (layer === 'world') { drawHall(c, H, host.view, host.t); drawBead(c, H, host.t, 'shine'); if (!over) drawCat(c, H, host.t); if (H.bead.mode !== 'held') drawBead(c, H, host.t, 'bead'); }
    else if (layer === 'front') { if (over) drawCat(c, H, host.t); if (H.bead.mode === 'held') drawBead(c, H, host.t, 'bead'); /* (one thing over his head at a time) */ if (!g.word) drawMarks(c, H); }
  },
  // (under his paw: flat as a leaf, and then himself again)
  hero(c, host, g) { const f = hallOf(g).flat; if (f > 0.75) return false; const p = host.player, k = f < 0.55 ? 0.36 : 0.36 + 0.64 * ((f - 0.55) / 0.2); c.save(); c.translate(p.x, p.y); c.scale(1 + 0.45 * (1 - k), k); c.translate(-p.x, -p.y); const did = drawHeroSprite(c, { ...p, vx: 0, vy: 0 }, host.t); c.restore(); return did; },
  hears(e, host, g) { const H = hallOf(g); if (e.what === 'got') sound.playRoadStep([0, 4, 7][Math.min(2, g.have - 1)] ?? 0); else if (e.what === 'miss') { sound.playLand(0.5); host.shake(0.2); } else if (e.what === 'won') sound.playRoadStep(12); void H; },
  knows(g, h): GuardDoes {
    const H = hallOf(g), b = H.bead, R = H.R, i = g.i; if (g.part !== 'plays' && b.mode !== 'mouth') return {};
    if (b.mode === 'lies') return { goes: b.x > h.x ? 1 : -1 };
    if (b.mode === 'mouth') return Math.abs(H.x - h.x) > 100 ? { goes: H.x > h.x ? 1 : -1 } : {};
    // (out of the way of where he is to land)
    if (b.mode !== 'held') { const at = H.mode === 'leaps' || H.mode === 'wiggles' ? H.to : b.x; if ((b.mode === 'rests' || H.mode === 'wiggles') && H.onto === null && b.on === null && Math.abs(h.x - at) < 125) { const d = h.x < at ? -1 : 1, free = d < 0 ? h.x - R.x0 > 150 : R.x1 - h.x > 150; return { goes: (free ? d : -d) as 1 | -1 }; } return {}; }
    // (while he is busy one goes where one wants to throw from; and throws when he looks)
    const busy = H.mode === 'leaps' || H.mode === 'puzzled' || H.mode === 'down', acts = (d: GuardDoes): GuardDoes => (busy && !d.goes ? {} : d);
    if (i === 0) { const d = h.facing < 0 ? -1 : 1, clear = (k: number) => (k > 0 ? R.x1 - h.x : h.x - R.x0) > (k === d ? 400 : 500);
      // (he sits where it would come down: turn round, or go nearer and throw it over him)
      if (H.knows) { const good = (k: 1 | -1) => clear(k) && Math.abs(H.lies(h.x, k) - H.x) > CAT.waitsThere.has + 40; if (good(d)) return acts({ punch: true }); if (good(-d as 1 | -1)) return acts({ goes: -d as 1 | -1 }); return acts({ goes: (H.x > h.x ? 1 : -1) }); }
      return acts(clear(d) ? { punch: true } : { goes: -d as 1 | -1 }); }
    const k = i === 2 ? H.last : ([1, 2, 0, 3, 4].find((q) => !H.lit[q]) ?? 0), high = R.caps[k].high, tall = high > 140, reach = CatHall.reach(high, tall ? 95 : 0) + 18, cap = R.caps[k].x, right = i === 2 || cap - reach > R.x0 + 30, x = right ? cap - reach : cap + reach, d = right ? 1 : -1;
    if (Math.abs(x - h.x) > (Math.abs(h.vx) > 30 && h.facing !== d ? 40 : CAT.cap.half + H.aims(k) - 25)) return { goes: x > h.x ? 1 : -1 }; if (h.facing !== d) return { goes: /* (room to turn round in) */ i === 2 && h.x > x - 60 ? -1 : d }; if (busy || (i === 2 && !H.gone)) return {}; if (tall) return h.grounded ? { jump: true } : { punch: true }; return { punch: true };
  },
};
GUARDIANS.lightCat = CAT_CAST;
const block = (x0: number, x1: number, y: number, thick: number): Floor => ({ x0, x1, y, thick }) as Floor;
export const catLayout = (_s: Setting): DirectLayout => ({ width: W, height: F + 420, spawn: { x: 170, floor: F }, exit: { x: W - 20, floor: -900 }, gray: 'night', ownLight: true, beats: [{ name: 'he is a cat', x0: 0, x1: W, floors: [block(0, W, F, 420), block(0, 40, 100, F - 100), block(W - 40, W, 100, F - 100)], guardian: CAT_ROW }] });
export type { GuardHim };
