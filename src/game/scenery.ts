/**
 * scenery — layered, pre-painted parallax backdrops + weather for all ten worlds.
 *
 * Every layer is painted once into an offscreen tile (cached per world) and composited with
 * parallax each frame. That lets the layers carry far more detail than we could afford to
 * draw live, which is what gives the scenes their depth and richness.
 */
import { backdropHidden, drawOpen, openBoxes } from './backdropOpen.ts'; // ENG-W5G
import { dropSoft, stampSoft } from './softStamp.ts';
import { newStillView, stillView } from './stillView.ts';
import { getSceneSeed, onSceneSeedChange } from './sceneSeed.ts';
import { canvasLost } from './canvasLost.ts';
import { fitInkRow, inkFoot, inkTop } from './stripInk.ts';
import { asideIn, drawAside, letAsideGo, makeHalf, spentCopies } from './stripAside.ts';
import { FAR_WATER, drawFarLights } from './farWater.ts';
import { drawPaintedLeaf } from './leafSprites.ts';
import { drawPetal } from './petalSprites.ts';
import { renderLifeBack, renderLifeFront } from './life.ts';
import { setHeroScreen, heroScreen, laneClear } from './heroLane.ts';
import { glowCopies, pickGlow } from './glow.ts';
import { drawFx } from './bossFx.ts';
import { getScratch } from './scratch.ts';
import { composeClusters } from './placement.ts';
import { warmFloraArt, sceneryFlowers, paintShrub } from './paintedScenery.ts';
import { isRich } from './rainforest.ts';
import { drawHigh, dropHigh, highCover, highOf, highTop, highReady, type Climb } from './highBackdrop.ts';
import { BARE_SKY, stageBackdropStem } from './stageBackdrops.ts'; // (ENG-W5H)
import { backdropStage, shownStem, canopyFor, paintedFor, peekPainted, onPaintedReady, hasPainted, keepOnly, onSetGone, setFailed, setIn, fetchSets, setNamed, showNamed, lateStem, FADE_IN_MS, type PaintedSet } from './paintedBackdrops.ts';
import { hourShown, softLight, SKY_HOURS, skyHour, sunkBy, uprightFar } from './skyHours.ts'; // (ENG-W6A)
import { isLean } from './lean.ts'; // (ENG-LIGHT)
import { w5Mood, type W5Mood } from './w5Backdrop.ts';
import { hourPart } from './hourRow.ts';
import { passPart, risePart, seamAt, type LightMood } from './w5LightRow.ts';
import { W5_SEAMS } from './w5SeamData.ts';
import { HAZE_BANK, type HazeBank } from './w5GapMist.ts';
import { lessMotion } from './w5LightLook.ts';
import { paintBiomeMid } from './biomes.ts';
import { hasKit, paintNearPlant, paintFrontClump, paintFrontHang } from './envKit.ts';
import { polishEnabled, polishTier, pskip, rigFor, polishBack, polishFront, swayWeight, swayAmount, gustAt, type LayerName, type Rig } from './polish.ts';
import {
  rng, tone, mix, mixToHex, lighten, darken, rgba, drawCrown, drawFrond, drawMonstera, drawBananaLeaf,
  drawGrass, drawFlower, drawMushroom, drawRock, drawCloud, drawRays, drawLiana,
  type RNG, type Tone,
} from './artKit.ts';

export type Weather = 'leaves' | 'petals' | 'fireflies' | 'rain' | 'embers' | 'mist' | 'storm' | 'spores' | 'ash';
export type FarKind = 'peaks' | 'cliffs' | 'karst' | 'ruins' | 'volcano' | 'fortress' | 'shrooms' | 'orchid' | 'mangrove' | 'dusk' | 'palms';
export type TreeKind = 'jungle' | 'palm' | 'umbrella' | 'willow' | 'shroom' | 'dead';

export interface Look {
  /** (ENG-LIGHT) how strong the ground's lace webs are drawn (1 when not given) */
  webs?: number;
  sky: [string, string, string, string];
  sun?: { x: number; y: number; r: number; core: string; glow: string };
  stars?: boolean;
  clouds: { top: string; bottom: string; n: number } | null;
  far: FarKind;
  farCols: [string, string, string]; // back, front, rim
  haze: string;
  hills: [string, string, string];
  trunk: [string, string];
  crowns: string[];
  trees: TreeKind[];
  leaves: string[];
  flora: string[];
  rays: string;
  rayA: number;
  weather: Weather;
  /** the painted drifting-petal set its petal weather draws (petalSprites.ts PETAL_SETS); unset, the mixed sheet */
  petals?: string;
  grade: [string, number];
  glow?: string;
  ground: {
    cap: string; capHi: string; capDark: string; dirt: string; dirtDark: string; stone: string; outline: string;
    kind: 'grass' | 'moss' | 'stone' | 'ash' | 'sand' | 'fungus';
  };
  water: { top: string; bottom: string; foam: string };
  vine: { main: string; leaf: string; flower: string };
}

export const LOOKS: Record<number, Look> = {
  // 1 — Emerald Canopy: bright toucan-postcard day
  1: {
    sky: ['#4cb7ff', '#8fd8ff', '#d4f6ff', '#fff6c8'],
    sun: { x: 0.7, y: 0.2, r: 46, core: '#fffbe0', glow: '#fff1a0' },
    clouds: { top: '#ffffff', bottom: '#cfe9ff', n: 5 },
    far: 'peaks', farCols: ['#7cc6c8', '#4fae9c', '#d8ffe8'], haze: '#e6fbd8',
    hills: ['#7fd957', '#4fc04a', '#2a9d4a'],
    trunk: ['#74784a', '#34361c'], crowns: ['#5ed140', '#35b84a', '#8be04a', '#27a56a'],
    trees: ['jungle', 'palm', 'jungle', 'umbrella'],
    leaves: ['#2fbf4a', '#1c9a47', '#7ad94b', '#0f7d4d'], flora: ['#ff5d73', '#ffb02e', '#ff7ad9', '#fff06a'],
    rays: '#fff2a0', rayA: 0.16, weather: 'leaves', grade: ['#ffe08a', 0.05],
    ground: { cap: '#4fa03e', capHi: '#86c86a', capDark: '#2e6e2c', dirt: '#5a3e30', dirtDark: '#2a1812', stone: '#c9bfa8', outline: '#3b1f0c', kind: 'grass' },
    water: { top: '#59d6ff', bottom: '#1d8fd0', foam: '#e8fbff' },
    vine: { main: '#2f9a3a', leaf: '#6fe05a', flower: '#ff5d73' },
  },
  // 2 — Sunlit Riverbank: golden hour, turquoise river
  2: {
    sky: ['#ff8c5a', '#ffb870', '#ffe29a', '#fff4cf'],
    sun: { x: 0.5, y: 0.34, r: 78, core: '#fff6cf', glow: '#ffb050' },
    clouds: { top: '#ffe0b8', bottom: '#ff9a7a', n: 4 },
    far: 'palms', farCols: ['#c07ab0', '#7a5aa0', '#ffd7a0'], haze: '#ffd2a0',
    hills: ['#46c9a0', '#25a88c', '#127f78'],
    trunk: ['#ecd08c', '#8a6a46'], crowns: ['#2fc08a', '#7ed95a', '#1fa888', '#b6e04a'],
    trees: ['palm', 'willow', 'palm', 'jungle'],
    leaves: ['#18b58c', '#7ed95a', '#0e8f7a', '#c4e24a'], flora: ['#ff8a2a', '#ff5a5a', '#ffd23a', '#ff9ad0'],
    // (its drifting petals are the river's: lavender water hyacinth and white lily, what 2-2 gathers for the king's crown, ART-22P)
    rays: '#ffd08a', rayA: 0.2, weather: 'petals', petals: 'river', grade: ['#ff9a40', 0.08],
    ground: { cap: '#7fae46', capHi: '#b6d07a', capDark: '#4a7a30', dirt: '#c5a568', dirtDark: '#6a4a3a', stone: '#e8d4a8', outline: '#4a2a10', kind: 'grass' },
    // the river is "wide, brown, and in no hurry" (the story, and the painted backdrop): slow green-brown water, not turquoise
    water: { top: '#8a7d55', bottom: '#3a3220', foam: '#efe4c4' },
    vine: { main: '#3aa84a', leaf: '#a8e85a', flower: '#ff8a2a' },
  },
  // 3 — Mossy Grotto: bioluminescent cave forest
  3: {
    sky: ['#030f17', '#06222b', '#0b3d42', '#1c6b60'],
    sun: { x: 0.55, y: 0.38, r: 30, core: '#e8ffe0', glow: '#6affc0' },
    clouds: null,
    far: 'shrooms', farCols: ['#0a3c44', '#062a34', '#4fd8b0'], haze: '#12605a',
    hills: ['#0e5a52', '#0a4244', '#062e3a'],
    trunk: ['#5a4636', '#1d1522'], crowns: ['#127a68', '#1a9478', '#0c5a52', '#3fb886'],
    trees: ['jungle', 'willow', 'jungle', 'willow'],
    leaves: ['#10907a', '#0a6a70', '#4fc890', '#12607a'], flora: ['#ff5ad0', '#5ae6ff', '#ffb02e', '#b06aff'],
    rays: '#7affc8', rayA: 0.12, weather: 'spores', glow: '#7dffe0', grade: ['#00121e', 0.32],
    ground: { cap: '#24806a', capHi: '#50aa8b', capDark: '#0a4a40', dirt: '#223f46', dirtDark: '#0a1a26', stone: '#6a8e8a', outline: '#040f16', kind: 'moss' },
    // cave water: dark, with a cold teal glow (the painted grotto has no bright blue)
    water: { top: '#2a6a6e', bottom: '#04161e', foam: '#9ae0d8' },
    vine: { main: '#0e8a70', leaf: '#4fd8a8', flower: '#ff5ad0' },
  },
  // 4 — Mist Cascades: waterfalls, rain, rainbow
  4: {
    sky: ['#5b86b8', '#8fb4d6', '#c6dcea', '#eaf3ea'],
    clouds: { top: '#eef4fa', bottom: '#9ab4cc', n: 5 },
    far: 'cliffs', farCols: ['#6f9a9a', '#4f8484', '#e6fff5'], haze: '#dff0ee',
    hills: ['#5fb89a', '#3aa080', '#1f8068'],
    trunk: ['#7f8a92', '#343c44'], crowns: ['#3fb890', '#5fd0a0', '#2a9a7a', '#8ae0b0'],
    trees: ['jungle', 'willow', 'palm', 'jungle'],
    leaves: ['#2fb58a', '#1a9a7a', '#7fe0b0', '#2a8aa0'], flora: ['#ff6a8a', '#ffb8c8', '#fff06a', '#8ad0ff'],
    rays: '#ffffff', rayA: 0.14, weather: 'mist', grade: ['#4a78a8', 0.1],
    ground: { cap: '#5f9486', capHi: '#a2c8bc', capDark: '#408071', dirt: '#7e8a8e', dirtDark: '#3a464e', stone: '#b4c0c4', outline: '#1c262c', kind: 'moss' },
    // the water runs cloudy: the Heartbloom has stayed closed too long (the story)
    water: { top: '#a8bcc4', bottom: '#4a5e6a', foam: '#ffffff' },
    vine: { main: '#2aa07a', leaf: '#7fe8b8', flower: '#ff6a8a' },
  },
  // 5 — Orchid Sanctuary: a lovely golden afternoon (5-1 to 5-3, and the world's face on the map). The light goes down through the
  // world as the orchids close: W5_MOOD_LOOKS below has the dusk (5-4 to 5-6) and the misty violet twilight (5-7 to 5-9), w5Backdrop.ts
  // says which stage plays in which. Warm honey sky, gold haze, sunlit moss and warm earth, amber pond water, matched to the gold strips.
  5: {
    sky: ['#f2b36e', '#f8cd8e', '#ffe2b2', '#fff1d4'],
    sun: { x: 0.24, y: 0.3, r: 70, core: '#fff8dc', glow: '#ffd290' },
    clouds: { top: '#fff1dc', bottom: '#f4c494', n: 4 },
    far: 'orchid', farCols: ['#d9a878', '#b98a5e', '#fff0d2'], haze: '#ffe2b8',
    hills: ['#b9a45e', '#8f8048', '#5f5a34'],
    trunk: ['#8e6a48', '#3e2a1c'], crowns: ['#f0a8c4', '#e6c0e8', '#f8cc8c', '#7cb860'],
    trees: ['umbrella', 'jungle', 'palm', 'willow'],
    leaves: ['#6aa84a', '#a8b850', '#f0a0c0', '#3f8a4a'], flora: ['#ff8ac0', '#ffffff', '#ffc040', '#e0a8ff'],
    rays: '#ffe2a0', rayA: 0.22, weather: 'petals', grade: ['#ffb45a', 0.06],
    // sunlit moss and warm honey earth, to sit inside the gold strips' afternoon (it was a dim violet for the old backdrop)
    ground: { cap: '#8c9c4c', capHi: '#cdd08a', capDark: '#56642e', dirt: '#6e5236', dirtDark: '#2e2014', stone: '#cbb78e', outline: '#24170c', kind: 'grass' },
    // a still pond catching the gold
    water: { top: '#a9a46e', bottom: '#4a4a2c', foam: '#fff4d8' },
    vine: { main: '#6a8a3a', leaf: '#b8d878', flower: '#ffb8d8' },
  },
  // 6 — Deep Mangrove: chartreuse swamp haze, fireflies
  6: {
    // a blackwater peat swamp: heavy overcast mist, tall dark trees standing in tea-brown water, fireflies after dusk
    sky: ['#24342a', '#3e5442', '#6e8462', '#b4ba90'],
    sun: { x: 0.35, y: 0.3, r: 46, core: '#f4f0d0', glow: '#c8d49a' },
    clouds: { top: '#8a9c7c', bottom: '#34463a', n: 4 },
    far: 'mangrove', farCols: ['#4a5c46', '#2e4034', '#a8b88a'], haze: '#8a9c7a',
    hills: ['#40593a', '#2f4a36', '#1f3a2e'],
    trunk: ['#5a4a34', '#1a120a'], crowns: ['#4a7a3a', '#6a9a44', '#34603a', '#8ab048'],
    trees: ['willow', 'jungle', 'willow', 'umbrella'],
    leaves: ['#3f7a34', '#2a6030', '#6a9a3a', '#1f4a30'], flora: ['#ffd23a', '#ff8a3a', '#e8e08a', '#c85a7a'],
    rays: '#d8e0a0', rayA: 0.12, weather: 'fireflies', glow: '#d8ff7a',
    // (no tint of its own: its nine hours are in their paintings)
    grade: ['#3a5a2a', 0],
    ground: { cap: '#6e8a57', capHi: '#adc489', capDark: '#384a2f', dirt: '#4a3e30', dirtDark: '#1a1208', stone: '#8a8a70', outline: '#14100a', kind: 'moss' },
    // "the water between them lay flat and gray" (the story, and the painted swamp)
    water: { top: '#4a4e4c', bottom: '#0e1010', foam: '#b8bcb4' },
    vine: { main: '#4a6a2a', leaf: '#9ac04a', flower: '#e8e08a' },
  },
  // 7 — Ancient Ruins: amber stone, golden light
  7: {
    sky: ['#e6803a', '#f5a85a', '#fcd48a', '#fff0c0'],
    sun: { x: 0.72, y: 0.3, r: 62, core: '#fff8d8', glow: '#ffc060' },
    clouds: { top: '#ffe2b0', bottom: '#f09a5a', n: 4 },
    far: 'ruins', farCols: ['#d8c490', '#7b6c7a', '#ffe0a8'], haze: '#ffd8a0',
    hills: ['#8fb04a', '#5f9a3f', '#3a7a3a'],
    trunk: ['#d8c490', '#4a3a2e'], crowns: ['#c8b83a', '#8fc03f', '#e0a032', '#58a040'],
    trees: ['jungle', 'umbrella', 'palm', 'jungle'],
    leaves: ['#4fa83a', '#d8b83a', '#2f8a3a', '#e08a32'], flora: ['#ffb030', '#ff6a3a', '#fff06a', '#ff9ad0'],
    rays: '#ffe0a0', rayA: 0.22, weather: 'leaves', grade: ['#ffa040', 0.08],
    ground: { cap: '#8eaa62', capHi: '#bbcb83', capDark: '#587241', dirt: '#8b7153', dirtDark: '#3e3340', stone: '#e8d2a8', outline: '#3a2410', kind: 'stone' },
    // old temple water, green-grey under the dusk (it was bright turquoise)
    water: { top: '#5a7a70', bottom: '#1a2a26', foam: '#dfe8d8' },
    vine: { main: '#4a8a2a', leaf: '#a8d84a', flower: '#ffb030' },
  },
  // 8 — Twilight Treetops: purple dusk, moon, glow flowers
  8: {
    // a limestone karst forest at dusk: violet-to-rose sky and a moon, night-green foliage, pale night-blooming flowers
    sky: ['#0b1238', '#1d3470', '#74559a', '#f0a088'],
    sun: { x: 0.72, y: 0.22, r: 44, core: '#fffaf0', glow: '#cfe0ff' },
    stars: true, clouds: { top: '#6a78b0', bottom: '#232d5c', n: 4 },
    far: 'karst', farCols: ['#5a6a8a', '#3a4868', '#f0b0a0'], haze: '#8a80b8',
    hills: ['#4a6a7a', '#34526a', '#223a50'],
    trunk: ['#7a6a5a', '#2a2018'], crowns: ['#2f7a6a', '#3f9a78', '#245a5a', '#6aaa6a'],
    trees: ['umbrella', 'willow', 'jungle', 'palm'],
    leaves: ['#2f7a6a', '#3f9a78', '#245a6a', '#1c4a52'], flora: ['#f4ecd4', '#5ae0c0', '#ffb25a', '#e8c0e0'],
    rays: '#d8e0ff', rayA: 0.14, weather: 'fireflies', glow: '#8aff9a', grade: ['#2a3a8a', 0.12],
    ground: { cap: '#2d8564', capHi: '#61a680', capDark: '#1a4a3a', dirt: '#66625a', dirtDark: '#403c38', stone: '#cfc8b8', outline: '#0e1418', kind: 'moss' },
    water: { top: '#4a8aa8', bottom: '#14304a', foam: '#e0f0f4' },
    vine: { main: '#2a6a5a', leaf: '#5ae0c0', flower: '#f4ecd4' },
  },
  // 9 — Volcanic Jungle: lava glow, embers
  9: {
    sky: ['#3a0a18', '#a8261a', '#ee6a1e', '#ffbf4a'],
    sun: { x: 0.62, y: 0.4, r: 70, core: '#fff0b0', glow: '#ff7a1a' },
    clouds: { top: '#c85a3a', bottom: '#4a1418', n: 4 },
    far: 'volcano', farCols: ['#5a1a22', '#3a1218', '#ff9a3a'], haze: '#ff8a3a',
    hills: ['#6a2a22', '#4a1a1a', '#2a0f12'],
    trunk: ['#5a3a2a', '#1a1010'], crowns: ['#4a2a22', '#6a3a2a', '#2a1a18', '#ffa030'],
    trees: ['dead', 'palm', 'dead', 'jungle'],
    leaves: ['#5a3a2a', '#6a2a3a', '#2a1a14', '#7a8a2a'], flora: ['#ff6a1a', '#ffd23a', '#ff3a3a', '#fff0a0'],
    rays: '#ff9a4a', rayA: 0.2, weather: 'embers', glow: '#ff7a1a', grade: ['#ff4a10', 0.1],
    ground: { cap: '#4a3a3a', capHi: '#8a7a74', capDark: '#241818', dirt: '#3a2a2a', dirtDark: '#160e0e', stone: '#7a6a66', outline: '#0a0505', kind: 'ash' },
    water: { top: '#ffd23a', bottom: '#e8400a', foam: '#fff4b0' },
    vine: { main: '#7a3a22', leaf: '#ff8a2a', flower: '#ffd23a' },
  },
  // 10 — Stormy Highlands Fortress: thunderstorm over a crimson-lit iron keep
  10: {
    sky: ['#06050e', '#171030', '#3a1a46', '#9a3a58'],
    clouds: { top: '#6a3a6a', bottom: '#1a0e2a', n: 6 },
    far: 'fortress', farCols: ['#2a1a3a', '#150d24', '#ff6a7a'], haze: '#5a2a58',
    hills: ['#2c1c3c', '#1e1230', '#140c20'],
    trunk: ['#4a3a50', '#150f1e'], crowns: ['#4a3556', '#5e3052', '#38304e', '#6e3a54'],
    trees: ['dead', 'jungle', 'dead', 'palm'],
    leaves: ['#4a3556', '#6e2a48', '#38304e', '#7e3a54'], flora: ['#ff5a72', '#ff9aa8', '#e8d0ff', '#ffd05a'],
    rays: '#ff8aa0', rayA: 0.07, weather: 'storm', grade: ['#3a0f3a', 0.13],
    ground: { cap: '#4a4e5e', capHi: '#8a90a4', capDark: '#22242e', dirt: '#33303f', dirtDark: '#15121c', stone: '#7c7690', outline: '#06040a', kind: 'stone' },
    // rain pooled in the rock: cold slate, not the old crimson
    water: { top: '#4a5468', bottom: '#0e1220', foam: '#c8d0dc' },
    vine: { main: '#5a2e44', leaf: '#c8708a', flower: '#ff7a96' },
  },
};

// ───────────────────────────── seeded variants ─────────────────────────────

/**
 * World 5's light by stage (Matt, 2026-10-26): the gold above is 5-1 to 5-3; these turn the screen tint, the water and the drawn ground
 * duskier as the orchids close (5-4 to 5-6), then to a misty violet twilight (5-7 to 5-9: still a lit sky, never night, World 8 is
 * the night). The one night is Meeca's own stage (5-M), the night she got away. Which stage is which comes from w5Backdrop.ts (w5Mood), the same as the painted strips.
 */
export const W5_MOOD_LOOKS: Record<W5Mood, Partial<Look>> = {
  gold: {},
  dusk: {
    sky: ['#c98a7c', '#e0a28c', '#efc0a2', '#f6d8bc'],
    sun: { x: 0.2, y: 0.46, r: 74, core: '#ffe8c8', glow: '#f0a080' },
    clouds: { top: '#f6d2c0', bottom: '#c98a90', n: 4 },
    farCols: ['#a8848c', '#86687a', '#f2d2c8'], haze: '#ecc8bc',
    hills: ['#8e8470', '#6c6458', '#4a4440'],
    crowns: ['#e8a0b8', '#c0a0d0', '#f0b890', '#6aa060'],
    leaves: ['#5e9a4c', '#9a9a58', '#e898b0', '#3a7a48'],
    rays: '#ffc8a0', rayA: 0.16, grade: ['#e08a70', 0.07],
    ground: { cap: '#7a8656', capHi: '#bcbc94', capDark: '#4a5236', dirt: '#5e463a', dirtDark: '#281a18', stone: '#bba292', outline: '#1e1212', kind: 'grass' },
    water: { top: '#93807a', bottom: '#3a2c30', foam: '#f8e4dc' },
  },
  twilight: {
    sky: ['#7e6cb4', '#a48ccc', '#cab4de', '#e6dcf0'],
    sun: { x: 0.18, y: 0.5, r: 60, core: '#f4ecff', glow: '#c0a8e8' },
    clouds: { top: '#e4daf4', bottom: '#9a88c4', n: 4 },
    farCols: ['#7a6ea6', '#5e5488', '#e2d8f4'], haze: '#d6cae8',
    hills: ['#6e7076', '#545866', '#3a3c50'],
    crowns: ['#c8a0d8', '#a898d8', '#e0b0c8', '#5a8a68'],
    leaves: ['#4e8a5a', '#7a84a0', '#d0a0c8', '#2f6a50'],
    rays: '#e0d0ff', rayA: 0.12, grade: ['#8a74c8', 0.08],
    ground: { cap: '#6e7a70', capHi: '#b0b8b4', capDark: '#3e4646', dirt: '#4c4450', dirtDark: '#1e1a26', stone: '#a8a2b8', outline: '#14101c', kind: 'grass' },
    water: { top: '#7a729a', bottom: '#2a2646', foam: '#ece6fa' },
  },
  // Meeca's night (5-M): moonlight, matched to the night camp painting and the moonlit strips (tools/art/w5puzzle/night.py)
  night: {
    sky: ['#0e1430', '#1a2450', '#2c3a6e', '#41508a'],
    sun: { x: 0.26, y: 0.42, r: 56, core: '#eef2ff', glow: '#7c8cd0' },
    clouds: { top: '#4a5890', bottom: '#1c2448', n: 3 },
    farCols: ['#2a3466', '#1c2450', '#8a98d0'], haze: '#3a4680',
    hills: ['#2a3060', '#1e2450', '#141a3a'],
    crowns: ['#5a5aa0', '#4a6a9a', '#7a6ab0', '#2e4a60'],
    leaves: ['#2e5a5a', '#3e4a7a', '#6a5a9a', '#1e3a40'],
    rays: '#c8d4ff', rayA: 0.05, grade: ['#1a2460', 0.12],
    ground: { cap: '#44546a', capHi: '#8a9ab8', capDark: '#222c3e', dirt: '#2e2c44', dirtDark: '#12101e', stone: '#6e7094', outline: '#08060e', kind: 'grass' },
    water: { top: '#3a4670', bottom: '#10142a', foam: '#c8d0f0' },
  },
};
/** the light of the World 5 stage being played (gold off the stages: the map, a story, another world's stage) */
/** (ENG-LIGHT) a level with a light row: the look of its opening light, for its ground, water and frame all through (setLightBackdrop) */
let lightBase: W5Mood | null = null;
const w5MoodNow = (): W5Mood => lightBase ?? w5Mood(backdropStage() ?? '') ?? 'gold';

interface Mood {
  tint: string;
  amt: number;
  /** extra brightness for the sky/haze */
  lift: number;
}
/** the light a stage can roll: the same world on a golden evening, a cool morning, in thick mist, or vivid midday */
const MOODS: Record<string, Mood> = {
  vivid: { tint: '#ffffff', amt: 0, lift: 0 },
  golden: { tint: '#ffb050', amt: 0.17, lift: 0.02 },
  cool: { tint: '#6aa8ff', amt: 0.13, lift: 0 },
  mist: { tint: '#eef6f0', amt: 0.2, lift: 0.05 },
  rose: { tint: '#ff8ab0', amt: 0.12, lift: 0 },
};
const WORLD_MOODS: Record<number, string[]> = {
  1: ['vivid', 'golden', 'mist', 'cool'],
  2: ['golden', 'vivid', 'rose', 'mist'],
  3: ['vivid', 'cool', 'rose'],
  4: ['mist', 'cool', 'vivid'],
  5: ['vivid', 'golden', 'vivid'],
  6: ['mist', 'golden', 'vivid'],
  7: ['golden', 'vivid', 'mist', 'cool'],
  8: ['vivid', 'cool', 'rose'],
  9: ['vivid', 'golden'],
  10: ['vivid', 'cool', 'mist'],
};

function tintAll(c: string, m: Mood): string {
  return m.amt > 0 ? mixToHex(c, m.tint, m.amt) : c;
}

/** the rolls each World 5 light may take (the gold stays gold; the dusk may blush; the twilight may mist) */
const W5_ROLLS: Record<W5Mood, string[]> = { gold: ['vivid', 'golden', 'vivid'], dusk: ['vivid', 'rose', 'golden'], twilight: ['vivid', 'mist', 'cool'], night: ['vivid'] };

function makeVariant(base: Look, world: number, seed: number, w5?: W5Mood): Look {
  const r = rng(world * 8191 + seed * 31 + 7);
  const moods = (w5 && W5_ROLLS[w5]) || (WORLD_MOODS[world] ?? ['vivid']);
  const m = MOODS[moods[(r() * moods.length) | 0]];
  const T = (c: string) => tintAll(c, m);
  const L = (c: string) => (m.lift ? mixToHex(c, '#ffffff', m.lift) : c);
  const flora = base.flora.slice();
  // rotate the palette so a different flower colour leads each time
  const rot = (r() * flora.length) | 0;
  const rotated = flora.map((_, i) => flora[(i + rot) % flora.length]);
  return {
    ...base,
    sky: base.sky.map((c) => L(T(c))) as Look['sky'],
    hills: base.hills.map(T) as Look['hills'],
    farCols: base.farCols.map(T) as Look['farCols'],
    haze: L(T(base.haze)),
    rays: T(base.rays),
    rayA: base.rayA * (0.8 + r() * 0.5),
    sun: base.sun ? { ...base.sun, x: Math.min(0.9, Math.max(0.1, base.sun.x + (r() - 0.5) * 0.25)), y: Math.min(0.5, Math.max(0.12, base.sun.y + (r() - 0.5) * 0.12)) } : base.sun,
    crowns: base.crowns.map((c) => mixToHex(c, m.tint, m.amt * 0.5)),
    leaves: base.leaves.map((c) => mixToHex(c, m.tint, m.amt * 0.35)),
    flora: rotated,
    grade: [T(base.grade[0]), base.grade[1]],
    clouds: base.clouds ? { ...base.clouds, n: Math.max(2, base.clouds.n + ((r() * 3) | 0) - 1) } : null,
  };
}

const looks = new Map<string, Look>();
onSceneSeedChange(() => looks.clear());

export function lookFor(worldId: number): Look {
  const world = LOOKS[worldId] ? worldId : 1;
  const seed = getSceneSeed();
  // (World 5 follows the stage's light: gold, dusk, twilight)
  const mood = world === 5 ? w5MoodNow() : null;
  const key = mood ? `${world}:${seed}:${mood}${lightBase ? ':row' : ''}` : `${world}:${seed}`;
  let v = looks.get(key);
  if (!v) {
    v = makeVariant(mood ? { ...LOOKS[5], ...W5_MOOD_LOOKS[mood] } : LOOKS[world], world, seed, mood ?? undefined);
    // (ENG-LIGHT: under a light row the lace webs on the ground are faint: beside a lamp they shone as bright as a petal to pick up)
    if (world === 5 && lightBase) v.webs = 0.32;
    looks.set(key, v);
  }
  return v;
}

// ───────────────────────────── layer cache ─────────────────────────────

const H = 720; // design height every layer is authored at
const TW = 2400; // tile width in design space

/** a baked layer, or a painted strip (paintedBackdrops.ts) */
type Layer = HTMLCanvasElement | HTMLImageElement;
/** a layer's width in design units: a baked tile is TW wide; a painted strip keeps its own proportions at the design height */
const tileW = (cv: Layer) => (cv instanceof HTMLCanvasElement ? TW : (cv.naturalWidth * H) / cv.naturalHeight);
const layerH = (cv: Layer) => (cv instanceof HTMLCanvasElement ? cv.height : cv.naturalHeight);
const layerWpx = (cv: Layer) => (cv instanceof HTMLCanvasElement ? cv.width : cv.naturalWidth);

interface LayerSet {
  world: number;
  seed: number;
  far: Layer;
  /** null when the world is painted (its middle strip stands where the hills and the drawn trees were) */
  hills: Layer | null;
  mid: Layer;
  /** null only for a painted world whose near strip is still to come */
  near: Layer | null;
  /** the painted sky above a painted far strip (seen upright only: drawStrip) */
  sky?: Layer | null;
  front: HTMLCanvasElement;
  /** the world's painted strips are in use */
  painted?: boolean;
  /** when the painted strips decoded: they fade in from the stand-in sky over FADE_IN_MS when that was just now */
  at?: number;
  /** a painted world whose strips are still decoding: a plain sky stands in (the drawn layers are never built for it, they would only be thrown away) */
  waiting?: boolean;
  /** (ENG-LIGHT, lateCut) this plain sky is what he sees in play; and since when its strips are in hand (performance.now()), being cut meanwhile */
  play?: boolean;
  cutFrom?: number;
  /** the strips came in play and were cut before they were shown: they come in under a plain sky that fades, never drawn at their full size */
  late?: boolean;
  clouds: HTMLCanvasElement[];
  /** the three haze veils are already painted into far, hills and mid (gameplay sets only), so they are not drawn again every frame */
  hazed: boolean;
}
/**
 * Baked layer sets, keyed by world, seed and bake scale. Gameplay always bakes at full resolution and keeps one set;
 * cutscenes bake at a fraction of it (a world in ~1/10 of the time and memory) and may
 * keep several, so flipping between worlds is instant.
 */
const sets = new Map<string, LayerSet>();
let bakeScale = 1;
onSceneSeedChange(() => sets.clear());
// when a world's painted strips finish loading, its drawn stand-in is dropped and the next frame builds the painted set; when they are
// dropped to save memory (paintedBackdrops.ts keeps only a couple of worlds), the sets holding them go too, so the pictures can be freed
onPaintedReady((world) => {
  const strips = peekPainted(world);
  for (const [k, v] of [...sets.entries()]) if (v.world === world && (!v.painted || v.waiting || v.far !== strips?.far)) {
    if (v.waiting && v.play && strips) v.cutFrom ??= nowMs(); else sets.delete(k);
  }
});
const nowMs = (): number => (typeof performance !== 'undefined' ? performance.now() : Date.now());

/** a sky-coloured stand-in for a painted world whose strips are still decoding: a few pixels wide, drawn stretched across the tile */
const skies = new Map<string, HTMLCanvasElement>();
/** its colours, top and foot: the world's own sky; but where a set shows another hour than its world's look, that set's own (read off its far strip): World 8's look runs down to rose, and its night stood in pink */
export const standInSky = (look: Pick<Look, 'sky'>, stem: string): readonly [string, string] => SET_SKY[stem] ?? [look.sky[0], look.sky[look.sky.length - 1]];
const SET_SKY: Readonly<Record<string, readonly [string, string]>> = { w8night: ['#0b1238', '#235f96'], w8gray: ['#424f6f', '#a3abb8'], w8stars: ['#050b21', '#174167'], w8deep: ['#0a192d', '#294361'], w8glide: ['#090d2d', '#1862a8'], w8rise: ['#132a38', '#507266'] };
function waitingSky(look: Look, world: number): HTMLCanvasElement {
  const [top, foot] = standInSky(look, shownStem(world)), key = top + foot, hit = skies.get(key);
  if (hit) return hit;
  const cv = document.createElement('canvas');
  cv.width = 4;
  cv.height = H;
  const c = cv.getContext('2d')!;
  const g = c.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, top);
  g.addColorStop(1, foot);
  c.fillStyle = g;
  c.fillRect(0, 0, 4, H);
  skies.set(key, cv);
  return cv;
}

/** how far a painted set (or canopy) that decoded at `at` has faded in: 0 just in, 1 after FADE_IN_MS (VI-3: no pop-in) */
const fadeIn = (at: number | undefined): number => {
  if (at === undefined) return 1;
  const t = (typeof performance !== 'undefined' ? performance.now() : Date.now()) - at;
  return t >= FADE_IN_MS ? 1 : Math.max(0, t / FADE_IN_MS);
};
const clearStrip = (() => {
  let cv: HTMLCanvasElement | null = null;
  return () => {
    if (!cv) {
      cv = document.createElement('canvas');
      cv.width = 1;
      cv.height = 1;
    }
    return cv;
  };
})();

/** run fn with every layer baked (and drawn) at `scale` of full resolution */
export function withBakeScale<T>(scale: number, fn: () => T): T {
  const prev = bakeScale;
  bakeScale = scale;
  try {
    return fn();
  } finally {
    bakeScale = prev;
  }
}

function makeLayer(res: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const r = res * bakeScale;
  const cv = document.createElement('canvas');
  cv.width = Math.round(TW * r);
  cv.height = Math.round(H * r);
  const c = cv.getContext('2d')!;
  c.scale(r, r);
  return [cv, c];
}

/** Run fn at x and at the wrapped copies so tiles join seamlessly. */
function wrap(x: number, radius: number, fn: (x: number) => void) {
  fn(x);
  if (x < radius) fn(x + TW);
  if (x > TW - radius) fn(x - TW);
}

function ridge(ctx: CanvasRenderingContext2D, baseY: number, amp: number, step: number, seed: number, fill: CanvasGradient | string, rim?: string) {
  const r = rng(seed);
  const pts: Array<[number, number]> = [];
  for (let x = 0; x <= TW + step; x += step) {
    const k = x / step;
    const wob = Math.sin(k * 0.9 + seed) * 0.5 + Math.sin(k * 2.3 + seed * 2) * 0.3 + r() * 0.35;
    pts.push([x, baseY - amp * (0.45 + wob * 0.55)]);
  }
  // make it seamless
  pts[pts.length - 1][1] = pts[0][1];
  ctx.beginPath();
  ctx.moveTo(0, H);
  ctx.lineTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) {
    const [px, py] = pts[i - 1];
    const [x, y] = pts[i];
    ctx.quadraticCurveTo(px + step * 0.5, py - (py - y) * 0.15 - 8, x, y);
  }
  ctx.lineTo(TW, H);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (rim) {
    ctx.strokeStyle = rim;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) {
      const [px, py] = pts[i - 1];
      const [x, y] = pts[i];
      ctx.quadraticCurveTo(px + step * 0.5, py - (py - y) * 0.15 - 8, x, y);
    }
    ctx.stroke();
  }
}

function hazeBand(ctx: CanvasRenderingContext2D, y0: number, y1: number, col: string, a: number) {
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  g.addColorStop(0, rgba(col, 0));
  g.addColorStop(1, rgba(col, a));
  ctx.fillStyle = g;
  ctx.fillRect(0, y0, TW, y1 - y0);
}

// ───────────────────────────── far layer ─────────────────────────────

function peak(ctx: CanvasRenderingContext2D, x: number, base: number, w: number, h: number, col: Tone, snow = false) {
  const g = ctx.createLinearGradient(x - w / 2, base - h, x + w / 2, base);
  g.addColorStop(0, col.light);
  g.addColorStop(0.5, col.mid);
  g.addColorStop(1, col.dark);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(x - w / 2, base);
  ctx.quadraticCurveTo(x - w * 0.28, base - h * 0.35, x - w * 0.06, base - h * 0.92);
  ctx.quadraticCurveTo(x, base - h * 1.04, x + w * 0.07, base - h * 0.9);
  ctx.quadraticCurveTo(x + w * 0.3, base - h * 0.36, x + w / 2, base);
  ctx.closePath();
  ctx.fill();
  // shaded right face
  ctx.fillStyle = rgba(col.deep, 0.35);
  ctx.beginPath();
  ctx.moveTo(x + w * 0.02, base - h * 0.98);
  ctx.quadraticCurveTo(x + w * 0.3, base - h * 0.36, x + w / 2, base);
  ctx.lineTo(x + w * 0.1, base);
  ctx.quadraticCurveTo(x + w * 0.12, base - h * 0.4, x + w * 0.02, base - h * 0.98);
  ctx.fill();
  if (snow) {
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    ctx.beginPath();
    ctx.moveTo(x - w * 0.1, base - h * 0.78);
    ctx.quadraticCurveTo(x, base - h * 1.03, x + w * 0.1, base - h * 0.78);
    ctx.lineTo(x + w * 0.04, base - h * 0.72);
    ctx.lineTo(x - w * 0.02, base - h * 0.8);
    ctx.lineTo(x - w * 0.07, base - h * 0.7);
    ctx.closePath();
    ctx.fill();
  }
}

function waterfall(ctx: CanvasRenderingContext2D, x: number, top: number, bottom: number, w: number, foam: string) {
  const g = ctx.createLinearGradient(0, top, 0, bottom);
  g.addColorStop(0, 'rgba(255,255,255,0.95)');
  g.addColorStop(0.6, 'rgba(200,240,255,0.85)');
  g.addColorStop(1, 'rgba(160,220,250,0.7)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(x - w / 2, top);
  ctx.lineTo(x + w / 2, top);
  ctx.lineTo(x + w * 0.62, bottom);
  ctx.lineTo(x - w * 0.62, bottom);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.55)';
  ctx.lineWidth = 2;
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.moveTo(x + i * w * 0.16, top + 10);
    ctx.lineTo(x + i * w * 0.2, bottom - 10);
    ctx.stroke();
  }
  for (let i = 0; i < 7; i++) {
    ctx.fillStyle = rgba(foam, 0.55);
    ctx.beginPath();
    ctx.arc(x + (i - 3) * w * 0.22, bottom + 2, w * 0.3, 0, Math.PI * 2);
    ctx.fill();
  }
}

function buildFar(look: Look, world: number): HTMLCanvasElement {
  const [cv, ctx] = makeLayer(1);
  const r = rng(world * 101 + 7 + getSceneSeed() * 1013);
  const back = tone(look.farCols[0]);
  const front = tone(look.farCols[1]);

  const ranges = (base: number, count: number, minH: number, maxH: number, col: Tone, snow: boolean) => {
    for (let i = 0; i < count; i++) {
      const x = (i / count) * TW + r() * 80;
      const w = 360 + r() * 300;
      const h = minH + r() * (maxH - minH);
      wrap(x, w, (xx) => peak(ctx, xx, base, w, h, col, snow));
    }
  };

  switch (look.far) {
    case 'peaks':
    case 'palms':
    case 'orchid': {
      ranges(500, 9, 170, 290, back, false);
      hazeBand(ctx, 280, 520, look.haze, 0.55);
      ranges(560, 8, 110, 200, front, false);
      if (look.far === 'palms') {
        // silhouetted palms along the horizon
        for (let i = 0; i < 18; i++) {
          const x = r() * TW;
          const hh = 90 + r() * 80;
          wrap(x, 90, (xx) => {
            ctx.strokeStyle = rgba(darken(look.farCols[1], 0.2), 0.9);
            ctx.lineWidth = 5;
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(xx, 585);
            ctx.quadraticCurveTo(xx + 14, 585 - hh * 0.5, xx + 6, 585 - hh);
            ctx.stroke();
            const t = tone(darken(look.farCols[1], 0.25));
            for (let f = 0; f < 6; f++) drawFrond(ctx, xx + 6, 585 - hh, 46 + r() * 16, -Math.PI / 2 + (f - 2.5) * 0.62, 12, t, 7, 0.3);
          });
        }
      }
      if (look.far === 'orchid') {
        // giant distant orchids
        for (let i = 0; i < 6; i++) {
          const x = (i / 6) * TW + r() * 160;
          wrap(x, 140, (xx) => {
            const y = 540 - r() * 40;
            ctx.strokeStyle = rgba('#7a3a90', 0.8);
            ctx.lineWidth = 6;
            ctx.beginPath();
            ctx.moveTo(xx, 600);
            ctx.quadraticCurveTo(xx - 20, y - 60, xx, y - 150);
            ctx.stroke();
            ctx.globalAlpha = 0.85;
            drawFlower(ctx, xx, y - 160, 70 + r() * 30, '#ff7ad8', '#ffe66a', r() * 3, 5);
            ctx.globalAlpha = 1;
          });
        }
      }
      break;
    }
    case 'cliffs': {
      ranges(520, 7, 200, 320, back, false);
      // tall cliff towers with waterfalls and a rainbow
      for (let i = 0; i < 4; i++) {
        const x = (i / 4) * TW + 200 + r() * 120;
        const w = 300 + r() * 120;
        const top = 150 + r() * 80;
        wrap(x, w, (xx) => {
          const g = ctx.createLinearGradient(xx - w / 2, top, xx + w / 2, 620);
          g.addColorStop(0, front.light);
          g.addColorStop(1, front.dark);
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.moveTo(xx - w / 2, 640);
          ctx.lineTo(xx - w * 0.46, top + 30);
          ctx.quadraticCurveTo(xx - w * 0.4, top - 8, xx - w * 0.22, top);
          ctx.lineTo(xx + w * 0.3, top - 4);
          ctx.quadraticCurveTo(xx + w * 0.47, top + 6, xx + w * 0.46, top + 40);
          ctx.lineTo(xx + w / 2, 640);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = 'rgba(30,60,60,0.25)';
          ctx.fillRect(xx + w * 0.18, top, w * 0.32, 640 - top);
          // moss crown
          const tc = tone('#3fb070');
          drawCrown(ctx, xx - w * 0.05, top + 6, w * 0.46, 44, tc, r, 9, false);
          waterfall(ctx, xx - w * 0.1, top + 20, 640, 46 + r() * 22, look.water.foam);
        });
      }
      // rainbow
      const rb = ['#ff5a5a', '#ffa84a', '#ffe85a', '#6adf6a', '#5ab8ff', '#8a6aff'];
      rb.forEach((c, i) => {
        ctx.strokeStyle = rgba(c, 0.22);
        ctx.lineWidth = 12;
        ctx.beginPath();
        ctx.arc(1500, 640, 520 - i * 11, Math.PI * 1.08, Math.PI * 1.92);
        ctx.stroke();
      });
      hazeBand(ctx, 330, 600, look.haze, 0.6);
      break;
    }
    case 'karst': {
      // limestone tower karst: sheer grey spires with a forest cap and a cave mouth at the foot, no waterfalls
      ranges(530, 7, 190, 300, back, false);
      for (let i = 0; i < 6; i++) {
        const x = (i / 6) * TW + 120 + r() * 120;
        const w = 150 + r() * 90;
        const top = 120 + r() * 120;
        wrap(x, w, (xx) => {
          const g = ctx.createLinearGradient(xx - w / 2, top, xx + w / 2, 620);
          g.addColorStop(0, front.light);
          g.addColorStop(1, front.dark);
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.moveTo(xx - w * 0.52, 640);
          ctx.lineTo(xx - w * 0.44, top + 50);
          ctx.quadraticCurveTo(xx - w * 0.38, top - 6, xx - w * 0.1, top);
          ctx.lineTo(xx + w * 0.2, top - 4);
          ctx.quadraticCurveTo(xx + w * 0.44, top + 6, xx + w * 0.42, top + 56);
          ctx.lineTo(xx + w * 0.52, 640);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = 'rgba(20,30,50,0.22)';
          ctx.fillRect(xx + w * 0.12, top, w * 0.3, 640 - top);
          ctx.strokeStyle = 'rgba(20,30,50,0.2)';
          ctx.lineWidth = 3;
          for (let k = 0; k < 5; k++) {
            const gx = xx - w * 0.36 + k * w * 0.18;
            ctx.beginPath();
            ctx.moveTo(gx, top + 30);
            ctx.lineTo(gx + (r() - 0.5) * 6, 620);
            ctx.stroke();
          }
          ctx.fillStyle = '#06060e';
          ctx.beginPath();
          ctx.moveTo(xx - w * 0.2, 640);
          ctx.quadraticCurveTo(xx - w * 0.2, 560, xx, 556);
          ctx.quadraticCurveTo(xx + w * 0.2, 560, xx + w * 0.2, 640);
          ctx.fill();
          drawCrown(ctx, xx - w * 0.04, top + 6, w * 0.5, 38, tone('#2f7a6a'), r, 8, false);
        });
      }
      hazeBand(ctx, 330, 600, look.haze, 0.55);
      break;
    }
    case 'ruins': {
      ranges(520, 8, 130, 240, back, false);
      hazeBand(ctx, 300, 540, look.haze, 0.5);
      for (let i = 0; i < 3; i++) {
        const x = 300 + i * 800 + r() * 150;
        wrap(x, 260, (xx) => {
          const tiers = 6;
          const bw = 300 + r() * 70;
          const bh = 38;
          for (let t = 0; t < tiers; t++) {
            const w = bw * (1 - t * 0.14);
            const y = 600 - t * bh;
            const g = ctx.createLinearGradient(xx - w / 2, y - bh, xx + w / 2, y);
            g.addColorStop(0, front.light);
            g.addColorStop(1, front.dark);
            ctx.fillStyle = g;
            ctx.fillRect(xx - w / 2, y - bh, w, bh);
            ctx.fillStyle = rgba(front.deep, 0.35);
            ctx.fillRect(xx - w / 2, y - 6, w, 6);
          }
          // stair + temple
          ctx.fillStyle = rgba(front.deep, 0.35);
          ctx.fillRect(xx - 16, 600 - tiers * bh, 32, tiers * bh);
          const ty = 600 - tiers * bh;
          ctx.fillStyle = front.mid;
          ctx.fillRect(xx - 44, ty - 46, 88, 46);
          ctx.fillStyle = front.light;
          ctx.fillRect(xx - 52, ty - 56, 104, 12);
          ctx.fillStyle = rgba('#ffd870', 0.9);
          ctx.fillRect(xx - 12, ty - 36, 24, 36);
          const tc = tone('#4f9a3a');
          drawCrown(ctx, xx - 60, 600 - 3 * bh, 60, 36, tc, r, 6, false);
        });
      }
      ranges(580, 7, 70, 130, front, false);
      break;
    }
    case 'volcano': {
      ranges(560, 8, 120, 230, back, false);
      const vx = 1260;
      wrap(vx, 500, (xx) => {
        const g = ctx.createLinearGradient(xx, 200, xx, 640);
        g.addColorStop(0, '#5a1a22');
        g.addColorStop(1, '#2a0c12');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(xx - 440, 640);
        ctx.quadraticCurveTo(xx - 160, 420, xx - 86, 250);
        ctx.lineTo(xx + 86, 250);
        ctx.quadraticCurveTo(xx + 170, 420, xx + 440, 640);
        ctx.closePath();
        ctx.fill();
        // lava glow + rivers
        const lg = ctx.createRadialGradient(xx, 250, 6, xx, 250, 150);
        lg.addColorStop(0, 'rgba(255,230,120,1)');
        lg.addColorStop(0.4, 'rgba(255,130,30,0.8)');
        lg.addColorStop(1, 'rgba(255,60,10,0)');
        ctx.fillStyle = lg;
        ctx.fillRect(xx - 160, 100, 320, 300);
        ctx.strokeStyle = '#ff9a2a';
        ctx.lineWidth = 6;
        ctx.lineCap = 'round';
        for (const s of [-1, 1]) {
          ctx.beginPath();
          ctx.moveTo(xx + s * 40, 256);
          ctx.quadraticCurveTo(xx + s * 90, 340, xx + s * 70 + s * r() * 40, 440);
          ctx.quadraticCurveTo(xx + s * 140, 520, xx + s * 200, 600);
          ctx.stroke();
        }
        // smoke plume
        for (let i = 0; i < 9; i++) {
          ctx.fillStyle = rgba(i < 3 ? '#8a3a2a' : '#3a1a1a', 0.5 - i * 0.03);
          ctx.beginPath();
          ctx.arc(xx + Math.sin(i * 1.3) * 40 + i * 14, 230 - i * 22, 40 + i * 9, 0, Math.PI * 2);
          ctx.fill();
        }
      });
      ranges(600, 7, 60, 120, front, false);
      hazeBand(ctx, 380, 640, look.haze, 0.35);
      break;
    }
    case 'fortress': {
      ranges(540, 8, 170, 280, back, false);
      for (let i = 0; i < 2; i++) {
        const x = 500 + i * 1300;
        wrap(x, 320, (xx) => {
          // crag
          ctx.fillStyle = front.mid;
          ctx.beginPath();
          ctx.moveTo(xx - 320, 640);
          ctx.lineTo(xx - 220, 420);
          ctx.lineTo(xx - 120, 380);
          ctx.lineTo(xx + 140, 370);
          ctx.lineTo(xx + 250, 440);
          ctx.lineTo(xx + 330, 640);
          ctx.fill();
          // keep
          ctx.fillStyle = front.deep;
          ctx.fillRect(xx - 120, 270, 240, 112);
          for (const [dx, h] of [[-150, 150], [-60, 190], [40, 210], [130, 160]]) {
            ctx.fillRect(xx + dx - 26, 380 - h, 52, h);
            ctx.beginPath();
            ctx.moveTo(xx + dx - 34, 380 - h);
            ctx.lineTo(xx + dx, 380 - h - 56);
            ctx.lineTo(xx + dx + 34, 380 - h);
            ctx.fill();
          }
          ctx.fillStyle = '#ffd86a';
          for (let w = 0; w < 9; w++) {
            ctx.globalAlpha = 0.5 + r() * 0.5;
            ctx.fillRect(xx - 130 + w * 30, 300 + (w % 3) * 24, 8, 14);
          }
          ctx.globalAlpha = 1;
        });
      }
      ranges(600, 7, 80, 150, front, false);
      hazeBand(ctx, 360, 640, look.haze, 0.4);
      break;
    }
    case 'shrooms': {
      ranges(560, 8, 120, 240, back, false);
      hazeBand(ctx, 300, 560, look.haze, 0.5);
      if (world === 3) {
        // a real cave glows with glowworm silk, not giant mushrooms: threads hung from the roof, each strung with cold light
        for (let i = 0; i < 44; i++) {
          const x = r() * TW;
          const len = 70 + r() * 230;
          wrap(x, 20, (xx) => {
            ctx.strokeStyle = 'rgba(190,240,230,0.35)';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(xx, 0);
            ctx.lineTo(xx + (r() - 0.5) * 4, len);
            ctx.stroke();
            for (let y = 14; y < len; y += 11 + r() * 9) {
              const gg = ctx.createRadialGradient(xx, y, 0, xx, y, 7);
              gg.addColorStop(0, rgba(look.glow ?? '#7dffe0', 0.6));
              gg.addColorStop(1, rgba(look.glow ?? '#7dffe0', 0));
              ctx.fillStyle = gg;
              ctx.fillRect(xx - 7, y - 7, 14, 14);
            }
          });
        }
      } else {
        for (let i = 0; i < 9; i++) {
          const x = (i / 9) * TW + r() * 100;
          const s = 70 + r() * 90;
          wrap(x, s * 2, (xx) => {
            const cols = ['#3ad8c0', '#b05ad8', '#58b8ff'];
            drawMushroom(ctx, xx, 600, s * 1.3, cols[i % 3], '#ffffff', true);
          });
        }
      }
      // hanging stalactites
      for (let i = 0; i < 14; i++) {
        const x = r() * TW;
        const hh = 70 + r() * 120;
        wrap(x, 40, (xx) => {
          ctx.fillStyle = rgba(front.deep, 0.8);
          ctx.beginPath();
          ctx.moveTo(xx - 22, 0);
          ctx.lineTo(xx + 22, 0);
          ctx.lineTo(xx + 3, hh);
          ctx.fill();
        });
      }
      break;
    }
    case 'mangrove': {
      ranges(540, 8, 90, 170, back, false);
      hazeBand(ctx, 300, 560, look.haze, 0.6);
      for (let i = 0; i < 26; i++) {
        const x = r() * TW;
        wrap(x, 120, (xx) => {
          const h = 130 + r() * 150;
          ctx.strokeStyle = rgba(front.deep, 0.85);
          ctx.lineWidth = 6 + r() * 5;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(xx, 600);
          ctx.quadraticCurveTo(xx + (r() - 0.5) * 40, 600 - h * 0.5, xx + (r() - 0.5) * 30, 600 - h);
          ctx.stroke();
          // arching prop roots
          ctx.lineWidth = 3;
          for (const s of [-1, 1]) {
            ctx.beginPath();
            ctx.moveTo(xx + s * 4, 600 - h * 0.45);
            ctx.quadraticCurveTo(xx + s * 40, 600 - h * 0.3, xx + s * 50, 604);
            ctx.stroke();
          }
          drawCrown(ctx, xx, 600 - h - 10, 70, 40, tone(darken(look.farCols[1], 0.1)), r, 8, false);
        });
      }
      break;
    }
    case 'dusk': {
      ranges(540, 9, 160, 270, back, false);
      hazeBand(ctx, 300, 560, look.haze, 0.5);
      ranges(590, 8, 100, 180, front, false);
      // tiny lantern lights on the hills
      for (let i = 0; i < 40; i++) {
        const x = r() * TW;
        const y = 440 + r() * 160;
        const gl = ctx.createRadialGradient(x, y, 0, x, y, 12);
        gl.addColorStop(0, 'rgba(255,230,150,0.95)');
        gl.addColorStop(1, 'rgba(255,200,100,0)');
        ctx.fillStyle = gl;
        ctx.fillRect(x - 12, y - 12, 24, 24);
      }
      break;
    }
  }
  return cv;
}

// ───────────────────────────── hills layer ─────────────────────────────

/**
 * Flowers as a gardener would plant them: a few patches of three to five (one colour to a patch, the lead biggest, no two touching, a
 * long bare stretch left between them). Every third patch is led by one of the world's painted flowers, drawn large and in the haze so
 * it reads as a bloom in the meadow and not as a pickup. When the painted art is not ready the vector bloom stands in.
 */
function meadowPatches(ctx: CanvasRenderingContext2D, look: Look, world: number, r: RNG, y0: number, ySpan: number, patches: number, painted: number, stems = false) {
  const spots = composeClusters(r, { width: TW, wrap: true, clusters: patches, members: [3, 4], gap: 340, spread: [64, 14], minDist: 24, size: [9, 17], y: [y0, y0 + ySpan], calm: 640 });
  const species = sceneryFlowers(world);
  const dark = tone(look.leaves[0]).dark;
  for (const s of spots) {
    const col = look.flora[((s.tint * 977) | 0) % look.flora.length];
    wrap(s.x, 80, (xx) => {
      if (s.k === 0 && s.tint < painted) {
        const num = species[((s.tint / painted) * species.length) | 0];
        if (paintShrub(ctx, 'flower', num, xx, s.y + 30, 54 + s.size * 1.6, look.haze, 0.2, r() > 0.5)) return;
      }
      if (stems) {
        ctx.strokeStyle = dark;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(xx, s.y + 30);
        ctx.quadraticCurveTo(xx + (r() - 0.5) * 16, s.y + 12, xx, s.y);
        ctx.stroke();
        drawFlower(ctx, xx, s.y, s.size * 1.3, col, '#fff0a0', r() * 3, 5 + (s.k % 2));
      } else drawFlower(ctx, xx, s.y, s.size * 0.7, col, '#fff0a0', r() * 3);
    });
  }
}

function buildHills(look: Look, world: number): HTMLCanvasElement {
  const [cv, ctx] = makeLayer(1);
  const r = rng(world * 211 + 3 + getSceneSeed() * 1013);
  const rows: Array<[number, number, string, number]> = [
    [430, 130, look.hills[0], 0.35],
    [500, 120, look.hills[1], 0.18],
    [580, 110, look.hills[2], 0.0],
  ];
  rows.forEach(([base, size, col, hazeMix], ri) => {
    const c = mix(col, look.haze, hazeMix);
    const t = tone(c);
    // solid fill under the row so there are no gaps
    ctx.fillStyle = t.dark;
    ctx.fillRect(0, base + 30, TW, H);
    const step = size * 0.62;
    for (let x = -step; x < TW + step; x += step) {
      const k = Math.round(x / step);
      const bump = Math.sin(k * 0.8 + ri * 2) * 28 + Math.sin(k * 2.1) * 12;
      wrap(x, size * 1.5, (xx) => {
        drawCrown(ctx, xx, base + bump, size * (0.95 + r() * 0.3), size * (0.62 + r() * 0.2), t, r, 9, true);
      });
    }
    // flowers on the nearest row, in a few patches (one colour to a patch, the biggest in the middle) with grass between, not sprinkled
    if (ri === 2) meadowPatches(ctx, look, world, r, base - 10, 70, 4, 0.34);
    hazeBand(ctx, base - 120, base + 90, look.haze, 0.22 - ri * 0.06);
  });
  return cv;
}

// ───────────────────────────── mid layer (trees) ─────────────────────────────

function trunkShape(
  ctx: CanvasRenderingContext2D, x: number, baseY: number, topY: number, wBase: number, wTop: number, lean: number, col: [string, string]
) {
  const tt = tone(col[0]);
  const g = ctx.createLinearGradient(x - wBase, 0, x + wBase, 0);
  g.addColorStop(0, tt.light);
  g.addColorStop(0.45, col[0]);
  g.addColorStop(1, col[1]);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(x - wBase * 1.7, baseY);
  ctx.quadraticCurveTo(x - wBase * 0.6, baseY - 70, x - wBase * 0.5 + lean * 0.4, (baseY + topY) / 2);
  ctx.quadraticCurveTo(x - wTop * 0.5 + lean, topY + 80, x - wTop * 0.5 + lean, topY);
  ctx.lineTo(x + wTop * 0.5 + lean, topY);
  ctx.quadraticCurveTo(x + wTop * 0.5 + lean, topY + 80, x + wBase * 0.5 + lean * 0.4, (baseY + topY) / 2);
  ctx.quadraticCurveTo(x + wBase * 0.6, baseY - 70, x + wBase * 1.7, baseY);
  ctx.closePath();
  ctx.fill();
  // rim light + bark strokes
  ctx.strokeStyle = rgba(tt.hi, 0.35);
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x - wBase * 0.42, baseY - 60);
  ctx.quadraticCurveTo(x - wBase * 0.4 + lean * 0.4, (baseY + topY) / 2, x - wTop * 0.38 + lean, topY + 10);
  ctx.stroke();
  ctx.strokeStyle = rgba(darken(col[1], 0.3), 0.35);
  ctx.lineWidth = 2;
  for (let i = 1; i < 4; i++) {
    const o = (i - 2) * wBase * 0.22;
    ctx.beginPath();
    ctx.moveTo(x + o, baseY - 40);
    ctx.quadraticCurveTo(x + o + lean * 0.4, (baseY + topY) / 2, x + o * 0.6 + lean, topY + 20);
    ctx.stroke();
  }
}

function midTree(ctx: CanvasRenderingContext2D, look: Look, kind: TreeKind, x: number, r: RNG, glowOn: boolean) {
  const baseY = 700;
  const cols = look.crowns;
  const crownT = (i: number) => tone(cols[i % cols.length]);
  switch (kind) {
    case 'jungle': {
      const topY = 160 + r() * 140;
      const w = 52 + r() * 30;
      const lean = (r() - 0.5) * 60;
      trunkShape(ctx, x, baseY, topY, w, w * 0.55, lean, look.trunk);
      // limbs
      ctx.strokeStyle = look.trunk[0];
      ctx.lineCap = 'round';
      for (const s of [-1, 1]) {
        ctx.lineWidth = w * 0.3;
        ctx.beginPath();
        ctx.moveTo(x + lean * 0.8, topY + 90);
        ctx.quadraticCurveTo(x + lean + s * 90, topY + 60, x + lean + s * 170, topY - 10 + r() * 30);
        ctx.stroke();
        drawCrown(ctx, x + lean + s * 170, topY - 10, 130 + r() * 30, 86, crownT(r() * 4 | 0), r, 10);
      }
      drawCrown(ctx, x + lean, topY - 30, 190 + r() * 40, 120, crownT(r() * 4 | 0), r, 12);
      for (let i = 0; i < 5; i++) drawLiana(ctx, x + lean + (r() - 0.5) * 300, topY + 30 + r() * 40, 120 + r() * 180, tone(look.vine.main), r, r() > 0.6 ? look.flora[0] : undefined);
      break;
    }
    case 'palm': {
      const topY = 200 + r() * 120;
      const lean = (r() - 0.5) * 120;
      ctx.strokeStyle = look.trunk[0];
      ctx.lineWidth = 26;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x, baseY);
      ctx.quadraticCurveTo(x + lean * 0.2, (baseY + topY) / 2, x + lean, topY);
      ctx.stroke();
      ctx.strokeStyle = rgba(look.trunk[1], 0.45);
      ctx.lineWidth = 3;
      for (let y = topY + 20; y < baseY; y += 26) {
        const u = (y - topY) / (baseY - topY);
        const px = x + lean * (1 - u) * (1 - u) + 0;
        ctx.beginPath();
        ctx.moveTo(px - 12, y);
        ctx.lineTo(px + 12, y + 3);
        ctx.stroke();
      }
      const t = crownT(r() * 4 | 0);
      for (let f = 0; f < 9; f++) drawFrond(ctx, x + lean, topY, 120 + r() * 30, -Math.PI / 2 + (f - 4) * 0.5, 26 + Math.abs(f - 4) * 8, t, 13, 0.4);
      ctx.fillStyle = look.trunk[1];
      for (let c = 0; c < 3; c++) {
        ctx.beginPath();
        ctx.arc(x + lean - 10 + c * 10, topY + 16, 9, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }
    case 'umbrella': {
      const topY = 250 + r() * 100;
      const w = 34 + r() * 14;
      const lean = (r() - 0.5) * 70;
      trunkShape(ctx, x, baseY, topY, w, w * 0.6, lean, look.trunk);
      for (let layer = 0; layer < 3; layer++) {
        const t = crownT(layer + (r() * 3 | 0));
        const lw = 230 - layer * 40;
        const ly = topY - layer * 30;
        drawCrown(ctx, x + lean, ly - 8, lw, 58, t, r, 13);
      }
      break;
    }
    case 'willow': {
      const topY = 220 + r() * 100;
      const w = 48 + r() * 20;
      trunkShape(ctx, x, baseY, topY, w, w * 0.6, (r() - 0.5) * 40, look.trunk);
      const t = crownT(r() * 4 | 0);
      drawCrown(ctx, x, topY - 20, 190, 110, t, r, 11);
      for (let i = 0; i < 16; i++) {
        const sx = x - 170 + (i / 15) * 340;
        drawLiana(ctx, sx, topY + 10 + Math.sin(i) * 20, 150 + r() * 160, t, r);
      }
      // prop roots
      ctx.strokeStyle = look.trunk[1];
      ctx.lineWidth = 7;
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(x + s * w * 0.4, baseY - 140);
        ctx.quadraticCurveTo(x + s * w * 1.8, baseY - 90, x + s * w * 2.2, baseY + 10);
        ctx.stroke();
      }
      break;
    }
    case 'shroom': {
      const topY = 260 + r() * 140;
      const capW = 130 + r() * 80;
      const sw = 24 + r() * 12;
      const sg = ctx.createLinearGradient(x - sw, 0, x + sw, 0);
      sg.addColorStop(0, '#fff2d4');
      sg.addColorStop(1, '#b49a78');
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.moveTo(x - sw * 1.4, baseY);
      ctx.quadraticCurveTo(x - sw * 0.5, (baseY + topY) / 2, x - sw * 0.6, topY);
      ctx.lineTo(x + sw * 0.6, topY);
      ctx.quadraticCurveTo(x + sw * 0.5, (baseY + topY) / 2, x + sw * 1.4, baseY);
      ctx.fill();
      const cc = cols[(r() * 3) | 0];
      const ct = tone(cc, '#2a0a40');
      if (glowOn && look.glow) {
        const gg = ctx.createRadialGradient(x, topY - 30, 10, x, topY - 30, capW * 1.5);
        gg.addColorStop(0, rgba(look.glow, 0.45));
        gg.addColorStop(1, rgba(look.glow, 0));
        ctx.fillStyle = gg;
        ctx.fillRect(x - capW * 1.6, topY - capW * 1.6, capW * 3.2, capW * 3.2);
      }
      const cg = ctx.createRadialGradient(x - capW * 0.3, topY - capW * 0.5, 10, x, topY - 20, capW * 1.1);
      cg.addColorStop(0, ct.hi);
      cg.addColorStop(0.4, ct.light);
      cg.addColorStop(1, ct.dark);
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.ellipse(x, topY, capW, capW * 0.55, 0, Math.PI, 0);
      ctx.quadraticCurveTo(x, topY + capW * 0.2, x - capW, topY);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      for (let s = 0; s < 6; s++) {
        ctx.beginPath();
        ctx.ellipse(x + (r() - 0.5) * capW * 1.5, topY - capW * (0.12 + r() * 0.36), 8 + r() * 8, 6 + r() * 5, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }
    case 'dead': {
      const topY = 200 + r() * 140;
      const w = 30 + r() * 16;
      trunkShape(ctx, x, baseY, topY, w, w * 0.4, (r() - 0.5) * 50, look.trunk);
      ctx.strokeStyle = look.trunk[1];
      ctx.lineCap = 'round';
      const branch = (bx: number, by: number, ang: number, len: number, wd: number, depth: number) => {
        const ex = bx + Math.cos(ang) * len;
        const ey = by + Math.sin(ang) * len;
        ctx.lineWidth = wd;
        ctx.beginPath();
        ctx.moveTo(bx, by);
        ctx.quadraticCurveTo((bx + ex) / 2 + (r() - 0.5) * 16, (by + ey) / 2, ex, ey);
        ctx.stroke();
        if (depth > 0) {
          branch(ex, ey, ang - 0.5 - r() * 0.3, len * 0.7, wd * 0.65, depth - 1);
          branch(ex, ey, ang + 0.5 + r() * 0.3, len * 0.7, wd * 0.65, depth - 1);
        } else {
          drawCrown(ctx, ex, ey, 40, 26, crownT(r() * 4 | 0), r, 5, false);
        }
      };
      branch(x, topY + 6, -Math.PI / 2 - 0.2, 110, w * 0.4, 3);
      branch(x, topY + 70, -Math.PI / 2 + 0.9, 90, w * 0.3, 2);
      branch(x, topY + 110, -Math.PI / 2 - 1.0, 90, w * 0.3, 2);
      break;
    }
  }
}

/** worlds that use the new hand-built rainforest (grown world by world) */
const RICH_MID = (_look: Look, world: number) => isRich(world);

/** the rich backdrop: every world's own cast of trees in three rows, its forest floor and what hangs overhead */
function buildMidRich(look: Look, world: number): HTMLCanvasElement {
  const res = 1.2;
  const [cv, ctx] = makeLayer(res);
  const r = rng(world * 307 + 11 + getSceneSeed() * 1013);
  paintBiomeMid(ctx, world, look, r, TW, res * bakeScale, (y0, y1, col, a) => hazeBand(ctx, y0, y1, col, a));
  drawRays(ctx, TW, H, look.rays, look.rayA, r, 12, 0.3);
  hazeBand(ctx, 430, 720, look.haze, 0.3);
  return cv;
}

function jitter(r: RNG, a: number) {
  return (r() - 0.5) * 2 * a;
}

function buildMid(look: Look, world: number): HTMLCanvasElement {
  if (RICH_MID(look, world)) return buildMidRich(look, world);
  const [cv, ctx] = makeLayer(1.2);
  const r = rng(world * 307 + 11 + getSceneSeed() * 1013);
  const n = 7;
  for (let i = 0; i < n; i++) {
    const x = (i / n) * TW + 40 + r() * 140;
    const kind = look.trees[i % look.trees.length];
    wrap(x, 340, (xx) => midTree(ctx, look, kind, xx, r, true));
  }
  // dense leafy canopy hanging from the top edge
  for (let x = 0; x < TW; x += 300) {
    if (r() < 0.3) continue;
    wrap(x, 220, (xx) => drawCrown(ctx, xx + r() * 90, -80 + r() * 40, 150 + r() * 60, 80, tone(look.crowns[(x / 300) % look.crowns.length | 0]), r, 9));
  }
  // light shafts pour through the canopy
  drawRays(ctx, TW, H, look.rays, look.rayA, r, 12, 0.3);
  // ground-level mist so layers separate
  hazeBand(ctx, 430, 720, look.haze, 0.38);
  return cv;
}

// ───────────────────────────── near layer (undergrowth) ─────────────────────────────

function buildNear(look: Look, world: number): HTMLCanvasElement {
  const [cv, ctx] = makeLayer(1.35);
  const r = rng(world * 419 + 5 + getSceneSeed() * 1013);
  const L = look.leaves.map((c) => tone(c));
  // a world with its own plant kit (see envKit.ts) grows what belongs there instead of the shared jungle undergrowth
  if (hasKit(world)) {
    for (let x = 0; x < TW; x += 110) {
      wrap(x, 170, (xx) => {
        paintNearPlant(ctx, world, look, xx + (r() - 0.5) * 60, 694 + r() * 26, 56 + r() * 40, r);
      });
    }
    for (let i = 0; i < 10; i++) {
      const x = r() * TW;
      wrap(x, 70, (xx) => drawRock(ctx, xx, 712, 56 + r() * 44, 24 + r() * 16, tone(look.ground.stone)));
    }
    for (let x = 0; x < TW; x += 300) {
      if (r() < 0.3) continue;
      wrap(x, 100, (xx) => drawLiana(ctx, xx + r() * 80, 4, 100 + r() * 120, tone(look.vine.main), r, undefined));
    }
    return cv;
  }
  // low undergrowth: ferns, grass, monstera and the odd banana leaf — kept short so play stays readable
  for (let x = 0; x < TW; x += 72) {
    wrap(x, 130, (xx) => {
      const y = 690 + r() * 30;
      const pick = r();
      const t = L[(r() * L.length) | 0];
      if (pick < 0.16) drawBananaLeaf(ctx, xx, y, 90 + r() * 70, 36 + r() * 16, (r() - 0.5) * 1.6, t);
      else if (pick < 0.42) for (let f = 0; f < 6; f++) drawFrond(ctx, xx, y, 60 + r() * 30, -Math.PI / 2 + (f - 2.5) * 0.46, 10, t, 9, 0.3);
      else if (pick < 0.6) drawMonstera(ctx, xx, y - 16, 56 + r() * 30, (r() - 0.5) * 1.5, t);
      else drawGrass(ctx, xx, y + 8, 48 + r() * 38, t, r, 8);
    });
  }
  meadowPatches(ctx, look, world, r, 646, 56, 5, 0.34, true);
  for (let i = 0; i < 4; i++) {
    const x = r() * TW;
    wrap(x, 60, (xx) => {
      if (world !== 3 && r() > 0.5) drawMushroom(ctx, xx, 706, 22 + r() * 14, look.flora[(i + 1) % look.flora.length], '#fff', false);
      else drawRock(ctx, xx, 710, 54 + r() * 40, 24 + r() * 16, tone(look.ground.stone));
    });
  }
  // hanging leaves + lianas from the top (kept thin)
  for (let x = 0; x < TW; x += 260) {
    if (r() < 0.25) continue;
    wrap(x, 140, (xx) => {
      const t = L[(r() * L.length) | 0];
      const px = xx + r() * 80;
      if (r() > 0.4) drawMonstera(ctx, px, -30 + r() * 30, 90 + r() * 40, Math.PI + (r() - 0.5) * 0.8, t);
      else drawBananaLeaf(ctx, px, -20, 130, 44, Math.PI + (r() - 0.5) * 0.7, t);
      drawLiana(ctx, px + 40, 10, 110 + r() * 120, tone(look.vine.main), r, r() > 0.5 ? look.flora[1 % look.flora.length] : undefined);
    });
  }
  return cv;
}

// ───────────────────────────── front layer (frame) ─────────────────────────────

/** `hangs`: the big leaves hanging into the top corners (off over a painted backdrop: drawn leaves that size clash with the painting) */
function buildFront(look: Look, world: number, hangs = true): HTMLCanvasElement {
  const [cv, ctx] = makeLayer(1.2);
  const r = rng(world * 523 + 9 + getSceneSeed() * 1013);
  const dark = look.leaves.map((c) => tone(mix(c, '#04120c', 0.6)));
  const rim = look.leaves.map((c) => tone(mix(c, '#04120c', 0.38)));
  // low clumps at the bottom edge: just the tips peek in. They sit a little lower than they used to, so they stay in the ground
  // band of the frame and never reach up over the platform lips, the pickups or the hero (this layer is drawn over everything)
  for (let x = 60; x < TW; x += 800) {
    wrap(x, 220, (xx) => {
      if (paintFrontClump(ctx, world, look, xx, 832, r)) return;
      for (let k = 0; k < 3; k++) {
        const t = k % 2 ? rim[(r() * rim.length) | 0] : dark[(r() * dark.length) | 0];
        drawBananaLeaf(ctx, xx + (k - 1) * 46, 826, 160 + r() * 40, 52 + r() * 16, (k - 1) * 0.55 + (r() - 0.5) * 0.2, t);
      }
    });
  }
  // a few big leaves hanging into the top corners
  for (let x = 240; hangs && x < TW; x += 760) {
    wrap(x, 220, (xx) => {
      if (paintFrontHang(ctx, world, look, xx, (xx / 760) | 0, r)) return;
      drawMonstera(ctx, xx, -50, 110 + r() * 30, Math.PI + (r() - 0.5) * 0.5, dark[(r() * dark.length) | 0]);
      drawBananaLeaf(ctx, xx + 80, -40, 110, 36, Math.PI + 0.4, rim[(r() * rim.length) | 0]);
    });
  }
  findBands(cv);
  return cv;
}

// ───────────────────────────── clouds ─────────────────────────────

function buildClouds(look: Look, world: number): HTMLCanvasElement[] {
  if (!look.clouds) return [];
  const r = rng(world * 617 + 1 + getSceneSeed() * 1013);
  const out: HTMLCanvasElement[] = [];
  for (let i = 0; i < look.clouds.n; i++) {
    const cv = document.createElement('canvas');
    cv.width = 520;
    cv.height = 220;
    const c = cv.getContext('2d')!;
    drawCloud(c, 260, 130, 90 + r() * 60, look.clouds.top, look.clouds.bottom, r);
    out.push(cv);
  }
  return out;
}

// ───────────────────────────── receding layers and the calm lane ─────────────────────────────

/**
 * How far each distant layer is pushed back into the air, per world: `far`, `hills` and `mid` are extra haze (a share of the world's own
 * haze colour laid over what is already painted, never over the sky), and `sat` is how much colour the far and hill layers lose.
 * Far layers losing contrast, saturation and sharpness while the middle ground stays clear is what lets the eye rest behind the hero.
 */
interface Recede { far: number; hills: number; mid: number; sat: number }
const RECEDE_DEFAULT: Recede = { far: 0.2, hills: 0.1, mid: 0.04, sat: 0.2 };
const RECEDE: Record<number, Partial<Recede>> = {
  1: { far: 0.22, hills: 0.12, mid: 0.05, sat: 0.22 },
  2: { far: 0.2, hills: 0.12, mid: 0.05, sat: 0.28 },
  3: { far: 0.12, hills: 0.08, mid: 0.02, sat: 0.18 },
  5: { far: 0.24, hills: 0.14, mid: 0.06, sat: 0.28 },
  7: { far: 0.2, hills: 0.12, mid: 0.05, sat: 0.3 },
};

/** take colour out of a baked layer (grey in 'saturation' mode, then the layer's own shape put back), at bake time only */
function desaturate(cv: HTMLCanvasElement, amount: number) {
  if (amount < 0.02) return;
  const c = cv.getContext('2d');
  if (!c) return;
  const w = cv.width;
  const h = cv.height;
  const [tmp, t] = getScratch(w, h);
  t.drawImage(cv, 0, 0);
  t.globalCompositeOperation = 'saturation';
  t.globalAlpha = Math.min(1, amount);
  t.fillStyle = '#808080';
  t.fillRect(0, 0, w, h);
  t.globalAlpha = 1;
  t.globalCompositeOperation = 'destination-in';
  t.drawImage(cv, 0, 0);
  t.globalCompositeOperation = 'source-over';
  c.save();
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.globalCompositeOperation = 'copy';
  c.drawImage(tmp, 0, 0, w, h, 0, 0, w, h);
  c.restore();
}

/** lay a haze veil over what a layer has painted, leaving its transparent parts (the sky showing through) alone: stronger toward the horizon */
function veilAtop(cv: HTMLCanvasElement, col: string, a: number) {
  if (a < 0.005) return;
  const c = cv.getContext('2d');
  if (!c) return;
  c.save();
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.globalCompositeOperation = 'source-atop';
  const g = c.createLinearGradient(0, 0, 0, cv.height);
  g.addColorStop(0, rgba(col, a * 0.55));
  g.addColorStop(1, rgba(col, a));
  c.fillStyle = g;
  c.fillRect(0, 0, cv.width, cv.height);
  c.restore();
}

function recede(cache: { far: HTMLCanvasElement; hills: HTMLCanvasElement; mid: HTMLCanvasElement }, look: Look, world: number) {
  const R = { ...RECEDE_DEFAULT, ...(RECEDE[world] ?? {}) };
  desaturate(cache.far, R.sat);
  veilAtop(cache.far, look.haze, R.far);
  desaturate(cache.hills, R.sat * 0.6);
  veilAtop(cache.hills, look.haze, R.hills);
  veilAtop(cache.mid, look.haze, R.mid);
}

/**
 * A very soft pool of calm behind the lane the hero plays in. Light worlds get a pale wash of their own haze (his brown fur sits dark
 * against it), dark worlds a deeper one (the glow and the detail fall back, he stays the brightest thing there). It is a smooth
 * oval fall-off, never an edge, and it follows him, so the busiest backdrop is always at its quietest right where he is.
 */
/**
 * Which way each world's pool leans, chosen from where the hero's fur (a mid-light brown, lightness about 55) sits against the world's
 * own backdrop: a bright world (sunny canopy, golden hour, mist, orchid dawn, amber ruins) gets a pale pool the fur reads dark against;
 * a dark or smouldering one (grotto, blackwater swamp, dusk karst, lava, storm keep) gets a deep smoky one he reads light against. The
 * swamp, the dusk and the lava have backdrops whose lightness is already close to his, so theirs are the strongest.
 */
const POOL: Record<number, { light: boolean; a: number }> = {
  1: { light: true, a: 0.34 },
  2: { light: true, a: 0.34 },
  3: { light: false, a: 0.3 },
  4: { light: true, a: 0.34 },
  5: { light: true, a: 0.3 },
  6: { light: false, a: 0.42 },
  7: { light: true, a: 0.36 },
  8: { light: false, a: 0.42 },
  9: { light: false, a: 0.44 },
  10: { light: false, a: 0.32 },
};
/** keyed weakly: every run rolls a fresh Look, and a strong Map here kept each old one (and its palette) alive for the whole session */
const poolCache = new WeakMap<Look, { col: string; a: number }>();
export function poolFor(look: Look, world: number): { col: string; a: number } {
  // (a stage in an hour of its own: the hour's, skyHours.ts)
  const hour = hourShown();
  if (hour) return hour.pool;
  const soft = softLight();
  if (soft) return soft;
  let p = poolCache.get(look);
  if (p) return p;
  const cfg = POOL[world] ?? POOL[1];
  p = cfg.light ? { col: mixToHex(look.haze, '#fff8ec', 0.55), a: cfg.a } : { col: mixToHex(look.hills[2], '#000000', 0.55), a: cfg.a };
  poolCache.set(look, p);
  return p;
}

/** the pool's soft fall-off, painted once per colour and opacity (a gradient built and filled for every frame was the dearest part of it) */
const poolSprites = new Map<string, HTMLCanvasElement>();
function poolSprite(col: string, a: number): HTMLCanvasElement {
  const key = col + '|' + a;
  let cv = poolSprites.get(key);
  if (cv) return cv;
  const N = 160;
  cv = document.createElement('canvas');
  cv.width = N;
  cv.height = N;
  const c = cv.getContext('2d')!;
  const g = c.createRadialGradient(N / 2, N / 2, 0, N / 2, N / 2, N / 2);
  g.addColorStop(0, rgba(col, a));
  g.addColorStop(0.5, rgba(col, a * 0.62));
  g.addColorStop(1, rgba(col, 0));
  c.fillStyle = g;
  c.fillRect(0, 0, N, N);
  poolSprites.set(key, cv);
  return cv;
}

/** a soft round puff of mist, painted once per colour: opaque in the middle, feathered to nothing at its rim */
const puffSprites = new Map<string, HTMLCanvasElement>();
export function mistPuff(col: string): HTMLCanvasElement {
  let cv = puffSprites.get(col);
  if (cv) return cv;
  const N = 128;
  cv = document.createElement('canvas');
  cv.width = N;
  cv.height = N;
  const c = cv.getContext('2d')!;
  const g = c.createRadialGradient(N / 2, N / 2, 0, N / 2, N / 2, N / 2);
  g.addColorStop(0, rgba(col, 1));
  g.addColorStop(0.35, rgba(col, 0.75));
  g.addColorStop(0.7, rgba(col, 0.25));
  g.addColorStop(1, rgba(col, 0));
  c.fillStyle = g;
  c.fillRect(0, 0, N, N);
  puffSprites.set(col, cv);
  return cv;
}

/** a world with mist in the air (World 4): wide soft banks drifting slowly across the lower half, behind the playfield */
function mistDrift(ctx: CanvasRenderingContext2D, look: Look, vw: number, vh: number, time: number) {
  if (look.weather !== 'mist') return;
  const pic = mistPuff(look.haze);
  ctx.save();
  // (a soft round puff: plain smoothing looks the same and skips the high-quality filter's pass over the whole bank: PF-1)
  ctx.imageSmoothingQuality = 'low';
  for (let i = 0; i < 5; i++) {
    const x = (((i * 0.3 + time * 0.01 * (1 + i * 0.2)) % 1.4) - 0.2) * vw;
    const rx = vw * 0.42;
    const ry = vh * 0.13;
    ctx.globalAlpha = 0.22;
    // (cut at the backdrop's stop row: under it the ground covers it, ENG-47DRAW)
    const y = vh * (0.55 + i * 0.07) - ry, rows = rowsToStop(y, ry * 2, pic.height);
    if (rows === pic.height) ctx.drawImage(pic, x - rx, y, rx * 2, ry * 2);
    else if (rows > 0) ctx.drawImage(pic, 0, 0, pic.width, rows, x - rx, y, rx * 2, (ry * 2 * rows) / pic.height);
  }
  ctx.restore();
}

/** no pool behind him while a piece brings the air and light he stands out in (StagePiece.ownAir): high up before 8-1's bright sky it was a dark smudge that went along with him (ENG-W5T, 12-25). Set each frame */
let poolOff = false;
export function setHeroPoolOff(off: boolean): void { poolOff = off; }
/** `kept`: stamped at the screen's own pixels (softStamp.ts), on a level with a light row */
function lanePool(ctx: CanvasRenderingContext2D, look: Look, world: number, vw: number, vh: number, kept = false) {
  const hs = heroScreen();
  if (!hs || poolOff) return;
  const { col, a } = poolFor(look, world);
  const rx = Math.min(vw * 0.42, 360);
  const ry = Math.min(vh * 0.36, 190);
  // (one soft gradient: plain smoothing looks the same and skips the high-quality filter's pass: PF-1)
  const q = ctx.imageSmoothingQuality;
  ctx.imageSmoothingQuality = 'low';
  const pic = poolSprite(col, a), y = hs.y - 36 - ry, rows = rowsToStop(y, ry * 2, pic.height);
  if (kept) stampSoft(ctx, 'pool', `${col}|${a}`, pic, hs.x - rx, y, rx * 2, ry * 2, (ry * 2 * rows) / pic.height);
  else if (rows > 0) drawOpen(ctx, pic, pic.width, rows, hs.x - rx, y, rx * 2, (ry * 2 * rows) / pic.height);
  ctx.imageSmoothingQuality = q;
}

function ensure(world: number): LayerSet {
  // (World 5's layers are baked in the stage's light, so a change of light is a fresh set)
  const key = `${world}:${getSceneSeed()}${world === 5 ? `:${w5MoodNow()}` : ''}:${bakeScale}`;
  const hit = sets.get(key);
  if (hit) {
    // keep recently used sets at the end so the oldest is the one to evict
    sets.delete(key);
    sets.set(key, hit);
    return hit;
  }
  // gameplay keeps one full-resolution set; low-resolution vistas keep a handful
  const sameKind = [...sets.entries()].filter(([k]) => k.endsWith(`:${bakeScale}`));
  const limit = bakeScale >= 1 ? 1 : bakeScale > 0.45 ? 2 : 6;
  while (sameKind.length >= limit) {
    const [old] = sameKind.shift()!;
    sets.delete(old);
  }
  // the painted plants and flowers stand in the scenery too: start loading them now (a bake that finds them not ready keeps the vector foliage)
  warmFloraArt();
  const look = lookFor(world);
  // a world painted as strips needs nothing baked but the foreground frame
  const painted = paintedFor(world, true);
  if (painted) {
    const set: LayerSet = {
      world, seed: getSceneSeed(), far: painted.far, hills: null, mid: painted.mid, near: painted.near, sky: painted.sky,
      front: buildFront(look, world, false), clouds: [], hazed: true, painted: true, at: painted.at,
    };
    sets.set(key, set);
    return set;
  }
  if (hasPainted(world)) {
    const set: LayerSet = {
      world, seed: getSceneSeed(), far: waitingSky(look, world), hills: null, mid: clearStrip(), near: null,
      front: buildFront(look, world, false), clouds: [], hazed: true, painted: true, waiting: true,
    };
    sets.set(key, set);
    return set;
  }
  const cache: LayerSet = {
    world,
    seed: getSceneSeed(),
    far: buildFar(look, world),
    hills: buildHills(look, world),
    mid: buildMid(look, world),
    near: buildNear(look, world),
    front: buildFront(look, world),
    clouds: buildClouds(look, world),
    hazed: false,
  };
  // the far layers are pushed back into the air (less contrast, less colour) so the middle ground, and the hero in it, stay the clearest
  recede(cache as { far: HTMLCanvasElement; hills: HTMLCanvasElement; mid: HTMLCanvasElement }, look, world);
  // Gameplay paints a haze veil over each of the three distant layers, every frame: three more full-screen blends on a phone. A veil laid
  // over a layer and then over what is behind it is the same picture as the veil baked into that layer ("over" is associative), so it is
  // baked once here. Menu vistas (small bake scale) keep drawing theirs live, because they skip the veils on purpose.
  if (bakeScale >= 1) {
    bakeHaze(cache.far as HTMLCanvasElement, look.haze, HAZE_FAR);
    bakeHaze(cache.hills as HTMLCanvasElement, look.haze, HAZE_HILLS);
    bakeHaze(cache.mid as HTMLCanvasElement, look.haze, HAZE_MID);
    cache.hazed = true;
  }
  sets.set(key, cache);
  return cache;
}

export function disposeScenery() {
  sets.clear();
}

// ───────────────────────────── compositing ─────────────────────────────

interface TileOpt {
  layer: LayerName;
  rig: Rig;
  time: number;
  /** sway the foliage (off in menus and on slow screens) */
  sway: boolean;
}

/** device pixels per scene unit, from the transform the caller set (the engine scales by dpr × zoom; a story canvas by its own) */
export function devScale(ctx: CanvasRenderingContext2D): number {
  const t = typeof ctx.getTransform === 'function' ? ctx.getTransform() : null;
  const k = t ? Math.hypot(t.a, t.b) : 1;
  return k > 0 && Number.isFinite(k) ? k : 1;
}
/** `v` (scene units) moved onto the nearest whole device pixel: flooring to whole units left the far layer still for two frames, then
 * jumping two device pixels, while the ground moved every frame, so the layers shuddered against each other (polish report AN-4) */
export const snapDev = (v: number, k: number): number => Math.round(v * k) / k;

/**
 * The bands of rows a baked layer actually paints, found once per layer (PF-1). The front frame is clear but for its leaf clumps along
 * the bottom (and the hanging leaves at the top over a drawn backdrop), yet drawing the whole clear tile over the screen cost a phone as
 * much as an opaque one: drawn as just its bands, the picture is the same and the clear rows cost nothing. Found when the layer is baked
 * (buildFront), so drawTile only looks them up.
 */
const bandsOf = new WeakMap<HTMLCanvasElement, Array<[number, number]>>();
function findBands(cv: HTMLCanvasElement): void {
  const w = cv.width;
  const h = cv.height;
  let bands: Array<[number, number]> = [[0, h]];
  try {
    const d = cv.getContext('2d')!.getImageData(0, 0, w, h).data;
    const runs: Array<[number, number]> = [];
    for (let y = 0; y < h; y++) {
      let any = false;
      for (let i = y * w * 4 + 3, e = i + w * 4; i < e; i += 4) {
        if (d[i]) {
          any = true;
          break;
        }
      }
      if (!any) continue;
      // (a few clear rows of margin either side, so the smoothing at a band's edge reads the same clear pixels it always did)
      const r0 = Math.max(0, y - 4);
      const last = runs[runs.length - 1];
      if (last && r0 <= last[1] + 16) last[1] = Math.min(h, y + 5);
      else runs.push([r0, Math.min(h, y + 5)]);
    }
    if (runs.length <= 3) bands = runs;
  } catch {
    /* unreadable: draw it whole */
  }
  bandsOf.set(cv, bands);
}

/**
 * a banded layer (the front frame) fitted to its drawn size in device pixels, just its bands (drawTile). Kept in pieces at most
 * BAND_PIECE_W wide, with only the painted rows packed one under another: fitted whole it was one canvas up to 5868 x 1761 at 2x (PERF-B
 * 2026-10-30), over the 4096 px a phone's graphics chip is sure to take in one texture (PERFORMANCE-RULES §2.7), and mostly clear.
 * Each piece is painted exactly as the whole canvas was (the same draws, shifted), then its painted rows are copied out 1:1.
 */
const BAND_PIECE_W = 2048;
interface BandFit {
  key: string;
  /** the pieces, left to right: each `w` wide, starting `x` device px into the repeat */
  pieces: Array<{ cv: HTMLCanvasElement; x: number; w: number }>;
  /** the painted rows: device rows a..b of the fitted layer, kept at row `at` of each piece */
  rows: Array<{ a: number; b: number; at: number }>;
}
const bandFits = new WeakMap<HTMLCanvasElement, BandFit[]>();
function fittedBands(src: HTMLCanvasElement, bands: Array<[number, number]>, pitch: number, dh: number, k: number): BandFit {
  const bw = Math.ceil(pitch * k) + 1;
  const d = dh * k;
  const key = `${bw}|${d.toFixed(3)}`;
  const list = bandFits.get(src) ?? [];
  const hit = list.find((f) => f.key === key);
  // (a fit the phone took back is made again)
  if (hit && !hit.pieces.some((p) => canvasLost(p.cv, 'front frame fit'))) return hit;
  if (hit) list.splice(list.indexOf(hit), 1);
  const lh = src.height;
  const fullH = Math.ceil(d);
  // the painted rows, touching ones joined (a row two bands share is copied once, as the whole canvas held it once)
  const spans = bands
    .map(([r0, r1]): [number, number] => [Math.floor((d * r0) / lh), Math.min(fullH, Math.ceil((d * r1) / lh))])
    .sort((p, q) => p[0] - q[0]);
  const rows: BandFit['rows'] = [];
  for (const [a, b] of spans) {
    const last = rows[rows.length - 1];
    if (last && a <= last.b) last.b = Math.max(last.b, b);
    else rows.push({ a, b, at: 0 });
  }
  let packed = 0;
  for (const r of rows) {
    r.at = packed;
    packed += r.b - r.a;
  }
  const pieces: BandFit['pieces'] = [];
  const tmp = document.createElement('canvas');
  for (let x = 0; x < bw; x += BAND_PIECE_W) {
    const w = Math.min(BAND_PIECE_W, bw - x);
    tmp.width = w;
    tmp.height = fullH;
    const t = tmp.getContext('2d')!;
    t.imageSmoothingEnabled = true;
    t.imageSmoothingQuality = 'high';
    for (const [r0, r1] of bands) t.drawImage(src, 0, r0, src.width, r1 - r0, -x, (d * r0) / lh, bw, (d * (r1 - r0)) / lh);
    const cv = document.createElement('canvas');
    cv.width = w;
    cv.height = Math.max(1, packed);
    const c = cv.getContext('2d')!;
    for (const r of rows) c.drawImage(tmp, 0, r.a, w, r.b - r.a, 0, r.at, w, r.b - r.a);
    pieces.push({ cv, x, w });
  }
  tmp.width = tmp.height = 0;
  const f: BandFit = { key, pieces, rows };
  if (list.length >= 2) for (const p of list.shift()!.pieces) p.cv.width = 0;
  list.push(f);
  bandFits.set(src, list);
  return f;
}

function drawTile(ctx: CanvasRenderingContext2D, cv: Layer, par: number, camX: number, vw: number, vh: number, s: number, yOff = 0, alpha = 1, o?: TileOpt) {
  const pitch = tileW(cv) * s;
  const k = devScale(ctx);
  const lv = o ? o.rig.layers[o.layer] : null;
  const shift = lv ? lv.shift * pitch : 0;
  let x0 = -((camX * par + shift) % pitch);
  if (x0 > 0) x0 -= pitch;
  const prev = ctx.globalAlpha;
  ctx.globalAlpha = alpha;
  const shiftY = yOff + (lv ? lv.dy * s : 0);
  // a layer that has slid up or down with the camera would leave its bare edge showing (a band of the layer behind, or of sky), so it is
  // stretched by the distance it slid and pinned to the side it slid toward: it always covers the whole view, and has nothing to show at the edge
  const dh = H * s + 2 * Math.abs(shiftY);
  const y0 = shiftY > 0 ? 0 : 2 * shiftY;
  const amp = o && o.sway && !pskip('sway') ? swayAmount(o.rig, o.layer) * s : 0;
  if (amp > 0 && o) {
    // wind: draw the tile in horizontal rows, each slid a little, more toward the loose tips than the roots
    const N = 16;
    const gust = gustAt(o.rig, o.time) * amp;
    const sp = o.rig.wind.spd;
    const rowH = layerH(cv) / N;
    const dH = dh / N;
    for (let x = x0 - pitch; x < vw; x += pitch) {
      if (x + pitch < -amp - 4) continue;
      const px = snapDev(x, k);
      const pw = snapDev(x + pitch, k) - px + 1 / k;
      const flip = !!(lv && lv.flip);
      if (flip) {
        ctx.save();
        ctx.translate(px + pw, 0);
        ctx.scale(-1, 1);
      }
      for (let i = 0; i < N; i++) {
        const w = swayWeight(o.layer, (i + 0.5) / N);
        if (w <= 0.001) continue;
        const dx = Math.sin(o.time * sp + i * 0.42 + (camX * par) * 0.0016 + o.rig.wind.phase) * gust * w;
        const sy = Math.floor(i * rowH);
        const sh = Math.min(layerH(cv) - sy, Math.floor((i + 1) * rowH) - sy + 1);
        ctx.drawImage(cv, 0, sy, layerWpx(cv), sh, flip ? -dx : px + dx, y0 + i * dH, pw, dH + 1);
      }
      if (flip) ctx.restore();
    }
  } else {
    // a layer that is mostly clear (the front frame) is drawn as just the rows it paints
    const bands = cv instanceof HTMLCanvasElement && !(lv && lv.flip) ? bandsOf.get(cv) : undefined;
    const lh = layerH(cv);
    // (in gameplay the banded frame is stamped from a copy fitted to its drawn size: upright it was enlarged 2x with the 'high' filter
    // every frame, about a screen of it)
    const fb = bands && !lv && bakeScale >= 1 && cv instanceof HTMLCanvasElement ? fittedBands(cv, bands, pitch, dh, k) : null;
    if (fb) {
      const y0d = Math.round(y0 * k);
      const q = ctx.imageSmoothingQuality;
      ctx.imageSmoothingQuality = 'low';
      for (let x = x0; x < vw; x += pitch) {
        const dx = Math.round(snapDev(x, k) * k);
        for (const pc of fb.pieces) {
          // (a piece wholly off the view's sides: nothing of it shows)
          if ((dx + pc.x + pc.w) / k < 0 || (dx + pc.x) / k > vw) continue;
          for (const r of fb.rows) ctx.drawImage(pc.cv, 0, r.at, pc.w, r.b - r.a, (dx + pc.x) / k, (y0d + r.a) / k, pc.w / k, (r.b - r.a) / k);
        }
      }
      ctx.imageSmoothingQuality = q;
      ctx.globalAlpha = prev;
      return;
    }
    for (let x = x0; x < vw; x += pitch) {
      const px = snapDev(x, k);
      const pw = snapDev(x + pitch, k) - px + 1 / k;
      if (bands) {
        for (const [r0, r1] of bands) ctx.drawImage(cv, 0, r0, layerWpx(cv), r1 - r0, px, y0 + (dh * r0) / lh, pw, (dh * (r1 - r0)) / lh);
      } else if (lv && lv.flip) {
        ctx.save();
        ctx.translate(px + pw, 0);
        ctx.scale(-1, 1);
        ctx.drawImage(cv, 0, y0, pw, dh);
        ctx.restore();
      } else ctx.drawImage(cv, px, y0, pw, dh);
    }
  }
  ctx.globalAlpha = prev;
}

/**
 * Where a painted strip sits on screen: it is drawn `k` times the design height, with the row `a` of the picture (0 top, 1 bottom: the
 * line where its land meets its floor) placed at `at` of the view height, just above the ground Pokey runs on. Without this the
 * strips' land would sit behind the ground blocks and only their sky would show.
 */
export const STRIP_FIT: Record<'far' | 'mid' | 'near', { k: number; a: number; at: number }> = {
  far: { k: 1.2, a: 0.72, at: 0.6 },
  mid: { k: 1.0, a: 0.69, at: 0.58 },
  near: { k: 1.05, a: 0.72, at: 0.63 },
};

/**
 * The scale the painted strips are drawn at: `stripVh` / H. Sideways that is the view's own height; upright the engine passes the
 * height sideways would show for the same width of world (Matt, 2026-10-29: fitted to the tall upright view the strips were drawn 2.2x
 * closer than sideways, a soft crop of their misty middle, and the screen read faded). The strips keep their ground line (STRIP_FIT
 * `at`, a share of the real view height), and the room upright leaves above the far strip is its painted sky.
 */
export function stripTop(part: keyof typeof STRIP_FIT, vh: number, s: number, yOff = 0): { top: number; dh: number } {
  const f = STRIP_FIT[part];
  const dh = H * s * f.k;
  return { top: vh * f.at - f.a * dh + yOff + (part === 'far' ? letFar : letDown), dh };
}

/** where the painted backdrop's nearest strip ends in the view (its ground would be under it), as renderScenery lays it for this camera: what
 *  stands with no ground over that line covers it (the turning spire: spire/spireFoot.ts drawFarCloud) */
export function stripsFoot(world: number, camY: number, vh: number, stripVh = vh): number {
  const ps = Math.min(vh, stripVh) / H, { top, dh } = stripTop('near', vh, grown(world, 'near', ps), stripSlide(camY) * ps);
  return top + dh;
}
/** (ENG-W6LEAF) where the nearest strip's paint ends in the view, as it lies by itself: under it its last rows are only drawn on down */
export function stripsInkFoot(world: number, camY: number, vh: number, stripVh = vh): number {
  const ps = Math.min(vh, stripVh) / H, was = letDown; letDown = 0; const { top, dh } = stripTop('near', vh, grown(world, 'near', ps), stripSlide(camY) * ps); letDown = was;
  return top + dh * inkFoot(ensure(world).near);
}
/** (ENG-W6LEAF) the painted strips let down (px of the view): in a flight over open air no ground covers the band under them. The far one no further than its sky has paint over the view */
let letDown = 0, letFar = 0;
/** let the backdrop down `k` (0 as ever .. 1) of the way to where the near strip's paint is whole to the bottom of the view: said for one drawing of it, and taken back (0) */
export function letBackdropDown(k: number, world = 0, camY = 0, vh = 0, stripVh = vh): number {
  letDown = letFar = 0;
  if (!(k > 0)) return 0;
  const set = ensure(world), ps = Math.min(vh, stripVh) / H, yo = stripSlide(camY) * ps, { top, dh } = stripTop('near', vh, grown(world, 'near', ps), yo);
  const low = k * Math.max(0, vh - top - dh * inkFoot(set.near));
  const room = !set.painted ? 0 : set.sky ? Math.max(0, -farCoverTop(set.far, set.sky, vh, ps, yo * 0.3)) : Infinity;
  letFar = Math.min(low, room);
  return (letDown = low);
}
/** how far the strips slide with the climb (design px): gentle, so the stretch that keeps their edges covered stays unnoticeable */
const stripSlide = (camY: number): number => -Math.min(30, Math.max(-30, camY * 0.03));

/** how much of its far strip a sky overlaps at the bottom, fading into it (tools/art/hfbatch/skycut.py makes them so). The middle strips
 * whose top is solid paint fade out over their top 7% in the file instead (tools/art/edges/defringe.py --topfade): sideways those rows
 * are always off screen, upright the trees dissolve into the far strip's sky */
export const SKY_OVERLAP = 0.05;

/** how tall a strip's painted sky is drawn: its rows at the strip's own scale */
const skyRows = (sky: Layer, strip: Layer, dh: number): number => (dh * layerH(sky)) / layerH(strip);

/**
 * Where the painted far layer (the far strip, and its sky above when it has one) starts covering the view: everything below this is
 * opaque paint, so the drawn sky (renderSky) is needed only above it (none when it is <= 0). The one place this is worked out, so
 * anything that skips work under the far strip follows the upright fit (`s` is the strips' scale, renderScenery's ps).
 */
export function farCoverTop(far: Layer, sky: Layer | null | undefined, vh: number, s: number, yOff: number): number {
  s = farScale(sky, vh, s, yOff);
  const pl = stripTop('far', vh, s, yOff);
  return sky && pl.top > 0 ? pl.top + pl.dh * SKY_OVERLAP - skyRows(sky, far, pl.dh) : pl.top;
}

/**
 * The far strip's scale: the strips' own (`s`) when it has a painted sky to fill the room above it; without one (a set whose sky did not
 * pass review), just large enough that its top reaches the top of the view (upright only: sideways it always does), so the view is
 * never the drawn gradient over a painted scene. About 1.2x the sideways size on a phone, against 1.76x when everything was fitted to
 * the tall view.
 */
export function farScale(sky: Layer | null | undefined, vh: number, s: number, yOff: number): number {
  if (sky) return s;
  const f = STRIP_FIT.far;
  // top = vh * at - a * H * s * k + yOff <= 0
  return Math.max(s, (vh * f.at + yOff + letFar) / (f.a * H * f.k));
}

/**
 * A world whose strip carries one big landmark (World 7's near strip: the sleeping stone head) draws it larger, so one repeat is wider
 * than a sideways phone screen and the landmark never shows twice in one view (STAGE-RULES §5b item 2, QA 2026-10-29)
 */
const STRIP_GROW: Partial<Record<number, Partial<Record<keyof typeof STRIP_FIT, number>>>> = { 7: { near: 1.75 } };
const grown = (world: number, part: keyof typeof STRIP_FIT, s: number) => s * (STRIP_GROW[world]?.[part] ?? 1);

/**
 * (ENG-W5T) HOW FAR THE COUNTRY TRAVELS: the share of his way each strip goes, for a level that is a journey (GeneratedStage.travel): the far painting's 0.05 leaves one rock behind him from end to end. Set each
 * frame by the engine before the scenery and taken back after it, as the backdrop's stop row is; a menu never sets it.
 */
export interface Travel { far: number; mid: number; near: number; }
export const TRAVEL: Travel = { far: 0.05, mid: 0.2, near: 0.42 };
let travel: Travel = TRAVEL;
export function setBackdropTravel(t: Travel | null | undefined): void { travel = t ?? TRAVEL; }
/** where the far strip was last drawn (view px): what a piece lays over it stands on its horizon (swoopSky.ts) */
export const farAt = { top: 0, dh: 0, /** its first copy's left edge, and how wide one is (bentTreePiece.ts: the far mountain smokes) */ x: 0, pitch: 0 };

/** a painted strip, repeated across the view at its own parallax and placed by STRIP_FIT. The strip files are made seamless
 * (scripts/strip-seamless.py: the right edge crossfaded into the left), so every copy is drawn the same way round: no mirrored
 * twins (polish report VI-4). A far strip with its painted sky `above` has it drawn above when there is room (upright), as wide as
 * the strip and at the same scale: its bottom SKY_OVERLAP of the strip's height lies over the strip's top and fades into it. */
function drawStrip(ctx: CanvasRenderingContext2D, img: Layer, part: keyof typeof STRIP_FIT, par: number, camX: number, vw: number, vh: number, s: number, yOff = 0, above: Layer | null = null, fitS = s) {
  par = travel[part];
  const pl = stripTop(part, vh, s, yOff);
  if (part === 'far') Object.assign(farAt, pl);
  const dh = pl.dh;
  const iw = layerWpx(img);
  const ih = layerH(img);
  const pitch = tileW(img) * s * STRIP_FIT[part].k;
  const up = part === 'far' && vh > vw ? uprightFar() : null; if (up) { camX = camX * up.far + up.from * pitch; par = 1; }
  if (part === 'far') { farAt.pitch = pitch; farAt.x = -((camX * par) % pitch); if (farAt.x > 0) farAt.x -= pitch; }
  const k = devScale(ctx);
  const top = snapDev(pl.top, k);
  if (stripMode === 'plan' && !(img instanceof HTMLImageElement)) return;
  if (stripMode !== 'raw' && img instanceof HTMLImageElement) {
    drawFitted(ctx, img, part, par, camX, vw, vh, s, Math.max(s, fitS), top, dh, pitch, k, above && (top > 0 || climb || (part === 'far' && skyHour()?.sinks)) ? above : null); // (up a climb its sky comes into view sideways too: one fit for all of it)
    return;
  }
  if (unseen && img instanceof HTMLImageElement) return;
  // the sky, when the strip leaves room above it (upright): its rows at the strip's own scale
  const sh = above && top > 0 ? skyRows(above, img, dh) : 0;
  const skyTop = top + dh * SKY_OVERLAP - sh;
  let x0 = -((camX * par) % pitch);
  if (x0 > 0) x0 -= pitch;
  for (let x = x0; x < vw; x += pitch) {
    // (each copy starts on a whole device pixel and overlaps the next by one: AN-4)
    const px = snapDev(x, k);
    const pw = snapDev(x + pitch, k) - px + 1 / k;
    // (drawn so for a moment, before its fit is made: its trunks go on up all the same)
    const cut = stripUp?.rise && top > 0 ? snapDev(top + stripUp.rise.row * dh, k) : 0;
    if (cut) {
      const row = ((cut - top) / dh) * ih;
      ctx.drawImage(img, 0, row, iw, ih - row, px, cut, pw, top + dh - cut);
      layRise(ctx, img, stripUp!.rise!.img, px, cut, pw, dh);
    } else ctx.drawImage(img, 0, 0, iw, ih, px, top, pw, dh);
    if (sh > 0 && above) {
      const sw = layerWpx(above), skh = layerH(above);
      ctx.drawImage(above, 0, 0, sw, skh, px, skyTop, pw, sh);
      // (a screen taller than any phone: the sky's top row carries on up to the edge)
      if (skyTop > 0) ctx.drawImage(above, 0, 0, sw, 1, px, 0, pw, skyTop + 1 / k);
    }
    // the strip is fitted to end a little above the bottom of the view, where the ground usually covers it; up a climb (1-4, the
    // ascents) the camera is in the air and that band showed the bare sky, so the strip's last rows carry on down to the edge
    const gap = vh - (top + dh);
    if (gap > 0) {
      let foot = rawFeet.get(img);
      if (foot === undefined || canvasLost(foot, 'backdrop foot')) {
        const rows = Math.max(1, Math.round(ih * 0.03));
        foot = stripFoot(img, 0, ih - rows, iw, rows);
        rawFeet.set(img, foot);
      }
      if (foot) ctx.drawImage(foot, 0, 0, FOOT_W, FOOT_H, px, top + dh - 1 / k, pw, gap + 2);
    }
  }
}

/**
 * A painted strip resampled ONCE to the size it is drawn at, in device pixels, with its painted sky above it when it has one
 * (PERFORMANCE-RULES §2.1, §2.6, §2.8). The engine draws with imageSmoothingQuality 'high', and the full-size strips were resampled with
 * that filter every frame: the far strip enlarged 1.15x upright, the near one shrunk to 0.6x, the bottom bands stretched up to 12x,
 * about ten screens of filtered pixels a frame. Resampled here once with the same filter, each copy is stamped pixel for pixel. Kept per
 * picture, two sizes each (upright and sideways; the quality governor stepping down makes a new one), and only in gameplay: menus and
 * story scenes, baked small, draw the strips as before.
 */
/** the foot's size: the strip's bottom edge averaged into FOOT_W columns, fading down FOOT_H rows */
export const FOOT_W = 48;
export const FOOT_H = 48;
/** how dark the foot is by the bottom of the view (the soil's DEPTH_DARK) */
export const FOOT_DARK = 0.45;
/**
 * What carries a strip on down below its painted bottom to the bottom of the view (over a chasm, or up a climb where no ground covers
 * it): its last rows averaged into a few soft columns, darker with depth. Stretched as they were, those rows (World 1's near strip ends in
 * a log bed's dark jagged marks) stood as a band of hard vertical streaks across the bottom quarter of an upright screen under 1-1's low
 * log (P11's stills, R-165.129). Baked once, as small as this, and stamped as the rows were: one draw a copy, as before.
 */
export function stripFoot(src: CanvasImageSource, sx: number, sy: number, sw: number, sh: number): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  const cv = document.createElement('canvas');
  cv.width = FOOT_W;
  cv.height = FOOT_H;
  const c = cv.getContext('2d');
  if (!c) return null;
  c.imageSmoothingEnabled = true;
  c.imageSmoothingQuality = 'high';
  // (the bottom edge, averaged across: a column of the foot is the edge's colour there, with no line in it to stretch into a streak)
  c.drawImage(src, sx, sy, sw, sh, 0, 0, FOOT_W, 1);
  c.drawImage(cv, 0, 0, FOOT_W, 1, 0, 1, FOOT_W, FOOT_H - 1);
  // (darker with depth, to FOOT_DARK by the bottom: it reads as the drop going on down, not as more of the forest floor)
  c.globalCompositeOperation = 'source-atop';
  const g = c.createLinearGradient(0, 0, 0, FOOT_H);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(1, `rgba(0,0,0,${FOOT_DARK})`);
  c.fillStyle = g;
  c.fillRect(0, 0, FOOT_W, FOOT_H);
  return cv;
}
/** the raw strips' feet (the fitted ones keep theirs with the fit) */
const rawFeet = new WeakMap<Layer, HTMLCanvasElement | null>();

interface Fitted {
  key: string;
  cv: HTMLCanvasElement;
  /** the strip's foot (stripFoot), from the fitted pixels, its grade in it */
  foot: HTMLCanvasElement | null;
  /** the colour grade painted into it (renderScenery's full-screen grade, baked: it is not drawn over the fitted strips again) */
  grade: string;
  /** whether its painted sky is part of it */
  sky: boolean;
  /** the device row of the canvas where the strip's own top sits (its sky, if any, is above it) */
  oy: number;
  /** the strip's height in device pixels (fractional, as it was drawn) */
  d: number;
  /** (ENG-LIGHT) its soft first columns where it begins inside the view (softEdge) */
  edge?: { x: number; cv: HTMLCanvasElement };
  footEdge?: { x: number; cv: HTMLCanvasElement };
  /** the first whole row of the sky, carried on up to the top of the view on a screen taller than it */
  sky0: number;
  /** the light's frame it was last stamped on (setLightBackdrop's `n`) */
  used?: number;
}
const fits = new WeakMap<Layer, Fitted[]>();
/** a fit's pictures (itself, its foot, its soft edge) let go now, not whenever the collector gets to them */
function freeFit(f: Fitted): void {
  for (const cv of [f.cv, f.foot, f.edge?.cv, f.footEdge?.cv]) if (cv) cv.width = cv.height = 0;
}
/** the fits made while warming, for stampSceneryFits */
const warmMade: HTMLCanvasElement[] = [];
/**
 * Each fit made while warming stamped once, a pixel, into a corner of `ctx` (the game's canvas, under the title card) and the corner
 * cleared: its upload to the GPU happens now, not on its first frame of play (PERFORMANCE-RULES §2.12). How many bytes they hold.
 */
export function stampSceneryFits(ctx: CanvasRenderingContext2D): number {
  let bytes = 0;
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  for (const cv of warmMade) {
    if (!cv.width) continue;
    bytes += cv.width * cv.height * 4;
    ctx.drawImage(cv, 0, 0, 1, 1, 0, 0, 1, 1);
  }
  ctx.clearRect(0, 0, 2, 2);
  ctx.restore();
  warmMade.length = 0;
  return bytes;
}

/**
 * How a frame draws its painted strips (renderScenery): 'plan' only checks that every strip has its fit, making at most one new fit a
 * frame (a fit is a full-size resample: four at once on the frame the phone turns, or the frame the quality governor steps down because
 * the phone is already slow, was a stall); 'fit' stamps the fits, their grade baked in; 'old' stamps fits of another size (the phone
 * just turned, the governor just stepped), scaled, until the new ones are made; 'raw' draws the full-size strips as before and the grade
 * live (a stage's first frames before its fits are made, the 280 ms fade-in, the 6-8 reveal whose grade fades).
 */
type StripMode = 'plan' | 'fit' | 'old' | 'raw';
let stripMode: StripMode = 'raw';
/**
 * A frame nobody sees (under the title card, to find out what the stage draws: stageReady.ts), before its strips are cut to size: the full-size strips
 * are left out of it. Each was unpacked by that one draw on the main thread, 24 MB apiece, 0.7 to 1.3 s of a start on a phone four times slower than
 * this machine, though it lay unpacked aside already (stripAside.ts) and is cut from there a moment later (ENG-W6A, 12-31)
 */
let unseen = false;
export function unseenFrame(draw: () => void): void {
  unseen = true;
  try { draw(); } finally { unseen = false; }
}
/** (ENG-LIGHT) a strip laid from its own first copy (`origin`), only over the view's columns from..to; where it begins its edge is soft
 *  (SPAN_SOFT px), for the low moss, its trees standing clear of it. Null: the strip as ever, from the world's own origin, the whole view */
interface StripSpan { origin: number; from: number; to: number; /** where in the strip `from` is (a share of its width) */ at?: number }
let stripSpan: StripSpan | null = null;
const SPAN_SOFT = 28;
/** the grade the fits are made with (rgba), for this frame */
let fitGrade = '';
/** fits this frame may still make; plan's findings */
let fitBudget = 0;
let planMissing = false;
let planNoOld = false;

/** (ENG-LIGHT) the first columns of a strip that begins inside the view, fading in: cut once from its fit and kept with it */
function softEdge(f: Fitted, x: number, w: number): HTMLCanvasElement | null {
  if (f.edge && f.edge.x === x && f.edge.cv.width === w && !canvasLost(f.edge.cv, 'backdrop edge')) return f.edge.cv;
  const cv = f.edge?.cv ?? document.createElement('canvas');
  cv.width = w;
  cv.height = f.cv.height;
  const c = cv.getContext('2d');
  if (!c) return null;
  c.drawImage(f.cv, -x, 0);
  if (x + w > f.cv.width) c.drawImage(f.cv, f.cv.width - 1 - x, 0);
  c.globalCompositeOperation = 'destination-in';
  const g = c.createLinearGradient(0, 0, w, 0);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(1, 'rgba(0,0,0,1)');
  c.fillStyle = g;
  c.fillRect(0, 0, w, cv.height);
  f.edge = { x, cv };
  return cv;
}

/** the same columns of its foot */
function softFoot(f: Fitted, x: number, w: number): HTMLCanvasElement | null {
  if (!f.foot) return null;
  const was = f.footEdge;
  if (was && was.x === x && was.cv.width === w && !canvasLost(was.cv, 'backdrop foot edge')) return was.cv;
  const cv = was?.cv ?? document.createElement('canvas');
  cv.width = w;
  cv.height = FOOT_H;
  const c = cv.getContext('2d');
  if (!c) return null;
  const k = f.cv.width / FOOT_W;
  for (const at of [-x, f.cv.width - 1 - x]) if (at < w && at + f.cv.width > 0) c.drawImage(f.foot, 0, 0, FOOT_W, FOOT_H, at, 0, k * FOOT_W, FOOT_H);
  c.globalCompositeOperation = 'destination-in';
  const g = c.createLinearGradient(0, 0, w, 0);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(1, 'rgba(0,0,0,1)');
  c.fillStyle = g;
  c.fillRect(0, 0, w, FOOT_H);
  f.footEdge = { x, cv };
  return cv;
}

/** (ENG-LIGHT) UPRIGHT a middle strip ends below the top of the view, its trunks painted fading out in mid-air: they are carried on up by
 *  their own bark, folded to and fro between the two rows `at` (shares of its height, w5SeamData.ts `up`), `room` view px over the strip's
 *  top. Baked into its fit. Null: the strip as painted */
interface StripUp { at: readonly [number, number]; room: number; rise: { img: Layer; row: number } | null }
let stripUp: StripUp | null = null;
/** the painted trunks over a strip (paintedBackdrops.ts `midup`): their foot on the strip's row `row`, up to the top of the view; on a view taller
 *  than any phone, turned over at their top. `y` is that row, `x`, `w` a copy's columns, `d` the strip's height, in the canvas's units */
export function layRise(c: CanvasRenderingContext2D, img: Layer, rise: Layer, x: number, y: number, w: number, d: number): void {
  const h = (d * layerH(rise) * layerWpx(img)) / (layerWpx(rise) * layerH(img));
  for (let flip = false; y > 0 && h > 1; flip = !flip, y -= h) {
    c.save();
    c.translate(x, flip ? y - h : y);
    if (flip) c.scale(1, -1);
    drawAside(c, rise, layerWpx(rise), layerH(rise), 0, -h, w, h);
    c.restore();
  }
}
function carryUp(c: CanvasRenderingContext2D, img: HTMLImageElement, up: StripUp, oy: number, bw: number, d: number): void {
  if (up.rise) {
    const y = Math.round(oy + up.rise.row * d);
    c.clearRect(0, 0, bw, y);
    layRise(c, img, up.rise.img, 0, y, bw, d);
    return;
  }
  const at = up.at;
  const iw = layerWpx(img), ih = layerH(img), f = Math.round(at[0] * ih), g = Math.round(at[1] * ih), px = d / ih;
  // (the first fold is on a whole device row, so no hairline shows there)
  let y = Math.round(oy + f * px);
  c.clearRect(0, 0, bw, y);
  for (let flip = true; y > 0; flip = !flip) {
    const h = Math.round((g - f) * px);
    c.save();
    c.translate(0, y);
    if (flip) c.scale(1, -1);
    c.drawImage(img, 0, f, iw, g - f, 0, flip ? 0 : -h, bw, h);
    c.restore();
    y -= h;
  }
}

/** (ENG-LIGHT) and in an hour's dark water under it lie a few long lights, on toward him (farWater.ts) */
function layFarLights(ctx: CanvasRenderingContext2D, near: Layer, camX: number, vw: number, vh: number, s: number, yOff: number): void {
  const hour = skyHour(), { top, dh } = stripTop('near', vh, s, yOff), y = top + dh * (1 - FAR_WATER.over);
  if (!hour || hour.deep || y >= Math.min(vh, backdropStop)) return;
  const pitch = tileW(near) * s * STRIP_FIT.near.k;
  drawFarLights(ctx, hour.pool.col, -((camX * travel.near) % pitch), y, vw, Math.min(vh, backdropStop), s);
}
/** (ENG-LIGHT) a near strip whose painted earth goes on down into the dark: over a gap the strip ended in a hard straight line, its last row
 *  smeared below it in bars of colour. Its own earth sinks, unevenly, into one dark tone by its last row (roots and moss fading into it),
 *  and its foot is that tone going on. Baked into its fit: no draw more */
let stripDeep = false;
const DEEP_SHARE = 0.27;
let deepMask: HTMLCanvasElement | null = null;
function sinkInDark(c: CanvasRenderingContext2D, cv: HTMLCanvasElement, bw: number): void {
  const h = Math.round(cv.height * DEEP_SHARE), n = Math.max(2, Math.round(cv.height * 0.03));
  if (!deepMask) {
    // (how dark, by column and row: soft tongues of three lengths, meeting themselves at the repeat)
    deepMask = document.createElement('canvas');
    deepMask.width = 96;
    deepMask.height = 32;
    const g = deepMask.getContext('2d')!, px = g.createImageData(96, 32);
    for (let x = 0; x < 96; x++) {
      const w = (x / 96) * Math.PI * 2, from = 0.24 + 0.1 * Math.sin(w * 3 + 0.6) + 0.07 * Math.sin(w * 7 + 2.1) + 0.05 * Math.sin(w * 13 + 4);
      for (let y = 0; y < 32; y++) {
        const u = Math.min(1, Math.max(0, (y / 31 - from) / (0.86 - from)));
        px.data[(y * 96 + x) * 4 + 3] = Math.round(255 * u * u * (3 - 2 * u));
      }
    }
    g.putImageData(px, 0, 0);
  }
  // (the tone: the strip's own last rows as one colour, three quarters into black)
  const t = document.createElement('canvas');
  t.width = 96;
  t.height = 32;
  const g = t.getContext('2d')!;
  g.imageSmoothingQuality = 'high';
  g.drawImage(cv, 0, cv.height - n, bw, n, 0, 0, 1, 1);
  g.drawImage(t, 0, 0, 1, 1, 0, 0, 96, 32);
  const hour = skyHour();
  g.fillStyle = hour ? hour.deep ?? hour.gray[2] : 'rgba(8, 5, 12, 0.72)';
  g.globalAlpha = hour ? 0.8 : 1;
  g.fillRect(0, 0, 96, 32);
  g.globalAlpha = 1;
  g.globalCompositeOperation = 'destination-in';
  g.drawImage(deepMask, 0, 0);
  c.globalCompositeOperation = 'source-atop';
  c.drawImage(t, 0, 0, 96, 32, 0, cv.height - h, bw, h);
}

function fitKey(img: Layer, sky: Layer | null, pitch: number, dh: number, k: number): string {
  const sh = sky ? skyRows(sky, img, dh) * k : 0;
  return `${Math.ceil(pitch * k) + 1}|${(dh * k).toFixed(3)}|${sh.toFixed(3)}|${fitGrade}${stripUp ? `|up${Math.ceil(stripUp.room * k)}${stripUp.rise ? 'r' : ''}` : ''}${stripDeep ? '|deep' : ''}`;
}

/** a set's grade may name a later hour come over its trees: 'hour:w6honey|<the look's own grade>' (hourRow.ts); its far strip and sky are that hour's own and stand undyed */
const LATE = 'hour:';
/** ... or a light laid INTO the paint (ENG-W5T, 8-1's evening gold): 'lit:255, 150, 24, 0.7|<the look's own grade>', by the blend that leaves its darks dark ('overlay'), which a phone can't do every frame: here it is
 *  done once, as the strip is fitted to the screen. All the strips take it, the far one and its sky too */
const LIT = 'lit:';
const plainGrade = (g: string): string => (g.startsWith(LATE) || g.startsWith(LIT) ? g.slice(g.indexOf('|') + 1) : g);
const litOf = (g: string): string | undefined => (g.startsWith(LIT) ? `rgba(${g.slice(LIT.length, g.indexOf('|'))})` : undefined);
const dyeOf = (g: string): string | undefined => (g.startsWith(LATE) ? SKY_HOURS[g.slice(LATE.length, g.indexOf('|'))]?.dye : undefined);
const partGrade = (part: 'far' | 'mid' | 'near', g: string): string => (part === 'far' && !g.startsWith(LIT) ? plainGrade(g) : g);

/** a fit for a strip not in view yet is made FIT_SLICES columns, one a turn, so no frame of play carries a whole one: here is the one going */
const FIT_SLICES = 6;
let going: { img: HTMLImageElement; key: string; cv: HTMLCanvasElement; n: number } | null = null;
let fitSliced = false;
/** the set being planned is not on the screen yet */
let fitAway = false;
function dropGoing(): void {
  if (going) going.cv.width = going.cv.height = 0;
  going = null;
}
function makeFit(img: HTMLImageElement, sky: Layer | null, pitch: number, dh: number, k: number, key: string): Fitted | null {
  const list = fits.get(img) ?? [];
  const bw = Math.ceil(pitch * k) + 1;
  const d = dh * k;
  const sh = sky ? skyRows(sky, img, dh) * k : 0;
  const skyY = d * SKY_OVERLAP - sh;
  const oy = sky ? Math.ceil(-skyY) : stripUp ? Math.ceil(stripUp.room * k) : 0;
  let part = going?.img === img && going.key === key ? going : null;
  const cv = part?.cv ?? document.createElement('canvas');
  if (!part) {
    cv.width = bw;
    cv.height = oy + Math.ceil(d);
  }
  const c = cv.getContext('2d')!;
  c.imageSmoothingEnabled = true;
  c.imageSmoothingQuality = 'high';
  const sliced = fitSliced || !!part;
  // (cut in play, whole or a slice at a time: from copies unpacked aside, sent for now; meanwhile the old size is shown, or it is not in view. With no old one to show it is cut at once)
  if ((sliced || !warming) && (fitAway || list.some((x) => x.grade === fitGrade && x.sky === !!sky)) && ![img, sky, stripUp?.rise?.img].map((im) => !(im instanceof HTMLImageElement) || asideIn(im)).every(Boolean)) return null;
  if (sliced) {
    // (the same draws, kept to whole device columns: the finished fit is the same picture to the pixel)
    if (!part) {
      dropGoing();
      going = part = { img, key, cv, n: 0 };
      // (the strip's half, where it is cut from that, has this turn to itself: stripAside.ts)
      if (makeHalf(img, bw, d)) return null;
    }
    const at = (n: number) => Math.round((bw * n) / FIT_SLICES);
    c.save();
    c.beginPath();
    c.rect(at(part!.n), 0, at(part!.n + 1) - at(part!.n), cv.height);
    c.clip();
  }
  // (the same two draws drawStrip made every frame, in the same order: the strip, then its sky fading into its top)
  // (from its copy unpacked off the main thread, the same px: stripAside.ts)
  drawAside(c, img, layerWpx(img), layerH(img), 0, oy, bw, d);
  if (sky) drawAside(c, sky, layerWpx(sky), layerH(sky), 0, oy + skyY, bw, sh);
  else if (stripUp) carryUp(c, img, stripUp, oy, bw, d);
  // the grade, laid over the strip's own pixels only: a layer graded so and drawn over a graded layer is the same picture as the grade
  // laid over both afterwards (premultiplied "over" is linear), so the full-screen fill is not needed over a frame of fitted strips
  // (a later hour come over the same trees, hourRow.ts: their paint times its dye, and what was clear cut clear again)
  const dye = dyeOf(fitGrade);
  if (dye) {
    c.globalCompositeOperation = 'multiply';
    c.fillStyle = dye;
    c.fillRect(0, 0, cv.width, cv.height);
    c.globalCompositeOperation = 'destination-in';
    drawAside(c, img, layerWpx(img), layerH(img), 0, oy, bw, d);
  }
  // (the light, and what was clear cut clear again by the strip's own shape: a copy of just these columns)
  const lit = litOf(fitGrade);
  if (lit) {
    const x0 = sliced ? Math.round((bw * part!.n) / FIT_SLICES) : 0, w = (sliced ? Math.round((bw * (part!.n + 1)) / FIT_SLICES) : cv.width) - x0, own = document.createElement('canvas');
    own.width = Math.max(1, w); own.height = cv.height; own.getContext('2d')!.drawImage(cv, x0, 0, w, cv.height, 0, 0, w, cv.height);
    c.globalCompositeOperation = 'overlay'; c.fillStyle = lit; c.fillRect(x0, 0, w, cv.height);
    // (only these columns: 'destination-in' clears all it does not cover)
    c.save(); c.beginPath(); c.rect(x0, 0, w, cv.height); c.clip(); c.globalCompositeOperation = 'destination-in'; c.drawImage(own, x0, 0); c.restore();
    own.width = own.height = 0;
  }
  c.globalCompositeOperation = 'source-atop';
  c.fillStyle = plainGrade(fitGrade);
  c.fillRect(0, 0, cv.width, cv.height);
  if (sliced) {
    c.restore();
    if (++part!.n < FIT_SLICES) return null;
    going = null;
  }
  if (stripDeep) sinkInDark(c, cv, bw);
  const f: Fitted = { key, cv, foot: stripFoot(cv, 0, Math.max(0, cv.height - Math.max(2, Math.round(d * 0.03))), bw, Math.max(2, Math.round(d * 0.03))), grade: fitGrade, sky: !!sky, oy, d, sky0: sky ? Math.ceil(oy + skyY) : 0 };
  // (the oldest size goes: its pixels are freed now, not whenever the collector gets to them)
  // (three: this quality step's and the two lighter ones', all fitted under the title card, so a step down mid-play is a swap)
  // (one painting in two grades, by height: three of each)
  const like = light?.pair.rise ? list.filter((x) => x.grade === fitGrade) : list;
  if (like.length >= 3) freeFit(list.splice(list.indexOf(like[0]), 1)[0]);
  if (warming && !cutting) warmMade.push(cv);
  list.push(f);
  fits.set(img, list);
  // (cut in play, where the picture's quality stepped: its copies go at once, 11 to 24 MB apiece; a light's go when its set is cut, letSetGo)
  if (!warming && !light) for (const im of [img, sky]) letAsideGo(im);
  return f;
}

/** the light's strips are being drawn (their feet are kept by softStamp.ts) */
let stripLit = false;
const footIds = new WeakMap<object, number>();
let footCount = 0;
function footId(foot: object): number {
  let n = footIds.get(foot);
  if (!n) footIds.set(foot, (n = ++footCount));
  return n;
}
/**
 * drawStrip with the strip fitted to its drawn size: one stamp a copy, at whole device pixels, with plain smoothing (it is not
 * resized). `fitS` is the scale it is fitted at, the most it is ever drawn at: only a far strip with no painted sky changes size with the
 * climb (farScale), and it is drawn that little (at most 2%) smaller from its largest fit. In 'plan' it only makes sure of the fit.
 */
/** (ENG-LIGHT) NO PAINTED GROUND OVER A DROP (the lead, 12-23: 5-5's baskets, 5-6's planks, a cold play stepped off onto it twice). The near strip's mossy bank lies in the
 *  view about where his feet are, so over a gap it ran on from lip to lip at the height he stood at. On a level that asks for it (direct/lay.ts boughMist) the bank
 *  ends at each lip: `cuts`, the drops in the view's px, left to right; it thins out over `fade` px behind the ground on either side, never at an edge */
const BANK = { fade: 230, in: 12, pier: 640 } as const;
let bankCuts: ReadonlyArray<readonly [number, number]> | null = null;
export function setBankCuts(cuts: ReadonlyArray<readonly [number, number]> | null, bank: HazeBank | null = null): void {
  haze = bank;
  // (a pier between two drops has none of its own: a scrap of bank there looked like an island in the air)
  const out: Array<[number, number]> = [];
  for (const [a, b] of cuts ?? []) {
    const p = out[out.length - 1];
    if (p && a - p[1] < BANK.pier) p[1] = Math.max(p[1], b); else out.push([a, b]);
  }
  bankCuts = out.length ? out : null;
}
/** (and the far painting's own meadow, no bank before it now, lay under the boughs like a field to step down on, and ended in a straight line: two banks of haze in
 *  the hour's colours, w5GapMist.ts hazeBank, one behind the great trees and one before their feet, which stood on a level line there. `at`: the row of the strip's height
 *  where each hides all behind it; `w`, `h`: its picture's, in heights of that strip; how much of his walk it goes by with; px a second it drifts) */
const HAZE = { far: { at: 0.7, par: 0.09, drift: 3 }, mid: { at: 0.8, par: 0.25, drift: 5 }, w: 1.7, h: 0.9, /** how far under the first row of the forest's tops (highBackdrop.ts) it hides them, a share of the view's height */ tops: 0.12 } as const;
let haze: HazeBank | null = null;
/** the row of the view from which that bank hides all behind it */
const hazeFrom = (of: 'far' | 'mid', vh: number, ps: number, yOff: number): number => { const pl = stripTop(of, vh, ps, yOff); return pl.top + pl.dh * HAZE[of].at; };
function layHaze(ctx: CanvasRenderingContext2D, of: 'far' | 'mid', from: number, ps: number, camX: number, vw: number, vh: number, a: number, time: number): void {
  if (!haze || a <= 0.004 || canvasLost(haze.cv, 'haze bank')) return;
  const { par, drift } = HAZE[of], dh = stripTop(of, vh, ps).dh, w = dh * HAZE.w, h = dh * HAZE.h, y0 = from - h * HAZE_BANK.full, end = Math.min(vh, backdropStop + 2), was = ctx.globalAlpha, q = ctx.imageSmoothingQuality;
  if (y0 >= end) return;
  ctx.globalAlpha = a;
  ctx.imageSmoothingQuality = 'low';
  const rows = Math.min(1, (end - y0) / h) * haze.cv.height, slip = camX * par + (lessMotion() ? 0 : time * drift) + (of === 'mid' ? w * 0.37 : 0);
  // (a hair over its neighbour, never a line between two)
  for (let x = -(((slip % w) + w) % w); x < vw; x += w) ctx.drawImage(haze.cv, 0, 0, haze.cv.width, rows, x, y0, w + 0.5, (rows / haze.cv.height) * h);
  if (y0 + h < end) { ctx.fillStyle = haze.foot; ctx.fillRect(0, y0 + h - 0.5, vw, end - y0 - h + 0.5); }
  ctx.globalAlpha = was;
  ctx.imageSmoothingQuality = q;
}
let bankEnd: HTMLCanvasElement | null = null, bankSlope: HTMLCanvasElement | null = null;
/** how the bank ends at a drop: down a shoulder, its flowers first and its foot last, uneven (at an upright edge it read as cut off). Whole on the left, gone on the right */
function slope(): HTMLCanvasElement | null {
  if (bankSlope && !canvasLost(bankSlope, 'bank slope')) return bankSlope;
  const n = 64, cv = document.createElement('canvas');
  cv.width = cv.height = n;
  const c = cv.getContext('2d');
  if (!c) return null;
  const px = c.createImageData(n, n);
  for (let y = 0; y < n; y++) {
    const v = y / (n - 1), s = Math.min(1, v * 1.25), out = 0.5 + 0.5 * s * s * (3 - 2 * s) - 0.05 * (1 + Math.sin(v * 17 + 0.6));
    for (let x = 0; x < n; x++) { const u = Math.min(1, Math.max(0, (out - x / (n - 1)) / 0.5)); px.data[(y * n + x) * 4 + 3] = 255 * u * u * (3 - 2 * u); }
  }
  c.putImageData(px, 0, 0);
  return (bankSlope = cv);
}
/** an end of the bank, thinning out: its columns l..r (device px), `paint`ed on a canvas of their own, masked there and stamped once */
function thinBank(ctx: CanvasRenderingContext2D, l: number, r: number, y: number, h: number, k: number, out: 1 | -1, g0: number, g1: number, top: number, foot: number, paint: (c: CanvasRenderingContext2D) => void): void {
  if (r - l < 1 || h < 1) return;
  if (!bankEnd || canvasLost(bankEnd, 'bank end')) bankEnd = document.createElement('canvas');
  const w = r - l, c = bankEnd.getContext('2d');
  if (bankEnd.width < w || bankEnd.height < h) { bankEnd.width = Math.max(bankEnd.width, w); bankEnd.height = Math.max(bankEnd.height, h); }
  if (!c) return;
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.globalCompositeOperation = 'source-over';
  c.clearRect(0, 0, w, h);
  c.setTransform(k, 0, 0, k, -l, -y);
  c.imageSmoothingQuality = 'low';
  paint(c);
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.globalCompositeOperation = 'destination-in';
  const m = slope();
  if (m) {
    // (the whole end's, however much of it is in the view; turned about for a bank that begins; under the strip, its last row on down. One stamp: a second would mask the first)
    c.save();
    if (out < 0) { c.translate(g0 + g1 - 2 * l, 0); c.scale(-1, 1); }
    c.imageSmoothingQuality = 'low';
    const rows = Math.max(foot - top, y + h - top);
    c.drawImage(m, g0 - l, top - y, g1 - g0, rows);
    c.restore();
  }
  ctx.drawImage(bankEnd, 0, 0, w, h, l / k, y / k, w / k, h / k);
}
function drawFitted(ctx: CanvasRenderingContext2D, img: HTMLImageElement, part: keyof typeof STRIP_FIT, par: number, camX: number, vw: number, vh: number, s: number, fitS: number, top: number, dh: number, pitch: number, k: number, sky: Layer | null) {
  // (worked out from fitS itself, never as pitch / r: a size that came out a hair different each frame would be fitted again each frame)
  const pitchF = tileW(img) * fitS * STRIP_FIT[part].k;
  const dhF = H * fitS * STRIP_FIT[part].k;
  const key = fitKey(img, sky, pitchF, dhF, k);
  const list = fits.get(img);
  // (a fit the phone took back draws nothing: let go, so the plan makes it again and the frame draws the old way meanwhile)
  if (list && stripMode === 'plan') for (let i = list.length - 1; i >= 0; i--) if (canvasLost(list[i].cv, 'backdrop fit') || canvasLost(list[i].foot, 'backdrop foot')) list.splice(i, 1);
  let f = list?.find((x) => x.key === key);
  if (stripMode === 'plan') {
    if (f) return;
    if (fitBudget > 0) {
      fitBudget--;
      if (makeFit(img, sky, pitchF, dhF, k, key)) return;
    }
    // (a slice of it made is no fit yet: meanwhile the one of another size is shown, scaled. The slice said there was none, and for the 20 frames after
    //  the picture's quality had stepped down the full-size strips were drawn, and unpacked, in play: REL-51, 12-23)
    planMissing = cutLeft = true;
    if (!list?.some((x) => x.grade === fitGrade && x.sky === !!sky)) planNoOld = true;
    return;
  }
  // ('old': the newest fit of another size, same grade)
  if (!f && list) for (const x of list) if (x.grade === fitGrade && x.sky === !!sky) f = x;
  if (!f) return;
  if (light) f.used = light.n;
  const r0 = (dh * k) / f.d;
  // (sideways the view's scale comes back from the canvas in single precision: 1.00000002, and every strip went through a filter for it. Under a hundredth of a px over a strip)
  const r = Math.abs(r0 - 1) < (haze ? 1e-6 : 1e-9) ? 1 : r0;
  const cv = f.cv;
  const bw = cv.width;
  const ih = layerH(img);
  // (the strip's clear rows over its paint are left out: drawn, they changed no pixel and cost about a screen a set: stripInk.ts. A fit
  // with its painted sky over it starts at row 0)
  const ink = f.sky || f.oy ? 0 : fitInkRow(inkTop(img), f.oy, f.d, ih);
  const q = ctx.imageSmoothingQuality;
  ctx.imageSmoothingQuality = 'low';
  // the top of the canvas on screen, in device pixels (whole: `top` is snapped, `oy` a whole row)
  const y0 = Math.round(top * k) - f.oy * r;
  const sh = sky ? skyRows(sky, img, dh) : 0;
  const skyTop = top + dh * SKY_OVERLAP - sh;
  const gap = vh - (top + dh);
  const W = Math.ceil(vw * k);
  // (no row under the backdrop's stop: STOP_KEEP of the fit's rows past it, ENG-47DRAW)
  const Hd = Math.ceil(Math.min(vh * k, backdropStop * k + STOP_KEEP * Math.max(1, r)));
  const span = stripSpan;
  let x0 = span ? ((span.origin % pitch) + pitch) % pitch : -((camX * par) % pitch);
  if (x0 > 0) x0 -= pitch;
  // (ENG-LIGHT: the columns of the view it is laid over, in device px; its soft first ones are a small picture of their own)
  const soft = span && span.from > -SPAN_SOFT ? Math.round(SPAN_SOFT * k) : 0;
  const c0 = span ? Math.max(0, Math.round(span.from * k) + soft) : 0, c1 = span ? Math.min(W, Math.round(span.to * k)) : W;
  // (ENG-W5G: and nothing where a great tree's solid trunk stands before it, backdropOpen.ts: one box, the whole view, on every other stage)
  const open = openBoxes(backdropHidden(), k, W, Hd, r === 1);
  // (and no bank over a drop: the boxes between the cuts, whole; its thin ends after)
  const cuts = part === 'near' && stripLit && bankCuts ? bankCuts.map(([a, b]) => [Math.round((a - BANK.in) * k), Math.round((b + BANK.in) * k)] as const).filter(([a, b]) => b > -BANK.fade * k && a < W + BANK.fade * k) : [];
  const fw = Math.round(BANK.fade * k), kept: Array<[number, number]> = [];
  let at0 = 0;
  for (const [a, b] of cuts) { if (a - fw > at0) kept.push([at0, a - fw]); at0 = Math.max(at0, b + fw); }
  if (at0 < W) kept.push([at0, W]);
  const boxes = cuts.length ? open.flatMap(([a, b, t, f]) => kept.map(([l, q]) => [Math.max(a, l), Math.min(b, q), t, f] as const).filter(([l, q]) => q > l)) : open;
  for (let x = x0; x < vw; x += pitch) {
    const px = snapDev(x, k);
    const dx = Math.round(px * k);
    // (DIRECT-55, 5-5's dusk: a copy runs a pixel or two over the next so that no gap shows; but while one mood's strip comes in over the other's, half
    //  there, those pixels were laid twice and stood as a dark upright line in the sky. Then each copy ends where the next begins)
    const own = stripLit && ctx.globalAlpha < 1 ? (Math.round(snapDev(x + pitch, k) * k) - dx) / r : bw;
    // just the part of the copy that is on screen (whole rows and columns of the canvas: at r 1 each lands on a whole device pixel)
    const sy = Math.max(ink, Math.floor(-y0 / r), backdropStart > 0 ? Math.floor((backdropStart * k - y0) / r) - STOP_KEEP : 0);
    const sh2 = Math.min(cv.height, Math.ceil((Hd - y0) / r)) - sy;
    for (const [b0, b1, b2, b3] of boxes) {
      const sx = Math.max(0, Math.floor((Math.max(c0, b0) - dx) / r));
      const sw = Math.min(bw, own, Math.ceil((Math.min(c1, b1) - dx) / r)) - sx;
      const ry = Math.max(sy, Math.floor((b2 - y0) / r));
      const rh = Math.min(sy + sh2, Math.ceil((b3 - y0) / r)) - ry;
      if (sw > 0 && rh > 0) ctx.drawImage(cv, sx, ry, sw, rh, (dx + sx * r) / k, (y0 + ry * r) / k, (sw * r) / k, (rh * r) / k);
    }
    if (soft && sh2 > 0) {
      const s0 = Math.round(((span!.at ?? 0) * pitch * k) / r);
      if (Math.round(span!.from * k) >= dx && Math.round(span!.from * k) < dx + Math.round(pitch * k)) {
        // (a forest that begins over a drop: not its bank)
        const s1 = Math.round(span!.from * k), rows = cuts.some(([a, b]) => s1 > a - fw && s1 < b + fw) ? 0 : sh2;
        const e = rows > 0 ? softEdge(f, s0, Math.ceil(soft / r) + 1) : null;
        if (e) ctx.drawImage(e, 0, sy, e.width, rows, s1 / k, (y0 + sy * r) / k, (e.width * r) / k, (rows * r) / k);
      }
    }
    // (a screen taller than any phone: the sky's top row carries on up to the edge)
    if (sky && skyTop > 0) ctx.drawImage(cv, 0, f.sky0, Math.min(bw, own), 1, px, 0, (Math.min(bw, own) * r) / k, skyTop + 1 / k);
    // the strip's last rows carry on down to the bottom of the view (up a climb the camera is in the air: drawStrip)
    if (gap > 0 && f.foot && stripLit) {
      // (ENG-LIGHT: the foot under its own columns only, stamped at the screen's own pixels: softStamp.ts)
      // (and where the strip fades in, so does its foot: whole from its first column, the dark under the near strip changed at an upright edge, 5-5 x 6600)
      for (const [k0, k1] of cuts.length ? kept : [[c0, c1]]) {
      const l = Math.max(c0, dx, k0), n = Math.min(c1, dx + Math.min(bw, own) * r, k1) - l;
      if (n > 0) stampSoft(ctx, `foot ${part} ${fitGrade}`, String(footId(f.foot)), f.foot, dx / k, top + dh - 1 / k, (bw * r) / k, gap + 2, ((gap + 2) * rowsToStop(top + dh - 1 / k, gap + 2, FOOT_H)) / FOOT_H, (l - dx) / (bw * r), (l - dx + n) / (bw * r));
      }
      const s1 = soft ? Math.round(span!.from * k) : 0;
      if (soft && s1 >= dx && s1 < dx + Math.round(pitch * k) && !cuts.some(([a, b]) => s1 > a - fw && s1 < b + fw)) {
        const e = softFoot(f, Math.round(((span!.at ?? 0) * pitch * k) / r), Math.ceil(soft / r) + 1), rows = rowsToStop(top + dh - 1 / k, gap + 2, FOOT_H);
        if (e && rows > 0) ctx.drawImage(e, 0, 0, soft / r, rows, s1 / k, top + dh - 1 / k, soft / k, ((gap + 2) * rows) / FOOT_H);
      }
    } else if (gap > 0 && f.foot) {
      const fy = top + dh - 1 / k, rows = rowsToStop(fy, gap + 2, FOOT_H);
      if (rows === FOOT_H) ctx.drawImage(f.foot, 0, 0, FOOT_W, FOOT_H, px, fy, (bw * r) / k, gap + 2);
      else if (rows > 0) ctx.drawImage(f.foot, 0, 0, FOOT_W, rows, px, fy, (bw * r) / k, ((gap + 2) * rows) / FOOT_H);
    }
  }
  if (cuts.length) {
    const foot = f.foot, on = Math.floor(y0 + ink * r), y = Math.max(0, on), h = Hd - y, low = Math.round((top + dh) * k);
    const paint = (c: CanvasRenderingContext2D) => {
      for (let x = x0; x < vw; x += pitch) {
        const px = snapDev(x, k);
        c.drawImage(cv, 0, 0, bw, cv.height, px, y0 / k, (bw * r) / k, (cv.height * r) / k);
        if (gap > 0 && foot) c.drawImage(foot, 0, 0, FOOT_W, FOOT_H, px, top + dh - 1 / k, (bw * r) / k, gap + 2);
      }
    };
    for (const [a, b] of cuts) {
      if (a > 0 && a - fw < W) thinBank(ctx, Math.max(a - fw, c0), Math.min(a, c1), y, h, k, 1, a - fw, a, on, low, paint);
      if (b < W && b + fw > 0) thinBank(ctx, Math.max(b, c0), Math.min(b + fw, c1), y, h, k, -1, b, b + fw, on, low, paint);
    }
  }
  ctx.imageSmoothingQuality = q;
}

/** how strong the haze is over the far, hill and mid layers (top of the veil is a fifth of this) */
const HAZE_FAR = 0.09;
const HAZE_HILLS = 0.07;
const HAZE_MID = 0.05;

function veil(ctx: CanvasRenderingContext2D, col: string, a: number, vw: number, vh: number) {
  const g = ctx.createLinearGradient(0, 0, 0, vh);
  g.addColorStop(0, rgba(col, a * 0.2));
  g.addColorStop(1, rgba(col, a));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, vw, vh);
}

/** the same veil, painted once over a whole layer tile (the tile spans exactly the view height when it is drawn) */
function bakeHaze(cv: HTMLCanvasElement, col: string, a: number) {
  const c = cv.getContext('2d');
  if (c) veil(c, col, a, cv.width, cv.height);
}

/** the drawn sky's gradient and its sun's glow, made once per look and view size (PERFORMANCE-RULES §2.3: they were made every frame) */
const skyGradCache = new WeakMap<Look, { key: string; sky: CanvasGradient; glow: CanvasGradient | null }>();
function skyGrads(ctx: CanvasRenderingContext2D, look: Look, vw: number, vh: number): { sky: CanvasGradient; glow: CanvasGradient | null } {
  const key = `${vw}x${vh}`;
  const hit = skyGradCache.get(look);
  if (hit && hit.key === key) return hit;
  const sky = ctx.createLinearGradient(0, 0, 0, vh);
  sky.addColorStop(0, look.sky[0]);
  sky.addColorStop(0.4, look.sky[1]);
  sky.addColorStop(0.72, look.sky[2]);
  sky.addColorStop(1, look.sky[3]);
  let glow: CanvasGradient | null = null;
  if (look.sun) {
    const sx = vw * look.sun.x;
    const sy = vh * look.sun.y;
    const R = look.sun.r * (vh / H);
    glow = ctx.createRadialGradient(sx, sy, R * 0.5, sx, sy, R * 7);
    glow.addColorStop(0, rgba(look.sun.glow, 0.7));
    glow.addColorStop(0.35, rgba(look.sun.glow, 0.22));
    glow.addColorStop(1, rgba(look.sun.glow, 0));
  }
  const g = { key, sky, glow };
  skyGradCache.set(look, g);
  return g;
}

/** the golden light over the ruins at the top of a reveal (6-8), made once per view height and faded with globalAlpha */
let goldGrad: { vh: number; g: CanvasGradient } | null = null;
function goldLight(ctx: CanvasRenderingContext2D, vh: number): CanvasGradient {
  if (goldGrad && goldGrad.vh === vh) return goldGrad.g;
  const g = ctx.createLinearGradient(0, 0, 0, vh);
  g.addColorStop(0, 'rgba(255, 196, 110, 0.3)');
  g.addColorStop(0.6, 'rgba(255, 170, 80, 0.16)');
  g.addColorStop(1, 'rgba(255, 170, 80, 0)');
  goldGrad = { vh, g };
  return g;
}

export function renderSky(ctx: CanvasRenderingContext2D, world: number, vw: number, vh: number, time: number, camX: number) {
  const look = lookFor(world);
  const set = ensure(world);
  const s = vh / H;
  const grads = skyGrads(ctx, look, vw, vh);
  ctx.fillStyle = grads.sky;
  ctx.fillRect(0, 0, vw, vh);

  if (look.stars) {
    const r = rng(world * 13);
    for (let i = 0; i < 90; i++) {
      const x = r() * vw;
      const y = r() * vh * 0.5;
      const tw = 0.5 + 0.5 * Math.sin(time * (1 + r() * 2) + i);
      ctx.fillStyle = `rgba(255,255,255,${0.25 + tw * 0.6})`;
      ctx.beginPath();
      ctx.arc(x, y, 0.8 + r() * 1.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  if (look.sun) {
    const sx = vw * look.sun.x;
    const sy = vh * look.sun.y;
    const R = look.sun.r * s;
    ctx.fillStyle = grads.glow!;
    ctx.fillRect(0, 0, vw, vh);
    ctx.fillStyle = rgba(look.sun.glow, 0.35);
    ctx.beginPath();
    ctx.arc(sx, sy, R * 1.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = look.sun.core;
    ctx.beginPath();
    ctx.arc(sx, sy, R, 0, Math.PI * 2);
    ctx.fill();
  }
  // drifting clouds
  set.clouds.forEach((c, i) => {
    const speed = 5 + i * 2.3;
    const span = vw + 700;
    const x = ((i * span * 0.37 + time * speed - camX * (0.015 + i * 0.004)) % span + span) % span - 350;
    const y = vh * (0.07 + ((i * 0.17) % 0.3));
    const k = 0.8 + (i % 3) * 0.25;
    ctx.globalAlpha = 0.95;
    ctx.drawImage(c, x - 260 * k * s, y, 520 * k * s, 220 * k * s);
    ctx.globalAlpha = 1;
  });
}

/** Everything behind the playfield. */
/**
 * THE BACKDROP'S STOP ROW (ENG-47DRAW), in the view's own units: below it the stage's opaque ground covers the whole width (engine.ts,
 * protoArt.ts groundCoverTop), so the backdrop band drawn before the world (the strips, their feet, the mist, the lane's pool) is not drawn
 * there. Each draw is cut a little below the row (STOP_KEEP source rows past it), so the smoothing at the cut lies under the ground and
 * every pixel above the row is the one drawn before. Infinity: no stop (set every frame by the engine; a vista or a menu never sets it).
 */
let backdropStop = Infinity;
export function setBackdropStop(y: number): void {
  backdropStop = y;
}
/** (ENG-LIGHT) ... and where it begins (view px): over it something solid hangs before it from side to side (6-9's shut roof of leaves) */
let backdropStart = -Infinity;
export function setBackdropStart(y: number): void {
  backdropStart = y;
}
/** source rows kept past the stop row in a cut draw */
const STOP_KEEP = 2;
/** a picture's rows [0, rows) drawn from dest y, rows `sh` of it standing `dh` tall: the rows to draw so it reaches past the stop (all of it
 *  when it does not reach the stop; 0 when it starts under it) */
function rowsToStop(y: number, dh: number, sh: number): number {
  if (!(y + dh > backdropStop)) return sh;
  if (y >= backdropStop) return 0;
  return Math.min(sh, Math.ceil(((backdropStop - y) / dh) * sh) + STOP_KEEP);
}
let canopyK = 0, canopyAsked = false;
/** how far up in the trees the view is, 0 (the forest floor) to 1 (the canopy): the painted middle and near strips fade over */
export function setCanopy(k: number, asked = false): void {
  canopyAsked = asked; // (ENG-W5C: a stage's own `crown` row: the world's crown strips, not its canopy ones)
  canopyK = Math.max(0, Math.min(1, k));
}

let revealK = 0;
let revealStrips: PaintedSet | null = null;
/**
 * The top of a climb that opens onto another world (6-8: the ruins of World 7 past the mangrove): `k` 0 (not yet) to 1 (there). The
 * world's own middle and near strips fade out, the revealed set's far, middle and near fade in, and the light turns golden.
 */
export function setReveal(k: number, strips: PaintedSet | null): void {
  revealK = strips ? Math.max(0, Math.min(1, k)) : 0;
  revealStrips = strips;
}

// ── ENG-LIGHT: the backdrop of a level whose light passes by his x (w5LightRow.ts) ──

/** the set to hold, or the two around a turn (`xB` null: one, and b is a), and how far the sky is from the first to the second (0..1); a grade is the colour baked into that set's strips
 *  (unset: the look's own) */
export interface LightBackdrop {
  a: string; b: string; k: number; gradeA?: string; gradeB?: string;
  /** the stops' own x's: a set's trees begin at its stop's (null: the level's first, there from the start) */
  xA: number | null; xB: number | null;
  /** the light goes by height: the two are ONE forest in two paintings or two grades (w5LightRow.ts RISE), laid one over the other */
  rise?: true;
  /** ... and every strip of it passes over nearly the whole of the way, all together (hourRow.ts: a warm sky never stands long over cold trees) */
  even?: true;
  /** the moods the two sets are in (w5LightRow.ts), for what is laid over them */
  moodA?: LightMood; moodB?: LightMood;
  /** where the great trees are away, [from, to] by his x (w5LightRow.ts clearings) */
  clear?: ReadonlyArray<readonly [number, number]>;
}
/** the forest's ends at the clearings, as spans of the view to lay the trees in: each end in the open air between two trees (W5_SEAMS `from`), the nearest there is to where
 *  the one at that place passes him. Which one is settled the first time (`gladeAt`): the view widens and narrows, and a tree is not to come and go with it */
const gladeAt = new Map<string, number>();
export const dropGlades = (): void => gladeAt.clear();
export function glades(clear: ReadonlyArray<readonly [number, number]>, from: number, camX: number, vw: number, vh: number, pitch: number): StripSpan[] {
  const par = 0.2, origin = -camX * par, end = (x: number) => {
    if (!Number.isFinite(x)) return x;
    const key = `${x} ${vh > vw}`;
    let n = gladeAt.get(key);
    if (n === undefined) gladeAt.set(key, (n = Math.round((seamAt(x, camX, vw, par) - origin) / pitch - from)));
    return origin + (n + from) * pitch;
  };
  const out: StripSpan[] = [];
  let at = -Infinity;
  for (const [a, b] of clear) { const l = end(a); if (l > Math.max(at, 0)) out.push({ origin, from: at, to: l, at: from }); at = end(b); }
  if (at < vw) out.push({ origin, from: at, to: Infinity, at: from });
  return out;
}
let light: { world: number; pair: LightBackdrop; k: number; n: number } | null = null;
/** the most the backdrop's passage moves in a frame: his walk moves it a third of this; a set that comes in late, or a restart, passes
 *  over in under two seconds instead of popping in */
const LIGHT_STEP = 0.02;
/** a set asked for in play is not on screen yet: its fits (a full-size resample each) are made a slice (FIT_SLICES) every this many frames */
const FIT_EVERY = 2;
/** a fit not stamped for this many frames is spare while two sets are held (2 s) */
const SPARE_FRAMES = 60;
/** a pair's two sets by the stop they begin at (a level can come back to a light it had) */
const lightIds = (p: LightBackdrop): [string, string] => { const a = `${p.a}@${p.xA}`; return [a, p.xB === null ? a : `${p.b}@${p.xB}`]; };
function holdLight(world: number, pair: LightBackdrop, k: number, n: number): void {
  light = { world, pair, k, n };
  holdOnly(world, [pair.a, pair.b]);
}
function holdOnly(world: number, stems: string[]): void {
  for (const gone of keepOnly(world, stems)) for (const im of [gone.far, gone.mid, gone.near]) if (im) freeFits(im);
}

/** every set the level's row passes to, and how many frames into play their files are asked for (the stage's own are in by then) */
let rowSets: readonly string[] = [];
const FETCH_AT = 30;

/** a stage starts: with a light row, `base` is its opening light (its ground and frame keep that look); null: a stage with none */
export function startLightBackdrop(world: number, base: W5Mood | null, first?: string, all: readonly string[] = []): void {
  lightBase = base;
  light = null;
  dropGlades();
  rowSets = all;
  fetchSets([]);
  dropSoft();
  dropGoing();
  if (base && first) showNamed(world, first);
}

/** each frame of such a level, before renderScenery */
export function setLightBackdrop(world: number, want: LightBackdrop): void {
  if (!light || light.world !== world) holdLight(world, want, want.k, 0);
  if (!light) return;
  light.n++;
  if (light.n % FETCH_AT === 0) fetchSets(rowSets);
  const [wa, wb] = lightIds(want), [ha, hb] = lightIds(light.pair);
  let to = want.k;
  if (wa !== ha || wb !== hb) {
    // (a set is let go, or the next one joined, only once the passage between the held two is wholly over: the set the old holding and the
    //  new one share is then the one on screen, at `end` of the held pair)
    const end = hb !== ha && (wa === hb || wb === hb) ? 1 : wa === ha || wb === ha ? 0 : null;
    if (end !== null && light.k !== end && !setFailed(end ? light.pair.b : light.pair.a)) to = end;
    // (a jump to a light neither held set has, a restart far back: the one on screen stays until the new one is in)
    else if (end === null && !setNamed(want.a) && !setFailed(want.a)) to = light.k;
    else holdLight(world, want, end === null ? want.k : (end ? hb : ha) === wa ? 0 : 1, light.n);
  } else light.pair = want;
  if (light.pair.rise) dropGrades(light.pair);
  const p = light.pair, a = setNamed(p.a), b = p.b === p.a ? a : setNamed(p.b);
  if (!a && !b) return;
  // (two sets held is the most a level ever holds: meanwhile a strip keeps the one size it is drawn at, not the lighter quality steps' too,
  //  about 23 MB; a step then shows it scaled while the new size is made in slices)
  if (light.n % SPARE_FRAMES === 0) {
    // (and no set but the light's own: the general preload, stagePreload.ts, brings in the one the stage's number would play in, and it can
    //  land after the stage began: 52 MB nothing ever draws)
    holdOnly(world, [p.a, p.b, want.a, want.b]);
    if (p.xB !== null) for (const [q, g] of [[a, p.gradeA], [b, p.gradeB]] as const) if (q) for (const part of ['far', 'mid', 'near'] as const) if (q[part]) spareFits(q[part]!, light.n, p.rise ? partGrade(part, g ?? '') : undefined);
  }
  // (one of them still on its way: the other stays)
  if (!b) to = 0;
  else if (!a) to = 1;
  if (!a || !b) light.k = to;
  else if (p.rise ? lightFits(a, p.gradeA) && lightFits(b, p.gradeB) : lightFits(b) && lightFits(a)) light.k += Math.max(-LIGHT_STEP, Math.min(LIGHT_STEP, to - light.k));
  // the layer set in use holds the one that is there: swapped in place, so nothing is baked again
  const show = a && light.k < 1 ? a : b!;
  showNamed(world, show === a ? p.a : p.b);
  for (const v of sets.values()) if (v.world === world && v.painted && !v.waiting && v.far !== show.far) Object.assign(v, { far: show.far, mid: show.mid, near: show.near, sky: show.sky, at: undefined });
}
/** each frame of a level whose hour turns (hourRow.ts), before renderScenery: `trees`, the level's own set; the hour of the stop he is at and its x, and of the one coming (null: none
 *  is near) and its x; `k` how far it has come. The first stop's hour is the trees' own */
export function setHourBackdrop(world: number, trees: string, at: string, xAt: number | null, next: string | null, x: number | null, k: number): void {
  const g = lookFor(world).grade, base = rgba(g[0], g[1]), stem = (h: string) => (h === trees ? trees : lateStem(trees, h)), grade = (h: string) => (h === trees ? base : `${LATE}${h}|${base}`), b = next ?? at;
  setLightBackdrop(world, { a: stem(at), b: stem(b), k: next ? k : 0, gradeA: grade(at), gradeB: grade(b), xA: at === trees ? null : xAt, xB: next ? x : null, rise: true, even: true });
}
/** one whole painting passes over into another where he stands (hourRow.ts HourOut): `next` null, only `at` is held; `turned`, it is the second one, there for good */
/** the sets a level passes to later without a row of its own (a piece's: StagePiece.hourBy): their files are fetched while nothing waits for them */
export function laterSets(stems: readonly string[]): void { if (rowSets.length !== stems.length || rowSets.some((q, i) => q !== stems[i])) rowSets = [...stems]; }
export function setWholeBackdrop(world: number, at: string, next: string | null, k: number, turned = false, /** a light laid into the first one's paint, 'r, g, b, a' (LIT) */ lit?: string): void {
  const g = lookFor(world).grade, base = rgba(g[0], g[1]);
  setLightBackdrop(world, { a: at, b: next ?? at, k: next ? k : 0, gradeA: lit && !turned ? `${LIT}${lit}|${base}` : base, gradeB: next ? base : lit && !turned ? `${LIT}${lit}|${base}` : base, xA: turned ? 0 : null, xB: next ? 0 : null, rise: true, even: true });
}
/** the light's passage as it is drawn now, for the tests and the stills */
export const lightBackdropNow = (): { a: string; b: string; k: number } | null => (light ? { a: light.pair.a, b: light.pair.b, k: light.k } : null);
/** the light the backdrop SHOWS, for all that is laid in its colours (the mist, the wash, the sky's creatures): a set still on its way holds it back,
 *  so no evening ever lies over the afternoon's forest. Null while neither set is in */
export function lightSeen(): { a: LightMood; b: LightMood; k: number } | null {
  if (!light?.pair.moodA || !light.pair.moodB || (!setIn(light.pair.a) && !setIn(light.pair.b))) return null;
  return { a: light.pair.moodA, b: light.pair.moodB, k: light.pair.a === light.pair.b && light.pair.xB === null ? 0 : light.k };
}
/** a set's strips all have a fit to stamp */
const lightFits = (s: PaintedSet, grade?: string): boolean => (['far', 'mid', 'near'] as const).every((p) => !s[p] || !!fits.get(s[p]!)?.some((f) => grade === undefined || f.grade === partGrade(p, grade)));
/** by height a painting may be held in two grades: those of neither mood held are let go */
function dropGrades(p: LightBackdrop): void {
  for (const s of [setNamed(p.a), setNamed(p.b)]) for (const part of ['far', 'mid', 'near'] as const) {
    const im = s?.[part], list = im ? fits.get(im) : undefined;
    for (let i = (list?.length ?? 0) - 1; i >= 0; i--) if (list![i].grade !== partGrade(part, p.gradeA ?? '') && list![i].grade !== partGrade(part, p.gradeB ?? '')) freeFit(list!.splice(i, 1)[0]);
  }
}
/** let go of a strip's fits (of one grade, by height: the other's wait for their passage) not stamped lately, while one that was is there */
function spareFits(im: Layer, n: number, grade?: string): void {
  const list = fits.get(im), live = list?.filter((f) => (grade !== undefined && f.grade !== grade) || (f.used !== undefined && n - f.used < SPARE_FRAMES));
  if (!list || !live!.some((f) => grade === undefined || f.grade === grade) || live!.length === list.length) return;
  for (const f of list) if (!live!.includes(f)) freeFit(f);
  fits.set(im, live!);
}
/** a set's copies unpacked aside are let go (stripAside.ts) */
const picturesOf = (s: PaintedSet) => [s.far, s.mid, s.near, s.sky, s.midup];
const letSetGo = (s: PaintedSet, stillCut: PaintedSet | null = null): void => { for (const im of spentCopies(picturesOf(s), stillCut && picturesOf(stillCut))) letAsideGo(im); };
/** a set on its way in play sends for the copies of every strip it has still to cut, together: one after another, a slow phone waited for each in turn */
function sendFor(s: PaintedSet, grade?: string): void {
  for (const [im, over] of [[s.far, s.sky], [s.mid, s.midup], [s.near, null]] as const)
    if (im && !fits.get(im)?.some((f) => grade === undefined || f.grade === grade)) for (const q of [im, over]) if (q instanceof HTMLImageElement) asideIn(q);
}
// (a set let go by paintedBackdrops.ts, a new stage's start or a third world's: its fits with it)
onSetGone((set) => { for (const im of [set.far, set.mid, set.near]) if (im) freeFits(im); letSetGo(set); });
function freeFits(im: Layer): void {
  for (const f of fits.get(im) ?? []) freeFit(f);
  if (going?.img === im) dropGoing();
  fits.delete(im);
}
// ── end ENG-LIGHT ──

let warming = false;
/**
 * Make every fit a stage's painted strips need on this screen now, while the stage loads, so none is made during play (one a frame
 * otherwise, the full-size strips drawn until they are all there). The same arguments the engine's render passes renderScenery:
 * `k` is its device pixels per scene unit (dpr x zoom), `camY` the camera's height at the start. Draws nothing. Returns false when the
 * world's strips have not decoded yet (call it again once they have: onPaintedReady).
 */
export function warmScenery(world: number, camX: number, camY: number, vw: number, vh: number, k: number, stripVh = vh): boolean {
  // (under the title card nobody sees it: what came is shown at once, and cut whole)
  for (const [q, v] of [...sets.entries()]) if (v.world === world && v.cutFrom !== undefined) sets.delete(q);
  const set = ensure(world);
  if (!set.painted || set.waiting) return false;
  const cv = document.createElement('canvas');
  cv.width = 1;
  cv.height = 1;
  const ctx = cv.getContext('2d')!;
  ctx.setTransform(k, 0, 0, k, 0, 0);
  // (the fade-in is a matter of when the strips decoded, not of what they need: warmed as if it were over)
  const at = set.at;
  set.at = undefined;
  warming = true;
  try {
    renderScenery(ctx, world, camX, camY, vw, vh, 0, false, stripVh);
  } finally {
    warming = false;
    set.at = at;
  }
  return true;
}

/**
 * (ENG-LIGHT, 12-25; DIRECT-63's find) A FOREST THAT COMES WHILE HE PLAYS, on a slow line. It faded in from its full-size pictures, each unpacked by its first draw: three in one frame, 215 to
 * 290 ms in which nothing moved. Now the plain sky he has stays, while the strips' fits are cut from the copies unpacked aside (stripAside.ts), one slice a frame; then the forest is there, and
 * the plain sky fades from over it in the same FADE_IN_MS. "Over" is associative, so it is the picture the fade always made. CUT_MS is the end of it: then it comes the old way.
 */
const CUT_MS = 6000;
let cutting = false, cutLeft = false;
function lateCut(ctx: CanvasRenderingContext2D, world: number, camX: number, camY: number, vw: number, vh: number, stripVh: number): void {
  const at = [...sets.entries()].find(([, v]) => v.world === world && v.cutFrom !== undefined);
  if (!at) return;
  const [key, sky] = at, strips = paintedFor(world, true);
  if (!strips || nowMs() - sky.cutFrom! > CUT_MS) { sets.delete(key); return; }
  const set: LayerSet = { world, seed: sky.seed, far: strips.far, hills: null, mid: strips.mid, near: strips.near, sky: strips.sky, front: sky.front, clouds: [], hazed: true, painted: true, late: true };
  const one = document.createElement('canvas');
  one.width = one.height = 1;
  const c = one.getContext('2d')!, k = devScale(ctx);
  c.setTransform(k, 0, 0, k, 0, 0);
  sets.set(key, set);
  warming = cutting = true;
  cutLeft = false;
  try {
    renderScenery(c, world, camX, camY, vw, vh, 0, false, stripVh);
  } finally {
    warming = cutting = false;
    if (cutLeft) sets.set(key, sky);
    else set.at = nowMs();
  }
}
/** the plain sky over a forest that came late, as much of it as is left (lateCut): the very picture it stood in, its grade in it */
const plain = new WeakMap<HTMLCanvasElement, HTMLCanvasElement>();
function plainSky(ctx: CanvasRenderingContext2D, look: Look, set: LayerSet, camX: number, vw: number, vh: number, ps: number, yOff: number): void {
  const a = set.late ? 1 - fadeIn(set.at) : 0;
  if (a <= 0) return;
  const from = waitingSky(look, set.world);
  let cv = plain.get(from);
  if (!cv || canvasLost(cv, 'plain sky')) {
    cv = document.createElement('canvas');
    cv.width = from.width;
    cv.height = from.height;
    const g = cv.getContext('2d')!;
    g.drawImage(from, 0, 0);
    g.fillStyle = rgba(look.grade[0], look.grade[1]);
    g.fillRect(0, 0, cv.width, cv.height);
    plain.set(from, cv);
  }
  const was = ctx.globalAlpha;
  ctx.globalAlpha = a;
  drawStrip(ctx, cv, 'far', 0.05, camX, vw, vh, farScale(null, vh, ps, yOff), yOff);
  ctx.globalAlpha = was;
}

/** (ENG-LIGHT) the climb of the stage being played (highBackdrop.ts), or null; the engine says it each frame */
let climb: Climb | null = null;
export function setClimb(c: Climb | null): void {
  if (climb && !c) dropHigh();
  climb = c;
}

/** `stripVh`: the view height the painted strips are fitted to (stripTop); upright the engine passes the sideways one */
export function renderScenery(ctx: CanvasRenderingContext2D, world: number, camX: number, camY: number, vw: number, vh: number, time: number, lite = false, stripVh = vh, play = false) {
  const look = lookFor(world);
  if (play && !warming) lateCut(ctx, world, camX, camY, vw, vh, stripVh);
  const set = ensure(world);
  if (play && set.waiting) set.play = true;
  const s = vh / H;
  // (the painted strips' scale: s sideways, the sideways scale upright)
  const ps = set.painted ? Math.min(vh, stripVh) / H : s;
  const yo = stripSlide(camY) * ps;
  // a painted world's far strip is opaque and covers the view from its top edge (or its painted sky's top) down, so once it has faded in,
  // the drawn sky shows only above that edge: it is drawn there alone, or not at all (a full-screen gradient, the sun's full-screen glow
  // and the clouds every frame: PF-1)
  // A painted sky's top row is carried up to the top of the view (drawStrip), and a far strip with none is drawn large enough to reach it
  // (farScale), both opaque: once the strip has faded in, nothing of the drawn sky shows (it was still drawn, a row deep, under them).
  const cover = set.painted && (set.late || fadeIn(set.at) >= 1) ? (set.sky ? 0 : farCoverTop(set.far, set.sky, vh, ps, yo * 0.3)) : vh;
  const skyTo = warming || Math.round(cover * devScale(ctx)) <= 0 ? 0 : Math.min(vh, Math.ceil(cover) + 1);
  if (skyTo >= vh) renderSky(ctx, world, vw, vh, time, camX);
  else if (skyTo > 0) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, vw, skyTo);
    ctx.clip();
    renderSky(ctx, world, vw, vh, time, camX);
    ctx.restore();
  }
  // the polish pass (prototype, off by default): per-stage layer shifts/flips, wind, mist and light shafts
  const rig = polishEnabled() && polishTier() < 2 ? rigFor(look, world, getSceneSeed()) : null;
  const to = (layer: LayerName): TileOpt | undefined => (rig ? { layer, rig, time, sway: !lite && polishTier() < 1 } : undefined);
  const live = !lite && !set.hazed;
  if (set.painted) {
    // (strips that decoded a moment ago, after the stage was already on screen, fade in over the stand-in sky: VI-3)
    const fa = set.late ? 1 : fadeIn(set.at);
    // (a far strip with no painted sky grows a little as the view climbs, farScale: it is fitted once at the most it grows to)
    const farMax = 0.3 * 30 * ps;
    const rv = revealK > 0.01 && revealStrips ? revealStrips : null;
    const rk = rv ? revealK : 0;
    // high in the trees the middle and near strips fade over to the canopy ones (setCanopy: 1-8's branch, the top of 1-4's climb)
    // (nor on a level with a light row: its own trees go on up, and the canopy's strips, 33 MB, would be asked for and never drawn)
    const cano = canopyK > 0.01 && !set.waiting && light?.world !== world ? canopyFor(world, canopyAsked) : null;
    const k = cano ? canopyK * fadeIn(cano.at) : 0;
    // (upright: a middle strip's trunks on to the top of the view; the room over it at its lowest, so the climb's slide never makes a new fit)
    const upOf = (stem: string, q: PaintedSet): StripUp | null => {
      const seam = W5_SEAMS[stem]?.mid, room = stripTop('mid', vh, ps, 24 * ps).top;
      return seam?.up && room > 0 ? { at: seam.up, room, rise: q.midup && seam.rise ? { img: q.midup, row: seam.rise } : null } : null;
    };
    const strips = () => {
      // (the stand-in sky is a plain gradient: it still fills the whole view, at the view's own scale)
      if (fa < 1) drawStrip(ctx, waitingSky(look, world), 'far', 0.05, camX, vw, vh, s, yo * 0.3);
      ctx.globalAlpha = fa;
      drawStrip(ctx, set.far, 'far', 0.05, camX, vw, vh, farScale(set.sky, vh, ps, yo * 0.3), yo * 0.3 + sunkBy('far') * vh, set.sky ?? null, farScale(set.sky, vh, ps, farMax));
      if (rv) {
        ctx.globalAlpha = rk;
        drawStrip(ctx, rv.far, 'far', 0.05, camX, vw, vh, farScale(rv.sky, vh, ps, yo * 0.3), yo * 0.3, rv.sky, farScale(rv.sky, vh, ps, farMax));
        ctx.globalAlpha = 1;
      }
      if (k < 0.99 && rk < 0.99) {
        ctx.globalAlpha = (1 - k) * fa * (1 - rk);
        // (a lit level's strips that came late, fading in: with their trunks' tops)
        const of = light && light.world === world && bakeScale >= 1 ? [light.pair.a, light.pair.b].find((id) => setNamed(id)?.mid === set.mid) : undefined;
        stripUp = of ? upOf(of, setNamed(of)!) : null;
        drawStrip(ctx, set.mid, 'mid', 0.2, camX, vw, vh, ps, yo * 0.8 + sunkBy('mid') * vh);
        stripUp = null;
        // (in an hour of its own the near strip goes down into the hour's dark water: high up, its last rows stood under it as a smeared bar, skyHours.ts)
        stripDeep = !!skyHour();
        if (set.near) drawStrip(ctx, set.near, 'near', 0.42, camX, vw, vh, grown(world, 'near', ps), yo + sunkBy('near') * vh);
        if (set.near && stripDeep && stripMode !== 'plan') layFarLights(ctx, set.near, camX, vw, vh, grown(world, 'near', ps), yo);
        stripDeep = false;
        ctx.globalAlpha = 1;
      }
      if (cano && k > 0.01 && rk < 0.99) {
        ctx.globalAlpha = k * fa * (1 - rk);
        drawStrip(ctx, cano.mid, 'mid', 0.2, camX, vw, vh, ps, yo * 0.8);
        drawStrip(ctx, cano.near, 'near', 0.42, camX, vw, vh, ps, yo);
        ctx.globalAlpha = 1;
      }
      if (rv) {
        ctx.globalAlpha = rk;
        drawStrip(ctx, rv.mid, 'mid', 0.2, camX, vw, vh, ps, yo * 0.8);
        if (rv.near) drawStrip(ctx, rv.near, 'near', 0.42, camX, vw, vh, ps, yo);
        ctx.globalAlpha = 1;
      }
    };
    // (ENG-LIGHT: a level whose light passes by his x: each set's strips in their own grade, one layer passing at a time, w5LightRow.ts PASS)
    const lt = light && light.world === world && bakeScale >= 1 && !set.waiting && fa >= 1 ? light : null;
    const ltA = lt ? setNamed(lt.pair.a) : null, ltB = lt && (lt.pair.rise ? lt.pair.xB !== null : lt.pair.b !== lt.pair.a) ? setNamed(lt.pair.b) : null;
    const gradeOf = (g?: string) => g ?? rgba(look.grade[0], look.grade[1]);
    // (up a climb: how far each strip has sunk under him, once the tops of the forest are in to stand in its place)
    const high = lt && climb && highReady() ? highOf(climb, camY, vw, vh, ps) : null;
    const banked = (of: 'far' | 'mid') => layHaze(ctx, of, hazeFrom(of, vh, ps, of === 'far' ? yo * 0.3 + (high?.far ?? 0) : yo * 0.8), ps, camX, vw, vh, 1 - (high?.k ?? 0), time);
    // (up over the forest its tops lay bare under the boughs, a level band like a floor: a bank of the same haze stands among them, only their crowns out of it.
    //  Not where the great trees stand on in them: there they are the forest's own)
    const toppedAt = high && !high.trees && haze ? highTop(high, vh) + HAZE.tops * vh : Infinity;
    const topped = () => { if (high && toppedAt < Infinity) layHaze(ctx, 'mid', toppedAt, ps, camX, vw, vh, high.k, time); };
    // (and none of the tops is drawn where it hides them)
    const topsStop = () => (high && high.k === 1 ? Math.min(backdropStop, toppedAt + 1) : backdropStop);
    const lightStrip = (q: PaintedSet, part: 'far' | 'mid' | 'near', alpha: number) => {
      if (high && part !== 'far' && stripMode !== 'plan' && !(part === 'mid' && high.trees)) alpha *= 1 - high.k;
      const im = q[part];
      if (!im || alpha <= 0.004) return;
      ctx.globalAlpha = alpha;
      stripLit = true;
      const whole = fitGrade;
      fitGrade = partGrade(part, whole);
      if (part === 'far') {
        // (none of it where the tops of the forest hide it)
        const stop = backdropStop;
        if (high) backdropStop = Math.min(stop, highCover('back', high, vh, ps));
        if (haze && !(high && high.k > 0)) backdropStop = Math.min(backdropStop, hazeFrom('far', vh, ps, yo * 0.3 + (high?.far ?? 0)) + 1);
        drawStrip(ctx, im, 'far', 0.05, camX, vw, vh, farScale(q.sky, vh, ps, yo * 0.3), yo * 0.3 + (high?.far ?? 0), q.sky, farScale(q.sky, vh, ps, farMax));
        backdropStop = stop;
      }
      else if (part === 'mid') {
        stripUp = upOf(q === ltA ? lt!.pair.a : lt!.pair.b, q);
        // (nor of the trees where the tops of the forest hide them)
        const stop = backdropStop;
        if (high?.trees) backdropStop = Math.min(stop, highCover('back', high, vh, ps));
        if (haze && !(high && high.k > 0)) backdropStop = Math.min(backdropStop, hazeFrom('mid', vh, ps, yo * 0.8) + 1);
        drawStrip(ctx, im, 'mid', 0.2, camX, vw, vh, ps, yo * 0.8);
        backdropStop = stop;
        stripUp = null;
      } else {
        stripDeep = true;
        drawStrip(ctx, im, 'near', 0.42, camX, vw, vh, grown(world, 'near', ps), yo + (high?.near ?? 0));
        if (stripMode !== 'plan') layFarLights(ctx, im, camX, vw, vh, grown(world, 'near', ps), yo + (high?.near ?? 0));
        stripDeep = false;
      }
      fitGrade = whole;
      stripLit = false;
      ctx.globalAlpha = 1;
    };
    if (lt && (ltA || ltB)) {
      const planned = (q: PaintedSet, grade: string): StripMode => {
        planMissing = planNoOld = false;
        fitGrade = grade;
        for (const part of ['far', 'mid', 'near'] as const) lightStrip(q, part, 1);
        return !planMissing ? 'fit' : !planNoOld ? 'old' : 'raw';
      };
      const gA = gradeOf(lt.pair.gradeA), gB = gradeOf(lt.pair.gradeB);
      stripMode = 'plan';
      // (one fit a frame at most; a set not in view yet, a slice of one every FIT_EVERY frames)
      const plan = (q: PaintedSet, g: string): StripMode => {
        const kept = fitBudget, has = lightFits(q, lt.pair.rise ? g : undefined), away = cutting || (!warming && !!ltA && !!ltB && !has), wait = away && !cutting && lt.n % FIT_EVERY > 0;
        if (wait) fitBudget = 0;
        // (nor a set in view with a fit of another size to show meanwhile: the phone turned, or the picture's quality stepped)
        fitSliced = cutting || (!warming && (away || has));
        fitAway = away;
        if (away) sendFor(q, lt.pair.rise ? g : undefined);
        const m = planned(q, g);
        fitSliced = fitAway = false;
        if (wait) fitBudget = kept;
        return m;
      };
      fitBudget = warming && !cutting ? Infinity : 1;
      const mA = ltA ? plan(ltA, gA) : 'raw', mB = ltB ? plan(ltB, gB) : 'raw';
      stripMode = 'raw';
      if (warming) return;
      // (every fit of a set is cut: its unpacked copies go, but for those the other light still needs. Under the title card the lighter picture steps' are
      //  still to come: stageReady.ts)
      if (!going) for (const [q, m, other, mo] of [[ltA, mA, ltB, mB], [ltB, mB, ltA, mA]] as const) if (q && m === 'fit') letSetGo(q, mo === 'fit' ? null : other);
      if (lt.pair.rise) {
        // (BY HEIGHT: the same trees twice, so each strip of the second mood comes in over the first's own, column on column: no ghosts)
        const one = !ltB || (ltA && (mB === 'raw' || (ltA === ltB && gA === gB))) ? 0 : !ltA || mA === 'raw' ? 1 : null;
        for (const part of ['far', 'mid', 'near'] as const) {
          const t = one ?? (lt.pair.even ? hourPart(part, lt.k) : risePart(part, lt.k));
          for (const [q, g, m, alpha] of [[ltA, gA, mA, t < 1 ? 1 : 0], [ltB, gB, mB, t]] as const) {
            if (!q || alpha <= 0) continue;
            fitGrade = g;
            stripMode = m;
            const stem = q === ltA ? lt.pair.a : lt.pair.b;
            for (const span of part === 'mid' && q.mid && lt.pair.clear?.length ? glades(lt.pair.clear, W5_SEAMS[stem].mid.from, camX, vw, vh, tileW(q.mid) * ps * STRIP_FIT.mid.k) : [null]) {
              stripSpan = span;
              // (drawn the raw way for a moment, before its fit is made: the same columns, cut)
              if (span && m === 'raw') { ctx.save(); ctx.beginPath(); ctx.rect(Math.max(0, span.from), 0, Math.min(vw, span.to) - Math.max(0, span.from), vh); ctx.clip(); }
              lightStrip(q, part, alpha);
              if (span && m === 'raw') ctx.restore();
            }
            stripSpan = null;
            stripMode = 'raw';
          }
          if (part !== 'near') banked(part);
        }
        if (one !== null && (one ? mB : mA) === 'raw') {
          ctx.fillStyle = plainGrade(one ? gB : gA);
          ctx.fillRect(0, 0, vw, vh);
        }
        if (high && high.k > 0) { const m = lightSeen(); if (m) drawHigh(ctx, high, camX, vw, vh, ps, devScale(ctx), { ...m, k: risePart('far', m.k) }, topsStop()); topped(); }
        plainSky(ctx, look, set, camX, vw, vh, ps, yo * 0.3);
        mistDrift(ctx, look, vw, vh, time);
        lanePool(ctx, look, world, vw, vh, true);
        return;
      }
      // (a set with no fit yet is not passed to: setLightBackdrop holds the passage; alone on screen it is drawn the raw way, as below)
      const one = !ltB || (ltA && mB === 'raw') ? ltA! : !ltA || mA === 'raw' ? ltB : null;
      const lay = (q: PaintedSet, part: 'far' | 'mid' | 'near', alpha: number, span: StripSpan | null) => {
        fitGrade = q === ltA ? gA : gB;
        stripMode = q === ltA ? mA : mB;
        stripSpan = span;
        lightStrip(q, part, alpha);
        stripSpan = null;
        stripMode = 'raw';
      };
      const far = one ? (one === ltA ? 0 : 1) : passPart('far', lt.k);
      if (far < 1) lay(ltA!, 'far', 1, null);
      if (far > 0) lay(ltB!, 'far', far, null);
      banked('far');
      // (the trees and the near strip change at a place: the new forest, its first tree passing him at its stop, in front of the old one's end)
      for (const part of ['mid', 'near'] as const) {
        if (part === 'near') banked('mid');
        const par = travel[part];
        const pitch = (q: PaintedSet) => tileW(q[part]!) * (part === 'near' ? grown(world, 'near', ps) : ps) * STRIP_FIT[part].k;
        // (a strip's first copy starts here in the view: a stop's forest is laid from its own first tree)
        const cover = (x: number) => seamAt(x, camX, vw, par);
        const origin = (q: PaintedSet, stem: string, x: number | null) => (x === null ? -camX * par : cover(x) - W5_SEAMS[stem][part].cover * pitch(q));
        const { a, b, xA, xB } = lt.pair;
        if (one || xB === null || !ltA![part] || !ltB![part]) {
          const q = one ?? ltA!;
          lay(q, part, 1, { origin: q === ltA ? origin(q, a, xA) : origin(q, b, xB), from: -Infinity, to: Infinity });
          continue;
        }
        const seam = W5_SEAMS[b][part], low = W5_SEAMS[a][part].low, pA = pitch(ltA!), pB = pitch(ltB!);
        const from = cover(xB) - (((seam.cover - seam.from) % 1) + 1) % 1 * pB;
        const oA = origin(ltA!, a, xA);
        let to = cover(xB);
        if (low) {
          // (on behind the new moss to where the old near strip is low)
          const at = ((((to - oA) / pA) % 1) + 1) % 1;
          if (at < low[0]) to += (low[0] - at) * pA;
          else if (at > low[1]) to += (1 + low[0] - at) * pA;
        }
        if (to > 0) lay(ltA!, part, 1, { origin: oA, from: -Infinity, to });
        if (from < vw) lay(ltB!, part, 1, { origin: origin(ltB!, b, xB), from, to: Infinity, at: seam.from });
      }
      if (one && (one === ltA ? mA : mB) === 'raw') {
        ctx.fillStyle = one === ltA ? gA : gB;
        ctx.fillRect(0, 0, vw, vh);
      }
      if (high && high.k > 0) { const m = lightSeen(); if (m) drawHigh(ctx, high, camX, vw, vh, ps, devScale(ctx), { ...m, k: far }, topsStop()); topped(); }
      plainSky(ctx, look, set, camX, vw, vh, ps, yo * 0.3);
      mistDrift(ctx, look, vw, vh, time);
      lanePool(ctx, look, world, vw, vh, true);
      return;
    }
    // In gameplay the strips are stamped from fits with the grade baked in (stripMode). Not while the set fades in over the stand-in sky
    // or the 6-8 reveal fades the grade: those frames draw the full-size strips and the grade live, as before.
    let mode: StripMode = 'raw';
    if (bakeScale >= 1 && fa >= 1 && !rv && !set.waiting) {
      fitGrade = rgba(look.grade[0], look.grade[1]);
      stripMode = 'plan';
      fitBudget = warming && !cutting ? Infinity : 1;
      planMissing = false;
      planNoOld = false;
      fitSliced = fitAway = cutting;
      strips();
      fitSliced = fitAway = false;
      mode = !planMissing ? 'fit' : !planNoOld ? 'old' : 'raw';
    }
    if (warming) {
      stripMode = 'raw';
      return;
    }
    stripMode = mode;
    strips();
    stripMode = 'raw';
    if (mode === 'raw') {
      ctx.fillStyle = rgba(look.grade[0], look.grade[1] * (1 - rk));
      ctx.fillRect(0, 0, vw, vh);
    }
    if (rv) {
      // golden light from the low sun over the ruins
      ctx.globalAlpha = rk;
      ctx.fillStyle = goldLight(ctx, vh);
      ctx.fillRect(0, 0, vw, vh);
      ctx.globalAlpha = 1;
    }
    plainSky(ctx, look, set, camX, vw, vh, ps, yo * 0.3);
    mistDrift(ctx, look, vw, vh, time);
    lanePool(ctx, look, world, vw, vh);
    return;
  }
  drawTile(ctx, set.far, 0.05, camX, vw, vh, s, yo * 0.3, 1, to('far'));
  if (live) veil(ctx, look.haze, HAZE_FAR, vw, vh);
  if (set.hills) drawTile(ctx, set.hills, 0.12, camX, vw, vh, s, yo * 0.5, 1, to('hills'));
  if (live) veil(ctx, look.haze, HAZE_HILLS, vw, vh);
  drawTile(ctx, set.mid, 0.26, camX, vw, vh, s, yo * 0.8, 1, to('mid'));
  if (live) veil(ctx, look.haze, HAZE_MID, vw, vh);
  if (set.near) drawTile(ctx, set.near, 0.5, camX, vw, vh, s, yo, 1, to('near'));
  if (rig && !lite) polishBack(ctx, look, rig, world, camX, vw, vh, time);
  if (RICH_MID(look, world) && !set.painted) renderLifeBack(ctx, look, world, camX, vw, vh, time, lite);
  // colour grade pulls every layer into one mood
  // plain alpha tint (blend modes force a full-canvas flush on software/mobile GPUs)
  ctx.fillStyle = rgba(look.grade[0], look.grade[1]);
  ctx.fillRect(0, 0, vw, vh);
  mistDrift(ctx, look, vw, vh, time);
  lanePool(ctx, look, world, vw, vh);
}

/** the screen-edge darkening: clear out to `inner` x the view's height from its middle, `a` strong at `outer` x its width (a ramp between) */
const VIG = { inner: 0.55, outer: 0.78, a: 0.3, tall: [0.38, 0.62], edgeTall: 0.22 } as const;
/** its two rings (px of the view). On a tall view the two cross (the inner goes by the height, the outer by the width) and the shade is inside out: whole over the middle, where
 *  he stands, and none in the corners, so upright a stage was a third duller than sideways (World 6's honey hour: the lead, 12-23). In a stage with an hour of its own
 *  (skyHours.ts), and in one drawn lean (lean.ts: World 7's new ones, 12-24), a tall view has `tall`, shares of its height: clear in the middle, its top and foot a little dark. (Every other stage as it is, till the lead says) */
const vigRings = (vw: number, vh: number): [number, number] => {
  const r0 = vh * VIG.inner, r1 = vw * VIG.outer;
  return r0 >= r1 && (skyHour() || isLean()) ? [vh * VIG.tall[0], vh * VIG.tall[1]] : [r0, r1];
};
/** how strong the vignette is at (x, y) of a vw x vh view, 0..VIG.a: the painted picture's own ramp, as a number */
export function vignetteAlpha(x: number, y: number, vw: number, vh: number): number {
  const r = Math.hypot(x - vw / 2, y - vh / 2), [r0, r1] = vigRings(vw, vh);
  const t = r1 === r0 ? (r >= r0 ? 1 : 0) : (r - r0) / (r1 - r0);
  return VIG.a * Math.min(1, Math.max(0, t));
}
/** which overlay weather a frame's vignette may be laid OVER (takeVignette): only the glow motes, which are added light, so a mote drawn
 *  1 / (1 - vignette) brighter under the vignette is exactly the mote drawn over it (liftUnderVignette). Rain, mist, embers and a
 *  storm are painted over the vignette, and a frame with them keeps the vignette where it was */
const liftable = (w: Weather): boolean => w === 'spores' || w === 'fireflies';
/**
 * Is the vignette of a vw x vh view clear in its middle and dark only toward its edges (its inner ring inside its outer one: a wide view)?
 * On a tall view the rings cross and the picture is at full strength over the middle: a mote there would need lifting by 1 / 0.7, and a
 * bright mote's core cannot be lifted (added light stops at white), so it came out a third dimmer; such a view keeps its vignette where it
 * was. On a wide view the motes in the middle are not lifted at all, and one at the very edge by a sixth at most.
 * (`tall` is clear in the middle too, and 0.21 in its corners: over the 0.2 by a hair, 6-9 upright paid for two full-screen pictures every frame, 12-23.)
 */
export const edgeVignette = (vw: number, vh: number): boolean => vigRings(vw, vh)[0] < vigRings(vw, vh)[1] && vignetteAlpha(0, 0, vw, vh) <= (skyHour() || isLean() ? VIG.edgeTall : 0.2);
/**
 * An added-light mote of strength `a` at (x, y), on a frame whose vignette lies over it: the strength to draw it at so it is as bright
 * as when it was drawn over the vignette, a / (1 - vignette there). Over 1 it is drawn twice, 1 and the rest (added light sums).
 */
export function liftUnderVignette(a: number, x: number, y: number, vw: number, vh: number): number {
  return a / (1 - vignetteAlpha(x, y, vw, vh));
}
/** the circle (px of the view) the vignette is quite clear in, for the veil that carries it (zoneArt.ts drawDarkness `even`) */
export const vignetteRing = (vw: number, vh: number): { x: number; y: number; r: number } => ({ x: vw / 2, y: vh / 2, r: vigRings(vw, vh)[0] < vigRings(vw, vh)[1] ? vigRings(vw, vh)[0] : 0 });
let vigPic: HTMLCanvasElement | null = null;
let vigKey = '';
const vigView = newStillView();
/** the screen-edge darkening's picture for a view: painted once into a small canvas (smooth, so it needs no detail), to be stretched over it */
function vignettePic(col: string, viewW: number, viewH: number): HTMLCanvasElement | null {
  // (in shares of the view: kept while the camera opens wider or comes back, stillView.ts)
  const { vw, vh } = stillView(vigView, viewW, viewH);
  const [r0, r1] = vigRings(vw, vh), key = `${col}|${Math.round(vw)}x${Math.round(vh)}${r0 === vh * VIG.inner ? '' : ' tall'}`;
  const bw = Math.max(16, Math.round(vw / 8));
  const bh = Math.max(16, Math.round(vh / 8));
  if (!vigPic) vigPic = document.createElement('canvas');
  if (key !== vigKey) {
    vigPic.width = bw;
    vigPic.height = bh;
    const g = vigPic.getContext('2d');
    if (!g) return null;
    g.clearRect(0, 0, bw, bh);
    // the same gradient as before, in the small canvas's own units
    const k = bw / vw;
    const vg = g.createRadialGradient(bw / 2, bh / 2, r0 * k, bw / 2, bh / 2, r1 * k);
    vg.addColorStop(0, 'rgba(0,0,0,0)');
    vg.addColorStop(1, rgba(col, VIG.a));
    g.fillStyle = vg;
    g.fillRect(0, 0, bw, bh);
    vigKey = key;
  }
  return vigPic;
}
const vignetteCol = (world: number): string => darken(lookFor(world).sky[0], 0.6);
/** the frame's vignette was taken (takeVignette): the next renderOverlay leaves it out, once, and lifts its glow motes */
let vignetteTaken = false;
/** (ENG-W6HERD: a piece whose stage has no dark edge, StagePiece.evenLight) */
let vignetteOff = false;
export const setVignetteOff = (off: boolean): void => { vignetteOff = off; };
/**
 * TAKE a world's screen-edge darkening for this frame, as the picture to stretch over a vw x vh view: the frame's dark veil carries it
 * under itself (zoneArt.ts drawDarkness `under`), and the next renderOverlay does not draw it. The same picture renderOverlay
 * stretches. The overlay's weather is drawn between the two, so the vignette now lies over it: its glow motes are lifted to stay as
 * bright (liftUnderVignette). null, and nothing taken (renderOverlay draws it as always): no canvas; a world whose overlay weather is
 * not glow motes (`liftable`); or a view whose vignette is not clear in its middle (`edgeVignette`).
 */
export function takeVignette(world: number, vw: number, vh: number): HTMLCanvasElement | null {
  const pic = typeof document === 'undefined' || !liftable(lookFor(world).weather) || !edgeVignette(vw, vh) ? null : vignettePic(vignetteCol(world), vw, vh);
  vignetteTaken = !!pic;
  return pic;
}
/**
 * TAKE it for a layer laid STRAIGHT after renderOverlay, nothing between the two (World 5's light, w5LightLook.ts drawLightRow): the layer is
 * baked over it and both are stretched as one picture, the same pixels for one full-screen draw where there were two. null, and nothing taken:
 * no canvas, or a world whose overlay draws weather after the vignette.
 */
export function takeVignetteUnder(world: number, vw: number, vh: number): { pic: HTMLCanvasElement; key: string } | null {
  const pic = typeof document === 'undefined' || !driftsBehind(world) ? null : vignettePic(vignetteCol(world), vw, vh);
  vignetteTaken = !!pic;
  return pic && { pic, key: vigKey };
}
/** the two parts of the vignette's picture (its own px) that have any shade in them, or null: no whole band through its middle is clear. Two of its px of clear are kept
 *  at each cut, so the smoothing finds the same there as in the whole picture */
export function vignetteClear(vw: number, vh: number, bw: number, bh: number): Array<[number, number, number, number]> | null {
  const r0 = vigRings(vw, vh)[0], up = r0 > vw / 2 ? Math.sqrt(r0 * r0 - (vw * vw) / 4) : 0, out = r0 > vh / 2 ? Math.sqrt(r0 * r0 - (vh * vh) / 4) : 0;
  if (vigRings(vw, vh)[1] <= r0) return null;
  if (up / vh >= out / vw) { const a = Math.ceil(bh / 2 - (up * bh) / vh) + 2, b = bh - a; return b - a > 4 ? [[0, 0, bw, a], [0, b, bw, a]] : null; }
  const a = Math.ceil(bw / 2 - (out * bw) / vw) + 2, b = bw - a;
  return b - a > 4 ? [[0, 0, a, bh], [b, 0, a, bh]] : null;
}
/** the screen-edge darkening, stretched over the view */
function drawVignette(ctx: CanvasRenderingContext2D, col: string, vw: number, vh: number) {
  const pic = vignettePic(col, vw, vh);
  if (!pic) return;
  const prev = ctx.imageSmoothingEnabled;
  const prevQ = ctx.imageSmoothingQuality;
  ctx.imageSmoothingEnabled = true;
  // plain smoothing: the picture is one soft gradient, and the high-quality filter cost a full-screen pass of its own (PF-1)
  ctx.imageSmoothingQuality = 'low';
  // (in an hour of its own, and drawn lean, the middle of it is quite clear, side to side upright, top to foot sideways: only what lies past it is stamped. Every other stage as ever, whole)
  const clear = skyHour() || isLean() ? vignetteClear(vw, vh, pic.width, pic.height) : null;
  if (!clear) ctx.drawImage(pic, 0, 0, pic.width, pic.height, 0, 0, vw, vh);
  else for (const [x, y, w, h] of clear) ctx.drawImage(pic, x, y, w, h, (x * vw) / pic.width, (y * vh) / pic.height, (w * vw) / pic.width, (h * vh) / pic.height);
  ctx.imageSmoothingQuality = prevQ;
  ctx.imageSmoothingEnabled = prev;
}

/**
 * The drifting things that are THINGS (falling petals, falling leaves: Worlds 1, 2, 5, 7) as opposed to the air itself (rain, mist,
 * motes of light). They drift in the air between the backdrop and the stage: the game draws them right after the backdrop
 * (renderDrift), so the ground, its soil and the water hide one that drifts below the ground line. Drawn over the playfield (the old
 * way) they fell through the soil band, which reads as petals in the dirt (BUILD-24c: the pink specks under 2-4's rivers, upright).
 */
/** the share of the frame tile, from the top, its hanging leaves stay inside (buildFront: they hang from y -50 to under 200 of 720; the
 *  low clumps stand from about 600 down): what an upright screen keeps of it (renderOverlay `foot`) */
export const FRAME_HANG_H = 0.5;

export const driftsBehind = (world: number): boolean => { const w = lookFor(world).weather; return w === 'petals' || w === 'leaves'; };

/** the falling petals or leaves of a world, drawn behind the playfield (call after the backdrop, before the stage); none for other weather */
export function renderDrift(ctx: CanvasRenderingContext2D, world: number, camX: number, vw: number, vh: number, time: number, lite = false) {
  if (driftsBehind(world)) renderWeather(ctx, lookFor(world), world, camX, vw, vh, time, lite);
  // (an hour it rains in, skyHours.ts: 7-4's, over the court while he is in the halls)
  const rain = hourShown()?.rain;
  if (rain) rainDrops(ctx, getMotes(world, lite ? rain >> 1 : rain), rainStreak('230,244,255'), false, camX, vw, vh, time);
}

/**
 * Frame leaves + vignette + weather — drawn over the playfield. `drift` false: the falling petals or leaves were drawn behind the
 * playfield already (renderDrift; the game does), so only the air's weather is drawn here. Menus and story scenes have no ground in
 * front, and keep them here.
 */
export function renderOverlay(ctx: CanvasRenderingContext2D, world: number, camX: number, vw: number, vh: number, time: number, lite = false, drift = true, foot = true, /** the leaf strands that sway from the screen's top edge (life.ts): code-drawn; a story picture hangs none */ strands = true) {
  const look = lookFor(world);
  const set = ensure(world);
  const s = vh / H;
  const rig = polishEnabled() && polishTier() < 2 ? rigFor(look, world, getSceneSeed()) : null;
  // (`foot` false, on a stage: the frame's low clumps at the bottom edge are left out and its hanging leaves kept (the top of the tile).
  // Every foot clump is CODE-DRAWN (envKit.ts paintFrontClump: reed strokes, flora.ts fernFrond, rock polygons; artKit.ts drawBananaLeaf),
  // and on a stage the screen's bottom edge is soil: World 2's reeds read as grass growing underground, upright most of all (BUILD-24c;
  // the lead's ruling 2:03 PM ET 11-19: no code-drawn foot clump on a stage, either way up). A painted backdrop's frame is clumps only
  // (buildFront hangs = false), so it draws nothing on a stage. Menus and story scenes keep the clumps.)
  if (foot || !set.painted) {
    if (!foot) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, vw, vh * FRAME_HANG_H);
      ctx.clip();
    }
    drawTile(ctx, set.front, 1.25, camX, vw, vh, s, 0, 0.96, rig ? { layer: 'front', rig, time, sway: !lite && polishTier() < 1 } : undefined);
    if (!foot) ctx.restore();
  }
  if (strands && RICH_MID(look, world) && !BARE_SKY.has(stageBackdropStem(backdropStage() ?? '') ?? '')) renderLifeFront(ctx, look, world, camX, vw, vh, time);
  if (rig && !lite) polishFront(ctx, rig, world, camX, vw, vh, time);
  // the dark edge vignette stays on at every quality (it is one small cached picture stretched over the screen): dropping it at lower
  // quality made the whole picture suddenly lighter when the quality governor stepped down
  // (taken, takeVignette: a frame the dark veil is drawn over. The veil carries the vignette under it in its own small canvas: two soft
  // pictures each stretched over the whole screen were two full-screen draws a frame, a dark stage's dearest pair)
  const taken = vignetteTaken;
  vignetteTaken = false;
  if (!taken && !vignetteOff) drawVignette(ctx, vignetteCol(world), vw, vh);
  renderOverlayWeather(ctx, world, camX, vw, vh, time, lite, drift, taken);
}

/** the overlay's weather: the air's always, and the falling petals or leaves only when `drift` (renderOverlay's last step) */
export function renderOverlayWeather(ctx: CanvasRenderingContext2D, world: number, camX: number, vw: number, vh: number, time: number, lite: boolean, drift: boolean, underVignette = false) {
  if (drift || !driftsBehind(world)) renderWeather(ctx, lookFor(world), world, camX, vw, vh, time, lite, underVignette);
}

// ───────────────────────────── weather ─────────────────────────────

interface Mote { x: number; y: number; s: number; p: number; c: number }
const motes: Record<number, Mote[]> = {};
/** every world's motes are made once, at the most any weather asks for, and a world that wants fewer takes the first n of them */
const MOTES_MADE = 260;
function getMotes(world: number, n: number): Mote[] {
  if (!motes[world]) {
    const r = rng(world * 977);
    motes[world] = Array.from({ length: MOTES_MADE }, () => ({ x: r(), y: r(), s: 0.4 + r() * 0.9, p: r() * 6.28, c: (r() * 1000) | 0 }));
  }
  return motes[world].slice(0, n);
}

/**
 * How many drifting things each world's weather has. Worlds that stacked a lot of them on top of a busy backdrop (the glow orbs of
 * World 3, the petals of World 5, the leaves of World 1) carry fewer, bigger, calmer ones now; the quality governor halves them again.
 */
const WEATHER_COUNT: Record<number, number> = { 1: 8, 2: 7, 3: 14, 4: 0, 5: 7, 6: 14, 7: 9, 8: 12, 9: 38, 10: 150 };

/** where the hero is on screen (view units): the drifting things thin out around him so he never gets a petal or an orb over his face */
export function setWeatherAvoid(x: number, y: number) {
  setHeroScreen(x, y);
}

/** what the drifting glows stay over (ENG-SWIM: open water, the ground's top and the water's): the view y of it at a view x, or null for the
 *  whole view, as every other stage */
let weatherFloor: ((x: number) => number) | null = null;
export function setWeatherFloor(fn: ((x: number) => number) | null) {
  weatherFloor = fn;
}

/** a stage whose thunder is part of its play (hands.ts, ENG-W6LEAF): the sky's own flashes, which mean nothing, stay away, so a flash is always THE flash */
let thunderOwned = false;
export function setThunderOwned(on: boolean) {
  thunderOwned = on;
}

/** falling rain: each drop one soft streak (rainStreak), leaning with the wind */
function rainDrops(ctx: CanvasRenderingContext2D, drops: readonly Mote[], streak: HTMLCanvasElement, heavy: boolean, camX: number, vw: number, vh: number, time: number): void {
  const wrap01 = (v: number) => ((v % 1) + 1) % 1;
  ctx.save();
  const base = ctx.getTransform();
  for (const d of drops) {
    const sp = (heavy ? 1.7 : 1.1) * (0.7 + d.s * 0.7);
    const x = wrap01(d.x - time * 0.12 * sp + camX * 0.0001) * (vw + 80);
    const y = wrap01(d.y + time * sp * 0.9) * (vh + 40) - 20;
    const len = (heavy ? 30 : 22) * d.s;
    const mid = 0.4 + Math.min(1, Math.max(0, (d.s - 0.4) / 0.9)) * 0.9;
    ctx.globalAlpha = Math.min(1, 0.3 + mid * 0.45);
    ctx.setTransform(base);
    ctx.translate(x, y);
    ctx.rotate(0.27);
    ctx.drawImage(streak, -2 - mid, 0, 4 + mid * 2, len);
  }
  ctx.restore();
}

function renderWeather(ctx: CanvasRenderingContext2D, look: Look, world: number, camX: number, vw: number, vh: number, time: number, lite = false, underVignette = false) {
  const wrap01 = (v: number) => ((v % 1) + 1) % 1;
  const count = Math.max(0, Math.round((WEATHER_COUNT[world] ?? 10) * (lite ? 0.5 : 1)));
  if (count === 0) {
    // (a world with no drifting things still gets its mist and storms below)
    if (look.weather !== 'mist' && look.weather !== 'storm' && look.weather !== 'rain') return;
  }
  switch (look.weather) {
    case 'rain':
    case 'storm': {
      const heavy = look.weather === 'storm';
      const drops = getMotes(world, heavy ? count : Math.round(count * 0.6));
      // each drop one soft streak (rainStreak: tapered and feathered, so it reads as rain, not as a drawn line), leaning with the wind
      const streak = rainStreak(heavy ? '200,214,255' : '230,244,255');
      rainDrops(ctx, drops, streak, heavy, camX, vw, vh, time);
      if (heavy && thunderOwned) return; // (ENG-W6LEAF)
      if (heavy) {
        // lightning: two quick flashes every ~7s, with the painted bolt (bossFx.ts) forking down from the top
        const ph = time % 7.3;
        const f = ph < 0.12 ? 1 : ph > 0.28 && ph < 0.38 ? 0.7 : 0;
        if (f > 0) {
          ctx.fillStyle = `rgba(210,225,255,${0.4 * f})`;
          ctx.fillRect(0, 0, vw, vh);
          const r = rng(Math.floor(time / 7.3) + 5);
          const bh = vh * (0.5 + 0.15 * r());
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          drawFx(ctx, 'bolt', vw * (0.2 + r() * 0.6), 0, (bh * 140) / 572, { h: bh, ax: 0.5, ay: 0, alpha: f, flipX: r() > 0.5 });
          ctx.restore();
        }
      } else {
        const g = ctx.createLinearGradient(0, vh * 0.5, 0, vh);
        g.addColorStop(0, 'rgba(235,248,255,0)');
        g.addColorStop(1, 'rgba(235,248,255,0.28)');
        ctx.fillStyle = g;
        ctx.fillRect(0, vh * 0.5, vw, vh * 0.5);
      }
      break;
    }
    case 'fireflies':
    case 'spores': {
      if (look.weather === 'fireflies' && skyHour() && !skyHour()!.flies) break;
      const list = getMotes(world, count);
      // (each mote from the copy of its glow nearest its size on the screen: PERFORMANCE-RULES.md §8.1, glow.ts)
      const copies = glowCopies(look.glow ?? '#fff6a0'), k = devScale(ctx);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (const m of list) {
        const x = wrap01(m.x + Math.sin(time * 0.3 * m.s + m.p) * 0.04 - camX * 0.00018 * m.s) * vw;
        const yy = look.weather === 'spores' ? wrap01(m.y - time * 0.018 * m.s) : m.y * 0.7 + 0.25 + Math.sin(time * 0.5 * m.s + m.p) * 0.05;
        const y = yy * vh;
        const pulse = 0.45 + 0.55 * Math.sin(time * 2 * m.s + m.p);
        const R = (3.5 + m.s * 3.5) * (0.7 + pulse * 0.5);
        const a = 0.9 * pulse * laneClear(x, y, 0.1, 90) * (weatherFloor ? Math.max(0, Math.min(1, (weatherFloor(x) - 8 - y) / 26)) : 1);
        if (a < 0.02) continue;
        const pic = pickGlow(copies, R * 4.4 * k);
        // (a frame whose vignette lies over the motes, carried by the dark veil: each mote is lifted, so it is as bright as it was)
        if (underVignette) {
          const up = liftUnderVignette(a, x, y, vw, vh);
          ctx.globalAlpha = Math.min(1, up);
          ctx.drawImage(pic, x - R * 2.2, y - R * 2.2, R * 4.4, R * 4.4);
          if (up > 1.004) {
            ctx.globalAlpha = Math.min(1, up - 1);
            ctx.drawImage(pic, x - R * 2.2, y - R * 2.2, R * 4.4, R * 4.4);
          }
          continue;
        }
        ctx.globalAlpha = a;
        ctx.drawImage(pic, x - R * 2.2, y - R * 2.2, R * 4.4, R * 4.4);
      }
      ctx.restore();
      break;
    }
    case 'embers':
    case 'ash': {
      // (under a bare bright sky they are fewer, smaller and dimmer: there they stood out like the petals he comes for; ENG-W5H, the lead 12-29)
      const bare = BARE_SKY.has(stageBackdropStem(backdropStage() ?? '') ?? ''), list = getMotes(world, bare ? count >> 1 : count);
      // (each ember and its heart from the copy of its glow nearest its size on the screen: PERFORMANCE-RULES.md §8.1, glow.ts)
      const emberHot = glowCopies('#ffd070', 'fly'), emberWarm = glowCopies('#ff9a3c', 'fly'), emberCore = glowCopies('#fff4c8', 'fly'), k = devScale(ctx);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (const m of list) {
        const x = wrap01(m.x + Math.sin(time * 0.8 + m.p) * 0.03 + time * 0.012 - camX * 0.0002) * vw;
        const y = (1 - wrap01(m.y + time * 0.07 * m.s)) * vh;
        const a = Math.min(1, (1 - y / vh) * 1.6) * (0.4 + 0.6 * Math.abs(Math.sin(time * 3 + m.p))) * laneClear(x, y, 0.35, 70) * (bare ? 0.6 : 1);
        if (a < 0.02) continue;
        // a soft glowing ember (the pre-rendered glow the fireflies use: a hot core thinning out, no hard dot)
        const R = (1.4 + m.s * 2.2) * (bare ? 2.3 : 4.2);
        ctx.globalAlpha = a;
        ctx.drawImage(pickGlow(m.c % 2 ? emberHot : emberWarm, R * 2 * k), x - R, y - R, R * 2, R * 2);
        // (and its hot heart, so it reads as a spark against the bright sky as well as the dark rock)
        const r = R * 0.38;
        ctx.drawImage(pickGlow(emberCore, r * 2 * k), x - r, y - r, r * 2, r * 2);
      }
      ctx.restore();
      break;
    }
    case 'petals':
    case 'leaves': {
      // a calm drift: a handful of leaves or petals, never a snowstorm of them
      const list = getMotes(world, count);
      const cols = look.weather === 'petals' ? look.flora : look.leaves.map((c) => lighten(c, 0.2));
      for (const m of list) {
        const x = wrap01(m.x + Math.sin(time * 0.6 * m.s + m.p) * 0.05 + time * 0.02 - camX * 0.0003) * (vw + 60) - 30;
        const y = wrap01(m.y + time * 0.05 * m.s) * (vh + 40) - 20;
        const clear = laneClear(x, y, 0.18, 90);
        if (clear < 0.03) continue;
        // painted leaves for the leaf worlds, painted petals for Worlds 2 and 5 (petalSprites.ts)
        if (look.weather === 'leaves' && drawPaintedLeaf(ctx, world, m, x, y, time, vh / 720, clear)) continue;
        if (look.weather === 'petals') {
          drawPetal(ctx, m.c / 1000 + m.p, x, y, (12 + m.s * 9) * Math.max(0.8, vh / 720), time * m.s * 1.2 + m.p, Math.cos(time * m.s + m.p), 0.95 * clear, look.petals);
          continue;
        }
        // (the leaves' stand-in while their sheet loads, or with ?leaves=classic)
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(time * m.s * 1.2 + m.p);
        ctx.fillStyle = cols[m.c % cols.length];
        ctx.globalAlpha = 0.9 * clear;
        ctx.beginPath();
        ctx.ellipse(0, 0, 8 * m.s + 3, (3.5 + m.s * 2) * Math.abs(Math.cos(time * m.s + m.p)) + 1, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      break;
    }
    case 'mist':
      // (the mist drifts behind the playfield now, soft-edged: renderScenery mistDrift. Over it, its flat hard-edged ovals washed over
      // the ground, the cliffs and Pokey alike: testers, 4-3, 4-4 and 4-7, 2026-10-25)
      break;
  }
}

/** one rain drop's streak, made once per colour: tapered from nothing at its top to its foot, feathered at its sides */
const streaks = new Map<string, HTMLCanvasElement>();
function rainStreak(rgb: string): HTMLCanvasElement {
  let c = streaks.get(rgb);
  if (c) return c;
  c = document.createElement('canvas');
  c.width = 8;
  c.height = 64;
  const g = c.getContext('2d');
  if (g) {
    const d = g.createImageData(8, 64);
    for (let y = 0; y < 64; y++) {
      const v = Math.min(1, (y / 63) * 1.3) * Math.min(1, (63 - y) / 5);
      for (let x = 0; x < 8; x++) {
        const h = 1 - Math.abs(x - 3.5) / 4;
        const i = (y * 8 + x) * 4;
        const [r, gg, b] = rgb.split(',').map(Number);
        d.data[i] = r;
        d.data[i + 1] = gg;
        d.data[i + 2] = b;
        d.data[i + 3] = Math.round(255 * v * h * h);
      }
    }
    g.putImageData(d, 0, 0);
  }
  streaks.set(rgb, c);
  return c;
}

export { tone as _tone };
export type { Tone };
