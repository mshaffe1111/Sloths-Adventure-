/**
 * The group photograph: who stands where (ART-W6's table, src/assets/front/places.json) and when (W8-PITCH-1's page, reference/design/v2/
 * front-words.md part 3, on t-w8-pitch-1; the lead, 1-1). One unit is one px on a phone 412 wide, upright; sideways the group has the left 490.
 */
import T from '../assets/front/places.json';
import SC from '../assets/front/scene.json';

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

/** WHAT THE PAGE SHOWS IS DATA (src/assets/front/scene.json, its `note` says how): another picture, another pair, other things that move need no line of code */
export interface Layer { pic: string; x: number; y: number; h: number; w?: number; z: 'back' | 'mid' | 'front'; move?: 'drift' | 'breath' | 'sway' | 'swing' | 'shaft' | 'fall'; secs?: number; by?: number; o?: number; /** what it is fastened to: the board (the group's own units, as everything), or the name log: then x is from its middle, y from its lower edge, and a unit grows with the log (1 px at 412 x 785); or the ground: the group's units, but as large as the ground is drawn, from its middle and its ground line (a hill that lies before somebody); or the screen's own upper edge: then x, y, w and h are hundredths of its width, x from the left, and it lies with the name's pieces (behind or before the log) */ to?: 'board' | 'name' | 'screen' | 'ground'; /** he comes with this stage (done), and goes with that one; `before`: another picture of the same size stands there till he comes */ from?: string; till?: string; before?: string; /** he steps in from the right edge where the screen is narrower than `room` units: up to `by` units (layout.ts stepIn) */ step?: { room: number; by: number }; /** its place in World 1 to 10 */ steps?: [number, number][]; /** mirrored */ flip?: boolean; /** its foot goes off softly: it stands in water or mist, not on an edge of its own */ sunk?: boolean; /** it belongs to what hangs from the name: where there is less room under the name than the scene's `fit` was made for, it gets smaller about fit's own point */ hang?: boolean; /** sway and swing go to and fro about this angle (degrees) */ lean?: number; /** the point it turns about (units); two with the same point, secs and `at` swing as one */ px?: number; py?: number; /** where in its turn it begins (s) */ at?: number; /** other stills of it, the same size and foot: now and then (`every` s) one of them stands for `hold` s (eyes shut) */ other?: string[]; every?: number; hold?: number }
/** the name: its bare log and its letters (both as namelog.webp and name.webp lie: front/name.ts), how far it leans (degrees, about its middle top), whether the page hangs it from its own two vines */
export interface Name { log: string; letters: string; tilt: number | { up: number; side: number }; vines: boolean; /** it gives a little when somebody hangs from it: degrees to each side of its tilt, s one way, where in its turn it begins, and the point it turns about (from its middle and its lower edge, as a layer's) */ swing?: Record<'up' | 'side', { by: number; secs: number; at?: number; px: number; py: number } | null> }
export interface Loop { pic: string; n: number; cols: number; w: number; h: number; fps: number }
export interface Two { still: string; x: number; y: number; h: number; over?: boolean; loop?: Loop }
export interface Scene { ground: string; /** what stands behind the ground till it is here, and the shade at its foot (without it: the world's own, grounds.json) */ light?: { sky: number[]; shade: number[] }; /** a point of the ground that has to stay free of who hangs from the name (layout.ts, slide) */ free?: Partial<Record<'up' | 'side', { x: number; to: number; room?: number }>>; people: boolean; row: boolean; /** the board hangs from two vines (false: it stands there by itself, its vines cut at its edge) */ ropes?: boolean; name: Name; log: boolean; /** see Layer.hang: units under the name's lower edge, and the point they shrink about */ fit?: Record<'up' | 'side', { room: number; px: number; py: number }>; /** false: nobody stands there (the two are in the layers) */ pair: Record<'up' | 'side', Two> | null | false; layers: string | null }
export const SCENES = { new: SC.new, played: SC.played, done: SC.done } as unknown as Record<'new' | 'played' | 'done', Scene>;
export const LAYERS = SC.sets as unknown as Record<string, Record<'up' | 'side', Layer[]>>;
export const sceneOf = (st: { stage: string; world: number }): Scene => (!st.stage ? SCENES.new : st.world ? SCENES.played : SCENES.done);
