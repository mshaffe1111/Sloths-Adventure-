import '../src/game/headlessDom.ts';
import { layDirect } from '../src/game/direct/lay.ts';
import { build64 } from '../src/game/direct/level64.ts';
import { levelConfig } from '../src/game/realPlay.ts';
for (const s of ['normal', 'easy'] as const) try { const st = layDirect(levelConfig('6-4'), build64(s), s) as any; console.log(s, 'LAID', st.platforms.length, 'floors,', st.collectibles.filter((q: any) => q.type === 'flower').length, 'petals'); } catch (e: any) { console.log(s, String(e.message).split('; ').join('\n   ')); }
