/**
 * Painted Thornbark (the secret boss of Thornbark's Hollow, reached from stage 7-7): the corrupted guardian, a hulking dark sloth
 * with burning red eyes, a spiked rusted pauldron, a torn purple cape and a bone club. He replaces the old Pokey-rig puppet.
 * A switch like the other painted creatures: `?thornbark=sprite` / `?thornbark=classic`, `localStorage.sloth_thornbark = 'sprite'`,
 * DEFAULT_SPRITE_THORNBARK otherwise (the puppet draws while the atlas loads or when it is off).
 *
 * Poses follow the boss brain: the prowling idle and the three-pose march, the gallop for the shadow dash, the roar (with its
 * shockwave) for the thorn volley, the raised fists and the leap crouch for the slams and the big leap, the hook for the briar whip,
 * claw / knuckle / kick for the flurry, the crossed-arms guard when he is stunned, and the club-on-the-shoulder rest once he is freed.
 */
import { createPaintedBoss } from './paintedBoss.ts';
import { THORNBARK_FRAMES } from './thornbarkAtlasData.ts';

export const DEFAULT_SPRITE_THORNBARK = true;
const MARCH = ['march1', 'march2', 'march3', 'march2'];
/** world units travelled per full march cycle */
const STRIDE = 96;

export const thornbarkSprite = createPaintedBoss({
  param: 'thornbark',
  defaultOn: DEFAULT_SPRITE_THORNBARK,
  url: new URL('../assets/enemies/thornbark-atlas.webp', import.meta.url).href,
  frames: THORNBARK_FRAMES,
  k: 0.5,
  glow: 'rgba(167, 139, 250, 0.55)',
  pick: ({ b, br, m, moving, dist, time }) => {
    let name: string;
    const mv = br.move;
    if (br.state === 'dying') name = br.t < 0.7 ? 'block' : 'rest';
    else if (br.state === 'stun') name = 'block';
    else if (br.state === 'roar') name = 'roar';
    else if (br.state === 'tell') {
      if (mv === 'thornVolley') name = 'overhead';
      else if (mv === 'briarWhip') name = 'march2';
      else if (mv === 'rootBurst') name = 'leapprep';
      else if (mv === 'shadowDash') name = 'leapprep';
      else if (mv === 'clawFlurry') name = 'claw';
      else if (mv === 'mirrorStep') name = 'block';
      else if (mv === 'thornSlam') name = 'leapprep';
      else if (mv === 'thornRain') name = 'roar';
      else name = 'leapprep';
    } else if (br.state === 'act') {
      if (mv === 'thornVolley') name = 'roar';
      else if (mv === 'briarWhip') name = 'hook';
      else if (mv === 'rootBurst') name = 'overhead';
      else if (mv === 'shadowDash') name = Math.floor(time * 9) % 2 === 0 ? 'gallop1' : 'gallop2';
      else if (mv === 'clawFlurry') name = ['claw', 'knuckle', 'claw', 'kick'][Math.floor(br.t / 0.2) % 4];
      else if (mv === 'mirrorStep') name = 'claw';
      else if (mv === 'thornSlam') name = 'overhead';
      else if (mv === 'thornRain') name = 'roar';
      else name = m?.pose === 'slam' ? 'overhead' : 'roar';
    } else if (br.state === 'rec') name = mv === 'briarWhip' ? 'hook' : mv === 'thornSlam' || mv === 'rootBurst' ? 'knuckle' : mv === 'clawFlurry' ? 'kick' : 'idle';
    else if (moving) name = MARCH[Math.floor((dist / STRIDE) * MARCH.length) % MARCH.length];
    else name = 'idle';
    if (b.hitFlashTimer > 0.12 && (br.state === 'idle' || br.state === 'rec')) name = 'block';
    return name;
  },
});

const LEAF = { green: '#7ea35c', dark: '#3c5434', light: '#a9c47c' };
function leaf(ctx: CanvasRenderingContext2D, x: number, y: number, long: number, turn: number) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(turn); ctx.fillStyle = LEAF.green; ctx.strokeStyle = LEAF.dark; ctx.lineWidth = long * 0.07; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(long * 0.45, -long * 0.42, long, 0); ctx.quadraticCurveTo(long * 0.45, long * 0.3, 0, 0); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = LEAF.light; ctx.lineWidth = long * 0.05; ctx.beginPath(); ctx.moveTo(long * 0.12, 0); ctx.lineTo(long * 0.8, -1); ctx.stroke(); ctx.restore();
}
/** the old sloth he is: he sits, his eyes shut, his club laid down (our own paint, thorns cut off his back: tools/art/thornbark/free.py) */
const free = createPaintedBoss({ param: 'thornbarkfree', defaultOn: true, url: new URL('../assets/bosses/thornbark-free.webp', import.meta.url).href, frames: { sits: { x: 0, y: 0, w: 516, h: 520, ax: 246, ay: 512 } }, k: 0.25, glow: 'rgba(255, 214, 140, 0.55)', pick: () => 'sits' });
/** a story opens: his picture begins to load (49 KB) */
export const warmFreedThornbark = (): void => { free.active(); };
/** HE IS HIMSELF AGAIN (the lead, 12-26 and 12-29; W8-PITCH-2), with a sprig on his head where the thorns were; a little lighter than he is painted, for the story's veil. False: his picture is not there yet */
export function freedThornbark(ctx: CanvasRenderingContext2D): boolean {
  if (!free.still(ctx, 'sits')) return false;
  ctx.save(); ctx.shadowBlur = 0; ctx.shadowColor = 'transparent'; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha *= 0.35; free.still(ctx, 'sits', ''); ctx.restore();
  ctx.scale(0.25, 0.25); ctx.translate(-246, -512); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; for (const [x, y, long, turn] of [[338, 14, 44, -2.2], [342, 13, 50, -1.2], [345, 15, 34, -0.35], [150, 134, 34, -2.4], [156, 128, 36, -1.3], [104, 196, 30, -2.6], [108, 190, 30, -1.6]] as const) leaf(ctx, x, y, long, turn);
  ctx.restore(); return true;
}
