// KIT-W3b-f box 6: why the W node's f ask finds no shelves (the repairs and bans a roll carries)
import '../../../../../src/game/headlessDom.ts';
import { generateAllLevels } from '../../../../../src/game/worldsData.ts';
import { buildGen2Stage } from '../../../../../src/game/gen2/pipeline.ts';
import { parseCode } from '../../../../../src/game/gen2/nodeCode.ts';
import { TYPE_OF_LETTER } from '../../../../../src/game/gen2/nodeAsks.ts';
import { W3_LEVEL, w3World } from '../../../../../src/game/gen2/worlds/w3.ts';
const CODE = process.argv[2];
const k = w3World(), M = k.manifest;
const deal: Record<string, number> = {};
for (const t of parseCode(CODE)) { const ty = t.content ? TYPE_OF_LETTER[t.content] : undefined; if (ty) deal[ty] = (deal[ty] ?? 0) + 1; }
const kit = { ...k, manifest: { ...M, graphs: { chunkSeconds: 60, list: [{ id: 'p', archetype: 'stealth', code: CODE }], briefs: { '3-2': { ends: 'quiet', trend: 'level', branching: 'none', teaches: ['root'], deal, dealExact: true } } } } } as never;
const config = { ...generateAllLevels().find((c) => c.id === '3-2' && !c.secret)!, unlocked: true };
const st = buildGen2Stage({ config, kit, seed: 1, difficulty: 'normal' });
const g = st.gen2 as never as Record<string, unknown>;
console.log('in pool:', M.sections.filter((s) => s.content === 'floating').map((s) => s.id).join(', '), '| W3_LEVEL f:', W3_LEVEL.filter((s) => s.content === 'floating').length);
console.log('repairs:', JSON.stringify(g.repairs ?? null).slice(0, 1500));
console.log('nodes:', JSON.stringify((g.nodes as Array<{ token: string }>).map((n) => n.token)));
