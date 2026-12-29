/**
 * WHAT WORLD 5's PIECES SHARE ONCE THEY ARE JOINED (ENG-W5JOIN, 12-22): rules one lane made that another lane's pieces must keep too.
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { chairToy } from './direct/chairsToy.ts';
import { CHAIR_TOY } from './direct/chairsHarness.ts';
import type { DirectLayout, Setting } from './direct/lay.ts';
import { PIECE_KINDS } from './pieces/index.ts';
import { RealPlay } from './realPlay.ts';

const LOW = 1100, HIGH = 880, THIN = 24;
/** the feast's blocks on a thin upper floor (700..3900) over a lower road */
const layout = (_s: Setting): DirectLayout => ({
  width: 4600, height: 1500, spawn: { x: 160, floor: LOW }, exit: { x: 4400, floor: LOW },
  beats: [
    { name: 'low', x0: 0, x1: 4600, floors: [{ x0: 0, x1: 4600, y: LOW, style: 'moss_stone' }] },
    {
      name: 'high', x0: 700, x1: 3900, floors: [{ x0: 700, x1: 3900, y: HIGH, style: 'moss_stone', thin: THIN }],
      cubes: [{ x: 1000, floor: HIGH }], cream: [{ x0: 1400, x1: 1600, floor: HIGH }], beetles: [{ x: 2100, floor: HIGH }], sniffs: [{ x: 2700, floor: HIGH }],
    },
  ],
});
for (const s of ['normal', 'easy'] as const) test(`${s}: the feast's cubes, cream, beetles and cakes on a thin floor never wall off the road under it (ENG-W5C's rule, ENG-W5D's pieces)`, () => {
  const sim = chairToy(CHAIR_TOY, layout, s);
  assert.equal(sim.platforms.filter((q) => q.art === 'kit').length, 4);
  sim.stand(600, LOW);
  for (let i = 0; i < 30 * 20 && sim.p.x < 4000; i++) sim.frame({ right: true });
  assert.ok(sim.p.x >= 4000, `stopped at x ${sim.p.x.toFixed(0)}`);
});

test("the web, the feast, the rude pieces and the steam are on the rooms' list of pieces to start again, each once it is made (ENG-W5E's, ENG-W5D's, ENG-W5G's, ENG-W5F's)", () => {
  const src = readFileSync(new URL('./w5Play.ts', import.meta.url), 'utf8'), eng = readFileSync(new URL('./engine.ts', import.meta.url), 'utf8');
  assert.match(src, /if \(this\.web\) this\.roomPieces\.push\(this\.web\);/);
  assert.match(eng, /if \(this\.dare && this\.w5\?\.rooms && !this\.w5\.roomPieces\.includes\(this\.dare\)\) this\.w5\.roomPieces\.push\(this\.dare\);/);
  // (each line above runs after the thing it names is made)
  assert.match(src, /if \(this\.rude\) this\.roomPieces\.push\(this\.rude\);/);
  assert.ok(src.indexOf('this.rude = new RudePlay(') < src.indexOf('this.roomPieces.push(this.rude)'));
  assert.match(src, /if \(this\.feast\) this\.roomPieces\.push\(this\.feast\);/);
  assert.ok(src.indexOf('this.feast = ') < src.indexOf('this.roomPieces.push(this.feast)'));
  assert.ok(src.indexOf('this.web = new W5Pads(') < src.indexOf('this.roomPieces.push(this.web)'));
  assert.ok(eng.indexOf('this.w5 = this.proto?.w5') < eng.indexOf('this.startPieces();'));
});

// ── a real room with other lanes' pieces in it ──
/** one room, 1000..1430, over a low floor: what `more` lays in it stands between its two doors */
const roomed = (more: object, gap: [number, number], far = 900) => (_s: Setting): DirectLayout => ({
  width: 3000, height: 1600, spawn: { x: 300, floor: 900 }, exit: { x: 2800, floor: far },
  beats: [
    { name: 'before', x0: 0, x1: gap[0], floors: [{ x0: 0, x1: gap[0], y: 900, style: 'moss_stone' }], flags: [{ x: 600, floor: 900 }] },
    { name: 'the room', x0: gap[0], x1: gap[1], ...more, rooms: [{ x0: 1000, x1: 1430, top: 560, bottom: 1010, door: { x: 1025, floor: 900 }, out: { x: 1410, floor: far } }] } as DirectLayout['beats'][number],
    { name: 'after', x0: gap[1], x1: 3000, floors: [{ x0: gap[1], x1: 3000, y: far, style: 'moss_stone' }] },
  ],
});
type RoomW5 = { rooms: { at: number }; miss(why: string): boolean; feast: { st: { cookies: unknown[]; jellies: unknown[] } } | null };
for (const s of ['normal', 'easy'] as const) test(`${s}: in a real room a miss puts a broken cookie back whole, its clock with it, and him at the door (ENG-W5H's room, ENG-W5D's cookie)`, () => {
  const sim = chairToy(CHAIR_TOY, roomed({ floors: [{ x0: 1100, x1: 1350, y: 975, style: 'moss_stone' }], cookies: [{ x0: 1160, y: 900 }] }, [1100, 1350]), s);
  const w5 = sim.e.w5 as unknown as RoomW5, cookie = () => sim.platforms.find((q) => q.type === 'fragile')!;
  for (let i = 0; i < 90; i++) sim.frame();
  sim.stand(1030, 900);
  for (let i = 0; i < 10; i++) sim.frame();
  assert.equal(w5.rooms.at, 0, 'he is in the room');
  const whole = JSON.stringify(cookie()), clock = JSON.stringify(w5.feast!.st.cookies);
  sim.stand(1225, cookie().y);
  for (let i = 0; i < 120 && !cookie().broken; i++) sim.frame();
  assert.ok(cookie().broken, 'it broke under him');
  assert.equal(w5.miss('planted'), true, 'the room takes it');
  for (let i = 0; i < 40; i++) sim.frame();
  assert.ok(Math.abs(sim.p.x - 1025) < 30 && Math.abs(sim.p.y - 900) < 2, `back at the door (${sim.p.x.toFixed(0)}, ${sim.p.y.toFixed(0)})`);
  assert.equal(JSON.stringify(cookie()), whole, 'whole again');
  assert.equal(JSON.stringify(w5.feast!.st.cookies), clock, 'and fresh');
});
type RudeW5 = { rooms: { at: number }; miss(why: string): boolean; rude: { cloths: unknown[]; restartRoom(box: object, t: number): void } };
for (const s of ['normal', 'easy'] as const) test(`${s}: in a real room a miss under a cloth sets him at the door, the cloth as new (ENG-W5H's room, ENG-W5G's cloth)`, () => {
  const sim = chairToy(CHAIR_TOY, roomed({ floors: [{ x0: 1100, x1: 1350, y: 900, style: 'moss_stone' }], cloths: [{ x0: 1130, x1: 1332, floor: 900, id: 'in' }] }, [1100, 1350]), s);
  const w5 = sim.e.w5 as unknown as RudeW5;
  for (let i = 0; i < 90; i++) sim.frame();
  sim.stand(1030, 900);
  for (let i = 0; i < 10; i++) sim.frame();
  assert.equal(w5.rooms.at, 0, 'he is in the room');
  const fresh = JSON.stringify(w5.rude.cloths);
  for (let i = 0; i < 150 && sim.p.x < 1240; i++) sim.frame({ right: true, down: true });
  assert.ok(sim.p.x > 1135 && sim.p.x < 1327, `he crept under it (${sim.p.x.toFixed(0)})`);
  assert.equal(w5.miss('planted'), true, 'the room takes it');
  for (let i = 0; i < 40; i++) sim.frame();
  assert.ok(Math.abs(sim.p.x - 1025) < 30 && Math.abs(sim.p.y - 900) < 2, `back at the door (${sim.p.x.toFixed(0)}, ${sim.p.y.toFixed(0)})`);
  assert.equal(JSON.stringify(w5.rude.cloths), fresh, 'the cloth as new');
});

type ChairsW5 = { rooms: { at: number }; chairs: { view: ReadonlyArray<{ st: { chairs: Array<{ x: number }> } }> } };
for (const s of ['normal', 'easy'] as const) test(`${s}: a room he walked out of has its chair that crept up on him back where it began (ENG-W5H's room, ENG-W5C's chair)`, () => {
  const sim = chairToy(CHAIR_TOY, roomed({ floors: [{ x0: 1100, x1: 1350, y: 900, style: 'moss_stone' }], chairs: [{ x0: 1060, x1: 1390, floor: 900, at: [1130], lane: 'right', bow: false }] }, [1100, 1350]), s);
  const w5 = sim.e.w5 as unknown as ChairsW5, chairs = () => JSON.stringify(w5.chairs.view[0].st.chairs.map((c) => c.x));
  for (let i = 0; i < 90; i++) sim.frame();
  sim.stand(1030, 900);
  for (let i = 0; i < 10; i++) sim.frame();
  assert.equal(w5.rooms.at, 0, 'he is in the room');
  const fresh = chairs();
  sim.stand(1300, 900);
  sim.p.facing = 1;
  for (let i = 0; i < 300 && chairs() === fresh; i++) sim.frame();
  for (let i = 0; i < 20; i++) sim.frame();
  assert.notEqual(chairs(), fresh, 'it crept up behind him');
  // (a miss calms every chair anyway, W5Play.calm, and so does the toy's stand(); out on his own feet is what only the rooms' list puts right)
  for (let i = 0; i < 90 && sim.p.x < 1600; i++) sim.frame({ right: true });
  for (let i = 0; i < 30; i++) sim.frame();
  assert.ok(sim.p.x > 1500, `he ran out by the far door (${sim.p.x.toFixed(0)})`);
  assert.equal(w5.rooms.at, -1, 'he is out of the room');
  assert.equal(chairs(), fresh, 'the chair stands where it began');
});

test('no two toys share an id, whichever lanes made them (5-96 was two toys: the cookie run and what a fall costs)', () => {
  const at = new Map<string, string>();
  const dir = new URL('./direct/', import.meta.url);
  for (const f of readdirSync(dir).filter((n) => n.endsWith('Harness.ts'))) for (const m of readFileSync(new URL(f, dir), 'utf8').matchAll(/\b([A-Z][A-Z0-9_]*TOY[A-Z0-9_]*) = '(\d+-\d+)'/g)) {
    const was = at.get(m[2]);
    assert.ok(!was, `${m[2]} is ${m[1]} (${f}) and ${was}`);
    at.set(m[2], `${m[1]} (${f})`);
  }
  assert.ok(at.size >= 40, `${at.size} toys read`);
});

/** two cloths with a drop to the world's bottom between them, his flag far behind */
const clothDrop = (_s: Setting): DirectLayout => ({
  width: 3000, height: 1300, spawn: { x: 160, floor: 900 }, exit: { x: 2800, floor: 900 },
  beats: [
    { name: 'near', x0: 0, x1: 1500, cloths: [{ x0: 0, x1: 1500, y: 900 }], cookies: [], flags: [{ x: 400, floor: 900 }] },
    { name: 'far', x0: 1500, x1: 3000, cloths: [{ x0: 1640, x1: 3000, y: 900, cake: true }] },
  ],
});
for (const s of ['normal', 'easy'] as const) test(`${s}: a drop off the feast's own ground sets him back on the cloth he left, not at his flag (ENG-W5T's price, ENG-W5D's ground)`, () => {
  const sim = chairToy(CHAIR_TOY, clothDrop, s);
  for (let i = 0; i < 60; i++) sim.frame();
  sim.stand(420, 900);
  for (let i = 0; i < 10; i++) sim.frame();
  sim.stand(1380, 900);
  for (let i = 0; i < 10; i++) sim.frame();
  const hp = sim.p.hp;
  for (let i = 0; i < 30 * 8 && !(i > 40 && sim.p.grounded); i++) sim.frame(i < 30 ? { right: true } : {});
  assert.ok(sim.p.x > 1200 && sim.p.x < 1500 && Math.abs(sim.p.y - 900) < 2, `set down at ${sim.p.x.toFixed(0)}, ${sim.p.y.toFixed(0)}`);
  assert.equal(sim.p.hp, s === 'normal' ? hp - 1 : hp);
});

test('every piece is on the list of pieces once, and no two have one name (World 9: the hot ground stood there twice and the heat slowed him twice; 9-1\'s stick and 9-3\'s stick insects were both \'stick\', and the level check asked the wrong one; REL-52, 12-28)', () => {
  assert.deepEqual(PIECE_KINDS.filter((k, i) => PIECE_KINDS.indexOf(k) !== i).map((k) => k.id), []);
  // ('moth' is one thing in two makings, mothPiece.ts for one moth, oneMothPiece.ts for a level of them: each starts only where the other does not)
  const names = new Map<string, number>(); for (const k of PIECE_KINDS) names.set(k.id, (names.get(k.id) ?? 0) + 1);
  assert.deepEqual([...names].filter(([id, n]) => n > (id === 'moth' ? 2 : 1)).map(([id]) => id), []);
});
test('9-3: the engine tells the glass that an ember comes at him, and when he is on no branch says nothing (a join put the line behind a comment, and types and 186 test files were green: REL-52, 12-28)', () => {
  const r = new RealPlay('9-3', 1), e = r.e as unknown as { input: { branchHot: boolean; branchComes: boolean; branchSide: unknown }; lives: number }; let hot = 0, comes = 0, loose = 0;
  for (let i = 0; i < 30 * 40; i++) { e.lives = 3; r.p.hp = 5; r.frame({ right: i % 90 < 60 }); hot += +e.input.branchHot; comes += +e.input.branchComes; loose += +(e.input.branchHot && !e.input.branchSide); }
  assert.ok(hot > 10 && comes >= hot, `said in ${hot} and ${comes} of 1200 steps`); assert.equal(loose, 0);
});
