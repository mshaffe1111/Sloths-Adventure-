import '/home/user/Sloths-Adventure-/src/game/headlessDom.ts';
import { scoreStage } from '/home/user/Sloths-Adventure-/tools/difficulty/score.ts';
for (const setting of ['normal', 'easy'] as const) for (const seed of [1, 2, 3]) {
  const r = scoreStage('3-1', setting, seed, new Map());
  const ds = r.challenges.filter((c) => c.kind === 'dark-stop'), dw = r.challenges.filter((c) => c.kind === 'dark-wait'), sp = r.challenges.filter((c) => /^spore cloud/.test(c.note));
  const f = (v: number[]) => v.length ? `${Math.min(...v).toFixed(2)}..${Math.max(...v).toFixed(2)}` : '-';
  console.log(`3-1 ${setting} ${seed}: ${r.minutes} min, bits ${r.bits}, points ${r.points}, mean ${r.mean}, peak ${r.peak}; dark-stop ${ds.length} (${f(ds.map((c) => c.bits))} bits, costs ${[...new Set(ds.map((c) => c.cost))]}), dark-wait ${dw.length} (${f(dw.map((c) => c.bits))}), spore ${sp.length} (${f(sp.map((c) => c.bits))}); count ${JSON.stringify(r.count)}`);
  if (seed === 1) for (const c of [...ds.slice(0, 4), ...dw, ...sp]) console.log(`     ${c.kind} x ${Math.round(c.x)} ${c.bits.toFixed(2)} bits ${c.cost}: ${c.note}`);
}
