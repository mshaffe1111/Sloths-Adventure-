/**
 * Which live stages the old w4Grit fault could bite (ENG-W4GRIT): for every World 4 stage that lays falling rocks (built as the game builds
 * it: Normal and Easy, layouts 1-4), every frame of its first 60 s where a rock's grit would have read a frame BEFORE its list (the cycle
 * sinceWarn gives, -1 in the first cycle's idle, in the burst's window: afterHit < shatter + 0.25), and how far that rock is from his spawn
 * (a rock within VIEW px across of his spawn is in the opening view, sideways the widest). One line a stage, then the toy 4-82.
 *   npx tsx tools/inspect/w4GritScan.ts
 */
import '../../src/game/headlessDom.ts';
import { generateAllLevels } from '../../src/game/worldsData.ts';
import { generateStage, setLayoutVariant } from '../../src/game/stageGenerator.ts';
import { easyStage } from '../../src/game/easyMode.ts';
import { ROCK, rockAt, type RockDrop } from '../../src/game/rockfall.ts';
import { layDirect } from '../../src/game/direct/lay.ts';
import { threadFixtureLevel } from '../../src/game/threadFixtureStage.ts';
import { clawToyLayout } from '../../src/game/direct/clawHarness.ts';

const VIEW = 700;
/** the frames (30 a second, first 60 s) in which this rock's grit would have read frame -1 or below */
function badFrames(r: RockDrop): number[] {
  const out: number[] = [];
  const fallT = Math.max(0.01, (r.land - r.top) / ROCK.speed);
  const idleT = r.every - r.warn - fallT - ROCK.shatter;
  for (let f = 0; f < 1800; f++) {
    const t = f / 30;
    const s = rockAt(r, t);
    let cycle = Math.floor((t + r.offset) / r.every);
    let e: number;
    if (s.phase === 'warn') e = s.u * r.warn;
    else if (s.phase === 'fall') e = r.warn + s.u * fallT;
    else if (s.phase === 'shatter') e = r.warn + fallT + s.u * ROCK.shatter;
    else { e = r.warn + fallT + ROCK.shatter + s.u * idleT; cycle -= 1; }
    const afterHit = e - r.warn - fallT;
    if (afterHit >= 0 && afterHit < ROCK.shatter + 0.25 && cycle < 0) out.push(f);
  }
  return out;
}
const fmt = (fr: number[]) => (fr.length ? `${fr.length} frames, t ${(fr[0] / 30).toFixed(2)}-${(fr[fr.length - 1] / 30).toFixed(2)} s` : 'none');
for (const c of generateAllLevels().filter((l) => l.worldIndex === 4 && !l.secret)) {
  for (const setting of ['normal', 'easy'] as const) for (let v = 1; v <= 4; v++) {
    setLayoutVariant(v);
    let st: ReturnType<typeof generateStage>;
    try { st = setting === 'easy' ? easyStage(generateStage({ ...c, unlocked: true }, 'easy')) : generateStage({ ...c, unlocked: true }, 'normal'); } catch { setLayoutVariant(null); continue; }
    setLayoutVariant(null);
    const rocks = ((st as { proto?: { w4?: { rocks?: RockDrop[] } } }).proto?.w4?.rocks ?? []);
    if (!rocks.length) continue;
    const hits = rocks.map((r) => ({ r, fr: badFrames(r), near: Math.abs(r.x - st.spawnX) < VIEW })).filter((q) => q.fr.length);
    const inView = hits.filter((q) => q.near);
    console.log(`${c.id} ${setting} layout ${v}: ${rocks.length} rocks; first-cycle bad frames on ${hits.length} (${hits.map((q) => `x ${q.r.x}: ${fmt(q.fr)}`).join('; ') || 'none'}); in the opening view: ${inView.length}`);
  }
}
const toy = layDirect(threadFixtureLevel('4-82'), clawToyLayout('normal'), 'normal');
for (const r of (toy as { proto?: { w4?: { rocks?: RockDrop[] } } }).proto?.w4?.rocks ?? []) console.log(`toy 4-82: rock x ${r.x} (spawn ${toy.spawnX}): ${fmt(badFrames(r))}`);
