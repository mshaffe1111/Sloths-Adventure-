/**
 * line — who may use the phone's line now (DIRECT-63, 12-24). On a slow one (1.6 Mbit/s) a level's title card stood 11 to 40 s, and more than half of what came in meanwhile was music, the results' piece (1 MB) among it, before
 * he stood in the level. So: the pictures a level opens with come first. While they are on their way the line is held, and the recorded music waits (conductor.ts); his own sound effects never do.
 * (In the sound's layer, because the game may ask the sound and not the other way round: tools/perf/chunkplan.mjs.)
 */
let held = 0, waiting: Array<() => void> = [], ahead = false;
const drops = new Set<() => void>();

/** something is on its way that nobody misses once a level opens (the map's music, a moment of the title's pair): `drop` is called when the line is taken, unless what this gives back was called first (it is in) */
export function dropWhenHeld(drop: () => void): () => void {
  drops.add(drop);
  return () => { drops.delete(drop); };
}
/** the next level's files are being fetched ahead (nextFiles.ts): the title's extras wait */
export const lineAhead = (on?: boolean): boolean => (on === undefined ? ahead : (ahead = on));
/** the line is a level's: its files are fetched ahead, or he has tapped and they come in under the card, where the title goes on standing (its next forest and two of the pair's moments, 1.8 MB, were asked for a second after the
 *  tap, and 7-8's stone guard shared the line with them: ENG-STEPFOOT, 12-30) */
export const lineTaken = (): boolean => ahead || lineHeld();

/** the pictures of a level that opens are on their way: what this gives back lets the line go (once; a second call does nothing) */
export function holdLine(ms = 60000): () => void {
  let on = true;
  held++;
  const gone = [...drops];
  drops.clear();
  for (const f of gone) f();
  const off = () => {
    if (!on) return;
    on = false;
    clearTimeout(t);
    if (--held > 0) return;
    const go = waiting;
    waiting = [];
    for (const f of go) f();
  };
  // (a card stands 42 s at the very most: a level that was dropped halfway must not keep the line, nor the offline store waiting)
  const t = setTimeout(off, ms);
  return off;
}
export const lineHeld = (): boolean => held > 0;
/** resolves when nobody holds the line (at once if nobody does), or after `ms`: a level that never says it is in must not stay silent for good */
export function lineFree(ms = 45000): Promise<void> {
  if (!held) return Promise.resolve();
  return new Promise((r) => {
    const t = setTimeout(r, ms);
    waiting.push(() => { clearTimeout(t); r(); });
  });
}
let first: Promise<void> | null = null;
/** the rest of the game's sounds are on their way (sfxRecLoader.ts): until `job` is done, or has failed, the music lets them by. What he does is heard at once; a tune a few seconds later is missed by nobody */
export function goesFirst(job: Promise<unknown>): void {
  const mine: Promise<void> = job.then(() => {}, () => {}).then(() => { if (first === mine) first = null; });
  first = mine;
}
/** the music's turn: nobody holds the line, and no sounds that go first are on their way (or they have had `ms`) */
export async function musicTurn(ms = 8000): Promise<void> {
  await lineFree();
  // (the sounds are let go by the same moment: they get the time to ask)
  await new Promise((r) => setTimeout(r, 60));
  if (first) await Promise.race([first, new Promise((r) => setTimeout(r, ms))]);
  if (held) await musicTurn(ms);
}
/** resolves when nobody needs the line: no level opens and none is being fetched ahead; or after `ms`. For what is heard minutes from now (the stings' recordings, 100 files and 2 MB, went before every picture on a new player's first tap) */
export async function lineIdle(ms = 90000, every = 300): Promise<void> {
  for (let t = 0; (held || ahead) && t < ms; t += every) await new Promise((r) => setTimeout(r, every));
}
