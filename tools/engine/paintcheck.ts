// R-165.292 gate: no block whose style has a painter draws through code terrain because of its size (tools/engine/paintFall.ts).
// Every stage, both settings: a stage with a proven seed list is built on EVERY listed seed (the seeds Play draws), every other stage on
// layouts 1..--layouts (16, lockall's). The paint state is set as engine.ts sets it for a stage (kit world, ground look, bough joins,
// paint on unless the kit is off), with every art sheet loaded: the game's picture once its sheets are in (a stand-in while a sheet loads
// is not what this gate judges).
//   npx tsx tools/engine/paintcheck.ts                          sweep; exit 1 on any breach
//   npx tsx tools/engine/paintcheck.ts --stages 1-7,5-1 --layouts 4 --unpainted --known   a few stages; list the unpainted and known
//   npx tsx tools/engine/paintcheck.ts --fixture 7-52            a level that is still a toy (both settings)
//   npx tsx tools/engine/paintcheck.ts --part 0/3                one of three shares (CI; 0-based, 0/3..2/3; a part, run or stage
//   with 0 builds FAILS, R-165.330: a gate never passes having checked nothing)
// Breaches there the day the gate started are on paintcheck.known.json (shrink-only, law 5; R-165.292's owner: the lead).
// Also (R-165.441, paintFall.ts soilOvers): a painted bank's top, or the room for him over it, under a LATER-painted bank's soil (what
// drawGround paints: protoArt.ts groundSoil). No known list: it started at 0 with its fix, and every breach fails.
// Prints every breach: stage, setting, seed, x, style, size, what it draws as and the heights its painter draws.
// Also (R-165.434, tools/engine/sideWall.ts): a solid Pokey meets SIDE-ON that the painted ground paints as bank soil, the backdrop's
// look (an invisible wall: 2-6's soft-pit faces, b6a35d7e8). No known list: it started at 0 on main, and every breach fails.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import '../../src/game/headlessDom.ts';

// (every sheet "arrives" the moment it is asked for: the painters decide as they do once the art is in. Set before the game loads.)
(globalThis as Record<string, unknown>).Image = class {
  onload: null | (() => void) = null;
  onerror: null | (() => void) = null;
  width = 1; height = 1; naturalWidth = 1; naturalHeight = 1; complete = true;
  set src(_u: string) { this.onload?.(); }
  // (decoded at once, not on a later tick: the sweep builds and judges in one synchronous pass)
  decode() { return { then: (ok: () => void) => ok() }; }
};

const { generateAllLevels } = await import('../../src/game/worldsData.ts');
const { THORNBARK_LEVEL } = await import('../../src/game/secret.ts');
const { generateStage, setLayoutVariant } = await import('../../src/game/stageGenerator.ts');
const { easyStage } = await import('../../src/game/easyMode.ts');
const { withGoals } = await import('../../src/game/goals.ts');
const { loadSeedList, provenSeeds } = await import('../../src/game/gen2/seedList.ts');
const { PROVEN_INDEX } = await import('../../src/game/gen2/provenIndex.ts');
const { soilOvers, soilShorts, depthSteps, DEPTH_STEP_MAX } = await import('./paintFall.ts');
const { setGroundStacks } = await import('../../src/game/protoArt.ts');
const { stackZonesOf } = await import('../../src/game/groundStack.ts');
const { stagePaintInput } = await import('./paintStage.ts');
const { paintFalls } = await import('./paintFall.ts');
const { unwalled } = await import('../../src/game/courtWall.ts');
const { drawnIn, sideWalls } = await import('./sideWall.ts');

const arg = (k: string) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : undefined; };
const N = Number(arg('--layouts') ?? 16);
const only = arg('--stages')?.split(',');
const showUnpainted = process.argv.includes('--unpainted');
// (--part i/n: the i-th of n shares of the stages, for CI's parallel steps; a stage is in share (its index mod n))
// (R-165.330: a part is 0-based, 0..n-1; '--part 3/3' once checked no stage and PASSED. A part out of range, a part or a stage with 0
// builds FAILS: a gate never passes having checked nothing. Every part's stage count is printed, so an empty share shows.)
const [partI, partN] = (arg('--part') ?? '0/1').split('/').map(Number);
if (!Number.isInteger(partI) || !Number.isInteger(partN) || partN < 1 || partI < 0 || partI >= partN) {
  console.log(`paintcheck: FAIL, --part ${arg('--part')} is not a part: parts are 0-based, 0/${partN} .. ${partN - 1}/${partN} (R-165.330)`);
  process.exit(1);
}
// (--fixture 7-52: a level that is still a toy, judged by the same rules before it is registered: generateAllLevels does not know it)
// (a name no toy has fails, and so does none at all: threadFixtureLevel makes World 3's first toy of it, and that one passed in its place. REL-52, 12-23)
const toys = process.argv.includes('--fixture') ? (arg('--fixture') ?? '').split(',') : undefined;
const { buildThreadFixtureStage, threadFixtureLevel, toyLayoutOf } = await import('../../src/game/threadFixtureStage.ts');
const all = toys ? toys.filter((id) => toyLayoutOf(id)).map((id) => threadFixtureLevel(id)) : [...generateAllLevels(), THORNBARK_LEVEL].filter((c) => !only || only.includes(c.id));
const levels = all.filter((_, i) => i % partN === partI);
const shares = Array.from({ length: partN }, (_, k) => all.filter((_, i) => i % partN === k).length);
console.log(`paintcheck: stages per part ${shares.map((n, k) => `${k}/${partN}: ${n}`).join(', ')}; this run part ${partI}/${partN}`);
const listed = new Set(Object.keys(PROVEN_INDEX));
// the breaches already there the day the gate started (law 5): shrink-only. One id per stage, style, height and code look; a breach not
// on it fails; on a sweep of a part on the full 16 layouts (no --stages), an id of that part's stages no build shows any more fails too (fixed: take it off)
const KNOWN_FILE = path.join(path.dirname(fileURLToPath(import.meta.url)), 'paintcheck.known.json');
const knownJson = JSON.parse(fs.readFileSync(KNOWN_FILE, 'utf8')) as { known: string[] };
const known = new Set(knownJson.known);
// (R-165.487: the depth steps there the day 2-6 landed with the depthSteps gate, all 2-7's, the lead's ruling 11-26: shrink-only, one
// entry per stage, setting, seed, strip and bank, with its jump; a step known only at or under its listed jump: a step that grew fails.
// knowncheck.mjs fails an added entry; this gate fails a listed one a whole sweep no longer shows)
const DEPTH_FILE = path.join(path.dirname(fileURLToPath(import.meta.url)), 'depthSteps.known.json');
const depthJson = JSON.parse(fs.readFileSync(DEPTH_FILE, 'utf8')) as { defect: string; known: Array<{ id: string; jump: number }> };
const depthKnown = new Map(depthJson.known.map((k) => [k.id, k.jump]));
const depthSeen = new Map<string, number>();
// (a sweep of its part's stages on the full 16 layouts judges the list for those stages: an id no build of them shows any more is stale)
const whole = !only && !toys && N === 16;
const mine = new Set(levels.map((c) => c.id));
const idOf = (stage: string, b: { style: string; h: number; drawn: string }) => `${stage}|${b.style}|h${b.h}|${b.drawn}`;

let builds = 0;
const newLines: string[] = [];
const seen = new Map<string, string>();
const byStage = new Map<string, { builds: number; hit: number; ids: Set<string> }>();
const unpaintedSeen = new Map<string, string>();
const cache = new Map<string, Map<string, number[]>>();
for (const c of levels) {
  const hasList = listed.has(c.id) && (await loadSeedList(c.id));
  const seeds = hasList ? provenSeeds(c.id) : [];
  // (a listed stage's Play: layout n draws the list's (n mod length)-th seed, seedList.ts provenSeedFor; so 0..length-1 is every seed)
  const runs = toys ? [{ v: 1, seed: 1 }] : hasList ? seeds.map((s, i) => ({ v: i, seed: s })) : Array.from({ length: N }, (_, i) => ({ v: i + 1, seed: i + 1 }));
  const row = { builds: 0, hit: 0, ids: new Set<string>() };
  byStage.set(c.id, row);
  for (const setting of ['normal', 'easy'] as const) for (const { v, seed: asked } of runs) {
    setLayoutVariant(v);
    let st: ReturnType<typeof generateStage>;
    try { if (toys) st = buildThreadFixtureStage(c, setting) as typeof st; else st = setting === 'easy' ? easyStage(withGoals(generateStage({ ...c, unlocked: true }, 'easy'))) : withGoals(generateStage({ ...c, unlocked: true }, 'normal')); }
    catch (e) { newLines.push(`${c.id} ${setting} seed ${asked}: BUILD FAILED ${(e as Error).message.slice(0, 100)}`); setLayoutVariant(null); continue; }
    setLayoutVariant(null);
    // (labelled by what the game BUILT, D62: the gen2 seed the stage carries, else the layout asked for)
    const g2 = st as { gen2?: { seed?: number }; proto?: { gen2?: { seed?: number } } };
    const seed = (g2.gen2 ?? g2.proto?.gen2)?.seed ?? `layout ${asked}`;
    builds++; row.builds++;
    const inp = stagePaintInput(st, c);
    if (!inp) continue;
    const ck = `${c.worldIndex}|${inp.key}`;
    if (!cache.has(ck)) cache.set(ck, new Map());
    // (what is laid in old court stone is its own piece's to draw, courtWall.ts unwalled: the ground's painter never sees it, nor does the plain drawing, engine.ts paintedPlats)
    const r = paintFalls(unwalled(st.platforms), inp.f, cache.get(ck)!);
    if (r.breaches.length) row.hit++;
    for (const b of r.breaches) {
      const id = idOf(c.id, b);
      row.ids.add(id);
      const line = `${c.id} ${setting} seed ${seed} x ${b.x}: '${b.style}' ${b.type} ${b.w}x${b.h} draws as code '${b.drawn}'; its painter draws h ${b.painter} (nearest ${b.nearest})`;
      if (!seen.has(id)) seen.set(id, line);
      if (!known.has(id)) newLines.push(line);
    }
    // (R-165.434: a side-on wall painted as backdrop soil, tools/engine/sideWall.ts. No known list: main had 0 the day it started,
    // so every one fails)
    // (nor one a tower's own painter draws in every view it is seen in, waysArt.ts towerPaints: 7-8)
    for (const w of sideWalls(st.platforms, inp.f, drawnIn(st.ways))) {
      row.hit++;
      newLines.push(`${c.id} ${setting} seed ${seed} x ${w.x} y ${w.y}: SIDE-ON WALL '${w.style}' ${w.w}x${w.h}, its ${w.side} side open ${w.open} px: ${w.why} (R-165.434)`);
    }
    for (const u of r.unpainted) unpaintedSeen.set(`${c.id} '${u.style}' h${u.h} -> ${u.drawn}`, `${setting} seed ${seed} x ${u.x}`);
    // (R-165.441: a top under a later bank's soil, paintFall.ts soilOvers; a bough stage's ground is its bough, drawBoughGround)
    // (a stage whose lay stacks a leg under another, 2-7: its ceilings set exactly as engine.ts sets them at the stage's start, so the soil
    // judged is the soil drawn, clipped at each ceiling; D136)
    const g2s = st as { gen2?: { tower?: { legs?: Array<{ travel: string; x0: number; x1: number; y0: number; y1: number }> } }; rivers?: ReadonlyArray<{ x0: number; x1: number; surfaceY: number }> };
    setGroundStacks(stackZonesOf(g2s.gen2?.tower?.legs), g2s.rivers);
    if (st.groundLook !== 'bough') for (const s of soilShorts(st.platforms)) {
      row.hit++;
      newLines.push(`${c.id} ${setting} seed ${seed} x ${s.bank.x}: SOIL SHORT OF ITS CEILING: bank #${s.bank.id} (x ${s.bank.x}-${s.bank.x + s.bank.w} y ${s.bank.y} h ${s.bank.h})'s soil stops up to ${s.gap} units over the stacked leg's ceiling under it, across ${s.short} units: the backdrop between (R-165.441, INT-R5d)`);
    }
    if (st.groundLook !== 'bough') for (const o of soilOvers(st.platforms)) {
      row.hit++;
      newLines.push(`${c.id} ${setting} seed ${seed} x ${o.under.x}: SOIL OVER A TOP: bank #${o.over.id} (x ${o.over.x}-${o.over.x + o.over.w} y ${o.over.y} h ${o.over.h})'s soil covers ${o.covered} units of bank #${o.under.id}'s top (x ${o.under.x}-${o.under.x + o.under.w} y ${o.under.y}), ${o.gap} under it (R-165.441)`);
    }
    // (R-165.451: a straight-sided block in a bank's soil, the darkening's bands as the square painter draws them (paintFall.ts
    // depthSteps), read with the ground stacks set above as the engine sets them (D136). Known: depthSteps.known.json, R-165.487, above)
    if (st.groundLook !== 'bough') for (const d of depthSteps(st.platforms)) {
      const did = `${c.id}|${setting}|seed ${seed}|x ${d.x}|bank ${d.bank}`;
      depthSeen.set(did, Math.max(depthSeen.get(did) ?? 0, d.jump));
      if ((depthKnown.get(did) ?? -1) >= d.jump) continue;
      row.hit++;
      newLines.push(`${c.id} ${setting} seed ${seed} x ${d.x} y ${d.y}: DEPTH STEP: the soil's darkening starts ${d.jump} px apart either side of x ${d.x} under bank ${d.bank}, a straight-sided block (over ${DEPTH_STEP_MAX}; R-165.451)`);
    }
  }
  process.stderr.write(`${c.id} `);
}
process.stderr.write('\n');
if (process.argv.includes('--write-depth-known')) {
  // (seeded once, the day 2-6 landed with the gate (R-165.487); then it only shrinks: this keeps the other stages' entries)
  const keep = depthJson.known.filter((k) => !mine.has(k.id.split('|')[0]));
  const known = [...keep, ...[...depthSeen].map(([id, jump]) => ({ id, jump }))].sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  fs.writeFileSync(DEPTH_FILE, JSON.stringify({ ...depthJson, known }, null, 1) + '\n');
  console.log(`paintcheck: wrote ${depthSeen.size} depth-step entries`);
}
if (process.argv.includes('--write-known')) {
  // (writes this run's ids for its stages, keeping the other stages' ids: a list is seeded once, the day the gate starts, then only shrinks)
  const keep = knownJson.known.filter((k) => !mine.has(k.split('|')[0]));
  fs.writeFileSync(KNOWN_FILE, JSON.stringify({ ...knownJson, known: [...new Set([...keep, ...seen.keys()])].sort() }, null, 1) + '\n');
  console.log(`paintcheck: wrote ${seen.size} known ids`);
  process.exit(0);
}
console.log(`paintcheck: ${builds} builds of ${levels.length} stages${partN > 1 ? ` (part ${partI}/${partN})` : ''} (listed stages on every listed seed, the rest on layouts 1-${N}), both settings`);
for (const [id, r] of byStage) if (r.hit) console.log(`  ${id}: ${r.hit}/${r.builds} builds breach (${[...r.ids].filter((k) => known.has(k)).length} known ids, ${[...r.ids].filter((k) => !known.has(k)).length} new)`);
const stale = whole ? [...known].filter((k) => mine.has(k.split('|')[0]) && !seen.has(k)) : [];
const depthStale = whole ? [...depthKnown.keys()].filter((k) => mine.has(k.split('|')[0]) && !depthSeen.has(k)) : [];
if (showUnpainted) {
  console.log(`\nunpainted (no painter at any height in that stage: not a breach, missing art for Content): ${unpaintedSeen.size}`);
  for (const [k, at] of unpaintedSeen) console.log(`  ${k} (first: ${at})`);
}
if (process.argv.includes('--known')) for (const [id, l] of seen) if (known.has(id)) console.log(`  known: ${l}`);
for (const l of newLines) console.log(`NEW: ${l}`);
for (const k of stale) console.log(`FIXED, still listed (take it off ${path.basename(KNOWN_FILE)}): ${k}`);
for (const k of depthStale) console.log(`FIXED, still listed (take it off ${path.basename(DEPTH_FILE)}): ${k}`);
const unbuilt = [...byStage].filter(([, r]) => r.builds === 0).map(([id]) => id);
const missing = (toys ?? only ?? []).filter((id) => !all.some((c) => c.id === id));
for (const id of unbuilt) console.log(`EMPTY: ${id} had 0 builds (an empty seed list?): checked nothing`);
for (const id of missing) console.log(toys ? `EMPTY: --fixture '${id}' is no toy laid here (threadFixtureStage.ts TOYS): checked nothing` : `EMPTY: --stages ${id} is no stage: checked nothing`);
const empty = builds === 0 || unbuilt.length > 0 || missing.length > 0;
const breach = newLines.length + stale.length + depthStale.length;
if (empty) console.log(`paintcheck: FAIL, checked nothing: ${builds} builds of ${levels.length} stages, ${unbuilt.length} stages with 0 builds, ${missing.length} ${toys ? '--fixture names that are no toy' : '--stages ids that are no stage'} (R-165.330)`);
if (breach) console.log(`paintcheck: FAIL, ${newLines.length} new breach lines, ${stale.length + depthStale.length} fixed ids still listed`);
if (!empty && !breach) console.log(`paintcheck: PASS, no new painted style falls through to code terrain (${[...seen.keys()].filter((k) => known.has(k)).length} known ids seen, R-165.292; ${[...depthSeen.keys()].filter((k) => depthKnown.has(k)).length} known depth steps seen, R-165.487)`);
process.exit(empty || breach ? 1 : 0);
