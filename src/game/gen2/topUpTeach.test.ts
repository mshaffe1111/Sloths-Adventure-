/**
 * R-165.638 (ENG-PLACE-b): where a top-up animal may stand. (1) Never from a teach line to what it teaches (level.md rule 6: nothing that
 * hurts in between): from the line to the later of 800 px on and the first animal standing on its own socket, capped at 2400 px. (2) Never
 * on a section's entry or exit bank while the section has a main piece that is neither (he lands and takes off there). A toy (the legs
 * kit's step run: entry bank 'a', middle floor 'b', exit bank 'c'; a teach tip brick), no stage id or seed in the engine.
 *   npx tsx --test src/game/gen2/topUpTeach.test.ts
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import '../headlessDom.ts';
import { buildGen2Stage } from './pipeline.ts';
import { mixKit, stepRun } from './toyLegs.ts';
import { towerCfg } from './toyTower.ts';
import type { SectionTemplate, WorldKit } from './types.ts';

const ID = '5-96';
const SEEDS = [1, 2, 3, 4, 5, 6, 7, 8];

/** the step run as a flow brick that asks nothing of its own sockets: every spider on it is a top-up */
const flowRun: SectionTemplate = {
  ...stepRun, id: 'legs-flow-run', name: 'flow run', jobs: ['flow'], content: 'ground', phases: ['ki', 'sho', 'ten', 'ketsu'], sockets: [],
  // (a middle floor wide enough to stand an animal clear of the jumps on and off it, and banks wider still: the top-up walks the widest
  //  pieces first, so before R-165.638 it stood on the banks)
  pieces: [{ ...stepRun.pieces[0], w: [560, 640] }, { ...stepRun.pieces[1], w: [420, 480] }, { ...stepRun.pieces[2], w: [560, 640] }],
};
/** a teach brick: the step run with Dot's teach line on its entry bank */
const teachRun: SectionTemplate = { ...flowRun, id: 'legs-teach-run', name: 'teach run', jobs: ['practise'], sockets: [{ id: 'tip', role: 'tip', on: 'a', t: 0.3, dn: 60, allow: ['spider'] }] };

const kitOf = (code: string, teach: boolean): WorldKit => {
  const k = mixKit(ID, code);
  const M = k.manifest;
  const sections = M.sections.filter((t) => !t.jobs?.some((j) => j === 'flow' || j === 'practise')).concat(teach ? [flowRun, teachRun] : [flowRun, { ...flowRun, id: 'legs-practise-run', name: 'practise run', jobs: ['practise'] }]);
  return { ...k, manifest: { ...M, sections, ...(teach ? { teachTips: ['spider'] } : {}) } };
};

const roll = (code: string, teach: boolean, seed: number, d: 'normal' | 'easy') => buildGen2Stage({ config: towerCfg(ID, 'sprint'), kit: kitOf(code, teach), seed, difficulty: d });

/** the main floors of a laid step run: its banks 'a' and 'c' at one height, its middle floor 'b' 50 px above them */
const floorsOf = (st: ReturnType<typeof roll>, x0: number, x1: number) => st.platforms.filter((p) => p.x >= x0 - 2 && p.x + p.width <= x1 + 2 && p.width >= 150);

test("a top-up never stands on a section's entry or exit bank while the section has a middle floor", () => {
  const bad: string[] = [];
  let tops = 0;
  for (const seed of SEEDS) for (const d of ['normal', 'easy'] as const) {
    const st = roll('A Pg&:&spider*3 R Pg&:&spider*3 R S E', false, seed, d);
    const secs = new Map(st.gen2.sections.map((s) => [s.uid, s]));
    for (const f of st.gen2.fills.filter((q) => q.role === 'enemy' && q.socket === 'topup')) {
      const sec = secs.get(f.section)!;
      if (!['legs-flow-run', 'legs-practise-run', 'legs-teach-run'].includes(sec.template)) continue;
      tops++;
      const floors = floorsOf(st, sec.x0, sec.x1);
      const middle = Math.min(...floors.map((p) => p.y));
      assert.equal(floors.filter((p) => p.y === middle).length, 1, `seed ${seed} ${d}: ${sec.uid} lays one middle floor`);
      if (f.y > middle + 20) bad.push(`seed ${seed} ${d}: top-up ${f.what} at x ${f.x} on a bank of ${sec.uid} (its middle floor stands at y ${middle})`);
    }
  }
  assert.ok(tops >= 16, `the toy stands top-up spiders on step runs (${tops})`);
  assert.deepEqual(bad, []);
});

test('a top-up never stands from a teach line to what it teaches (800 px on, or to the first socketed animal, capped at 2400)', () => {
  const bad: string[] = [];
  let lines = 0, tops = 0;
  for (const seed of SEEDS) for (const d of ['normal', 'easy'] as const) {
    const st = roll('A Pg&:&spider*3 R S E', true, seed, d);
    const teach = (st.proto?.hints ?? []).filter((h) => h.teach).map((h) => h.x);
    lines += teach.length;
    const socketed = st.gen2.fills.filter((q) => q.role === 'enemy' && q.socket !== 'topup' && q.what).map((q) => q.x);
    for (const f of st.gen2.fills.filter((q) => q.role === 'enemy' && q.socket === 'topup')) {
      tops++;
      for (const t of teach) {
        const next = Math.min(...socketed.filter((x) => x >= t));
        const end = Math.min(t + 2400, Math.max(t + 800, Number.isFinite(next) ? next : -Infinity));
        if (f.x >= t && f.x <= end) bad.push(`seed ${seed} ${d}: top-up ${f.what} ${f.x - t} px after the teach line at ${t}`);
      }
    }
  }
  assert.ok(lines >= 2 * SEEDS.length, `the toy says its teach line on every roll (${lines})`);
  assert.ok(tops >= 2 * SEEDS.length, `the toy stands top-up spiders (${tops})`);
  assert.deepEqual(bad, []);
});
