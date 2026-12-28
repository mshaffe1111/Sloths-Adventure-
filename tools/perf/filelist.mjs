/**
 * THE LIST OF WHAT EACH LEVEL FETCHES NEVER GOES STALE IN SILENCE ([ENG-W6MUD] 12-25, the lead's order: three new pictures went into levels, no recording was made again, and nothing was red; the phone then
 * fetched them late, one by one, instead of ahead). src/game/stageFiles.json is recorded from the running game (recordfiles.mjs), 17 minutes for all 102 levels: too long for every change. So, two halves:
 *   1. seconds: every picture the build ships is on some level's list, or among those no level fetches (filelist.nolevel.json: menus, stories, photographs). A new picture on neither is red, whoever added it.
 *      Its `going` names pictures no level draws any more that wait to be taken out, each with why and in which release; one that a level fetches again, or that is gone, is red as well.
 *   2. under 3 minutes, --walk: the game itself, by recordfiles.mjs --check, in the levels this change touches (a level's own file: src/game/direct/level<W><S>*.ts) and one level of each world, at most 14.
 * What it does not see: a picture already on one level's list that another level now fetches too, unless that level is walked. The whole list is recorded again at each release.
 *   RECORD=1 BASE_PATH=/Sloths-Adventure-/ npx vite build --outDir <dist>; node tools/perf/filelist.mjs <dist> [--walk] [--write]
 *   KNOWN_BASE=<commit>: what the change is measured from (as knowncheck.mjs: else main, and on main the commit before)
 */
import fs from 'node:fs'; import path from 'node:path'; import { execFileSync, spawnSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';

/** one level of each world, walked whatever the change is */
export const EACH_WORLD = ['1-6', '2-6', '3-5', '4-3', '5-2', '6-2', '7-5', '8-3', '9-4', '10-5'];
export const MOST = 14;
/** the levels whose own files are among `changed`, then one of each world: at most MOST */
export function walked(changed) {
  const own = changed.flatMap((f) => { const m = /^src\/game\/direct\/level(10|\d)(10|\d)(?!\d)\w*\.ts$/.exec(f); return m && !f.endsWith('.test.ts') ? [`${m[1]}-${m[2]}`] : []; });
  return [...new Set([...own, ...EACH_WORLD.filter((l) => !own.some((o) => o.split('-')[0] === l.split('-')[0])), ...EACH_WORLD])].slice(0, Math.max(MOST, 0));
}
/** every picture known to be of no level: the list, and those that wait to be taken out, each of which must say why */
export const knownOf = (j) => { const g = Object.entries(j.going ?? {}); for (const [f, why] of g) if (!/release/.test(why)) throw new Error(`${f}: say why it waits and in which release it goes`); return [...j.files, ...g.map(([f]) => f)]; };
/** what is wrong: pictures on no list and not known; and known ones that are on a list now, or gone */
export function judge(shipped, listed, known) {
  const L = new Set(listed), K = new Set(known), S = new Set(shipped);
  return { fresh: shipped.filter((f) => !L.has(f) && !K.has(f)), stale: known.filter((f) => L.has(f) || !S.has(f)) };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const A = process.argv.slice(2), walk = A.includes('--walk'), write = A.includes('--write'), dist = path.resolve(A.find((a) => !a.startsWith('--')) ?? 'dist'), KNOWN = 'tools/perf/filelist.nolevel.json';
  const at = path.join(dist, 'asset-names.json'); if (!fs.existsSync(at)) { console.error(`${at} is not there: build with RECORD=1`); process.exit(2); }
  const shipped = [...new Set(Object.values(JSON.parse(fs.readFileSync(at, 'utf8'))))].filter((f) => /\.(webp|png)$/.test(f)).sort(), listed = JSON.parse(fs.readFileSync('src/game/stageFiles.json', 'utf8')).files;
  const j = fs.existsSync(KNOWN) ? JSON.parse(fs.readFileSync(KNOWN, 'utf8')) : { note: '', files: [] };
  const known = knownOf(j), GOING = j.going ? `,"going":{\n${Object.entries(j.going).filter(([f]) => shipped.includes(f) && !listed.includes(f)).map(([f, why]) => `${JSON.stringify(f)}:${JSON.stringify(why)}`).join(',\n')}\n}` : '';
  if (write) { fs.writeFileSync(KNOWN, `{"note":${JSON.stringify('the pictures the build ships that no level fetches by the time he has stood 2.5 s (tools/perf/filelist.mjs): menus, stories, photographs, and what a level asks for only far on')},"files":[\n${shipped.filter((f) => !listed.includes(f) && !j.going?.[f]).map((f) => JSON.stringify(f)).join(',\n')}\n]${GOING}}\n`); console.log('written'); process.exit(0); }
  const { fresh, stale } = judge(shipped, listed, known);
  for (const f of fresh) console.log(`✗ ${f}: new, and on no level's list. If a level draws it, record that level: node tools/perf/recordfiles.mjs <dist> --only <levels>. If none does, add it to ${KNOWN}`);
  for (const f of stale) console.log(`✗ ${f}: ${shipped.includes(f) ? 'on a level\'s list now' : 'no longer shipped'}: take it out of ${KNOWN}`);
  console.log(`${shipped.length} pictures shipped, ${known.length} of no level${j.going ? ` (${Object.keys(j.going).length} wait to be taken out)` : ''}: ${fresh.length + stale.length ? 'FAIL' : 'PASS'}`);
  let bad = fresh.length + stale.length > 0;
  if (walk) {
    const git = (...a) => { try { return execFileSync('git', a, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 1 << 28 }).trim(); } catch { return ''; } };
    const main = git('rev-parse', '--verify', '--quiet', 'origin/main') || git('rev-parse', '--verify', '--quiet', 'main'), base = process.env.KNOWN_BASE || (main && main !== git('rev-parse', 'HEAD') ? git('merge-base', main, 'HEAD') : '') || git('rev-parse', '--verify', '--quiet', 'HEAD^1');
    if (!base) { console.error('no commit to measure the change from: set KNOWN_BASE'); process.exit(2); }
    const ids = walked(git('diff', '--name-only', base, 'HEAD').split('\n')), t = Date.now(); console.log(`walked: ${ids.join(' ')}`);
    const r = spawnSync('node', ['tools/perf/recordfiles.mjs', dist, '--only', ids.join(','), '--check'], { stdio: 'inherit' }); console.log(`${((Date.now() - t) / 1000).toFixed(0)} s`); if (r.status !== 0) bad = true;
  }
  process.exit(bad ? 1 : 0);
}
