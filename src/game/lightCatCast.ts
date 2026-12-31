/**
 * HE'S A CAT, AS A GUARDIAN (guardian.ts's frame; ENG-W6HERD): what the frame asks of him: his three rounds in one hall, where his mouth is, what the picture holds, his sounds, Pokey under his paw, and what a hand that knows
 * the way does next. His rule is lightCat.ts, his picture lightCatArt.ts; the hall is his row's own (`hall`), so nothing here knows a level.
 */
import { sound } from './audio.ts';
import { GUARDIANS, type GuardDoes, type GuardianCast, type GuardianRow } from './guardian.ts';
import type { PieceHost } from './stagePiece.types.ts';
import { drawHeroSprite } from './heroSprite.ts';
import { CAT, CatHall, CatRound, type CatRow } from './lightCat.ts';
import { carries, drawBead, drawCat, drawHall, drawMarks } from './lightCatArt.ts';

/** his row, and the hall he guards */
export interface CatGuardianRow extends GuardianRow { hall: CatRow }
const HEARD = new WeakMap<CatHall, { n: number; purrs: number }>();
const hallOf = (g: { rounds: readonly unknown[] }) => (g.rounds[0] as CatRound).H;
/** the floors of his mushrooms (level310.ts lays them; here they grow with them) */
const CAPS = new WeakMap<object, PieceHost['platforms'][number][]>();
export const CAT_CAST: GuardianCast = {
  rounds: (row, easy) => { const H = new CatHall((row as CatGuardianRow).hall, easy ? CAT.easy : CAT.normal, easy); return [0, 1, 2].map((i) => new CatRound(i, H)); },
  mouth: (g) => { const H = hallOf(g), x = H.x + H.d * 80, flat = H.mode === 'flat', y = H.R.floor - H.h - (flat ? 122 : H.mode === 'sits' || H.mode === 'washes' || H.mode === 'aloof' || H.smug ? 178 : 150); return { x, y, head: { x0: x - 50, x1: x + 50, y: y + 72 } }; },
  // (only where he comes down does his paw cost a heart: `leaps`, landed)
  winds: (g) => hallOf(g).mode !== 'leaps',
  // (Dot's card lay over his face, sideways, 12-30: his face, wherever it is, and the light are to be seen)
  wants: (g) => { const H = hallOf(g), b = H.bead, y = H.R.floor - H.h, up = H.mode === 'sits' || H.mode === 'washes' || H.mode === 'aloof' || H.smug, a = H.x + H.d * 5, z = H.x + H.d * 128; return [{ x0: Math.min(a, z), x1: Math.max(a, z), y0: y - (up ? 185 : 150), y1: y - (up ? 75 : 5) }, ...(b.mode === 'under' || b.h < 0 ? [] : [{ x0: b.x - 26, x1: b.x + 26, y0: H.R.floor - b.h - 26, y1: H.R.floor - b.h + 26 }])]; },
  // (Pokey, the light and him: the three are what it is about. As near as they let it)
  look(g, p, v) {
    const H = hallOf(g), b = H.bead, up = v.h > v.w, most = up ? 523 : 900, xs = [p.x - 30, p.x + 30], add = (x0: number, x1: number) => { const a = Math.min(xs[0], x0), z = Math.max(xs[1], x1); if (z - a <= most) { xs[0] = a; xs[1] = z; } }, head = H.x + H.d * 118;
    // (round three opens on the two of them, him and the one he guards; with Pokey, if he is near enough)
    const opens = g.i === 2 && !H.spots && !H.bats && H.bead.mode !== 'flies' && (g.part === 'opens' || (g.part === 'plays' && (g.t < 1.7 || (H.apart && H.shown < CAT.far.shown)))), great = H.R.caps[H.last].x + 105;
    if (opens) { /* (he walks there from far off, Pokey is out of it: the picture goes with him, till he sits. DIRECT-62, 12-30) */ const far = H.R.guards - H.x > 150, end = far ? Math.min(great, H.x + 190) : great, x0 = Math.min(H.x - (far ? 150 : 60), ...(end - p.x + 40 <= most ? [p.x - 40] : [])); if (far) return { x0, x1: end, y0: H.R.floor - (up ? 330 : 190), y1: H.R.floor + (up ? 50 : 10), wide: up ? 1.39 : 1.52, foot: 0.74, rate: 4, near: true }; return { x0, x1: great, y0: H.R.floor - (up ? 330 : 190), y1: H.R.floor + (up ? 50 : 10), wide: up ? 1.39 : 1.52, foot: 0.74, rate: 2.5, near: true }; }
    // (he has it, and drops off: he is the picture, all of him and what he pats, wherever it was thrown from; Pokey too, if he is near enough. DIRECT-62, 12-30)
    if (H.mode === 'flat' || (H.done && (g.part === 'end' || g.part === 'over'))) { let x0 = H.x - 235, x1 = H.x + 165; if (p.x < x0 && x1 - p.x + 40 <= most) x0 = p.x - 40; if (p.x > x1 && p.x + 40 - x0 <= most) x1 = p.x + 40; return { x0: Math.max(H.R.x0, x0), x1: Math.min(H.R.x1, x1), y0: H.R.floor - (up ? 330 : H.h + 170), y1: H.R.floor + (up ? 50 : 10), wide: up ? 1.39 : 1.52, foot: 0.74, rate: 2.5, near: true }; }
    // (his face before the rest of him: under his paw there is nothing, and that has to be seen)
    if (H.mode === 'leaps' || H.mode === 'wiggles' || H.mode === 'aloof') add(H.to - 30, H.to + 30 + 50 * H.d); if (b.mode !== 'under' && b.h > -50) add(b.x - 24, b.x + 24); add(Math.min(H.x, head), Math.max(H.x, head)); add(Math.min(H.x - 110 * H.d, head), Math.max(H.x - 110 * H.d, head));
    const high = Math.max(...H.R.caps.map((c, k) => (H.wants(k) && Math.abs(c.x - p.x) < 520 ? c.high + 36 : 0)), H.h + 100, 170);
    return { x0: Math.max(H.R.x0, xs[0]), x1: Math.min(H.R.x1, xs[1]), y0: H.R.floor - (up ? 330 : high), y1: H.R.floor + (up ? 50 : 10), wide: up ? 1.39 : 1.52, foot: 0.74, rate: 2.5, near: true };
  },
  // (WHAT LOOKS LIKE A STEP IS A STEP: a bud holds him as a stool does, and one that opens lifts him up with it)
  steps(_dt, host, g) {
    const H = hallOf(g), R = H.R, p = host.player; let L = CAPS.get(H); if (!L || !host.platforms.includes(L[0])) CAPS.set(H, (L = R.caps.map((c) => host.platforms.find((q) => q.height < 30 && q.x < c.x && q.x + q.width > c.x && q.y < R.floor - 20)!)));
    L.forEach((q, k) => { if (!q) return; const s = H.shape(k), y = R.floor - s.high, half = s.half * 0.9; if (p.grounded && Math.abs(p.y - q.y) < 2 && p.x > q.x - 6 && p.x < q.x + q.width + 6 && y !== q.y) p.y = y; q.y = y; q.x = R.caps[k].x - half; q.width = 2 * half; });
  },
  // (four soft feet come down on the ground, or on a cap; and, nobody asked him to, he purrs. All of it sounds we own but the purr)
  runs(host, g) {
    const H = hallOf(g), p = host.player; H.hears = !!g.word && g.word.word.when === 'help' && g.word.t < CAT.hears;
    // (he makes room while the big one is still up there: he stood before that face and hid the last joke of all, 12-30)
    if (H.done && g.part === 'end' && g.t < 6) { const at = H.lying; if (p.x > at - 285 && p.x < at + 100) { p.vx = -260; p.facing = -1; } else if (p.facing < 0 && p.x < at) { p.vx = 0; p.facing = 1; } }
    const was = HEARD.get(H) ?? { n: 0, purrs: 0 }; HEARD.set(H, was); if (H.log.length < was.n) was.n = 0;
    for (const l of H.log.slice(was.n)) if (l === 'nothing' || l === 'claws' || l === 'soft' || l === 'hit' || l.startsWith('cap')) { if (l !== 'hit') { sound.playLand(1); host.shake(0.12); } } else if (l === 'mine') sound.playLand(0.45); was.n = H.log.length;
    if (H.mode !== 'flat') { was.purrs = 0; return; } const T = H.t - CAT.pat;
    if (T > CAT.purrs.from + was.purrs * CAT.purrs.each) { was.purrs++; sound.playCatPurr(0.85); }
  },
  draw(c, layer, host, g) {
    const H = hallOf(g), over = H.mode === 'leaps' || H.flat < 1.2;
    if (layer === 'world') { carries(H, host.t, host.player); drawHall(c, H, host.view, host.t); drawBead(c, H, host.t, 'shine', host.player); if (!over) drawCat(c, H, host.t); if (H.bead.mode !== 'held') drawBead(c, H, host.t, 'bead'); }
    else if (layer === 'front') { if (over) drawCat(c, H, host.t); if (H.bead.mode === 'held') drawBead(c, H, host.t, 'bead', host.player); /* (one thing over his head at a time) */ if (!g.word) drawMarks(c, H); }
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
      // (he holds that side: past him, and on that way)
      if (H.knows) return !H.past || d !== H.side ? acts({ goes: H.side }) : acts({ punch: true });
      return acts(clear(d) ? { punch: true } : { goes: -d as 1 | -1 }); }
    const k = i === 2 ? H.last : ([1, 2, 0, 3, 4].find((q) => !H.lit[q]) ?? 0), high = R.caps[k].high, tall = high > 140, reach = CatHall.reach(high, tall ? 95 : 0) + 18, cap = R.caps[k].x, right = i === 2 || cap - reach > R.x0 + 30, x = right ? cap - reach : cap + reach, d = right ? 1 : -1;
    // (from up on a mushroom the tall one is in the way: down first)
    if (h.grounded && H.behind(h.x, R.floor - h.y, k)) return { goes: cap > h.x ? 1 : -1 };
    // (Dot says it, and it is so: he washes for nobody he cannot see)
    if (i === 2 && H.apart) return { goes: H.x > h.x ? 1 : -1 };
    // (whichever side of it he is, looking at it and as far as a throw goes: he throws. He walked to and fro for one spot, 12-30)
    if (!tall && i === 1 && !busy) { const gap = cap - h.x, off = Math.abs(gap), wide = CAT.cap.half + H.aims(k) - 30; if (Math.sign(gap) === h.facing && off < reach + wide && (H.tries[k] > 0 || off > reach - wide || /* (he does not look for the very spot for ever: a slow hand ran past it to and fro, the light in his hands, 45 s long, and that is what the cat leapt at) */ H.held > 1.4)) return { punch: true }; }
    if (Math.abs(x - h.x) > (Math.abs(h.vx) > 30 && h.facing !== d ? 40 : CAT.cap.half + H.aims(k) - 25)) return { goes: x > h.x ? 1 : -1 }; if (h.facing !== d) return { goes: /* (room to turn round in) */ i === 2 && h.x > x - 60 ? -1 : d }; if (busy || (i === 2 && !H.gone)) return {}; if (tall) return h.grounded ? { jump: true } : { punch: true }; return { punch: true };
  },
};
GUARDIANS.lightCat = CAT_CAST;
