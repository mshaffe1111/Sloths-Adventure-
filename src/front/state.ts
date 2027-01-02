/**
 * What the front page says about his game, read from storage before any of the game's code is here and before the first picture is drawn:
 * the stage he goes on with, its world, his stars, who is free. The game's own answer is App.tsx's resumeInfo (the first stage of its list
 * that is not done, or the last); state.test.ts holds the two equal over some hundred saves, so neither can change without the other.
 */
export interface FrontState {
  /** the world he is in (1 to 10), or 0 for the finished game: its own sunrise */
  world: number;
  /** the stages done that change the picture (places.ts) */
  done: string[];
  /** "Stage 5-3", "Dot's stage"; '' on a fresh game */
  stage: string;
  stars: number;
  muted: boolean;
}
type Store = Pick<Storage, 'getItem'>;
/** the two stages with a letter and the stage each follows (game/extraStages.ts), by the name a player reads */
const LETTERED: Record<string, [string, string]> = { '4-5': ['4-D', "Dot's stage"], '4-10': ['5-M', "Meeca's stage"] };
/** every stage of the game's list in its order: [id, its name, its world] */
export const ORDER: Array<[string, string, number]> = Array.from({ length: 100 }, (_, i) => `${Math.floor(i / 10) + 1}-${(i % 10) + 1}`).flatMap((id) => {
  const x = LETTERED[id], row: [string, string, number] = [id, `Stage ${id}`, Number(id.split('-')[0])];
  return x ? [row, [x[0], x[1], Number(x[0][0])] as [string, string, number]] : [row];
});
export function readState(s: Store | null): FrontState {
  const o: FrontState = { world: 1, done: [], stage: '', stars: 0, muted: false };
  if (!s) return o;
  try {
    o.muted = s.getItem('sloth_game_muted') === 'true';
    let next: (typeof ORDER)[number] | null = null, any = false;
    for (const row of ORDER) {
      let r: { completed?: unknown; stars?: unknown } | null = null;
      try { r = JSON.parse(s.getItem(`sloth_lvl_${row[0]}`) ?? 'null'); } catch { /* a damaged result counts as none, as in the game */ }
      if (r && r.completed) { any = true; if (/-10$|^6-5$|^7-5$/.test(row[0])) o.done.push(row[0]); } else next ??= row;
      if (r && typeof r.stars === 'number' && r.stars > 0) o.stars += Math.min(3, Math.floor(r.stars)); // (as readStageResult reads it)
    }
    if (any) { const [, name, w] = next ?? ORDER[ORDER.length - 1]; o.stage = name; o.world = o.done.includes('10-10') ? 0 : w; }
  } catch { /* storage blocked: a fresh page */ }
  return o;
}
