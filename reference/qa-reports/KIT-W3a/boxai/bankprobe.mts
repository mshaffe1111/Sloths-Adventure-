import '/home/user/Sloths-Adventure-/src/game/headlessDom.ts';
import { generateAllLevels } from '/home/user/Sloths-Adventure-/src/game/worldsData.ts';
import { generateStage, setLayoutVariant } from '/home/user/Sloths-Adventure-/src/game/stageGenerator.ts';
import { paintedBank } from '/home/user/Sloths-Adventure-/src/game/w1Pits.ts';
const cfg = generateAllLevels().find((l) => l.id === '3-1')!;
for (const v of [1, 2, 3]) {
  setLayoutVariant(v);
  const st = generateStage(cfg);
  const banks = st.platforms.filter(paintedBank);
  const tops = banks.filter((q) => !q.soil);
  const line = (x: number) => { let s = 0, w = 0; for (const q of tops) { const o = Math.min(x + 240, q.x + q.width) - Math.max(x - 240, q.x); if (o > 0) { s += q.y * o; w += o; } } return w ? s / w : NaN; };
  const dark = banks.filter((p) => p.y > line(p.x + p.width / 2) + 0.45 * 900);
  const byStyle = (a: typeof banks) => Object.entries(a.reduce((m, p) => { const k = `${p.style}|h${p.height}`; m[k] = (m[k] ?? 0) + 1; return m; }, {} as Record<string, number>)).map(([k, n]) => `${k} x${n}`).join(', ');
  console.log(`layout ${v} seed ${(st as any).gen2?.seed}: ${banks.length} painted banks (${byStyle(banks)}); ${dark.length} lie more than 0.45 view below their ground line (full dark): ${byStyle(dark)}; first such y ${Math.min(...dark.map((p) => p.y))}`);
}
