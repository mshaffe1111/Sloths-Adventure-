/** linesSaid.ts for 7-3 while it has no place in the registry (DIRECT-61): the same eight plays, the level found by id while they run. npx tsx tools/inspect/crownsLines.ts */
import '../../src/game/headlessDom.ts';
import { linesSaid, PLAYS } from './linesSaid.ts';
import { withFixtureConfig } from '../../src/game/realPlay.ts';
import { DIRECT_LEVELS } from '../../src/game/direct/registry.ts';
import { threadFixtureLevel } from '../../src/game/threadFixtureStage.ts';
import { CROWNS_TOY, layout73 } from '../../src/game/direct/level73.ts';

DIRECT_LEVELS[CROWNS_TOY] = { id: CROWNS_TOY, layouts: [{ normal: layout73('normal'), easy: layout73('easy') }] };
const T = new Map<string, { up: number; whole: number; of: number; seen: number[]; why: string[] }>();
for (const [b, s, h, v] of PLAYS) {
  const r = withFixtureConfig(threadFixtureLevel(CROWNS_TOY), () => linesSaid(CROWNS_TOY, b, s, { upright: h === 'upright', played: v === 'played' }));
  for (const q of r.rows) {
    const t = T.get(q.text) ?? { up: 0, whole: 0, of: 0, seen: [], why: [] }; T.set(q.text, t); t.of++; t.seen.push(Math.round(q.seen * 10) / 10);
    if (q.seen > 0) t.up++; if (q.takes && q.seen >= q.takes - 0.05) t.whole++; if (q.why) t.why.push(`${b} ${s} ${h} ${v}: ${q.why}`);
  }
  console.log(`${b} ${s} ${h} ${v}: ends ${r.end}`);
}
for (const [k, t] of T) { console.log(`up ${t.up}/${t.of}  read whole ${t.whole}/${t.of}  (${Math.min(...t.seen)} to ${Math.max(...t.seen)} s)  ${k}`); for (const w of t.why) console.log(`      ${w}`); }
