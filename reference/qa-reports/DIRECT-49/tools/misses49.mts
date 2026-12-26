// DIRECT-49: every castBots rescue on 4-9 named by cause, from the level file's own rows (the lead's 5:45 PM: pillar turn-back / crumble / other).
//   npx tsx misses49.mts <rows.jsonl>
// turn-back: he is in a zone of the ring below (under ring k's stretch, not ring 2's) and that zone's back-up vine stands behind him;
// crumble: three falls back down at a crumbling run (its hops; the ledges are whole when he is back since ENG-SPIRECRUMBLE);
// other: three falls at another move, or anything else, with its words.
import fs from 'node:fs';
import { LEVEL_49, START } from '../../../../src/game/direct/level49.ts';
const rows = fs.readFileSync(process.argv[2], 'utf8').trim().split('\n').map((l) => JSON.parse(l));
const out: Record<string, number> = {};
const lines: string[] = [];
for (const r of rows) {
  const L = LEVEL_49.layouts[0][r.setting as 'normal' | 'easy'];
  const climbs = L.beats.flatMap((b) => b.climbs ?? []);
  const crumbles = L.beats.flatMap((b) => b.floors ?? []).filter((f) => f.crumble);
  ((r.rescueXs ?? []) as number[]).forEach((x, i) => {
    const what = r.rescueWhat[i] as string;
    const k = START.findIndex((s, j) => x >= s - 60 && (j === START.length - 1 || x < START[j + 1] - 60));
    const vine = climbs.filter((v) => v.bottom === 2400 - (k - 1) * 270 && v.x < x && v.x > START[k] - 60).sort((a, b) => b.x - a.x)[0];
    const nearCrumble = crumbles.some((c) => x >= c.x0 - 400 && x <= c.x1 + 300);
    let cause: string;
    // (after ENG-SPIRECRUMBLE (merged ad0d96987) the ledges are whole when he is back: a fall back down three times at a run is its hops)
    if (/fell back down/.test(what) && nearCrumble) cause = 'crumble: falls at the run\'s hops';
    else if (vine && /way on is 270 px up|wall ahead/.test(what)) cause = 'pillar turn-back';
    else if (/fell back down/.test(what)) cause = 'other: falls at a move';
    else cause = 'other';
    out[cause] = (out[cause] ?? 0) + 1;
    lines.push(`${r.bot} ${r.setting} s${r.seed} x ${x} (ring ${k}'s stretch${vine ? `, its zone's vine ${x - vine.x} px behind` : ''}): ${cause}: ${what}`);
  });
}
for (const l of lines) console.log(l);
console.log('MISSES', JSON.stringify(out));
