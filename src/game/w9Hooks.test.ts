/**
 * WORLD 9'S HOOKS IN WHAT ALL LEVELS SHARE (REL-52, 12-28; the lead: "for each hook one test that is red when its line is dead"). A level's own piece is tested by its own files; here is what hangs into
 * engine.ts, asked of the REAL engine, one test a line that no other test missed when it was switched off (99 were, one by one; reference/qa-reports/REL-52/w9base/hooks/). A join once put one of them
 * behind a comment, and types and 186 test files were green.
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { transformSync } from 'esbuild';
import { isBarren } from './groundPaint.ts';
import { openRock } from './openRock.ts';
import { RealPlay } from './realPlay.ts';
import type { PieceHost, StagePiece } from './stagePiece.types.ts';
import { TouchGestures } from './touchGestures.ts';

interface Inside { pieceHost: PieceHost & { oldPush(): boolean; hands(mine: boolean): { pull: boolean; slow?: boolean } }; pieces: Array<StagePiece & { run?: { has: boolean } }>; atk: { want: string } | null; input: { state: Record<string, unknown> }; checkpoint: { x: number; y: number };
  respawnAtCheckpoint(why: string, take: boolean, note: boolean, as: 'loss' | 'way'): void; reachExit(door: boolean): void; floatingTexts: Array<{ off?: { x0: number; x1: number } }>; claw: { mode: string; bump?: number; root: number } | null; clawRoots: Array<{ id: number; x0: number; x1: number; y: number; tap?: unknown; alive?: boolean; off?: boolean }>;
  updateCamera?: unknown; addFloatingText?: unknown; viewCssW: number; viewCssH: number; applyZoom(): void; camera: { x: number; y: number; viewportWidth: number; viewportHeight: number }; currentStage: { exitTotemX: number; exitTotemY: number; uprightFeet?: number; landUp?: ReadonlyArray<{ x0: number; x1: number; up: number }>; hotGround?: Array<{ x0: number; x1: number; y: number }>; stick?: { basin?: { x: number; y: number } } } }
const inside = (r: RealPlay) => r.e as unknown as Inside;

test('9-1: nothing grows on hot ground or in the basin; on the next level everything grows again', () => {
  const e = inside(new RealPlay('9-1', 1)), hot = e.currentStage.hotGround!; assert.ok(hot.length > 3);
  for (const q of hot) assert.ok(isBarren((q.x0 + q.x1) / 2, q.y), `hot at ${q.x0}`);
  const b = e.currentStage.stick!.basin!; assert.ok(isBarren(b.x, b.y), 'the basin');
  new RealPlay('1-1', 1); assert.ok(!isBarren((hot[0].x0 + hot[0].x1) / 2, hot[0].y));
});
test('World 9\'s hand-made rock is open rock, from the first bake on; the next world is not (every level of it is laid by hand now)', () => {
  for (const id of ['9-1', '9-3', '9-4', '9-6', '9-9']) { new RealPlay(id, 1); assert.equal(openRock(), true, id); }
  new RealPlay('9-1', 1); new RealPlay('10-1', 1); assert.equal(openRock(), false, '10-1');
});

/** 9-1 at its first flag, and its stick */
function pepper() { const r = new RealPlay('9-1', 1), e = inside(r), c = r.stage.checkpoints![0]; r.stand(c.x, c.y); r.frame({}); r.frame({}); return { r, e, c, stick: e.pieces.find((q) => q.kind === 'stick')! }; }
test('9-1: set back with his thumb still down, the stick is told that push is an old one, till it lifts', () => {
  const { r, e, c } = pepper(); for (let i = 0; i < 20; i++) r.frame({ right: true });
  e.checkpoint = { x: c.x, y: c.y }; e.respawnAtCheckpoint('pit', true, true, 'loss'); for (let i = 0; i < 5; i++) r.frame({ right: true }); assert.equal(e.pieceHost.oldPush(), true); r.frame({}); r.frame({ right: true }); assert.equal(e.pieceHost.oldPush(), false);
});
test('9-1: a thumb that pulls down on the glass is one pull for the stick, slow or quick, and once; a Down that is held is one, not one a step', () => {
  for (const [ms, slow] of [[80, false], [700, true]] as const) { const { r, e } = pepper(), inp = r.useRealInput(); r.frame({}); inp.glass.down(1, 200, 600, 0); for (let i = 1; i <= 8; i++) inp.glass.move(1, 200, 600 + 5 * i, (ms * i) / 8); const q = e.pieceHost.hands(false); assert.deepEqual([q.pull, !!q.slow, e.pieceHost.hands(false).pull], [true, slow, false], `${ms} ms`); }
  const { r, e } = pepper(); e.input.state.down = true; assert.equal(e.pieceHost.hands(false).pull, true); e.input.state.down = true; assert.equal(e.pieceHost.hands(false).pull, false, 'the same one'); e.input.state.down = false; e.pieceHost.hands(false); e.input.state.down = true; assert.equal(e.pieceHost.hands(false).pull, true, 'a new one'); r.frame({});
});
test('9-1: with a stick in his hands the great punch does not come; without one it does', () => {
  for (const has of [true, false]) { const { r, e, stick } = pepper(), inp = r.useRealInput(); stick.run!.has = has; r.frame({}); inp.triggerTouchMega(); let mega = false; for (let i = 0; i < 12; i++) { stick.run!.has = has; r.frame({}); mega ||= e.atk?.want === 'mega'; } assert.equal(mega, !has, has ? 'a stick' : 'none'); }
});
test('9-1: upright his feet stand 0.7 down the view, less ground and more sky; sideways the view stands higher before a wall. Both are the level\'s own say: without it the picture is another', () => {
  const feet = (w: number, h: number, at: (e: Inside) => number, say: boolean) => { const r = new RealPlay('9-1', 1), e = inside(r); delete e.updateCamera; e.viewCssW = w; e.viewCssH = h; e.applyZoom(); const x = at(e), f = r.platforms.filter((q) => q.type === 'solid' && q.x < x - 20 && q.x + q.width > x + 20).sort((a, b) => a.y - b.y)[0]; if (!say) { delete e.currentStage.uprightFeet; delete e.currentStage.landUp; } r.stand(x, f.y); for (let i = 0; i < 150; i++) r.frame({}); return (r.p.y - e.camera.y) / e.camera.viewportHeight; };
  const flag = () => new RealPlay('9-1', 1).stage.checkpoints![0].x, wall = (e: Inside) => { const q = e.currentStage.landUp![1]; return (q.x0 + q.x1) / 2; };
  const up = feet(390, 844, flag, true), side = feet(844, 390, wall, true); assert.ok(Math.abs(up - 0.7) < 0.005, `upright ${up}`); assert.ok(feet(390, 844, flag, false) < 0.692); assert.ok(side > feet(844, 390, wall, false) + 0.2, `sideways ${side}`);
});
test('9-1: behind the open rock the hills come down as far as it needs (engine.ts render, read and not played: headless there is no painted hill)', () => {
  const code = transformSync(readFileSync(new URL('./engine.ts', import.meta.url), 'utf8'), { loader: 'ts', target: 'esnext' }).code.replace(/\s+/g, ' ');
  assert.match(code, /const hills = openRock\(\) \? stripsInkFoot\(/); assert.match(code, /if \(this\.heroCarried \|\| down > 0\) letBackdropDown\(/);
});
/** 9-3, him on top of its first branch a tap turns him on, nothing burning */
function branch() { const r = new RealPlay('9-3', 1), e = inside(r), root = e.clawRoots.find((q) => q.tap && !q.off)!; r.stand((root.x0 + root.x1) / 2, root.y); for (let i = 0; i < 6; i++) r.frame({}); return { r, e, root, P: e.pieces.find((q) => q.kind === 'emberBranch')! as unknown as { keepsHim(host: PieceHost, way: -1 | 1): boolean; clear?(): void } }; }
test('9-3: a jab the glass takes back (it was a flick) turns him nowhere; one that stands does', () => {
  for (const back of [true, false]) { const { r, e } = branch(), inp = r.useRealInput(); r.frame({}); inp.triggerTouchPunch(200); r.frame({}); if (back) inp.triggerTouchPunchCancel(); let under = false; for (let i = 0; i < 30; i++) { r.frame({}); under ||= e.claw?.mode === 'under'; } assert.equal(under, !back, back ? 'taken back' : 'it stands'); }
});
test('9-3: hanging under it, asked up while an ember is over him, he stays and knocks: he is never silent; and goes when it is by', () => {
  const { r, e, P } = branch(), top = () => !e.claw && r.p.grounded; P.keepsHim = () => false; r.frame({ punch: true }); for (let i = 0; i < 30 && e.claw?.mode !== 'under'; i++) r.frame({}); assert.equal(e.claw?.mode, 'under'); for (let i = 0; i < 6; i++) r.frame({});
  P.keepsHim = (_h, way) => way > 0; r.frame({ punch: true }); let knocks = false; for (let i = 0; i < 12; i++) { r.frame({}); knocks ||= e.claw?.bump !== undefined; assert.equal(e.claw?.mode, 'under'); } assert.ok(knocks);
  P.keepsHim = () => false; for (let i = 0; i < 40 && !top(); i++) r.frame({}); assert.ok(top(), 'and up he goes, unasked again');
});
test('9-3: his last words at the door stand clear of who lies before it', () => {
  const r = new RealPlay('9-3', 1), e = inside(r); delete e.addFloatingText; for (const q of e.clawRoots) q.off = false; // (she has come)
  const lies = e.clawRoots.filter((q) => q.alive && !q.off && q.x1 < e.currentStage.exitTotemX && q.x1 > e.currentStage.exitTotemX - 420); assert.ok(lies.length > 0, 'somebody lies there');
  r.stand(e.currentStage.exitTotemX, e.currentStage.exitTotemY); e.reachExit(true); const off = e.floatingTexts.at(-1)!.off!; assert.ok(off.x0 <= Math.min(...lies.map((q) => q.x0)), `${off.x0}, he lies from ${lies.map((q) => q.x0)}`);
});
test('9-4: the glass is told that a high one comes, for only then a slipping thumb may duck him; where only low ones come it never is', () => {
  const told = (x: number) => { const r = new RealPlay('9-4', 1), e = r.e as unknown as { lives: number; input: { duckComes: boolean } }, f = r.platforms.find((q) => q.type === 'solid' && q.x < x && q.x + q.width > x)!; r.stand(x, f.y); let n = 0; for (let i = 0; i < 450; i++) { e.lives = 3; r.p.hp = 5; r.frame({}); n += +e.input.duckComes; } return n; };
  assert.ok(told(1130) > 30, 'the second room throws high'); assert.equal(told(560), 0, 'the first one low');
});
test('9-8: before the tower the picture goes with him over the open ground, both ways up; in the room it stands on the room', () => {
  for (const [w, h] of [[390, 844], [844, 390]]) {
    const r = new RealPlay('9-8', 1), e = inside(r), room = (e.currentStage as unknown as { room: { x0: number; x1: number; in: { to: number; floor: number } } }).room; delete e.updateCamera; e.viewCssW = w; e.viewCssH = h; e.applyZoom(); r.stand(r.stage.spawnX, r.stage.spawnY);
    for (let i = 0; i < 90; i++) r.frame({}); assert.ok(e.camera.x < 20, `${w}: at the start it begins at ${e.camera.x}`);
    r.stand((room.x0 + room.x1) / 2, room.in.floor); for (let i = 0; i < 90; i++) r.frame({}); const mid = e.camera.x + e.camera.viewportWidth / 2; assert.ok(Math.abs(mid - (room.x0 + room.x1) / 2) < 12, `${w}: in the room its middle is ${mid}`);
  }
});
test('9-3, the fork: who goes out past the end of the upper branch with the lower one right under him comes down on that one; his claws do not take him back under what he has left', () => {
  const r = new RealPlay('9-3', 1), e = inside(r) as Inside & { lives: number }, over = (a: Inside['clawRoots'][number]) => e.clawRoots.filter((b) => b.tap && b.y > a.y + 60 && b.y < a.y + 220 && a.x1 > b.x0 && a.x1 < b.x1), left = e.clawRoots.find((q) => q.tap && over(q).length)!, low = over(left)[0], high = e.clawRoots.find((q) => q.tap && q.y < left.y && q.x0 > left.x1 && q.x0 < left.x1 + 120)!; assert.ok(left && low && high);
  let down = 0;
  for (let x = high.x0 + 10; x < high.x0 + 100; x += 5) for (const on of [18, 22, 26, 30]) {
    r.stand(x, high.y); let hung = false; for (let i = 0; i < 45; i++) { e.lives = 3; r.p.hp = 5; const out = r.p.x > left.x1, had = e.claw?.root; r.frame({ left: i < on }); hung ||= out && had !== left.id && e.claw?.root === left.id; } assert.ok(!hung, `from ${x}, ${on} steps to the left: back under the one he has left`); down += +(r.p.grounded && Math.abs(r.p.y - low.y) < 3); r.frame({});
    (e as { claw: unknown }).claw = null;
  }
  assert.ok(down > 5, `${down} came down on the lower one`);
});
test('9-3: a new Down takes him under at once, on the very next step; one he brought along from before does not', () => {
  const { r, e } = branch(); r.frame({ down: true }); assert.ok(e.claw, 'he is on his way'); const h = branch(); h.r.stand((h.root.x0 + h.root.x1) / 2, h.root.y - 60); let n = 0; for (let i = 0; i < 30 && !h.e.claw; i++) { h.r.frame({ down: true }); n += +h.r.p.grounded; } assert.ok(n >= 4, `with a Down from the air he stood ${n} steps first`);
});
test('9-3: never mind, it was a flick: taken back as he begins to go round he is on top again and never goes under; not taken back he does', () => {
  for (const back of [true, false]) { const { r, e } = branch(), inp = r.useRealInput(); r.frame({}); inp.triggerBranch('under'); r.frame({}); r.frame({}); assert.equal(String(e.claw?.mode), 'roll'); if (back) inp.triggerBranch('back'); let under = false; for (let i = 0; i < 40; i++) { r.frame({}); under ||= e.claw?.mode === 'under'; } assert.equal(under, !back, back ? 'taken back' : 'not taken back'); if (back) assert.ok(r.p.grounded && !e.claw); }
});
test('9-3: hanging under a branch, a flick up that leans far over is over it as well, never a hop off into the fire; on top the same flick is a jump', () => {
  const flick = (from: 'under' | 'top') => { const said: string[] = [], o: { side: 'under' | 'top' } = { side: from };
    const G = new TouchGestures({ move() {}, duck() {}, jumpPress() { said.push('jump'); }, jumpRelease() {}, punch() {}, kick() {}, mega() {}, climb() {}, feedback() {}, branch: (w) => { said.push(w); if (w === 'over') o.side = 'top'; } }, () => 390, { assist: () => true, air: () => false, refined: () => true, kickNear: () => false, branch: () => o.side, calm: () => true, comes: () => false });
    let t = 1000; G.down(1, 200, 500, t); for (let i = 1; i <= 20; i++) { t += 10; G.move(1, 200 - (74 * i) / 20, 500 - (48 * i) / 20, t); } G.up(1, 126, 452, t + 4); return said; };
  assert.deepEqual(flick('under'), ['over']); assert.ok(!flick('top').includes('over'));
});
test('9-3: a thumb\'s word turns his side for the next thumb at once, before the engine has looked: two taps in one step are there and back', () => {
  const { r, e } = branch(), inp = r.useRealInput(); r.frame({}); assert.equal(inp.branchSide, 'top'); inp.triggerBranch('turn'); assert.equal(inp.branchSide, 'under'); inp.triggerBranch('turn'); assert.equal(inp.branchSide, 'top'); let under = false; for (let i = 0; i < 40; i++) { r.frame({}); under ||= e.claw?.mode === 'under'; } assert.ok(!under);
});
/** 9-4, him at its last flag, nothing thrown at him; and how long he is down */
function road() { const r = new RealPlay('9-4', 1), f = r.stage.checkpoints!.at(-1)!; r.stand(f.x, f.y); const inp = r.useRealInput(); for (let i = 0; i < 6; i++) r.frame({}); assert.equal(inp.pulls, true); return { r, inp, down: (n: number) => { let k = 0; for (let i = 0; i < n; i++) { r.frame({}); k += +!!r.p.ducking; } return k; } }; }
test('9-4: one pull ducks him a third of a second, though no Down is held; and as long as the thumb lies where it pulled to', () => {
  const a = road(); a.inp.pullHeld = () => false; a.inp.triggerPull(); const short = a.down(40); assert.ok(short >= 9 && short <= 14, `${short} steps`);
  const b = road(); let lies = true; b.inp.pullHeld = () => lies; b.inp.triggerPull(); assert.equal(b.down(45), 45); lies = false; b.down(2); assert.equal(b.down(20), 0, 'it lifts, and he gets up');
});
test('9-4: the glass: a pull that shows only as the finger lifts is one; and a short one ducks him only while a high one comes', () => {
  const pull = (px: number, ducks: boolean, jump: boolean) => { let n = 0; const G = new TouchGestures({ move() {}, duck() {}, jumpPress() {}, jumpRelease() {}, punch() {}, kick() {}, mega() {}, climb() {}, feedback() {}, pull() { n++; } }, () => 390, { assist: () => true, air: () => false, refined: () => true, kickNear: () => false, pulls: () => true, ducks: () => ducks });
    G.down(1, 300, 500, 1000); if (!jump) for (let i = 1; i <= 6; i++) G.move(1, 300, 500 + (px * i) / 6, 1000 + 12 * i); G.up(1, 300, 500 + px, 1080); return n; };
  assert.deepEqual([pull(44, true, false), pull(44, true, true), pull(18, true, false), pull(18, false, false), pull(18, true, true), pull(18, false, true)], [1, 1, 1, 0, 1, 0]);
});
test('9-8: on its rows of vines a push held to the side goes on from vine to vine, one after the other and never faster than its own beat', () => {
  const r = new RealPlay('9-8', 1), e = r.e as unknown as { hands: { a: { id: number } } | null; lives: number }, all = r.stage.vines.filter((v) => (v as { field?: { again?: number } }).field?.again) as Array<{ id: number; x: number; topY: number; bottomY: number; field: { again: number } }>, first = all.reduce((a, b) => (b.x < a.x ? b : a)), row = all.filter((v) => Math.abs(v.topY - first.topY) < 200); assert.ok(row.length >= 3, `${row.length} in a row`);
  const at: number[] = []; let was = -1; r.p.x = first.x; r.p.y = (Math.max(...row.map((v) => v.topY)) + Math.min(...row.map((v) => v.bottomY))) / 2; r.p.climbing = true; r.p.grounded = false; for (let i = 0; i < 8; i++) r.frame({});
  for (let i = 0; i < 90; i++) { r.frame({ right: true }); const id = e.hands?.a.id ?? -1; if (id !== was) { at.push(i / 30); was = id; } } const gaps = at.slice(1).map((t, i) => t - at[i]); assert.ok(gaps.length >= 2, `${at}`); assert.ok(gaps.every((g) => g >= first.field.again - 0.04), `${gaps.map((g) => g.toFixed(2))}, its beat is ${first.field.again}`);
});
test('a piece may take his tap, and then he does not punch; may say there is no leaf, and none opens; and hears whether his thumb is still up', () => {
  for (const takes of [true, false]) { const r = new RealPlay('9-8', 1), e = inside(r), inp = r.useRealInput(); (e.pieces[0] as { tap?: () => boolean }).tap = () => takes; r.frame({}); inp.triggerTouchPunch(); let on = 0; for (let i = 0; i < 12; i++) { r.frame({}); on += +!!e.atk; } assert.equal(on > 4, !takes, takes ? 'taken' : 'not taken'); }
  for (const none of [true, false]) { const r = new RealPlay('9-8', 1), e = r.e as unknown as { glide: { on: boolean }; pieces: Array<{ noLeaf?: () => boolean }>; pieceHost: { upHeld: boolean } }; e.pieces[0].noLeaf = () => none; r.stand(r.stage.spawnX, r.stage.spawnY - 700); let on = false, up = false; for (let i = 0; i < 40; i++) { r.frame({ press: i === 3, jump: i >= 3 }); on ||= e.glide.on; up ||= e.pieceHost.upHeld; } assert.equal(on, !none, none ? 'no leaf' : 'the leaf'); assert.ok(up); r.frame({}); assert.equal(e.pieceHost.upHeld, false); }
});
test('9-8: nobody says a word there, so no letters stand in the air at its flags either; elsewhere they do', () => {
  const letters = (id: string) => { const r = new RealPlay(id, 1), e = r.e as unknown as { addFloatingText(t: string): void; lives: number }, c = r.stage.checkpoints!.find((q) => !(q as { closed?: boolean }).closed)!; r.stand(c.x - 40, c.y); let seen = false, had = false; e.addFloatingText = (t) => { seen ||= t === 'CHECKPOINT!'; }; for (let i = 0; i < 60; i++) { e.lives = 3; r.p.hp = 5; r.frame({ right: r.p.x < c.x + 10 }); had ||= !!(c as { activated?: boolean }).activated || Math.abs(r.p.x - c.x) < 12; } assert.ok(had, `${id}: he was at the flag`); return seen; };
  assert.equal(letters('9-8'), false); assert.equal(letters('9-1'), true);
});
test('9-8: sideways its tower is seen as tall as the level says, not as every other room', () => {
  const tall = (say: boolean) => { const r = new RealPlay('9-8', 1), e = inside(r), room = (e.currentStage as unknown as { room: { land?: number } }).room, land = room.land!; if (!say) delete room.land; delete e.updateCamera; e.viewCssW = 844; e.viewCssH = 390; e.applyZoom(); r.stand(r.stage.spawnX, r.stage.spawnY); for (let i = 0; i < 60; i++) r.frame({}); return [e.camera.viewportHeight, land]; };
  const [is, land] = tall(true); assert.ok(Math.abs(is - land) < 1, `${is}, it says ${land}`); assert.ok(Math.abs(tall(false)[0] - land) > 5);
});
test('9-8: out of the tower at the top the picture goes on with him to the door, both ways up', () => {
  for (const [w, h] of [[390, 844], [844, 390]]) {
    const r = new RealPlay('9-8', 1), e = inside(r), out = (e.currentStage as unknown as { room: { out: { from: number; floor: number; x1: number } } }).room.out; delete e.updateCamera; e.viewCssW = w; e.viewCssH = h; e.applyZoom();
    r.stand(out.x1 - 60, out.floor); for (let i = 0; i < 90; i++) r.frame({}); assert.ok(r.p.x > out.from && Math.abs(r.p.y - out.floor) < 3, `he stands out there: ${r.p.x}, ${r.p.y}`); assert.ok(r.p.x + 30 <= e.camera.x + e.camera.viewportWidth, `${w}: he is at ${r.p.x}, the picture ends at ${e.camera.x + e.camera.viewportWidth}`);
  }
});
/**
 * WHAT ONLY DRAWS cannot be asked headless (no painted strip, no rock sheet); how it looks is the lead's play and the draw check's. But that each of these lines is still CODE can be read, comments taken out: a join put one
 * behind a // and nobody saw it. (hooks/list2.py: with any of them dead every test was green)
 */
test("World 9's drawing hooks are code, not comment: the sky's soft light, its volcano upright, the country that sinks, the strips it borrows, the broken rock, its flowers, nothing on hot ground, a vent whole on its rock", () => {
  const code = (f: string) => transformSync(readFileSync(new URL(f, import.meta.url), 'utf8'), { loader: 'ts', target: 'esnext' }).code.replace(/\s+/g, ' '), WANT: Record<string, RegExp[]> = {
    './scenery.ts': [/const soft = softLight\(\); if \(soft\) return soft;/, /part === "far" && vh > vw \? uprightFar\(\) : null/, /yo \* 0\.3 \+ sunkBy\("far"\) \* vh/, /yo \* 0\.8 \+ sunkBy\("mid"\) \* vh/, /yo \+ sunkBy\("near"\) \* vh/, /if \(!hour \|\| hour\.deep \|\| y >=/, /hour\.deep \?\? hour\.gray\[2\]/],
    './paintedBackdrops.ts': [/if \(!own && REST_OF\[stem\]\) return urlFor\(REST_OF\[stem\], part\);/],
    './protoArt.ts': [/if \(openRock\(\) && !slim\) \{/, /if \(openRock\(\) && !slim && p\.height >= HANGS && open\.left && open\.right\) \{/, /openRock\(\) && !open\.bare \? \{ left: !!open\.left, right: !!open\.right \}/, /for \(const q of outline\.sides\) drawHangSide\(ctx, w, q\);/, /if \(outline\.stone\) inkColumns\(ctx, outline\.stone\);/],
    './terrain.ts': [/if \(isBarren\(px, p\.y\)\) return;/], './groundPaint.ts': [/const cut = dry\.length > 0 \|\| !!ends\?\.left \|\| !!ends\?\.right;/, /if \(w === 9 && rockSides\(\)\) warmSide\(\);/, /return groundSheetIn\(w\);/, /ready\.has\(w\) && \(w !== 9 \|\| !rockSides\(\) \|\| sideIn \|\| sideLost > 1\)/],
    './envKit.ts': [/\(name === "steamvent" \|\| name === "obsidian"\) && ground/],
  };
  for (const [f, all] of Object.entries(WANT)) { const c = code(f); for (const re of all) assert.match(c, re, f); }
});
