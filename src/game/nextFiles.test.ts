/** THE NEXT LEVEL'S FILES BEFORE THEY ARE NEEDED (nextFiles.ts), and who has the line (audio/line.ts): DIRECT-63 for the lead, 12-24 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { fetchNext, fetchWhilePlaying, forget, inOrder, leaveLine, openFirst, shareIn } from './nextFiles.ts';
import { rankOf } from './fileRank.ts';
import { holdLine, lineFree, lineHeld } from '../audio/line.ts';

const L = { files: ['a-1.webp', 'stage.bed-2.webm', 'idle-yawn-3.webp', 'b-4.webp', 'c-5.webp', 'n1-6.webp', 'n2-7.webp', 'next.bed-8.webm'], levels: { '7-5': [[0, 3], [0, 3, 4], [1, 2, 4]], '7-6': [[0, 5], [0, 5], [7, 6]] } };
/** a line on which every file takes `ms`; what was asked for, in order, and how many were on their way at once */
function line(ms = 5, fails: string[] = []) {
  const asked: string[] = [], o = { asked, most: 0, open: 0 };
  globalThis.fetch = (async (u: string) => { const f = String(u).split('/').pop()!; asked.push(f); o.open++; o.most = Math.max(o.most, o.open); await new Promise((r) => setTimeout(r, ms)); o.open--; if (fails.includes(f)) { fails.splice(fails.indexOf(f), 1); throw new Error('no line'); } return { ok: true, blob: async () => null }; }) as unknown as typeof fetch;
  return o;
}
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

test('what the level opens with on this setting first, then the music, what comes later, and what he does when nothing happens', () => {
  assert.deepEqual(inOrder(L, '7-5', 'normal'), [['a-1.webp', 'b-4.webp'], ['stage.bed-2.webm'], ['c-5.webp'], ['idle-yawn-3.webp']]); assert.deepEqual(inOrder(L, '7-5', 'easy')[0], ['a-1.webp', 'b-4.webp', 'c-5.webp'], 'Easy opens with one more');
  assert.deepEqual(inOrder({ files: ['', 'a-1.webp'], levels: { x: [[0, 1], [], []] } }, 'x', 'normal')[0], ['a-1.webp'], 'a file this build has not got is left out'); assert.deepEqual(inOrder(L, '9-99').flat(), []);
});
test('THE FLOOR BEFORE THE FOREST (the lead, 12-24): what he stands on and Pokey, what hurts, near plants, far strips, clips last; three of his clips not among what a level opens with', () => {
  const f = ['backdrops/w4-far.webp', 'hero/clips/move-run.webp', 'props/dress.webp', 'enemies/harpy-atlas.webp', 'w4-49/spire-wall.webp', 'ground/w4.webp', 'bosses/boss-fx.webp', 'hero/clips/hurt.webp', 'some/new-thing.webp'], built = f.map((n) => n.split('/').pop()!.replace('.webp', '-AbCd1234.webp'));
  const Q = { files: built, rank: f.map(rankOf), levels: { '4-9': [f.map((_, i) => i), f.map((_, i) => i), []] } }, [open, then] = inOrder(Q, '4-9', 'normal');
  assert.deepEqual(open.map((n) => n.replace('-AbCd1234.webp', '')), ['w4', 'spire-wall', 'new-thing', 'harpy-atlas', 'dress', 'w4-far', 'boss-fx', 'move-run']); assert.deepEqual(then, ['hurt-AbCd1234.webp']);
});
test('and of what he stands on, the level\'s own pieces before the ones many levels share', () => {
  const Q = { files: ['shared-1.webp', 'own-2.webp', 'ground-3.webp'], rank: [1, 1, 0], levels: { '4-9': [[0, 1, 2], [0, 1, 2], []], '4-8': [[0, 2], [0, 2], []] } }; assert.deepEqual(inOrder(Q, '4-9', 'normal')[0], ['ground-3.webp', 'own-2.webp', 'shared-1.webp']);
  // (as in 3-4 and 3-6: its own, the small, World 3's sheet though it is the biggest, then another world's; a sheet all worlds share last)
  const R = { files: ['of-all-0.webp', 'rope-1.webp', 'own-2.webp', 'w3-props-3.webp', 'w1-traps-4.webp'], kb: [530, 5, 505, 806, 370], rank: [1, 1, 1, 1, 1], levels: Object.fromEntries(['1-1', '1-2', '1-3', '2-1', '2-2', '3-4', '3-5', '3-6', '4-1'].map((id) => { const g = [...(id === '3-4' ? [2] : []), 0, 1, ...(id[0] === '3' ? [3, 4] : []), ...(id[0] === '1' ? [4] : [])]; return [id, [g, g, []]]; })) };
  assert.deepEqual(inOrder(R, '3-4', 'normal')[0], ['own-2.webp', 'rope-1.webp', 'w3-props-3.webp', 'w1-traps-4.webp', 'of-all-0.webp']);
  assert.equal(rankOf('story/finds/snail.webp'), 1); assert.equal(rankOf('story/hd/guard-0.webp'), 2);
  assert.equal(rankOf('pickups/petal.webp'), 1); assert.equal(rankOf('w3-36/glowworm.webp'), 1, 'a creature that hangs in his way');
});
test('the three clips after the opening: the mega blow, the lean, the rub of his head; the music after them', () => {
  const files = ['stage.bed-1.webm', 'hurt-2.webp', 'push-3.webp', 'move-mega-4.webp', 'floor-5.webp']; assert.deepEqual(inOrder({ files, levels: { '1-1': [[1, 2, 3, 4], [1, 2, 3, 4], [0]] } }, '1-1', 'normal').slice(0, 2), [['floor-5.webp'], ['move-mega-4.webp', 'push-3.webp', 'hurt-2.webp', 'stage.bed-1.webm']]);
});
test('no sound is asked for while a picture is on its way; nothing is asked for twice; ready once what it opens with is in', async () => {
  forget(L); const o = line(20), p = fetchNext('7-5'); await sleep(8); assert.deepEqual(o.asked, ['a-1.webp', 'b-4.webp']); assert.equal(await p, true); assert.ok(!o.asked.includes('c-5.webp')); await sleep(120); assert.deepEqual(o.asked, ['a-1.webp', 'b-4.webp', 'stage.bed-2.webm', 'c-5.webp', 'idle-yawn-3.webp']);
  await fetchNext('7-5'); await fetchNext('7-6'); await sleep(80); assert.deepEqual(o.asked.slice(5).sort(), ['n1-6.webp', 'n2-7.webp', 'next.bed-8.webm'], 'and of the next one only what is new');
});
test('another level is picked meanwhile: the first is not made ready', async () => {
  forget(L); line(20); const p = fetchNext('7-5'); await sleep(5); const q = fetchNext('7-6'); assert.equal(await p, false); assert.equal(await q, true);
});
test('HE HAS TAPPED: what it opens with comes in and nothing else; the level is built after it; what was on its way for another stops', async () => {
  forget(L); const o = line(20); void fetchNext('7-6'); await sleep(5); await openFirst('7-5', 5000, () => true); assert.deepEqual(o.asked, ['a-1.webp', 'n1-6.webp', 'b-4.webp']); assert.equal(o.open, 0); await sleep(60); assert.equal(o.asked.length, 3);
  const t = Date.now(); await openFirst('7-5', 5000, () => true); assert.ok(Date.now() - t < 15, 'all here: at once');
});
test('and it never holds the card for good: its time is up, the line is dead, another start came, there is no list', async () => {
  forget(L); line(400); let t = Date.now(); await openFirst('7-5', 60, () => true); assert.ok(Date.now() - t < 250); await sleep(450);
  forget(L); line(400); let live = true; t = Date.now(); setTimeout(() => { live = false; }, 30); await openFirst('7-5', 5000, () => live); assert.ok(Date.now() - t < 250); await sleep(450);
  forget(L); const o = line(5, ['a-1.webp', 'b-4.webp']); await openFirst('7-5', 5000, () => true); assert.deepEqual(o.asked, ['a-1.webp', 'b-4.webp'], 'one that fails is left to the level');
  await openFirst('9-99', 5000, () => true); assert.equal(o.asked.length, 2); forget(null); t = Date.now(); await openFirst('7-5', 5000, () => true); assert.ok(Date.now() - t < 50);
});
test('THE CARD\'S RING goes by size: how much of what this level opens with is in, whoever asked for it', async () => {
  forget({ ...L, kb: L.files.map((_, i) => (i === 0 ? 100 : 300)) }); line(2); assert.equal(shareIn(new Set(['x'])), null, 'no level is opening'); await openFirst('7-5', 5000, () => true);
  assert.equal(shareIn(new Set()), null); assert.equal(shareIn(new Set(['x.webp'])), 0); assert.equal(shareIn(new Set(['a-1.webp'])), 0.25); assert.equal(shareIn(new Set(['a-1.webp', 'b-4.webp', 'stage.bed-2.webm'])), 1); leaveLine(); assert.equal(shareIn(new Set(['a-1.webp'])), null);
});
test('a file that did not come is asked for again; a level with no list asks for nothing', async () => {
  forget(L); const o = line(2, ['b-4.webp']); await fetchNext('7-5'); leaveLine(); await fetchNext('7-5'); assert.equal(o.asked.filter((f) => f === 'b-4.webp').length, 2); await sleep(40); const n = o.asked.length; await fetchNext('9-99'); assert.equal(o.asked.length, n);
});
test('WHILE HE PLAYS: only once his own level is in, one at a time, not in a fight, and it stops when told', async () => {
  forget(L); const o = line(4); let calm = false; const stop = fetchWhilePlaying('7-5', '7-6', () => calm, 5); await sleep(150); assert.ok(!o.asked.some((f) => /^n|next/.test(f)), `in a fight: ${o.asked}`);
  const before = o.asked.length; calm = true; o.most = 0; await sleep(420); assert.ok(o.asked.length > before); assert.equal(o.most, 1, 'one at a time'); const mine = o.asked.findIndex((f) => /^n|next/.test(f)); assert.ok(mine < 0 || ['a-1.webp', 'b-4.webp', 'c-5.webp', 'stage.bed-2.webm', 'idle-yawn-3.webp'].every((f) => o.asked.indexOf(f) < mine && o.asked.includes(f)), `his own first: ${o.asked}`);
  stop(); const n = o.asked.length; await sleep(300); assert.ok(o.asked.length <= n + 1); assert.equal(new Set(o.asked).size, o.asked.length);
});
test('the line: held twice it is free when both let go; letting go twice counts once; it never waits for good', async () => {
  const a = holdLine(), b = holdLine(); let free = false; void lineFree().then(() => { free = true; }); a(); a(); await sleep(5); assert.ok(lineHeld() && !free); b(); await sleep(5); assert.ok(free && !lineHeld()); await lineFree();
  const c = holdLine(); await lineFree(20); assert.ok(lineHeld(), 'the time was up'); c();
});
test('no level on the recorded list names a file past its end: two lists merged row by row count by different numbers, and the start screen threw as it fetched ahead (ENG-W6A found it on the join of 12-30)', () => {
  const Q = JSON.parse(fs.readFileSync(new URL('./stageFiles.json', import.meta.url), 'utf8')) as { files: string[]; levels: Record<string, number[][]> }, past = (levels: Record<string, number[][]>) => Object.entries(levels).filter(([, v]) => v.flat().some((i) => !Q.files[i])).map(([k]) => k);
  assert.deepEqual(past(Q.levels), []); assert.equal(new Set(Q.files).size, Q.files.length); assert.deepEqual(past({ ...Q.levels, '5-M': [[Q.files.length], [], []] }), ['5-M'], 'and it would see one');
});
test('WHO HE CAME FOR BEFORE WHAT IS TOLD AFTER (the lead, 12-31): no guardian\'s level opens with the story\'s own pages; 10 MB of them stood before 1-10\'s snake, who was a gray cone for 6 s on a slow line; they come while he plays', () => {
  const Q = JSON.parse(fs.readFileSync(new URL('./stageFiles.json', import.meta.url), 'utf8')) as { files: string[]; levels: Record<string, number[][]> }, page = (i: number) => /^story\/(hd|plates)\/|^characters\/(cels-\d|crier-under)/.test(Q.files[i]), his = Object.keys(Q.levels).filter((id) => /-10$|^S-1$/.test(id)); assert.equal(his.length, 11);
  for (const id of his) assert.deepEqual([...Q.levels[id][0], ...Q.levels[id][1]].filter(page).map((i) => Q.files[i]), [], `${id}: node tools/perf/recordfiles.mjs <dist> --only ${id}`);
  assert.ok(his.filter((id) => Q.levels[id][2].some(page)).length >= 8, 'and they are not lost: the story after him has them');
});
test('the recorded list: every level of the game, and every file of it is there', () => {
  const Q = JSON.parse(fs.readFileSync(new URL('./stageFiles.json', import.meta.url), 'utf8')) as { files: string[]; levels: Record<string, number[][]> };
  // (12-30: two recordings merged line by line left 5-M numbers past the list's end: the game threw on its start screen, and 5-M never got past its loading picture)
  const past = Object.entries(Q.levels).flatMap(([id, sets]) => (sets.some((l) => l.some((i) => !(i in Q.files))) ? [id] : [])); assert.deepEqual(past, [], 'numbers with no file: never merge this list, record it again (tools/perf/recordfiles.mjs)');
  // (each opens with Pokey's movements, a forest and at least 50 files: the first recording was made with the game's getting ready switched off and held half of it)
  const ids = [...Array.from({ length: 100 }, (_, i) => `${Math.floor(i / 10) + 1}-${(i % 10) + 1}`), '4-D', '5-M', 'S-1'];
  for (const id of ids) for (const set of [0, 1]) { const f = (Q.levels[id]?.[set] ?? []).map((i) => Q.files[i]); assert.ok(f.length >= 50 && (id === '4-D' || f.includes('hero/clips/move-run.webp')) && (/-10$/.test(id) || f.some((n) => n.startsWith('backdrops/'))), `${id} opens with ${f.length} files: tools/perf/recordfiles.mjs`); }
  const gone = Q.files.filter((f) => !fs.existsSync(new URL(`../assets/${f}`, import.meta.url))); assert.deepEqual(gone, [], 'renamed or gone: record again (tools/perf/recordfiles.mjs)');
});
