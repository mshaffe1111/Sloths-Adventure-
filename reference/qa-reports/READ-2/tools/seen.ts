/** READ-2: 5-7, what each play met: hearts (where), falls, the note, the chair's stop, trolley floors, which storeys he set foot on */
import * as L from '../../../../src/game/direct/level57.ts';
const [bot, setting, seeds] = process.argv.slice(2);
const ft = await import('../../../../tools/inspect/firsttimer.ts');
const W = { kid: { ...ft.FT_KID, setting }, child: setting === 'easy' ? ft.FT_CHILD_EASY : ft.FT_CHILD }[bot as 'kid'] as typeof ft.FT_KID;
const M = (L as any).build57(setting).marks.storeys;
for (const s of seeds.split(',').map(Number)) { let hp = -1, camp = '?', lg: any = null, t0 = 0; const lost: string[] = []; const far: Record<string, number> = {}; const still: string[] = []; let sx = 0, sy = 0, st = 0;
  const r = ft.firstTimer('5-7', s, W, { knows: [...new Set([...ft.taughtBefore('5-7', setting as 'easy'), 'double', 'jump', 'glide'])], onFrame: (sim: any, run: any) => { const p = sim.p, f = p.y + p.height; if (p.grounded) { lg = [Math.round(p.x), Math.round(f)]; M.forEach((q: any) => { if (Math.abs(f - 48 - (5900 - q.y)) < 235) { const u = Math.abs(p.x - q.from); far[q.name] = Math.max(far[q.name] ?? 0, Math.round(u)); } }); }
    if (hp >= 0 && p.hp < hp) lost.push(`from ${lg} ${run.t.toFixed(0)}s`); hp = p.hp; const v = sim.e.w5?.rude?.view; if (v) camp = v.camps.map((c: any) => c.phase).join();
    if (Math.abs(p.x - sx) > 40 || Math.abs(p.y - sy) > 60) { if (run.t - st > 5) still.push(`x${Math.round(sx)},y${Math.round(sy)} ${(run.t - st).toFixed(1)}s`); sx = p.x; sy = p.y; st = run.t; } } } as any);
  console.log(`${bot} ${setting} ${s}: ${r.end} ${r.time}s note ${camp} hearts [${lost.join(' | ')}] falls ${r.softFalls} [${r.softFallXs}] rescues ${r.rescues} ${r.rescueXs.map(Math.round)} | still ${still.join('; ')} | reach ${Object.entries(far).map(([k, v]) => k.split(' ')[0] + ':' + v).join(' ')}`); }
