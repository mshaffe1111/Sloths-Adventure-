/**
 * line — who may use the phone's line now (DIRECT-63, 12-24). On a slow one (1.6 Mbit/s) a level's title card stood 11 to 40 s, and more than half of what came in meanwhile was music, the results' piece (1 MB) among it, before
 * he stood in the level. So: the pictures a level opens with come first. While they are on their way the line is held, and the recorded music waits (conductor.ts); his own sound effects never do.
 * (In the sound's layer, because the game may ask the sound and not the other way round: tools/perf/chunkplan.mjs.)
 */
let held = 0, waiting: Array<() => void> = [];

/** the pictures of a level that opens are on their way: what this gives back lets the line go (once; a second call does nothing) */
export function holdLine(): () => void {
  let on = true;
  held++;
  return () => {
    if (!on) return;
    on = false;
    if (--held > 0) return;
    const go = waiting;
    waiting = [];
    for (const f of go) f();
  };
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
