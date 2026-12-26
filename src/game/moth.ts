/**
 * THE OFFENDED MOTH (8-5, Klonoa: "Grab on, push off!"; ENG-W5F), the rule alone. She is on her own way across, along her own line. He touches her and his hands close by themselves: he hangs from her
 * feet, and she carries him on, sinking. A flick up kicks off her: he goes up, she goes DOWN; over a BUD she drops on to it, and it throws her back up: push, down, bud, up, there she is again, and he meets
 * her under his leaf. Beside one she falls past it, deep, and is too late back. A bud has thrown once and is shut till he starts again. Mashing does not do: without the leaf he is down before she is back.
 * From her `enough`th grab SHE HAS HAD ENOUGH: she turns her back on him and flies the other way for a breath (the lead, 12-24).
 * Her speed is her own: his thumb never changes it, so the moment is as long for every hand; and the next bud opens as she comes near, wide when a kick is right (the lead, 12-24).
 * One kind of bud SHUTS over her (`shuts`): he comes down standing on it, it bulges; his flick bursts it, she shoots up past him and now HER feet close on HIS paws: she lifts him up the whole cliff, sets
 * him down on top and looks away (the lead, 12-24: "it makes 'I'm sorry.' cost something").
 * World px, y down; pieces/mothPiece.ts runs her on a stage.
 */
export const MOTH = {
  /** her body's half width and height; how far from hanging right under her his hands still close (px, across, too high, too low); his feet hang this far under it */
  /** after misses (`soon` 1): his hands close from this much further off across (px), and she comes this much faster toward him (px/s) */
  kind: { x: 22, chase: 120, /** and a bud takes her from this much further off (times) */ bud: 0.6, /** ... and on Easy, where he learns it, from as much further off again */ easy: 2.2 },
  /** deeper than this under her line she is out of reach: it is lost, and over at once (px) */
  lost: 230,
  half: 40, tall: 30, reach: { x: 70, up: 84, down: 56 }, hang: 120, /** how fast his body swings in under her once his hands have closed (1/s): he is never yanked */ swing: 11,
  /** she cannot be taken again so soon after a bud has thrown her (s) */
  shy: 0.12,
  /** carrying him: how fast on (px/s), whatever his thumb does; how fast she sinks at first, and once she can no more (px/s), after so long (s) */
  carry: { on: 160, sink: 40, tired: 230, holds: 1.1, /** on Easy, from the second catch on, for the child who looks first (ENG-BOTS2's child thumb; the lead 12-26): so much longer (s), and so much slower on and down (times), so that the light, too, is longer under her */ looks: { longer: 1, slower: 0.58 } },
  /** on her way up from a bud she bends toward him: this fast at most (px/s), so quickly (px/s per s) */
  bends: { most: 380, by: 1500 },
  /** the kick: him up, her down, and him on the way he leans, as fast as a bud throws her on (px/s) */
  up: 700, down: 520, over: 150,
  /** she has had enough: so long the first time, so long each time after (s), so fast the other way (px/s) */
  backTurned: { first: 0.9, again: 0.38, vx: -160 },
  /** it is over: she comes down beside him, looks at him so long, and goes (s; px beside him) */
  part: { looks: 2, beside: 104, off: 420 },
  /** flying back up to her line, and on along it (px/s) */
  climb: 360, on: 215, cruise: 130,
  /** out of the shut bud (px/s); him up the cliff, and over on to it (px/s); clear of its top by so much (px); her back to him up there so long (s) */
  lift: { burst: 900, up: 275, over: 260, clear: 34, away: 1.5, /** the open sky: she slows down toward its top so (1/s); then across so fast, so quickly (px/s, px/s per s), and down at most so fast (px/s) */ sky: { slows: 2.6, over: 210, by: 260, down: 420 } },
  /** home again after he fell (px/s) */
  home: 900,
} as const;

/** what a bud does: she lands on one this near (px across), at this speed; it holds her a blink (s), and throws her so high over her line's height at the top (px), pulled down at `g` */
export const BUD = { /** it begins to open so long before she is over it, and is shut again so soon after (s) */ opens: 0.5, shuts: 0.2, near: 42, drop: 800, holds: 0.1, over: 6, g: 1650, /** no bud under her: so deep under her line, and she comes back so slowly (px, px/s) */ deep: 620, tired: 250, /** one that stays open: she goes to it from this far off (px) */ stays: { from: 175 /* (and with her back turned she drifts no further off than this, so it is one light till she is past; DIRECT-64) */ } } as const;
export interface BudRow { x: number; y: number; /** how far on it throws her, from itself to the top of her flight (px); under 0: it leans back, and throws her back */ on: number; /** it throws her this much higher than her line, and that is her line from then (px) */ rise?: number; /** a broader one: she lands on it from this near (px across; unset: BUD.near) */ near?: number; /** it shuts over her, and he stands on it */ shuts?: true; /** it lights up under her when a kick would do: only where he learns it */ tells?: true; /** it stands beside her, opens as she turns back to him, and stays open till she is past it: a kick from anywhere near does (BUD.stays) */ stays?: true }
/** THE GREAT MOON, much too near: a moth asleep (pieces/mothPiece.ts): its middle and how far round it is (px) */
export interface GreatMoth { x: number; y: number; r: number; /** she carries him on and sets him down here (his feet): the way out, with a door of its own. Unset: they fly out of the picture and the level is over */ lands?: { x: number; y: number } }
export interface MothRow { /** the quiet place (pieces/mothQuietPiece.ts): from `x0` to `x1`, its floor; an old hunters' net that hangs there; the old trunk; the bough no hop reaches, and the ferns on it; so high she flies with him (her y). She sits at this row's x */ quiet?: { x0: number; x1: number; floor: number; net: number; trunk: number; bough: { x0: number; x1: number; y: number }; ferns: number; top: number }; /** the way in (pieces/mothMeetPiece.ts): she sits on her flower on the roof of a wood: the wood from `x0` to `x1`, its floor, its roof; the bank behind her is at `x1` of this row, its top; and where she flies on to. `gleam`: her light goes by over the leaves once he is past here (x) */ meets?: { gleam: number; x0: number; x1: number; floor: number; roof: number; top: number; /** starlight falls through its leaves to here, thin so far to either side: there he can get out */ light: { x: number; y: number; half: number }; goes: { x: number; y: number } }; /** where she waits; her line's height */ x: number; y: number; /** she turns back here, and waits for him here too */ x1: number; buds: readonly BudRow[]; /** he keeps hold of her when his feet come down (pieces/alongPiece.ts) */ along?: true; /** a firefly crosses their way there, and she goes after it with him in tow (flyChase.ts); the row's petal `petal` hangs over its rounds */ chase?: import('./flyChase.ts').ChaseRow & { petal: number }; /** jars of fireflies she flies round (pieces/mothLightPiece.ts, a trial): where, how far round (px), which way (1 clockwise as seen), where she waits before it; `after`: over the same gap as the one before it, she comes to it only after him, when he has let go there */ lamps?: ReadonlyArray<{ x: number; y: number; r: number; dir?: 1 | -1; waits: { x: number; y: number }; after?: true; /** (with `after`) dark till he has brought her to it by this flower: she comes after him into the dark, he pushes off her over it, and it throws her up into the light (LAMP, FLOWER, LAMP) */ flower?: BudRow; /** he is past it from here on (x; unset: its own) */ until?: number; /** as he goes on its jar stays where it hangs, open and dark: its light has flown (pieces/mothFlyPiece.ts) */ opens?: true; /** she comes on to its circle at the foot, not on the near side */ foot?: true; /** an empty hook: its jar hangs here, over his bank, and he has to throw it over (pieces/mothLightPiece.ts THROW) */ jar?: { x: number; y: number; /** his hands close on her from so near across as she passes (px; unset: THROW.across) */ near?: number } }>; /** the light flies away (pieces/mothFlyPiece.ts): the jar it springs out of; where she waits for him at the edge; the far ledge: its x and its top */ fly?: { jar: { x: number; y: number }; x: number; y: number; ledge: number; top: number; /** the ledge is an island: there the firefly comes down and rests, and he with it */ rests?: { x: number; y: number }; /** from the island on: the slow wave is another one (mothFlyPiece.ts FLY.second) */ second?: true }; /** petals higher than his own two hops: only off her (alongPiece.ts) */ petals?: ReadonlyArray<{ x: number; y: number }>; /** how long she can hold him over this gap (s; unset: MOTH.carry.holds) */ holds?: number; /** the end of it all: no gap, only the bank before the great moon: she comes down beside him, he says he is sorry, and from there she comes along (pieces/mothPiece.ts) */ ends?: true; /** from this grab on she turns her back as soon as he hangs on (1 is the first); unset: never */ enough?: number; /** once he is over she comes down beside him, and he says sorry once more */ parts?: true; /** over the bud that shuts: where she sets him down (his feet), and petals beside the way up, for who swings */ lift?: { /** ... and she carries him on up into the open sky, so high over it (px), before she sets him down on it */ sky?: number; x: number; y: number; petals: ReadonlyArray<{ x: number; y: number }> }; /** as he comes to its edge the whole gap is shown once, its far bank too */ shows?: true; /** a fall here costs nothing: he is put back on the bank he left (where he learns it) */ free?: true }
export type MothMode = 'wait' | 'held' | 'back' | 'home' | 'drop' | 'bud' | 'thrown' | 'lands' | 'looks' | 'gone' | 'shut' | 'bursts' | 'lifts' | 'away' | 'friend';
export interface Moth { /** (lifting him, lift.sky) she has been at the top of it */ crest?: boolean; /** she leans over so far, his thumb's way (radians) */ lean?: number; /** he plays on Easy: from the second catch on she is slower with him, and holds him longer (MOTH.carry.looks) */ easy?: boolean; row: MothRow; x: number; y: number; vx: number; vy: number; mode: MothMode; /** s in this mode */ t: number; /** kicks since she last waited at home */ kicks: number; /** the bud she is on or came off, and which have thrown */ bud: number; spent: boolean[]; /** her line now */ line: number; /** how kind she is to him now (0..1) */ soon: number; /** s left of her shaking herself: she has bumped into the rock */ bump: number; /** how cross she is before he has pushed her at all here (0..1) */ mood?: number; /** she is not cross any more: he has brought her every petal */ glad?: boolean; /** his petals: how many, of how many there are, s since the first left his pouch, and where that was; they stay round her neck, and the places of the missing ones are seen */ wears?: { n: number; of: number; t: number; x: number; y: number } }
export const newMoth = (row: MothRow): Moth => ({ row, x: row.x, y: row.y, vx: 0, vy: 0, mode: 'wait', t: 0, kicks: 0, bud: -1, spent: row.buds.map(() => false), line: row.y, soon: 0, bump: 0 });

const to = (m: Moth, mode: MothMode) => { m.mode = mode; m.t = 0; };
/** are his hands on her (his x and feet y), and may he take her */
export const mothTaken = (m: Moth, x: number, feet: number, soon = 0): boolean =>
  m.y < m.line + MOTH.lost && (m.mode === 'wait' || m.mode === 'back' || (m.mode === 'thrown' && m.t > MOTH.shy)) && Math.abs(x - m.x) < MOTH.reach.x + MOTH.kind.x * soon && feet - MOTH.hang - m.y > -MOTH.reach.up && feet - MOTH.hang - m.y < MOTH.reach.down;
/** his hands close: she takes his way with her, and dips under him */
export function takeMoth(m: Moth, vx: number, vy: number): void { m.vx = Math.max(30, Math.min(270, vx)); m.vy = Math.max(0, Math.min(200, vy * 0.6)); to(m, 'held'); }
/** he kicks off */
export function kickMoth(m: Moth): void {
  m.vy = MOTH.down; m.vx *= 0.4; m.kicks++;
  m.bud = budUnder(m);
  to(m, 'drop');
}
/** how long she can hold him this time (s): the time her back is turned takes nothing off it */
export const mothHolds = (m: Moth): number => (m.row.holds ?? MOTH.carry.holds) + sulkOf(m) + (looksFirst(m) ? MOTH.carry.looks.longer : 0);
const looksFirst = (m: Moth): boolean => !!m.easy && m.kicks > 0 && !m.row.enough;
/** how long she sulks this time (s) */
export const sulkOf = (m: Moth): number => (!m.row.enough || m.kicks + 1 < m.row.enough ? 0 : m.kicks + 1 === m.row.enough ? MOTH.backTurned.first : MOTH.backTurned.again);
/** has she turned her back on him now */
export const sulks = (m: Moth): boolean => m.mode === 'held' && m.t < sulkOf(m);
/** the open bud a kick now would drop her on; -1: none */
export const budUnder = (m: Moth): number => sulks(m) ? -1 : m.row.buds.findIndex((b, i) => !m.spent[i] && b.y > m.y && (b.stays ? staysFor(m, b) : Math.abs(b.x - m.x) < (b.near ?? BUD.near) * (1 + MOTH.kind.bud * m.soon)));
const staysFor = (m: Moth, b: BudRow): boolean => m.kicks + 1 >= (m.row.enough ?? 0) && b.x - m.x < BUD.stays.from && m.x - b.x < (b.near ?? BUD.near);
/** how wide bud `i` stands open for her now (0..1): it begins BUD.opens s before a kick is right, is wide while it is, and shuts behind her. A rhythm to feel, not a light to react to */
export function budOpens(m: Moth, i: number): number {
  const b = m.row.buds[i], dx = b.x - m.x, off = Math.abs(dx) - (b.near ?? BUD.near) * (1 + MOTH.kind.bud * m.soon);
  // (while her back is turned all of them are dark: that says 'wait'; READ-1, the lead 12-25)
  if (m.mode !== 'held' || m.spent[i] || b.y <= m.y || sulks(m)) return 0;
  if (b.stays) return staysFor(m, b) ? 1 : 0;
  if (off <= 0) return 1;
  return Math.max(0, 1 - off / Math.max(60, Math.abs(m.vx)) / (dx * m.vx > 0 ? BUD.opens : BUD.shuts));
}
/** he has let go of her on firm ground: she shakes herself and flies back up to her line */
export const restMoth = (m: Moth): void => to(m, 'back');
export const sendHome = (m: Moth): void => { if (m.mode !== 'wait' && m.mode !== 'home' && m.mode !== 'gone') to(m, 'home'); };

const ease = (v: number, goal: number, by: number) => (v < goal ? Math.min(goal, v + by) : Math.max(goal, v - by));
/** one step. `soon` 0..1: how much sooner and nearer she comes back to him (after misses), toward `his` x */
export function stepMoth(m: Moth, dt: number, soon = 0, his = m.x): void {
  m.t += dt; m.soon = soon; if (m.bump > 0) m.bump -= dt;
  const M = MOTH, r = m.row;
  if (m.mode === 'held') {
    const C = M.carry, off = sulks(m), slow = looksFirst(m) ? C.looks.slower : 1, goal = off ? M.backTurned.vx : C.on * slow;
    m.vx = ease(m.vx, goal, (off ? 1100 : 420) * dt);
    if (m.vx < 0 && r.buds.some((b, i) => b.stays && !m.spent[i] && b.x - m.x <= BUD.stays.from && b.x - (m.x + m.vx * dt * 2) > BUD.stays.from)) m.vx = 0;
    m.vy = ease(m.vy, m.t > mothHolds(m) ? C.tired : C.sink * slow, (m.vy > C.sink ? 900 : 420) * dt);
  } else if (m.mode === 'drop') {
    const b = m.row.buds[m.bud];
    m.vy = ease(m.vy, BUD.drop, 2400 * dt);
    if (!b) { m.vx = ease(m.vx, 0, 300 * dt); if (m.y > m.line + BUD.deep) to(m, 'back'); }
    else {
      // (on to the middle of it)
      m.vx = (b.x - m.x) * 9;
      if (m.y + m.vy * dt >= b.y - MOTH.tall) { m.x = b.x; m.y = b.y - MOTH.tall; m.vx = m.vy = 0; m.spent[m.bud] = true; to(m, b.shuts ? 'shut' : 'bud'); return; }
    }
  } else if (m.mode === 'bud') {
    if (m.t >= BUD.holds) { const b = m.row.buds[m.bud]; m.line -= b.rise ?? 0; const h = m.y - (m.line - BUD.over), up = Math.sqrt(2 * BUD.g * h); m.vy = -up; m.vx = b.on / (up / BUD.g); to(m, 'thrown'); }
  } else if (m.mode === 'thrown') {
    m.vy += BUD.g * dt * (m.vy > -120 ? 0.45 : 1);
    // (a bud throws her on, and she bends toward where HE is: a thumb that leans back to stay over her and one that stays pushed on both meet her, from the first try; W8-PITCH-1, the lead 12-24)
    m.vx = ease(m.vx, Math.max(-M.bends.most, Math.min(M.bends.most, (his - m.x) * 5)), M.bends.by * dt);
    if (m.vy > 0) { m.vy = 0; to(m, 'back'); }
  } else if (m.mode === 'back') {
    const off = m.line - m.y, near = Math.abs(off) < 26;
    m.vy = ease(m.vy, Math.max(-(off < -60 ? BUD.tired : M.climb) * (1 + 0.25 * soon), Math.min(M.climb, off * 6)), 1500 * dt);
    const chase = soon > 0 ? Math.max(-M.kind.chase, Math.min(M.kind.chase, (his - m.x) * 3)) * Math.min(1, soon) : 0;
    m.vx = ease(m.vx, m.x >= r.x1 ? 0 : (near ? M.cruise : M.on) + chase, 700 * dt);
  } else if (m.mode === 'home') {
    const dx = r.x - m.x, dy = r.y - m.y, d = Math.hypot(dx, dy);
    if (d < M.home * dt) { m.x = r.x; m.y = r.y; m.vx = m.vy = 0; m.kicks = 0; m.bud = -1; m.spent.fill(false); m.line = r.y; to(m, 'wait'); return; }
    m.vx = (dx / d) * M.home; m.vy = (dy / d) * M.home;
  } else if (m.mode === 'gone') { m.vx = ease(m.vx, -M.part.off, 900 * dt); m.vy = ease(m.vy, -M.part.off * 0.7, 900 * dt); }
  else if (m.mode === 'bursts') { m.vx = 0; m.vy = -M.lift.burst; }
  else if (m.mode === 'lifts' && r.lift) {
    const top = r.lift.y - M.hang - M.lift.clear;
    if (r.lift.sky) {
      // (up, slower and slower, out into the open sky; there she hangs a moment, and down in a wide bow on to the cliff)
      const high = top - r.lift.sky, S = M.lift.sky; if (m.y < high + 5) m.crest = true;
      if (!m.crest) { m.vy = ease(m.vy, -Math.min(M.lift.up, Math.max(40, (m.y - high) * S.slows)), 2600 * dt); m.vx = ease(m.vx, 0, 900 * dt); }
      else { const left = Math.max(0, r.lift.x - m.x), t = Math.max(0.4, left / S.over); m.vx = ease(m.vx, S.over, S.by * dt); m.vy = ease(m.vy, Math.max(0, Math.min(S.down, ((top - m.y) / t) * 1.25)), 700 * dt); }
      m.x += m.vx * dt; m.y += m.vy * dt; return;
    }
    const up = m.y > top;
    m.vy = up ? ease(m.vy, -Math.min(M.lift.up, Math.max(60, (m.y - top) * 6)), 2600 * dt) : 0;
    m.vx = ease(m.vx, m.y < top + 40 ? M.lift.over : 0, 900 * dt);
  } else if (m.mode === 'away') { m.vx = ease(m.vx, 0, 900 * dt); m.vy = 0; if (m.t > M.lift.away) to(m, 'gone'); }
  else { m.vx = m.vy = 0; }
  m.x += m.vx * dt;
  m.y += m.vy * dt;
}
/** he stands before her gap again, and she is not there: she comes, even if she had gone for good (never a gap without its moth) */
export const callMoth = (m: Moth): void => { if (m.mode !== 'wait' && m.mode !== 'home') { const d = Math.hypot(m.x - m.row.x, m.y - m.row.y); if (d > 700) { m.x = m.row.x + 60; m.y = m.row.y - 640; } to(m, 'home'); } };
/** she never flies through rock: out at the side she is nearer to (a block, not a thin floor) */
export function roundRock(m: Moth, rocks: ReadonlyArray<{ x: number; y: number; width: number; height: number; broken?: boolean }>): void {
  const w = MOTH.half + 4;
  for (const q of rocks) if (!q.broken && q.height >= 50 && m.x > q.x - w && m.x < q.x + q.width + w && m.y > q.y - MOTH.tall && m.y < q.y + q.height) {
    if (m.y < q.y + 6) { m.y = q.y - MOTH.tall; m.vy = Math.min(0, m.vy); } else { m.x = m.x < q.x + q.width / 2 ? q.x - w : q.x + q.width + w; m.vx = 0; }
  }
}
/** she has bumped into the rock with him: no more sulking this time, she turns */
export const turnMoth = (m: Moth): void => { m.t = Math.max(m.t, sulkOf(m)); m.vx = 150; m.bump = 0.4; };
/** his flick bursts the bud she is shut in */
export const burstMoth = (m: Moth): void => { m.kicks = 0; to(m, 'bursts'); };
/** her feet close on his paws */
export const liftHim = (m: Moth): void => { m.crest = false; to(m, 'lifts'); };
/** has she brought him over the top; then she lets go of him, and looks away */
export const setsDown = (m: Moth): boolean => { if (m.mode !== 'lifts' || !m.row.lift || m.x < m.row.lift.x || (m.row.lift.sky && (!m.crest || m.y < m.row.lift.y - MOTH.hang - MOTH.lift.clear - 26))) return false; to(m, 'away'); return true; };
/** he is over: she comes down beside him, whose feet are at (x, y); then looks at him; then goes. True once, as she has come down */
export function partMoth(m: Moth, dt: number, x: number, y: number, edge = -Infinity): boolean {
  if (m.mode === 'gone' || m.mode === 'looks') { if (m.mode === 'looks' && m.t > MOTH.part.looks) { m.vy = -120; to(m, 'gone'); } return false; }
  // (from wherever she is, out of sight or not, she is with him in half a second or so)
  if (m.mode !== 'lands') { to(m, 'lands'); const far = Math.hypot(x - m.x, y - m.y); if (far > 420) { m.x = x + ((m.x - x) * 420) / far; m.y = y + ((m.y - y) * 420) / far; } }
  // (up round the rock's edge first, never through it)
  const under = m.y > y - MOTH.tall - 2 && m.x < edge, dx = (under ? edge - MOTH.half - 6 : x + MOTH.part.beside) - m.x, dy = (under ? y - 90 : y - MOTH.tall - 4) - m.y, d = Math.hypot(dx, dy), v = Math.min(d / Math.max(dt, 1e-6), 760);
  m.x += (dx / Math.max(d, 1)) * v * dt; m.y += (dy / Math.max(d, 1)) * v * dt;
  if (d > 3) return false;
  to(m, 'looks');
  return true;
}
