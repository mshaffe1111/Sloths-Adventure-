// R-165.597 toy search (toy row, onDarkToy): the middle on Easy put running at a sleeping hop rim from `off` px; his first press's
// distance from the rim, its kind, and whether he went over unlit (r.dark.unlit) on this tree
import { onDarkToy, DRAFT } from '../../../../../src/game/gen2/darkHarness.ts';
const { firstTimer, FT_MIDDLE_EASY } = await import('../../../../../tools/inspect/firsttimer.ts');
const { darkRims } = await import('../../../../../src/game/gen2/dark.ts');
await onDarkToy(async () => {
  for (const seed of [1, 2, 3, 4]) {
    let rims: ReturnType<typeof darkRims> = [];
    firstTimer(DRAFT, seed, { ...FT_MIDDLE_EASY, setting: 'easy' }, { cap: 0.2, onFrame(sim) { if (!rims.length) rims = darkRims(sim.stage as never).filter((q) => !q.drop && q.light?.sleep && q.light.id !== undefined && q.piece.width >= 330); } });
    for (const rim of rims.slice(0, 10)) for (const off of [230, 290]) {
      let put = false, press: string | null = null;
      const r = firstTimer(DRAFT, seed, { ...FT_MIDDLE_EASY, setting: 'easy' }, { cap: 5, onFrame(sim, b) {
        const bb = b as unknown as { placeAt(x: number, y: number): void; jump: { t0: number; x: number; kind: string; d2: number; hold: number } | null };
        if (!put && sim.e.gameTime > 0.5) { put = true; bb.placeAt(rim.x - rim.dir * off, rim.y); sim.p.facing = rim.dir; sim.p.vx = rim.dir * 285; return; }
        if (put && !press && bb.jump) press = `${Math.round((rim.x - bb.jump.x) * rim.dir)} px ${bb.jump.kind} d2 ${bb.jump.d2.toFixed(3)} hold ${bb.jump.hold.toFixed(3)}`;
      } });
      console.log(`seed ${seed} rim ${rim.x},${Math.round(rim.y)} d${rim.dir} w${Math.round(rim.piece.width)} off ${off}: press ${press} unlit ${r.dark?.unlit.length ?? '-'} ${(r.dark?.unlit ?? []).slice(0, 1).join('')}`);
    }
  }
});
