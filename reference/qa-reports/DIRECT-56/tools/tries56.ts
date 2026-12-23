/** TRIES LOST (HARDER.txt): hearts lost, lives lost (falls), put-backs, per run and where: tries56.ts <setting> <bots,> <from-to>  (TOUCH=1: the phone's own input, the double, jump and glide known) */
import '../../../../src/game/headlessDom.ts';
import { MARKS_56 } from '../../../../src/game/direct/level56.ts';
const set = (process.argv[2] ?? 'normal') as 'normal' | 'easy', bots = (process.argv[3] ?? 'kid,adult').split(','), [a, b] = (process.argv[4] ?? '1-12').split('-').map(Number);
const { firstTimer } = await import('../../../../tools/inspect/firsttimer.ts');
const { CAST_BOTS } = await import('../../../../tools/inspect/castBots.ts');
const A = MARKS_56[set].at, name = (x: number) => (A.filter((q) => q.x <= x).pop() ?? A[0]).name.slice(0, 24);
for (const bot of bots) {
  const lost: number[] = [], where: Record<string, number> = {}, secs: number[] = [], bad: string[] = [], sits: number[] = [];
  for (let seed = a; seed <= b; seed++) {
    let n = 0, fellAt = -9, hp = -1, lives = -1, px = 0, py = 0, sit = 0, dozing = false, max = 0;
    const o: any = firstTimer('5-6', seed, (CAST_BOTS as any)[bot][set], { cap: 700, dotSetting: true, ...(process.env.TOUCH ? { realInput: true, knows: ['double', 'jump', 'glide'] } : {}), onFrame: (sim: any) => {
      const p = sim.p, l = sim.e.lives, d = !!sim.e.w5?.rude?.dozing;
      const at = (why: string) => { n++; const k = `${name(px)}: ${why}`; where[k] = (where[k] ?? 0) + 1; };
      if (lives >= 0 && l < lives) { at(`fell ${px.toFixed(0)}`); fellAt = sim.t; } else if (hp >= 0 && p.hp < hp) { const w = py > 1160; at(w ? 'fell' : 'tea'); if (w) fellAt = sim.t; }
      else if (sim.t > 1 && px - p.x > 60 && sim.t - fellAt > 3) { at('put back'); fellAt = sim.t; }
      if (d && !dozing) { sit++; const v = sim.e.w5.rude.view, k = `${name(p.x)}: sat +${Math.round((p.x - (A.filter((q) => q.x <= p.x).pop() ?? A[0]).x) / 20) * 20}${v.under >= 0 ? ' under' : ''}`; where[k] = (where[k] ?? 0) + 1; }
      dozing = d; hp = p.hp; lives = l; px = p.x; py = p.y; max = Math.max(max, p.x);
    } });
    lost.push(n); secs.push(o.time ?? o.seconds ?? 0); sits.push(sit);
    if (o.end !== 'shrine' || o.rescues) bad.push(`${seed}:${o.end}:${o.rescues}${JSON.stringify(o.rescueAt ?? o.rescuedAt ?? o.stuck ?? Object.keys(o)).slice(0, 200)}@${max.toFixed(0)}`);
  }
  const med = (q: number[]) => [...q].sort((x, y) => x - y)[Math.floor((q.length - 1) / 2)];
  console.log(`${set} ${bot}: tries lost median ${med(lost)} [${lost}] sits [${sits}] seconds ${med(secs)} bad ${bad.length} ${bad.join(' ')}\n   ${Object.entries(where).sort((x, y) => y[1] - x[1]).map(([k, v]) => `${k} ${v}`).join(' | ')}`);
}
