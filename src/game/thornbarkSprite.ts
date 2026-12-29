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

/** the line of his back in the frame `idle`: over it stand the two war banners and the spikes of his shoulder, and once he is free they are gone */
const BACK: ReadonlyArray<readonly [number, number]> = [[-30, 134], [60, 133], [100, 130], [126, 121], [147, 105], [158, 98], [172, 92], [186, 87], [198, 82], [210, 79], [226, 79], [240, 81], [254, 78], [268, 70]];
const LEAF = { green: '#7ea35c', dark: '#3c5434', light: '#a9c47c' };
function leaf(ctx: CanvasRenderingContext2D, x: number, y: number, long: number, turn: number) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(turn); ctx.fillStyle = LEAF.green; ctx.strokeStyle = LEAF.dark; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(long * 0.45, -long * 0.42, long, 0); ctx.quadraticCurveTo(long * 0.45, long * 0.3, 0, 0); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = LEAF.light; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(long * 0.12, 0); ctx.lineTo(long * 0.8, -1); ctx.stroke(); ctx.restore();
}
/**
 * HE IS HIMSELF AGAIN (the lead, 12-26 and 12-29; W8-PITCH-2): the frame `idle` without his banners and spikes, lighter and in a warm light, his eyes shut and at peace, his mouth no longer pulled down, a sprig of leaves on his
 * head and green where the spikes were. A mend in code from our own paint, $0. False: his picture is not there yet
 */
export function freedThornbark(ctx: CanvasRenderingContext2D): boolean {
  const f = THORNBARK_FRAMES.idle, k = 0.5, at = () => { ctx.scale(k, k); ctx.translate(-f.ax, -f.ay); };
  ctx.save(); ctx.save(); at(); ctx.beginPath(); BACK.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.lineTo(430, 70); ctx.lineTo(430, 290); ctx.lineTo(-30, 290); ctx.closePath(); ctx.restore(); ctx.clip();
  const shown = thornbarkSprite.still(ctx, 'idle', 'rgba(255, 214, 140, 0.55)');
  if (shown) { ctx.shadowBlur = 0; ctx.shadowColor = 'transparent'; ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha *= 0.42; thornbarkSprite.still(ctx, 'idle', ''); }
  ctx.restore(); if (!shown) return false;
  ctx.save(); ctx.shadowBlur = 0; ctx.shadowColor = 'transparent'; at(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  // (his outline where they stood)
  ctx.strokeStyle = '#1b1312'; ctx.lineWidth = 3; ctx.beginPath(); BACK.slice(4, 12).forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke();
  for (const [x, y, rx, turn] of [[262.5, 119, 10.5, 0.16], [291.5, 119.5, 7, -0.12]] as const) {
    ctx.fillStyle = '#3a2e2c'; ctx.beginPath(); ctx.ellipse(x, y, rx, 6.6, turn, 0, 7); ctx.fill();
    ctx.strokeStyle = '#d9c8a2'; ctx.lineWidth = 1.7; ctx.beginPath(); ctx.ellipse(x, y - 1.6, rx * 0.62, 4, turn, 0.25, Math.PI - 0.25); ctx.stroke();
  }
  // (the brow above no longer bends down to the nose)
  ctx.strokeStyle = '#cbb896'; ctx.lineWidth = 3.4; ctx.beginPath(); ctx.moveTo(254, 112.5); ctx.quadraticCurveTo(263, 109.5, 272, 113.5); ctx.stroke();
  ctx.strokeStyle = '#241a19'; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(256, 131); ctx.quadraticCurveTo(259, 135.5, 266, 134.6); ctx.stroke(); ctx.beginPath(); ctx.moveTo(284, 134.4); ctx.quadraticCurveTo(289.5, 135, 292, 130.5); ctx.stroke();
  for (const [x, y, long, turn] of [[156, 100, 17, -2.3], [160, 98, 19, -1.2], [184, 88, 18, -1.9], [187, 88, 16, -0.7], [213, 80, 15, -1.5], [272, 83, 24, -2.1], [274, 83, 27, -1.1], [275, 84, 18, -0.2]] as const) leaf(ctx, x, y, long, turn);
  ctx.restore(); return true;
}
