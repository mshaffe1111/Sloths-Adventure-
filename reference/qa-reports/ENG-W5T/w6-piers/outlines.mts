import './src/game/headlessDom.ts';
import { createHash } from 'node:crypto';
const { generateAllLevels } = await import('./src/game/worldsData.ts'); const { RealPlay } = await import('./src/game/realPlay.ts'); const { setDifficulty } = await import('./src/game/difficulty.ts');
const PA: any = await import('./src/game/protoArt.ts'); const { paintedBank } = await import('./src/game/w1Pits.ts'); const { warmGround } = await import('./src/game/groundPaint.ts'); PA.protoArtReady();
for (const c of generateAllLevels()) for (const s of ['normal', 'easy'] as const) { setDifficulty(s); const e: any = new RealPlay(c.id, 1).e, w = +c.id.split('-')[0]; PA.setKitWorld(w); warmGround(w);
  const banks = e.platforms.filter((p: any) => (p.height >= 50 || p.soil) && paintedBank(p)), h = createHash('sha1'); let n = 0;
  for (const p of banks) { const o = PA.bankOpen(p, banks)?.open; if (!o) continue; n++; h.update(JSON.stringify([PA.soilOutline(w, p, o, p.y + 1200).pts, PA.pillarHold(w, p, o), PA.lipUnder(p, banks, true), PA.lipUnder(p, banks, false)])); }
  console.log(c.id, s, n, h.digest('hex').slice(0, 16)); }
