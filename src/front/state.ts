/**
 * What the front page says about his game, read from storage before any of the game's code is here. The game writes one short line whenever
 * his progress changes (KEY: the same words its own title would use, App.tsx), so no rule of the game is told twice; a save from before this
 * key shows the world and the friends from its stage results, and its stage name as soon as the game is up.
 */
export const KEY = 'sloth_front';
export interface FrontState {
  /** the world he is in (1 to 10), or 0 for the finished game: its own sunrise */
  world: number;
  done: string[];
  /** "Stage 5-3"; '' on a fresh game, null when only the game knows */
  stage: string | null;
  stars: number;
  muted: boolean;
}
type Store = Pick<Storage, 'getItem'>;
const WATCH = ['1-10', '2-10', '3-10', '4-10', '5-10', '6-10', '7-10', '8-10', '9-10', '10-10', '6-5', '7-5'];
export function readState(s: Store | null): FrontState {
  const o: FrontState = { world: 1, done: [], stage: '', stars: 0, muted: false };
  if (!s) return o;
  try {
    o.muted = s.getItem('sloth_game_muted') === '1' || s.getItem('sloth_game_muted') === 'true';
    let last = 0;
    for (let w = 1; w <= 10; w++) for (let n = 1; n <= 10; n++) {
      const raw = s.getItem(`sloth_lvl_${w}-${n}`);
      if (!raw || !raw.includes('"completed":true')) continue;
      last = n === 10 ? Math.min(10, w + 1) : w;
      o.stars += Number(/"stars":(\d)/.exec(raw)?.[1] ?? 0);
      if (WATCH.includes(`${w}-${n}`)) o.done.push(`${w}-${n}`);
    }
    if (last) { o.world = last; o.stage = null; }
    const said = JSON.parse(s.getItem(KEY) ?? 'null') as { w?: number; st?: string; stars?: number } | null;
    if (said && last) { if (said.w! >= 1 && said.w! <= 10) o.world = said.w!; if (typeof said.st === 'string') o.stage = said.st; if (typeof said.stars === 'number') o.stars = said.stars; }
    if (o.done.includes('10-10')) o.world = 0;
  } catch { /* storage blocked: a fresh page */ }
  return o;
}
/** the game's own line for the next start */
export const sayState = (w: number, st: string, stars: number): string => JSON.stringify({ w, st, stars });
