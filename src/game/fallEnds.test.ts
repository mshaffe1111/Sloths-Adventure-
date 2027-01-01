/**
 * A FALL MUST END, by water, by a floor or by a price (the lead's ruling, 12-22 1:16 PM; DIRECT-55). levels.test.ts asks every level for water
 * below its spawn; a level whose drops have a price (`fall`: 'heart' | 'rest', fallPrice.ts) and that has no water is proved here instead, in
 * the real engine, on both settings, never by reading the layout alone:
 *  BY A PRICE: at every HOLE (120 px or more with no lasting floor under them) he has touched the plain flag before it (or stands at the start),
 *    is let go low down in it, and within 10 s stands on that rest's floor again.
 *  BY A FLOOR: every floor that alone keeps a hole shut (a soft floor laid into a gap on Easy, 5-4; a basin) is let go over: he comes down on THAT
 *    floor, or, where it is covered all along (a tray under its cake), on what stands on it (a jelly keeps
 *    him bouncing: he is never under the floor it stands on).
 *  BY THE GRAY (World 6: openWater.ts, a row of kind 'gray'): gray water is no floor to land on, it is an end of its own: he is let go over every stretch of
 *    it between two dry tops and within 10 s stands on dry ground outside it. Clear water, and gray while a light is on it, is an end he swims in: 10 s on he is
 *    afloat in it, or back on dry ground. The bed under it is no floor of the level: he never gets there. Gray that
 *    only a tide brings (tide.ts) is not there as he goes out, and is asked by the tide's own check; gray that lies there from the start is asked here, though a tide owns it.
 *  BY GRAY THAT FOLLOWS HIM UP (tide.ts `follows`, 6-8): it stands where it would as he has just come up to that floor, no higher, with the last flag under him in his hand. A dry
 *    floor under the edge has him, as ever; where the gray lies over that floor, the gray is the end: he is back on dry ground, on a floor with a way on.
 *  A HOLD IS NO END (a marked root he takes hold of on his way down): he lets go of it, and comes down where he should. One he cannot leave is red.
 *  AND OUT AGAIN: a floor that alone keeps a hole shut has a way on from it (the level check's own walk, levelCheck.ts CheckGraph, to the door or to what brings the tide, a bell, a mark or a wheel; or warm air that lifts him off it, flown): a dry bed with no
 *    way out is no end of a fall, he sits there for good.
 *  UNDER A ROOM (5-9: w5Rooms.ts, its sides are walls to him and a miss puts him back at its door): a floor that lies wholly under one room's foot is no end of a fall, nobody
 *    ever stands on it. Not taken from the layout: let go in that room over every place of it, he is back in the room and was never on it; and at both its ends stands a wall he
 *    cannot jump, or one as high as the room. Else it needs its way on like any other.
 *  A NARROW GAP (under 120 px): he is let go over it and within 10 s stands somewhere.
 *  A LEVEL WITH NO HOLE TO SHUT (5-7: boughs all over one ground): off both ends of every floor that has a floor under its edge, he comes down on
 *    the first lasting floor under it.
 * No life lost in any of them. A floor that breaks, moves or throws him is no lasting floor: under it is a hole.
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generateAllLevels } from './worldsData.ts';
import { generateStage, type GeneratedStage } from './stageGenerator.ts';
import { setDifficulty } from './difficulty.ts';
import { RealPlay } from './realPlay.ts';
import type { Platform } from './types.ts';
import { validateStage, type CheckGraph } from './levelCheck.ts';
import { ROOM, type RoomRow } from './w5Rooms.ts';
import { hallRests } from './hallView.ts';
import { stageAt, TIDE, type TideRow } from './tide.ts';
import type { TideNow } from './pieces/tidePiece.ts';
import type { GuardianPiece } from './pieces/guardianPiece.ts';
import type { PieceHost } from './stagePiece.types.ts';

/** a guardian's shut room (5-10): one ground from end to end of it, and nothing is ever under that: there is no fall in it to ask about. Held to it by a test of its own, below */
const shutRoom = (s: ReturnType<typeof generateStage>) => !!s.guardian && !!s.endsSelf && s.platforms.some((p) => p.x <= 0 && p.x + p.width >= Math.max(...s.platforms.map((q) => q.x + q.width)));
/** a guardian who is met in rooms, one to each round of his (6-10's pools): the level is never walked from one to the next, he is set down in each. So let go in one while another is played he is only put back into that. Held to it by a test of its own, below: in each room while its round is on */
const roundRooms = (s: ReturnType<typeof generateStage>) => !!s.guardian && !!s.endsSelf && s.guardian.rounds.every((r, i, all) => !!r.room && (i === 0 || r.room.x0 >= all[i - 1].room!.x1));
const PRICED = generateAllLevels().filter((l) => { const s = generateStage(l); return !!s.fallPrice && s.waterY === undefined && !shutRoom(s) && !roundRooms(s) && !hallRests(s) /* (the Golem's halls put him back by themselves, each to its own start: hall.test.ts "every fall ends") */; }).map((l) => l.id);
const HOLE = 120;
/** a wall he cannot jump (px: 5-9's own, its lowest) */
const WALL = 220;
/** the levels where he took hold of something on his way down */
const HELD = new Set<string>();

/** the stretches of x with no floor of these at all under them, left to right, between the first floor and the last */
function gapsOf(floors: readonly Platform[]): Array<[number, number]> {
  const out: Array<[number, number]> = [], by = [...floors].sort((a, b) => a.x - b.x);
  let end = by[0].x + by[0].width;
  for (const p of by) { if (p.x > end) out.push([end, p.x]); end = Math.max(end, p.x + p.width); }
  return out;
}
type Planted = 'no put-back' | 'a floor taken out' | 'a dry bed with no way out' | 'the gray keeps him' | 'a hold he cannot leave' | 'no room puts him back';
/** water that lies there from the start: gray, with light on it or none (waterLight.ts), and clear water he swims in, the kind a gray front comes into later too. A tide's own water
 *  too where it lies there gray as he goes out, whatever clears it later (6-7's pool, three wheels; DIRECT-56); not one that is still to come, nor one that follows him up (asked below) */
const waterOf = (st: GeneratedStage) => (st.openWater ?? []).filter((w, i) => { const t = st.tides?.find((q) => q.water === i); return !t || (!!t.gray && t.from !== 'dry' && !t.follows); });
/** its one-screen rooms (5-9) */
const roomsOf = (st: GeneratedStage): readonly RoomRow[] => (st as { proto?: { w5?: { rooms?: { rooms: readonly RoomRow[] } } } }).proto?.w5?.rooms?.rooms ?? [];
const grayOf = (st: GeneratedStage) => waterOf(st).filter((w) => w.kind === 'gray');
/** what is left of a floor's top once the gray over it is taken out: only what he can stand on */
function dryOf(p: Platform, gray: ReturnType<typeof grayOf>): Platform[] {
  let out = [p];
  for (const w of gray) if (w.y < p.y && w.bed >= p.y - 40) out = out.flatMap((q) => [[q.x, Math.min(q.x + q.width, w.x0)], [Math.max(q.x, w.x1), q.x + q.width]].filter(([a, b]) => b - a > 1).map(([a, b]) => ({ ...q, x: a, width: b - a })));
  return out;
}

function fallFaults(id: string, planted?: Planted): string[] {
  const out: string[] = [];
  for (const setting of ['normal', 'easy'] as const) {
    setDifficulty(setting);
    try {
      let sim = new RealPlay(id, 1);
      /** the engine as this run has it: its own prices, or with a planted fault */
      const set = () => {
        sim.safe = false;
        if (planted === 'no put-back') (sim.e as unknown as { pricedFall: () => boolean }).pricedFall = () => true;
        if (planted === 'no room puts him back') (sim.e as unknown as { w5: { rooms: unknown } }).w5.rooms = null;
        if (planted === 'the gray keeps him') { const w = (sim.e as unknown as { openW: { costs(): undefined } | null }).openW; if (w) w.costs = () => undefined;
          // (and the net under it: plain gray has no bed, and what falls through it is put back as out of any pit)
          (sim.e as unknown as { pricedFall: () => boolean }).pricedFall = () => true; }
      };
      set();
      const st = sim.stage as GeneratedStage;
      let bed: Platform | undefined;
      if (planted === 'a dry bed with no way out') {
        // (laid across the first hole, far under both its lips)
        const all = sim.platforms.filter((p) => !p.broken && p.type === 'solid'), h = gapsOf(all).find(([a, b]) => b - a >= HOLE);
        if (!h) continue;
        const lip = Math.max(...all.filter((p) => Math.abs(p.x + p.width - h[0]) < 2 || Math.abs(p.x - h[1]) < 2).map((p) => p.y));
        bed = { id: 99001, x: h[0], y: Math.min(st.config.levelHeight - 30, lip + 420), width: h[1] - h[0], height: 60, type: 'solid' } as Platform;
        sim.e.platforms = [...sim.platforms, bed];
      }
      const gray = waterOf(st);
      const floors = sim.platforms.filter((p) => !p.broken && p.type === 'solid').flatMap((p) => dryOf(p, gray));
      // (the gray itself covers its stretch: neither a hole nor a gap; it is asked on its own)
      const wet = gray.map((w, i) => ({ id: -1 - i, x: w.x0, y: w.y, width: w.x1 - w.x0, height: 1, type: 'solid' }) as Platform), all = [...floors, ...wet];
      const rests = [{ x: st.spawnX, y: st.spawnY }, ...(st.checkpoints ?? []).filter((c) => !(c as { post?: unknown }).post)];
      const gaps = gapsOf(all), holes = gaps.filter(([a, b]) => b - a >= HOLE), narrow = gaps.filter(([a, b]) => b - a < HOLE);
      // (what of its width no other floor is under)
      const keeps = floors.map((p) => ({ p, over: gapsOf(all.filter((q) => q !== p)).map(([a, b]) => [Math.max(a, p.x), Math.min(b, p.x + p.width)] as const).find(([a, b]) => b - a >= HOLE) }))
        .filter((k) => k.over);
      // (which floors he gets on from: the level check's own walk, to the way out)
      let graph: CheckGraph | undefined;
      // (the stage as it is laid, a tide where it is before anything has moved it)
      const laid = stageAt(generateStage(st.config, setting), () => false);
      const risen = (st.tides ?? []).some((t) => t.follows);
      if (keeps.length || risen) validateStage(bed ? { ...laid, platforms: [...laid.platforms, bed] } : laid, { rooms: false, slots: false, inspect: (g) => { graph = g; } });
      const getsOut = (p: Platform): boolean => {
        const g = graph!, ends = [{ x: st.exitTotemX }, ...(st.tides ?? []).flatMap((t) => t.moves.flatMap((m) => ('at' in m.when && m.when.at ? [m.when.at] : [])))
          // (and the wheels that move one: he turns it where it stands, wheels.ts)
          , ...(st.wheels ?? []).filter((w) => st.tides?.some((t) => t.moves.some((m) => ('wheel' in m.when && m.when.wheel === w.id) || ('wheels' in m.when && m.when.wheels.includes(w.id)))))];
        const exit = g.plats.filter((q) => ends.some((e) => q.x <= e.x && q.x + q.width >= e.x && (!('floor' in e) || Math.abs(q.y - e.floor) < 4))).map(g.key), todo = g.plats.filter((q) => q.id === p.id).map(g.key), seen = new Set(todo);
        if (!todo.length) return true; // (the walk knows it by another name: water over it that carries him, a rock in it)
        while (todo.length) { const k = todo.pop()!; if (exit.includes(k)) return true; for (const n of g.adj.get(k) ?? []) if (!seen.has(n)) { seen.add(n); todo.push(n); } }
        // (warm air standing on it, 5-5's and 5-8's basins: that is no link from floor to floor. He rises on it, leaf open, a good way out of the hole)
        for (const u of st.updrafts ?? []) if (u.x0 < p.x + p.width && u.x1 > p.x && u.top < p.y && u.bottom >= p.y - 40) {
          for (let x = Math.max(u.x0, p.x + 24) + 20; x < Math.min(u.x1, p.x + p.width - 24); x += 20) {
            sim.stand(x, p.y);
            let up = 0;
            for (let k = 0; k < 300; k++) { sim.frame({ press: k === 10 || k === 22, jump: k >= 10 }); up = Math.max(up, p.y - sim.p.y); }
            if (up > 300) return true;
          }
        }
        return false;
      };
      /** let go at (x, y); the frame he first stands in, or after 10 s wherever he is, with what went wrong */
      let deep = -Infinity, held = 0, freed: { x: number; y: number } | null = null; // (the lowest he got in the last one; how often he took hold of something, and where he let go of it: a root's tip carries him on a way)
      const letGo = (x: number, y: number, done: () => boolean, afloat = false): string | null => {
        deep = -Infinity;
        freed = null;
        let holds = 0;
        const lives = sim.e.lives;
        sim.p.hp = sim.p.maxHp;
        sim.fly(x, y, 0, 60, 0);
        let ok = false;
        for (let k = 0; k < 300 && !ok; k++) {
          // (he holds on to something he fell by: a moment, and he lets go of it)
          holds = sim.p.hanging || sim.p.climbing || sim.p.isVineSwinging ? holds + 1 : 0;
          if (holds === 10) held++;
          if (holds) freed = { x: sim.p.x, y: sim.p.y };
          sim.frame(holds >= 10 && planted !== 'a hold he cannot leave' ? { down: holds % 4 < 2 } : {});
          deep = Math.max(deep, sim.p.y);
          ok = (sim.p.grounded || (afloat && !!sim.p.swim)) && done();
        }
        return !ok ? `he is at ${Math.round(sim.p.x)},${Math.round(sim.p.y)}` : sim.e.lives !== lives ? 'it cost a life' : null;
      };
      /** this floor lies under a room, and nobody ever stands on it */
      const underRoom = (p: Platform): boolean => {
        const r = roomsOf(st).find((q) => p.x >= q.x0 - 1 && p.x + p.width <= q.x1 + 1 && p.y > q.bottom + ROOM.under);
        if (!r) return false;
        const lasting = sim.platforms.filter((q) => !q.broken && q.type === 'solid');
        // (at each end something stands right against it, as high as the room, or past a jump over it and over every floor on its own far side)
        const wall = (end: number, dir: 1 | -1) => lasting.some((w) => {
          if (dir > 0 ? !(w.x <= end + 1 && w.x + w.width > end + 1) : !(w.x < end - 1 && w.x + w.width >= end - 1)) return false;
          if (w.y + (w.height ?? 0) < p.y) return false;
          if (w.y <= r.bottom) return true;
          const far = dir > 0 ? w.x + w.width : w.x, beyond = lasting.filter((f) => f !== w && f.y > r.bottom && (dir > 0 ? f.x <= far + 1 && f.x + f.width > far + 1 : f.x < far - 1 && f.x + f.width >= far - 1));
          return p.y - w.y >= WALL && beyond.length > 0 && beyond.every((f) => f.y - w.y >= WALL);
        });
        if (!wall(p.x, -1) || !wall(p.x + p.width, 1)) return false;
        let asked = 0;
        for (let x = Math.max(p.x + 12, r.x0 + ROOM.side + 2); x < Math.min(p.x + p.width, r.x1 - ROOM.side - 2); x += 24) {
          // (from the lowest place in the room with nothing between him and its foot)
          const over = sim.platforms.filter((q) => !q.broken && q.x < x + 24 && q.x + q.width > x - 24 && q.y > r.top && q.y <= r.bottom + ROOM.under), y = Math.max(r.top + 60, ...over.map((q) => q.y + (q.height ?? 24) + 70));
          if (y > r.bottom + 10) continue; // (a floor of the room's own has him here)
          sim.stand(r.door.x, r.door.floor);
          for (let k = 0; k < 20; k++) sim.frame({});
          asked++;
          if (letGo(x, y, () => sim.p.y < r.bottom + ROOM.under) || deep > r.bottom + ROOM.under + 60) return false;
        }
        return asked > 0;
      };
      for (const [a, b] of holes) {
        const rest = rests.filter((r) => r.x < a).sort((p, q) => q.x - p.x)[0], x = (a + b) / 2;
        sim.stand(rest.x, rest.y);
        for (let k = 0; k < 20; k++) sim.frame({});
        const bad = letGo(x, st.config.levelHeight - 60, () => Math.abs(sim.p.x - rest.x) < 400 && Math.abs(sim.p.y - rest.y) < 60);
        if (bad) out.push(`${setting}: the hole at x ${Math.round(x)}: ${bad}, not back at ${rest.x},${rest.y}`);
        if (planted === 'no put-back') break;
      }
      for (const { p, over } of keeps) {
        // (let go where there is air over it for him; a floor that is covered all along, a tray under its cake: over what stands on it)
        let on: Platform = p, x = NaN;
        const air = (q: Platform, at: number) => !sim.platforms.some((o) => o !== q && !o.broken && o.x < at + 24 && o.x + o.width > at - 24 && o.y < q.y - 1 && o.y + o.height > q.y - 110);
        for (let up = 0; up < 6 && Number.isNaN(x); up++) {
          const a = Math.max(on.x, over![0]), b = Math.min(on.x + on.width, over![1]), mid = (a + b) / 2;
          for (let d = 0; d <= (b - a) / 2 - 24 && Number.isNaN(x); d += 12) for (const at of [mid + d, mid - d]) if (Number.isNaN(x) && air(on, at)) x = at;
          if (!Number.isNaN(x)) break;
          const lid = sim.platforms.filter((o) => o !== on && !o.broken && o.x < b && o.x + o.width > a && o.y < on.y - 1 && o.y + o.height > on.y - 110).sort((m, n) => m.y - n.y)[0];
          if (!lid) break;
          on = lid;
        }
        const what = `the floor at x ${p.x}..${p.x + p.width} y ${p.y}`;
        const stays = !getsOut(p);
        if (stays && underRoom(p)) continue; // (nobody ever stands on it: he is back in his room, proved there)
        if (stays) out.push(`${setting}: ${what}: no way out of there, he sits in it for good`);
        if (Number.isNaN(x)) { out.push(`${setting}: ${what}: no place to let him go over it, nor over what covers it`); continue; }
        if (planted === 'a floor taken out') { if (on !== p) continue; sim.e.platforms = sim.e.platforms.filter((q: Platform) => q.id !== p.id); }
        const y = on.y;
        let bad: string | null;
        if (on.type === 'solid') bad = letGo(x, y - 40, () => sim.p.x > on.x - 60 && sim.p.x < on.x + on.width + 60 && Math.abs(sim.p.y - y) < 30);
        else {
          // (a jelly on it: with no thumb he bounces on it for ever. Caught every time: in the whole 10 s he is never under the floor it stands on)
          const lives = sim.e.lives;
          letGo(x, y - 40, () => false);
          bad = deep > p.y + 30 ? `he got down to y ${Math.round(deep)}` : sim.e.lives !== lives ? 'it cost a life' : null;
        }
        if (bad) out.push(`${setting}: ${what}: let go at x ${Math.round(x)}${on === p ? '' : ` over the ${on.type} on it at y ${y}`}, ${bad}, not on it`);
        if (planted === 'a floor taken out') break;
      }
      // (each stretch of gray between two dry tops: from the dry top before it, in, and back on dry ground)
      let stretches = 0;
      for (const w of gray) {
        const tops = sim.platforms.filter((p) => !p.broken && p.type === 'solid' && p.y < w.y && p.x + p.width > w.x0 - 4 && p.x < w.x1 + 4);
        const edge: Platform[] = [{ x: w.x0 - 1, width: 1 }, { x: w.x1, width: 1 }] as Platform[];
        for (const [a, b] of gapsOf([...edge, ...tops])) {
          if (b - a < 24) continue;
          stretches++;
          const from = tops.filter((p) => Math.abs(p.x + p.width - a) < 5).sort((p, q) => p.y - q.y)[0], rest = rests.filter((r) => r.x < a).sort((p, q) => q.x - p.x)[0];
          sim.stand(from ? a - Math.min(30, from.width / 2) : rest.x, from ? from.y : rest.y);
          for (let k = 0; k < 20; k++) sim.frame({});
          // (past the door's wall nobody comes: the ground there is a picture)
          const walls = (sim.e as unknown as { walls: { minX: number; maxX: number } }).walls;
          if (a > walls.maxX || b < walls.minX) continue;
          if (w.kind === 'clear' || w.lights?.length) {
            // (water he can swim in is an end while he is afloat in it, clear or in the light; asked at the last, 10 s on, never as he falls in: a light may have
            //  gone by then, and what the dark leaves him is a second or two, waterLight.ts LIGHT. Its ways out are waterFaults' and lightFaults', as it is laid)
            let good = -1;
            const lives = sim.e.lives;
            sim.p.hp = sim.p.maxHp;
            sim.fly((a + b) / 2, w.y - 4, 0, 60, 0);
            for (let k = 0; k < 300; k++) {
              sim.frame({});
              const at = gray.find((q) => sim.p.x > q.x0 && sim.p.x < q.x1 && sim.p.y > q.y + 2);
              // (standing in clear water is an end as well: a shelf just under its top)
              if (at?.kind === 'clear' ? sim.p.grounded || sim.p.swim : sim.p.grounded ? !at : sim.p.swim && at && sim.e.openW!.litAt(sim.p.x, 0)) good = k;
            }
            if (good < 300 - 75 || sim.e.lives !== lives) out.push(`${setting}: the ${w.kind === 'gray' ? 'gray' : 'water'} at x ${Math.round(a)}..${Math.round(b)}: he is at ${Math.round(sim.p.x)},${Math.round(sim.p.y)}, ${sim.e.lives !== lives ? 'it cost a life' : 'neither afloat where he can swim nor back on dry ground'}`);
            continue;
          }
          const bad = letGo((a + b) / 2, w.y - 4, () => !gray.some((q) => sim.p.x > q.x0 && sim.p.x < q.x1 && sim.p.y > q.y + 2));
          if (bad) out.push(`${setting}: the gray at x ${Math.round(a)}..${Math.round(b)}: ${bad}, not back on dry ground`);
        }
      }
      // (off the ends of its floors: asked where no floor alone keeps a hole shut, so such a level is proved and never skipped)
      let edges = 0, drowned = 0;
      /** he has just come up to this floor and stands on it at x: the last flag under it in his hand, the gray as high as it follows him to there (pieces/tidePiece.ts run), and no higher */
      const cameUp = (p: Platform, x: number): TideNow => {
        const e = sim.e as unknown as { pieces: Array<{ kind: string }>; checkpoint: { x: number; y: number } }, tide = e.pieces.find((q) => q.kind === 'tide') as unknown as { tides: TideNow[]; sync(q: TideNow): void };
        const q = tide.tides.find((n) => n.row.follows)!;
        // (the last fall set off what the tide does next, a level's own end: from here on it is no longer the water he comes up over. Played afresh)
        if (q.done || q.move) { sim = new RealPlay(id, 1); set(); return cameUp(p, x); }
        const f = (q.row as TideRow).follows!, flag = rests.slice(1).filter((c) => c.y > p.y + 1).sort((a, b) => a.y - b.y)[0] ?? rests[0];
        e.checkpoint = { x: flag.x, y: flag.y };
        q.best = p.y;
        q.y = Math.min(q.row.from as number, Math.max(f.top, flag.y + TIDE.flag, p.y + f.gap + (setting === 'easy' ? TIDE.easyGap : 0)));
        tide.sync(q);
        sim.stand(x, p.y);
        for (let k = 0; k < 20; k++) sim.frame({});
        return q;
      };
      if (!holes.length && !keeps.length && !stretches) {
        /** the first lasting floor under a place, and the first thing of any kind; `feet`: half the width of what he stands on */
        const underOf = (x: number, y: number, feet = 0) => ({ under: floors.filter((q) => q.x <= x + feet && q.x + q.width >= x - feet && q.y > y).sort((m, n) => m.y - n.y)[0] as Platform | undefined,
          first: sim.platforms.filter((o) => !o.broken && o.x < x + 24 && o.x + o.width > x - 24 && o.y > y).sort((m, n) => m.y - n.y)[0] as Platform | undefined });
        asked: for (const p of floors) for (const x of [p.x - 30, p.x + p.width + 30]) {
          const by = sim.platforms.filter((o) => !o.broken && o.x < x + 24 && o.x + o.width > x - 24);
          if (by.some((o) => o.y < p.y + 60 && o.y + o.height > p.y - 60)) continue; // (a wall or another floor at the edge itself: no drop there)
          const { under, first } = underOf(x, p.y);
          // (the floor that should have him: under the edge, or under the place where he let go of what he had taken hold of)
          const his = () => (freed ? underOf(freed.x, freed.y, 14).under : under), on = () => { const u = his(); return !!u && Math.abs(sim.p.y - u.y) < 30; };
          if (!under || (first && first !== under && first.y < under.y)) continue; // (nothing lasting under it is a hole; something that gives way first is that thing's own)
          edges++;
          let risenNow: TideNow | null = null;
          if (risen) {
            const gray = risenNow = cameUp(p, x < p.x ? p.x + Math.min(30, p.width / 2) : p.x + p.width - Math.min(30, p.width / 2));
            // (the gray lies over the floor under this edge: it has him, and he is back on dry ground, on a floor that leads on. It may turn clear as he falls, the level's own end: then
            //  he stands or swims in it)
            if (under.y > gray.y || planted === 'the gray keeps him') {
              if (under.y <= gray.y) continue;
              const at = () => floors.find((q) => sim.p.x > q.x - 14 && sim.p.x < q.x + q.width + 14 && Math.abs(q.y - sim.p.y) < 4), clear = () => !gray.gray;
              const bad = letGo(x, p.y - 10, () => clear() || (sim.p.y < gray.y && !!at()), true) ?? (clear() || getsOut(at()!) ? null : `he is on the floor at y ${at()!.y}, and there is no way on from it`);
              drowned++;
              if (bad) out.push(`${setting}: the gray under the edge at x ${Math.round(x)} of the floor at y ${p.y}: ${bad}`);
              if (bad && planted) break asked;
              continue;
            }
          }
          // (planted: the floor that should have him here is gone. Not the level's lowest one: under 7-10's room lies earth nobody falls on)
          if (planted === 'a floor taken out') sim.e.platforms = sim.e.platforms.filter((q: Platform) => q.id !== under.id);
          // (from a hold he may go on down into the gray: then that is his end, as above)
          const wet = () => !!risenNow && (!risenNow.gray || ((his()?.y ?? Infinity) > risenNow.y && sim.p.y < risenNow.y)), bad = letGo(x, p.y - 10, () => on() || wet(), !!risenNow);
          if (bad && planted) { out.push(`${setting}: the edge at x ${Math.round(x)} of the floor at y ${p.y}: ${bad}`); break asked; }
          if (bad) out.push(`${setting}: the edge at x ${Math.round(x)} of the floor at y ${p.y}: ${bad}, not on the floor under it at y ${under.y}`);
        }
      }
      for (const [a, b] of narrow) {
        const x = (a + b) / 2, top = Math.min(...floors.filter((p) => p.x + p.width >= a - 1 && p.x <= b + 1).map((p) => p.y));
        const bad = letGo(x, top - 40, () => true);
        if (bad) out.push(`${setting}: the narrow gap at x ${Math.round(x)}: ${bad}`);
      }
      if (!holes.length && !keeps.length && !edges && !stretches) out.push(`${setting}: nothing to let him go over, so nothing is proved`);
      if (!planted) console.log(`${id} ${setting}: ${holes.length} holes, ${keeps.length} floors that keep one shut, ${stretches} stretches of water, ${narrow.length} narrow gaps, ${edges} edges${drowned ? `, ${drowned} of them over the gray that follows him` : ''}${held ? `; ${held} times he took hold of something and let go` : ''}`);
      if (held) HELD.add(id);
    } finally {
      setDifficulty('normal');
    }
  }
  return out;
}

test('every level whose drops have a price and that has no water: a fall ends, at every hole, floor and narrow gap of it, no life lost, both settings', () => {
  assert.ok(PRICED.length > 0, 'a level to ask (5-5 at least)');
  const bad = PRICED.map((id) => ({ id, faults: fallFaults(id) })).filter((r) => r.faults.length);
  assert.deepEqual(bad, []);
});

test('a guardian\'s shut room has no fall in it: wherever he is let go, up to its walls, both ways up, he is on its ground or on a floor of it soon, and no life and no heart is gone', () => {
  const shut = generateAllLevels().filter((l) => shutRoom(generateStage(l))).map((l) => l.id); assert.ok(shut.length > 0, 'one at least');
  for (const id of shut) for (const [w, h] of [[390, 844], [844, 390]]) { const sim = new RealPlay(id, 1), e = sim.e as unknown as { viewCssW: number; viewCssH: number; applyZoom(): void; lives: number }; Object.assign(e, { viewCssW: w, viewCssH: h }); e.applyZoom(); sim.frame({});
    const walls = sim.platforms.filter((p) => !p.broken && p.height > 400 && p.y < 200), /* (1-10 has no walls: there the level's own ends; without them this counted from minus infinity and never ended) */ x0 = Math.max(0, ...walls.filter((p) => p.x <= 0).map((p) => p.x + p.width)), x1 = Math.min(Math.max(...sim.platforms.map((p) => p.x + p.width)), ...walls.filter((p) => p.x > 0).map((p) => p.x)), ground = Math.max(...sim.platforms.map((p) => p.y)), hp = sim.p.hp, lives = e.lives;
    for (let x = x0 + 20; x <= x1 - 20; x += 24) { sim.fly(x, 260, 0, 60, 0); let on = -1; for (let i = 0; i < 90 && on < 0; i++) { sim.frame({}); if (sim.p.grounded) on = sim.p.y; } assert.ok(on > 0 && on <= ground + 1, `${id} ${w} x ${h}, let go at ${x.toFixed(0)}: he is at ${sim.p.x.toFixed(0)}, ${sim.p.y.toFixed(0)}`); assert.equal(e.lives, lives); assert.equal(sim.p.hp, hp); }
  }
});
test('a guardian\'s rooms, one to a round: let go anywhere in one while its round is on, both ways up and on both settings, he is on a floor in it soon, or has hold of its long root, no life is gone, and at the most the one heart a miss of that round costs', () => {
  const ids = generateAllLevels().filter((l) => roundRooms(generateStage(l))).map((l) => l.id); assert.deepEqual(ids, ['6-10']); // (one more, and somebody looks whether it is the same case)
  try { for (const id of ids) for (const s of ['normal', 'easy'] as const) for (const [w, h] of [[390, 844], [844, 390]]) for (const [i, R] of generateStage(generateAllLevels().find((l) => l.id === id)!, s).guardian!.rounds.entries()) {
    setDifficulty(s); const sim = new RealPlay(id, 1), e = sim.e as unknown as { viewCssW: number; viewCssH: number; applyZoom(): void; lives: number; pieceHost: PieceHost; pieces: Array<{ kind: string }> }, q = e.pieces.find((k) => k.kind === 'guardian') as unknown as GuardianPiece; sim.safe = false; Object.assign(e, { viewCssW: w, viewCssH: h }); e.applyZoom(); if (i) q.resume(e.pieceHost, [i]); for (let n = 0; n < 200 && q.g.part !== 'plays'; n++) sim.frame({}); assert.equal(q.g.i, i);
    const lives = e.lives, top = Math.min(...sim.platforms.filter((p) => p.x + p.width > R.room!.x0 && p.x < R.room!.x1).map((p) => p.y)); let n = 0;
    for (let x = R.room!.x0 + 20; x <= R.room!.x1 - 20 && q.g.i === i; x += 24, n++) { sim.p.hp = 5; sim.p.invincibleTimer = 0; sim.fly(x, top - 40, 0, 60, 0); let on = false; for (let k = 0; k < 120 && !on; k++) { sim.frame({}); on = sim.p.grounded || !!sim.p.hanging; } const held = !!sim.p.hanging, at = `${id} ${s} ${w} x ${h}, round ${i + 1}, let go at ${x.toFixed(0)}: he is at ${sim.p.x.toFixed(0)}, ${sim.p.y.toFixed(0)}, ${sim.p.hp} hearts`; assert.ok(on && sim.p.x > R.room!.x0 && sim.p.x < R.room!.x1, at); assert.ok(held || sim.platforms.some((p) => Math.abs(p.y - sim.p.y) < 4 && sim.p.x > p.x - 14 && sim.p.x < p.x + p.width + 14), `${at}: no floor under him`); assert.equal(e.lives, lives, at); assert.ok(sim.p.hp >= 4, at); }
    assert.ok(n > 20, `${id} round ${i + 1}: ${n} places`);
  } } finally { setDifficulty('normal'); }
});
test('planted: the put-back taken out of the engine: a hole he never comes back from is caught', () => {
  for (const id of PRICED) if (fallFaults(id, 'no put-back').some((f) => /the hole at/.test(f))) return;
  assert.fail('no level went red');
});

test('planted: one of the floors that keep a hole shut taken out: he comes down somewhere else and it is caught, on every level and both settings', () => {
  for (const id of PRICED) for (const s of ['normal', 'easy']) assert.ok(fallFaults(id, 'a floor taken out').some((f) => f.startsWith(`${s}: the floor at`) || f.startsWith(`${s}: the edge at`)), `${id} ${s}`);
});

test('planted: a dry bed laid in a hole, far under both lips, no way out: he lands on it and it is caught, never called an end', () => {
  const red = PRICED.filter((id) => fallFaults(id, 'a dry bed with no way out').some((f) => /no way out of there/.test(f)));
  assert.ok(red.length > 0, 'no level went red');
});

test('planted: the gray never puts him back: caught at the first stretch, on every level that lays gray from the start', () => {
  const lay = PRICED.filter((id) => { const st = generateStage(generateAllLevels().find((l) => l.id === id)!); return grayOf(st).length || st.tides?.some((t) => t.follows); });
  for (const id of lay) assert.ok(fallFaults(id, 'the gray keeps him').some((f) => /the gray (at|under)/.test(f)), id);
});

test('planted: what he took hold of never lets him go: caught on every level where he does', () => {
  for (const id of HELD) assert.ok(fallFaults(id, 'a hold he cannot leave').length > 0, id);
});

test('planted: rooms that no longer put him back: a floor under one, with no way on from it, is caught', () => {
  const red = PRICED.filter((id) => roomsOf(generateStage(generateAllLevels().find((l) => l.id === id)!)).length && fallFaults(id, 'no room puts him back').some((f) => /no way out of there/.test(f)));
  assert.ok(red.length > 0, 'no level went red');
});
