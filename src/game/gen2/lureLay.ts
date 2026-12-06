/**
 * gen2/lureLay — LURE as a piece any world lays (ENGINE-NEEDS.md §2 packet 3; the map has 8 lure stages): a lure target is a prop
 * socket. A world says what its targets ARE in one table of rows (`LureRow`, by prop id: the owl's light stands for the owl, the
 * caiman's water for the caiman); everything else is here, once:
 *   lureProps      the manifest's prop rows (tags 'lure' and 'lure-<what it stands for>'), so a section's sockets ask by tag
 *   lureSocket     the world-neutral socket a section lists
 *   lureEmitters   what a filled socket lays: a LurePost in the stage's cast (proto.cast.lures; castPlay.ts runs predators/lure.ts)
 *   lureFaults     the builder's fairness check on what was laid, in words
 * The look (a lantern bough, a still pool) is the world's own: `note` hands each laid post to the world's extras.
 */
import { groundUnder } from '../castPlay.ts';
import type { CastData } from '../castPlay.types.ts';
import { castDef } from '../predators/registry.ts';
import { inReach, isZonePost, LURE, type LurePost } from '../predators/lure.ts';
import { NOISE } from '../noise.ts';
import type { Enemy, Platform } from '../types.ts';
import type { PropDef, PropEmitter, Socket, StageSink } from './types.ts';
import { lookAt } from './stillLay.ts';

export const LURE_TAG = 'lure';
/** the tag of a target that stands for one feared kind */
export const lureTag = (fear: string): string => `${LURE_TAG}-${fear}`;

/** a lure target: what it stands for (a kind some animal `fears`), and how near an animal that fears it must come (px) */
export interface LureRow {
  fear: string;
  reach: number;
  w?: number;
  minApart?: number;
  looks?: string[];
}

export const LURE_LAY = { w: 80, minApart: 600 } as const;

/** the manifest's prop rows for a world's lure table */
export function lureProps(rows: Readonly<Record<string, LureRow>>): PropDef[] {
  return Object.entries(rows).map(([id, r]) =>
    ({ id, tags: [LURE_TAG, lureTag(r.fear)], w: r.w ?? LURE_LAY.w, minApart: r.minApart ?? LURE_LAY.minApart, beat: true, ...(r.looks ? { looks: r.looks } : {}) }));
}

/** a lure-target socket on a piece: any of the world's targets, or (`fear`) the one that stands for that kind */
export const lureSocket = (id: string, on: string, t: Socket['t'] = 0.5, fear?: string, more: Partial<Socket> = {}): Socket =>
  ({ id, role: 'prop', on, t, allow: [fear ? lureTag(fear) : LURE_TAG], ...more });

const castOf = (out: StageSink): CastData => (out.proto.cast ??= { kinds: [], traps: [] });

/** the emitters for a world's lure table; `note` is where the world keeps what it draws */
export function lureEmitters(
  rows: Readonly<Record<string, LureRow>>,
  note?: (out: StageSink, at: { x: number; y: number; fear: string; look: string }) => void,
): Record<string, PropEmitter> {
  const emit: Record<string, PropEmitter> = {};
  for (const [id, row] of Object.entries(rows)) {
    emit[id] = (f, p, out) => {
      const post: LurePost = { x: Math.round(f.x), y: f.y, fear: row.fear, reach: row.reach };
      (castOf(out).lures ??= []).push(post);
      note?.(out, { x: post.x, y: post.y, fear: row.fear, look: lookAt(p, f.x, 21) });
    };
  }
  return emit;
}

type Beast = Pick<Enemy, 'type' | 'x' | 'y' | 'height' | 'patrolMinX' | 'patrolMaxX' | 'defeated'>;

/**
 * What is unfair about a stage's lure targets and the animals laid with them, in words (none: it may be laid). `world` decides what
 * each animal fears there (the move ladder and who is about: predators/ways.ts inWorld):
 *   - a target nothing in the stage's cast fears, in this world: it is scenery that promises a trick;
 *   - a target no animal that fears it can be drawn to: the kit keeps an animal on its patch, so the target must stand on the
 *     animal's ground within its reach of that patch;
 *   - a target within its reach of where an animal that fears it starts: it would run the moment it noticed him, with no chase to read
 *     (an animal that never leaves its post is the one exception: a post can work on it only where it lies, and its rear is the read);
 *   - an animal whose FIRST way here is the lure (its world teaches it so), with nothing to lure it to: no target it can be drawn to
 *     and none of the kinds it fears in the stage.
 */
export function lureFaults(st: { enemies: readonly Beast[]; platforms: readonly Platform[]; cast?: Pick<CastData, 'kinds' | 'lures'> }, world: number): string[] {
  const out: string[] = [];
  const posts = st.cast?.lures ?? [];
  const kinds = st.cast?.kinds ?? [];
  const cast = st.enemies.filter((e) => !e.defeated && kinds.includes(e.type)).map((e) => ({ e, def: castDef(e.type, world), y: groundUnder(st.platforms, e) }));
  const fearing = (fear: string) => cast.filter((m) => m.def?.beatenBy.lure && m.def.fears?.includes(fear));
  type Laid = (typeof cast)[number];
  // (an animal the kit never moves from its post, at rest, hunting or striking (the boa: world1.ts BOA) is drawn to nothing: a post works
  //  on it only where it lies, and there its rear IS the moment the post works, the read (1-9.md beat 7, lure.ts AFTER_HIM); ENG-19a)
  const staysPut = (m: Laid): boolean => !!m.def && m.def.speed.rest === 0 && m.def.speed.hunt === 0 && m.def.act.speed === 0;
  const drawnTo = (m: Laid, p: LurePost): boolean => inReach(p, staysPut(m) ? m.e.x : Math.max(m.e.patrolMinX, Math.min(m.e.patrolMaxX, p.x)), m.y);
  const atStart = (m: Laid, p: LurePost): boolean => !staysPut(m) && inReach(p, m.e.x, m.y);
  for (const p of posts) {
    const name = `lure target at ${p.x} (${p.fear})`;
    const who = fearing(p.fear);
    if (!who.length) {
      out.push(`${name}: nothing in the cast fears it here`);
      continue;
    }
    if (!who.some((m) => drawnTo(m, p))) out.push(`${name}: no animal that fears it can be drawn to it`);
    for (const m of who) if (atStart(m, p)) out.push(`${name}: the ${m.e.type} starts inside its reach (at ${Math.round(m.e.x)}), and would run the moment it noticed him`);
  }
  for (const m of cast) {
    if (m.def?.first !== 'lure' || !m.def.fears?.length) continue;
    const post = posts.some((p) => m.def!.fears!.includes(p.fear) && drawnTo(m, p));
    const hunter = cast.some((q) => q !== m && m.def!.fears!.includes(q.e.type));
    if (!post && !hunter) out.push(`${m.e.type} at ${Math.round(m.e.x)}: its first way here is the lure, with nothing to lure it to`);
  }
  return out;
}

/**
 * THE CALL's verdict (World 3, 3-3.md NEW 1; ENG-LURE item 3, R-165.502), in words (none: it may be laid), to THE CALL's rule (the lead's
 * ruling (a), 12-02, PICKS-33-35.md 3-3; level.md World 3 notes): the animal is only ever CALLED into the cloud. A lure post whose fear
 * is a ZONE (the spore patch: no creature stands there, so only the call brings an animal onto it, predators/lure.ts isZonePost) is a
 * call beat's patch, and it is fair only where:
 *   - a laid stone (cast.sounds) rings within the bell's reach of it (noise.ts NOISE.bellHear): the ring that calls the animal is heard
 *     where the patch is;
 *   - an animal that fears it walks the floor it sits on (the one piece under the animal: a bell's call walks it along that floor past
 *     its round's ends, predators/core.ts drawn, `called`);
 *   - no such animal's round (patrolMinX..patrolMaxX) runs into the patch's reach: its own hunt of him could clear it there by luck
 *     (lureBots' luck clear, ENG-LINE31-k), so it is named;
 *   - a stone on that floor rings within the bell's reach of the patch AND of that animal's whole round: wherever it walks, it hears.
 * (Until 12-02 the verdict asked the stone and the patch to be 'both inside one animal's patrol': the round over the patch, the luck
 *  clear the new rule forbids; replaced, ENG-LINE31-m.) A stone with no patch is a noise beat, not a call; a post of a creature's fear
 *  is lureFaults'.
 */
export function callFaults(st: { enemies: readonly Beast[]; platforms: readonly Platform[]; cast?: Pick<CastData, 'kinds' | 'lures' | 'sounds'> }, world: number): string[] {
  const out: string[] = [];
  const kinds = st.cast?.kinds ?? [];
  const sounds = st.cast?.sounds ?? [];
  const cast = st.enemies.filter((e) => !e.defeated && kinds.includes(e.type)).map((e) => ({ e, def: castDef(e.type, world), y: groundUnder(st.platforms, e) }));
  // (the animal's floor: the piece under it at its ground, as castPlay lays Post.floorMinX/floorMaxX)
  const floorOf = (m: (typeof cast)[number]) => st.platforms.find((q) => q.x <= m.e.x && q.x + q.width >= m.e.x && Math.abs(q.y - m.y) <= 1);
  const on = (f: Platform, x: number, y: number) => x >= f.x && x <= f.x + f.width && Math.abs(y - f.y) <= LURE.tall;
  for (const p of (st.cast?.lures ?? []).filter(isZonePost)) {
    const name = `call patch at ${p.x} (${p.fear})`;
    if (!sounds.some((s) => Math.abs(s.x - p.x) <= NOISE.bellHear)) {
      out.push(`${name}: no stone rings within ${NOISE.bellHear} px of it`);
      continue;
    }
    const walkers = cast.flatMap((m) => {
      const f = !!m.def?.beatenBy.lure && !!m.def.fears?.includes(p.fear) ? floorOf(m) : undefined;
      return f && on(f, p.x, p.y) ? [{ m, f }] : [];
    });
    if (!walkers.length) {
      out.push(`${name}: no animal that fears it walks the floor it sits on`);
      continue;
    }
    const luck = walkers.filter(({ m }) => m.e.patrolMaxX >= p.x - p.reach && m.e.patrolMinX <= p.x + p.reach);
    for (const { m } of luck) out.push(`${name}: a luck clear: the ${m.e.type}'s round ${Math.round(m.e.patrolMinX)}-${Math.round(m.e.patrolMaxX)} runs into its reach (${Math.round(p.x - p.reach)}-${Math.round(p.x + p.reach)})`);
    const called = walkers.filter((w) => !luck.includes(w));
    const rings = (s: { x: number; y: number }, { m, f }: (typeof walkers)[number]) => on(f, s.x, s.y) && Math.abs(s.x - p.x) <= NOISE.bellHear
      && Math.abs(s.x - m.e.patrolMinX) <= NOISE.bellHear && Math.abs(s.x - m.e.patrolMaxX) <= NOISE.bellHear;
    if (called.length && !called.some((w) => sounds.some((s) => rings(s, w)))) out.push(`${name}: no stone on its floor rings within ${NOISE.bellHear} px of it and of the whole round of an animal that walks it`);
  }
  return out;
}
