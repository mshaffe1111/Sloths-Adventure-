import './headlessDom.ts'; // (first: without a page the level list hands out stages nobody plays)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { animOf, ArrivalWarm, stageAnims, stageExtras } from './sheetWarm.ts';
import { trackAtlas, releaseSheets, releaseWorldArt } from './atlasLoader.ts';
import { HAND_STAGES } from './protoStage.ts';
import { buildProtoStage } from './oldStages.ts';
import { stageSheets } from './stageSheets.ts';
import { generateAllLevels } from './worldsData.ts';
import { generateStage, listedRoll, setLayoutVariant } from './stageGenerator.ts';
import { isKitSweeper } from './gen2/stillLay.ts';

// (QA's control-test logs, 2026-10-26/27: 'blank wait goldsnake / eagle / hero-vine / props2' as each first came on screen, on every
// phone, and freezes over 100 ms after a sheet arrived mid-stage)

const levels = generateAllLevels();
const sheetFile = (name: string) => existsSync(new URL(`../assets/enemies/${name}-anim.webp`, import.meta.url));

test("a snake asks for the golden snake's clips, a royal turtle the guard's, the rest their own", () => {
  assert.equal(animOf('snake'), 'goldsnake');
  assert.equal(animOf('turtle', true), 'guard');
  assert.equal(animOf('turtle'), 'turtle');
  for (const t of ['snake', 'turtle', 'boa', 'eagle', 'ocelot', 'jaguar']) assert.ok(sheetFile(animOf(t)), `${t}: ${animOf(t)}-anim.webp`);
});

test('every creature of every built World 1 stage is asked for as it starts, the eagle and the ring drops too', () => {
  // (rolls 1-6 of each hand-built one: the old control course's 40 mixes were the eagles and rings here until it was deleted, R-165.151;
  // and rolls 1-3 of each LISTED one on both settings, as the game builds it (stageGenerator.ts listedRoll): 1-7's eagles are the kit's
  // sweepers over its watched stretches, gen2/stillLay castWatches, since the hand-built 1-7 was deleted, BUILD-17)
  const stages = levels.filter((l) => l.worldIndex === 1 && HAND_STAGES[l.id]).flatMap((l) => [1, 2, 3, 4, 5, 6].map((v) => buildProtoStage(l, v, HAND_STAGES[l.id])));
  try {
    for (const l of levels.filter((x) => x.worldIndex === 1 && listedRoll(x))) {
      for (const v of [1, 2, 3]) {
        setLayoutVariant(v);
        for (const d of ['normal', 'easy'] as const) stages.push(generateStage(l, d) as unknown as (typeof stages)[number]);
      }
    }
  } finally {
    setLayoutVariant(null);
  }
  let eagles = 0;
  let rings = 0;
  for (const st of stages) {
    const asked = new Set(stageAnims(st));
    for (const e of st.enemies) assert.ok(asked.has(animOf(e.type, e.royal)), `${st.config?.id ?? ''} ${st.proto?.mix ?? ''}: ${e.type}`);
    if (st.proto?.watch?.length || st.enemies.some((e) => isKitSweeper(e))) {
      eagles++;
      assert.ok(asked.has('eagle'), `${st.proto?.mix ?? ''}: the eagle over the watched stretch`);
    }
    for (const w of st.proto?.ring?.waves ?? []) {
      rings++;
      for (const d of w) assert.ok(asked.has(animOf(d.kind)), `${st.proto?.mix ?? ''}: the ring's ${d.kind}`);
    }
    // nothing asked for by a name that has no sheet when its creature has one under another name (the old 'snake')
    assert.ok(!asked.has('snake'));
    // Pokey on a liana, and the bushes' sheet where there are bushes
    const x = stageExtras(st);
    if (st.vines.some((v) => v.vineType !== 'tree_climb' && !v.rope)) assert.ok(x.vine);
    if (st.proto?.bushes?.length) assert.ok(x.props2);
  }
  // (the ring drops left World 1 with the hand-built 1-9, BUILD-19 11-18 (1-9 is gen2's Boa's Branches): they are asked for wherever a
  //  hand-built stage still keeps a ring, rolls 1-3 of each, so the ring's sheets stay proven where the ring lives)
  const ringStages = levels.filter((l) => l.worldIndex !== 1 && HAND_STAGES[l.id] && buildProtoStage(l, 1, HAND_STAGES[l.id]).proto?.ring?.waves?.length);
  for (const st of ringStages.flatMap((l) => [1, 2, 3].map((v) => buildProtoStage(l, v, HAND_STAGES[l.id])))) {
    const asked = new Set(stageAnims(st));
    for (const w of st.proto?.ring?.waves ?? []) {
      rings++;
      for (const d of w) assert.ok(asked.has(animOf(d.kind)), `${st.config?.id ?? ''}: the ring's ${d.kind}`);
    }
  }
  assert.ok(eagles > 0 && rings > 0, `the stages held eagles (${eagles}) and rings (${rings})`);
});

/** just enough of an <img> for trackAtlas */
const fakeImage = () => ({ onload: null as null | (() => void), onerror: null as null | (() => void), src: '', naturalWidth: 2048, naturalHeight: 1024 }) as unknown as HTMLImageElement;

test('a sheet that arrives during play is drawn once the next frame, one a frame, and then never again', () => {
  releaseWorldArt();
  const a = fakeImage();
  const b = fakeImage();
  trackAtlas(a, 'a-anim.webp', () => {}, () => {}, () => {});
  trackAtlas(b, 'b-anim.webp', () => {}, () => {}, () => {});
  const warm = new ArrivalWarm(['a-anim.webp', 'b-anim.webp', 'a-anim.webp']);
  const draws: unknown[] = [];
  const ctx = { drawImage: (img: unknown) => draws.push(img), clearRect: () => {} } as unknown as CanvasRenderingContext2D;
  warm.frame(ctx);
  assert.equal(draws.length, 0, 'nothing has arrived yet');
  a.onload!.call(a, {} as Event);
  b.onload!.call(b, {} as Event);
  warm.frame(ctx);
  assert.deepEqual(draws, [a], 'one a frame');
  warm.frame(ctx);
  assert.deepEqual(draws, [a, b]);
  assert.equal(warm.waiting, 0);
  for (let i = 0; i < 5; i++) warm.frame(ctx);
  assert.equal(draws.length, 2, 'each only once');
  releaseWorldArt();
});

test('releaseSheets lets go of just the sheets named: each one forgets its picture, the rest stay', () => {
  releaseWorldArt();
  const gone: string[] = [];
  for (const u of ['x-anim.webp', 'y-anim.webp', 'z-anim.webp']) trackAtlas(fakeImage(), u, () => {}, () => {}, () => gone.push(u));
  assert.equal(releaseSheets(['y-anim.webp', 'nope.webp']), 1);
  assert.deepEqual(gone, ['y-anim.webp']);
  assert.equal(releaseWorldArt(), 2);
});

test('a creeper hung over a ledge\'s end is World 1\'s painted vine: its sheet is asked for with the stage\'s, not as he first sees it (7-7: 70 to 100 ms in the middle of play, and a plain stroke till it was in; ENG-LIGHT, 12-25)', () => {
  const st = (v: object) => ({ enemies: [], vines: [{ vineType: 'tree_climb', ...v }] });
  assert.equal(stageExtras(st({ hung: 640 })).vineRope, true);
  assert.equal(stageExtras(st({ hung: 0 })).vineRope, true, 'a ledge that ends at 0 too');
  assert.equal(stageExtras(st({})).vineRope, false, 'a stone climb asks for nothing');
});

test('and the level that has them says so by itself: 7-7, as it is built', async () => {
  const { RealPlay } = await import('./realPlay.ts');
  const vines = (new RealPlay('7-7', 1).e as unknown as { currentStage: { vines: Array<{ hung?: number }> } }).currentStage.vines;
  assert.ok(vines.some((v) => v.hung !== undefined)); assert.equal(stageExtras({ enemies: [], vines } as never).vineRope, true);
});
