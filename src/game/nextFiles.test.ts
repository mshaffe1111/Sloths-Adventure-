/** THE NEXT LEVEL'S FILES BEFORE THEY ARE NEEDED (nextFiles.ts), and who has the line (audio/line.ts): DIRECT-63 for the lead, 12-24 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { fetchNext, fetchWhilePlaying, forget, inOrder, leaveLine, noPrologue, openFirst, prologueIn, shareIn } from './nextFiles.ts';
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
  assert.equal(rankOf('story/finds/snail.webp'), 1); assert.ok(rankOf('story/plates/w7-day.webp') >= 6, 'the story after the fight'); assert.ok(rankOf('story/plates/w7-day.webp') < rankOf('story/hd/pokey-0.webp') && rankOf('story/hd/pokey-0.webp') < rankOf('characters/cels-0.webp'), 'of a talk the painting it stands in first, then the three, then the crowd');
  assert.equal(rankOf('pickups/petal.webp'), 1); assert.equal(rankOf('w3-36/glowworm.webp'), 1, 'a creature that hangs in his way');
});
test('THE FIRST VIEW COMES FIRST (the lead, 12-30): what stands before him, big or not; its forest; his poses and the small; then the nearest; and the story\'s portraits are no part of what a card waits for', () => {
  const f: Array<[string, number]> = [['ground/w7.webp', 310], ['hero/hero-vine.webp', 96], ['story/hd/guard-0.webp', 507], ['characters/cels-4.webp', 742], ['enemies/eagle-atlas.webp', 294], ['w7/far-room.webp', 400], ['w7/next-room.webp', 400], ['pickups/petal.webp', 5], ['backdrops/w7-far.webp', 100], ['backdrops/w7-hall.webp', 100], ['w6to10/creatures/sentry-anim-0.webp', 825], ['w7/tower.webp', 300], ['hero/clips/move-run.webp', 107], ['props/unseen.webp', 200], ['later/bat.webp', 90]];
  const at = (n: string) => f.findIndex(([q]) => q.endsWith(`${n}.webp`)), all = f.map((_, i) => i).filter((i) => i !== at('bat')), Q = { files: f.map(([n]) => n), kb: f.map(([, k]) => k), rank: f.map(([n]) => rankOf(n)), levels: { '7-8': [all, all, [at('bat')], ['far', 'sentry-anim-0', 'tower'].map((n) => (n === 'far' ? at('w7-far') : at(n))), ['move-run', 'next-room', 'w7-hall', 'far-room'].map(at)] } };
  const [open, , later] = inOrder(Q, '7-8', 'normal'), short = (q: string[]) => q.map((n) => n.split('/').pop()!.replace('.webp', ''));
  assert.deepEqual(short(open), ['w7', 'tower', 'sentry-anim-0', 'w7-far', 'hero-vine', 'petal', 'next-room', 'far-room', 'move-run', 'w7-hall', 'unseen', 'eagle-atlas'], 'the floor always, though no walk saw it');
  assert.deepEqual(short(later), ['bat', 'guard-0', 'cels-4'], 'fetched while he plays');
  Q.levels['7-8'][3].push(at('guard-0')); assert.deepEqual(short(inOrder(Q, '7-8', 'normal')[0]).slice(0, 5), ['w7', 'tower', 'sentry-anim-0', 'guard-0', 'w7-far'], 'one that the level itself was seen to draw is his like any other');
});
test('NOTHING SHARES THE LINE WITH THE FIRST VIEW: what comes after it waits till it is in, under the card and ahead of the tap; then several at a time again', async () => {
  const files = ['guard-1.webp', 'floor-2.webp', 'a-3.webp', 'b-4.webp', 'c-5.webp'], Q = { files, kb: [2000, 100, 10, 10, 10], rank: [2, 0, 1, 1, 1], levels: { '7-8': [[2, 3, 0, 4, 1], [2, 3, 0, 4, 1], [], [0, 1], [2, 3, 4]] } };
  for (const go of [() => openFirst('7-8', 5000, () => true), () => fetchNext('7-8')]) {
    const log: string[] = []; forget(Q); globalThis.fetch = (async (u: string) => { const f = String(u).split('/').pop()!; log.push(`+${f[0]}`); await sleep(f.startsWith('guard') ? 60 : 10); log.push(`-${f[0]}`); return { ok: true, blob: async () => null }; }) as unknown as typeof fetch;
    await go(); assert.deepEqual(log.slice(0, 4), ['+f', '+g', '-f', '-g']); assert.deepEqual(log.slice(4, 7), ['+a', '+b', '+c']); leaveLine();
  }
});
test('ahead of the level a new player\'s prologue: its files one after the other, quietly, before anything of the level; not where the level is tapped meanwhile (the lead, 1-1; ENG-W6LEAF)', async () => {
  const Q = { files: ['floor-2.webp', 'a-3.webp'], kb: [100, 10], rank: [0, 1], levels: { '1-1': [[0, 1], [0, 1], []] } }, log: string[] = []; forget(Q);
  globalThis.fetch = (async (u: string, o?: { priority?: string }) => { const f = String(u).split('/').pop()!; log.push(`+${f} ${o?.priority}`); await sleep(5); log.push(`-${f}`); return { ok: true, blob: async () => null }; }) as unknown as typeof fetch;
  let said: string[] = []; void prologueIn().then(() => { said = log.filter((l) => l[0] === '-'); });
  await fetchNext('1-1', ['w1-day.webp', 'pokey-1.webp']); assert.deepEqual(log.slice(0, 5), ['+w1-day.webp low', '-w1-day.webp', '+pokey-1.webp low', '-pokey-1.webp', '+floor-2.webp auto']); assert.deepEqual(said, ['-w1-day.webp', '-pokey-1.webp'], 'whoever waits for the prologue hears of it once it is all in, and before the level is'); leaveLine();
  forget(Q); log.length = 0; const on = fetchNext('1-1', ['w1-day.webp', 'pokey-1.webp']); await sleep(2); leaveLine(); assert.equal(await on, false); assert.ok(!log.some((l) => /pokey|floor/.test(l)), log.join()); await prologueIn(); forget(Q); noPrologue(); await prologueIn();
});
test('the time is up and the guard before him is still on his way: the card holds for him alone, asks for nothing else meanwhile, and not for good; for what is further along it does not hold', async () => {
  const files = ['guard-1.webp', 'far-2.webp', 'far-3.webp'], Q = { files, kb: [2000, 900, 900], rank: [2, 1, 1], levels: { '7-8': [[1, 0, 2], [1, 0, 2], [], [0], [1, 2]] } }, on = (ms: Record<string, number>) => { const log: string[] = []; forget(Q); globalThis.fetch = (async (u: string) => { const f = String(u).split('/').pop()!; log.push(f); await sleep(ms[f[0]]); return { ok: true, blob: async () => null }; }) as unknown as typeof fetch; return log; };
  let log = on({ g: 260, f: 300 }), t = Date.now(); await openFirst('7-8', 60, () => true); assert.ok(Date.now() - t >= 250 && Date.now() - t < 420, `${Date.now() - t}`); assert.deepEqual(log, ['guard-1.webp']); leaveLine();
  log = on({ g: 10, f: 500 }); t = Date.now(); await openFirst('7-8', 60, () => true); assert.ok(Date.now() - t < 250); assert.deepEqual(log, files); leaveLine(); await sleep(500);
  on({ g: 12000, f: 1 }); t = Date.now(); await openFirst('7-8', 60, () => true); const took = Date.now() - t; assert.ok(took > 7900 && took < 8500, `${took}`); leaveLine();
});
test('the recorded list says of every level what its first view draws: a place he stands on, no more than a poor line brings under the card, and only what the level fetches', () => {
  const Q = JSON.parse(fs.readFileSync(new URL('./stageFiles.json', import.meta.url), 'utf8')) as { files: string[]; levels: Record<string, number[][]> }, kb = (i: number) => fs.statSync(new URL(`../assets/${Q.files[i]}`, import.meta.url)).size / 1024;
  for (const [id, g] of Object.entries(Q.levels)) {
    assert.equal(g.length, /^\d+-10$|^S-1$/.test(id) ? 6 : 5, `${id}: npx tsx tools/perf/wholeLevel.ts ${id} --write`); assert.ok(!g[5]?.some((i) => g.slice(0, 3).flat().includes(i)), `${id}: for the stories to come alone (1-1)`); const on = new Set(g.slice(0, 3).flat()); assert.ok(g[3].length > 1 && g[4].length, id); assert.deepEqual([...g[3], ...g[4]].filter((i) => !on.has(i)), [], id); assert.equal(new Set([...g[3], ...g[4]]).size, g[3].length + g[4].length, id);
    // (1.6 Mbit/s, the lead's poor line, brings 200 KB a second, and the card's first wait is 22 s, and up to 8 s more for this alone: nextFiles.ts openFirst. What the title was still fetching takes about 1 MB of that. The heaviest, 5-7
    //  with its soldier and its net, 4.7 MB, was in 30 s after the tap: filmed, 12-31)
    assert.ok(g[3].reduce((a, i) => a + kb(i), 0) < 5000, `${id}: its first view alone is ${g[3].reduce((a, i) => a + kb(i), 0).toFixed(0)} KB`);
  }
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

test('THE TALK AFTER A FIGHT comes in while he plays, and the painting it stands in before whoever stands in it, on every guardian\'s list (the lead, 12-31: 9-10\'s Drake sat alone for twelve seconds; 1-1: 7-10\'s talk stood before a dark wall for four)', async () => {
  await import('./headlessDom.ts'); const { scenesAfter } = await import('./afterLevel.ts'), { castOf } = await import('./storyCast.ts'), { levelConfig } = await import('./realPlay.ts'), { THORNBARK_LEVEL } = await import('./secret.ts');
  const L = JSON.parse(fs.readFileSync(new URL('./stageFiles.json', import.meta.url), 'utf8')) as { files: string[]; levels: Record<string, number[][]> }, Q = { ...L, rank: L.files.map(rankOf) }; let plates = 0;
  for (const id of [...Array.from({ length: 10 }, (_, i) => `${i + 1}-10`), 'S-1']) for (const set of ['normal', 'easy'] as const) {
    const [open, , rest] = inOrder(Q, id, set), at = (r: RegExp) => rest.map((f, i) => (r.test(f) ? i : -1)).filter((i) => i >= 0), plate = at(/^story\/plates\//), three = at(/^story\/hd\//), crowd = at(/^characters\/cels-/), cast = (f: string) => /^story\/hd\/|^characters\/cels-/.test(f);
    // (whoever is in the talk, and in what the flashback behind it opens with: those and nobody else before the next level; the rest of the cast, for the stories to come, is the list's sixth group: the ten pages of the three and the seven of the crowd are all there. ENG-W6LEAF and ENG-STEPFOOT, 1-1)
    const here = new Set(scenesAfter(id === 'S-1' ? THORNBARK_LEVEL : levelConfig(id), '').flatMap((q) => castOf(q.kind === 'flashback' ? q.panels.slice(0, 3) : q.panels)).map((c) => (typeof c === 'number' ? `characters/cels-${c}.webp` : `story/hd/${c}.webp`)));
    assert.deepEqual(rest.filter(cast).sort(), [...here].sort(), `${id} ${set}`); const spare = L.levels[id][5].map((i) => L.files[i]).filter(cast); assert.equal(new Set([...here, ...spare]).size, 17, `${id}: the whole cast`); assert.ok(!spare.some((f) => here.has(f)), id);
    assert.ok(!open.some((f) => /^story\/(hd|plates)\//.test(f)), `${id} ${set}: no card waits for them`);
    plates += plate.length; if (plate.length) assert.ok(Math.max(...plate) < Math.min(...three), `${id} ${set}`); if (crowd.length) assert.ok(Math.max(...three) < Math.min(...crowd), `${id} ${set}`);
  }
  assert.ok(plates >= 14, `${plates}`);
});
test('and whoever is only in the stories to come, after the next level: he may play that sooner (the lead, 1-1)', async () => {
  const Q = { files: ['his.webp', 'talk.webp', 'crowd.webp', 'n1.webp', 'n2.webp'], rank: [1, 6.1, 6.2, 1, 1], levels: { '9-10': [[0], [0], [1], [0], [], [2]], '10-1': [[3], [3], [4]] } };
  forget(Q); const o = line(1), stop = fetchWhilePlaying('9-10', '10-1', () => true, 5); await sleep(900); stop(); assert.deepEqual(o.asked.map((f) => f.split('/').at(-1)), ['his.webp', 'talk.webp', 'n1.webp', 'n2.webp', 'crowd.webp']);
});
test('while he reads what comes after a guardian, the page goes first: nothing is fetched while it waits, two at a time at most, and the scenes still to come before all the next level does not open with (the lead, 1-1: the two soldiers at the gates after 9-10 never stood there)', async () => {
  const Q = { files: ['his.webp', 'soldier.webp', 'n1.webp', 'n2.webp', 'n3.webp', 'late.webp'], rank: [1, 6, 1, 1, 1, 1], levels: { '9-10': [[0], [0], [], [0], [], [1]], '10-1': [[2, 3, 4], [2, 3, 4], [5]] } }, names = (o: { asked: string[] }) => o.asked.map((f) => f.split('/').at(-1));
  forget(Q); const o = line(30); let quiet = false, up = true, most = 0; const on = fetchNext('10-1', [], { of: '9-10', may: (k) => !up || (k < 2 && quiet) }), see = setInterval(() => { most = Math.max(most, o.open); }, 5);
  await sleep(400); assert.deepEqual(names(o), [], 'the page he reads is not in'); quiet = true; assert.equal(await on, true); await sleep(900); clearInterval(see); assert.deepEqual(names(o), ['n1.webp', 'n2.webp', 'n3.webp', 'soldier.webp', 'late.webp']); assert.equal(most, 2);
  // (and the scenes over, the same errand goes on as any other: nobody waits for a page any more)
  forget(Q); const q = line(5); up = true; quiet = false; void fetchNext('10-1', [], { of: '9-10', may: (k) => !up || (k < 2 && quiet) }); await sleep(50); up = false; assert.equal(await fetchNext('10-1'), true); await sleep(300); assert.equal(q.asked.length, 5);
});
test('the page hands that errand over in every scene after a level, the flashbacks too; and before a guardian the level\'s files wait till his story has opened (1-1: 6-10\'s painting came after 11 s)', () => {
  const app = fs.readFileSync(new URL('../App.tsx', import.meta.url), 'utf8'), between = app.slice(app.indexOf('  const between = '), app.indexOf('  const ahead = '));
  for (const q of ["'boss_defeat'", "'world_mid'", "'world_gate'", "screen === 'memory' && memoryPlay?.back === 'victory'"]) assert.ok(between.includes(q), q); assert.ok(app.includes('between ? { of: activeLevel.id, may:')); assert.match(app, /lineFree\(20000\)\.then\(\(\) => \{ if \(on\) ready\(activeLevel, true\); \}\)/);
});
test('the soldiers, and all that the other scenes after 9-10 show, stand on its list: in their order, and before whoever is in none of them', () => {
  const L = JSON.parse(fs.readFileSync(new URL('./stageFiles.json', import.meta.url), 'utf8')) as { files: string[]; levels: Record<string, number[][]> }, g = L.levels['9-10'][5].map((i) => L.files[i]), at = (r: RegExp) => g.findIndex((f) => r.test(f));
  assert.ok(at(/plates\/gates/) >= 0 && at(/plates\/gates/) < at(/soldier-anim/) && at(/soldier-anim/) < at(/plates\/door\./), g.join()); assert.ok(at(/plates\/door\./) < at(/hd\/meeca-/), `whoever is in none of them comes behind: ${g}`);
});
