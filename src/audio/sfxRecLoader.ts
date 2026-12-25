/**
 * Loads the recorded effect set into recBank. The takes come in two packs (named .mp3 so every host serves them as audio; each is a pack, not one mp3), made by
 * tools/audio/sfxv1/pack.py, which says who is in which: [4-byte header length][JSON [[<effect>_<n>.mp3, bytes], ...]][the mp3s].
 *   takes-his.mp3    what Pokey does himself in a level's first ten seconds: fetched and decoded as soon as the audio is unlocked, the frequent moves first, so the first
 *                    jump already has its sound (270 separate files took 11 s to arrive)
 *   takes-rest.mp3   everything else, once nobody needs the line (line.ts), before the music: a level that opens stops it, and it is asked for again when he stands
 * An effect that is not in yet is silent, and never comes late: playRec (sfxRec.ts) plays now or not at all. The world beds (bed<world>_0.mp3, 20 s each) are separate
 * files, fetched only when that world's ambience starts (loadBed).
 *
 * Everything is decoded at 24 kHz where the browser allows it: the recordings carry nothing above 8 kHz, and a decoded second at the
 * context's own 48 kHz (an iPhone) costs twice the memory (the orchestra's memory audit, 2026-10-25).
 */
import type { AudioCore } from './core.ts';
import { bytesOf, onceUntilFailed } from './assetFetch.ts';
import { dropWhenHeld, goesFirst, lineAhead, lineFree } from './line.ts';
import { recBank } from './sfxRec.ts';

const files = import.meta.glob('../assets/sfxrec/*.mp3', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;
const pack = (which: string) => Object.entries(files).find(([path]) => path.endsWith(`/${which}.mp3`))?.[1];

/** split a pack into its takes: [[file name, bytes], ...] */
export function unpack(buf: ArrayBuffer): Array<[string, ArrayBuffer]> {
  const n = new DataView(buf).getUint32(0, true);
  const head = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))) as Array<[string, number]>;
  const out: Array<[string, ArrayBuffer]> = [];
  let at = 4 + n;
  for (const [name, len] of head) {
    out.push([name, buf.slice(at, at + len)]);
    at += len;
  }
  return out;
}

/** "hit_fur_3.mp3" -> effect "hit_fur", take 3 */
export function parseRecName(path: string): { fx: string; i: number } | null {
  const m = /\/([A-Za-z0-9_]+)_(\d+)\.mp3$/.exec(path);
  return m ? { fx: m[1], i: Number(m[2]) } : null;
}

const RATE = 24000;
let decoder: BaseAudioContext | null | undefined;
function lowDecoder(): BaseAudioContext | null {
  if (decoder !== undefined) return decoder;
  try {
    decoder = typeof OfflineAudioContext !== 'undefined' ? new OfflineAudioContext(1, 1, RATE) : null;
  } catch {
    decoder = null;
  }
  return decoder;
}

export async function decode(core: AudioCore, bytes: ArrayBuffer): Promise<AudioBuffer> {
  const low = core.ctx.sampleRate > RATE ? lowDecoder() : null;
  if (low) {
    try {
      const b = await low.decodeAudioData(bytes.slice(0));
      if (b && typeof b.duration === 'number') return b;
    } catch {
      /* this browser will not decode at that rate: the context's own it is */
    }
  }
  return core.ctx.decodeAudioData(bytes);
}

const isBed = (fx: string) => /^bed\d+$/.test(fx);
const started = new WeakMap<AudioCore, Promise<void>>();

/** fetch and decode every recorded effect once (the beds wait for loadBed); a failed load is forgotten, so the next call tries again */
export function loadRec(core: AudioCore): Promise<void> {
  return onceUntilFailed(started, core, () => loadHis(core), 'the recorded effects (sfxrec/takes-his.mp3)');
}

async function loadHis(core: AudioCore): Promise<void> {
  const url = pack('takes-his');
  if (!url) return;
  await decodeAll(core, unpack(await bytesOf(url)));
  void loadRest(core).catch(() => {});
}

/** the rest, when the line is nobody's; stopped by a level that opens, and by a line that fails, it is asked for again (`tries` for the failures) */
export async function loadRest(core: AudioCore, get = bytesOf, url = pack('takes-rest'), tries = 5, wait = 4000): Promise<void> {
  while (url && tries > 0) {
    // (woken by the line itself, in the moment it is let go: looking in now and then, it came after the music. The next level's files, fetched ahead on the title, go before it)
    await lineFree();
    if (lineAhead()) { await new Promise((r) => setTimeout(r, 300)); continue; }
    const stop = new AbortController(), isIn = dropWhenHeld(() => stop.abort());
    const job = get(url, stop.signal);
    goesFirst(job);
    const bytes = await job.catch(() => null);
    isIn();
    if (bytes) return decodeAll(core, unpack(bytes));
    if (!stop.signal.aborted) { tries--; await new Promise((r) => setTimeout(r, wait)); }
  }
}

/** decode a pack's takes, the frequent moves first; an effect is in the bank once all its takes are, in their order (a take that will not decode is missing: its effect plays its others) */
async function decodeAll(core: AudioCore, takes: Array<[string, ArrayBuffer]>): Promise<void> {
  const entries = takes.map(([name, bytes]) => ({ n: parseRecName('/' + name), bytes })).filter((e): e is { n: { fx: string; i: number }; bytes: ArrayBuffer } => !!e.n && !isBed(e.n.fx));
  const first = (fx: string) => (/^(jump|step|landing|swish|flower|uiTap)/.test(fx) ? 0 : 1);
  entries.sort((a, b) => first(a.n.fx) - first(b.n.fx));
  const left = new Map<string, number>(), done = new Map<string, AudioBuffer[]>();
  for (const e of entries) left.set(e.n.fx, (left.get(e.n.fx) ?? 0) + 1);
  const worker = async () => {
    for (let e = entries.shift(); e; e = entries.shift()) {
      const { fx, i } = e.n, list = done.get(fx) ?? [];
      done.set(fx, list);
      try {
        list[i] = await decode(core, e.bytes);
      } catch {
        /* missing */
      }
      left.set(fx, left.get(fx)! - 1);
      if (!left.get(fx) && list.some(Boolean)) recBank.set(fx, list.filter(Boolean));
    }
  };
  await Promise.all([worker(), worker(), worker(), worker()]);
}

/**
 * A bed made to loop with no seam: the silence an mp3 decoder pads at both ends is trimmed (it would be a gap at every loop), and the
 * last XF seconds are cross-faded (equal power) into the first, so the loop point is inside continuous sound.
 */
const XF = 0.1;
export function seamless(ctx: BaseAudioContext, buf: AudioBuffer): AudioBuffer {
  const x = buf.getChannelData(0);
  let a = 0;
  let b = x.length - 1;
  while (a < x.length && Math.abs(x[a]) < 1e-4) a++;
  while (b > a && Math.abs(x[b]) < 1e-4) b--;
  const k = Math.round(XF * buf.sampleRate);
  const n = b + 1 - a - k;
  if (n <= k * 2) return buf;
  const out = ctx.createBuffer(1, n, buf.sampleRate);
  const y = out.getChannelData(0);
  y.set(x.subarray(a, a + n));
  for (let i = 0; i < k; i++) {
    const w = (i / k) * (Math.PI / 2);
    // the head fades in while the tail that would follow the loop point fades out over it
    y[i] = x[a + i] * Math.sin(w) + x[a + n + i] * Math.cos(w);
  }
  return out;
}

const beds = new Map<number, Promise<AudioBuffer>>();
/** a world's bed (1..10), fetched and decoded once (null: it has none, or it did not load this time: the next start tries again) */
export function loadBed(core: AudioCore, world: number): Promise<AudioBuffer | null> {
  const url = Object.entries(files).find(([path]) => parseRecName(path)?.fx === `bed${world}`)?.[1];
  if (!url) return Promise.resolve(null);
  const bed = onceUntilFailed(beds, world, () => bytesOf(url).then((b) => decode(core, b)).then((buf) => seamless(core.ctx, buf)), `World ${world}'s ambience bed`);
  return bed.catch(() => null);
}
