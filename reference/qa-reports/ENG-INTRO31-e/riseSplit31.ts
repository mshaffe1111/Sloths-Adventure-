// ENG-INTRO31-e step 0: SPLIT the capped and flush way-down trunks of the 3-1 draft BY DATA (raw seeds 1-24 x both settings): which
// riseRoomed call decided each one (before the lay, layCatches' first line; or after it, the stopVines site), and what capped it: the
// lay's own wood (tower.lay ids), a piece the lay later took out (c.into merges: not in the finished stage), or a section piece / storey
// still in the stage. Needs a SCRATCH tree (never the branch): f023b92cd + d's lidFacts31-scratch-lay-ids.diff + riseSplit31-scratch.diff
// (riseRoomed logs each decision to globalThis.__rr). Read-only. Run from that tree's root:
//   npx tsx reference/qa-reports/ENG-INTRO31-e/riseSplit31.ts
import '../../../src/game/headlessDom.ts';
import { readyDraft } from '../../../tools/engine/draft.ts';
import { generateAllLevels } from '../../../src/game/worldsData.ts';
import { buildGen2Stage } from '../../../src/game/gen2/pipeline.ts';
import { LISTED } from '../../../src/game/gen2/listed.ts';
import { TOWER } from '../../../src/game/gen2/tower.ts';
import type { Platform, Vine } from '../../../src/game/types.ts';

type E = { phase: string; id: number; x: number; floor: number; rise: number; outcome: string; cap: Array<{ id: number; x: number; w: number; y: number }> };
const G = globalThis as unknown as { __rr?: E[] };
const DRAFT = '3-1';
readyDraft(DRAFT);
const cfg = generateAllLevels().find((c) => c.id === DRAFT && !c.secret)!;
for (const d of ['normal', 'easy'] as const) {
  const tally = new Map<string, number>();
  const add = (k: string) => tally.set(k, (tally.get(k) ?? 0) + 1);
  let builds = 0;
  for (let seed = 1; seed <= 24; seed++) {
    G.__rr = [];
    const st = buildGen2Stage({ config: cfg, kit: LISTED[DRAFT].kit(), seed, difficulty: d }) as unknown as { platforms: Platform[]; vines: Vine[]; gen2: { errors?: string[]; tower?: { lay?: number[]; intro?: { vine: number } } } };
    const log = G.__rr! as Array<E & { n?: number; would?: number; risenIn?: number }>;
    // (the build lays many candidates (layStage runs, each opened by a RUN mark): judge the run whose decisions match the finished stage)
    const runs: Array<typeof log> = []; for (const e of log) { if (e.phase === 'RUN') runs.push([]); else runs[runs.length - 1]?.push(e); }
    const fits = (run: typeof log) => { const l = new Map<number, E>(); for (const e of run) if (!e.phase.startsWith('CALL')) l.set(e.id, e); return st.vines.every((v) => { const e = l.get(v.id); const fin = v.risen ? (v.risen >= TOWER.rise ? 'full' : 'capped') : 'flush'; return v.risen ? e?.outcome === fin && e.rise === v.risen : !e || e.outcome === 'flush'; }) && l.size > 0; };
    const pick = [...runs].reverse().find(fits);
    builds += runs.length;
    const mine = (pick ?? []).filter((e) => !e.phase.startsWith('CALL'));
    const calls = (pick ?? []).filter((e) => e.phase.startsWith('CALL')).map((e) => `${e.phase.slice(5)}(vines ${e.n}, would ${e.would}, already risen ${e.risenIn})`).join(' ');
    const lay = new Set(st.gen2.tower?.lay ?? []);
    const ids = new Map(st.platforms.map((q) => [q.id, q]));
    const last = new Map<number, E>(); for (const e of mine) last.set(e.id, e);
    const rows: string[] = [];
    for (const v of st.vines) {
      if (v.vineType !== 'tree_climb') continue;
      const e = last.get(v.id);
      const fin = v.risen ? (v.risen >= TOWER.rise ? 'full' : 'capped') : e ? 'flush' : '';
      if (!fin) continue;
      if (e && e.outcome !== fin) rows.push(`MISMATCH vine ${v.id} log ${e.outcome} final ${fin}`);
      const via = e ? e.phase : 'riseTrunks-other';
      let by = '-';
      if (fin !== 'full' && e) {
        const c = e.cap[0];
        by = !c ? 'none?' : lay.has(c.id) ? 'lay-own' : !ids.has(c.id) ? 'removed-later' : (() => { const q = ids.get(c.id)!; return Math.round(q.x) !== c.x || Math.round(q.width) !== c.w || Math.round(q.y) !== c.y ? 'section-grown' : 'section'; })();
      }
      add(`${fin} via ${via}${fin !== 'full' ? ` capped-by ${by}` : ''}`);
      if (fin !== 'full') rows.push(`  vine ${v.id} x ${Math.round(v.x)} floor ${e?.floor} ${fin} rise ${e?.rise} via ${via} by ${by} cap ${JSON.stringify(e?.cap)}`);
    }
    // (why riseTrunks rose nothing before the lay: each trunk the after call decided, its floor in the finished stage against the pre-lay
    //  snapshot the 'before' CALL mark carries: laid by the lay, a section piece the lay grew under the trunk, or there and unchanged; and
    //  whether the vine's own top moved during the lay)
    const pre = (pick ?? []).find((e) => e.phase === 'CALL:before') as unknown as { P?: Array<{ id: number; x: number; w: number; y: number }>; V?: Array<{ id: number; top: number }> } | undefined;
    for (const e of mine) {
      const v = st.vines.find((q) => q.id === e.id)!;
      const fy = e.floor;
      const fl = st.platforms.find((q) => q.type === 'solid' && Math.abs(q.y - fy) <= 2 && q.x + 6 < v.x && q.x + q.width - 6 > v.x);
      const was = fl && pre?.P?.find((q) => q.id === fl.id);
      const kind = !fl ? 'no-floor?' : lay.has(fl.id) ? 'floor laid by the lay' : !was ? 'floor new, not lay' : was.x !== Math.round(fl.x) || was.w !== Math.round(fl.width) || was.y !== Math.round(fl.y) ? 'section floor grown by the lay' : 'section floor unchanged';
      const vt = pre?.V?.find((q) => q.id === e.id)?.top;
      add(`WHY ${kind}${vt !== undefined && vt !== fy ? ' + vine top moved' : ''}`);
    }
    const tried = mine.map((e) => `${e.phase[0]}${e.id}:${e.outcome.slice(0, 2)}${e.rise}`).join(' ');
    console.log(`${d} seed ${seed}: runs ${runs.length}, matched ${pick ? 'yes' : 'NO'}; calls ${calls}; errors ${(st.gen2.errors ?? []).length}; intro ${st.gen2.tower?.intro ? `vine ${st.gen2.tower.intro.vine}` : 'NONE'}; lay ids ${lay.size}; decisions ${tried}`);
    for (const r of rows) console.log(r);
  }
  console.log(`TOTAL ${d}: ${[...tally].sort().map(([k, n]) => `${k}: ${n}`).join('; ')}; layStage runs in all ${builds}`);
}
