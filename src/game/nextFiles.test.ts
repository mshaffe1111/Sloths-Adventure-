/** THE NEXT LEVEL'S FILES BEFORE THEY ARE NEEDED (nextFiles.ts), and who has the line (audio/line.ts): DIRECT-63 for the lead, 12-24 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { EVERY, fetchNext, fetchWhilePlaying, forget, inOrder, leaveLine, shareIn, withEvery } from './nextFiles.ts';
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
test('no sound is asked for while a picture is on its way; nothing is asked for twice', async () => {
  forget(L); const o = line(20), p = fetchNext('7-5'); await sleep(8); assert.deepEqual(o.asked, ['a-1.webp']); await p; assert.deepEqual(o.asked, ['a-1.webp', 'b-4.webp', 'stage.bed-2.webm', 'c-5.webp', 'idle-yawn-3.webp']);
  await fetchNext('7-5'); await fetchNext('7-6'); assert.deepEqual(o.asked.slice(5).sort(), ['n1-6.webp', 'n2-7.webp', 'next.bed-8.webm'], 'and of the next one only what is new');
});
test('WHAT EVERY LEVEL OPENS WITH is a list of its own, and comes first', async () => {
  assert.deepEqual(withEvery(L).levels[EVERY][0], [0]); forget(L); const o = line(2); await fetchNext(EVERY); assert.deepEqual(o.asked, ['a-1.webp']); await fetchNext('7-6'); assert.ok(!o.asked.slice(1).includes('a-1.webp'));
});
test('HE HAS TAPPED: nothing more is fetched ahead; what is on its way for his level comes in, what is not stops', async () => {
  forget(L); const o = line(20); void fetchNext('7-5'); await sleep(30); leaveLine(); await sleep(120); assert.deepEqual(o.asked, ['a-1.webp', 'b-4.webp']);
});
test('THE CARD\'S RING goes by size: how much of what this level opens with is in, whoever asked for it', async () => {
  forget({ ...L, kb: L.files.map((_, i) => (i === 0 ? 100 : 300)) }); line(2); leaveLine('7-5'); assert.equal(shareIn(new Set(['x'])), null, 'the list is not here yet'); await sleep(10);
  assert.equal(shareIn(new Set()), null); assert.equal(shareIn(new Set(['x.webp'])), 0); assert.equal(shareIn(new Set(['a-1.webp'])), 0.25); assert.equal(shareIn(new Set(['a-1.webp', 'b-4.webp', 'stage.bed-2.webm'])), 1); leaveLine(); assert.equal(shareIn(new Set(['a-1.webp'])), null);
});
test('a file that did not come is asked for again; a level with no list asks for nothing', async () => {
  forget(L); const o = line(2, ['b-4.webp']); await fetchNext('7-5'); leaveLine(); await fetchNext('7-5'); assert.equal(o.asked.filter((f) => f === 'b-4.webp').length, 2); const n = o.asked.length; await fetchNext('9-99'); assert.equal(o.asked.length, n);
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
test('the recorded list: every level of the game, and every file of it is there', () => {
  const Q = JSON.parse(fs.readFileSync(new URL('./stageFiles.json', import.meta.url), 'utf8')) as { files: string[]; levels: Record<string, number[][]> };
  // (each opens with Pokey's movements, a forest and at least 50 files: the first recording was made with the game's getting ready switched off and held half of it)
  const ids = [...Array.from({ length: 100 }, (_, i) => `${Math.floor(i / 10) + 1}-${(i % 10) + 1}`), '4-D', '5-M'];
  for (const id of ids) for (const set of [0, 1]) { const f = (Q.levels[id]?.[set] ?? []).map((i) => Q.files[i]); assert.ok(f.length >= 50 && (id === '4-D' || f.includes('hero/clips/move-run.webp')) && (/-10$/.test(id) || f.some((n) => n.startsWith('backdrops/'))), `${id} opens with ${f.length} files: tools/perf/recordfiles.mjs`); }
  const gone = Q.files.filter((f) => !fs.existsSync(new URL(`../assets/${f}`, import.meta.url))); assert.deepEqual(gone, [], 'renamed or gone: record again (tools/perf/recordfiles.mjs)');
});
