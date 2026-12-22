/**
 * WHAT A LEVEL COSTS (the lead's HARDER rule, Matt 12-22: "a lot of the previous level 3 and 4s have been a lot of just straight running").
 *
 *   npx tsx tools/difficulty/levelcost.ts 5-4                 Normal and Easy, every bot, seeds 1-12 (about a minute on 4 cores)
 *     [--seeds 1-12] [--bots kid,adult] [--setting normal|easy] [--par 4] [--asks] (--asks: every ask on the way, in order) [--json file]
 *     [--row file] (one JSON line a setting: what leveltable.mjs lays side by side)
 *
 * It plays the level with castBots' own bots in the real engine, frame by frame, and prints for each setting:
 *   1. STRAIGHT RUNS: every stretch over 700 px (2.5 s at a run) with nothing in it that can fail, from the grown-up's cleanest run, and in how
 *      many of his runs it is there. What counts as an ASK is listed at askNow and flightAsk below; a hop up a ledge, petals and boughs over
 *      plain floor are not one. An ask: a jump or a let-go over a floor 160 px down or none, a swing, a floor that moves, breaks or folds,
 *      a fern bridge, an animal within 260 px, a thing thrown or falling, wind and the like, a chase, World 5's own pieces that act.
 *      Not one: soft beds and cream (only stopping costs), props, stumps, bounce blooms and cushions over a near floor.
 *      A NEW PIECE THIS DOES NOT KNOW reads as nothing: add its row to w5Pieces (or askNow) and say so.
 *   2. TRIES LOST: hearts + falls + put-backs (a room's, too: 5-9) + storeys lost and climbed again (STOREY: 5-7, 4-9) a run, the median over the seeds, beside the level's target; and where they are lost.
 *   3. THE CRUX: the 600 px (or the room) where the most tries are lost, how far through the level it is, and the seconds from the flag (or the put-back) to it.
 * Read-only: nothing in src/ imports it. No level is named here but in TARGET, the lead's table.
 */
import path from 'node:path';
import fs from 'node:fs';
import { spawn } from 'node:child_process';
import os from 'node:os';
import '../../src/game/headlessDom.ts';
import { CAST_BOTS, realInputOf, type CastInput } from '../inspect/castBots.ts';
import { firstTimer, taughtBefore } from '../inspect/firsttimer.ts';
import { DIRECT_LEVELS } from '../../src/game/direct/registry.ts';
import { withFixtureConfig, type RealPlay } from '../../src/game/realPlay.ts';
import { threadFixtureLevel } from '../../src/game/threadFixtureStage.ts';

/** a stretch over this many px with no ask is a straight run (the lead: 2.5 s at a run, about 700 px) */
const STRAIGHT = 700;
/** a fall under a flight is a miss that costs when the floor there lies this much lower than both where he left and where he lands (px): less is
 *  a step he hops back up */
const DROP = 160;
/** A STOREY LOST (the lead's word, 12-22: "height lost is the price"): he lands this much lower than he left (px), and has to come back up to
 *  that height: a try lost when it took him this long (s; less is a stroll back up). He comes back by the same place (px across); on a level
 *  whose way is UP (it rises more than half its width) by any way, and over a floor he had stood on before. A drop that IS the way on lands him
 *  on new floors, does not come back up there, or has a new flag at its foot; one he steps off and comes back from, over floors he had already stood on, is a try lost like any other (5-4's kid, x 11971: 35 s) */
const STOREY = { down: 230, back: 40, across: 400, cost: 5 } as const;
/** an animal this near, or a timed piece, is within his reach (px across, px up or down) */
const NEAR = { foe: 260, foeY: 150, piece: 120, pieceY: 220, hazard: 240, rock: 150 } as const;
/** tries lost close together are one spot (px), and two at the same moment are one try (s): the hit that takes the last heart is not two */
const SPOT = 600, SAME = 0.5;
/** the lead's table (HARDER.txt, 12-22), Normal: tries lost a run, the median of seeds 1 to 12 */
const TARGET: Record<string, { kid: [number, number]; adult: [number, number] }> = {
  '5-1': { kid: [1, 2], adult: [0, 1] }, '5-2': { kid: [2, 2], adult: [0, 1] }, '5-3': { kid: [2, 3], adult: [1, 1] },
  '5-4': { kid: [3, 3], adult: [1, 1] }, '5-5': { kid: [3, 4], adult: [1, 2] }, '5-6': { kid: [4, 4], adult: [2, 2] },
  '5-7': { kid: [5, 5], adult: [2, 2] }, '5-8': { kid: [2, 3], adult: [1, 1] }, '5-9': { kid: [5, 6], adult: [2, 3] },
};

/** STUCK AT ONE PLACE (the lead, 12-22, 2:44 PM: 75 s at one teapot, no heart lost, and every number said clean): the longest time in a play in which he gets
 *  no more than `on` points (24 px each) further along his way than he had ever been. A go: he is `away` px off where it began and comes back within `back`.
 *  Red above `kid` and `adult` s in any play. Standing still by a flower most of it, or before the level's first web for one whole tune (one go), is a wait by design (the lead): named, not counted (`still`: that share of the time) */
const STUCK = { on: 8, away: 120, back: 60, still: 0.5, near: 320, kid: 25, adult: 15 } as const;
/** the lead's bars besides the table (12-22, 1:07 PM): Easy at most this much straight (%) and no run longer (s); the slow child on Normal loses
 *  at most this many tries a play and is put past a spot in at most this share of the plays; Normal's crux no earlier than this (%) */
const BAR = { easyStraight: 35, easyRun: 6, childTries: 8, childPast: 1 / 12, crux: 60 } as const;

type P = { x: number; y: number; width: number; type: string; broken?: boolean; pit?: string; pad?: unknown; ride?: unknown; lift?: unknown; wheel?: unknown; moonflower?: unknown; chase?: boolean; crumbleAfter?: number };
type Any = Record<string, any>;
interface Lost { t: number; x: number; y: number; why: string; /** seconds since the flag, or the put-back, he came from */ since: number; /** the room he was in (5-9's rooms, by name): its own spot */ room?: string }
interface Straight { x0: number; x1: number; y0: number; y1: number; px: number; s: number; from: string; to: string }
interface Run { bot: string; setting: string; seed: number; end: string; pass: boolean; time: number; rescues: number; lost: Lost[]; /** his longest time at one place */ stuck: { s: number; x: number; y: number; t: number; goes: number } | null; /** and the longest wait by design */ wait: { s: number; x: number; y: number; t: number; goes: number; why: string } | null; straight: Straight[]; asks: Array<{ what: string; x: number; t: number }>; /** his way, every half second: x, y, s */ way: Array<[number, number, number]> }

/** World 5's own rows that act on him (w5Kit.ts W5Extras): each piece's stretch. A row that only stands there (a prop, a bed, a still chair, an
 *  orchid) asks nothing */
function w5Pieces(w5: Any): Array<{ what: string; x0: number; x1: number; y?: number }> {
  const out: Array<{ what: string; x0: number; x1: number; y?: number }> = [];
  const put = (what: string, rows: Any[] | undefined, ok: (r: Any) => boolean = () => true) => {
    for (const r of rows ?? []) {
      if (!ok(r)) continue;
      const x0 = r.x0 ?? r.minX ?? r.x, x1 = r.x1 ?? r.maxX ?? r.x;
      if (typeof x0 === 'number' && typeof x1 === 'number') out.push({ what, x0, x1, y: r.y ?? r.floor });
    }
  };
  put('chairs that follow', w5.followers, (r) => !r.still);
  put('trap seat', w5.dining, (r) => r.kind === 'seat');
  put('trolley', w5.trolleys);
  put('butler', w5.butlers);
  put('spider', w5.spiders);
  put('thread', w5.threads);
  put('seamstress', w5.seamstresses);
  put('cookie that breaks', w5.feast?.drops);
  // (5-4's silk line lets him go: by its x, as near as he must be to hold it)
  for (const r of w5.web?.silk ?? []) out.push({ what: 'silk line that lets go', x0: r.x + NEAR.piece - 30, x1: r.x - NEAR.piece + 30, y: ((r.top ?? 0) + (r.bottom ?? 0)) / 2 });
  put('steam that comes and goes', w5.dare?.steams ?? w5.steams, (r) => !!r.breath);
  // (the rude pieces: whatever rows the stage holds, but the sleepers, who only sleep)
  for (const [k, v] of Object.entries(w5.rude ?? {})) if (Array.isArray(v) && !/sleep|look|deco/i.test(k)) put(k, v);
  return out;
}

/** what he is doing THIS frame that can fail, or null (a flight is judged when he lands: flightAsk) */
function askNow(e: Any, pieces: ReturnType<typeof w5Pieces>, moved: (p: P) => boolean, on: P | undefined, timed: Set<number>): string | null {
  const p = e.player;
  // on something timed or moving: it sinks, breaks, folds or carries him
  if (on && (on.type === 'moving' || on.type === 'fragile' || on.type === 'drift' || on.pad || on.ride || on.lift || on.wheel || on.moonflower || on.chase || moved(on))) return `on a ${on.type === 'fragile' ? 'crumbling' : 'timed or moving'} floor`;
  if (on && timed.has((on as unknown as { id: number }).id)) return 'on a leaf or petal that goes';
  if (p.isVineSwinging) return 'swing';
  // (a fern over a gap holds while he waits for it and stands on it: too soon and he drops)
  if (on && (e.proto?.w4?.patience ?? []).some((q: Any) => q.kind === 'frond' && q.platformId === (on as unknown as { id: number }).id)) return 'a fern bridge that must be waited for';
  for (const q of e.enemies) if (!q.defeated && q.state !== 'calm' && Math.abs(q.x - p.x) < NEAR.foe && Math.abs(q.y - p.y) < NEAR.foeY) return `${p.climbing || p.hanging ? 'a climb with an animal by it: ' : ''}${q.type}`;
  for (const h of e.hazards ?? []) if (Math.hypot(h.x - p.x, h.y - (p.y - 24)) < NEAR.hazard) return 'something thrown';
  for (const r of e.proto?.w4?.rocks ?? []) if (Math.abs(r.x - p.x) < NEAR.rock && (r.floor === undefined || Math.abs(r.floor - p.y) < NEAR.pieceY)) return 'falling rocks';
  for (const r of e.rolling ?? []) if (r && typeof r.x === 'number' && Math.abs(r.x - p.x) < NEAR.foe) return 'something rolling';
  for (const z of e.currentStage.zones ?? []) if (/^(wind|geyser|bolt|web|spore|tide)$/.test(z.kind) && p.x > z.x0 - 40 && p.x < z.x1 + 40 && p.y > z.top - 60 && p.y < z.bottom + 90) return z.kind === 'wind' ? 'gust' : z.kind;
  for (const c of e.currentStage.chase?.stretches ?? []) if (p.x >= Math.min(c.start, c.end ?? c.start) && p.x <= Math.max(c.start, c.end ?? c.start)) return 'chase';
  for (const q of pieces) if (p.x > q.x0 - NEAR.piece && p.x < q.x1 + NEAR.piece && (q.y === undefined || Math.abs(q.y - p.y) < NEAR.pieceY)) return q.what;
  return null;
}

/** a level that marks its own way (5-9: `buildNN(setting).way` in its file, corners in the order he goes, `rope` = climb the vine to there), for
 *  the bots to walk where the route tracer cannot: a point every 24 px (DIRECT-59's d59bar.ts routeOf). Read from the function, never copied */
type Built = { layout: unknown; way?: Array<{ x: number; y: number; rope?: true }> };
const TOY = '5-58';
let build: ((s: string) => Built) | undefined, unlisted = false;
async function ownWay(stage: string): Promise<void> {
  const f = new URL(`../../src/game/direct/level${stage.replace('-', '')}.ts`, import.meta.url);
  if (!fs.existsSync(f)) return;
  const b = Object.entries((await import(f.href)) as Any).find(([k, v]) => /^build\d+$/.test(k) && typeof v === 'function')?.[1];
  if (!b || !b('normal').way) return;
  build = b;
  // (not in the registry yet: laid on the rooms toy's id and config, as d59bar.ts does)
  if (!DIRECT_LEVELS[stage]) { unlisted = true; DIRECT_LEVELS[TOY] = { id: TOY, layouts: [{ normal: b('normal').layout, easy: b('easy').layout }] } as never; }
}
const routeOf = (setting: string): unknown => {
  const c = build?.(setting).way;
  if (!c) return undefined;
  return [...c.slice(1).flatMap((b, i) => {
    const a = c[i], n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 24));
    return Array.from({ length: n }, (_, j) => ({ x: a.x + ((b.x - a.x) * j) / n, y: a.y + ((b.y - a.y) * j) / n, ...(b.rope ? { rope: true as const } : {}) }));
  }), { x: c[c.length - 1].x, y: c[c.length - 1].y }];
};

/** the moves he brings: from World 5 on every player has the jump, the second jump and the leaf (taught worlds ago). The bots' own list reads only this
 *  world's earlier lines (firsttimer.ts taughtBefore), and the new levels do not teach them again: without this 5-3's kid has no second jump (the lead, 12-22) */
// (--no-leaf: on 5-4 and 5-7 the bots open it at every let-go and sail over the leaves they should land on, a bot fault, ENG-BOTS2's to cure)
const HAS = ['double', 'jump', ...(process.argv.includes('--no-leaf') ? [] : ['glide'])];
const knowsOf = (stage: string, setting: 'normal' | 'easy') => (parseInt(stage, 10) >= 5 ? { knows: [...new Set([...taughtBefore(stage, setting), ...HAS])] } : {});

/** he stands by the level's first pot that breathes, watching it (5-5, x 4488: the lead, 12-22, "a first pot he is meant to watch") */
const firstPot = (e: Any, p: { x: number }): boolean => {
  const d = (e.pieces ?? []).find((q: Any) => q.kind === 'dare'), first = [...(d?.laid?.steams ?? d?.steams ?? [])].map((q: Any) => q.s ?? q).filter((q: Any) => q.breath).sort((a: Any, b: Any) => a.x - b.x)[0];
  return !!first && Math.abs(first.x - p.x) < 420;
};

/** one bot's run, watched */
function watch(bot: string, setting: 'normal' | 'easy', stage: string, seed: number): Run {
  const lost: Lost[] = [], straight: Straight[] = [], asks: Run['asks'] = [], way: Run['way'] = [];
  let pieces: ReturnType<typeof w5Pieces> | null = null;
  const last = new Map<P, number>(), timed = new Set<number>();
  // the stretch since the last ask: its start, how far he has been across and up or down a climb
  let s = { x: 0, y: 0, t: 0, x0: 0, x1: 0, y0: 0, y1: 0, from: 'the start' };
  // (`run`: the stretch as it stood when he left the ground: a jump that can miss ends it there, not where he lands)
  let air: { x: number; y: number; t: number; deep: number; run: typeof s } | null = null;
  let how = '', safeAt = 0, reached = 0, time = 0, px = 0, py = 0;
  const open = (x: number, y: number, t: number, from: string) => { s = { x, y, t, x0: x, x1: x, y0: y, y1: y, from }; };
  const close = (x: number, y: number, t: number, to: string) => {
    const len = s.x1 - s.x0 + (s.y1 - s.y0);
    if (len > STRAIGHT) straight.push({ x0: Math.round(s.x), x1: Math.round(x), y0: Math.round(s.y), y1: Math.round(y), px: Math.round(len), s: +(t - s.t).toFixed(1), from: s.from, to });
  };
  const ask = (what: string, x: number, y: number, t: number) => {
    close(x, y, t, what);
    if (asks[asks.length - 1]?.what !== what || t - asks[asks.length - 1].t > 3) asks.push({ what, x: Math.round(x), t: +t.toFixed(1) });
    open(x, y, t, what);
  };
  let downs: Array<{ x: number; y: number; t: number; how: string; safe: number; again?: boolean }> = [], up = false, seenR = 0, wasOn: P | undefined, wasHeld = false;
  const had = new Set<Any>(), stood = new Map<P, number>();
  /** his way frame by frame: s, x, y, how far along his way he has ever been, whether he stands still, and the flower he is by */
  const trail: Array<[number, number, number, number, boolean, boolean, boolean, boolean]> = [];
  let far = 0;
  /** his longest time at one place that is no wait by design, and the longest wait he had */
  const worst = (): { stuck: Run['stuck']; wait: Run['wait'] } => {
    const taken: Array<[number, number]> = [], out: { stuck: Run['stuck']; wait: Run['wait'] } = { stuck: null, wait: null };
    for (let k = 0; k < 8 && !out.stuck; k++) {
      let best = 0, a0 = -1, b0 = -1, a = 0;
      for (let b = 1; b < trail.length; b++) {
        const hit = taken.find(([p, q]) => b >= p && b <= q);
        if (hit) { a = b = hit[1] + 1; if (b >= trail.length) break; continue; }
        while (trail[b][3] - trail[a][3] > STUCK.on) a++;
        const sec = trail[b][0] - trail[a][0];
        if (sec > best) { best = sec; a0 = a; b0 = b; }
      }
      if (a0 < 0) break;
      taken.push([a0, b0]);
      const part = trail.slice(a0, b0 + 1), key = (x: number, y: number) => `${Math.round(x / 100)},${Math.round(y / 100)}`;
      // (the place: where he stood longest in it, not where it began)
      const seen = new Map<string, number>();
      for (const [, x, y, , still] of part) if (still) seen.set(key(x, y), (seen.get(key(x, y)) ?? 0) + 1);
      const top = [...seen].sort((p, q) => q[1] - p[1])[0]?.[0], at = part.find(([, x, y, , still]) => still && key(x, y) === top) ?? part[0];
      let goes = 1, off = false;
      for (const [, x, y] of part) { const d = Math.hypot(x - at[1], y - at[2]); if (!off && d > STUCK.away) off = true; else if (off && d < STUCK.back) { off = false; goes++; } }
      const share = (n: 5 | 6 | 7) => part.filter((q) => q[4] && q[n]).length / part.length;
      const why = share(5) > STUCK.still ? 'by a flower' : goes === 1 && share(7) > STUCK.still ? "for the first web's tune" : goes === 1 && share(6) > STUCK.still ? 'watching the first breathing pot' : null;
      const q = { s: +best.toFixed(1), x: at[1], y: at[2], t: +trail[a0][0].toFixed(1), goes };
      if (why) out.wait ??= { ...q, why }; else out.stuck = q;
    }
    return out;
  };
  let nh = 0, ns = 0, nr = 0, nm = 0, room: string | undefined, roomWas: string | undefined;
  const add = (t: number, x: number, y: number, why: string, safe = safeAt) => {
    const w = lost.find((q) => Math.abs(q.t - t) < SAME);
    if (w) { if (!w.why.includes(why)) w.why += `, ${why}`; return; }
    lost.push({ t: +t.toFixed(1), x: Math.round(x), y: Math.round(y), why, since: +(t - safe).toFixed(1), ...(room !== undefined ? { room } : {}) });
  };
  const id = unlisted ? TOY : stage, route = routeOf(setting);
  const play = () => firstTimer(id, seed, CAST_BOTS[bot][setting]!, { ...(route ? { route } : {}), ...knowsOf(stage, setting), ...(realInputOf(INPUT) !== undefined ? { realInput: realInputOf(INPUT) } : {}), cap: 1200, dotSetting: true, onFrame: (sim: RealPlay, bot: Any) => {
    const e = sim.e as Any, p = e.player, t = sim.t, plats = sim.platforms as unknown as P[];
    time = t;
    const on = p.grounded ? plats.find((q) => (q as unknown as { id: number }).id === sim.standingOn) : undefined;
    {
      const still = p.grounded && Math.abs(p.vx) < 30;
      // (only where he stands or holds: a flight that drops him back has not got him on)
      // (where the way is up, a tree the bots climb by its own plan (treePlan.ts), there is no route to follow him on: a floor he had never stood on gets him on)
      if (up) far = (stood.size + (on && !stood.has(on) ? 1 : 0)) * (STUCK.on + 1);
      else if (p.grounded || p.climbing || p.hanging || p.isVineSwinging) far = Math.max(far, bot.prog?.cur ?? 0);
      trail.push([t, Math.round(p.x), Math.round(p.y), far, still, still && (e.proto?.w5?.moons ?? []).some((m: Any) => (m.steps ?? []).some((q: Any) => Math.abs(q.x - p.x) < STUCK.near && Math.abs(q.y - p.y) < STUCK.near)),
        still && firstPot(e, p),
        still && !timed.has(sim.standingOn) && (e.proto?.w5?.web?.groups ?? []).slice(0, 1).some((g: Any) => [g.pads[0]].some((q: Any) => Math.abs(q.x - p.x) < STUCK.near && Math.abs(q.y - p.y) < STUCK.near))]);
    }
    if (t - (way[way.length - 1]?.[2] ?? -1) >= 0.5) way.push([Math.round(p.x), Math.round(p.y), +t.toFixed(1)]);
    if (!pieces) for (const g of e.proto?.w5?.web?.groups ?? []) for (const q of g.pads) timed.add(q.plat);
    // (5-8's and 5-9's light and shade steps: a petal, and the bark that is only there in the one or the other)
    if (!pieces) for (const m of e.proto?.w5?.moons ?? []) for (const q of m.steps ?? []) { if (q.petal !== undefined) timed.add(q.petal); if (q.only && q.bark !== undefined) timed.add(q.bark); }
    if (!pieces) { pieces = w5Pieces(e.proto?.w5 ?? {}); open(p.x, p.y, t, 'the start'); up = p.y - e.currentStage.exitTotemY > (Math.max(...plats.map((q) => q.x + q.width)) - Math.min(...plats.map((q) => q.x))) / 2; }
    // (a try lost: a heart, a fall, a put-back; two at one moment are one)
    // (a miss in a room, 5-9: no heart and no fall, the room puts him back at its own door: w5Rooms.ts `misses`, `missed`)
    const rooms = e.w5?.rooms;
    room = rooms && rooms.at >= 0 ? String(rooms.row.rooms[rooms.at].id) : undefined;
    let sent = false;
    if (rooms) for (; nm < rooms.misses; nm++) { add(t, rooms.missed?.x ?? p.x, rooms.missed?.y ?? p.y, `sent back to the room's door: ${rooms.missed?.why ?? 'missed'}`); sent = true; }
    for (; nh < bot.harms.length; nh++) { const h = bot.harms[nh]; add(h.t, h.x, h.y, h.kind === 'life' ? `fall (${h.cause})` : h.cause); }
    for (; ns < bot.softFalls.length; ns++) { const f = bot.softFalls[ns]; add(f.t, f.x, f.y, 'soft fall, set back'); }
    // (he has been moved already: the place and the room are the ones he was stuck in)
    if (nr < bot.rescueXs.length) room = roomWas;
    for (; nr < bot.rescueXs.length; nr++) add(t, bot.rescueXs[nr], py, 'PUT PAST: the bot could not do it');
    roomWas = rooms && rooms.at >= 0 ? String(rooms.row.rooms[rooms.at].id) : undefined;
    if (nr !== seenR) { seenR = nr; downs = []; }
    const got = (e.currentStage.checkpoints ?? []).filter((c: Any) => c.reached), flags = got.length;
    if (sent) downs = [];
    // (past a new flag he is on his way, and a miss before it is over; where the way is up, only a flag lower than he left says so: the way
    //  on goes down there)
    if (flags > reached) downs = downs.filter((d) => up && !got.some((c: Any) => !had.has(c) && c.y > d.y + STOREY.down));
    for (const c of got) had.add(c);
    // (a flag, or a put-back: he starts again from here)
    if (sent || flags !== reached || Math.abs(p.x - px) + Math.abs(p.y - py) > 200) safeAt = t;
    reached = flags;
    px = p.x; py = p.y;
    const moved = (q: P) => { const w = q.x * 7 + q.y, was = last.get(q); last.set(q, w); return was !== undefined && Math.abs(was - w) > 0.5; };
    const held = p.climbing || p.hanging || p.isVineSwinging;
    // a flight: from leaving the ground (or his hold) to standing or holding again
    if (!p.grounded && !held) {
      if (!air) how = wasHeld ? 'let go' : wasOn && (wasOn.broken || !plats.includes(wasOn)) ? 'the floor went' : p.vy < -60 ? 'jumped' : 'stepped off';
      air ??= { x: p.x, y: p.y, t, deep: -Infinity, run: { ...s } };
      let floor = Infinity;
      for (const q of plats) if (!q.broken && q.pit !== 'hurt' && p.x >= q.x - 8 && p.x <= q.x + q.width + 8 && q.y >= p.y - 6 && q.y < floor) floor = q.y;
      if (floor > air.deep) air.deep = floor;
    } else if (air) {
      // (a jump that can miss: somewhere under it the floor is DROP lower than where he left and where he lands, or there is none)
      if (air.deep - Math.max(air.y, p.y) > DROP) {
        if (air.run.t === s.t) s = air.run;
        ask('jump over a drop', air.x, air.y, air.t);
        open(p.x, p.y, t, 'jump over a drop');
      }
      if (p.y - air.y > STOREY.down) downs.push({ x: air.x, y: air.y, t: air.t, how, safe: safeAt });
      air = null;
    }
    // (back up where he missed: what it cost him)
    if (p.grounded || held) {
      wasOn = on; wasHeld = held;
      // (a floor he had before the miss, under his feet a second time: he is climbing it again)
      if (on) { const first = stood.get(on); if (first === undefined) stood.set(on, t); else for (const d of downs) if (first < d.t && on.y > d.y + STOREY.back) d.again = true; }
      downs = downs.filter((d) => {
        if (p.y > d.y + STOREY.back || (!up && Math.abs(p.x - d.x) > STOREY.across)) return true;
        if (t - d.t >= STOREY.cost && ((!up && d.how !== 'stepped off') || d.again)) add(d.t, d.x, d.y, `a storey lost, climbed again (${d.how})`, d.safe);
        return false;
      });
    }
    const a = askNow(e, pieces, moved, on, timed);
    if (a) ask(a, p.x, p.y, t);
    s.x0 = Math.min(s.x0, p.x); s.x1 = Math.max(s.x1, p.x);
    if (p.climbing) { s.y0 = Math.min(s.y0, p.y); s.y1 = Math.max(s.y1, p.y); }
  } } as never) as unknown as Any;
  const r = unlisted ? withFixtureConfig(threadFixtureLevel(id), play) : play();
  close(px, py, time, 'the end');
  const goal = !r.goal || r.goal.got >= r.goal.need;
  return { bot, setting, seed, end: r.end, pass: r.end === 'shrine' && goal && !r.rescues, time: r.time, rescues: r.rescues, lost, straight, asks, way, ...worst() };
}

const arg = (k: string, d?: string): string | undefined => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const range = (q: string): number[] => q.split(',').flatMap((p) => { const [a, b] = p.split('-').map(Number); return Array.from({ length: (b ?? a) - a + 1 }, (_, i) => a + i); });
const median = (v: number[]): number => { const s = [...v].sort((a, b) => a - b); return s.length ? (s.length % 2 ? s[s.length >> 1] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2) : 0; };
const stage = process.argv[2];
if (!stage || stage.startsWith('--')) throw new Error('usage: npx tsx tools/difficulty/levelcost.ts <level, 5-4> [--seeds 1-12] [--bots kid,adult] [--setting normal|easy] [--par 4] [--asks]');
/** how his presses reach the game: the phone's touch layer (the game is a phone game; the lead, 12-22), or exact keys */
const INPUT: CastInput = ({ touch: 'touch', keys: 'fake' } as Record<string, CastInput>)[arg('--input', 'touch')!];
if (!INPUT) throw new Error('--input touch or keys');
await ownWay(stage);
const work = arg('--work');
if (work) {
  // (one worker: its plays, one JSON line each)
  for (const w of work.split(',')) { const [bot, setting, seed] = w.split(':'); console.log(JSON.stringify(watch(bot, setting as 'normal' | 'easy', stage, +seed))); }
  process.exit(0);
}
const seeds = range(arg('--seeds', '1-12')!), bots = arg('--bots', Object.keys(CAST_BOTS).join(','))!.split(','), only = arg('--setting');
const jobs: string[] = [];
for (const setting of ['normal', 'easy']) if (!only || only === setting) for (const b of bots) if (CAST_BOTS[b]?.[setting as 'normal']) for (const sd of seeds) jobs.push(`${b}:${setting}:${sd}`);
const par = Math.min(jobs.length, Number(arg('--par', String(Math.max(1, os.cpus().length)))));
const runs: Run[] = [], errs: string[] = [];
await Promise.all(Array.from({ length: par }, (_, i) => new Promise<void>((res) => {
  const ch = spawn(process.execPath, ['--import', 'tsx', path.resolve(process.argv[1]), stage, '--input', arg('--input', 'touch')!, ...(process.argv.includes('--no-leaf') ? ['--no-leaf'] : []), '--work', jobs.filter((_j, k) => k % par === i).join(',')], { stdio: ['ignore', 'pipe', 'pipe'] });
  let buf = '', err = '';
  ch.stdout.on('data', (d) => (buf += d)); ch.stderr.on('data', (d) => (err += d));
  ch.on('close', (code) => { for (const l of buf.split('\n')) if (l.startsWith('{')) runs.push(JSON.parse(l)); if (code) errs.push(err.trim().split('\n').slice(-6).join('\n')); res(); });
})));
if (errs.length) { console.error(errs.join('\n')); process.exit(2); }
if (arg('--json')) fs.writeFileSync(arg('--json')!, runs.map((r) => JSON.stringify(r)).join('\n') + '\n');

/** the spots the tries are lost at: the SPOT px (on one storey) with the most, then the most of what is left */
function spots(rs: Run[]): Array<{ x0: number; x1: number; n: number; why: string; since: number; y: number; room?: string }> {
  let left = rs.flatMap((r) => r.lost);
  const out: ReturnType<typeof spots> = [];
  while (left.length) {
    let best: Lost[] = [];
    for (const a of left) { const g = left.filter((b) => (a.room !== undefined || b.room !== undefined ? a.room === b.room : b.x >= a.x && b.x <= a.x + SPOT && Math.abs(b.y - a.y) < STOREY.down)); if (g.length > best.length) best = g; }
    const why = new Map<string, number>();
    for (const g of best) why.set(g.why, (why.get(g.why) ?? 0) + 1);
    out.push({ x0: Math.min(...best.map((g) => g.x)), x1: Math.max(...best.map((g) => g.x)), n: best.length, since: +median(best.map((g) => g.since)).toFixed(1), y: median(best.map((g) => g.y)), room: best[0].room, why: [...why].sort((a, b) => b[1] - a[1]).slice(0, 2).map(([w, n]) => `${w} ${n}`).join(', ') });
    left = left.filter((b) => !best.includes(b));
  }
  return out;
}
/** how many of the tries lost were a storey to climb again */
const storeys = (R: Run[]): string => { const n = R.reduce((a, r) => a + r.lost.filter((q) => q.why.startsWith('a storey')).length, 0); return n ? `, of ${R.reduce((a, r) => a + r.lost.length, 0)} in all ${n} a storey climbed again` : ''; };
const rows: Any[] = [];
console.log(`WHAT ${stage} COSTS: ${runs.length} plays, seeds ${arg('--seeds', '1-12')}, castBots' bots in the real engine, ${INPUT === 'touch' ? "on the phone's touch layer" : 'on exact keys'}${process.argv.includes('--no-leaf') ? ', without the leaf' : ''}`);
if (unlisted) console.log(`(${stage} is not in registry.ts yet: its own layout and its own marked way, laid on toy ${TOY})`);
else if (!DIRECT_LEVELS[stage]) console.log(`!! ${stage} IS NOT IN src/game/direct/registry.ts HERE: this is the OLD rolled stage, not your hand-made one`);
for (const setting of ['normal', 'easy']) {
  const S = runs.filter((r) => r.setting === setting);
  if (!S.length) continue;
  console.log(`\n== ${setting.toUpperCase()} ==`);
  // 1. the straight runs: the grown-up's cleanest play (else the first bot asked for)
  const by = S.some((r) => r.bot === 'adult') ? 'adult' : S[0].bot;
  const A = S.filter((r) => r.bot === by), clean = [...A].sort((a, b) => +(b.end === 'shrine') - +(a.end === 'shrine') || a.rescues - b.rescues || a.lost.length - b.lost.length || a.time - b.time)[0];
  const inRuns = (q: Straight) => A.filter((r) => r.straight.some((w) => Math.min(Math.max(q.x0, q.x1), Math.max(w.x0, w.x1)) - Math.max(Math.min(q.x0, q.x1), Math.min(w.x0, w.x1)) > 0.5 * Math.abs(q.x1 - q.x0) && Math.abs(w.y0 - q.y0) < 500)).length;
  const total = clean.straight.reduce((a, q) => a + q.s, 0);
  console.log(`1. STRAIGHT RUNS over ${STRAIGHT} px (${by}'s cleanest play, seed ${clean.seed}, ${clean.time} s): ${clean.straight.length}, ${total.toFixed(0)} s in all, ${Math.round((100 * total) / clean.time)}% of the level${setting === 'normal' ? (clean.straight.length <= 2 ? '' : '  <- the rule: none but two named rests') : ''}`);
  for (const q of clean.straight) console.log(`   x ${q.x0} -> ${q.x1}${Math.abs(q.y1 - q.y0) > 200 ? ` (y ${q.y0} -> ${q.y1})` : ''}: ${q.px} px, ${q.s} s; from ${q.from} to ${q.to}; in ${inRuns(q)} of ${A.length} plays`);
  if (process.argv.includes('--asks')) console.log(`   the asks: ${clean.asks.map((q) => `${q.what} x${q.x}`).join(' | ')}`);
  const long = [...clean.straight].sort((a, b) => b.s - a.s)[0];
  const row: Any = { stage, setting, direct: unlisted || !!DIRECT_LEVELS[stage], straight: Math.round((100 * total) / clean.time), runs: clean.straight.length, longest: long ? { s: long.s, px: long.px, x0: long.x0, x1: long.x1 } : null, tries: {}, crux: null };
  rows.push(row);
  // 2. the tries lost
  console.log('2. TRIES LOST a play (hearts + falls + put-backs + storeys climbed again), the median');
  const T = setting === 'normal' ? TARGET[stage] : undefined;
  for (const b of bots) {
    const R = S.filter((r) => r.bot === b);
    if (!R.length) continue;
    const n = R.map((r) => r.lost.length), m = median(n), t = T?.[b as 'kid' | 'adult'] ?? (setting === 'easy' && b === 'kid' && TARGET[stage] ? [0, 1] as [number, number] : undefined);
    // (a median of 12 plays can fall on a half: half a try either side of the table is in it)
    const got = R.every((q) => q.end === 'shrine');
    const verdict = !got ? '  DID NOT GET THERE EVERY TIME: no verdict' : !t ? '' : `  target ${t[0] === t[1] ? t[0] : `${t[0]} to ${t[1]}`}: ${m < t[0] - 0.5 ? 'TOO EASY' : m > t[1] + 0.5 ? 'TOO HARD' : 'OK'}`;
    row.tries[b] = { m, target: t ?? null, clean: R.filter((q) => q.pass).length, of: R.length, past: R.filter((q) => q.rescues).length, short: R.filter((q) => q.end !== 'shrine').length, all: R.reduce((a, q) => a + q.lost.length, 0), up: R.reduce((a, q) => a + q.lost.filter((l) => l.why.startsWith('a storey')).length, 0) };
    const top = spots(R).slice(0, 3), all = n.reduce((a, c) => a + c, 0);
    const worst = Math.max(0, ...R.map((r) => Math.max(0, ...spots([r]).map((q) => q.n))));
    console.log(`   ${b.padEnd(6)} ${String(m).padStart(4)} (${Math.min(...n)}-${Math.max(...n)})${verdict}${storeys(R)}; got there ${R.filter((r) => r.end === 'shrine').length}/${R.length}, put past a spot in ${R.filter((r) => r.rescues).length}${all ? `; where: ${top.map((q) => `${q.room !== undefined ? `room ${q.room}, ` : ''}x ${q.x0}-${q.x1} ${Math.round((100 * q.n) / all)}% (${q.why})`).join('; ')}` : ''}${worst > 5 ? `  <- ${worst} tries at one spot in one play (5 at most)` : ''}${all >= R.length && top[0].n > all / 2 ? '  <- one spot takes more than half' : ''}`);
  }
  // 3. the crux
  const K = S.filter((r) => r.bot === 'kid' || r.bot === 'adult'), Q = (K.some((r) => r.lost.length) ? K : S), sp = spots(Q)[0];
  if (!sp) console.log('3. THE CRUX: none. Nobody loses a try anywhere.');
  else {
  // (how far through: where the cleanest play first comes nearest that spot, so a bot that is stuck a while does not move it)
  const mid = (sp.x0 + sp.x1) / 2, off = (w: [number, number, number]) => Math.abs(w[0] - mid) + Math.min(600, Math.abs(w[1] - sp.y));
  const near = Math.min(...clean.way.map(off)), at = clean.way.find((w) => off(w) <= near + 60)![2] / clean.time;
  row.crux = { at: Math.round(100 * at), since: sp.since, x0: sp.x0, x1: sp.x1, room: sp.room, share: Math.round((100 * sp.n) / Q.reduce((a, q) => a + q.lost.length, 0)), n: sp.n, plays: Q.length, why: sp.why };
  console.log(`3. THE CRUX (${Q === K ? 'kid and adult' : 'every bot'}): ${sp.room !== undefined ? `room ${sp.room}, ` : ''}x ${sp.x0}-${sp.x1}, ${sp.n} tries in ${Q.length} plays (${sp.why}); ${Math.round(100 * at)}% through the level${setting === 'normal' && at < BAR.crux / 100 ? `  <- before ${BAR.crux}%` : ''}; ${sp.since} s after the flag or the put-back`);
  }
  // the lead's bars, PASS or RED
  const bars: Any = {}, C = row.tries.child;
  // (a play that did not get to the end proves no bar)
  if (setting === 'easy' && clean.end === 'shrine') bars.straight = row.straight <= BAR.easyStraight && (long?.s ?? 0) <= BAR.easyRun;
  if (setting === 'normal' && C && !C.short) bars.child = C.m <= BAR.childTries && C.past <= Math.max(1, Math.floor(C.of * BAR.childPast));
  if (setting === 'normal' && Q.every((q) => q.end === 'shrine')) bars.crux = !!row.crux && row.crux.at >= BAR.crux;
  // (at one place: every bot's worst, and the kid's and the grown-up's bar)
  const stuckOf = (b: string) => S.filter((r) => r.bot === b && r.stuck), worstOf = (R: Run[]) => [...R].sort((a, b) => b.stuck!.s - a.stuck!.s)[0];
  const st: Any = {};
  for (const b of bots) {
    const R = stuckOf(b); if (!R.length) continue;
    const w = worstOf(R), lim = b === 'kid' ? STUCK.kid : b === 'adult' ? STUCK.adult : 0;
    st[b] = { med: +median(R.map((r) => r.stuck!.s)).toFixed(1), worst: w ? { ...w.stuck, seed: w.seed } : null, over: lim ? R.filter((r) => r.stuck!.s > lim).length : 0, wait: [...R].filter((r) => r.wait).sort((p, q) => q.wait!.s - p.wait!.s)[0]?.wait ?? null, of: R.length };
  }
  row.stuck = st;
  for (const b of ['kid', 'adult']) if (st[b]) bars[`${b}Stuck`] = !st[b].over;
  row.bars = bars;
  const say: Any = { straight: `Easy at most ${BAR.easyStraight}% straight, no run over ${BAR.easyRun} s`, child: `the slow child at most ${BAR.childTries} tries, put past a spot in at most 1 play of 12`, crux: `the crux at ${BAR.crux}% or later`, kidStuck: `the kid never over ${STUCK.kid} s at one place`, adultStuck: `the grown-up never over ${STUCK.adult} s at one place` };
  console.log('5. LONGEST AT ONE PLACE without getting on (seconds, and goes at it)');
  for (const b of bots) if (st[b]) { const q = st[b], w = q.worst; console.log(`   ${b.padEnd(6)} median worst ${q.med} s; the worst ${w ? `${w.s} s at x ${w.x}, y ${w.y}, ${w.goes} ${w.goes === 1 ? 'go' : 'goes'} (seed ${w.seed}, from ${w.t} s)` : 'none'}${q.over ? `; over the bar in ${q.over} of ${q.of} plays` : ''}${q.wait ? `; named, not counted: he waits ${q.wait.why}, ${q.wait.s} s at x ${q.wait.x}` : ''}`); }
  console.log(`4. THE LEAD'S BARS: ${!Object.keys(bars).length ? 'not measured: the bots did not get to the end' : ''}${Object.entries(bars).map(([k, v]) => `${v ? 'PASS' : 'RED'} ${say[k]}`).join('; ')}`);
}
if (arg('--row')) fs.writeFileSync(arg('--row')!, rows.map((r) => JSON.stringify(r)).join('\n') + '\n');
