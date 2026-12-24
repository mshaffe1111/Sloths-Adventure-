/** which hop of the two bough runs each fall leaves from: falls56.ts <bot> <from-to> */
import '../../../../src/game/headlessDom.ts';
const { firstTimer } = await import('../../../../tools/inspect/firsttimer.ts');
const { CAST_BOTS } = await import('../../../../tools/inspect/castBots.ts');
const { MARKS_56 } = await import('../../../../src/game/direct/level56.ts');
const M = MARKS_56.normal, at = (x: number) => { for (const [n, g] of [['6d', M.boughs], ['7b', M.last]] as const) { const i = g.findIndex((q, k) => x >= q[0] - 5 && x < (g[k + 1]?.[0] ?? q[1] + 40)); if (i >= 0) return `${n} hop${i} (+${Math.round(x - g[i][0])} of ${Math.round(g[i][1] - g[i][0])})`; } return ''; };
const bot = process.argv[2], [a, b] = process.argv[3].split('-').map(Number);
for (let s = a; s <= b; s++) { let hp = -1, ring: string[] = [], out: string[] = [], vy = 0, off = 0;
  firstTimer('5-6', s, (CAST_BOTS as any)[bot].normal, { cap: 700, dotSetting: true, onFrame: (sim: any) => { const p = sim.p; if (p.grounded) off = p.x;
    if (hp >= 0 && p.hp < hp && p.y > 1000 && at(off)) out.push(`left ${at(off)}`); hp = p.hp; } } as any);
  console.log(bot, s, out.join(' | ')); }
