/**
 * paintSockets — WHERE THE PAINT DROPS IN for 7-2's faces (ENG-W6LEAF; the pictures: ART-W6). A picture laid in src/assets/w7/faces/ under one of the names
 * below is found by itself, and no line of code changes: `noseface.webp`. Each has a place in the world already, by the size and the one point named here; a
 * picture cut to another frame says so in faces.json beside it: { "noseface": { "w": 380, "h": 276, "x": 190, "y": 204 } } (px of the world, 1 = Pokey's 89th
 * part; x, y: the point of the picture that lies on the game's own).
 * A SET is used only when every picture of it is there: a painted face that wakes up gray is worse than a gray one. Until then the stand-ins draw.
 */
import { canvasLost } from './canvasLost.ts';

export interface Socket { w: number; h: number; x: number; y: number }
/** the face at 370 x 270, the upper side of its nose's tip 200 down its middle; the small one 265 wide, the same nose; a ledge 84 wide, its top the picture's top */
const FACE: Socket = { w: 370, h: 270, x: 185, y: 200 }, SMALL: Socket = { w: 265, h: 270, x: 132.5, y: 200 }, LEDGE: Socket = { w: 84, h: 34, x: 42, y: 0 };
export const SOCKET_SETS = {
  /** asleep; just woken; drawing its breath; the sneeze */
  nose: { noseface: FACE, noseopen: FACE, nosebreath: FACE, nosesneeze: FACE },
  /** the same four for a nose off the middle of its shaft (sneeze.ts NoseRow.small) */
  noseSmall: { nosefacesmall: SMALL, noseopensmall: SMALL, nosebreathsmall: SMALL, nosesneezesmall: SMALL },
  /** the three stones that climb with him, the round, the square, the sleepy: asleep, and awake (their teeth, and the eyes in the wall, stay the engine's) */
  ledges: { ledge1: LEDGE, ledge2: LEDGE, ledge3: LEDGE, ledge1awake: LEDGE, ledge2awake: LEDGE, ledge3awake: LEDGE },
} as const satisfies Record<string, Record<string, Socket>>;
export type SocketSet = keyof typeof SOCKET_SETS;

let FILES: Record<string, string> = {}, SIZES: Record<string, Record<string, Partial<Socket>>> = {};
try {
  FILES = import.meta.glob('../assets/w7/faces/*.webp', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;
  SIZES = import.meta.glob('../assets/w7/faces/faces.json', { eager: true, import: 'default' }) as Record<string, Record<string, Partial<Socket>>>;
} catch { /* (the tests, with no bundler: no paint) */ }
const nameOf = (path: string): string => path.split('/').pop()!.replace(/\.webp.*$/, '');
/** the sets whose every picture is among these names (pure: the tests ask it) */
export const wholeSets = (names: ReadonlySet<string>): SocketSet[] => (Object.keys(SOCKET_SETS) as SocketSet[]).filter((k) => Object.keys(SOCKET_SETS[k]).every((n) => names.has(n)));
/** a picture's place: its own, and what faces.json says otherwise */
export const placeOfPaint = (n: string, sizes: Record<string, Partial<Socket>> = Object.values(SIZES)[0] ?? {}): Socket | null => { for (const s of Object.values(SOCKET_SETS) as Array<Record<string, Socket>>) if (s[n]) return { ...s[n], ...sizes[n] }; return null; };

const urls = new Map(Object.entries(FILES).map(([p, u]) => [nameOf(p), u])), whole = new Set(wholeSets(new Set(urls.keys())));
const DENSITY = 2, baked = new Map<string, HTMLCanvasElement>(), on = new Map<string, Promise<void>>();
/** fetch a set, if it is whole, and bake it at the size it is drawn */
export function loadPaint(set: SocketSet): void {
  if (!whole.has(set) || typeof Image === 'undefined') return;
  for (const n of Object.keys(SOCKET_SETS[set])) if (!baked.has(n) && !on.has(n)) on.set(n, (async () => {
    const im = new Image(), s = placeOfPaint(n)!;
    im.src = urls.get(n)!;
    await im.decode();
    const c = document.createElement('canvas');
    c.width = Math.round(s.w * DENSITY); c.height = Math.round(s.h * DENSITY);
    const g = c.getContext('2d');
    if (g) { g.imageSmoothingQuality = 'high'; g.drawImage(im, 0, 0, c.width, c.height); baked.set(n, c); }
  })().catch(() => undefined).then(() => { on.delete(n); }));
}
/** is this set painted, and in */
export const painted = (set: SocketSet): boolean => whole.has(set) && Object.keys(SOCKET_SETS[set]).every((n) => baked.has(n));
/** draw a painted picture, its point on (x, y); `kx`, `ky`: drawn out about that point. False: it is not there */
export function drawPaint(ctx: CanvasRenderingContext2D, set: SocketSet, n: string, x: number, y: number, kx = 1, ky = 1): boolean {
  const c = baked.get(n), s = placeOfPaint(n);
  if (!c || !s) return false;
  if (canvasLost(c, `paint ${n}`)) { baked.delete(n); loadPaint(set); return false; }
  ctx.drawImage(c, x - s.x * kx, y - s.y * ky, s.w * kx, s.h * ky);
  return true;
}
