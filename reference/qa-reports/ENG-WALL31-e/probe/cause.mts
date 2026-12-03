// ENG-WALL31-e: the pieces near a run end as the stage is built (tree, stage, layout, setting, end x, y, window px): every non-decor piece
// whose span comes within the window of x and whose top lies within 40 px of y, with its rise over y. usage:
// npx tsx probe/cause.mts <tree> <stage> <layout> <normal|easy> <x> <y> <window>
import path from 'node:path';
const [ra, id, lay, d, xs, ys, ws] = process.argv.slice(2);
const T = path.resolve(ra), x = +xs, y = +ys, win = +ws;
await import(path.join(T, 'src/game/headlessDom.ts'));
const W = await import(path.join(T, 'src/game/worldsData.ts'));
const G = await import(path.join(T, 'src/game/stageGenerator.ts'));
const cfg = W.generateAllLevels().find((c: { id: string; secret?: boolean }) => c.id === id && !c.secret);
G.setLayoutVariant(+lay);
const st = G.generateStage({ ...cfg, unlocked: true }, d as 'normal' | 'easy');
for (const q of st.platforms as Array<{ x: number; y: number; width: number; height: number; type: string; decorative?: boolean }>) {
  if (q.decorative || q.x > x + win || q.x + q.width < x - win || Math.abs(q.y - y) > 40) continue;
  console.log(`${q.type} x ${Math.round(q.x)}-${Math.round(q.x + q.width)} @${Math.round(q.y)} h ${q.height} rise ${Math.round(y - q.y)}`);
}
console.log('EXIT 0');
