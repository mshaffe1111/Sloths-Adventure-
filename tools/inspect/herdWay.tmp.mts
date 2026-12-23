import '../../src/game/headlessDom.ts';
import * as F from './firsttimer.ts';
import { HERD_TOYS, neighboursRow } from '../../src/game/direct/herdHarness.ts';
for (const s of ['normal','easy'] as const) { const T = neighboursRow(s); console.log(s, 'end', T.end, 'd', T.d.rows.map(r=>r.x), 'T.high', T.high); }
