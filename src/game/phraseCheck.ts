/**
 * phraseCheck — THE BUILDER'S PHRASE CHECK (ENG-34E; reference/plans/3-4-PIECES.md, the ENG-34E line and the 12:21 PM ruling). A direct
 * level (direct/lay.ts) that lays listening ledges (phrase.ts) is held to two rules, on the setting it is laid for (Easy stretches the
 * bar), and lay.ts throws on a fault, by name, as the bar's other faults do:
 *
 *   1. EVERY NOTE ON ITS BEAT. Each note of each phrase (a hum thread's `note.phrase` names the ledge; a hum climb's grab and its knots,
 *      thread.ts noteBeats) can be reached ON ITS BEAT of the phrase by a sloth who sets off on its ONE (the worst case: stepping off the
 *      ledge right on a ONE starts the phrase at once; any later step-off only gives him more time, and he may always wait): his earliest
 *      arrival at full pace (a run on the floor, his creep on a root, a knot a beat up a hum climb) is no later than the note's beat, and
 *      the note's beat lies inside the phrase's bars. The pace numbers are REACH below; phraseCheck.test.ts flies each one in the real
 *      engine through the game's own InputEngine (never this formula alone): the flown arrival is never later than the one credited here.
 *   2. NO HAZARD HE CAN FAIL BY DESIGN IN A PHRASE'S REACH. A soft-water splash (both settings) or a soft fall (Easy) while a phrase counts
 *      in or plays puts him back on its ledge (engine.ts splashToLedge, softFall), and so does a lost life (the ledge is his put-back
 *      place). So ahead of a ledge, as far as he can run at full speed while its phrase can still be playing (a ONE up to a bar after he
 *      steps off, then its bars: (bars + 1) x bar), no liana catch, no cap row (any pad), no soft-water gap and no fall gap may lie,
 *      UNLESS the ledge's row names that stretch as an intended put-back (lay.ts `putBack`), or the soft water's own put-back spot is on
 *      the ledge already (the put-back IS the water's own). Behind the ledge a put-back onto it is a step forward, never a loop: only
 *      ahead is held. Found by ENG-34A-2's bots: a 4-bar phrase over two lianas looped the kid and adult into 16-24 rescues per 16 seeds.
 *
 *   0. ITS FIRST CATCH OVER GROUND (the lead, 10:04 and 10:11 PM 12-08): a phrase's first catch from below (a root, a hum climb) has floor
 *      under at least COUNT_IN_FLOOR (3/5) of its count-in stretch (the root's near end to the first note; a climb's foot), ending a
 *      running jump's flight short of the first note by 0b, so it is never caught only by a jump off a
 *      lip over water or a pit: a child presses a quarter of its lip jumps late, after walking off (castBots' FT_CHILD_EASY), and a late
 *      press over a phrase's water sets him back on its ledge again and again (ENG-34E's child, the old hum toy: 4 times running).
 *
 *   0b. A CREPT NOTE IS MET ONLY HANGING (the lead, 10:09 and 10:18 PM 12-08): a thread over a root's phrase is refused if a standing body
 *      on a floor reaching within STAND_SHORT of its line can meet it, or if a floor under its root ends, on its approach, within a running
 *      lip jump's flight (flightShort: REACH.carry flown) of it (it would be played on foot first, off the root: the skilled bots' clean creeps fell from 160/160 to 60/160).
 *
 * A note the check cannot place (a thread he never meets, a phrase that changes roots, a root with no floor to catch it from) is a fault
 * too: a check that cannot judge never credits. Pure (no canvas, no engine, no stage ids).
 */
import { PHYS } from './physics.ts';
import { HANG_DROP, ROOT_SPEED } from './rope.ts';
import { BODY_W } from './narrowBank.ts';
import { HUM, noteBeats, type Thread } from './thread.ts';
import { tempoBar, tempoBeat, type TempoSpec } from './tempo.ts';
import type { ListeningLedge } from './phrase.ts';
import type { Platform, Rope, Vine } from './types.ts';

/**
 * The paces the check credits him (each FLOWN, phraseCheck.test.ts, on both settings, from a ledge's end through InputEngine):
 *   run    his full run on a floor (px/s; physics.ts PHYS.maxRun): the reach in time of a phrase, and a walk to a note;
 *   creep  his creep along a root (px/s; rope.ts ROOT_SPEED; flown: notes a beat of creep apart cross exactly a beat apart);
 *   catch  from leaving the floor to holding a root over it (s), with NO ground credited while he rises (flown: 0.27 s Normal, 0.20 s
 *          Easy for a running jump that also carries him on; the credit is the slower of a standing catch and more);
 *   slack  how late a note may come at full pace and still be on its beat (s): a step, so a layout rounded to the pixel passes and a
 *          note a beat too far (0.95 s on the toys) never does. The judge's own window (thread.ts HUM.window) is his thumb's, not the layout's.
 */
export const REACH = {
  run: PHYS.maxRun, creep: ROOT_SPEED, catch: 0.4, slack: 1 / 30,
  /** how far past a floor's end his middle gets before he holds a root over it, on a running lip jump (px; FLOWN by phraseCheck.test,
   *  which fails if this is not the flight's): the most of any press from a few frames before his last grounded frame to the engine's
   *  last forgiveness frame after walking off (a late press is a real thumb: the child's is 2-11 frames late). Normal and Easy alike */
  carry: { normal: 116.5, easy: 116.5 },
} as const;

/** the principle of rule 0b, in the words its faults give */
export const MET_HANGING = 'a crept note is met only hanging: no standing body on a floor under the root, and no running lip jump\'s flight from that floor before he holds, reaches it';
/** how far short of a crept note a floor under its root must END (px): the furthest a standing sloth's middle gets past a floor's end is
 *  under half his body box (narrowBank.ts BODY_W: 22; flown 14.9 px, phraseCheck.test), and one frame of his run (PHYS.maxRun / 30, 9.5)
 *  more; his middle crossing a thread's line is what meets it (threadPiece.ts), so from a floor ending here he never meets it on foot */
export const STAND_SHORT = BODY_W / 2 + PHYS.maxRun / 30;
/** how far short of a crept note a floor under its root, on its approach, must END (px, per setting): a running lip jump's flight from it
 *  (REACH.carry, flown, late presses in) and one frame of his run more, so no jump off that floor reaches the note before he holds */
export const flightShort = (easy: boolean): number => REACH.carry[easy ? 'easy' : 'normal'] + PHYS.maxRun / 30;
/** how much of a phrase's first root's count-in stretch (its near end to the first note) has floor under it, at least: three fifths. He
 *  catches the root anywhere over the floor and stops to hear the beat; the floor must end a running jump's flight short of the first
 *  note (flightShort), so a running catch is never made over the last stretch; 3/5 still refuses a lip at the root's start (the old toy:
 *  14%) and leaves the flight its room (the toy: 61% Normal, 66% Easy; the lead's ruling (Y), 10:20 PM 12-08) */
export const COUNT_IN_FLOOR = 0.6;

/** a stretch ahead of a ledge where a put-back to it is the level's intent (lay.ts: the ledge row's `putBack`) */
export interface PutBack { x0: number; x1: number }
/** a listening ledge as the check reads it: the ledge, and the stretches named as intended put-backs */
export type CheckedLedge = ListeningLedge & { putBack?: readonly PutBack[] };

export interface PhraseStage {
  platforms: readonly Platform[];
  vines: readonly Vine[];
  ropes: readonly Rope[];
  threads: readonly Thread[];
  safeWater?: ReadonlyArray<{ x0: number; x1: number; backX: number; backY: number }>;
  width: number;
}

/** how far ahead of a ledge he can be while its phrase can still be playing (px): a full run for a bar and its bars */
export const phraseReach = (l: Pick<ListeningLedge, 'bars'>, tempo: TempoSpec, easy: boolean): number => REACH.run * (l.bars + 1) * tempoBar(tempo, easy);

const still = (q: Platform) => !q.pad && !q.ride && !q.drift && !q.wheel && !q.lift && q.type !== 'fragile' && q.type !== 'moving' && !q.lily;
/** a root's end-cap (lay.ts CAP: a shelf set over a root's end): scenery over the root, never floor under him */
const rootCap = (q: Platform, ropes: readonly Rope[]) => ropes.some((r) => [r.x0, r.x1].some((e) => Math.abs(q.x + q.width / 2 - e) < 1 && q.y < r.y));

/** the floor's cover along x: merged spans of floor that stays (any height), root caps left out */
function cover(st: PhraseStage): Array<[number, number]> {
  const spans = st.platforms.filter((q) => still(q) && !rootCap(q, st.ropes)).map((q) => [q.x, q.x + q.width] as [number, number]).sort((a, b) => a[0] - b[0]);
  const out: Array<[number, number]> = [];
  for (const s of spans) {
    const last = out[out.length - 1];
    if (last && s[0] <= last[1] + 0.5) last[1] = Math.max(last[1], s[1]);
    else out.push([...s]);
  }
  return out;
}
/** the gaps in the floor's cover inside the world (fall gaps, or water where the level lays some) */
function gaps(st: PhraseStage): Array<[number, number]> {
  const c = cover(st), out: Array<[number, number]> = [];
  let x = 0;
  for (const [a, b] of c) {
    if (a > x + 0.5) out.push([x, a]);
    x = Math.max(x, b);
  }
  if (x < st.width - 0.5) out.push([x, st.width]);
  return out;
}

type Way = { kind: 'walk' } | { kind: 'root'; rope: Rope } | { kind: 'climb' };
interface Note { thread: Thread; knot: number; beat: number; x: number; way: Way }
const r0 = (v: number) => Math.round(v);
const s2 = (v: number) => v.toFixed(2);

/** how he meets a phrase's thread: hanging from a root over it (crept), standing on a floor under it (walked), or a hum climb (grabbed); null: never met */
function wayOf(th: Thread, st: PhraseStage, floorY: number): Way | null {
  if (th.climb) return { kind: 'climb' };
  for (const rope of st.ropes) {
    if (th.x < rope.x0 || th.x > rope.x1) continue;
    const feet = rope.y + HANG_DROP;
    if (th.top <= feet && th.bottom >= feet - HUM.tall - HUM.under) return { kind: 'root', rope };
  }
  if (th.top <= floorY && th.bottom >= floorY - HUM.tall - HUM.under) return { kind: 'walk' };
  return null;
}

/**
 * What is wrong with a laid stage's phrases, in words (none: they may be played). `ledges` with their named put-backs; `easy`: the
 * setting the layout is laid for.
 */
/** a note as the check credits it: its ledge, its thread and knot, its beat, when it is due and when he can be there at the earliest at full
 *  pace (s after the phrase's ONE, set off on it): the flight test flies each `earliest` */
export interface PlannedNote { ledge: string; x: number; knot: number; beat: number; way: 'walk' | 'root' | 'climb'; due: number; earliest: number; /** the credited travel from the note before (or from the step-off), s */ go: number }

export function phraseFaults(st: PhraseStage, ledges: readonly CheckedLedge[], tempo: TempoSpec | undefined, easy: boolean, plan?: PlannedNote[]): string[] {
  if (!tempo || !ledges.length) return [];
  const out: string[] = [];
  const B = tempoBeat(tempo, easy), bar = tempoBar(tempo, easy), setting = easy ? 'Easy' : 'Normal';
  const c = cover(st);
  const groundEnd = (x: number, dir: number): number | null => {
    const s = c.find(([a, b]) => x >= a - 0.5 && x <= b + 0.5);
    return s ? (dir > 0 ? s[1] : s[0]) : null;
  };
  for (const l of ledges) {
    const at = `the listening ledge '${l.id}' (${setting})`;
    // (its notes, in phrase order: each thread that names it, the grab and then each knot of a hum climb)
    const notes: Note[] = [];
    const bad: string[] = [];
    for (const th of st.threads) {
      if (th.note?.phrase !== l.id) continue;
      const way = wayOf(th, st, l.floor);
      const beats = noteBeats(th);
      if (!way) { bad.push(`${at}: the note of the thread at x ${r0(th.x)} is never met (it hangs out of his reach from a root, a floor or a climb)`); continue; }
      beats.forEach((b, k) => {
        if (b === undefined) bad.push(`${at}: the note of the thread at x ${r0(th.x)}${k ? ` (knot ${k})` : ''} has no beat in its phrase`);
        else notes.push({ thread: th, knot: k, beat: b, x: th.x, way });
      });
    }
    out.push(...bad);
    const mid = (l.x0 + l.x1) / 2;
    const first = notes.length ? notes.reduce((a, n) => (n.beat < a.beat ? n : a)) : null;
    const dir = first && first.x < mid ? -1 : 1;
    const from = dir > 0 ? l.x1 : l.x0;
    // ── 0. its first catch from below is over ground for its whole count-in (the lead's ruling 10:04 PM 12-08): a root from its near end
    //  to the first note, a hum climb at its foot; never only a jump off a lip over water or a pit (a late press walks him off it) ──
    if (first && first.way.kind !== 'walk') {
      // (a root: floor from its near end over at least COUNT_IN_FLOOR of the stretch to the first note; a climb: floor at its foot)
      const near = first.way.kind === 'root' ? (dir > 0 ? first.way.rope.x0 : first.way.rope.x1) : first.x;
      const need = near + COUNT_IN_FLOOR * (first.x - near);
      const [a, b] = dir > 0 ? [near, need] : [need, near];
      if (!c.some(([p, q]) => p <= a + 0.5 && q >= b - 0.5)) {
        const what = first.way.kind === 'root' ? `the root at x ${r0(first.way.rope.x0)}-${r0(first.way.rope.x1)}` : `the climb at x ${r0(first.x)}`;
        out.push(`${at}: its first catch, ${what}, has no floor under ${first.way.kind === 'root' ? `${COUNT_IN_FLOOR * 100}% of its count-in stretch (x ${r0(a)}-${r0(b)} of ${r0(Math.min(near, first.x))}-${r0(Math.max(near, first.x))})` : 'its foot'}: it can be caught only by a jump off a lip over water or a pit; run the floor on under it, to a standing reach short of the first note`);
      }
    }
    // ── 0b. a crept note is a note played HANGING (the lead, 10:09 PM 12-08): a thread over a root's phrase that a standing body on any
    //  floor beneath it can meet is played on foot first, off the root ──
    for (const n of notes) {
      if (n.way.kind !== 'root' || n.knot) continue;
      const th = n.thread;
      for (const q of st.platforms) {
        // (a floor whose end comes within a standing reach of its line: his middle, standing, gets there)
        if (!still(q) || rootCap(q, st.ropes) || th.x < q.x - STAND_SHORT + 0.5 || th.x > q.x + q.width + STAND_SHORT - 0.5) continue;
        if (th.top <= q.y && th.bottom >= q.y - HUM.tall - HUM.under) {
          out.push(`${at}: the note of the thread at x ${r0(th.x)}, beat ${n.beat}: ${MET_HANGING}; a standing body on the floor at y ${r0(q.y)} (x ${r0(q.x)}-${r0(q.x + q.width)}) reaches it (a standing reach, ${STAND_SHORT.toFixed(1)} px; its tail at y ${r0(th.bottom)}): end that floor short of it, or its tail over y ${r0(q.y - HUM.tall - HUM.under)}`);
          break;
        }
      }
      // (and no running lip jump's flight from a floor under its root, on its approach, reaches it before he holds)
      const fly = flightShort(easy), rope = n.way.rope;
      for (const q of st.platforms) {
        if (!still(q) || rootCap(q, st.ropes)) continue;
        const end = dir > 0 ? q.x + q.width : q.x;
        const ahead = dir * (th.x - end);
        if (end < rope.x0 - 0.5 || end > rope.x1 + 0.5 || ahead < -0.5 || ahead >= fly - 0.5) continue;
        out.push(`${at}: the note of the thread at x ${r0(th.x)}, beat ${n.beat}: ${MET_HANGING}; a running lip jump from the floor ending at x ${r0(end)} under its root flies ${r0(REACH.carry[easy ? 'easy' : 'normal'])} px before he holds (${r0(ahead)} px to the note): end that floor ${fly.toFixed(1)} px short of it`);
        break;
      }
    }
    // ── 1. every note on its beat, set off on ONE (time 0 = the step-off = the phrase's ONE) ──
    notes.sort((a, b) => a.beat - b.beat || a.knot - b.knot || dir * (a.x - b.x));
    // (he may stand anywhere on the ledge and step off by taking hold there (phrase.ts BarRun.step): he sets off from the point of it
    //  nearest the first note)
    let x = first ? Math.min(Math.max(first.x, l.x0), l.x1) : from, way: Way = { kind: 'walk' }, t = 0;
    for (const n of notes) {
      const due = n.beat * B;
      const name = `the note of the thread at x ${r0(n.x)}${n.knot ? ` (knot ${n.knot})` : ''}, beat ${n.beat}`;
      if (due >= l.bars * bar - 1e-9) out.push(`${at}: ${name} is due ${s2(due)} s after the phrase's ONE, past its ${l.bars} bar${l.bars > 1 ? 's' : ''} (${s2(l.bars * bar)} s)`);
      let go: number | null = null, why = '';
      if (n.knot > 0) {
        // (a hum climb's knots: a knot a beat up it, thread.ts humClimbSpeed; the knot before is where he is)
        go = B;
      } else if (n.way.kind === 'root') {
        const rope = n.way.rope;
        if (way.kind === 'root') {
          if (way.rope === rope) go = Math.abs(n.x - x) / REACH.creep;
          else why = 'it is on another root than the note before (the check judges no change of root in a phrase)';
        } else if (way.kind === 'walk') {
          // (he runs on the floor under the root as far toward the note as the floor goes, catches it there, and creeps the rest)
          const end = groundEnd(x, Math.sign(n.x - x) || dir);
          const want = Math.min(Math.max(n.x, rope.x0), rope.x1);
          const cx = end === null ? null : n.x >= x ? Math.min(want, end) : Math.max(want, end);
          if (cx === null || cx < rope.x0 - 0.5 || cx > rope.x1 + 0.5) why = `no floor under its root (x ${r0(rope.x0)}-${r0(rope.x1)}) to catch it from`;
          else go = Math.abs(cx - x) / REACH.run + REACH.catch + Math.abs(n.x - cx) / REACH.creep;
        } else why = 'it follows a hum climb (the check judges no way from a climb to a root)';
      } else if (way.kind === 'walk') {
        // (a walk to a thread on the floor, or to a hum climb's foot to grab it)
        go = Math.abs(n.x - x) / REACH.run;
      } else why = `it follows a note on a ${way.kind} (the check judges no way from there to a ${n.way.kind === 'climb' ? 'climb' : 'floor'})`;
      if (go === null) { out.push(`${at}: ${name}: cannot be judged: ${why}`); break; }
      const arrive = t + go;
      plan?.push({ ledge: l.id, x: n.x, knot: n.knot, beat: n.beat, way: n.way.kind, due, earliest: arrive, go });
      if (arrive > due + REACH.slack) {
        const px = n.way.kind === 'root' && n.knot === 0 ? (arrive - due) * REACH.creep : (arrive - due) * REACH.run;
        out.push(`${at}: ${name} is reached ${s2(arrive)} s after the phrase's ONE at the earliest (set off on ONE, at full pace), its beat is due at ${s2(due)} s: ${s2(arrive - due)} s late, ${r0(px)} px too far`);
      }
      t = Math.max(arrive, due);
      x = n.x;
      way = n.way;
    }
    // ── 2. no hazard he can fail by design ahead of it, within its phrase's reach in time ──
    const R = phraseReach(l, tempo, easy);
    const lo = dir > 0 ? from : from - R, hi = dir > 0 ? from + R : from;
    const span = `within its phrase's reach in time (${l.bars + 1} bars at a full run: ${r0(R)} px, to x ${r0(dir > 0 ? hi : lo)})`;
    // (a named put-back stretch lies ahead, inside the phrase's reach: a name that marks nothing it can send back is stale, refused)
    for (const p of l.putBack ?? []) if (!(p.x1 > p.x0) || p.x0 < lo - 0.5 || p.x1 > hi + 0.5) out.push(`${at}: its put-back stretch x ${r0(p.x0)}-${r0(p.x1)} is not ahead of it inside its phrase's reach in time (x ${r0(lo)}-${r0(hi)}): a stale name, refused`);
    const named = (a: number, b: number) => (l.putBack ?? []).some((p) => p.x0 <= a + 0.5 && p.x1 >= b - 0.5);
    const inSpan = (a: number, b: number) => b > lo + 0.5 && a < hi - 0.5;
    const fix = `move it past x ${r0(dir > 0 ? hi : lo)}, or name the put-back as the intent (the ledge's putBack)`;
    for (const v of st.vines) if (v.isSwingingVine && inSpan(v.x, v.x) && !named(v.x, v.x)) out.push(`${at}: a liana catch at x ${r0(v.x)} lies ${span}: a miss puts him back on the ledge, again and again; ${fix}`);
    const pads = st.platforms.filter((q) => (q.pad || q.type === 'fragile') && inSpan(q.x, q.x + q.width) && !named(q.x, q.x + q.width));
    if (pads.length) out.push(`${at}: a cap row at x ${pads.map((q) => r0(q.x)).join(', ')} lies ${span}: a cap gone dark under him puts him back on the ledge; ${fix}`);
    const soft = st.safeWater ?? [];
    for (const w of soft) {
      if (!inSpan(w.x0, w.x1) || named(w.x0, w.x1)) continue;
      // (a soft water whose own put-back spot is on this ledge: the put-back is the water's own, named by its row)
      if (w.backX >= l.x0 - 0.5 && w.backX <= l.x1 + 0.5 && Math.abs(w.backY - l.floor) <= 1) continue;
      out.push(`${at}: a soft-water gap at x ${r0(w.x0)}-${r0(w.x1)} lies ${span}: a splash puts him back on the ledge, not at its own spot (x ${r0(w.backX)}); ${fix}`);
    }
    for (const [a, b] of gaps(st)) {
      if (!inSpan(a, b) || named(a, b)) continue;
      // (the parts of the gap under no soft water: those are falls)
      let left: Array<[number, number]> = [[a, b]];
      for (const w of soft) left = left.flatMap(([p, q]) => (w.x1 <= p || w.x0 >= q ? [[p, q]] : [...(w.x0 > p ? [[p, w.x0]] : []), ...(w.x1 < q ? [[w.x1, q]] : [])]) as Array<[number, number]>);
      for (const [p, q] of left) if (q - p > 0.5 && inSpan(p, q) && !named(p, q)) out.push(`${at}: a fall gap at x ${r0(p)}-${r0(q)} lies ${span}: a fall puts him back on the ledge; ${fix}`);
    }
  }
  return out;
}

/**
 * `putBack` is for TOYS ONLY (the lead, 10:04 PM 12-08): a named put-back stretch exempts a hazard from the check and its put-backs from
 * the bots' 3-running rule, so a stage the game ships may not name one. What is wrong with a registry of direct levels (none: it ships).
 */
export function putBackFaults(levels: Readonly<Record<string, { layouts: ReadonlyArray<Record<string, { beats: ReadonlyArray<{ ledges?: ReadonlyArray<{ id: string; putBack?: readonly PutBack[] }> }> }>> }>>): string[] {
  const out: string[] = [];
  for (const [id, lv] of Object.entries(levels)) lv.layouts.forEach((L, i) => {
    for (const [setting, lay] of Object.entries(L)) for (const b of lay.beats) for (const l of b.ledges ?? []) {
      if (l.putBack?.length) out.push(`direct level ${id} (layout ${i + 1}, ${setting}): the listening ledge '${l.id}' names a put-back stretch: putBack is for toys only, never a shipped stage`);
    }
  });
  return out;
}
