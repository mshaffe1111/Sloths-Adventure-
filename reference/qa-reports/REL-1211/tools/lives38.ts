import '/home/user/Sloths-Adventure-/src/game/headlessDom.ts';
import { firstTimer, FT_KID, FT_CHILD_EASY } from '/home/user/Sloths-Adventure-/tools/inspect/firsttimer.ts';
for (const [name, who, seed] of [['kid normal', { ...FT_KID, setting: 'normal' }, 8], ['child easy', FT_CHILD_EASY, 4]] as const) {
  const r: any = firstTimer('3-8', seed, who as any, { cap: 1200, dotSetting: true });
  console.log(`3-8 ${name} s${seed}: end ${r.end} time ${r.time} lives`, JSON.stringify(r.harms.filter((h: any) => h.kind === 'life').map((h: any) => ({ t: +h.t.toFixed(1), x: Math.round(h.x), y: Math.round(h.y), cause: h.cause }))));
}
