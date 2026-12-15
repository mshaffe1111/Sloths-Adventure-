// ENG-ROUTE job 2 probe (a designer sim): libstage.test 308 (3-1 search seed 2) and finishProbe.test 212 (3-1 search seed 3 on the kit
// before beat 2's stone floor): what the list's own search lays on THIS tree's route, its verdict, its quiet line and the moves there.
//   npx tsx reference/specs/sims/quiet31.ts [dumpDir] [readDir]   (dump: write each played stage as JSON; read: judge stages dumped elsewhere)
import '../../../src/game/headlessDom.ts';
import fs from 'node:fs';
import { buildGen2Stage } from '../../../src/game/gen2/pipeline.ts';
import { listedStage, playFinish } from '../../../src/game/gen2/listed.ts';
import { generateAllLevels } from '../../../src/game/worldsData.ts';
import { QUIET_MAX } from '../../../src/game/gen2/seedList.ts';
import { listJudge, quietOf } from '../../../tools/engine/listRules.ts';
import { rollSeed } from '../../../tools/engine/libstage.ts';
import { kitLib31, w3TwoRoots } from '../../../src/game/gen2/worlds/w3.ts';
import { pickRoute } from '../../../tools/inspect/eraRoll.ts';
import { deadTime, NORMAL_GAP } from '../../../tools/inspect/analyze.ts';
import { withGoals } from '../../../src/game/goals.ts';
import type { WorldKit } from '../../../src/game/gen2/types.ts';
const [dump, read] = process.argv.slice(2);
const ID = '3-1', row = listedStage(ID)!, cfg = generateAllLevels().find((l) => l.id === ID)!;
const kitBefore = (): WorldKit => { const k = kitLib31(); return { ...k, manifest: { ...k.manifest, sections: k.manifest.sections.map((t) => (t.id === w3TwoRoots.id ? { ...w3TwoRoots, window: t.window } : t)) } }; };
const worst = (st: any, tag: string) => {
  const q = quietOf(cfg, st);
  const R = pickRoute(cfg.objectiveType, withGoals({ ...st }) as never).used;
  const dn = deadTime(R.br.beats, R.br.total, NORMAL_GAP, R.samples);
  // (the stretch the quiet line reads: the one whose middle quietOf names, before the goal)
  const d = [...dn.list].filter((z: any) => Math.min(z.x0, z.x1) <= q.x && Math.max(z.x0, z.x1) >= q.x).sort((a: any, b: any) => b.counted - a.counted)[0] ?? dn.list[0];
  const lo = Math.min(d.x0, d.x1) - 120, hi = Math.max(d.x0, d.x1) + 120;
  console.log(`${tag}: quiet ${q.quiet} s at x ${Math.round(q.x)}; worst stretch ${d.counted.toFixed(1)} s x ${Math.round(d.x0)}-${Math.round(d.x1)}`);
  console.log('   moves:', R.route.segs.filter((g: any) => Math.max(g.x0, g.x1) >= lo && Math.min(g.x0, g.x1) <= hi).map((g: any) => `${g.kind} ${Math.round(g.x0)},${g.y0}->${Math.round(g.x1)},${g.y1}`).join(' | '));
  console.log('   beats:', R.br.beats.filter((b: any) => b.x >= lo && b.x <= hi).map((b: any) => `${b.letter}@${Math.round(b.x)} ${b.what}`).join(' | '));
};
if (read) {
  for (const f of fs.readdirSync(read).filter((x) => x.endsWith('.json'))) worst(JSON.parse(fs.readFileSync(`${read}/${f}`, 'utf8')), `read ${f}`);
} else {
  const also = listJudge(cfg, (st, d) => playFinish(row, st, d), QUIET_MAX, kitBefore);
  const n = buildGen2Stage({ config: cfg, kit: kitBefore(), seed: 3, difficulty: 'normal', also });
  console.log(`212 (seed 3, kit before): laid ${n.gen2.seed}; errors ${JSON.stringify(n.gen2.errors ?? [])}`);
  const p212 = playFinish(row, structuredClone(n), 'normal');
  worst(p212, '212 played');
  const rows = rollSeed(ID, 2);
  console.log(`308 (seed 2): ${rows.map((r) => `${r.d} clean ${r.clean}${r.list ? ' REFUSED by ' + r.list.by + ': ' + r.list.lines.join('; ') : ''}`).join(' / ')}`);
  const n2 = buildGen2Stage({ config: cfg, kit: row.kit(), seed: 2, difficulty: 'normal', also: listJudge(cfg, (st, d) => playFinish(row, st, d), QUIET_MAX, row.kit) });
  console.log(`308: the search lays ${n2.gen2.seed}; errors ${JSON.stringify(n2.gen2.errors ?? [])}`);
  const p308 = playFinish(row, structuredClone(n2), 'normal');
  worst(p308, '308 played');
  if (dump) { fs.mkdirSync(dump, { recursive: true }); fs.writeFileSync(`${dump}/s212.json`, JSON.stringify(p212)); fs.writeFileSync(`${dump}/s308.json`, JSON.stringify(p308)); }
}
