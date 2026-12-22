// every stage's build with a page (headlessDom) or without: a hash of each part, flags, pieces, size
import { createHash } from 'node:crypto'; import fs from 'node:fs';
const [mode, ids, out, layouts] = process.argv.slice(2);
if (mode === 'page') await import('./src/game/headlessDom.ts');
const { generateAllLevels } = await import('./src/game/worldsData.ts'); const { generateStage, setLayoutVariant } = await import('./src/game/stageGenerator.ts'); const { withGoals } = await import('./src/game/goals.ts'); const { easyStage } = await import('./src/game/easyMode.ts');
const h = (o: unknown) => createHash('sha256').update(JSON.stringify(o) ?? '').digest('hex').slice(0, 12);
const all = generateAllLevels(); const res: any = {};
for (const id of ids === 'all' ? all.map((l) => l.id) : ids.split(',')) for (const s of ['normal', 'easy'] as const) for (const v of (layouts ?? 'null').split(',').map((q) => (q === 'null' ? null : Number(q)))) { const c = all.find((l) => l.id === id)!; try { setLayoutVariant(v as any); let st: any = withGoals(generateStage({ ...c, unlocked: true }, s)); if (s === 'easy') st = easyStage(st); setLayoutVariant(null); const parts: any = {}; for (const k of Object.keys(st)) if (k !== 'proto') parts[k] = h(st[k]); for (const k of Object.keys(st.proto ?? {})) parts['proto.' + k] = h(st.proto[k]);
  const f = (st.checkpoints ?? []).map((q: any) => Math.round(q.x)).sort((a: number, b: number) => a - b); const xs = [st.spawnX, ...f, st.exitTotemX]; let gap = 0; for (let i = 1; i < xs.length; i++) gap = Math.max(gap, Math.abs(xs[i] - xs[i - 1]));
  res[`${id} ${s} ${v}`] = { parts, flags: f.length, gap: Math.round(gap), plats: st.platforms.length, foes: st.enemies.length, picks: st.collectibles.length, vines: st.vines.length, w: st.config.levelWidth, H: st.config.levelHeight }; } catch (e) { res[`${id} ${s} ${v}`] = { threw: String(e).slice(0, 160) }; } }
fs.writeFileSync(out, JSON.stringify(res));
