/**
 * w39Art — 3-9's painted pieces for ENG-39B's creatures (the lead's Hugging Face cut, reference/art/hf39/cut on the lead branch at
 * e870edb0e, sizes.json there; catalog rows w3-39#<name>, reference/art/CATALOG-MASTER.csv): the pangolin mum, her ball, her pup, the blind
 * cave salamander and its home crack, every one facing right, drawn at its world size (`ART39`, world px) against Pokey's 89. Each is
 * baked ONCE to twice its drawn size (PERFORMANCE-RULES §8) the first time it is asked for; until it has loaded the caller draws its
 * code stand-in. Every pose the lead painted is here (no faceless ball: her rolling ball is ball-curl, never spun, the lead's call 12-12).
 */
const URLS: Record<string, string> = {
  'mum-stand': new URL('../assets/w3-39/mum-stand.webp', import.meta.url).href,
  'ball-curl': new URL('../assets/w3-39/ball-curl.webp', import.meta.url).href,
  'pup-stand': new URL('../assets/w3-39/pup-stand.webp', import.meta.url).href,
  'pup-curl': new URL('../assets/w3-39/pup-curl.webp', import.meta.url).href,
  'sal-walk': new URL('../assets/w3-39/sal-walk.webp', import.meta.url).href,
  crack: new URL('../assets/w3-39/crack.webp', import.meta.url).href,
  'mum-stride': new URL('../assets/w3-39/mum-stride.webp', import.meta.url).href,
  'mum-sniff': new URL('../assets/w3-39/mum-sniff.webp', import.meta.url).href,
  'mum-curl': new URL('../assets/w3-39/mum-curl.webp', import.meta.url).href,
  'sal-doze': new URL('../assets/w3-39/sal-doze.webp', import.meta.url).href,
  'crack-lit': new URL('../assets/w3-39/crack-lit.webp', import.meta.url).href,
};

/** each picture's drawn size (world px; sizes.json's world size, rounded) */
export const ART39: Record<string, { w: number; h: number }> = {
  'mum-stand': { w: 90, h: 36 },
  'ball-curl': { w: 36, h: 33 },
  // (the pup at twice its sizes.json size, ENG-CAM39 job 16: at 26 x 14 it stood 0.16 of Pokey's height, about 12 css px tall on an
  //  upright phone, and Matt could not find it on its bank for 10 minutes. 52 x 28 is 0.31 of him, a baby to the mum's 90 x 36; its
  //  file is 105 x 57, so the bake (twice the drawn size) stays sharp. Its pickup box does not change. Curled in his arms, 1.5 times
  //  (at twice it covered his face): it does not shrink to half when he picks it up)
  'pup-stand': { w: 52, h: 28 },
  'pup-curl': { w: 33, h: 24 },
  'sal-walk': { w: 71, h: 20 },
  crack: { w: 75, h: 108 },
  'mum-stride': { w: 90, h: 35.5 },
  'mum-sniff': { w: 36, h: 45 },
  'mum-curl': { w: 42, h: 38 },
  'sal-doze': { w: 41, h: 21.5 },
  'crack-lit': { w: 75, h: 108 },
};

/** every picture's address (the preload's 'w39' key, stagePreload.ts: loaded before the stage starts, so no stand-in shows) */
export const W39_URLS: readonly string[] = Object.values(URLS);
/**
 * the creature types whose BODY is drawn from these pictures, never from a sprite sheet (engine.ts drawEnemy -> pangolinArt.ts
 * drawPangolinMum -> draw39): sheetWarm.ts stageAnims names no sheet for them, and a stage that lays one asks for 'w39' instead
 */
export const W39_BODIES: ReadonlySet<string> = new Set(['pangolinMum']);

const baked = new Map<string, HTMLCanvasElement>();
const started = new Set<string>();

function warm(name: string): void {
  if (started.has(name) || !URLS[name] || typeof Image === 'undefined' || typeof document === 'undefined') return;
  started.add(name);
  const img = new Image();
  img.onload = () => {
    const { w, h } = ART39[name];
    const c = document.createElement('canvas');
    c.width = Math.round(w * 2);
    c.height = Math.round(h * 2);
    c.getContext('2d')?.drawImage(img, 0, 0, c.width, c.height);
    baked.set(name, c);
  };
  img.src = URLS[name];
}

/** start every picture loading (the preload's 'w39' key) */
export function warm39All(): void {
  for (const n of Object.keys(URLS)) warm(n);
}

/** is this pose painted and loaded (asking starts the load) */
export function has39(name: string): boolean {
  warm(name);
  return baked.has(name);
}

/**
 * Draw a piece with its FEET at (x, y) (its bottom middle; `mid`: its middle there instead, for a ball that spins round its middle),
 * facing `facing` (+1 right, as painted), turned `rot`, `scale` of its size. False when it is not painted or not loaded yet.
 */
export function draw39(ctx: CanvasRenderingContext2D, name: string, x: number, y: number, o: { facing?: number; rot?: number; scale?: number; alpha?: number; mid?: boolean } = {}): boolean {
  if (!has39(name)) return false;
  const c = baked.get(name)!;
  const { w, h } = ART39[name];
  const k = o.scale ?? 1;
  ctx.save();
  if (o.alpha !== undefined) ctx.globalAlpha *= o.alpha;
  ctx.translate(x, o.mid ? y : y - (h * k) / 2);
  if (o.rot) ctx.rotate(o.rot);
  if ((o.facing ?? 1) < 0) ctx.scale(-1, 1);
  ctx.drawImage(c, (-w * k) / 2, (-h * k) / 2, w * k, h * k);
  ctx.restore();
  return true;
}
