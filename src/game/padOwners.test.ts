/**
 * WHOEVER TAKES THE THUMBS IS PLAYED WITH THE DRAWN PAD AND WITH THE KEYS TOO (ENG-W6MUD, 1-1). With the pad chosen in Settings nothing a player did reached the steps of 9-5 or the bent trees of 9-7, from their first day
 * (0.10.31), and no key did either: each was proved with fingers on the Screen style alone. So: every level of the game, every wall, tree, crown and carving in it that takes the thumbs (thumbs.ts), and at each of them one
 * finger on the pad's glass moves him, and so do the keys. A new kind of owner fails here until it says below how he comes to it and how he moves.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { TouchRig, stroke } from './touchRig.ts';
import { RealPlay, DT } from './realPlay.ts';
import { everyLevel } from './everyLevel.ts';
import { PadGlass } from './padGlass.ts';
import { PadFingers, PadInput } from './padControl.ts';
import { FlickThumb, flipNext, FOOT } from './flipStep.ts';
import { KEYS, pullOf, PullThumb, SOFT } from './bentTree.ts';
import type { ThumbReader } from './thumbs.ts';
import type { FlipPiece } from './pieces/flipPiece.ts';
import type { BentTreePiece } from './pieces/bentTreePiece.ts';
import type { SwoopPiece } from './pieces/swoopPiece.ts';
import type { PicturePiece } from './pieces/picturePiece.ts';

type Style = 'pad' | 'keys';
const W = 844, H = 390;
/** the pad's glass as PadController.tsx lays it: whoever owns the thumbs first (padGlass.ts), then the pad on the left half and Jump on the right */
class PadRig extends TouchRig {
  readonly owner = new PadGlass(() => this.input.thumbs);
  readonly drive: PadInput;
  readonly fingers: PadFingers<'jump'>;
  constructor(id: string) {
    super(id, 1, W);
    this.drive = new PadInput(this.input);
    this.fingers = new PadFingers<'jump'>(this.drive, { shown: () => {}, place: () => {}, press: () => this.drive.jumpButton(true), letGo: () => this.drive.jumpButton(false) });
    const F = this.fingers, O = this.owner, t = () => this.now, off = (id: number, at: number) => { if (!O.hear('up', id, 0, 0, at)) F.up(id); };
    (this as { g: unknown }).g = {
      active: false, tick() {}, allUp: () => {}, cancelAll: () => { O.clear(t()); F.clear(); },
      down: (id: number, x: number, y: number, at: number) => { this.input.source = 'pad'; if (O.hear('down', id, x, y, at)) return; if (x < W / 2) F.padDown(id, x, y); else F.btnDown(id, 'jump', at); },
      move: (id: number, x: number, y: number, at: number) => { if (!O.hear('move', id, x, y, at)) F.padMove(id, x, y); },
      up: (id: number, _x: number, _y: number, at: number) => off(id, at), cancelFinger: off,
    };
    this.input.onFocusLost = () => { O.clear(t()); F.clear(); };
    this.input.onCleared = () => this.drive.restate();
    this.input.onBareTop = (b) => this.drive.bareTop(b);
    this.input.onThumbs = () => { if (O.changed(t())) F.clear(); };
    this.input.pressing = this.input.pullHeld = this.input.pullBegins = null;
    this.input.source = 'pad';
  }
  key(code: string, on: boolean) { (this.input as unknown as Record<string, (e: unknown) => void>)[on ? 'handleKeyDown' : 'handleKeyUp']({ code, target: null, repeat: false, preventDefault() {} }); }
  piece<T>(kind: string): T { return (this.r.e as unknown as { pieces: Array<{ kind: string }> }).pieces.find((q) => q.kind === kind) as unknown as T; }
  get host(): never { return (this.r.e as unknown as { pieceHost: never }).pieceHost; }
  until(f: () => boolean, s: number) { for (let t = 0; t < s && !f(); t += DT) this.runFrames(1); return f(); }
  /** set down here, standing */
  put(x: number, y: number) { Object.assign(this.p, { x, y, vx: 0, vy: 0, grounded: true, climbing: false, hanging: false }); }
}
/** one place in one level where the thumbs are somebody's: `comes` brings him there (false: it could not), `moves` plays it so, and says whether he moved */
interface Moment { name: string; comes(r: PadRig): boolean; moves(r: PadRig, by: Style): boolean }

/** hop to the step `to` of the wall he is at */
const hopTo = (r: PadRig, f: FlipPiece, to: number, by: Style): boolean => {
  const w = f.wall, a = w.place(w.at), b = w.place(to), dx = Math.sign(b.x - a.x), dy = Math.sign(b.y - a.y), n = f.log.length, keys = [dx < 0 ? 'ArrowLeft' : 'ArrowRight', dy < 0 ? 'ArrowUp' : 'ArrowDown'];
  if (by === 'pad') { r.push(stroke(1, [[0, 300, 200], [90, 300 + 45 * dx, 200 + 45 * dy]])); r.run(120); } else { for (const k of keys) r.key(k, true); r.run(120); for (const k of keys) r.key(k, false); }
  return r.until(() => w.at === to, 0.6) && f.log.length >= n;
};
const KINDS: Record<string, (p: RealPlay) => Moment[]> = {
  // 9-5: every wall. At its foot he walks up; to one over a road he stands on the road's black step; any other comes up round him as he has done the last
  flip: (p) => (p.e as unknown as { pieces: FlipPiece[] }).pieces.find((q) => q.kind === 'flip')!.rows.map((row, k) => ({
    name: `wall ${k + 1}`,
    comes: (r) => {
      const f = r.piece<FlipPiece>('flip'), set = () => r.until(() => f.on && f.k === k && f.wall.still && r.input.thumbs === (f.thumb as unknown as ThumbReader), 6);
      if (!k) { const q = f.wall.place(f.wall.row.start ?? FOOT); r.put(q.x, q.y); return set(); }
      let j = k; while (!f.rows[j].road?.from && j > 0) j--;
      if (j) { f.restored(r.host, [j]); const l = f.roads[j]!.row.lift!; r.put(l.x, l.floor); } else { const q = f.wall.place(f.wall.row.start ?? FOOT); r.put(q.x, q.y); }
      if (!r.until(() => f.on && f.k === j && f.wall.still, 6)) return false;
      for (; j < k; j++) { const w = f.wall; w.at = w.row.start ?? 0; Object.assign(w, w.place(w.at)); for (const s of w.steps) s.red = false; w.whole = true; if (!r.until(() => f.k === j + 1 && f.wall.still, 6)) return false; }
      return set();
    },
    moves: (r, by) => { const f = r.piece<FlipPiece>('flip'), w = f.wall, to = flipNext(w.row, w.at).filter((i) => i >= 0); return to.some((i) => hopTo(r, f, i, by)); },
  })),
  // 9-7: every tree: pulled back and let go he is thrown
  bentTree: (p) => (p.e as unknown as { pieces: BentTreePiece[] }).pieces.find((q) => q.kind === 'bentTree')!.rows.map((row, i) => ({
    name: `tree ${i + 1}`,
    comes: (r) => { 
      const P = r.piece<BentTreePiece>('bentTree'), on = () => { r.put(row.x, row.floor); return r.until(() => P.state === 'on' && P.at === P.rows[i], 6); };
      // (the one a sleeper holds down lets go by itself, the first time: it is his thumb's when he comes to it again)
      if (row.pinned) { r.put(row.x, row.floor); if (!r.until(() => P.state === 'on', 8)) return false; P.respawn(r.host); }
      return on();
    },
    moves: (r, by) => {
      const P = r.piece<BentTreePiece>('bentTree'), n = P.shots.length, dx = -Math.sign(P.rows[i + 1] ? P.rows[i + 1].x - row.x : 1);
      if (by === 'pad') { r.push(stroke(1, [[0, 422, 150], [500, 422 + 60 * dx, 195], [700, 422 + 60 * dx, 195]])); r.run(750); }
      else { const k = dx < 0 ? 'ArrowLeft' : 'ArrowRight'; r.key(k, true); r.run(1000); r.key(k, false); r.run(100); r.key('Space', true); r.run(80); r.key('Space', false); }
      return r.until(() => P.shots.length > n || P.state === 'flies', 4);
    },
  })),
  // 8-6: every crown he sits on: he lets go of it, or holds: it is his thumb that says so
  swoop: (p) => (p.e as unknown as { pieces: SwoopPiece[] }).pieces.find((q) => q.kind === 'swoop')!.crests.slice(0, -1).map((c, i) => ({
    name: `crown ${i + 1}`,
    comes: (r) => { const q = r.piece<SwoopPiece>('swoop'); r.put(c.x, c.y); q.part = 'flies'; q.crest = i; (r.host as { thumbs(t: unknown): void }).thumbs(q.thumb); Object.assign(q.f, { mode: 'perch', x: c.x, y: c.y, vx: 0, vy: 0, stale: false, rested: true }); r.runFrames(2); return q.f.mode === 'perch' && r.input.thumbs === q.thumb; },
    moves: (r, by) => {
      const q = r.piece<SwoopPiece>('swoop');
      if (by === 'pad') r.push([{ t: 0, k: 'd', id: 1, x: 600, y: 200 }]); else r.key('Space', true);
      const held = r.until(() => q.thumb.held, 0.3), off = r.until(() => q.f.mode !== 'perch', 1.5);
      if (by === 'pad') r.push([{ t: 0, k: 'u', id: 1, x: 600, y: 200 }]); else r.key('Space', false);
      return held && off && r.until(() => !q.thumb.held, 0.3);
    },
  })),
  // 7-3, 7-6: every carved picture: one of the four ways moves him in it
  picture: (p) => (p.e as unknown as { pieces: PicturePiece[] }).pieces.find((q) => q.kind === 'picture')!.walls.map((w, i) => ({
    name: `picture ${i + 1}`,
    comes: (r) => { const q = r.piece<PicturePiece>('picture'), row = q.walls[i].row; r.put(row.x, row.floor); return r.until(() => q.run?.phase === 'play' && q.runs.at(-1)?.wall === i, 12); },
    moves: (r, by) => {
      const g = r.piece<PicturePiece>('picture').walls[i].game, at = () => { const q = g.place?.() ?? (g as unknown as { game: { him: { x: number; y: number } } }).game.him; return `${q.x},${q.y}`; }, was = at();
      for (const [x, y, k] of [[1, 0, 'ArrowRight'], [0, 1, 'ArrowDown'], [-1, 0, 'ArrowLeft'], [0, -1, 'ArrowUp']] as const) {
        if (by === 'pad') { r.push(stroke(1, [[0, 200, 200], [80, 200 + 50 * x, 200 + 50 * y], [500, 200 + 50 * x, 200 + 50 * y]])); r.run(550); } else { r.key(k, true); r.run(500); r.key(k, false); r.run(50); }
        if (at() !== was) return true;
      }
      return false;
    },
  })),
};
/** it stands in no level; the day one has it, it says here how it is played */
const NOWHERE = ['hands'];

test('every piece that can take the thumbs says here how he comes to it and how he moves', () => {
  const dir = new URL('./pieces/', import.meta.url), takes: string[] = [];
  for (const f of fs.readdirSync(dir).filter((q) => q.endsWith('.ts') && !q.endsWith('.test.ts'))) { const s = fs.readFileSync(new URL(f, dir), 'utf8'); if (/host\.thumbs\b|takeThumbs\(|openPicture\?*\.*\(/.test(s) && /readonly kind = '/.test(s)) takes.push(/readonly kind = '(\w+)'/.exec(s)![1]); }
  assert.deepEqual(takes.sort(), [...Object.keys(KINDS), ...NOWHERE].sort());
});

const all = everyLevel().map((l) => { const p = new RealPlay(l.id, 1, l), kinds = (p.e as unknown as { pieces?: Array<{ kind: string }> }).pieces?.map((q) => q.kind) ?? []; return { id: l.id, kinds, moments: kinds.filter((k) => KINDS[k]).flatMap((k) => KINDS[k](p)) }; });
test('the owners stand where they are known to', () => {
  assert.ok(all.length >= 101);
  for (const l of all) for (const k of NOWHERE) assert.ok(!l.kinds.includes(k), `${l.id} has ${k}: say above how it is played`);
  assert.ok(['7-3', '7-6', '8-6', '9-5', '9-7'].every((id) => all.some((l) => l.id === id && l.moments.length)));
});
for (const l of all.filter((q) => q.moments.length)) for (const by of ['pad', 'keys'] as const) test(`${l.id}: everywhere his thumbs are taken, ${by === 'pad' ? 'a finger with the pad chosen moves' : 'the keys move'} him`, () => {
  const bad: string[] = [];
  for (const m of l.moments) { const r = new PadRig(l.id); if (!m.comes(r)) bad.push(`${m.name}: he did not come to it`); else if (!m.moves(r, by)) bad.push(`${m.name}: nothing moved him`); }
  assert.deepEqual(bad, []);
});

/** on the first tree of 9-7, pulled the wrong way and let go by finger 1: he is thrown back over his own ground */
const thrown = () => { const r = new PadRig('9-7'), P = r.piece<BentTreePiece>('bentTree'), q = P.rows[0]; r.put(q.x, q.floor); assert.ok(r.until(() => P.state === 'on', 6)); r.push(stroke(1, [[0, 422, 150], [400, 480, 195], [600, 480, 195]])); r.run(650); assert.ok(r.until(() => P.state === 'flies', 2)); return { r, P }; };
test('when the owner lets go the pad is back at once, and the finger that lay there then does nothing till it lifts', () => {
  const { r } = thrown();
  r.push(stroke(2, [[0, 300, 200], [60, 300, 210]], false));
  assert.ok(r.until(() => !r.input.thumbs, 6), 'he is down, and has his thumbs again');
  r.push([{ t: 0, k: 'm', id: 2, x: 360, y: 210 }]); r.run(300);
  const s = r.input.state; assert.ok(!s.left && !s.right && !s.up && !s.down && !s.jumpHeld, 'the finger of before');
  r.push([{ t: 0, k: 'u', id: 2, x: 360, y: 210 }]); r.run(50);
  const x = r.p.x; r.push(stroke(3, [[0, 200, 250], [60, 150, 250]], false)); r.run(250);
  assert.ok(s.left && r.p.x < x - 5, `a new one walks him: ${(r.p.x - x).toFixed(0)} px`);
  r.push([{ t: 0, k: 'u', id: 3, x: 150, y: 250 }]); r.run(100); assert.ok(!s.left);
});
test('a finger that came down as he took the thumbs is his with its next move; one whose lift was lost, and the pad put away, hold nothing', () => {
  const r = new PadRig('9-7'), P = r.piece<BentTreePiece>('bentTree'), q = P.rows[0], T = P.thumb; r.runFrames(2);
  r.push(stroke(1, [[0, 200, 250], [60, 260, 250]], false)); r.run(100); assert.ok(r.input.state.right, 'he runs');
  r.put(q.x, q.floor); assert.ok(r.until(() => P.state === 'on', 6) && !r.input.state.right, 'the run is over');
  assert.ok(!T.on); r.push([{ t: 0, k: 'm', id: 1, x: 262, y: 250 }, { t: 30, k: 'm', id: 1, x: 220, y: 270 }]); r.run(50); assert.ok(T.on && T.dx === -42, `${T.dx}`);
  r.owner.keepOnly([], r.now); assert.ok(!T.on, 'its lift was lost'); r.run(4000);
  r.put(q.x, q.floor); assert.ok(r.until(() => P.state === 'on', 6));
  r.push([{ t: 0, k: 'd', id: 5, x: 300, y: 200 }]); r.run(40); assert.ok(T.on); r.owner.clear(r.now); assert.ok(!T.on, 'the pad was put away');
  r.owner.hear('move', 5, 310, 200, r.now); assert.ok(T.on, 'and comes again only by moving');
});
test('the keys on a wall: no press is too short, and one arrow held with the other pressed goes on that way', () => {
  const said: string[] = [], T = new FlickThumb((x, y) => said.push(`${Math.sign(x)},${Math.sign(y)}`)), none = { left: false, right: false, up: false, down: false, jump: false };
  T.keys({ ...none, left: true }, 0); T.keys(none, 0); T.keys(none, DT); assert.deepEqual(said.splice(0), ['-1,0'], 'down and up between two steps');
  T.keys({ ...none, left: true }, 0); for (let i = 0; i < 2; i++) { T.keys({ ...none, left: true, up: true, jump: true }, 0); T.keys({ ...none, left: true }, 0); } assert.deepEqual(said.splice(0), ['-1,0', '-1,-1', '-1,-1']);
  T.reset(); T.keys({ ...none, right: true }, DT); T.keys({ ...none, right: true }, DT); assert.deepEqual(said, [], 'what a gamepad still holds from before is no press');
});
test('the keys on a tree: an arrow bends it slower than wakes anybody, it stays so, the other brings it back, Jump lets go; a finger takes it over', () => {
  const T = new PullThumb(), none = { left: false, right: false, up: false, down: false, jump: false }, bend = () => pullOf(T.dx, T.dy, 1, T.full(T.dx, T.dy))?.k ?? 0;
  assert.ok(KEYS.rate < SOFT.rate); T.glass = { w: 360, h: 640 };
  T.keys({ ...none, left: true }, 0); for (let i = 0; i < 15; i++) T.keys({ ...none, left: true }, DT); const half = bend(); assert.ok(half > 0.3 && half < 0.6 && T.dx < 0, `${half}`);
  for (let i = 0; i < 30; i++) T.keys(none, DT); assert.equal(bend(), half);
  T.keys({ ...none, right: true }, 0); for (let i = 0; i < 5; i++) T.keys({ ...none, right: true }, DT); assert.ok(bend() < half && T.dx < 0);
  T.keys({ ...none, right: true, jump: true }, 0); assert.ok(T.let && T.let.dx < 0 && !T.on);
  T.let = null; T.keys(none, DT); T.keys({ ...none, jump: true }, 0); assert.ok(T.tapped && !T.let, 'a straight tree only shivers');
  T.keys(none, DT); T.keys({ ...none, left: true }, 0); T.down(7, 200, 300, 0); T.move(7, 230, 300); T.keys({ ...none, left: true }, DT); assert.equal(T.dx, 30);
});
test('the drawn pad sorts its fingers with padGlass.ts, and its two halves are the whole glass for an owner', () => {
  const s = fs.readFileSync(new URL('../components/PadController.tsx', import.meta.url), 'utf8');
  for (const w of ["first('down')(e)", "onTouchMoveCapture={first('move')}", "onTouchEndCapture={first('up')}", "onTouchCancelCapture={first('up')}", 'GL.changed(', "whole ? 'top-0'"]) assert.ok(s.includes(w), w);
  assert.equal(s.split('absolute ${top} bottom-0 w-1/2').length, 3);
});
