/** the ledges that need Dot or the flower, tried from the top of the CLOTH before them: a run off its end, the second jump and the leaf at every moment. tops56.ts */
import '../../../../src/game/headlessDom.ts';
import { RealPlay } from '../../../../src/game/realPlay.ts';
import { setDifficulty } from '../../../../src/game/difficulty.ts';
import { MARKS_56, LEVEL_56 } from '../../../../src/game/direct/level56.ts';
for (const s of ['normal', 'easy'] as const) {
  setDifficulty(s); const M = MARKS_56[s], L = (LEVEL_56.layouts[0] as any)[s], floors = L.beats.flatMap((b: any) => b.floors ?? []).filter((q: any) => !q.thin);
  for (const c of M.cloths) {
    const led = floors.filter((q: any) => q.x0 > c.x1 && q.x0 - c.x1 < 700 && q.y < c.y - 180).sort((a: any, b: any) => a.x0 - b.x0)[0]; if (!led) continue;
    let ok = 0, n = 0, first = '';
    for (const off of [90, 50, 20, 4]) for (let gap = 6; gap <= 26; gap += 4) {
      const sim = new RealPlay('5-6', 1) as any; sim.stand(c.x1 - off - 190 < c.x0 + 20 ? c.x0 + 20 : c.x1 - off - 190, c.y - 72); let air = -1; n++;
      for (let i = 0; i < 170; i++) { const p = sim.p; if (air < 0 && p.x >= c.x1 - off && p.grounded) air = 0; const press = air === 0 || air === gap; sim.frame({ right: true, press, jump: air >= 0 }); if (air >= 0) air++; if (air > 6 && sim.p.grounded) break; }
      if (sim.p.grounded && sim.p.x > led.x0 - 25 && sim.p.y + sim.p.height < led.y + 60 && sim.p.y < c.y - 180) { ok++; first ||= `jump ${off} px before the end, second after ${gap} frames`; }
    }
    console.log(s, c.id, `ledge ${led.x0 - c.x1} px on, ${c.y - led.y} up:`, `${ok} of ${n} leaps make it`, first);
  }
}
