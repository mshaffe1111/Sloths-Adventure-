/** 8-10, THREE WOODS IN ONE LEVEL (direct/level810.ts, pieces/monarchNights.ts; DIRECT-62): what happens inside a round is monarch.test.ts; here, that nothing in it is moved against anything else, and how one round leads to the next. */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { chairToy } from './direct/chairsToy.ts';
import { BOSS_DOT_LINE, bossSpeaker } from '../components/BossCards.tsx';
import { storyBefore } from '../components/screenFlow.ts';
import { goalInfo } from '../components/hud/goalInfo.ts';
import { BOSS_DEFS } from './bossDefs.ts';
import { roomXRange } from './cameraFollow.ts';
import { setControlStyle } from './controlPrefs.ts';
import { CREATURE_LORE } from './creatureLore.ts';
import { GameEngine } from './engine.ts';
import { RealPlay } from './realPlay.ts';
import { setIntroCardUp } from './introCard.ts';
import { sceneList, unlockedScenes } from './sceneList.ts';
import { generateStage } from './stageGenerator.ts';
import { builtStageKeys } from './stageManifest.ts';
import { BOSS_STORIES, bossPanels } from './storyBosses.ts';
import { generateAllLevels, stageDescription } from './worldsData.ts';
import { layout810 } from './direct/level810.ts';
import { ROUND_ROW, TWO_ROW, WOOD_ROW } from './direct/monarchHarness.ts';
import { DOT_SAYS, type MonarchRow } from './monarch.ts';
import type { DreamPiece } from './pieces/dreamPiece.ts';
import type { MonarchNights } from './pieces/monarchNights.ts';

const open = (s: 'normal' | 'easy' = 'normal', sim = chairToy('8-79', layout810, s)) => {
  const e = sim.e as unknown as { pieces: Array<{ kind: string }>; currentStage: { room: { x0: number; x1: number } }; checkpoint: { x: number; y: number }; fightWon: boolean; runScore: number; loseLife: (r: string) => void };
  return { sim, e, p: sim.p, q: e.pieces.find((k) => k.kind === 'monarch') as unknown as MonarchNights, D: e.pieces.find((k) => k.kind === 'dream') as unknown as DreamPiece };
};
/** the round he is in is won, and its last pictures have run */
const wins = (o: ReturnType<typeof open>) => { const r = o.q.round; o.q.m.mode = 'won'; o.q.m.perch ??= o.q.m.row.perches[0]; for (let i = 0; i < 30 * 20 && o.q.round === r && !o.e.fightWon; i++) o.sim.frame({}); };

const LVL = () => generateAllLevels().find((l) => l.id === '8-10')!;

test('the level the map opens is her wood, on both settings: no guardian to strike, no arena, and nobody is told to hit anything', () => {
  const l = LVL();
  for (const s of ['normal', 'easy'] as const) {
    const st = generateStage(l, s);
    assert.equal(st.monarch?.length, 3, s); assert.ok(st.dream && st.ownLight && st.lean); assert.equal(st.gray, undefined);
    assert.equal(st.boss ?? null, null); assert.equal(st.arena ?? null, null); assert.ok(st.platforms.every((p) => p.art === 'hidden' || p.art === 'kit'), 'no ground of the world\'s own under hers');
    assert.ok(!builtStageKeys(st).some((k) => /lair|boss/.test(k)));
  }
  assert.equal(l.objectiveType, 'boss_lair', "it is still World 8's guardian: its medal, its stars and World 9 hang on that");
  assert.equal(BOSS_DEFS[8], undefined, 'the old fight is gone');
  assert.equal(storyBefore(l, { firstStage: false, worldSeen: true }), 'boss_intro', 'she does speak first');
  const said = [stageDescription(l, 'normal'), goalInfo(l).line, bossSpeaker(l).line, BOSS_STORIES[8].tip, CREATURE_LORE.guardian_8, ...[...BOSS_STORIES[8].intro, ...BOSS_STORIES[8].defeat].map((q) => q.text), bossPanels(8, 'defeat', 'Night-Wing Monarch')[0].chapter ?? '', ...sceneList().filter((q) => q.id === 'beaten8').flatMap((q) => [q.title, q.hint])];
  assert.equal(bossSpeaker(l).line, BOSS_DOT_LINE[8]);
  for (const t of said) assert.doesNotMatch(t, /\b(punch|hit|dodge|fight|beat|beaten|victory|falls)\b/i, t);
});

test('won, the save opens World 9', () => {
  const open = unlockedScenes({ cleared: new Set(['8-9', '8-10']), memories: [], gateFound: false, thornHeart: false }).map((e) => e.id); assert.ok(open.includes('beaten8') && open.includes('open9'));
});

test('on the drawn buttons, upright, his feet stand over the top of Kick in every round, on every size of phone', () => {
  const step = (GameEngine.prototype as unknown as { updateCamera: (dt: number) => void }).updateCamera;
  setControlStyle('pad');
  try {
    for (const [w, h] of [[320, 568], [360, 640], [375, 667], [390, 844], [412, 915]]) {
      const kick = h - 2.45 * Math.max(54, Math.min(80, 0.15 * h)) - 10, r = new RealPlay('8-10', 1), e = r.e as unknown as { camera: { y: number }; zoom: number; applyZoom: () => void; pieces: Array<{ kind: string }>; pieceHost: unknown; input: { touchesDown: number } }, q = e.pieces.find((k) => k.kind === 'monarch') as unknown as MonarchNights;
      Object.assign(e, { viewCssW: w, viewCssH: h, introT: 99 }); e.applyZoom();
      for (const n of [0, 1, 2]) {
        if (n) (q as unknown as { goes: (i: number, h: unknown) => void }).goes(n, e.pieceHost);
        for (let i = 0; i < 90; i++) { e.input.touchesDown = 1; r.frame({}); step.call(e, 1 / 30); }
        assert.ok((r.p.y - e.camera.y) * e.zoom <= kick, `${w} x ${h}, round ${n + 1}: his feet at ${((r.p.y - e.camera.y) * e.zoom).toFixed(0)}, Kick from ${kick.toFixed(0)}`);
      }
    }
  } finally { setControlStyle('screen'); }
});

test('her pages at the top: nine windows, three a round (Easy six), and as many glow as she would read him now', () => {
  for (const [s, need] of [['normal', 3], ['easy', 2]] as const) {
    const o = open(s); for (let i = 0; i < 5; i++) o.sim.frame({}); assert.deepEqual({ ...o.q.windows() }, { rounds: 3, round: 0, need, read: 0, glows: 0 });
    wins(o); o.sim.frame({}); assert.equal(o.q.windows().round, 1); assert.equal(o.q.windows().read, 0);
  }
});

test('inside a round nothing stands anywhere else than it did: only the whole wood is moved', () => {
  const L = layout810('normal'), rows = L.beats.map((b) => b.monarch!);
  const home = (r: MonarchRow, x: number, y: number) => ({ ...r, painted: undefined, x0: r.x0 - x, x1: r.x1 - x, start: r.start - x, floor: r.floor - y, boughs: r.boughs.map((b) => ({ ...b, x0: b.x0 - x, x1: b.x1 - x, y: b.y - y })), perches: r.perches.map((q) => ({ ...q, x: q.x - x, y: q.y - y })) });
  [WOOD_ROW, TWO_ROW, ROUND_ROW].forEach((R, i) => assert.deepEqual(home(rows[i], rows[i].x0 - R.x0, rows[i].floor - R.floor), { ...R, painted: undefined }));
  // (and no wood is seen from another: a view is never as wide as what lies between them)
  for (let i = 1; i < 3; i++) assert.ok(rows[i].x0 - rows[i - 1].x1 > 700);
});

test('a round won leads to the next, with the hearts he has; the third won is the level, once', () => {
  const o = open(); for (let i = 0; i < 20; i++) o.sim.frame({});
  assert.equal(o.q.round, 0); assert.equal(o.q.far(), 0); assert.ok(o.D.hangs === null, 'the flowers of the second wood sleep');
  o.p.hp = 3; wins(o);
  assert.equal(o.q.round, 1); assert.equal(o.p.hp, 3); assert.equal(o.e.fightWon, false); assert.ok(Math.abs(o.q.far() - 1 / 3) < 1e-9);
  for (let i = 0; i < 20; i++) o.sim.frame({});
  assert.equal((o.D.hangs as { i: number } | null)?.i, 0, 'she brings him to the first flower'); assert.equal(Math.round(o.e.checkpoint.x), o.q.m.row.start);
  wins(o);
  assert.equal(o.q.round, 2); assert.equal(o.p.hp, 3); assert.equal(o.D.hangs, null); assert.ok(!o.p.noShadow && !o.p.grips, 'he is out of the flower');
  for (let i = 0; i < 40; i++) o.sim.frame({});
  assert.ok(o.p.grounded && Math.abs(o.p.y - o.q.m.row.floor) < 2, 'he stands on the third wood\'s floor'); assert.equal(o.q.holdsHim(), false);
  const was = o.e.runScore; wins(o); assert.equal(o.e.fightWon, true); for (let i = 0; i < 20; i++) o.sim.frame({}); assert.ok(o.e.runScore - was >= 20000 + 2000 * 3 && o.e.runScore - was < 30000);
});

test('a lost life puts him back at the start of the round he is in, never in the first, with every heart', () => {
  // (the engine's own put-back: RealPlay only notes a lost life)
  const back = (GameEngine.prototype as unknown as { respawnAtCheckpoint: (why: string) => void }).respawnAtCheckpoint;
  // (a thumb on the glass all the while: a heart goes only while his eyes are open)
  // (and no flower holds him as it is lost: the test after this one)
  const o = open(), awake = (n: number) => { for (let i = 0; i < n; i++) { (o.sim.e as unknown as { input: { touchesDown: number } }).input.touchesDown = 1; o.sim.frame({}); } }; for (const r of [0, 1, 2]) {
    awake(90);
    assert.equal(o.q.round, r); const R = o.q.m.row; o.D.hangs = null; (o.sim.e as unknown as { heroCarried: boolean }).heroCarried = false; o.p.x = R.x1 - 200; o.p.hp = 0; back.call(o.e, 'hurt'); assert.equal(o.p.x, R.start); assert.equal(o.p.hp, o.p.maxHp);
    awake(60);
    assert.equal(o.q.round, r); assert.ok(o.p.x > R.x0 && o.p.x < R.x1 && Math.abs(o.p.y - R.floor) < 260); if (r === 1) assert.deepEqual([o.D.world, (o.D.hangs as { i: number } | null)?.i], ['awake', 0], 'in the first flower again');
    wins(o);
  }
  assert.equal(o.e.fightWon, true);
});

test('he never shuts his eyes: Dot tells him once, and once more after each lost life; nobody is cross with him for it', () => {
  // (a real lost life is not played here, RealPlay has none: what the piece does as he is put back. What it looks like: reference/qa-reports/DIRECT-810P)
  const o = open(), input = (o.sim.e as unknown as { input: { touchesDown: number } }).input, q = o.q as unknown as { now: { word: { text: string } | null }; respawn: (h: unknown) => void };
  let told = 0, was = ''; const goes = (secs: number) => { for (let i = 0; i < 30 * secs; i++) { input.touchesDown = 1; o.sim.frame({}); const w = q.now.word?.text ?? ''; if (w !== was && w === DOT_SAYS.now) told++; was = w; } };
  goes(40); assert.equal(told, 1); assert.ok(o.q.m.count.taken >= 3);
  q.respawn(null); goes(40); assert.equal(told, 2); q.respawn(null); goes(20); assert.equal(told, 3);
});

test('his last heart costs a life in every round, also out of a flower: the engine is asked for it in a step in which nobody holds him', () => {
  for (const r of [0, 1]) {
    const o = open(), e = o.sim.e as unknown as { input: { touchesDown: number }; heroCarried: boolean; loseLife: (why: string) => void }; let asked = 0, held = false; e.loseLife = () => { asked++; held = e.heroCarried; };
    if (r) wins(o);
    o.sim.safe = false; o.p.invincibleTimer = 0;
    for (let i = 0; i < 30 * 60 && !asked; i++) { e.input.touchesDown = 1; o.p.hp = Math.min(o.p.hp, 1); o.sim.frame({}); }
    assert.equal(o.q.round, r); assert.equal(asked, 1, `round ${r + 1}: no life was asked for`); assert.equal(held, false, `round ${r + 1}: he is still held, and the engine takes none`);
  }
});

test('nothing begins while the level\'s own card is up: her clock stands and Dot is silent; then it runs', () => {
  const o = open(), q = o.q as unknown as { now: { word: unknown; age: number } }; setIntroCardUp(true);
  try { for (let i = 0; i < 30 * 5; i++) o.sim.frame({}); assert.equal(q.now.word, null); assert.equal(o.q.m.t, 0); } finally { setIntroCardUp(false); }
  for (let i = 0; i < 30; i++) o.sim.frame({}); assert.ok(q.now.word, 'now she says it'); assert.ok(Math.abs(o.q.m.t - 1) < 0.1);
});

test('the view may go as far as the trunks of the wood he is in, and no further (the engine lays it by this, cameraFollow.ts roomXRange)', () => {
  const o = open(); for (const r of [0, 1, 2]) {
    assert.equal(o.q.round, r); const R = o.q.m.row, [lo, hi] = roomXRange(o.e.currentStage.room, 960); assert.deepEqual([lo, hi + 960], [R.x0 - 60, R.x1 + 60]);
    wins(o);
  }
});

test('the phone cut him off in the second round: there he goes on', () => {
  const o = open(), host = (o.sim.e as unknown as { pieceHost: Parameters<MonarchNights['resume']>[0] }).pieceHost;
  assert.equal(o.q.resume(host, [0]), false); assert.equal(o.q.resume(host, [9]), false); assert.equal(o.q.resume(host, [1]), true); o.sim.frame({}); assert.equal(o.q.round, 1);
});

test('the last picture: her book turns all her pages once, in 6 to 8 s, by itself; then she sleeps; a tap turns on, and never ends it; it comes in the last round only', () => {
  const o = open(); for (const r of [0, 1]) { o.q.now.book = 0; wins(o); assert.equal(o.q.round, r + 1); }
  const run = (tap: boolean) => { const q = o.q.now; q.m.mode = 'won'; q.m.perch ??= q.m.row.perches[0]; q.book = 0; (q as unknown as { over: number }).over = 0; let n = 0; for (; (q as unknown as { over: number }).over === 0 && n < 900; n++) { if (tap && n % 6 === 0) q.takesTap(); o.sim.frame({}); } return n / 30; };
  const slow = run(false), quick = run(true); assert.ok(slow > 6.5 && slow < 8 && quick > 1.4 && quick < slow - 2, `${slow} ${quick}`); assert.equal(o.e.fightWon, false);
});
test('her night is World 8\'s own (w8night), not the moonrise 8-2 plays before: one paints both, and joined they changed places (12-26)', () => {
  const { files, levels } = JSON.parse(readFileSync(new URL('./stageFiles.json', import.meta.url), 'utf8')) as { files: string[]; levels: Record<string, number[][]> }, skies = (id: string) => [...new Set(levels[id].flat().map((i) => files[i]).filter((f) => /w8(rise|night)-far/.test(f)))];
  assert.deepEqual(skies('8-10'), ['backdrops/w8night-far.webp']); assert.deepEqual(skies('8-2'), ['backdrops/w8rise-far.webp']);
  const art = readFileSync(new URL('./pictures/monarchArt.ts', import.meta.url), 'utf8'); assert.match(art, /wood\.sky\([^\n]*, true\);/); assert.match(art, /wood\.painted\(true\)/);
});
test('no clock behind her, as on 8-1 to 8-9: none for the level, none on the map; and three stars all the same, however long he sleeps', () => {
  assert.equal(LVL().untimed, true); assert.equal(LVL().timeLimit, 0); assert.ok(generateAllLevels().filter((l) => l.worldIndex === 8).every((l) => l.untimed && l.timeLimit === 0), 'all of World 8');
  for (const [hp, want] of [[5, 3], [3, 2]] as const) { const o = open('normal', new RealPlay('8-10', 1)); let stars = 0; (o.sim.e as unknown as { callbacks: { onVictory: (n: number) => void } }).callbacks.onVictory = (n) => { stars = n; }; for (let i = 0; i < 30 * 200; i++) o.sim.frame({}); wins(o); wins(o); o.p.hp = Math.round((hp / 5) * o.p.maxHp); wins(o); for (let i = 0; i < 30 * 40 && !stars; i++) o.sim.frame({}); assert.equal(stars, want, `${hp} of 5 hearts`); }
});
test('round one, up on the upper bough, where nobody can stand yet and no place of hers is over him: his thumb off, nothing breaks, she keeps coming, stays off him and takes no heart; down on the lower one again, she hangs herself up as ever', () => {
  const sim = new RealPlay('8-10', 1), q = (sim.e as unknown as { pieces: Array<{ kind: string }> }).pieces.find((k) => k.kind === 'monarch') as unknown as MonarchNights, R = q.m.row, up = R.boughs.find((b) => b.row === 1)!, low = R.boughs.find((b) => b.row === 0 && b.x1 - b.x0 > 700)!, x = (low.x0 + low.x1) / 2;
  sim.safe = false; for (let i = 0; i < 40; i++) sim.frame({}); const hp = sim.p.hp;
  assert.equal(q.m.take({ x, y: up.y, grounded: true } as Parameters<typeof q.m.take>[0]), null);
  sim.stand(x, up.y); for (let i = 0; i < 30 * 30; i++) sim.frame({});
  assert.equal(q.m.mode, 'comes'); assert.ok(Math.hypot(q.m.x - sim.p.x, q.m.y - sim.p.y + 45) <= 110, 'she is near'); assert.equal(sim.p.hp, hp);
  sim.stand(x, low.y); for (let i = 0; i < 30 * 6 && q.m.mode === 'comes'; i++) sim.frame({}); assert.ok(q.m.perch && ['settles', 'hangs'].includes(q.m.mode), q.m.mode); assert.equal(sim.p.hp, hp);
});
