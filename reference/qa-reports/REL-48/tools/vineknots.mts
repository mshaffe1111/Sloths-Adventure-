import '/tmp/claude-0/s/672022429593/scratchpad/wt/u1/src/game/headlessDom.ts';
import { RealPlay } from '/tmp/claude-0/s/672022429593/scratchpad/wt/u1/src/game/realPlay.ts';
import { generateAllLevels } from '/tmp/claude-0/s/672022429593/scratchpad/wt/u1/src/game/worldsData.ts';
for (const c of generateAllLevels().filter((c) => c.worldIndex === 4)) {
  const r = new RealPlay(c.id, 1) as unknown as { e: { w4?: { w4: { knots?: Array<{ releases: { kind: string } }> } } } };
  const ks = r.e.w4?.w4.knots ?? [];
  console.log(c.id, 'knots', ks.length, 'vine', ks.filter((k) => k.releases.kind === 'vine').length);
}
