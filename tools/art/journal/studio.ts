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

import { drawHangBat } from '../../../src/game/batArt.ts';
import { drawGreatStoneBird, warmGreatStoneBird } from '../../../src/game/greatStoneBirdArt.ts';
import { HOME_ART } from '../../../src/game/homeFlowersArt.ts';
import { inBed } from '../../../src/game/treeFolk.ts';
import { drawSlateMoth, loadSlate } from '../../../src/game/slatePaint.ts';
import { CELS } from '../../../src/game/storyCelData.ts';
import { W2_FRAMES } from '../../../src/game/w2PropsData.ts';
import { FROG_FRAMES } from '../../../src/game/frogAtlasData.ts';
import { THORN_EYES, THORN_PIC } from '../../../src/game/railArtData.ts';
import { FLICKER_ANIM } from '../../../src/game/flickerAnimData.ts';

type G = CanvasRenderingContext2D;
/** THE PEOPLE and the small ones, out of the game's own sheets: a cut of a sheet, its foot's middle at x, y, so high (px) */
const SHEETS: Record<string, string> = Object.fromEntries(Object.entries(import.meta.glob('../../../src/assets/{characters,props,enemies,title,story/finds,w3-35,w3-39,w6to10/gemini}/*.webp', { eager: true, query: '?url', import: 'default' }) as Record<string, string>).map(([k, v]) => [k.slice('../../../src/assets/'.length, -5), v]));
const pics = new Map<string, HTMLImageElement>();
const pic = (n: string): HTMLImageElement | null => { let i = pics.get(n); if (!i) { i = new Image(); i.src = SHEETS[n]; pics.set(n, i); } return i.complete && i.naturalWidth ? i : null; };
type Box = { x: number; y: number; w: number; h: number };
const cut = (g: G, n: string, b: Box | null, x: number, y: number, high: number, face: 1 | -1 = 1) => { const i = pic(n); if (!i) return; const q = b ?? { x: 0, y: 0, w: i.naturalWidth, h: i.naturalHeight }, k = high / q.h; g.save(); g.imageSmoothingQuality = 'high'; g.translate(x, y); g.scale(face, 1); g.drawImage(i, q.x, q.y, q.w, q.h, (-q.w * k) / 2, -high, q.w * k, high); g.restore(); };
const cel = (g: G, n: string, high = 190) => { const c = CELS[n]; cut(g, `characters/cels-${c.a}`, c, 0, 0, high); };
const W2 = W2_FRAMES as Record<string, Box>, FROG = FROG_FRAMES as Record<string, Box>;
const SQ = 'w6to10/gemini/story18-squirrels';
/** each: its drawing with its foot's middle about at 0, 0 */
const DRAW: Record<string, (g: G) => void> = {
  // (Pokey and Meeca as the front page has them, the dot of the title's own clips; what the cutting took out of her is laid under her: meecaUnder.ts)
  pokey: (g) => cut(g, 'title/clip-pokey-idle', { x: 4 * 276, y: 0, w: 276, h: 453 }, 0, 0, 190),
  meeca: (g) => cel(g, 'pk.stand_wait'),
  dot: (g) => cut(g, 'characters/dot-perch-atlas', { x: 264, y: 210, w: 264, h: 210 }, 0, 0, 170, -1),
  squirrels: (g) => { cut(g, SQ, { x: 0, y: 0, w: 282, h: 287 }, -78, -6, 118); cut(g, SQ, { x: 901, y: 0, w: 493, h: 178 }, 64, 0, 76); cut(g, SQ, { x: 286, y: 0, w: 265, h: 291 }, 6, 2, 122); },
  gruntlewick: (g) => cel(g, 'tc.scroll'),
  mailman: (g) => cel(g, 'po.carry_stand'),
  grandma: (g) => cel(g, 'gr.stand_hands'),
  flicker: (g) => cut(g, 'characters/flicker-anim', (FLICKER_ANIM as Record<string, Box>).happy_00 ?? Object.entries(FLICKER_ANIM as Record<string, Box>).find(([k]) => k.startsWith('happy'))![1], 0, 0, 110),
  snail: (g) => cut(g, 'story/finds/snail', { x: 0, y: 0, w: 256, h: 131 }, 0, 0, 110),
  // (7-5's stone man who never wakes: moss on his head, no light in his eyes)
  quiet_statue: (g) => { drawSentryMan(g, { row: { x: 0 }, x: 0, y: 0, face: 1, phase: 'asleep', t: 3, eyes: 0, moss: 0, down: 0, looksDown: false, goes: false, gone: 0, dust: 0, gift: null, given: false, stands: true, blocked: false, brushed: false, ears: 0, sandy: false, sneeze: 0, stir: 0, peeks: 0, snores: false } as unknown as Man, 0); },
  grandfather: (g) => cel(g, 'gv.tea'),
  reed_little_ones: (g) => { const P = 'props/w2-props'; cut(g, P, W2.capyWalkA, 62, 0, 84); cut(g, P, W2.otterWalkA, -12, 2, 62); cut(g, P, W2.duckWalkA, -66, 3, 48); },
  reed_heron: (g) => cut(g, 'props/w2-props', W2.w2HeronLook, 0, 0, 200),
  frog_line: (g) => { for (const x of [-88, 0, 88]) cut(g, 'enemies/frog-atlas', FROG.idle, x, 0, 62); },
  old_thorn: (g) => { cut(g, 'w3-35/thorn-head', null, 0, 0, 200); const k = 200 / THORN_PIC.head.h; THORN_EYES.at.forEach(([x, y], i) => { const n = i ? 'eyeOpen' : 'eyeShut', w = THORN_EYES.w * k, h = (w * THORN_PIC[n].h) / THORN_PIC[n].w; cut(g, i ? 'w3-35/thorn-eye-open' : 'w3-35/thorn-eye-shut', null, (x - THORN_PIC.head.w / 2) * k, (y - THORN_PIC.head.h) * k + h / 2, h); }); },
  lonely_bat: (g) => { drawHangBat(g, 0, -120, 1, false, false, 0); },
  cave_salamander: (g) => cut(g, 'w3-39/sal-walk', null, 0, 0, 78),
  collared_cub: (g) => cut(g, 'w3-39/cub-sit', null, 0, 0, 180),
  patient_turtles: (g) => { for (const [x, f] of [[-62, 1], [62, -1]] as const) drawNeighbour(g, newBack('turtle', x, 0), { shiver: 0, gape: 0, spat: 9, lift: 0, high: 0, pose: null, gray: false, peek: false, big: 1, air: 'still', airU: 0, face: f } as never, 1); },
  great_stone_bird: (g) => { drawGreatStoneBird(g, 0, 0, { open: 1, wings: 0, beat: 0, lean: 0, phase: 'top' }, 1, 1, 0); },
  seven_lights: (g) => { HOME_ART.load(); HOME_ART.put(g, 'jarBig', 0, 0); for (const [i, [x, y]] of ([[-16, 2], [14, -6], [20, 22], [-2, 20], [-18, 38], [6, 46], [20, 52]] as const).entries()) { const on = i < 5, r = g.createRadialGradient(x, y, 1, x, y, on ? 15 : 8); r.addColorStop(0, `rgba(255,214,110,${on ? 0.9 : 0.35})`); r.addColorStop(1, 'rgba(255,214,110,0)'); g.fillStyle = r; g.fillRect(x - 20, y - 20, 40, 40); g.fillStyle = on ? '#fff3c0' : '#b9a878'; g.beginPath(); g.ellipse(x, y, 5, 4.2, 0, 0, 7); g.fill(); } },
  light_sleepers: (g) => { const H = [['#5b7fb8', '#e9d9a8'], ['#b5525c', '#f3e3c0'], ['#5f9a63', '#f0e6c8']] as const; (['tayra', 'ocelot', 'harpy'] as const).forEach((k, i) => { g.save(); g.translate((i - 1) * 66, i === 1 ? 10 : 0); inBed(g, k, 1, { time: 1 + i, seed: i, hat: H[i] }); g.restore(); }); },
  door_moths: (g) => { drawSlateMoth(g, 'sits', 0, 0); },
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
  mothPaint.on = true; loadTwoHeads(); wearW9(true); wearCanopy(true); wearEmber(true); wearThread(true); wearRise(true); wearCrust(true); paintTroop(true); warmV(); warmNeighbours([]); warmSentries(); warmGreatStoneBird(); loadSlate(); HOME_ART.load(); warmRude({ guard: true });
  for (const id of Object.keys(DRAW).slice(0, 23)) { const c = document.createElement('canvas').getContext('2d')!; try { DRAW[id](c); } catch { /* its sheet is still on its way */ } }
  return [[...pics.values()].every((i) => i.complete), feastArtReady(), loadStones(), loadSleepers(), mothReady(), twoHeadsReady(), dreamIn(), inW9('pepper'), troopIn(), warmTreeFolk(), loadCubs(), inW9('sleeper'), inCanopy(), inEmber(), inThread(), inRise(), inCrust(), coatPainted(), bentPainted(), hoardPainted()].every(Boolean);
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
