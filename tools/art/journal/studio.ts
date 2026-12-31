/**
 * The journal's studio: the creatures the game puts together from parts (a moth's wings and eyes, a stone's face, a stick insect's legs), each drawn alone on a clear ground BY THE GAME'S OWN DRAWING, so its card is what is met in
 * the stage. studio.mjs opens this page on the dev server and saves them to tools/art/journal/drawn/<id>.png; frames.mts picks them up like any other sheet. A page for the workshop: the game never loads it.
 */
import { drawFollower } from '../../../src/game/w5ChairsLook.ts';
import type { ChairState } from '../../../src/game/w5Chairs.ts';
import { drawFeast, feastArtReady } from '../../../src/game/w5FeastArt.ts';
import { drawRude, warmRude } from '../../../src/game/w5RudeLook.ts';
import { drawPeep, warmV } from '../../../src/game/theVArt.ts';
import { drawNeighbour, warmNeighbours } from '../../../src/game/neighboursArt.ts';
import { newBack } from '../../../src/game/neighbours.ts';
import { drawClimbStone, drawGreatNose } from '../../../src/game/stoneFacesArt.ts';
import { drawSentryMan, warmSentries } from '../../../src/game/sentryArt.ts';
import type { Man } from '../../../src/game/sentryMan.ts';
import { drawRoller } from '../../../src/game/rollerArt.ts';
import { loadSleepers as loadStones } from '../../../src/game/sleeperStone.ts';
import { drawRoller as drawBigHead, loadTwoHeads, twoHeadsReady } from '../../../src/game/twoHeadsArt.ts';
import { paintBough, paintMonkey, paintTroop, painted as troopIn } from '../../../src/game/troopPaint.ts';
import { drawMoth } from '../../../src/game/pieces/mothPiece.ts';
import { newMoth, type MothRow } from '../../../src/game/moth.ts';
import { mothPaint, mothReady } from '../../../src/game/mothArt.ts';
import { folk, warmTreeFolk } from '../../../src/game/treeFolk.ts';
import type { Beast } from '../../../src/game/nightTree.ts';
import { drawCub, loadCubs } from '../../../src/game/cubsPaint.ts';
import { drawJaguarBack, inW9, wearW9 } from '../../../src/game/w9Paint.ts';
import { inCrust, paintBoulder, wearCrust } from '../../../src/game/crustPaint.ts';
import { coatPainted, paintHunter, paintTired } from '../../../src/game/coatPaint.ts';
import { bentPainted, paintSleeper as paintLong, paintSmoke } from '../../../src/game/bentPaint.ts';
import { hoardPainted, paintEyes99, paintThing } from '../../../src/game/hoardPaint.ts';
import { inCanopy, paintStick, wearCanopy } from '../../../src/game/canopyPaint.ts';
import { POSE, stickPose, type StickLook } from '../../../src/game/stickPose.ts';
import { inEmber, paintEmber, paintLamp, wearEmber } from '../../../src/game/emberPaint.ts';
import { inThread, thing, wearThread } from '../../../src/game/threadPaint.ts';
import { drawChair } from '../../../src/game/chairArt.ts';
import { inRise, knowShaft, paintCat, wearRise } from '../../../src/game/risePaint.ts';
import { drawSleeper, loadSleepers } from '../../../src/game/sleepArt.ts';
import { painted as dreamIn, tapir } from '../../../src/game/pictures/dreamArt.ts';

type G = CanvasRenderingContext2D;
/** each: its drawing with its foot's middle about at 0, 0 */
const DRAW: Record<string, (g: G) => void> = {
  polite_chairs: (g) => { const c = (x: number, face: -1 | 1, bow: number, pose = 0) => ({ x, face, phase: 'stand', t: 2, hop: 'on', from: x, to: x, startled: false, away: 0, pose, bow, seed: 0 }) as unknown as ChairState; drawFollower(g, c(0, 1, 1), 0, 0.3); },
  cake_beetles: (g) => { drawFeast(g, 'beetleA', -60, -78, 120, 78); },
  minute_sitters: (g) => { drawRude(g, 'sleeperIn', 0, 0, {}); },
  somebody_hungry: (g) => { drawPeep(g, 0, 0, 1, 1, 0, 0.4); },
  fishing_heron: (g) => { drawNeighbour(g, newBack('heron', 0, 0), { shiver: 0, gape: 0, spat: 9, lift: 1, high: 1, pose: null, gray: false, peek: false, big: 1, air: 'still', airU: 0 }, 1); },
  climbing_stones: (g) => { const him = { x: 60, y: -40 }; drawClimbStone(g, 1, -46, -60, { out: 1, open: 1 }, him); drawClimbStone(g, 0, 46, -10, { out: 1, open: 1 }, him); },
  sneezing_face: (g) => { drawGreatNose(g, 0, 0, { open: 0.6, swell: 0.8 }, { x: 0, y: -160 }); },
  stone_sentry: (g) => { drawSentryMan(g, { row: { x: 0 }, x: 0, y: 0, face: 1, phase: 'awake', t: 3, eyes: 1, moss: 0, down: 0, looksDown: false, goes: false, gone: 0, dust: 0, gift: null, given: false, stands: false, blocked: false, brushed: false, ears: 0, sandy: false, sneeze: 0, stir: 0, peeks: 0, snores: false } as unknown as Man, 1); },
  laughing_stone: (g) => { drawRoller(g, -40, -80, 80, true, { near: 0, far: 0, at: 1, rock: 0.05, laugh: 1, swell: 0.5, other: false, squeeze: 0, yawn: 0 }, 0.5, 0, 1, { x: 100, y: -40 }); },
  rolling_heads: (g) => { drawBigHead(g, 0, -62, -60, 0.2, { open: [1, 1], look: 0.7 }); drawBigHead(g, 1, 62, -60, -0.2, { open: [1, 1], look: -0.7, oh: 0.6 }); },
  night_catchers: (g) => { paintBough(g, 0, -190); paintMonkey(g, { x: 0, y: -190 }, { a: 0, up: 0.8, open: true, t: 1, i: 1, lx: 0.4, ly: 1, rest: 0 } as never); },
  offended_moth: (g) => { const m = newMoth({ x: 0, y: -50, buds: [] } as unknown as MothRow); m.mood = 1; m.kicks = 3; drawMoth(g, m, 0.12, false, 40); },
  the_pretender: (g) => { g.beginPath(); g.rect(-80, -93, 98, 6); g.rect(-80, -88, 160, 125); g.clip(); /* (without the z over her: it is part of her act, and made her small here) */ folk(g, { kind: 'ocelot', mode: 'stroll', x: 0, y: 0, vx: 0, vy: 0, d: 1, t: 1, up: 0, hits: 0, times: 0, quick: 0, hollow: 0, hop: -1, from: 0, far: 0, sat: 0, start: -1, yawn: -1, again: -1, out: 1, climb: 0, here: 0, reels: 0, becks: 0, look: 0, glare: 0, peer: 0, peek: 0, gaze: 0, nods: 0, sits: 0, stamp: -1 } as unknown as Beast, 0.8, 'normal', undefined, { phase: 'out', seen: true, back: -1, feet: 0.5 } as never); },
  three_cubs: (g) => { for (const [x, p] of [[-52, 0], [6, 1], [50, 2]] as const) { g.save(); g.translate(x, p === 1 ? -40 : 0); drawCub(g, CUB[p] as never, p === 1); g.restore(); } },
  belly_jaguars: (g) => { drawJaguarBack(g, 0, 0, 1, 1, 0, 0.8); },
  branch_with_knees: (g) => { const x0 = -POSE.long / 2, x1 = POSE.long / 2; paintStick(g, { ...stickPose(x0, x1, 0, () => -112, 0, 60, 0), x0, x1, y: 0, thick: 26, turned: 1, face: 'brave', brave: 1, looks: 0.3, hides: 0, leaf: 'hat', open: 0, wind: false, flinch: 0, marks: [], marked: 0, shake: 0 } as StickLook, 1); },
  lamp_thrower: (g) => { paintLamp(g, -60, -120, 0, 120, 1, 0.4); paintEmber(g, 70, -60, 18, -300, 0, 0.4, 1, 0); },
  light_behind: (g) => {
    // (his thread from the knot he tied to the light that runs along it, and the lamp it has just lit)
    thing(g, 'knot-tied', -78, 0, false, 1.3); thing(g, 'lamp-lit', 6, -98, false, 1.5);
    for (const [c, w] of [['#2a2320', 7], ['#d9cfb8', 3.6]] as const) { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(-60, -6); g.bezierCurveTo(-30, 18, 20, -30, 62, -12); g.stroke(); }
    thing(g, 'spark', 72, -22, false, 2.1);
  },
  hopping_boulder: (g) => { paintBoulder(g, false, 0, 0.25, 0.5, 0.4); },
  hot_ocelots: (g) => { const h = (x: number, who: 'big' | 'small') => paintHunter(g, { x: x - 400, y: 0, who } as never, { phase: 'follows', t: 1, x, way: 1, glad: -1, sad: 0 } as never, 0.4, false, x + 60, null); h(96, 'small'); h(-34, 'big'); },
  worn_out_one: (g) => { paintTired(g, 0, 0, 0.2); },
  long_sleepers: (g) => { paintLong(g, -163, 163, 0, 87, 0.8); },
  smoke_one: (g) => { paintSmoke(g, 'offer', 0, 0, 1); },
  hopping_sock: (g) => { paintThing(g, 'sock', false); paintEyes99(g, -1.5, -42, 1, false, 1.2, 0); },
  seven_sleepwalkers: (g) => { for (const [k, i] of [0, 1, 3, 4, 5, 2, 6].entries()) { const back = k < 3; drawSleeper(g, i, (k % 2 ? 'b' : 'a') as never, back ? (k - 1) * 46 : (k - 4.5) * 47, back ? -46 : 8, 1, 1); } },
  stone_friends: (g) => { for (let i = 0; i < 10; i++) { const row = i < 5 ? 0 : 1; drawChair(g, (i % 5) * 84 - 168 + (row ? 0 : 0), row ? 0 : -104, i, 1, 1, { x: 0, y: 200 }, { lean: 0, side: 1 }); } },
  warm_ocelot: (g) => { knowShaft({ x: -300, floors: [{ cells: Array(12).fill(0) }] } as never, [0]); paintCat(g, { phase: 'sits', t: 2, x: 0, y: 0, vy: 0 }, 1, 1, false); },
  dream_tapir: (g) => { tapir(g, { x: 0, y: 0, face: 1, side: 'dream', t: 0.4, curl: 0, roll: 0, next: 1, poked: 9, warn: 0, peeps: false, does: 'swims' } as never); },
};
const CUB = ['waits', 'leap', 'stride'];

/** every sheet these need, asked for; are they in? */
function warm(): boolean {
  mothPaint.on = true; loadTwoHeads(); wearW9(true); wearCanopy(true); wearEmber(true); wearThread(true); wearRise(true); wearCrust(true); paintTroop(true); warmV(); warmNeighbours([]); warmSentries(); warmRude({ guard: true });
  return [feastArtReady(), loadStones(), loadSleepers(), mothReady(), twoHeadsReady(), dreamIn(), inW9('pepper'), troopIn(), warmTreeFolk(), loadCubs(), inW9('sleeper'), inCanopy(), inEmber(), inThread(), inRise(), inCrust(), coatPainted(), bentPainted(), hoardPainted()].every(Boolean);
}
/** drawn twice so that what it asks for on the first is there on the second; cut to its own edges; at `k` px for one of the game's */
(window as unknown as { studio: object }).studio = {
  ids: Object.keys(DRAW), warm,
  shot(id: string, k = 3, most = 620): string {
    const W = 760, H = 620, c = document.createElement('canvas'); c.width = W * k; c.height = H * k; const g = c.getContext('2d', { willReadFrequently: true })!; g.scale(k, k); g.translate(W / 2, H * 0.72); DRAW[id](g);
    const d = g.getImageData(0, 0, c.width, c.height).data; let x0 = c.width, y0 = c.height, x1 = 0, y1 = 0; for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) if (d[(y * c.width + x) * 4 + 3] > 8) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (x1 < x0) return ''; const w = x1 - x0 + 1, h = y1 - y0 + 1, q = Math.min(1, most / Math.max(w, h)), o = document.createElement('canvas'); o.width = Math.round(w * q); o.height = Math.round(h * q); const z = o.getContext('2d')!; z.imageSmoothingQuality = 'high'; z.drawImage(c, x0, y0, w, h, 0, 0, o.width, o.height); return o.toDataURL('image/png');
  },
};
