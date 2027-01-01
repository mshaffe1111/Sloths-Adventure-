/** The ids the clip check's seeded saves need (tools/perf/clipcheck.mjs runs this with tsx and reads the JSON it prints). */
import '../../src/game/headlessDom.ts'; // (first: without a page the level list hands out stages nobody plays)
import fs from 'node:fs';
import { FINDS } from '../../src/game/finds.ts';
import { BADGES } from '../../src/game/badges.ts';
import { MEMORY_ORDER } from '../../src/game/storyChapters.ts';
import { PREDATOR_ORDER, ROAD_ENTRIES } from '../../src/game/journal.ts';
import { generateAllLevels } from '../../src/game/worldsData.ts';
import { getStageClue } from '../../src/components/stageClue.ts';
import { DIRECT_LEVELS, SECRET_LEVELS } from '../../src/game/direct/registry.ts';
import { THORNBARK_LEVEL } from '../../src/game/secret.ts';
import { stageTitle } from '../../src/game/extraStages.ts';
import { goalInfo, standsAlone } from '../../src/components/hud/goalInfo.ts';
import { bossSpeaksFirst } from '../../src/game/storyBosses.ts';
import { generateStage, type GeneratedStage } from '../../src/game/stageGenerator.ts';

// WHAT A LEVEL ITSELF PUTS ON ITS END CARD (badges.ts StageStats), read off the level as it is laid, so a new one is asked without a word here:
//   found     it counts in its own words (3-6, "Grandma's things"), all its things in the bar;  orchids  it has orchids to carry
//   deed      its piece says something of its own over the numbers: read out of the piece's file; written in another shape it is an error, not a hole
const dir = new URL('../../src/game/pieces/', import.meta.url), deeds = new Map<string, { title: string; sub: string }>();
for (const f of fs.readdirSync(dir).filter((f) => /Piece\.ts$/.test(f))) {
  const src = fs.readFileSync(new URL(f, dir), 'utf8'), own = [...src.matchAll(/deed: \{ title: (['"])(.*?)\1, sub: (['"])(.*?)\3 \}/g)];
  if (own.length > 1 || (own.length === 0 && /\bdeed: \{ title: ['"`]/.test(src))) throw new Error(`${f}: a deed the clip check cannot read (tools/perf/clipseed.ts)`);
  if (own.length) deeds.set(f.replace(/Piece\.ts$/, ''), { title: own[0][2].replace(/\\'/g, "'"), sub: own[0][4].replace(/\\'/g, "'") });
}
const said = new Set<string>();
// (and the secret stages, outside the ten worlds: their cards and their talks are read like any other's; one that is not named here is an error, not a hole)
const secret = [THORNBARK_LEVEL];
for (const id of Object.keys(SECRET_LEVELS)) if (!secret.some((l) => l.id === id)) throw new Error(`${id}: a secret stage the clip check does not know (tools/perf/clipseed.ts)`);
const levels = [...generateAllLevels(), ...secret].map((l) => {
  const st = (DIRECT_LEVELS[l.id] || SECRET_LEVELS[l.id] ? generateStage(l, 'normal') : {}) as Partial<GeneratedStage> & Record<string, unknown>, things = (st.searchFerns ?? []).filter((q) => q.holds === 'thing');
  const deed = [...deeds].find(([piece]) => st[piece]); if (deed) said.add(deed[0]);
  const goal = goalInfo(l), words = goal.line.replace(/^This stage:\s*/, '');
  const three = getStageClue(l.id, 3), two = getStageClue(l.id, 2);
  return {
    id: l.id, name: l.name, /** what its cards call it */ calls: l.secret ? 'Secret stage' : stageTitle(l.id), /** over its name while it gets ready (App.tsx, ScreenVeil) */ kicker: l.secret ? 'Secret stage' : `World ${l.worldIndex} · ${stageTitle(l.id)}`,
    /** a goal in words, no number: what the small board of a second try says (GoalCard.tsx) */ ...(goal.kind !== 'count' && words ? { goal: standsAlone(words) } : {}),
    /** a guardian's */ boss: l.objectiveType === 'boss_lair', /** and there is a talk and his card before it */ speaks: l.objectiveType === 'boss_lair' && bossSpeaksFirst(l), /** it says something else to who has not won every star */ less: three.title !== two.title || three.text !== two.text,
    ...(st.countWords && things.length ? { found: { words: st.countWords.many, got: 1, of: things.length, things: things.map((q, i) => ({ id: q.thing, name: String(q.name ?? q.thing), found: i === 0 })) } } : {}),
    ...(st.dare ? { orchids: { got: 1, of: 4 } } : {}), ...(deed ? { deed: deed[1] } : {}),
  };
});
// (a piece no level holds yet, a builder's toy: its words are asked on the first level's card)
for (const [piece, d] of deeds) if (!said.has(piece)) levels.push({ ...levels[0], deed: d });

console.log(JSON.stringify({
  finds: FINDS.map((f) => f.id),
  badges: BADGES.map((b) => b.id),
  memories: [...MEMORY_ORDER],
  creatures: [...PREDATOR_ORDER, ...ROAD_ENTRIES.map((e) => e.id)],
  levels,
}));
