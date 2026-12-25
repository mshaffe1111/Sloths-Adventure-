/**
 * nextFiles — THE NEXT LEVEL'S FILES, FETCHED BEFORE THEY ARE NEEDED (DIRECT-63 for the lead, 12-24: "nobody waits on a title card"). stagePreload.ts gets a level's sheets ready by what its entry in the list says; most of what a built
 * level draws was only asked for once its title card was up. Here every level has the list of the files it asks for (stage-files.json, made by the build from stageFiles.json, which is recorded from the running game:
 * tools/perf/recordfiles.mjs), and they are fetched as PLAIN FILES, into the browser's own cache: nothing is decoded and nothing is kept, so it costs the phone no memory; the level's own ask then finds them there.
 *   on the map, for the level picked; behind the cleared card, a world's story or a boss's card, for the one that comes: several at a time, pictures first, then its music
 *   while he plays: the next level only, one file at a time, once all of this one is in, and only while `calm()` says so (no fight, no story picture, no pause)
 * Once the offline store holds the game (its worker answers for the page) there is nothing to fetch, and nothing is.
 */
import { lineAhead, lineHeld } from '../audio/line.ts';
import { difficulty } from './difficulty.ts';

/** for each level: what it needs to open on Normal, the same on Easy, and what it asks for once he stands in it (recordfiles.mjs) */
interface Lists { files: string[]; levels: Record<string, number[][]>; /** each file's size (KB) */ kb?: number[] }
/** so many at a time while nobody plays (a browser opens six to one address; two are left for what is asked for meanwhile) */
const MANY = 4;

let lists: Promise<Lists | null> | null = null;
const base = (): string => (import.meta as unknown as { env?: { BASE_URL?: string } }).env?.BASE_URL ?? '/';
/** the build's list, asked for once; null where there is none (the dev server, a test, the Android app, which has its files with it, `?nextfiles=0`) */
function load(): Promise<Lists | null> {
  if (lists) return lists;
  if (typeof fetch === 'undefined' || typeof location === 'undefined' || /[?&]nextfiles=0\b/.test(location.search) || !(import.meta as unknown as { env?: { PROD?: boolean; VITE_STORE_BUILD?: string } }).env?.PROD || (import.meta as unknown as { env?: { VITE_STORE_BUILD?: string } }).env?.VITE_STORE_BUILD === '1') return Promise.resolve(null);
  return (lists = fetch(`${base()}stage-files.json`).then((r) => (r.ok ? (r.json() as Promise<Lists>) : null)).then((L) => L && withEvery(L)).catch(() => { lists = null; return null; }));
}
/** what every level opens with, as a level of its own: Pokey's movements, 2 MB, the same files a hundred times (the title and the map bring them in: App.tsx) */
export const EVERY = '*';
export function withEvery(L: Lists): Lists {
  const all = Object.values(L.levels), count = new Map<number, number>();
  for (const g of all) for (const i of g[0] ?? []) count.set(i, (count.get(i) ?? 0) + 1);
  const every = [...count].filter(([, n]) => n >= all.length * 0.95).map(([i]) => i);
  return { ...L, levels: { ...L.levels, [EVERY]: [every, every, []] } };
}
const music = (f: string) => /\.(webm|mp3)$/.test(f);
/** his idle clips, 3 MB: he shows them only when he has stood for a while (heroClips: warmLateClips), so they come last */
const idle = (f: string) => /^(idle-yawn|belly-scratch|look-around|wave|cheer)-/.test(f);
/** three of his clips, 1 MB: the opening waits for them as for the rest (lateClips.test.ts), but no level begins with them, so of what it opens with they are fetched last */
const soon = (f: string) => /^(hurt|push|move-mega)-/.test(f);
/** a level's files in the order they are wanted: what it opens with on this setting; its music; what it asks for later; what he does when nothing happens */
export function inOrder(L: Lists, id: string, set: 'normal' | 'easy' = difficulty()): string[][] {
  const g = (L.levels[id] ?? []).map((q) => q.map((i) => L.files[i]).filter(Boolean)), open = g[set === 'easy' ? 1 : 0] ?? [], other = [...(g[2] ?? []), ...(g[set === 'easy' ? 0 : 1] ?? [])].filter((f, i, all) => !open.includes(f) && all.indexOf(f) === i);
  const opens = open.filter((f) => !music(f) && !idle(f));
  return [[...opens.filter((f) => !soon(f)), ...opens.filter(soon)], [...open, ...other].filter(music), other.filter((f) => !music(f) && !idle(f)), [...open, ...other].filter(idle)];
}

/** the files that are in (or on their way) this session, by name */
const asked = new Set<string>();
let turn = 0, now: { id: string; on: Promise<void> } | null = null;

/** the offline store, still filling, steps aside while these come in (src/sw-line.js) */
function store(say: 'hold' | 'go'): void {
  if (typeof navigator === 'undefined' || !navigator.serviceWorker?.getRegistration) return;
  void navigator.serviceWorker.getRegistration().then((r) => r?.installing?.postMessage(`line:${say}`)).catch(() => {});
}

/** what is on its way, and how to stop it */
const going = new Map<string, AbortController>();
async function one(f: string): Promise<void> {
  if (asked.has(f)) return;
  asked.add(f);
  store('hold');
  const stop = new AbortController();
  going.set(f, stop);
  try {
    const r = await fetch(`${base()}assets/${f}`, { signal: stop.signal });
    // (read to its end, or the browser keeps nothing of it; and let go piece by piece: as a blob each stayed in memory till the page next tidied up)
    if (!r.ok) asked.delete(f);
    else if (r.body) { const q = r.body.getReader(); while (!(await q.read()).done); } else await r.blob();
  } catch { asked.delete(f); } finally { going.delete(f); }
}
/** the offline store answers for this page: everything is on the phone */
const stored = () => typeof navigator !== 'undefined' && !!navigator.serviceWorker?.controller;
const saves = () => !!(navigator as unknown as { connection?: { saveData?: boolean } }).connection?.saveData;
const sleep = (ms: number) => new Promise<void>((r) => { setTimeout(r, ms); });

/**
 * fetch this level's files now, several at a time (what it opens with, its music, what comes later); asked for again it goes on; another level's takes its place (what is on its way comes in). Before the tap only: a level that opens
 * asks for its own (leaveLine), for its layout may be rolled, and the list then names pieces it has not got
 */
export function fetchNext(id: string): Promise<void> {
  if (now?.id === id) return now.on;
  const mine = ++turn, job = { id, on: Promise.resolve() };
  now = job;
  lineAhead(true);
  job.on = (async () => {
    const L = stored() ? null : await load();
    if (mine !== turn) return;
    if (!L?.levels[id]) { lineAhead(false); return; }
    for (const p of [...(id === EVERY ? [] : inOrder(L, EVERY).slice(0, 1)), ...inOrder(L, id)]) await Promise.all(Array.from({ length: id === EVERY ? 2 : MANY }, async () => { while (p.length && mine === turn) await one(p.shift()!); }));
    if (mine === turn) { lineAhead(false); store('go'); }
  })();
  return job.on;
}
/** he has tapped `id`: nothing more is fetched ahead, what is on its way and not for this level's opening stops, the line is the level's; and the store waits till it lets it go (audio/line.ts) */
export function leaveLine(id?: string): void {
  const mine = ++turn;
  now = null;
  lineAhead(false);
  opens = null;
  if (!stored() && (id || going.size)) void load().then((L) => {
    const list = L && id ? inOrder(L, id)[0] : [], want = new Set(list);
    if (L?.kb && list.length && mine === turn) { const at = new Map(L.files.map((f, i) => [f, L.kb![i] ?? 0])); opens = list.map((f) => [f, at.get(f) ?? 0]); }
    for (const [f, stop] of going) if (!want.has(f)) stop.abort();
  });
  if (!stored()) void (async () => { do { store('hold'); await sleep(1500); } while (lineHeld() && mine === turn); if (mine === turn) store('go'); })();
}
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
    const files = L ? [...inOrder(L, here), ...(next ? inOrder(L, next) : [])].flat() : [];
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
export function forget(l: Lists | null = null): void { asked.clear(); lists = l && Promise.resolve(withEvery(l)); now = null; turn++; }
