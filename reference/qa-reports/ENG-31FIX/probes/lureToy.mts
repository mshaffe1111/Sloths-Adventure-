// ENG-31FIX probe: why the call toy is laid by no roll (lureHarness.built): each seed's errors
import { cfg, kitOf, DRAFT, toyOcelot } from '../../../../src/game/gen2/lureHarness.ts';
import { buildGen2Stage } from '../../../../src/game/gen2/pipeline.ts';
import { w3World } from '../../../../src/game/gen2/worlds/w3.ts';
const kit = kitOf(DRAFT, w3World);
for (const difficulty of ['normal', 'easy'] as const) for (let seed = 1; seed <= 6; seed++) {
  const st = buildGen2Stage({ config: cfg, kit, seed, difficulty });
  const stone = st.proto?.cast?.sounds?.[0], patch = st.proto?.cast?.lures?.[0];
  console.log(`${difficulty} seed ${seed}: errors ${st.gen2.errors?.length ?? 0} stone ${!!stone} patch ${!!patch} ocelot ${!!(stone && patch && toyOcelot(st, stone, patch))}`);
  for (const e of (st.gen2.errors ?? []).slice(0, 4)) console.log('   ', String(e).slice(0, 300));
}
