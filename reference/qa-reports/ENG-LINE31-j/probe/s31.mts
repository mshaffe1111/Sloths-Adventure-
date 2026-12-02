// 3-1 (the real draft kit, no toy) on the given seeds and settings: one JSON line per build: the built stage's hash (seedList.ts stageParts,
// what the lock hashes), gen2 errors, the failed verdict names and lines (the 'drop.hurt-must-take' row is R-165.670's 1-7 px finding).
// usage (from the tree to measure): npx tsx <this> <a-b|list> <normal,easy>
import { createHash } from 'node:crypto';
import '../../../../src/game/headlessDom.ts';
import { readyDraft } from '../../../../tools/engine/draft.ts';
import { generateAllLevels } from '../../../../src/game/worldsData.ts';
import { buildGen2Stage } from '../../../../src/game/gen2/pipeline.ts';
import { LISTED } from '../../../../src/game/gen2/listed.ts';
import { stageParts } from '../../../../src/game/gen2/seedList.ts';
// (a draft on the engine line; listed on the kit lane, t-kit-w3a: no draft row there)
try { readyDraft('3-1'); } catch { /* listed */ }
const cfg = { ...generateAllLevels().find((c) => c.id === '3-1' && !c.secret)!, unlocked: true };
const kit = LISTED['3-1'].kit();
const [spec = '1', ds = 'normal,easy'] = process.argv.slice(2);
const seeds = spec.includes('-') ? Array.from({ length: +spec.split('-')[1] - +spec.split('-')[0] + 1 }, (_, i) => +spec.split('-')[0] + i) : spec.split(',').map(Number);
for (const seed of seeds) for (const d of ds.split(',')) {
  try {
    const st = buildGen2Stage({ config: cfg, kit, seed, difficulty: d as 'normal' });
    const v = st.gen2.verdicts?.[d as 'normal'] as { accepted?: boolean; failed?: Array<{ name: string; line?: string }> } | undefined;
    const failed = v && v.accepted === false ? (v.failed ?? []).map((f) => `${f.name}: ${(f.line ?? '').slice(0, 160)}`) : [];
    console.log(JSON.stringify({ seed, d, hash: createHash('sha1').update(JSON.stringify(stageParts(st as never))).digest('hex').slice(0, 12), errors: (st.gen2.errors ?? []).length, err: (st.gen2.errors ?? []).map((e) => String((e as { line?: string }).line ?? JSON.stringify(e)).slice(0, 220)), failed }));
  } catch (e) { console.log(JSON.stringify({ seed, d, throws: String(e).slice(0, 200) })); }
}
