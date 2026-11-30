// KIT-W3b box 7: 3-2's real row: every zone by kind and x span (the lit patches = the first glow he meets), and its lights awake (sleep false)
import '../../../../src/game/headlessDom.ts';
import { readied, readyDraft } from '../../../../tools/engine/draft.ts';
import { buildStage } from '../../../../tools/engine/libstage.ts';
import { STAGE_32 } from '../../../../src/game/gen2/worlds/w3.ts';
if (readied !== STAGE_32) readyDraft(STAGE_32);
const known = ['kind', 'x0', 'x1', 'lights', 'top', 'bottom', 'baseY', 'dir', 'period', 'warn', 'active', 'force', 'offset'];
for (const seed of (process.env.SEEDS ?? '1').split(',').map(Number)) for (const d of ['normal', 'easy'] as const) {
  const st: any = buildStage(STAGE_32, seed, d);
  console.log(`== ${d} ${seed}`);
  for (const z of st.zones ?? []) {
    const awake = (z.lights ?? []).filter((l: any) => !l.sleep).map((l: any) => `${l.x}:r${l.r}`).join(' ');
    const other = Object.keys(z).filter((k) => !known.includes(k)).map((k) => k + '=' + JSON.stringify(z[k]).slice(0, 80)).join(' ');
    console.log(`  zone ${z.kind} x ${z.x0}..${z.x1} lights ${(z.lights ?? []).length} awake [${awake}] ${other}`);
  }
}
