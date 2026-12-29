/** 8-8 "LIGHT SLEEPERS" in its place in the game (direct/level88.ts, world8.ts; ENG-W6LIGHTS, 12-25) */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { chairToy } from './direct/chairsToy.ts';
import { FIND_88, HOP_88, HOP_AFTER, level88Layout, SLY_88, TWINS_88 } from './direct/level88.ts';
import { NIGHT_TREE_TOY } from './direct/nightTreeHarness.ts';
import { DIRECT_LEVELS, directStage } from './direct/registry.ts';
import type { NightTreePiece } from './pieces/nightTreePiece.ts';
import { DOT_HINTS } from './finds.ts';
import { generateAllLevels } from './worldsData.ts';
import { STAGE_PLAN } from './stagePlan.ts';
import { calculateLevelStars } from './rules.ts';
import { emptyGuideView, type GuideView } from './dotGuideView.ts';
import { playTree } from '../../tools/difficulty/nightTreeHand.ts';

const cfg = generateAllLevels().find((l) => l.id === '8-8')!, words = (s: string) => s.replace(/\u00a0/g, ' ').split(/\s+/).length;
test('8-8 is this level, both settings: no door, the album in it, its own name on the map and in the hint', () => {
  assert.ok(DIRECT_LEVELS['8-8']); for (const set of ['normal', 'easy'] as const) { const st = directStage(cfg, set)!; assert.ok(st.endsSelf && st.nightTree?.next?.next && !st.nightTree.next.next.next); assert.deepEqual(st.collectibles.filter((c) => c.type === 'find').map((c) => c.findId), [FIND_88]); assert.equal(st.enemies.length, 0, 'nobody in it hurts him'); assert.ok(st.collectibles.filter((c) => c.type === 'flower').every((c) => c.hidden && !c.collected)); }
  const row = STAGE_PLAN[8][7]; assert.equal(row.name, 'Light Sleepers'); assert.deepEqual([row.type, row.untimed, row.travel], ['stealth', true, 'stay'], 'nothing is counted that would lock an end it has not'); assert.equal(cfg.timeLimit, 0); assert.match(DOT_HINTS[FIND_88], new RegExp(`^${row.name}\\b`)); assert.ok(words(row.desc!) <= 10 && words(row.end!) <= 7 && words(SLY_88) <= 8 && words(TWINS_88) <= 8);
});
test('IT ENDS BY ITSELF: he sleeps in the last of its trees, a while of nothing but that; not before, and not in the trees before it', () => {
  const r = chairToy(NIGHT_TREE_TOY, level88Layout, 'normal'), P = (r.e.pieces as Array<{ kind: string }>).find((q) => q.kind === 'nightTree') as unknown as NightTreePiece, on = () => (P as unknown as { onward(p: unknown): void }).onward(e.player), e = r.e as unknown as { exitTotemReached: boolean; player: unknown };
  const all = () => { const T = P.tree; T.beasts.forEach((b, i) => { const h = T.hollows[i % (T.hollows.length - 1)]; Object.assign(b, { mode: 'bed', hollow: T.hollows.indexOf(h), x: h.x, y: h.y, up: -1 }); h.full ??= i; }); };
  assert.equal(P.far(), 0); P.tree.him.bed = 99; assert.ok(!P.ends(), 'the small tree'); P.tree.him.bed = -1; on(); assert.ok(P.far() > 0 && P.far() < 0.3); on(); assert.ok(!P.tree.r.next);
  all(); let f = 0; for (; f < 60 * 30 && P.tree.him.bed <= 0; f++) r.frame({}); assert.ok(P.tree.him.bed > 0 && !e.exitTotemReached, 'he lies down'); assert.equal(P.far(), 1); assert.ok(P.music()!.lullaby && P.music()!.full === 0); for (f = 0; f < 20 * 30 && !P.ends(); f++) r.frame({}); assert.ok(P.ends() && f / 30 > 3 && f / 30 < 8, `${f / 30} s`);
  assert.ok(P.dotOut(), 'she sits over his bed, and there is no second one');
});
test('THE THIRD STAR is for the petals, nine of the ten, and never for a run: none taken, two stars however quick; all but one, three', () => {
  const r = chairToy(NIGHT_TREE_TOY, level88Layout, 'easy'), P = (r.e.pieces as Array<{ kind: string }>).find((q) => q.kind === 'nightTree') as unknown as NightTreePiece, e = r.e as unknown as { collectibles: Array<{ type: string; arc?: boolean; collected: boolean }> }, ten = e.collectibles.filter((c) => c.type === 'flower' && c.arc);
  assert.equal(ten.length, 10); assert.equal(P.star, false); ten.slice(0, 8).forEach((c) => { c.collected = true; }); assert.equal(P.star, false); ten[8].collected = true; assert.equal(P.star, true);
  const stars = (sec: number, done: boolean, hp = 1, lost = 0) => calculateLevelStars(sec, 0, hp, done ? 1 : 0, lost); assert.equal(stars(5, false), 2); assert.equal(stars(900, true), 3); assert.equal(stars(900, true, 1, 1), 2);
});
test('WHO PUTS THE PHONE AWAY COMES BACK TO HIS TREE: a flag at the foot of the second and of the third, his as he wakes there; from it the trees behind him are asleep, his petals are his, and the little one has her three things', () => {
  type E = { checkpoint: { x: number; y: number }; currentStage: { checkpoints: Array<{ x: number; y: number; reached?: boolean }> }; heldRun(): unknown; startAtFlag(at: object): void; collectibles: Array<{ type: string; arc?: boolean; collected: boolean }> };
  const play = () => { const r = chairToy(NIGHT_TREE_TOY, level88Layout, 'normal'), P = (r.e.pieces as Array<{ kind: string }>).find((q) => q.kind === 'nightTree') as unknown as NightTreePiece; return { r, P, e: r.e as unknown as E, on: () => { (P as unknown as { onward(p: unknown): void }).onward(r.p); for (let f = 0; f < 6; f++) r.frame({}); } }; };
  const cps = play().e.currentStage.checkpoints; assert.equal(cps.length, 2); [0, ...cps.map((c) => c.x)].reduce((a, b) => { assert.ok(b - a < 2300, `${b - a}`); return b; });
  for (const trees of [1, 2]) {
    const a = play(); a.e.collectibles.filter((c) => c.type === 'flower' && c.arc)[1].collected = true; for (let k = 0; k < trees; k++) a.on(); const cp = a.e.currentStage.checkpoints[trees - 1]; assert.ok(cp.reached, 'his flag as he wakes'); assert.deepEqual({ x: a.e.checkpoint.x, y: a.e.checkpoint.y }, { x: cp.x, y: cp.y });
    const b = play(), run = a.e.heldRun(); b.e.startAtFlag({ x: cp.x, y: cp.y, run }); for (let f = 0; f < 10; f++) b.r.frame({}); assert.equal(b.P.tree.r, a.P.tree.r, 'the same tree'); assert.ok(Math.abs(b.P.far() - a.P.far()) < 1e-9 && b.P.far() > 0, `${b.P.far()} ${a.P.far()}`); assert.ok(b.r.p.x > b.P.tree.r.x && b.r.p.x < b.P.tree.r.x + b.P.tree.r.w && b.r.p.y === b.P.tree.r.floor);
    assert.equal(b.e.collectibles.filter((c) => c.type === 'flower' && c.arc && c.collected).length, 1); assert.deepEqual(b.P.tree.worn, trees === 2 ? { leaf: true, cap: true, feather: true } : null);
    for (let f = 0; f < 90; f++) b.r.frame({}); assert.ok(b.P.tree.beasts.some((q) => q.mode !== 'wait'), 'and they come out');
  }
});
test('PETALS ON THE WHOLE OF HIS WAY (petals.test.ts counts on it): played, each tree gives one for everybody in it, and the second and the third at both ends, whoever goes to bed where', () => {
  for (const set of ['normal', 'easy'] as const) for (const seed of [1, 2, 3, 4]) {
    const by = new Map<object, Array<-1 | 1>>(), run = playTree(set, seed % 2 ? 'quick' : 'typical', seed, (P) => { const beds = P.tree.beasts.filter((b) => b.mode === 'bed'); if (beds.length === P.tree.beasts.length && !P.doors) by.set(P.tree.r, beds.map((b) => P.tree.hollows[b.hollow].end)); });
    assert.ok(run.out); assert.deepEqual([...by.values()].map((v) => v.length), [2, 5, 3], `${set} ${seed}`); for (const v of [...by.values()].slice(1)) assert.equal(new Set(v).size, 2, `${set} ${seed}: both ends`);
  }
});
test('to and fro is how it is played: the guide\'s watch over who gets nowhere ("This way, Pokey! Try over here.") keeps quiet in it, by the trees and by the doors', () => {
  const r = chairToy(NIGHT_TREE_TOY, level88Layout, 'easy'), e = r.e as unknown as { guideView(v: GuideView): GuideView; pieces: Array<{ kind: string; helps?: boolean }> }; r.frame({}); assert.equal(e.guideView(emptyGuideView()).lostWatch, true);
  const others = e.pieces.filter((q) => q.kind !== 'nightTree'); assert.ok(!others.some((q) => q.helps), 'and it is the tree that says so');
});
test('WHO ONLY STANDS AND WATCHES hears once what to do, after 40 s (Easy 25); who has put one to bed never does, and one that waits its turn goes as the first is asleep', () => {
  const run = (set: 'normal' | 'easy', secs: number, bed = -1) => { const r = chairToy(NIGHT_TREE_TOY, level88Layout, set), P = (r.e.pieces as Array<{ kind: string }>).find((q) => q.kind === 'nightTree') as unknown as NightTreePiece, said: number[] = [], over: number[] = [], cb = (r.e as unknown as { callbacks: { onGuide?: (t: string, s: number, passed?: boolean) => void } }).callbacks, was = cb.onGuide;
    let f = 0; cb.onGuide = (t, s, passed) => { if (t === HOP_88) (passed ? over : said).push(f / 30); was?.(t, s, passed); };
    for (; f < secs * 30; f++) { if (bed >= 0 && f === Math.round(bed * 30)) (P as unknown as { tell(e: object, h: unknown): void }).tell({ what: 'tucked', who: 0 }, host(r.e)); r.frame({}); } return { said, over }; };
  const host = (e: unknown) => ({ moment: (id: string) => { (e as { moments: string[] }).moments.push(id); }, t: 0, shake() {}, player: { x: 0, y: 0 } });
  for (const set of ['normal', 'easy'] as const) { const q = run(set, HOP_AFTER[set] + 8); assert.equal(q.said.length, 1, set); assert.ok(q.said[0] >= HOP_AFTER[set] - 0.1 && q.said[0] < HOP_AFTER[set] + 1.5, `${set}: at ${q.said[0]} s`);
    assert.deepEqual(run(set, HOP_AFTER[set] + 8, 10).said, [], `${set}: one in bed after 10 s`); const late = run(set, HOP_AFTER[set] + 8, HOP_AFTER[set] + 3); assert.equal(late.said.length, 1); assert.equal(late.over.length, 1, `${set}: it goes as the first is in bed`); }
  assert.ok(words(HOP_88) <= 4);
});
