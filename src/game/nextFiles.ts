/**
 * nextFiles — THE NEXT LEVEL'S FILES, FETCHED BEFORE THEY ARE NEEDED (DIRECT-63 for the lead, 12-24: "nobody waits on a title card"). stagePreload.ts gets a level's sheets ready by what its entry in the list says; most of what a built
 * level draws was only asked for once its title card was up. Here every level has the list of the files it asks for (stage-files.json, made by the build from stageFiles.json, which is recorded from the running game:
 * tools/perf/recordfiles.mjs), and they are fetched as PLAIN FILES, into the browser's own cache: nothing is decoded and nothing is kept, so it costs the phone no memory; the level's own ask then finds them there.
 *   on the map, for the level picked; behind the cleared card, a world's story or a boss's card, for the one that comes: several at a time, pictures first, then its music
 *   while he plays: the next level only, one file at a time, once all of this one is in, and only while `calm()` says so (no fight, no story picture, no pause)
 * Once the offline store holds the game (its worker answers for the page) there is nothing to fetch, and nothing is.
 */
import { lineAhead, lineHeld } from '../audio/line.ts';
import { putOff } from './atlasLoader.ts';
import { difficulty } from './difficulty.ts';
import { didNotCome } from './notThere.ts'; // (ENG-W6LEAF)

/** for each level: what it needs to open on Normal, the same on Easy, and what it asks for once he stands in it (recordfiles.mjs); of all these, what is on the screen while he only stands there, and what comes onto it further along, the nearest first (tools/perf/wholeLevel.ts) */
interface Lists { files: string[]; levels: Record<string, number[][]>; /** each file's size (KB), and what it is worth (fileRank.ts) */ kb?: number[]; rank?: number[] }
/** so many at a time while nobody plays (a browser opens six to one address; two are left for what is asked for meanwhile) */
const MANY = 4;

let lists: Promise<Lists | null> | null = null;
const base = (): string => (import.meta as unknown as { env?: { BASE_URL?: string } }).env?.BASE_URL ?? '/';
/** the build's list, asked for once; null where there is none (the dev server, a test, the Android app, which has its files with it, `?nextfiles=0`) */
function load(): Promise<Lists | null> {
  if (lists) return lists;
  if (typeof fetch === 'undefined' || typeof location === 'undefined' || /[?&]nextfiles=0\b/.test(location.search) || !(import.meta as unknown as { env?: { PROD?: boolean; VITE_STORE_BUILD?: string } }).env?.PROD || (import.meta as unknown as { env?: { VITE_STORE_BUILD?: string } }).env?.VITE_STORE_BUILD === '1') return Promise.resolve(null);
  return (lists = fetch(`${base()}stage-files.json`).then((r) => (r.ok ? (r.json() as Promise<Lists>) : null)).catch(() => { lists = null; return null; }));
}
/** the list, before anything of it is needed (the title) */
export const askList = (): void => { if (!stored()) void load(); };
const music = (f: string) => /\.(webm|mp3)$/.test(f);
/** his idle clips, 3 MB: he shows them only when he has stood for a while (heroClips: warmLateClips), so they come last */
const idle = (f: string) => /^(idle-yawn|belly-scratch|look-around|wave|cheer)-/.test(f);
/** three of his clips, 1 MB: the level opens without them, and they come in this order (heroClips: SOON_CLIPS) */
const soonAt = (f: string) => ['move-mega-', 'push-', 'hurt-'].findIndex((n) => f.startsWith(n)), soon = (f: string) => soonAt(f) >= 0;
/** a file so small (KB) costs its asking, not the line */
const SMALL = 40;
/** the files' part in the order within one worth, for a level of `world`. Of what he stands on: the level's own pieces (4-9's tower stood behind the falls and the props of all World 4); the small ones; the big sheets of his world
 *  (most levels that open with it are in it); then those of others, by how many levels share one times its size (3-4's glowworms and its rope stood behind 1 MB of another world's rivers: no worm, and a bare line). 0 to nearly 1 */
interface Use { n: number; world: string | null }
const uses = new WeakMap<Lists, Use[]>();
function usesOf(L: Lists): Use[] {
  const had = uses.get(L);
  if (had) return had;
  const by: Array<Map<string, number>> = L.files.map(() => new Map());
  for (const [id, g] of Object.entries(L.levels)) for (const i of new Set([...(g[0] ?? []), ...(g[1] ?? [])])) { const w = id.split('-')[0]; by[i].set(w, (by[i].get(w) ?? 0) + 1); }
  const out = by.map((m) => { const n = [...m.values()].reduce((a, b) => a + b, 0), top = [...m].sort((a, b) => b[1] - a[1])[0]; return { n, world: top && top[1] * 2 > n ? top[0] : null }; });
  uses.set(L, out);
  return out;
}
function placeOf(L: Lists, i: number, world: string): number {
  if (L.rank?.[i] !== 1) return 0;
  const u = usesOf(L)[i], kb = L.kb?.[i] ?? 99;
  if (u.n <= 2) return Math.max(0, u.n - 1) * 0.1;
  return kb <= SMALL ? 0.2 : (u.world === world ? 0.3 : 0.6) + 0.29 * Math.min(1, (u.n * kb) / 40000);
}
/** THE FIRST VIEW COMES FIRST (the lead, 12-30: on a poor line 7-8's stone guard stood before him as a gray box for 25 s and more, and a guardian's fight had no guardian for 40, behind portraits of the story after it). By what the level
 *  was SEEN to draw (tools/perf/wholeLevel.ts), then by worth: 0 the floor, seen or not (nothing painted is drawn before its sheets are in), and what he meets in the first view; 1 its forest; 2 his own poses, and what is small; 3 the pieces further along, the nearest first; 4 the scenery there and his
 *  walk; 5 what no walk has seen (what a fight shows late, what another layout holds); 6 scenery of that kind. The story's portraits, which no walk has seen, are not among what it opens with at all (inOrder). A list without those groups goes by worth alone, as before */
function turnOf(L: Lists, id: string): (i: number) => number {
  const g = L.levels[id] ?? []; if (!g[3]?.length) return () => 0;
  const first = new Set(g[3]), met = new Map((g[4] ?? []).map((i, k) => [i, k / 1000]));
  return (i) => {
    const r = L.rank?.[i] ?? 0, kb = L.kb?.[i] ?? 99, wood = r >= SCENERY && r < AFTER;
    if (r === 0 || first.has(i)) return wood ? 1 : 0;
    if (r < 1 || (r === 1 && kb <= SMALL)) return 2;
    const k = met.get(i); if (k !== undefined) return (wood ? 4 : 3) + k;
    return wood ? 6 : 5;
  };
}
/** a level's files in the order they are wanted: what it opens with on this setting, the first view's before all else (turnOf), the floor first and the far strips last (fileRank.ts); three of his clips and its music; what it asks for later; what he does when nothing happens */
export function inOrder(L: Lists, id: string, set: 'normal' | 'easy' = difficulty()): string[][] {
  const g = (L.levels[id] ?? []).map((q) => q.map((i) => L.files[i]).filter(Boolean)), open = g[set === 'easy' ? 1 : 0] ?? [], other = [...(g[2] ?? []), ...(g[set === 'easy' ? 0 : 1] ?? [])].filter((f, i, all) => !open.includes(f) && all.indexOf(f) === i);
  const when = turnOf(L, id), rank = new Map(L.files.map((f, i) => [f, when(i) * 1e4 + (L.rank?.[i] ?? 0) + placeOf(L, i, id.split('-')[0])])), play = (f: string) => !music(f) && !idle(f) && !soon(f), drawn = new Set([...(L.levels[id]?.[3] ?? []), ...(L.levels[id]?.[4] ?? [])].map((i) => L.files[i])), story = new Set(L.files.filter((f, i) => (L.rank?.[i] ?? 0) >= AFTER && !drawn.has(f)));
  const nr = new Map(L.files.map((f, i) => [f, i])), worth = (f: string) => L.rank?.[nr.get(f)!] ?? 0, first = open.filter((f) => play(f) && !story.has(f)), all = [...open, ...other];
  return [first.map((f, i) => [f, i] as const).sort(([f, i], [q, k]) => rank.get(f)! - rank.get(q)! || i - k).map(([f]) => f), [...all.filter(soon).sort((f, q) => soonAt(f) - soonAt(q)), ...all.filter(music)], [...other.filter((f) => play(f) && !story.has(f)), ...all.filter((f) => play(f) && story.has(f)).sort((f, q) => worth(f) - worth(q)) /* (a talk's own, in their order: fileRank.ts) */], all.filter(idle)];
}

/** what a guardian's level brings for the stories still to come, and not for its own talk: the rest of the cast (the list's sixth group). After the next level, which he may play sooner (the lead, 1-1: 10-1 was not in when 9-10's fight was won) */
const spareOf = (L: Lists, id: string): string[] => (L.levels[id]?.[5] ?? []).map((i) => L.files[i]).filter(Boolean);

/** the files that are in (or on their way) this session, by name */
const asked = new Set<string>();
let turn = 0, now: { id: string; on: Promise<boolean> } | null = null;

/** the offline store, still filling, steps aside while these come in (src/sw-line.js) */
function store(say: 'hold' | 'go'): void {
  if (typeof navigator === 'undefined' || !navigator.serviceWorker?.getRegistration) return;
  void navigator.serviceWorker.getRegistration().then((r) => r?.installing?.postMessage(`line:${say}`)).catch(() => {});
}

/** what is on its way: how to stop it, and when it is in; and when a byte last came */
const going = new Map<string, { stop: AbortController; on: Promise<void> }>();
let heard = 0;
function one(f: string, priority: 'low' | 'auto' = 'auto'): Promise<void> {
  if (asked.has(f)) return going.get(f)?.on ?? Promise.resolve();
  asked.add(f);
  store('hold');
  const stop = new AbortController();
  const on = (async () => {
    try {
      const r = await fetch(`${base()}assets/${f}`, { signal: stop.signal, priority });
      heard = Date.now();
      // (read to its end, or the browser keeps nothing of it; and let go piece by piece: as a blob each stayed in memory till the page next tidied up)
      if (!r.ok) { asked.delete(f); void didNotCome(new URL(`${base()}assets/${f}`, location.href).href, r.status); } // (ENG-W6LEAF)
      else if (r.body) { const q = r.body.getReader(); while (!(await q.read()).done) heard = Date.now(); } else await r.blob();
    } catch { asked.delete(f); } finally { going.delete(f); }
  })();
  if (asked.has(f)) going.set(f, { stop, on });
  return on;
}
/** what a level's first view draws, by name (tools/perf/wholeLevel.ts), and the floor */
const viewOf = (L: Lists | null, id: string): Set<string> => { const g = L?.levels[id]; return new Set(g?.[3]?.length ? [...g[3], ...g.slice(0, 2).flat().filter((i) => L!.rank?.[i] === 0)].map((i) => L!.files[i]) : []); };
/** `f` is not of the first view, and something that is, is on its way: `f` waits. Four that share a poor line all come at its last moment (5-10's queen, first in the row, was in 55 s after the tap) */
const holdsBack = (f: string, view: ReadonlySet<string>): boolean => view.size > 0 && !view.has(f) && [...going.keys()].some((q) => view.has(q));
const nextIn = (): Promise<void> => Promise.race([...going.values()].map((q) => q.on));
/** the offline store answers for this page: everything is on the phone */
const stored = () => typeof navigator !== 'undefined' && !!navigator.serviceWorker?.controller;
const saves = () => !!(navigator as unknown as { connection?: { saveData?: boolean } }).connection?.saveData;
const sleep = (ms: number) => new Promise<void>((r) => { setTimeout(r, ms); });

let tell: () => void = () => {}, told = new Promise<void>((r) => { tell = r; });
/** resolves once a new player's prologue is in (fetchNext's `before`), at once where there is nothing to fetch, and as he taps: the front page's big clips come after it (FRONT, 1-1) */
export const prologueIn = (): Promise<void> => told;
/** ... or after `ms`, whatever became of it */
export const afterPrologue = (ms = 20000): Promise<void> => Promise.race([told, sleep(ms)]);
/** there is none to wait for (any more) */
export const noPrologue = (): void => tell();
/**
 * fetch this level's files now, several at a time (what it opens with, its music, what comes later); asked for again it goes on; another level's takes its place (what is on its way comes in). Before the tap only: then openFirst.
 * True once it has all it opens with and is still the one wanted (the rest goes on coming): only now is the level made ready (stagePreload.ts asks for its pictures all at once, and on a slow line that is no order at all)
 * `before`: a few files that come first, one after the other and at low priority: a new player's prologue (storyOpening.ts openingFiles; the lead, 1-1)
 * `scene`: he watches what comes after the level `of`: whatever the page he reads asks for goes first (`may` the k-th of the four go on now?), and what the scenes still to come of `of` need goes before all the next level does not open with (the lead, 1-1: the two
 * soldiers at the gates after 9-10 never stood there while their four pages were read, and World 10's animals had the line)
 */
export function fetchNext(id: string, before: readonly string[] = [], scene?: { of: string; may: (k: number) => boolean }): Promise<boolean> {
  if (stored()) { tell(); return Promise.resolve(true); }
  if (now?.id === id) return now.on;
  if (!before.length) tell();
  const mine = ++turn, job = { id, on: Promise.resolve(false) };
  now = job;
  lineAhead(true);
  job.on = (async () => {
    const L = await load();
    if (mine !== turn) return false;
    const [open, ...rest] = L?.levels[id] ? inOrder(L, id).flatMap((g, i) => (i === 0 && scene ? [g, spareOf(L, scene.of)] : [g])).concat([spareOf(L, id)]) : [[]], view = viewOf(L, id), get = (p: string[]) => Promise.all(Array.from({ length: MANY }, async (_, k) => { while (p.length && mine === turn) if (scene && !scene.may(k)) await sleep(150); else if (holdsBack(p[0], view)) await nextIn(); else await one(p.shift()!); }));
    if (L) for (const f of before) { if (mine !== turn) return false; await one(f, 'low'); }
    tell();
    await get(open);
    if (mine !== turn) return false;
    void (async () => { for (const p of rest) await get(p); if (mine === turn) { lineAhead(false); store('go'); } })();
    return true;
  })();
  return job.on;
}
/** nothing more is fetched ahead; what is on its way and not in `want` stops; and the store waits till nobody holds the line (audio/line.ts) */
export function leaveLine(want: ReadonlySet<string> = new Set()): number {
  const mine = ++turn;
  tell();
  now = opens = null;
  lineAhead(false);
  for (const [f, q] of going) if (!want.has(f)) q.stop.abort();
  if (!stored()) void (async () => { do { store('hold'); await sleep(1500); } while (lineHeld() && mine === turn); if (mine === turn) store('go'); })();
  return mine;
}
/** something of the first view is still on its way as the time is up: so long more (ms), for that alone (the lead, 12-30: the card "may hold longer for the first view"). With the level's other pictures asked for beside it, 5-7's soldier
 *  came 19 s after he stood; alone on the line he needed 6 s more */
const LONGER = 8000;
/** a line on which no byte has come for so long (ms) is left to the level's own wait (pictureHold.ts) */
const DEAD = 12000;
/**
 * HE HAS TAPPED `id`. Under its title card what it opens with comes in first, in the order of its worth, as plain files; only then is the level built, and finds them here. For `ms` at the most, and so much as LONGER more while something of the first view is still on its way: what has not come by then the level asks
 * for itself, and the card's own limit goes on counting (App.tsx takes this wait off it). At once when nothing is missing, or there is no list. `live` false: another start has taken its place
 */
export async function openFirst(id: string, ms: number, live: () => boolean): Promise<void> {
  if (stored()) { leaveLine(); return; }
  const until = Date.now() + ms, L = await Promise.race([load(), sleep(3000).then(() => null)]);
  if (!live()) return;
  const list = L?.levels[id] ? inOrder(L, id)[0] : [], view = viewOf(L, id), mine = leaveLine(new Set(list));
  if (L?.kb && list.length) { const at = new Map(L.files.map((f, i) => [f, L.kb![i] ?? 0])); opens = list.map((f) => [f, at.get(f) ?? 0]); }
  // (what the screen before it still wants of the scenery steps back)
  const worth = new Map(L?.files.map((f, i) => [f, L.rank?.[i] ?? 0])), sizes = new Map(L?.files.map((f, i) => [f, L.kb?.[i] ?? 0])), name = (u: string) => u.slice(u.lastIndexOf('/') + 1);
  if (list.length) putOff((u) => (worth.get(name(u)) ?? 0) >= SCENERY);
  heard = Date.now();
  const todo = list.filter((f) => !asked.has(f) || going.has(f)), short = () => (going.size > 0 && [...going.keys()].some((f) => view.has(f))) || (todo.length > 0 && view.has(todo[0]));
  const on = () => live() && mine === turn && Date.now() < until + (short() ? LONGER : 0) && Date.now() - heard < DEAD;
  await Promise.race([
    // (two big ones at a time while it is the floor: a big piece that shares the line with three others comes at the last moment, 4-9's wall did)
    Promise.all(Array.from({ length: MANY }, async (_, k) => { while (todo.length && on()) if (k > 1 && (worth.get(todo[0]) ?? 0) < FLOOR && (sizes.get(todo[0]) ?? 99) > SMALL) await sleep(100); else if (holdsBack(todo[0], view)) await nextIn(); else if (Date.now() >= until && !view.has(todo[0])) return; else await one(todo.shift()!); })),
    (async () => { while (on()) await sleep(100); })(),
  ]);
  // (some of it is still on its way: a browser lets only so many pictures be asked for at once, and one that is HERE waits its turn behind those that are not: 4-9's walls did. So the first view, what he stands on and what hurts is opened now, before
  //  the level asks for the rest; held, the level's own ask finds it at once)
  if (!live() || mine !== turn || typeof Image === 'undefined' || !list.some((f) => !asked.has(f) || going.has(f))) return;
  held = list.filter((f) => (worth.get(f)! < SCENERY || view.has(f)) && asked.has(f) && !going.has(f)).map((f) => { const im = new Image(); im.src = `${base()}assets/${f}`; return im; });
  for (const end = Date.now() + 1500; live() && Date.now() < end && held.some((im) => !im.complete);) await sleep(30);
  setTimeout(() => { if (mine === turn) held = []; }, 20000);
}
/** the pictures opened first, till the level has asked for them itself (not unpacked: nothing draws them) */
let held: HTMLImageElement[] = [];
/** below this worth he stands on it or climbs it (fileRank.ts) */
const FLOOR = 2;
/** from this worth on a picture is scenery: the card's limit may cost it */
const SCENERY = 3;
/** of this worth: the story's own pictures, which a level draws only if it was seen to (sleepingPokey.ts); else they come after all it opens with, and no card waits for them */
const AFTER = 6;
/**
 * While he plays `here`: once its own files are in, the `next` level's, one at a time, each only while it is `calm()`. Off when the phone asks to save data. What this gives back stops it (the level ends; what is on its way comes in)
 */
export function fetchWhilePlaying(here: string, next: string | null, calm: () => boolean, wait = 1500): () => void {
  const mine = ++turn;
  let on = true;
  now = null;
  void (async () => {
    const L = stored() || saves() ? null : await load();
    // (the rest of its own first)
    const files = L ? [...inOrder(L, here), ...(next ? inOrder(L, next) : []), spareOf(L, here)].flat() : [];
    for (const f of files) {
      if (asked.has(f)) continue;
      while (on && mine === turn && !calm()) await sleep(wait);
      if (!on || mine !== turn) return;
      await one(f);
      await sleep(120);
    }
    store('go');
  })();
  return () => { on = false; };
}
/** what has come in this session, whoever asked for it (by name; the browser tells) */
const came = new Set<string>();
if (typeof PerformanceObserver !== 'undefined') try { new PerformanceObserver((l) => { for (const e of l.getEntries()) came.add(e.name.slice(e.name.lastIndexOf('/') + 1)); }).observe({ type: 'resource', buffered: true }); } catch { /* a browser that does not tell: the card counts pictures (pictureHold.ts) */ }
let opens: Array<[string, number]> | null = null;
/** how much of what the level he has tapped opens with is in, by size, 0 to 1: the title card's ring (ScreenVeil.tsx); null: not known */
export function shareIn(have: ReadonlySet<string> = came): number | null {
  if (!opens || !have.size) return null;
  let all = 0, got = 0;
  for (const [f, kb] of opens) { all += kb; if (have.has(f)) got += kb; }
  return all > 0 ? got / all : null;
}
/** for a test: as at the start, with this list */
export function forget(l: Lists | null = null): void { asked.clear(); lists = l && Promise.resolve(l); opens = null; now = null; turn++; told = new Promise((r) => { tell = r; }); }
