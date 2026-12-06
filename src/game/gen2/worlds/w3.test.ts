/**
 * World 3's gen2 kit (ENG-W3a, 11-23; gen2/worlds/w3.ts) and its first stage built on it, travelling DOWN: DRAFTED first (stageTable.ts
 * DRAFT_TABLE, the lead's ruling 11-23), LISTED since KIT-W3a box ah/ak (STAGE_TABLE '3-1' kit 'w3-31', stagePlan.ts travel 'down', the
 * hand-built 3-1 lifted from protoStage.ts HAND_STAGES). The kit's art is World 3's own from the inventory, in game and in scale with Pokey;
 * its cast rows are the creature kit's ocelot and jaguar; the game builds 3-1 (generateStage) going down, storey under storey, the shrine
 * on the grotto floor, every roll clean on both settings. (KIT-W3a-al: the draft-state pin moved to the listed row, its checks kept.)
 * Planted faults: reference/qa-reports/ENG-W3/planted-faults.py (each one turns a named test here red).
 */
import '../../headlessDom.ts';
import { byNumberCheck, rollByNumber } from '../../../../tools/engine/byNumber.ts';
import { buildListed, listedEntries } from '../../../../tools/engine/libstage.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { castDef } from '../../predators/registry.ts';
import { generateAllLevels } from '../../worldsData.ts';
import { generateStage, setLayoutVariant } from '../../stageGenerator.ts';
import { validateStage } from '../../levelCheck.ts';
import { footingsFor } from '../../terrain.ts';
import { MODEL_FAST, modelStage } from '../../stageTime.ts';
import { routeAt, towerHandOns, towerVineCuts } from '../tower.ts';
import type { Platform, Vine } from '../../types.ts';
import type { SectionTemplate } from '../types.ts';
import { buildGen2Stage } from '../pipeline.ts';
import { LISTED, playFinish } from '../listed.ts';
import { DRAFT_TABLE, STAGE_TABLE, draftRow, stageRow, type StageRow } from './stageTable.ts';
import { STAND_IN_31 } from './standIn31.ts';
import { HAND_STAGES } from '../../protoStage.ts';
import { W3_ART, W3_CAST, W3_LEVEL, w3Manifest } from './w3.ts';
import { BOUNCE_FRAMES } from '../../bounceAtlasData.ts';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..', '..', '..');
const DRAFT = '3-1';
// (3-1 is LISTED: this process builds it ROLL BY NUMBER, as its draft was built: tools/engine/byNumber.ts, KIT-W3a-al)
rollByNumber(DRAFT);
const SEEDS = [1, 2, 3, 4, 5, 6];
const BOTH = ['normal', 'easy'] as const;
/** how the engine draws World 3's pieces (terrain.ts footingsFor): its painted kit's bank and branch, the floor */
const W3_DRAWN = new Set(['ground', 'painted-bank', 'painted thin piece', 'step', 'pillar']);
/** World 3's bounce cap (w3.ts w3Cap; KIT-W3a): 70 px, its top 30 px up on the shelf it stands on, drawn by World 3's own plant
 *  (W3_ART.bounce, bounceArt.ts's atlas frame cap-w3; a world with no frame of its own would get World 1's mushroom) */
const W3_CAP = { w: 70, up: 30, art: 'bounce#cap-w3', frame: 'cap-w3' };
/** the shelf a World 3 cap stands on (none: p is no cap of the kit's) */
const capShelf = (p: Platform, all: readonly Platform[]) =>
  p.type === 'bouncy' && Math.round(p.width) === W3_CAP.w
    ? all.find((q) => q !== p && q.type !== 'bouncy' && Math.abs(q.y - (p.y + W3_CAP.up)) <= 1 && q.x <= p.x && q.x + q.width >= p.x + p.width)
    : undefined;
/** why piece p, drawn `drawn`, is not World 3's own kit (null: it is): its bank and branch, or its cap on its shelf in World 3's cap art */
function offKit(p: Platform, drawn: string, all: readonly Platform[], frames: Record<string, unknown> = BOUNCE_FRAMES): string | null {
  if (W3_DRAWN.has(drawn)) return null;
  if (drawn !== 'bounce') return `drawn as ${drawn}`;
  if (!(W3_ART.bounce as readonly string[]).includes(W3_CAP.art) || !frames[W3_CAP.frame]) return "drawn as a bounce with no World 3 cap art (World 1's mushroom)";
  return capShelf(p, all) ? null : `drawn as a bounce but no World 3 cap (${Math.round(p.width)} px, on no shelf ${W3_CAP.up} px under it)`;
}

test('the kit: every World 3 art row it names is in the World 3 inventory, in game, usable and in scale with Pokey (R-165.107)', () => {
  const inv = JSON.parse(fs.readFileSync(path.join(root, 'src/game/art/inventory/w3.json'), 'utf8')) as { cols: string[]; rows: unknown[][] };
  const rows = new Map(inv.rows.map((r) => { const o = Object.fromEntries(inv.cols.map((c, i) => [c, r[i]])) as { id: string; status: string; worlds: number[]; scale_ok: boolean | null }; return [o.id, o]; }));
  for (const [job, ids] of Object.entries(W3_ART)) for (const id of ids) {
    const r = rows.get(id);
    assert.ok(r, `${job}: ${id} is not in the World 3 inventory`);
    assert.ok(r.worlds.includes(3), `${job}: ${id} does not fit World 3`);
    assert.ok(r.status.startsWith('in game'), `${job}: ${id} is not drawn by the game (${r.status})`);
    assert.ok(!r.status.includes('needs fix'), `${job}: ${id} waits on a fix (${r.status})`);
    assert.notEqual(r.scale_ok, false, `${job}: ${id} is out of scale with Pokey`);
  }
});

test("the cast rows: World 3's ocelot and jaguar, each a creature kit animal (predators/world3.ts) with Worlds 6-8's body", () => {
  assert.deepEqual(W3_CAST.map((c) => c.enemy), ['ocelot', 'jaguar']);
  for (const c of W3_CAST) assert.ok(castDef(c.enemy, 3), `${c.enemy} has World 3's kit def (predators/world3.ts)`);
  assert.deepEqual(w3Manifest().creatures.map((c) => c.id), W3_CAST.map((c) => c.id));
  // (the way down casts none: no brick of it has an animal socket, so none is laid from the list. World 3's LEVEL bricks carry the
  //  ocelot's sockets (KIT-W3b, w3Level.test.ts) and are in the level stages' pools only: never 3-1's)
  assert.deepEqual(castLeaks(w3Manifest().sections), []);
  // (planted reds, the lead's ruling (a) on KIT-W3b box 1: an animal socket put on a tower brick, and a level brick let into 3-1's pool,
  //  each turn the scoped check red by name)
  const tower = w3Manifest().sections.find((q) => !W3_LEVEL.includes(q))!;
  const armed = { ...tower, sockets: [...tower.sockets, { id: 'ocelot', role: 'enemy' as const, on: tower.pieces[0].key, t: 0.5, allow: ['ocelot'] }] };
  assert.deepEqual(castLeaks([armed, ...W3_LEVEL]), [`${tower.id} has an animal socket`]);
  const loose = { ...W3_LEVEL[0], feel: [...(W3_LEVEL[0].feel ?? []), DRAFT] };
  assert.deepEqual(castLeaks([loose], [loose.id]), [`${loose.id} is in ${DRAFT}'s pool`]);
});

/** the way down's cast promise, scoped (KIT-W3b box 1, the lead's ruling (a)): no NON-level brick has an animal socket, and no level brick
 *  (they carry the ocelot by design) is in 3-1's pool. Returns each breach by name */
function castLeaks(sections: readonly SectionTemplate[], levelIds: readonly string[] = W3_LEVEL.map((q) => q.id)): string[] {
  const level = new Set(levelIds);
  const out: string[] = [];
  for (const q of sections) {
    if (!level.has(q.id)) { if (q.sockets.some((k) => k.role === 'enemy')) out.push(`${q.id} has an animal socket`); }
    else if (!q.feel?.length || q.feel.includes(DRAFT)) out.push(`${q.id} is in ${DRAFT}'s pool`);
  }
  return out;
}

test('the listed row: 3-1 listed on World 3\'s kit going down; the game reads it (LISTED, the plan travels down, the hand-built 3-1 lifted)', () => {
  // (3-1's row carries its own kit, World 3's with 3-1's graph over it (w3.ts kitLib31), since KIT-W3a box n, the lead's ruling (1),
  //  c9df31ba7; w3Row31.test holds the same. KIT-W3a-al: the draft pin {kit 'w3-31', travel 'down'} moved to the LISTED row it became:
  //  the kit on STAGE_TABLE, the travel on stagePlan.ts, read by the game's own level list, the draft row gone)
  assert.equal(stageRow(DRAFT)?.kit, 'w3-31', "3-1's listed row names its own kit");
  assert.equal(draftRow(DRAFT), undefined, 'a listed stage leaves DRAFT_TABLE');
  for (const id of Object.keys(DRAFT_TABLE)) assert.ok(!Object.hasOwn(STAGE_TABLE, id), `${id}: a listed stage leaves DRAFT_TABLE`);
  // (the game's 3-1 is gen2's, with no tool readying it: LISTED holds it from load, the hand-built shadow is gone, it travels down)
  assert.ok(Object.hasOwn(LISTED, DRAFT), 'LISTED holds 3-1');
  assert.ok(!Object.hasOwn(HAND_STAGES, DRAFT), 'the hand-built 3-1 is lifted');
  assert.equal(generateAllLevels().find((c) => c.id === DRAFT)?.travel, 'down', "the game's 3-1 travels down");
});

// (KIT-W3a-al) the roll-by-number switch and its PLANT: a listed stage's game build plays its list's seeds, or its stand-in while the list
// is away (seedList.ts playSeedFor), so in a unit test every layout number built the stand-in and 'every roll' checked one roll
test('3-1 rolls BY NUMBER in this process (tools/engine/byNumber.ts): layout numbers 1 and 2 build two rolls of their own, neither the stand-in; PLANTED: with its stand-in back, both build the stand-in', () => {
  byNumberCheck(DRAFT);
  const cfg = { ...generateAllLevels().find((c) => c.id === DRAFT && !c.secret)!, unlocked: true };
  const seedOf = (n: number) => { setLayoutVariant(n); try { return (generateStage(cfg, 'normal') as unknown as { gen2: { seed: number } }).gen2.seed; } finally { setLayoutVariant(null); } };
  // (a search roll records the seed its search kept, not the layout number: on fdec67a47 layout 1 keeps 16013227; the stand-in's own
  //  search, from seed 3, keeps 34703)
  const [one, two] = [seedOf(1), seedOf(2)];
  const row = STAGE_TABLE[DRAFT];
  (STAGE_TABLE as Record<string, StageRow>)[DRAFT] = { ...row, standIn: STAND_IN_31 };
  let planted: number[];
  try { planted = [seedOf(1), seedOf(2)]; } finally { (STAGE_TABLE as Record<string, StageRow>)[DRAFT] = row; }
  assert.notEqual(one, two, 'layouts 1 and 2 build two rolls');
  assert.equal(planted[0], planted[1], 'PLANT: with the stand-in back, layouts 1 and 2 build ONE roll (the trap this switch lifts)');
  for (const s of [one, two]) assert.notEqual(s, planted[0], 'by number, never the stand-in\'s roll');
});

// (listed: the game's own generateStage builds it on gen2, roll by number)
const built = new Map<string, ReturnType<typeof generateStage>>();
const draftBuilt = (seed: number, d: (typeof BOTH)[number]) => {
  const k = `${seed}:${d}`;
  if (!built.has(k)) {
    setLayoutVariant(seed);
    try { built.set(k, generateStage({ ...generateAllLevels().find((c) => c.id === DRAFT && !c.secret)!, unlocked: true }, d)); } finally { setLayoutVariant(null); }
  }
  return built.get(k)! as unknown as Built;
};
type Built = {
  platforms: Array<{ id: number; x: number; y: number; width: number; type: string; cut?: string }>; checkpoints?: Array<{ x: number; y: number }>; exitTotemX: number; exitTotemY: number; spawnY: number;
  config: { travel?: string }; gen2: { errors?: string[]; graph: { flow: string }; tower?: { route: Parameters<typeof routeAt>[0]; floorY: number } };
};
/** a roll PLAY PLAYS: the list's i-th entry, its proven plan replayed with the list's judge, its verdicts as the build made them, no fall-back
 *  to the search (tools/engine/libstage.ts buildListed). KIT-W3a-am, the lead's ruling (A)(i): for a listed stage the 'every roll' tests
 *  read the list's entries, both settings (raw seed 1 throws on Easy, R-165.668/669, the engine's: the list refuses it, Play never plays
 *  it); pins stay by number. Each bar is unchanged; only which rolls it reads moved. */
const raw = new Map<string, Built>();
const listedRaw = (i: number, d: (typeof BOTH)[number]): Built => {
  const k = `${i}:${d}`;
  if (!raw.has(k)) raw.set(k, buildListed(DRAFT, i, d) as Built);
  return raw.get(k)!;
};
/** the first n listed entries: [i, its seed] */
const listed = (n: number) => listedEntries(DRAFT, n).map((e) => [e.i, e.seed] as const);

test('the way DOWN: readied, the game builds 3-1 on gen2 storey under storey, the shrine on the grotto floor far below the start', () => {
  for (const d of BOTH) for (const seed of SEEDS) {
    const st = draftBuilt(seed, d);
    assert.equal(st.config.travel, 'down', `${d} ${seed}: the engine is told the way on is down`);
    assert.equal(st.gen2.graph.flow, 'down', `${d} ${seed}: laid down`);
    const T = st.gen2.tower!;
    assert.ok(T, `${d} ${seed}: laid as a tower`);
    assert.ok(st.exitTotemY - st.spawnY > 8 * 280, `${d} ${seed}: the shrine ${Math.round(st.exitTotemY - st.spawnY)} px under the start (8+ storeys)`);
    assert.ok(Math.abs(st.exitTotemY - T.floorY) <= 1, `${d} ${seed}: the shrine stands on the floor`);
    // (the route goes on down: each section's exit lower than or level with the one before)
    const legs = T.route.legs;
    for (let k = 1; k < legs.length; k++) assert.ok(legs[k].exit.y >= legs[k - 1].exit.y - 1, `${d} ${seed}: leg ${k} climbs back up`);
  }
});

test('every roll of the draft is clean on both settings (gen2 verdicts and levelCheck), two minutes or more for a quick player', () => {
  for (const d of BOTH) for (const [i, sd] of listed(SEEDS.length)) {
    const st = listedRaw(i, d); const seed = `listed ${i} (seed ${sd})`;
    assert.deepEqual(st.gen2.errors ?? [], [], `${d} ${seed}`);
    assert.deepEqual(validateStage(st as never).errors, [], `levelCheck ${d} ${seed}`);
    assert.ok(modelStage(st as never, MODEL_FAST).total >= 120, `${d} ${seed}: a quick player takes ${Math.round(modelStage(st as never, MODEL_FAST).total)} s`);
  }
});

test("the last flag is within 2000 px of way of the shrine, the floor's walk to it measured (tower.ts routeAt, down) and a spot", () => {
  // (24 rolls: the floor as a flag spot is wanted on about 1 in 12, seeds 17 and 22 when it was planted out)
  for (const d of BOTH) for (const [i, sd] of listed(24)) {
    const st = listedRaw(i, d); const seed = `listed ${i} (seed ${sd})`;
    assert.ok(!(st.gen2.errors ?? []).some((e) => e.startsWith('flags:')), `${d} ${seed}: ${(st.gen2.errors ?? []).find((e) => e.startsWith('flags:'))}`);
    const R = st.gen2.tower!.route;
    const at = (st.checkpoints ?? []).map((c) => routeAt(R, c.x, c.y));
    assert.ok(R.length - Math.max(...at) <= 2000, `${d} ${seed}: ${Math.round(R.length - Math.max(...at))} px`);
    assert.equal(Math.round(routeAt(R, st.exitTotemX, st.exitTotemY)), Math.round(R.length), `${d} ${seed}: the shrine is the route's end`);
  }
});

test('head room on the way down: no piece of 24 listed rolls (both settings) has wood across it less than his body over it, none refused for a blind drop (ENG-DOWNBOT)', () => {
  // (before ENG-DOWNBOT: 1,156 such pairs on 48 of 48 rolls: bridges run on 70 px under a shelf, catches 51-60 px over the next storey,
  //  a run-on across the whole tower; head room alone then refused 7 of 48 for blind drops of 301-382 px, so the catch search widened)
  for (const d of BOTH) for (const [i, sd] of listed(24)) {
    const st = listedRaw(i, d); const seed = `listed ${i} (seed ${sd})`;
    assert.ok(!(st.gen2.errors ?? []).some((e) => e.includes('blind drop')), `${d} ${seed}: ${(st.gen2.errors ?? []).find((e) => e.includes('blind drop'))}`);
    const P = st.platforms.filter((p) => p.type !== 'fragile' && p.type !== 'block' && p.y < st.gen2.tower!.floorY - 1);
    assert.deepEqual(headRoomHits(P as unknown as Platform[]), [], `${d} ${seed}`);
  }
});

/** each pair of pieces with wood across one less than his body over it (World 3's cap on its own shelf is stood on, never walked under) */
function headRoomHits(P: readonly Platform[]): string[] {
  const out: string[] = [];
  for (const a of P) for (const b of P) {
    const across = Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x), over = a.y - b.y;
    if (across > 30 && over > 1 && over < 84 && capShelf(b, P) !== a) out.push(`x ${a.x}-${a.x + a.width}, y ${a.y} lies ${over} px under x ${b.x}-${b.x + b.width}, y ${b.y}`);
  }
  return out;
}

test('PLANTED: head room knows only a World 3 cap on its own shelf: a 70 px piece of wood 30 px over a shelf, or a cap over another shelf, is caught', () => {
  const shelf = { id: 1, x: 300, y: 1000, width: 240, height: 20, type: 'solid' } as Platform;
  const cap = { id: 2, x: 460, y: 1000 - W3_CAP.up, width: W3_CAP.w, height: 20, type: 'bouncy' } as Platform;
  assert.deepEqual(headRoomHits([shelf, cap]), [], 'the cap on its shelf');
  assert.equal(headRoomHits([shelf, { ...cap, type: 'solid' } as Platform]).length, 1, 'wood 30 px over a shelf passes');
  const under = { ...shelf, id: 3, y: 1000 + 40 } as Platform;
  assert.equal(headRoomHits([shelf, cap, under]).length, 2, 'a shelf 40 px under the cap and its shelf passes');
});

test("a catch crosses a vine: going down no wood lies across a climb vine; the vine stops ON the catch, whose ends hand him on within TOWER.see (the lead's ruling (b), ENG-DOWNBOT)", () => {
  // (before: 247 vines cut on 24 of 24 rolls (seeds 1-12 x both): a turn's drop is 347-351 px, past TOWER.see, so a catch is owed under
  //  the end the turn's vine hangs from, and the catch, 173 px down and 180 px wide, lay across the vine)
  for (const d of BOTH) for (const [i, sd] of listed(12)) {
    const st = listedRaw(i, d); const seed = `listed ${i} (seed ${sd})`;
    const floorY = st.gen2.tower!.floorY;
    const { vines, platforms } = st as unknown as { vines: Vine[]; platforms: Platform[] };
    assert.deepEqual(towerVineCuts(vines, platforms), [], `${d} ${seed}`);
    assert.ok(!(st.gen2.errors ?? []).some((e) => e.includes('a catch crosses a vine') || e.includes('blind drop')), `${d} ${seed}: ${(st.gen2.errors ?? []).find((e) => e.includes('a catch crosses a vine') || e.includes('blind drop'))}`);
    // (every climb vine over the floor ends ON wood: he climbs down onto it, never off its foot into the air)
    for (const v of vines.filter((q) => q.vineType === 'tree_climb' && q.bottomY < floorY - 1)) {
      assert.ok(platforms.some((p) => p.type === 'solid' && Math.abs(p.y - v.bottomY) <= 2 && p.x - 2 < v.x && p.x + p.width + 2 > v.x), `${d} ${seed}: the vine at x ${v.x} (y ${v.topY}-${v.bottomY}) ends on no wood`);
    }
  }
});

test("a catch hands on to its storey: going down, a stopped vine's catch is never run on over ALL of its storey; off one of its ends he lands on that storey, so its leg is never skipped (the lead's ruling on LAY finding 2, ENG-DOWNBOT)", () => {
  // (before: 69 stopped turns on 33 of 48 rolls (seeds 1-24 x both) passed their storey, normal 1's catch 581-1280 at y 11711 among
  //  them (off it onto 11825, over the storey but beside it, then on to 12062, past its storey 729-1144 at y 11889); 11 of the 69 ran
  //  wall to wall, with no way off)
  for (const d of BOTH) for (const [i, sd] of listed(12)) {
    const st = listedRaw(i, d); const seed = `listed ${i} (seed ${sd})`;
    const T = st.gen2.tower as unknown as { turns: Array<{ x: number; from: number; to: number }>; width: number };
    assert.deepEqual(towerHandOns(T.turns, st.platforms as Platform[], T.width), [], `${d} ${seed}`);
  }
});

test("every piece of the draft is drawn by World 3's painted kit (terrain.ts footingsFor, world 3), none by World 1's cut art", () => {
  for (const d of BOTH) {
    const st = draftBuilt(1, d);
    const feet = footingsFor(st as never, 3);
    // (World 3's finish is its own and lays nothing yet: never World 1's cut art, squirrels or marks; read on the list's first entry)
    const r = listedRaw(0, d);
    // (the ONE piece World 3's finish adds, by name: 3-1's grotto mouth, data on its row filled into proto.w3decor after the finish
    //  (bea1966b, listed.ts withStartDecor; the lead's ruling 12-03, READY-31-a): taken off before the comparison, nothing else is)
    const fin = playFinish(LISTED[DRAFT], structuredClone(r), d) as typeof r & { proto?: Record<string, unknown> };
    const raw = r as typeof r & { proto?: Record<string, unknown> };
    if (fin.proto && 'w3decor' in fin.proto && !(raw.proto && 'w3decor' in raw.proto)) {
      delete fin.proto.w3decor;
      if (!raw.proto && !Object.keys(fin.proto).length) delete fin.proto;
    }
    assert.deepEqual(fin, structuredClone(r), `${d}: World 3's finish changed the roll (World 1's?)`);
    for (const p of st.platforms) {
      const f = feet.get(p.id);
      assert.ok(f, `${d}: piece ${p.id} at x ${Math.round(p.x)} y ${p.y} has a footing`);
      const off = offKit(p as Platform, f.drawn, st.platforms as unknown as Platform[]);
      assert.equal(off, null, `${d}: piece ${p.id} at x ${Math.round(p.x)} y ${p.y}: ${off}`);
      assert.equal(p.cut, undefined, `${d}: piece ${p.id} carries World 1's cut art`);
    }
  }
});

test("PLANTED: a piece drawn as a bounce that is no World 3 cap on its shelf, or a cap with no World 3 frame, is caught", () => {
  const st = draftBuilt(1, 'normal');
  const feet = footingsFor(st as never, 3);
  const all = st.platforms as unknown as Platform[];
  const caps = all.filter((p) => feet.get(p.id)?.drawn === 'bounce');
  assert.ok(caps.length > 0, "the roll lays World 3's cap (the plant needs one)");
  for (const p of caps) assert.equal(offKit(p, 'bounce', all), null, `cap ${p.id} is World 3's own`);
  // (a shelf typed bouncy: drawn as a bounce, no cap of the kit's)
  const shelf = all.find((p) => feet.get(p.id)?.drawn !== 'bounce' && p.width >= 140)!;
  const fake = { ...shelf, type: 'bouncy' } as Platform;
  assert.notEqual(offKit(fake, 'bounce', all.map((p) => (p === shelf ? fake : p))), null, 'a shelf drawn as a bounce passes');
  // (World 3's frame gone: the cap would be World 1's mushroom)
  const noW3 = Object.fromEntries(Object.entries(BOUNCE_FRAMES).filter(([k]) => k !== W3_CAP.frame));
  assert.notEqual(offKit(caps[0], 'bounce', all, noW3), null, 'a cap with no World 3 frame passes');
});
