// the glow give-ups on the TOY row (onDarkToy): child Easy, which rolls give up on a light that has woken (glowWake has it)
import { onDarkToy, DRAFT } from '../../../../../src/game/gen2/darkHarness.ts';
const { firstTimer } = await import('../../../../../tools/inspect/firsttimer.ts');
const { CAST_BOTS } = await import('../../../../../tools/inspect/castBots.ts');
await onDarkToy(async () => {
  for (const s of (process.env.SEEDS ?? '23,24,57').split(',').map(Number)) {
    const r = firstTimer(DRAFT, s, CAST_BOTS.child.easy!, { cap: 1200, dotSetting: true });
    console.log(`toy child easy ${s}: end ${r.end} t ${r.time} rescues ${r.rescues} gaveUp ${JSON.stringify(r.dark?.gaveUp)} unlit ${JSON.stringify(r.dark?.unlit)}`);
  }
});
