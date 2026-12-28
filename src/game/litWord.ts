/**
 * A LIT WORD (ENG-W6HERD, for all of World 7): the great voice says one word a level, and it stands cut in a slab of stone and lights up, so it reads with the sound off. One look
 * for all of them: the same stone, the same letters, the same light. A row says which word, where its middle is, and when: he comes to `near`, or a moment the level knows (`on`,
 * the names Say.on uses); at once, a breath after it, or so many seconds. Until then it is there to be seen, dark: cut in the stone, not lit. Lit, it stays lit.
 * The rule and the numbers; the look litWordArt.ts, the piece pieces/litWordPiece.ts. It names no stage.
 */
import { breathNow } from './faceStone.ts';

export interface LitWordRow {
  word: string;
  /** the middle of its slab */
  x: number; y: number;
  /** he is this near its middle, along the floor it hangs over (px; on another floor above or below it he is not near); or this moment has come. One of the two */
  near?: number; on?: string;
  /** then: at once (unset), a breath later (the world's: 2 s, Easy 2.5), or so many seconds */
  after?: 'breath' | number;
  /** the voice says it too, unless the level has its own */
  silent?: true;
}
/** as it stands in a level: `floor`, the one it hangs over (y) */
export interface LitWordLaid extends LitWordRow { floor: number }
export const LIT = {
  /** the letters' size, and the air round them in the slab (px) */
  size: 56, padX: 26, padY: 17,
  /** near is near on its own floor, up or down a hop (px): a road that runs under it, or over it, is another place (DIRECT-64's 7-1) */
  hop: 110,
  /** A DOOR'S LINTEL (READ-1 and the lead, 12-24: whole in the picture where he stands to go in, every last door of World 7): its middle so far over the door's floor, the slab in the place of the
   *  gate's own top stone. Beside the door an upright phone cuts it; any higher, and sideways the progress bar lies over it, or the menu's leaf */
  lintel: 158,
  /** it lights in (s) */
  rise: 0.45,
  /** at most this many letters */
  letters: 6,
  /** the view of the smallest phone, upright: how wide (css px), and the most of the world a view there ever shows (px): a letter there is never smaller than `least` css px */
  phone: 320, widest: 720, least: 15,
} as const;
/** a letter's own height, of its size (measured on the page: tools/engine/litwords.mjs) */
export const CAP = 0.7;
export interface LitWordRun { /** s since what it waits for (NaN: not yet) */ t: number; /** how lit (0..1) */ u: number }
export const newLitWord = (): LitWordRun => ({ t: NaN, u: 0 });
/** the moment it gives when it lights, for a wall or a line that waits on it */
export const wordLit = (word: string): string => `word:${word.toLowerCase().replace(/[^a-z]/g, '')}`;
export const wordMoments = (beats: ReadonlyArray<{ words?: readonly LitWordRow[] }>): string[] => beats.flatMap((b) => (b.words ?? []).map((q) => wordLit(q.word)));
export const waitOf = (q: LitWordRow, easy: boolean): number => (q.after === 'breath' ? breathNow(easy) : q.after ?? 0);
type Floors = ReadonlyArray<{ x0: number; x1: number; y: number }>;
/** the floor a slab hangs over (Infinity: none) */
export const floorOf = (q: LitWordRow, floors: Floors): number => Math.min(...floors.filter((f) => f.x0 <= q.x && f.x1 >= q.x && f.y >= q.y + LIT.size / 2 + LIT.padY).map((f) => f.y));
export const nearWord = (q: LitWordLaid, him: { x: number; y: number }): boolean => Math.abs(him.x - q.x) <= q.near! && Math.abs(him.y - q.floor) <= LIT.hop;
/** one step; true on the step it lights */
export function stepWord(q: LitWordLaid, o: LitWordRun, dt: number, him: { x: number; y: number }, had: boolean, easy: boolean): boolean {
  if (Number.isNaN(o.t)) { if (q.on !== undefined ? had : nearWord(q, him)) o.t = 0; else return false; } else o.t += dt;
  const over = o.t - waitOf(q, easy), was = o.u;
  if (over < 0) return false;
  o.u = Math.min(1, Math.max(0.001, over / LIT.rise));
  return was === 0;
}
/** the word on the lintel of the door at x, on this floor */
export const overDoor = (word: string, x: number, floor: number): LitWordRow => ({ word, x, y: floor - LIT.lintel, near: 170 });
/** how far over its floor the slab over a door begins (px): what the door itself says goes under it (sanctuaryDoor.ts); undefined: none hangs there */
export function slabOver(rows: readonly Pick<LitWordRow, 'x' | 'y'>[], door: { x: number; floor: number }): number | undefined {
  const under = rows.filter((q) => Math.abs(q.x - door.x) < 120 && q.y < door.floor).map((q) => door.floor - q.y - LIT.size / 2 - LIT.padY).filter((up) => up < 260);
  return under.length ? Math.min(...under) : undefined;
}
/** what is wrong with a level's words */
export function wordFaults(rows: readonly LitWordRow[], moments: ReadonlySet<string>, floors: Floors): string[] {
  const out: string[] = [];
  rows.forEach((q, i) => {
    const at = `the word '${q.word}' at x ${q.x}`, half = 150, foot = q.y + LIT.size / 2 + LIT.padY;
    if (!/^[A-Z]+\.?$/.test(q.word) || q.word.replace('.', '').length > LIT.letters) out.push(`${at}: one word in capitals, ${LIT.letters} letters or fewer, a full stop if its sentence ends there`);
    if ((q.near === undefined) === (q.on === undefined)) out.push(`${at}: it waits for him to come near, or for a moment: one of the two`);
    if (q.near !== undefined && !(q.near >= 20 && q.near <= 180)) out.push(`${at}: near is 20 to 180 px: further off an upright phone does not show it yet`);
    if (q.on !== undefined && !moments.has(q.on)) out.push(`${at}: no moment is called '${q.on}' in this level`);
    if (typeof q.after === 'number' && !(q.after >= 0 && q.after <= 12)) out.push(`${at}: it lights ${q.after} s later: 0 to 12`);
    if (floors.some((f) => f.x0 < q.x + half && f.x1 > q.x - half && f.y > q.y - LIT.size && f.y < foot)) out.push(`${at}: a floor runs through its slab`);
    const under = floorOf(q, floors);
    if (under - q.y < 125 || under - q.y > 430) out.push(`${at}: ${under === Infinity ? 'no floor under it' : `${Math.round(under - q.y)} px over the floor`}: 125 to 430, over his head and still in the picture`);
    if (rows.some((z, k) => k < i && Math.abs(z.x - q.x) < 200 && Math.abs(z.y - q.y) < 100)) out.push(`${at}: another word's slab is in its place`);
  });
  return out;
}
