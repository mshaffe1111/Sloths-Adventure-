/**
 * The group photograph: who stands where (ART-W6's table, src/assets/front/places.json) and when (W8-PITCH-1's page, reference/design/v2/
 * front-words.md part 3, on t-w8-pitch-1; the lead, 1-1). One unit is one px on a phone 412 wide, upright; sideways the group has the left 490.
 */
import T from '../assets/front/places.json';

export interface Place { k: string; x: number; y: number; h: number; /** how far off: 0 near, 1 far */ d: number; w?: number }
type Row = { name: string; x?: number; y?: number; h?: number; w?: number; far?: number };
/** (the Queen stands low: before what grows, or in four worlds a bush hides her face) */
const before = (rows: Row[]) => { const q = rows.find((r) => r.name === 'queen')!, o = rows.filter((r) => r !== q); o.splice(o.findIndex((r) => r.name === 'GROUND') + 1, 0, q); return o; };
const read = (rows: Row[]): Place[] => before(rows).map((r) => ({ k: r.name, x: r.x ?? 0, y: r.y ?? 0, h: r.h ?? 0, d: r.far ?? 0, w: r.w }));
/** back to front; 'GROUND': what grows before those behind it; 'LOG': the log, and on it Pokey and Meeca */
export const PLACES: Record<'up' | 'side', Place[]> = { up: read(T.up), side: read(T.side) };
const of = (way: 'up' | 'side', k: string) => PLACES[way].find((p) => p.k === k)!;
/** the two sheets are at one scale (titleCast.ts: Pokey 448.7 high, Meeca 390.6) and on the one they share their feet are 287 apart: kept here, or she would jump as it plays */
export const SHARE = { high: 390.6 / 448.7, apart: 287 / 448.7 };
const two = (way: 'up' | 'side') => { const p = of(way, 'pokey'), m = of(way, 'meeca'), mid = (p.x + m.x) / 2, off = (p.h * SHARE.apart) / 2; return { pokey: [p.h, mid - off, p.y] as const, meeca: [p.h * SHARE.high, mid + off, p.y] as const, log: [of(way, 'LOG').w!, of(way, 'LOG').x, of(way, 'LOG').y] as const }; };
export const PAIR = { up: two('up'), side: two('side') };

/** the stage after which each guardian stands there in colour: till then a dark shape */
export const GUARDIAN: Record<string, string> = { snake: '1-10', croc: '2-10', cat: '3-10', eagle: '4-10', queen: '5-10', otter: '6-10', golem: '7-10', monarch: '8-10', drake: '9-10' };
/** the others: nobody, and no shape, before their stage; `till` is when they go. That an old sloth stands there when the General has gone from his hill is the story's secret: nothing says so before */
export const FRIEND: Record<string, { from?: string; till?: string }> = { flicker: { from: '6-5' }, sentry: { from: '7-5' }, pell: { from: '10-10' }, grandpa: { from: '10-10' }, bloom: { from: '10-10' }, bud: { till: '10-10' }, general: { till: '10-10' } };
