/** a thumb that stays on the glass at the second flower for 10 s; and then takes the FIRST of the two flowers over the gap, the wrong one */
import { hand as good, ROADS } from './hand8.mjs';
export async function hand(o) { const { look, steer, page, flick } = o, t0 = Date.now();
  while (Date.now()-t0 < 20000) { const s = await look(); if (s.hang === 1) break; if (s.hang === 0) { await steer(0); await page.waitForTimeout(60); continue; } const p = ROADS.road.find((q) => q[0] === s.w && s.x >= q[1] && s.x < q[2]); if (p) { await steer(p[5]); if (p[6] && s.g) await flick(200); } await page.waitForTimeout(30); }
  await steer(1); await page.waitForTimeout(8500); console.log('rested', JSON.stringify(await look()).slice(0,140));
  ROADS.road.unshift(['dream', 4040, 4110, 1500, 1520, 1, 1]);
  const R = ROADS.road, back = setInterval(async () => { const s = await look().catch(() => null); if (s && s.doors === 6 && s.w === 'awake') { clearInterval(back); R.shift(); R.unshift(['awake', 3760, 3925, 1400, 1700, -1, 0], ['awake', 3715, 3760, 1400, 1700, -1, 1], ['awake', 3925, 4030, 1400, 1900, -1, 0]); } }, 200);
  await good({ ...o, max: 80000 }); clearInterval(back);
}
