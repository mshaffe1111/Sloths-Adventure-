/**
 * The group photograph: who stands where (ART-W6's table, src/assets/front/places.json) and when (W8-PITCH-1's page, reference/design/v2/
 * front-words.md part 3, on t-w8-pitch-1; the lead, 1-1). One unit is one px on a phone 412 wide, upright; sideways the group has the left 490.
 */
import T from '../assets/front/places.json';

export interface Place { k: string; x: number; y: number; h: number; /** how far off: 0 near, 1 far */ d: number; /** ... as a dark shape */ e: number; w?: number }
type Row = { name: string; x?: number; y?: number; h?: number; w?: number; far?: number; shape?: number };
/** (in the clear air between the old sloth's head and the otter's, in every world: the lead, 1-1) */
const FLICKER = { up: [326, 301], side: [370, 152] } as const;
// (the snake's shape a tone lighter than the cat's behind it, or the two are one)
const read = (way: 'up' | 'side'): Place[] => (T[way] as Row[]).map((r) => ({ k: r.name, x: r.name === 'flicker' ? FLICKER[way][0] : r.x ?? 0, y: r.name === 'flicker' ? FLICKER[way][1] : r.y ?? 0, h: r.h ?? 0, d: r.far ?? 0, e: r.name === 'snake' ? 0.42 : r.shape ?? r.far ?? 0, w: r.w }));
/** back to front; 'GROUND': what grows before those behind it; 'LOG': the log, and on it Pokey and Meeca */
export const PLACES: Record<'up' | 'side', Place[]> = { up: read('up'), side: read('side') };
const of = (way: 'up' | 'side', k: string) => PLACES[way].find((p) => p.k === k)!;
/** the two sheets are at one scale (titleCast.ts: Pokey 448.7 high, Meeca 390.6) and on the one they share their feet are 287 apart: kept here, or she would jump as it plays */
export const SHARE = { high: 390.6 / 448.7, apart: 287 / 448.7 };
const two = (way: 'up' | 'side') => { const p = of(way, 'pokey'), m = of(way, 'meeca'), mid = (p.x + m.x) / 2, off = (p.h * SHARE.apart) / 2; return { pokey: [p.h, mid - off, p.y] as const, meeca: [p.h * SHARE.high, mid + off, p.y] as const, log: [of(way, 'LOG').w!, of(way, 'LOG').x, of(way, 'LOG').y] as const }; };
export const PAIR = { up: two('up'), side: two('side') };

/** the stage after which each guardian stands there in colour: till then a dark shape */
export const GUARDIAN: Record<string, string> = { snake: '1-10', croc: '2-10', cat: '3-10', eagle: '4-10', queen: '5-10', otter: '6-10', golem: '7-10', monarch: '8-10', drake: '9-10' };
/** the others: nobody, and no shape, before their stage; `till` is when they go. That an old sloth stands there when the General has gone from his hill is the story's secret: nothing says so before */
export const FRIEND: Record<string, { from?: string; till?: string }> = { flicker: { from: '6-5' }, sentry: { from: '7-5' }, pell: { from: '10-10' }, grandpa: { from: '10-10' }, bloom: { from: '10-10' }, bud: { till: '10-10' }, general: { till: '10-10' } };
/** the snail on the face of the log: a little further on in each world, 12 units high (11 sideways) */
export const SNAIL = { up: T.snail.up, side: T.snail.side, high: { up: 12, side: 11 } } as const;
