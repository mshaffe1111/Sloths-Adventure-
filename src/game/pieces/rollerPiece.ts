/**
 * pieces/rollerPiece — THE STONES THAT SLEEP, on the piece hook (roller.ts has the rule; direct/lay.ts Beat.rollers lays them): steps each one, moves its
 * platform and him with his shoulder to it, sounds it and draws it. `log`: what each did and when, and `lean`: how long he leaned with nothing rolling, for the
 * tests and the toy's play log. It never hurts him, and names no stage.
 */
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import type { Collectible, Platform, Vine } from '../types.ts';
import { sound } from '../audio.ts';
import { armsView, ARMS, clearOf, nearOf, newArmsRun, palmAt, stepArms, stepPoint, stepVeil, type ArmsRun } from '../stoneArms.ts';
import { drawArmsBody, drawCurtain, drawLeftHand, drawPointing, drawRightHand } from '../stoneArmsArt.ts';
import { drawHeroSloth } from '../vectorArt.ts';
import { drawLitWord, warmLitWords } from '../litWordArt.ts';
import { LIT, wordLit } from '../litWord.ts';
import { breathNow } from '../faceStone.ts';
import { STONE_MOMENTS, CATCH, lookNow, NAP, napNow, napTime, NOSE, noseNow, STIR, givesNow, LEAN, leanBreath, leanFace, newRollerRun, rollerLook, solidNow, stepRoller, inHollow, lies, onMoss, runView, SHORT, sitHop, SITS, WANTS, wantsHop, wantsRock, slopeAt, type Around, type RollerEvent, type RollerLaid, type RollerLook, type RollerRun, type RollerStone, slideView, SLIDE_VIEW } from '../roller.ts';
import { stoneHand, stoneSocket, stoneStele } from '../heavyStone.ts';
import { slopesPainted } from '../protoArt.ts';
import { drawGate, drawHollow, drawRim, drawSigh, drawMoss, drawRoller, drawSlip, drawSlope, drawVine, drawWorn } from '../rollerArt.ts';

/** half his body, as the walls hold him (engine.ts) */
const HALF = 19;
interface Live { s: RollerStone; r: RollerRun; plat?: Platform; /** how far its face is off upright (radians) */ face: number; was: number; quarter: number; row: number; /** givesNow, last step */ gives: number; /** seconds he has stood still in its way */ wait: number; /** his middle from its middle, last step (px) */ off: number; /** left behind, it sits up: how far (0..1), and since when (s) */ up?: number; upT?: number; /** in its hollow: s since its no began (unset: none), and how long nobody has leaned on it */ no?: number; free?: number; /** the way he leaned on it last */ leant?: 1 | -1 }

/** this far out of its door he has left a room (px) */
const LEAVES = 100;
/** a line about the laugh has this long before the next (s): four seconds to read, and a breath either side */
const ASIDE = 6.5;
/** down a slope he is pressed on to it this hard (px/s): 4 px a frame and his own fall */
const PRESS = 130;
/** a stone this near a vine stands where he would come off it (px) */
const CLOSE = 44;
/** as wide a piece of a room as an upright phone shows (px) */
const VIEW = 640;

export class RollerPiece implements StagePiece {
  readonly kind = 'roller';
  readonly layers: readonly PieceLayer[] = ['world'];
  readonly stones: Live[];
  readonly log: Array<{ t: number; id: string; what: Exclude<RollerEvent, null>; /** how long he had leaned (let, go) */ s?: number }> = [];
  /** seconds he has leaned through its breaths, and with it rolling */
  readonly lean = { still: 0, rolling: 0 };
  /** each room's wall: seconds its little one has lain well, and how far it has gone down (0..1) */
  readonly ways: Array<{ t: number; k: number }>;
  /** shove and catch: how long he stood waiting in its way before each catch (s) */
  readonly waits: number[] = [];
  /** rooms with edges: the stone that lies in a new place, not judged yet */
  private readonly due: Array<Live | undefined> = [];
  /** how often it has laughed at him in each room, since he came in */
  readonly laughed: number[] = [];
  /** how long he has stood out of each room, by the door he came in (s) */
  private readonly outside: number[] = [];
  /** the arms at the end of a row */
  readonly arms: Array<ArmsRun | null>;
  /** rooms with edges: how many pushes were wrong from the arrangement they lie in; who is next, stirring (s), and which way */
  readonly stir: Array<{ at: string; wrong: number; who?: Live; to: 1 | -1; t: number }>;
  /** when the moments for a line came (s; round: when it is given, then never again) */
  private readonly told: { round?: number; laughed?: number } = {};
  /** the ways up in its rooms: a stone that lies across a vine's foot is what the vine ends on (he climbed
   *  down through it), and one that lies at the end of the ledge it goes to is what he comes off it on to (it stood where he comes up, and shut him out) */
  private readonly hung: ReadonlyArray<{ row: number; vine: Vine; top: number; bottom: number }>;
  /** it got away from his hands: s since (roller.ts NOSE), which way he fell, and where he lies */
  readonly nose = { t: NaN, d: 1, x: 0, y: 0 };
  /** his x, last step */
  private last = NaN;
  private readonly his = { x: 0, y: 0 };
  private readonly at = { x: 0, y: 0 };
  /** rooms with edges: the holes in their floor a square one fills, one cell wide and one deep: upper left */
  private holes?: ReadonlyArray<readonly [number, number, number]>;
  constructor(readonly rows: readonly RollerLaid[], vines: readonly Vine[] = [], /** the whole stage stands in gray (grayPiece.ts): its slopes and vines are drawn here */ private readonly gray = false, /** what lies in plain sight in it (7-7's bear) */ private readonly plain: readonly Collectible[] = []) {
    sound.warmVoices(['Stone Idol Golem']); // (they grumble and are glad in his voice, higher)
    this.hung = rows.flatMap((l, row) => (l.edges?.vines ?? []).flatMap((v) => { const vine = vines.find((q) => q.vineType === 'tree_climb' && Math.abs(q.x - v.x) < 1 && Math.abs(q.topY - v.top) < 1); if (vine) vine.step = true; return vine ? [{ row, vine, top: v.top, bottom: v.bottom }] : []; }));
    this.stones = rows.flatMap((l, row) => l.stones.map((s) => ({ s, r: newRollerRun(s), face: 0, was: 0, quarter: 0, row, gives: 0, wait: 0, off: Infinity })));
    this.ways = rows.map(() => ({ t: 0, k: 0 }));
    if (rows.some((l) => l.edges?.arms)) warmLitWords();
    this.arms = rows.map((l) => (l.edges?.arms ? newArmsRun() : null));
    this.stir = rows.map(() => ({ at: '', wrong: 0, to: 1, t: 0 }));
  }
  /** a thing in plain sight is what the eye is to be on: no card ever lies on it (the lead, 12-24: Pokey's line about the ledge lay on the bear) */
  guideWants(out: Array<{ x0: number; y0: number; x1: number; y1: number }>) { for (const c of this.plain) if (!c.collected) out.push({ x0: c.x - 44, y0: c.y - 50, x1: c.x + 44, y1: c.y + 44 }); }
  private find(host: PieceHost) {
    for (const q of this.stones) if (!q.plat || !host.platforms.includes(q.plat)) q.plat = host.platforms.find((p) => p.id === this.rows[q.row].ids[q.s.id]);
  }
  /** how far his feet are from its front, in its way (px; Infinity: he is not). On the floor, or as good as down on it: hopping, it rolls on under him */
  private off(host: PieceHost, q: Live): number {
    const p = host.player, { r, s } = q, foot = r.y + s.size, front = r.dir > 0 ? r.x + s.size : r.x;
    if ((p.x - r.x - s.size / 2) * r.dir <= 0 || p.y < r.y + 8 || p.y - p.height > foot || p.climbing || p.hanging) return Infinity;
    if (!p.grounded && !(p.vy > 0 && p.y > foot - 26)) return Infinity;
    return Math.max(0, (p.x - HALF * r.dir - front) * r.dir);
  }
  /** what stands round `me` */
  private around(host: PieceHost, me: Live): Around {
    const mine = new Set(this.stones.map((q) => q.plat)), palm = this.rows[me.row].armIds?.palm ?? [], plain = host.platforms.filter((p) => !p.broken && p.type === 'solid' && !mine.has(p) && !palm.includes(p.id)); // (over the open hand it rolls: stoneArms.ts armsFloor)
    const box = (q: Live) => ({ x: q.r.x, y: q.r.y, width: q.s.size, height: q.s.size }), near = this.stones.filter((q) => q !== me && solidNow(q.r)), others = near.map(box);
    // (another's back is a floor, if it lies as deep as that: in a hole, or against a step)
    const floors = [...plain, ...others], row = this.rows[me.row], arms = row.edges?.arms, open = this.ways[me.row].k >= 1, ends: readonly [number, number] | undefined = arms && open ? [row.edges!.bounds[0], arms.x + ARMS.right.x0] : (row.catch ?? row.edges)?.bounds, full = (row.edges ? [] : row.holes).filter((h) => near.some((q) => q.r.phase !== 'in' && q.r.x + q.s.size > h.x0 && q.r.x < h.x1 && q.r.y + q.s.size > h.top + 4));
    const p = host.player;
    return {
      easy: host.easy, open,
      loaded: () => near.some((q) => Math.abs(q.r.y + q.s.size - me.r.y) < 3 && q.r.x < me.r.x + me.s.size - 3 && q.r.x + q.s.size > me.r.x + 3),
      below: (x0, x1, y) => p.x + HALF > x0 + 2 && p.x - HALF < x1 - 2 && p.y > y + 6,
      off: () => this.off(host, me),
      edge: (x, y, dir) => { let e = x; for (const q of floors) if (Math.abs(q.y - y) < 2 && x - dir * me.s.size > q.x - 3 && x - dir * me.s.size < q.x + q.width + 3 || Math.abs(q.y - y) < 2 && x - dir * 12 > q.x - 3 && x - dir * 12 < q.x + q.width + 3) { const end = dir > 0 ? q.x + q.width : q.x; if (e === x || (end - e) * dir > 0) e = end; } return e; },
      under: (x, y) => { let best = Infinity; for (const p of floors) if (x >= p.x - 3 && x <= p.x + p.width + 3 && p.y >= y - 1 && p.y < best) best = p.y; return best; },
      wall: (x, dir, top, foot, stones) => {
        let best = dir * Infinity;
        for (const p of stones ? [...plain, ...others] : plain) {
          if (p.y >= foot - 3 || p.y + p.height <= top + 3) continue;
          const side = dir > 0 ? p.x : p.x + p.width;
          if ((side - x) * dir >= -4 && (side - best) * dir < 0) best = side;
        }
        // (the room's ends; and a hole somebody else is lying in just now: it waits on the brink, it never drops on him)
        const more = [...(ends ? [dir > 0 ? ends[1] : ends[0]] : []), ...(stones ? full.filter((h) => foot <= h.top + 1).map((h) => (dir > 0 ? h.x0 + me.s.size / 2 - 2 : h.x1 - me.s.size / 2 + 2)) : [])];
        for (const side of more) if ((side - x) * dir >= -4 && (side - best) * dir < 0) best = side;
        return best;
      },
    };
  }

  step(dt: number, host: PieceHost) {
    this.find(host);
    const p = host.player, fell = this.nose.t; this.his.x = p.x; this.his.y = p.y - 50;
    if (fell >= 0) { this.nose.t = p.grounded && Math.abs(p.x - this.nose.x) < 24 && fell + dt < NOSE.up ? fell + dt : NaN; if (fell < NOSE.down && this.nose.t >= NOSE.down) sound.playLand(0.35); if (this.nose.t < NOSE.lies) { p.x = this.nose.x; p.y = this.nose.y; p.vx = 0; } }
    for (const q of this.stones) {
      const { s, r, plat } = q;
      if (!plat) continue;
      const push = plat.lean?.push ?? 0, x = r.x, was = r.phase, t = r.t, held = !r.loose;
      if (plat.lean) plat.lean.push = 0;
      this.sits(q, dt, host); this.wants(q, dt, push, host);
      const free = () => Math.abs(p.x - r.home.x - s.size / 2) > s.size / 2 + HALF + 2 || p.y <= r.home.floor - s.size + 2;
      // (it hops over him and on: he makes room behind it while it is in the air, whatever his thumb does. Before it is asked whether it can land: a thumb pressed into it kept it up there for ever)
      if (r.phase === 'home' && r.on && !free() && p.y < r.home.floor + 60) { const to = r.home.x + s.size / 2 - r.dir * (s.size / 2 + HALF + 3); p.x += Math.sign(to - p.x) * Math.min(Math.abs(to - p.x), 600 * dt); p.vx = 0; }
      const clear = free();
      const caught = !!this.rows[q.row].catch, all = this.stones.filter((z) => z.row === q.row);
      // (shove and catch: a whole breath every time, and the three looks in turn)
      const play = caught ? { easy: host.easy, off: this.off(host, q) } : null;
      const ev = stepRoller(this.rows[q.row], s, r, dt, push, leanBreath(host.easy, caught ? 0 : r.met), this.around(host, q), clear, p.x, caught ? leanFace(0, all.reduce((n, z) => n + z.r.met, 0)) : leanFace(r.met, all.filter((z) => z !== q && z.r.met).length), play);
      if (held && r.loose && push && !r.gone && p.grounded) Object.assign(this.nose, { t: 0, d: r.dir, x: p.x, y: p.y });
      if (caught && (was === 'roll' || was === 'think')) { q.wait = play!.off < Infinity && Math.abs(p.vx) < 30 ? q.wait + dt : 0; if (ev === 'caught') this.waits.push(q.wait); } else q.wait = 0;
      // (home, and he stands in its bed: it eases him out by the side he is nearer, it never waits on him)
      if (r.phase === 'home' && !r.on && !clear && r.x === r.home.x) { const mid = r.x + s.size / 2, d = p.x < mid ? -1 : 1, to = mid + d * (s.size / 2 + HALF + 3); p.x += Math.sign(to - p.x) * Math.min(Math.abs(to - p.x), 260 * dt); }
      if (push && r.phase === 'think') this.lean.still += dt;
      else if (push && (r.phase === 'roll' || r.phase === 'fall')) this.lean.rolling += dt;
      // (shoved and left, it rocks by itself and pushes nobody)
      const gives = caught ? 0 : givesNow(r), more = gives - q.gives;
      q.gives = gives;
      if (push && more) p.x += more;
      plat.x = r.x + gives; plat.y = r.y;
      // (home, it sinks: and he with it, if he stands on it. Once it sleeps there it is no wall: he goes by in front of it)
      if (this.naps(q)) { const nap = napNow(this.nap(q)), sunk = nap.sunk; if (host.standingOnId === plat.id && p.grounded) p.y += sunk - (was === 'in' ? napNow(this.nap(q, t)).sunk : 0); plat.y = r.y + sunk; plat.height = nap.gone >= 1 ? s.size - sunk : s.size; }
      // (it rocks back whether he leans or not, and takes him with it: left inside its side, he walked on through it)
      if (more * r.dir < 0 && p.y > r.y + 8 && p.y - p.height < r.y + s.size) { const at = r.dir > 0 ? plat.x - HALF : plat.x + s.size + HALF; if ((p.x - at) * r.dir > 0 && (p.x - at) * r.dir < 14) p.x = at; } plat.broken = !solidNow(r);
      // (his shoulder stays to it as it goes)
      if (push && !caught && was === 'roll' && !r.loose && r.x !== x) { p.x += r.x - x; p.vx = r.v * r.dir; }
      // (he stands on it as it rolls: it takes him along, a ball under his feet)
      else if (caught && was === 'roll' && host.standingOnId === plat.id && p.grounded) p.x += r.x - x;
      // its face turns with it, and comes upright by itself when it lies still
      const turned = (r.rolled - q.was) / (s.little ? s.size / 2 : (s.size * 2) / Math.PI);
      q.was = r.rolled;
      q.face += turned;
      if ((r.phase !== 'roll' || (r.v === 0 && r.waits !== undefined)) && r.phase !== 'home' && r.phase !== 'fall' && r.phase !== 'tip' && r.phase !== 'bed') { q.face = Math.atan2(Math.sin(q.face), Math.cos(q.face)); q.face *= Math.exp(-dt * 9); }
      const quarter = Math.floor(Math.abs(r.rolled) / s.size);
      if (quarter !== q.quarter) { q.quarter = quarter; sound.playLand((s.little ? 0.12 : 0.3) * (onMoss(this.rows[q.row], s, r) ? 0.4 : 1)); }
      if (r.phase === 'think') { const n = Math.max(1, Math.round(r.breath / 0.55)), k = (v: number) => Math.floor((v / r.breath) * n); if (k(r.t) > k(t) && r.t < r.breath) sound.playStep(); }
      if (r.phase === 'laugh' && Math.floor(r.t / 0.3) > Math.floor(t / 0.3)) sound.playKnock();
      // (it comes down beside a ledge, and he walks in under it: eased out in front, never under it)
      if ((r.phase === 'tip' || r.phase === 'fall') && this.rows[q.row].edges) { const at = r.phase === 'tip' ? r.to : r.x; if (p.y > r.y + s.size - 6 && p.x + HALF > at && p.x - HALF < at + s.size) p.x += r.dir * Math.min(420 * dt, Math.max(0, (r.dir > 0 ? at + s.size + HALF - p.x : p.x - at + HALF))); }
      const E = this.rows[q.row].edges;
      // (whoever was outside its side stays outside: the engine stops him by his feet only, so he flew up through a thin ledge and through the stone on it; and hoisted on to a hole's edge
      //  he was put 4 px into the one that lies there, and walked on through it. Right under it he bumps his head)
      const mid = plat.x + s.size / 2, off = p.x - mid, room = s.size / 2 + HALF, foot = r.y + s.size, under = p.y > foot + 1;
      if (E && (r.phase === 'sleep' || r.phase === 'think' || r.phase === 'no') && !p.climbing && !p.hanging && Math.abs(off) < room - 3 && p.y > r.y + 8 && p.y - p.height + 12 < foot) {
        if (Math.abs(q.off) >= room - 3) { p.x = mid + Math.sign(q.off) * room; if (p.vx * q.off < 0) p.vx = 0; }
        // (he came down over its shoulder, his middle past its side: beside it, not in it)
        else if (Math.abs(off) > s.size / 2 - 6 && !under) { p.x += Math.sign(off) * Math.min(420 * dt, room - Math.abs(off)); if (p.vx * off < 0) p.vx = 0; }
        else if (under && !p.grounded) { p.y = foot + p.height - 12; p.vy = Math.max(p.vy, 0); }
      }
      q.off = p.x - mid;
      // (between it and the wall that still stands there is no room for him: he was put through the wall. It lifts him on to its back)
      const end = E && this.rows[q.row].gate && this.ways[q.row].k < 1 && !(E.arms && r.gone) ? E.bounds[1] - HALF : Infinity;
      if (E && end < Infinity && (r.phase === 'bed' || r.phase === 'sleep') && !p.climbing && r.x + s.size + HALF > end + 1 && p.x > r.x + s.size / 2 && p.x < r.x + s.size + HALF - 6 && p.y > r.y && p.y - p.height + 12 < foot) { p.x = Math.min(p.x, end); p.y = Math.max(r.y, p.y - 420 * dt); p.vy = 0; q.off = p.x - mid; }
      // (it settles toward him: it takes him along, he is never left inside it)
      else if (E && r.phase === 'bed' && p.y > r.y + 8 && p.y - p.height < r.y + s.size && p.x + HALF > r.x && p.x - HALF < r.x + s.size) p.x = p.x < r.x + s.size / 2 ? r.x - HALF : r.x + s.size + HALF;
      // (it lies somewhere else now, however it came to rest there: the room is judged once all lie still)
      if (E?.keeps && was !== 'sleep' && r.phase === 'sleep' && (Math.abs(r.x - r.last.x) > 2 || Math.abs(r.y + s.size - r.last.floor) > 2)) this.due[q.row] = q;
      if (E && ev === 'wake') r.short = this.laughed[q.row] > 0;
      if (E && ev === 'laugh') { this.stir[q.row].wrong++; if (r.short !== undefined) this.laughed[q.row] = (this.laughed[q.row] ?? 0) + 1; }
      if (E && ev === 'lean') for (const z of all) if (z !== q && z.r.lost > 0) z.r.lost = 0;
      // (for a line: he has come round to its other side; the whole laugh is over and it lies there again)
      if (E?.keeps && (ev === 'lean' || ev === 'no') && push) { if (q.leant === -push && this.told.round === undefined) this.told.round = Math.max(host.t, (this.told.laughed ?? -Infinity) + ASIDE); q.leant = push as 1 | -1; }
      if (E?.keeps && was === 'home' && r.phase === 'sleep' && r.short === false) { this.told.laughed ??= host.t; host.moment?.(STONE_MOMENTS.laughed); }
      if (!ev) continue;
      this.log.push({ t: host.t, id: s.id, what: ev, ...(ev === 'let' || ev === 'go' ? { s: ev === 'go' ? r.breath : t } : {}) });
      if (ev === 'lean') sound.playStoneHears();
      else if (ev === 'go' || ev === 'in' || ev === 'over') sound.playKnock();
      else if (ev === 'land') sound.playLand(0.5);
      else if (ev === 'caught' || ev === 'turn') sound.playLand(0.2);
      // (it will not go: a tiny grumble; it wakes, and goes home, glad of it)
      else if (ev === 'no') sound.stoneSays('no'); else if (ev === 'wake') sound.stoneSays('stirs'); else if (ev === 'home') sound.stoneSays('home');
    }
    // (the two come one after the other in the first room: the second in its turn, or nobody saw it)
    if (host.t >= (this.told.round ?? Infinity)) { this.told.round = Infinity; host.moment?.(STONE_MOMENTS.round); }
    // (can it be done from here? If not, that push is undone, one breath later. He leans on another one before that: now)
    this.due.forEach((q, i) => {
      if (!q) return;
      const all = this.stones.filter((z) => z.row === i), E = this.rows[i].edges!;
      if (!all.every((z) => z.r.phase === 'sleep')) return;
      this.due[i] = undefined;
      if (!E.keeps!.includes(lies(E, all))) { q.r.lost = breathNow(host.easy) * (this.laughed[i] > 0 ? SHORT.after : 1); q.r.hold = 0; }
    });
    // (nor through a wall that stands: over the hole at its foot the landing help set him 4 px into it, and he walked out of the room)
    for (const [i, l] of this.rows.entries()) if (l.edges && l.gate && this.ways[i].k < 1) { const end = l.gate.x - HALF; if (this.last <= end + 1 && p.x > end && p.x < end + 60 && p.y > l.gate.floor - l.gate.h) { p.x = end; p.vx = Math.min(p.vx, 0); } }
    this.last = p.x;
    this.stirs(dt, host);
    this.rows.forEach((l, i) => this.closes(l, i, dt, host));
    this.rows.forEach((l, i) => {
      if (!l.hollow && !l.catch) return; // (big ones only: nothing to bring home)
      const w = l.gate ?? l.catch?.gate, gate = w && host.platforms.find((p) => p.id === l.gateId), home = this.stones.find((q) => q.row === i && q.s.id === (l.catch ?? l.hollow)!.of)!, o = this.ways[i];
      // (a breath after the little one sleeps where it was wanted; once begun, it opens for good)
      const naps = !!l.edges && !l.edges.arms, there = l.catch ? home.r.phase === 'sleep' && inHollow(l, home.s, home.r) : home.r.phase === 'in';
      if (!o.k) o.t = there ? o.t + dt : 0;
      // (it is done: whatever else lies wherever it lies)
      if (there && l.edges) for (const q of this.stones) if (q.row === i) q.r.lost = NaN;
      if (!w || !gate || o.k >= 1 || !(o.k || (naps ? there && this.nap(home) >= NAP.turn + NAP.in : o.t >= (l.catch ? breathNow(host.easy) : LEAN.opens)))) return;
      if (!o.k) { sound.playStoneMoves(0.7); if (naps) sound.playStoneSighs(NAP.out); }
      // (on its breath out, no sooner and no later)
      o.k = naps ? (this.nap(home) >= NAP.turn + NAP.in + NAP.out ? 1 : Math.max(0.001, napNow(this.nap(home)).gone)) : Math.min(1, o.k + dt / CATCH.opens);
      gate.y = w.floor - w.h * (1 - o.k); gate.height = Math.max(1, w.floor - gate.y); gate.broken = o.k >= 1;
    });
    for (const h of this.hung) {
      const x = h.vine.x; let top = h.top, bottom = h.bottom;
      for (const { s, r, row } of this.stones) if (row === h.row && solidNow(r)) {
        if (x > r.x && x < r.x + s.size && r.y > h.top + 40 && r.y < bottom) bottom = r.y - 1;
        if (Math.abs(r.y + s.size - h.top) < 3 && Math.max(r.x - x, x - r.x - s.size) < CLOSE) top = r.y;
      }
      h.vine.topY = top; h.vine.bottomY = bottom;
    }
    // (out by the door he came in, all of the room off the screen, and he stays out for a breath: he asks for the room again. While he can still see any of it nothing moves: she came back, the big one was
    //  out of his hole again, and she thought she had remembered wrongly; READ-1. A thumb still down after a ledge carried him out, and all his work was gone)
    this.rows.forEach((l, i) => {
      this.outside[i] = l.edges && p.x < l.edges.bounds[0] - LEAVES && l.edges.bounds[0] > host.view.x + host.view.w ? (this.outside[i] ?? 0) + dt : 0;
      if (!l.edges || this.ways[i].t || this.ways[i].k || this.outside[i] < breathNow(host.easy)) return;
      this.laughed[i] = 0; // (in again, the room is new to him: the first laugh is whole)
      const all = this.stones.filter((q) => q.row === i);
      if (all.every((q) => q.r.phase === 'sleep') && all.some((q) => Math.abs(q.r.x - q.s.x) > 2 || Math.abs(q.r.y + q.s.size - q.s.floor) > 2)) this.again(all, host.t);
    });
    // (down a slope his feet stay on it: it falls away under a run faster than he falls in a frame, and he was in the air one frame in seven)
    for (const l of this.rows) for (const q of [l.edges?.slope, l.edges?.arms?.way]) {
      // (only at a run: pressed at a creep, the engine held him where he stood)
      if (q && !p.climbing && p.vx * (q.y1 - q.y0) > 0 && Math.abs(p.vx) > PRESS && p.vy >= 0 && p.vy < PRESS && p.x > q.x0 && p.x < q.x1 && Math.abs(p.y - slopeAt(q, p.x)) < 9) p.vy = PRESS;
    }
    // (down there: the hands, the bowed head over them, and him; it does not follow him about in it)
    const at = this.rows.findIndex((l, i) => { const a = l.edges?.arms; return a && p.x > a.x - (this.home(i) ? ARMS.near + 10 : 330) && p.x < a.gate.x + 60; });
    if (at >= 0) { const r = this.stones.find((q) => q.row === at && q.s.little)!.r; host.frame(armsView(this.rows[at].edges!.arms!, this.arms[at]!, p.x, r.gone && r.phase === 'in', host.view.w > host.view.h)); return; }
    // (on the walk to a room that asks for it: as high a picture as the room's, him in it and what lies ahead)
    const way = this.rows.find((l) => l.edges?.walk && p.x > l.edges.walk.from && p.x <= l.edges.bounds[0] - 90)?.edges;
    if (way) { host.frame({ x0: p.x - 190, x1: p.x + 330, y0: Math.min(p.y - 96, way.view[0] - way.walk!.over), y1: Math.max(p.y, way.view[1]) + 50 }); return; }
    // (the whole room in the picture, or as much of a long one as goes in, ahead of him)
    const row = this.rows.find((l) => { const b = (l.catch ?? l.edges)?.bounds; return b && p.x > b[0] - (l.edges ? 90 : 30) && p.x < b[1] + 10; }), room = row && (row.catch ?? row.edges);
    if (row && room) {
      const [a, z] = room.bounds, [top, foot] = row.edges?.view ?? [row.catch!.hollow.floor - 150, row.catch!.hollow.floor], x0 = z - a <= VIEW ? a : Math.max(a, Math.min(z - VIEW, p.x - 150)), run = row.edges?.runs && this.stones.find((q) => q.s.little && q.row === this.rows.indexOf(row));
      if (run) { host.frame(runView(run.r, run.s, p, x0, VIEW, [top, foot])); return; }
      // (down a slope, from the lean till it lies still again: the place he has to stand in is in the clear part of the screen, and so is the stone as it rolls by him)
      const slid = row.edges?.slope && !!row.hollow && this.stones.find((q) => q.s.little && q.row === this.rows.indexOf(row));
      if (slid && !slid.r.gone && slid.r.phase !== 'in' && (slid.r.phase !== 'sleep' || slid.r.lost >= 0)) { const wide = host.view.w > host.view.h, v = slideView(p.x, slid.r.x + slid.s.size, row.hollow!.x, wide ? host.view.w : 0); host.frame({ ...v, y0: Math.min(p.y - 96, top), y1: Math.max(p.y, foot) + 50, rate: 5, wide: SLIDE_VIEW.opens, ...(wide ? {} : { foot: SLIDE_VIEW.foot, still: true as const }) }); return; }
      host.frame({ x0: Math.min(x0, p.x - 24), x1: Math.max(Math.min(z, x0 + VIEW), p.x + 24), y0: Math.min(p.y - 96, top), y1: Math.max(p.y, foot) + 50 });
    }
  }

  /** he lies in his last hollow, between the hands */
  private home(row: number): boolean { const q = this.stones.find((z) => z.row === row && z.s.little); return !!q && q.r.gone && q.r.phase === 'in'; }
  /** LEFT BEHIND in the hollow under the slope (roller.ts SITS): he sits up and looks after Pokey, till he is leaned on */
  private sits(q: Live, dt: number, host: PieceHost) {
    const l = this.rows[q.row], { r, s } = q;
    if (!l.edges?.arms || !s.little || r.gone || r.phase !== 'in' || this.ways[q.row].k < 1) { q.up = q.upT = 0; return; }
    if (!q.up && host.player.x < r.x + s.size / 2 + SITS.past) return;
    if (!q.up) { this.log.push({ t: host.t, id: s.id, what: 'sits' }); sound.playStoneHears(); }
    q.up = Math.min(1, (q.up ?? 0) + dt / SITS.up); q.upT = (q.upT ?? 0) + dt;
  }
  /** IN ITS HOLLOW, and leaned on where it can't go: it says no (roller.ts WANTS). To a new shove; one who sits up, again and again */
  private wants(q: Live, dt: number, push: number, host: PieceHost) {
    const l = this.rows[q.row], { r, s } = q;
    if (r.phase !== 'in' || !s.little || !l.edges) { q.no = undefined; q.free = 0; return; }
    if (q.no !== undefined && (q.no += dt) >= WANTS.looks) q.no = undefined;
    const goes = push > 0 && !!l.edges.arms && !r.gone && this.ways[q.row].k >= 1;
    if (push && !goes && ((q.free ?? 0) > 0.1 || (q.up && (q.no ?? 9) >= WANTS.again))) { q.no = 0; this.log.push({ t: host.t, id: s.id, what: 'no' }); }
    q.free = push ? 0 : (q.free ?? 0) + dt;
  }
  /** where its eyes are: on him; its no said, past him to where it wants to be */
  seesOf(q: Live): { x: number; y: number } {
    const a = this.rows[q.row].edges?.arms;
    if (q.up && a && q.no !== undefined && q.no >= WANTS.shakes * 0.6) { this.at.x = a.x; this.at.y = a.floor - 40; } else { this.at.x = this.his.x; this.at.y = this.his.y; }
    return this.at;
  }
  /** its face now */
  lookOf(q: Live): RollerLook {
    const look = rollerLook(q.r);
    if (q.up) { look.near = look.far = q.up * (q.no === undefined && q.upT! % SITS.blink > SITS.blink - SITS.shut ? 0.05 : 1); look.at = 1; }
    if (q.no !== undefined) { look.rock = wantsRock(q.no, q.up ? 1 : 0); if (!q.up && q.no < WANTS.shakes) look.near = look.far = WANTS.half; }
    return look;
  }
  /** flat on his nose, and up again */
  drawHero(ctx: CanvasRenderingContext2D, host: PieceHost): boolean {
    const u = noseNow(this.nose.t), p = host.player; if (!(u > 0) || p.climbing || p.hanging) return false;
    ctx.save(); ctx.translate(p.x - this.nose.d * NOSE.back * u, p.y - NOSE.belly * u); ctx.rotate(this.nose.d * NOSE.tilt * u); ctx.translate(-p.x, -p.y);
    drawHeroSloth(ctx, { ...p, facing: this.nose.d as 1 | -1, vx: this.nose.d * 150, pushing: false, noShadow: true }, host.t); ctx.restore();
    return true;
  }
  /** the little one, home in a room with edges: it naps (roller.ts NAP) */
  private nap(q: Live, t = q.r.t): number { return napTime(t, !!this.rows[q.row].edges?.runs); }
  private naps(q: Live): boolean { const l = this.rows[q.row]; return !!l.edges && !l.edges.arms && q.r.phase === 'in' && q.s.id === l.hollow?.of; }
  /** THE ARMS (stoneArms.ts): the little one lies there, and he has come to see it */
  private closes(l: RollerLaid, i: number, dt: number, host: PieceHost) {
    const a = l.edges?.arms, ids = l.armIds;
    if (!a || !ids) return;
    const o = this.arms[i]!, p = host.player, q = this.stones.find((z) => z.row === i && z.s.id === l.hollow!.of)!, plat = (id: number) => host.platforms.find((z) => z.id === id);
    const home = q.r.gone && q.r.phase === 'in', near = nearOf(a, p.x), clear = clearOf(a, p.x, p.y, HALF), pointed = o.point > 0;
    const ev = stepArms(o, dt, home, near, clear);
    if (this.ways[i].k >= 1) stepVeil(o, dt, a, p.x);
    // (he stands on it, on the stone or in its way: it sets him down before it as it comes up)
    if (o.lift > 0 && o.lift < 1 && !clear) { if (ev === 'stirs') { p.vy = -ARMS.tips; p.grounded = false; } p.x -= ARMS.eases * dt; p.vx = 0; }
    // (he has come with nobody, and there is nobody on the way either)
    if (stepPoint(o, dt, this.ways[i].k >= 1 && o.veil <= 0 && near && !home && !(q.r.gone && q.r.phase !== 'sleep'))) sound.playKnock();
    // (it moves: no floor to walk on any more, and nobody walks in under it)
    const moves = o.lift > 0 || o.point > 0, fist = plat(ids.fist), gate = plat(ids.gate);
    for (const id of ids.palm) { const f = plat(id); if (f) f.broken = moves; }
    // (down again under his feet: he stands on it as before)
    if (pointed && !moves && p.y > a.floor - palmAt(p.x - a.x) && p.y < a.floor + 4) p.y = a.floor - palmAt(p.x - a.x);
    // (the stone under it is no floor of its own any more: he came down on it, 10 px inside the hand)
    if (fist) fist.broken = !(o.lift > 0 && (clear || !fist.broken));
    if (o.lift > 0 && q.plat) q.plat.broken = true;
    if (gate) { gate.y = a.gate.floor - a.gate.h * (1 - o.k); gate.height = Math.max(1, a.gate.floor - gate.y); gate.broken = o.k >= 1; }
    if (ev === 'word') { sound.playStoneWord(); host.moment?.(wordLit(a.word)); } else if (ev === 'wall') sound.playStoneMoves(1);
  }
  /** THE RIGHT ONE STIRS (roller.ts STIR): all lie still, and he has been wrong from here before. A push on anybody shuts the eye; a new arrangement starts the count again */
  private stirs(dt: number, host: PieceHost) {
    this.rows.forEach((l, i) => {
      const E = l.edges, o = this.stir[i];
      if (!E?.next) return;
      const all = this.stones.filter((q) => q.row === i), still = all.every((q) => q.r.phase === 'sleep' && !(q.r.lost >= 0)), at = still ? lies(E, all) : '';
      if (still && at !== o.at) { o.at = at; o.wrong = 0; }
      const next = still && o.wrong >= STIR.after[host.easy ? 'easy' : 'normal'] ? E.next[at] : undefined;
      if (!next) { o.who = undefined; o.t = 0; return; }
      o.who = all.find((q) => lies(E, [q]) === next[0]); o.to = next[1]; o.t += dt;
    });
  }
  /** these wake, laugh and go back to where they first lay */
  private again(all: readonly Live[], t: number) {
    for (const { s, r } of all) if (r.phase !== 'wake' && r.phase !== 'laugh' && r.phase !== 'home') { Object.assign(r, { last: { x: s.x, floor: s.floor }, phase: 'wake', short: undefined, t: 0, v: 0, vy: 0, lost: NaN, loose: false }); this.log.push({ t, id: s.id, what: 'wake' }); }
  }

  draw(ctx: CanvasRenderingContext2D, _layer: PieceLayer, host: PieceHost) {
    this.find(host);
    const p = host.player;
    this.his.x = p.x; this.his.y = p.y - 50;
    // (only what is in the picture: a whole level's stones and hollows made 20 clips a frame. 90 px of room: a sigh, a rock, a curtain's strand)
    this.holes ??= this.rows.flatMap((l) => { const E = l.edges, F = host.platforms.filter((q) => q.type === 'solid' && q.height > 200); return E ? F.filter((q) => q.x >= E.bounds[0] && q.x + q.width <= E.bounds[1] && q.width === E.cell && q.y === E.base + E.cell && F.some((z) => Math.abs(z.x + z.width - q.x) < 1 && z.y === E.base) && F.some((z) => Math.abs(z.x - q.x - q.width) < 1 && z.y === E.base)).map((q) => [q.x, E.base, E.cell] as const) : []; });
    const bare = this.gray || !slopesPainted();
    const v0 = host.view.x - 90, v1 = host.view.x + host.view.w + 90, on = (x0: number, x1 = x0) => x1 > v0 && x0 < v1;
    this.rows.forEach((l, i) => { const a = l.edges?.arms; if (a && on(a.way.x0, a.gate.x + a.gate.w)) { if (bare) drawSlope(ctx, a.way); if (this.arms[i]!.veil < 1) { const was = ctx.globalAlpha; ctx.globalAlpha = was * (1 - this.arms[i]!.veil); stoneStele(ctx, a.x, a.floor); ctx.globalAlpha = was; } drawLitWord(ctx, a.word, a.x + ARMS.slab.x, a.floor - ARMS.slab.up, Math.max(0, Math.min(1, (this.arms[i]!.shut - ARMS.word) / LIT.rise))); drawArmsBody(ctx, a, host.t, this.arms[i]!, this.his); drawGate(ctx, a.gate.x, a.gate.floor - a.gate.h * (1 - this.arms[i]!.k), a.gate.w, a.gate.floor); drawCurtain(ctx, a, this.arms[i]!.veil, { x0: v0, x1: v1, y0: host.view.y - 20, y1: host.view.y + host.view.h + 20 }); if (this.arms[i]!.point) drawPointing(ctx, a, this.arms[i]!); else if (!this.arms[i]!.lift) drawLeftHand(ctx, a, 0); } });
    for (const h of this.holes) if (on(h[0], h[0] + h[2])) stoneSocket(ctx, h[0], h[1], h[2]);
    for (const l of this.rows) {
      const hand = l.edges?.hand; if (hand && on(hand.x, hand.x + 400)) stoneHand(ctx, hand.x, hand.y);
      if (l.hollow && on(l.hollow.x)) { const of = l.stones.find((s) => s.id === l.hollow!.of)!; drawHollow(ctx, l.hollow.x, l.hollow.floor ?? (of.bed ?? of).floor, of.size / 2); }
      if (bare && l.edges?.slope && on(l.edges.slope.x0, l.edges.slope.x1)) drawSlope(ctx, l.edges.slope);
      if (bare) for (const v of l.edges?.vines ?? []) if (on(v.x)) drawVine(ctx, v.x, v.top, v.bottom);
      if (l.catch && on(l.catch.hollow.x)) drawWorn(ctx, l.catch.hollow.x, l.catch.hollow.floor, CATCH.worn);
    }
    this.rows.forEach((l, i) => { const w = l.gate ?? l.catch?.gate; if (w && on(w.x, w.x + w.w)) drawGate(ctx, w.x, w.floor - w.h * (1 - this.ways[i].k), w.w, w.floor); });
    for (const q of this.stones) {
      if (!on(q.r.x, q.r.x + q.s.size)) continue;
      const { s, r } = q, look = this.lookOf(q), turn = r.rolled / (s.little ? s.size / 2 : (s.size * 2) / Math.PI);
      const still = r.phase !== 'roll' && r.phase !== 'home' && r.phase !== 'fall' && r.phase !== 'tip' && r.phase !== 'bed';
      // (lying still, the square ones lie flat: their body looks the same at any quarter, so it eases to the nearest)
      const flat = still && !s.little ? 0 : turn, nap = this.naps(q) ? napNow(this.nap(q)) : undefined, sunk = nap ? nap.sunk : r.phase === 'in' && s.id === this.rows[q.row].hollow?.of ? LEAN.hollow * Math.min(1, r.t / 0.18) * (1 - (q.up ?? 0)) - (q.up && Math.abs(p.x - r.x - s.size / 2) > SITS.past ? sitHop(q.upT!) : 0) : onMoss(this.rows[q.row], s, r) && r.phase !== 'home' && r.phase !== 'fall' ? CATCH.sinks : 0;
      if (r.phase === 'think' && r.slack === 0) {
        const n = Math.max(1, Math.round(r.breath / 0.55)), k = (r.t / r.breath) * n;
        drawSlip(ctx, p.x - r.dir * 22, r.y + s.size, -r.dir as 1 | -1, k % 1);
      }
      // (it is next: one eye, the one on that side, toward its edge)
      const stir = this.stir[q.row], next = stir.who === q && r.phase === 'sleep';
      if (next) { look.near = Math.min(1, stir.t / STIR.opens); look.at = 1; }
      // (it has run all the way by itself: both eyes open, up at him)
      if (nap && this.rows[q.row].edges!.runs) { look.near = Math.max(look.near, lookNow(r.t)); look.far = look.near; look.at = 1; }
      const beside = look.other ? this.stones.find((z) => z !== q && z.row === q.row) : undefined;
      if (beside) { this.at.x = beside.r.x + beside.s.size / 2; this.at.y = beside.r.y + beside.s.size / 2; } else this.seesOf(q);
      if (next) { this.at.x = r.x + s.size / 2 + stir.to * 300; this.at.y = r.y + s.size / 2 + 60; }
      const go = q.up && q.no !== undefined ? wantsHop(q.no) : 0;
      drawRoller(ctx, r.x + q.gives + go * WANTS.over, r.y + sunk - go * WANTS.high, s.size, !!s.little, look, flat + (nap ? nap.turn * r.dir : 0), q.face + (nap ? nap.turn * r.dir : 0), next ? stir.to : -r.dir as 1 | -1, this.at, nap);
      if (nap) { drawRim(ctx, r.x + s.size / 2, r.y + s.size, s.size / 2); drawSigh(ctx, r.x + s.size / 2 + r.dir * 4, r.y + sunk + s.size * 0.62, r.dir, (this.nap(q) - NAP.turn - NAP.in) / NAP.out, nap.bubble); }
    }
    this.rows.forEach((l, i) => { const a = l.edges?.arms, o = this.arms[i]; if (a && o && on(a.x)) { drawRightHand(ctx, a); if (o.lift) drawLeftHand(ctx, a, o.lift); } });
    // (the tufts stand in front of a stone's foot: it lies in them)
    for (const l of this.rows) for (const m of l.catch?.moss ?? []) if (on(m[0], m[1])) drawMoss(ctx, m[0], m[1], l.catch!.hollow.floor);
  }
}

export const ROLLER_PIECE: PieceKind = { id: 'roller', start: (stage) => (stage.rollers?.length ? new RollerPiece(stage.rollers, stage.vines, !!stage.gray, stage.collectibles.filter((c) => c.plain)) : null) };
