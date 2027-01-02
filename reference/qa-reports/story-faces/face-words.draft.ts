/**
 * DRAFT for the release after 0.10.36, in no build and in no test run: npx tsx reference/qa-reports/story-faces/face-words.draft.ts [list]
 * WHAT A FACE SAYS. No check saw that Meeca smiled while the soldiers came (1-1): the painting was there, whole, in its place, and glad. Here every painting of Pokey and of Meeca that a story shows
 * has ONE WORD for its face, given by somebody who looked at it. A mood names the words that fit it, a grave page those that do not.
 */
import { createHash } from 'node:crypto'; import { readFileSync } from 'node:fs';
import { sceneList, scenePanels } from '../../../src/game/sceneList.ts'; import { WORLDS_DATA } from '../../../src/game/worldsData.ts'; import { FINDS, BONUS_FIND } from '../../../src/game/finds.ts';
import { framesOf } from '../../../src/game/storyActors.ts'; import { POKEY, pokeyPage, pokeyResolve } from '../../../src/game/heroStory.ts'; import { MEECA } from '../../../src/game/jennifurSprite.ts';

type Word = 'glad' | 'calm' | 'thinking' | 'asking' | 'set' | 'afraid' | 'startled' | 'hurt' | 'sad' | 'weeping' | 'weary' | 'asleep' | 'fed up' | 'straining';
/** as looked at on tree B 7cd17cae3d, BEFORE the mended pages of 1-1: what was wrong then shows red here, which is how the draft was tried */
const SAYS: Record<'Pokey' | 'Meeca', Partial<Record<Word, string>>> = {
  Pokey: { glad: 'talk_a talk_b thumbs cheer_a cheer_b cheer_c face_happy scared', calm: 'idle blink look_a look_down face_calm face_calm_closed duck hurt_b walk_0 walk_1 walk_2 walk_3 walk_4 walk_5 walk_6 walk_7 run_0 run_1 run_2 run_3 run_4 run_5 run_6 run_7 face_neutral face_oh face_ah', thinking: 'think', asking: 'look_up', set: 'resolve crossed stance point_a', startled: 'shock face_surprised face_gasp', afraid: 'alarm point_b face_worried', straining: 'shout_up', 'fed up': 'worried impatient', hurt: 'hurt_a', sad: 'sad_a', weeping: 'tired', weary: 'face_tired', asleep: 'sleep' },
  Meeca: { glad: 'glad sing jump_up leap wave alarm panic_up scared breathe slump lament', calm: 'idle idle_b blink tilt look_a look_up crouch jump_fall jump_tuck land_b', sad: 'sad', weeping: 'wipe', afraid: 'shiver look_l' },
};
/** the words a mood may show; a mood not named here is not asked */
const FITS: Record<string, readonly Word[]> = {
  happy: ['glad', 'calm'], cheer: ['glad', 'calm'], laugh: ['glad', 'calm'], sing: ['glad', 'calm'], worried: ['afraid', 'startled', 'sad', 'weary'], scared: ['afraid', 'startled', 'weeping'], scaredwave: ['afraid', 'startled', 'straining'], surprised: ['startled', 'afraid'],
  sad: ['sad', 'weeping', 'weary'], tired: ['weary'], hurt: ['hurt', 'weary', 'sad'], determined: ['set', 'calm'], urgent: ['straining', 'afraid', 'set', 'fed up'], think: ['thinking', 'asking', 'calm'], sleep: ['asleep'], duck: ['afraid', 'startled', 'calm'],
};
const GRAVE = new Set(['sorrow', 'dread', 'war', 'chase', 'hush']);

const word = (who: 'Pokey' | 'Meeca', f: string): Word | undefined => (Object.entries(SAYS[who]) as [Word, string][]).find(([, l]) => l.split(' ').includes(f))?.[0];
const red = { unsigned: new Set<string>(), mood: new Map<string, Set<string>>(), grave: [] as string[] }, pages = new Set<string>(); let n = 0;
for (const e of sceneList()) scenePanels(e, { finds: [...FINDS.map((f) => f.id), BONUS_FIND.id], thornHeart: true, bossName: (w) => WORLDS_DATA[w - 1].bossName }).forEach((p, i) => {
  if (p.closing || p.scene.card || p.scene.photo || p.scene.lineup) return; n++;
  for (const a of p.scene.actors) { const who = a.kind === 'milo' ? 'Pokey' : a.kind === 'daisy' || a.kind === 'daisy_wave' ? 'Meeca' : null; if (!who) continue;
    const rest = a.kind === 'milo' ? 'idle' : a.kind === 'daisy' ? 'happy' : 'scaredwave', mood = a.mood ?? a.pose ?? rest, ch = who === 'Pokey' ? POKEY : MEECA, plain = !a.move && !a.seq?.length;
    const frames = a.portrait ? (a.seq ?? []).flatMap((k) => k.frame ?? []) : framesOf(ch, a, rest);
    for (const g of frames) { const f = who === 'Pokey' ? pokeyResolve(g) ?? g : g, w = word(who, f); const pg = who === 'Pokey' ? pokeyPage(f) : MEECA.page(f); if (pg) pages.add(pg); if (!w) { red.unsigned.add(`${who} ${f}`); continue; }
      if (plain && FITS[mood] && !FITS[mood].includes(w)) { const k = `${who} ${mood}: ${f} looks ${w}`; (red.mood.get(k) ?? red.mood.set(k, new Set()).get(k)!).add(`${e.id} ${i}`); }
      if (w === 'glad' && p.cue && GRAVE.has(p.cue) && (mood === 'talk' || mood === 'happy' || mood === 'laugh')) { const s = `${e.id} ${i} (${p.cue}): ${who} ${mood} | ${p.text.slice(0, 80)}`; if (!red.grave.includes(s)) red.grave.push(s); } } }
});
console.log(`${n} pages asked. Nobody has signed: ${[...red.unsigned].join(', ') || 'none'}`); console.log(`\nA painting that does not fit its mood: ${red.mood.size}`); for (const [k, v] of red.mood) console.log(`  ${k} (${v.size} pages)`); console.log(`\nA glad face on a grave page: ${red.grave.length}`); if (process.argv[2] === 'list') for (const g of red.grave) console.log('  ' + g);
/** the page files these words were given on: another file, and somebody looks again */
console.log('\nsigned on: ' + [...pages].sort().map((p) => `${p} ${createHash('sha1').update(readFileSync(new URL(`../../../src/assets/story/hd/${p}.webp`, import.meta.url))).digest('hex').slice(0, 10)}`).join(', '));
