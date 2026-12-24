/**
 * nextFiles — THE NEXT LEVEL'S FILES, FETCHED BEFORE THEY ARE NEEDED (DIRECT-63 for the lead, 12-24: "nobody waits on a title card"). stagePreload.ts gets a level's sheets ready by what its entry in the list says; most of what a built
 * level draws was only asked for once its title card was up. Here every level has the list of the files it asks for (stage-files.json, made by the build from stageFiles.json, which is recorded from the running game:
 * tools/perf/recordfiles.mjs), and they are fetched as PLAIN FILES, into the browser's own cache: nothing is decoded and nothing is kept, so it costs the phone no memory; the level's own ask then finds them there.
 *   on the map, for the level picked; behind the cleared card, a world's story or a boss's card, for the one that comes: several at a time, pictures first, then its music
 *   while he plays: the next level only, one file at a time, once all of this one is in, and only while `calm()` says so (no fight, no story picture, no pause)
 * Once the offline store holds the game (its worker answers for the page) there is nothing to fetch, and nothing is.
 */
import { difficulty } from './difficulty.ts';

/** for each level: what it needs to open on Normal, the same on Easy, and what it asks for once he stands in it (recordfiles.mjs) */
interface Lists { files: string[]; levels: Record<string, number[][]> }
/** so many at a time while nobody plays (a browser opens six to one address; two are left for what is asked for meanwhile) */
const MANY = 4;

let lists: Promise<Lists | null> | null = null;
const base = (): string => (import.meta as unknown as { env?: { BASE_URL?: string } }).env?.BASE_URL ?? '/';
/** the build's list, asked for once; null where there is none (the dev server, a test, `?nextfiles=0`) */
function load(): Promise<Lists | null> {
  if (lists) return lists;
  if (typeof fetch === 'undefined' || typeof location === 'undefined' || /[?&]nextfiles=0\b/.test(location.search) || !(import.meta as unknown as { env?: { PROD?: boolean } }).env?.PROD) return Promise.resolve(null);
  return (lists = fetch(`${base()}stage-files.json`).then((r) => (r.ok ? (r.json() as Promise<Lists>) : null)).catch(() => { lists = null; return null; }));
}
const music = (f: string) => /\.(webm|mp3)$/.test(f);
/** his idle clips, 3 MB: he shows them only when he has stood for a while (heroClips: warmLateClips), so they come last */
const idle = (f: string) => /^(idle-yawn|belly-scratch|look-around|wave|cheer)-/.test(f);
/** a level's files in the order they are wanted: what it opens with on this setting; its music; what it asks for later; what he does when nothing happens */
export function inOrder(L: Lists, id: string, set: 'normal' | 'easy' = difficulty()): string[][] {
  const g = (L.levels[id] ?? []).map((q) => q.map((i) => L.files[i]).filter(Boolean)), open = g[set === 'easy' ? 1 : 0] ?? [], other = [...(g[2] ?? []), ...(g[set === 'easy' ? 0 : 1] ?? [])].filter((f, i, all) => !open.includes(f) && all.indexOf(f) === i);
  return [open.filter((f) => !music(f) && !idle(f)), [...open, ...other].filter(music), other.filter((f) => !music(f) && !idle(f)), [...open, ...other].filter(idle)];
}

/** the files that are in (or on their way) this session, by name */
const asked = new Set<string>(), done = new Set<string>();
let turn = 0, now: { id: string; open: string[]; all: boolean; on: Promise<void> } | null = null;

/** the offline store, still filling, steps aside while these come in (public/sw-line.js) */
function store(say: 'hold' | 'go'): void {
  if (typeof navigator === 'undefined' || !navigator.serviceWorker?.getRegistration) return;
  void navigator.serviceWorker.getRegistration().then((r) => r?.installing?.postMessage(`line:${say}`)).catch(() => {});
}

async function one(f: string): Promise<void> {
  if (asked.has(f)) return;
  asked.add(f);
  store('hold');
  try {
    const r = await fetch(`${base()}assets/${f}`);
    // (read to its end, or the browser keeps nothing of it; a blob stays out of the page's own memory)
    if (r.ok) { await r.blob(); done.add(f); } else asked.delete(f);
  } catch { asked.delete(f); }
}
/** the offline store answers for this page: everything is on the phone */
const stored = () => typeof navigator !== 'undefined' && !!navigator.serviceWorker?.controller;
const saves = () => !!(navigator as unknown as { connection?: { saveData?: boolean } }).connection?.saveData;
const sleep = (ms: number) => new Promise<void>((r) => { setTimeout(r, ms); });

/**
 * fetch this level's files now, several at a time; asked for again it goes on; another level's takes its place (what is on its way comes in). `all`: its music and its later files too (the map, the cleared card); without it only what
 * it opens with (he has tapped: the line is for that alone, and the rest follows once he stands, fetchWhilePlaying)
 */
export function fetchNext(id: string, all = true): Promise<void> {
  if (now?.id === id) { now.all = all; return now.on; }
  const mine = ++turn, job = { id, open: [] as string[], all, on: Promise.resolve() };
  now = job;
  job.on = (async () => {
    const L = stored() ? null : await load();
    if (!L?.levels[id] || mine !== turn) return;
    const parts = inOrder(L, id);
    job.open = parts[0];
    for (const [k, p] of parts.entries()) { const part = [...p]; await Promise.all(Array.from({ length: MANY }, async () => { while (part.length && mine === turn && (k === 0 || job.all)) await one(part.shift()!); })); }
    if (mine === turn) store('go');
  })();
  return job.on;
}
/**
 * While he plays `here`: once its own files are in, the `next` level's, one at a time, each only while it is `calm()`. Off when the phone asks to save data. What this gives back stops it (the level ends; what is on its way comes in)
 */
export function fetchWhilePlaying(here: string, next: string | null, calm: () => boolean, wait = 1500): () => void {
  const own = fetchNext(here, false), mine = ++turn;
  let on = true;
  now = null;
  void (async () => {
    await own;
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
/** how much of what this level opens with is in, 0 to 1 (its music and idle clips not counted); null while nobody knows */
export function openingShare(): number | null {
  return now?.open.length ? now.open.filter((f) => done.has(f)).length / now.open.length : null;
}
/** for a test: as at the start, with this list */
export function forget(l: Lists | null = null): void { asked.clear(); done.clear(); lists = l && Promise.resolve(l); now = null; turn++; }
