/**
 * THE REACH OF THE DOOR'S WAIT (ENG-33N; engine.ts storyAtDoor): on which stages does the open door wait for a story line, and for
 * how long? Every stage of the game is built on both settings; those whose data lays a story line (StageHint.story) are played by
 * the fastest bots of each setting over seeds, with her guide's queue run beside the engine as DotGuide.tsx runs it (the engine's
 * lines made card lines, dotLines.ts engineGuideLine; DotSay on the real GuideQueue; a card on the screen the frame it starts). The
 * bot's run ends as he touches the door; the queue is then run on until every laid story line is done (read its time), and that
 * time is the door's wait (never over its cap).
 *   npx tsx tools/engine/doorreach.ts [--seeds 1-10] [--stages a,b]
 * A FLOOR, not the page: only the engine's lines are in this queue (none of her own asides, lessons or struggle help, and no hold
 * for danger), on Tips (Normal) and Help (Easy), the defaults. The page's wait can be longer by a card of hers that is up first:
 * tools/engine/doorpage.mjs is the page's own measure. No stage is named in this file.
 */
import '../../src/game/headlessDom.ts';
import { generateAllLevels } from '../../src/game/worldsData.ts';
import { generateStage, setLayoutVariant } from '../../src/game/stageGenerator.ts';
import { easyStage } from '../../src/game/easyMode.ts';
import { withGoals } from '../../src/game/goals.ts';
import { FADE_K, GuideQueue, readMs, type TickEnv } from '../../src/game/dotGuide.ts';
import { engineGuideLine } from '../../src/game/dotLines.ts';
import { DotSay } from '../../src/game/dotSay.ts';
import type { RealPlay } from '../../src/game/realPlay.ts';
import { firstTimer, FT_ADULT, FT_EXPERT, FT_KID, FT_MIDDLE_EASY, type FirstTimer } from '../inspect/firsttimer.ts';

const arg = (k: string) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : undefined; };
const [s0, s1] = (arg('--seeds') ?? '1-10').split('-').map(Number), only = arg('--stages')?.split(',');
const CAP_MS = 20000, FRAME_MS = 1000 / 30, ENV: TickEnv = { danger: false, moveCount: () => 0 };
const BOTS: FirstTimer[] = [FT_EXPERT, FT_ADULT, FT_MIDDLE_EASY, FT_KID];

interface Laid { x: number; text: string; who: string }
/** the story lines a stage's data lays, on a setting (its first layout) */
function laidOf(c: ReturnType<typeof generateAllLevels>[number], setting: 'normal' | 'easy'): { laid: Laid[]; door: number } | null {
  setLayoutVariant(1);
  try {
    const st = (setting === 'easy' ? easyStage(withGoals(generateStage({ ...c, unlocked: true }, 'easy'))) : withGoals(generateStage({ ...c, unlocked: true }, 'normal'))) as unknown as { proto?: { hints?: Array<{ x: number; text: string; story?: string }> }; exitTotemX: number };
    return { laid: (st.proto?.hints ?? []).filter((h) => h.story).map((h) => ({ x: h.x, text: h.text, who: h.story! })), door: st.exitTotemX };
  } catch {
    return null;
  } finally {
    setLayoutVariant(null);
  }
}

const levels = generateAllLevels().filter((c) => !c.secret && (!only || only.includes(c.id)));
const withLines: Array<{ id: string; setting: 'normal' | 'easy'; laid: Laid[]; door: number }> = [];
for (const c of levels) for (const setting of ['normal', 'easy'] as const) {
  const l = laidOf(c, setting);
  if (l?.laid.length) withLines.push({ id: c.id, setting, ...l });
}
console.log(`the reach: ${levels.length} stages built on both settings; ${new Set(withLines.map((w) => w.id)).size} lay a story line: ${[...new Set(withLines.map((w) => w.id))].join(', ') || 'none'}`);
for (const w of withLines) console.log(`  ${w.id} ${w.setting}: the door at x ${Math.round(w.door)}; ${w.laid.map((l) => `${l.who} at x ${Math.round(l.x)} (${Math.round(w.door - l.x)} px short of the door, reads in ${(readMs(l.text) / 1000).toFixed(1)} s) "${l.text.slice(0, 40)}"`).join('; ')}`);

let anyWait = 0;
for (const w of withLines) for (const who of BOTS.filter((b) => b.setting === w.setting)) {
  let runs = 0, waited = 0, longest = 0, longestSeed = 0, shrine = 0;
  const owedAt: Record<string, number> = {};
  for (let seed = s0; seed <= s1; seed++) {
    const queue = new GuideQueue(true);
    queue.fadeK = FADE_K;
    queue.readDone = true;
    queue.tapHint = false;
    const dotSay = new DotSay(queue, w.setting === 'easy' ? 'teach' : 'reminders', new Set(), new Set(), true);
    const laidKeys = new Map<string, string>();
    let clock = 0, wired = false;
    const tick = () => { clock += FRAME_MS; queue.tick(clock, ENV); queue.onScreen(clock); dotSay.keep(clock); queue.drain(); };
    /** the laid story lines not yet read their time: up under it, or waiting */
    const owed = (): string[] => [...laidKeys].filter(([key, text]) => { const cur = queue.cur; return cur?.line.key === key ? clock - cur.startedAt < readMs(text) : queue.has(key); }).map(([, text]) => text);
    const r = firstTimer(w.id, seed, who, { cap: 900, onFrame(sim: RealPlay) {
      if (!wired) {
        wired = true;
        const e = sim.e as unknown as { callbacks: { onGuide?: (text: string, s: number, passed?: boolean, o?: Record<string, unknown>) => void } }, was = e.callbacks.onGuide;
        e.callbacks.onGuide = (text, s, passed, o) => {
          was?.(text, s, passed, o);
          if (!text) return;
          if (passed) { queue.clear((q) => q.key === `engine:${text}`, clock, true); return; }
          const l = engineGuideLine(text, w.id, { dot: true, ms: s * 1000, teach: !!o?.teach, lock: !!o?.lock, who: o?.who as 'Dot' | 'Pokey' | undefined, warn: !!o?.warn, laid: !!o?.laid });
          if (!l) return;
          if (l.laid) laidKeys.set(l.key, l.text);
          dotSay.say(l, clock);
        };
      }
      tick();
    } });
    runs++;
    if (r.end !== 'shrine') continue;
    shrine++;
    // (he is at the door: the queue runs on until every laid line is done; that is the door's wait)
    const first = owed();
    let wait = 0;
    while (owed().length && wait < CAP_MS) { tick(); wait += FRAME_MS; }
    if (wait > 0) {
      waited++;
      for (const t of first) owedAt[t] = (owedAt[t] ?? 0) + 1;
      if (wait > longest) { longest = wait; longestSeed = seed; }
    }
  }
  if (waited) anyWait++;
  console.log(`${w.id} ${w.setting} ${who.name}: to the shrine ${shrine}/${runs}; THE DOOR WAITS on ${waited}/${shrine}${waited ? `, longest ${(longest / 1000).toFixed(1)} s (seed ${longestSeed}); owed at the door: ${Object.entries(owedAt).map(([t, n]) => `"${t.slice(0, 40)}" x${n}`).join(', ')}` : ''}`);
}
console.log(`\nthe door waits somewhere on ${anyWait} of ${withLines.length * 2} stage-setting-bot rows (a floor: her own cards are not in this queue; seeds ${s0}-${s1})`);
