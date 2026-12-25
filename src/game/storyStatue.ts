/**
 * storyStatue — THE STATUE POKEY ASKS THE WAY (World 7's middle chapter; the lead, 12-24: he had been talking to empty ruins). 7-7's own standing stone, ART-W6's carving, moss for hair, its eyes shut: he meets it
 * there. It stands, and that is all it does: nothing in here moves with the time. Pure of the story's own code: it draws round (x, floor).
 */
import { loadSleepers, stoneStander } from './sleeperStone.ts';

/** how big at scale 1: upright near twice Pokey; sideways as tall as the picture is over the ground; its height and its face in its own px (from its foot: left, right, top, bottom) */
export const STATUE = { upright: 2.05, sideways: 1.6, tall: 246, face: [-30, 30, -248, -148] } as const;
export const statueK = (w: number): number => (w < 800 ? STATUE.upright : STATUE.sideways);
export const warmStatue = (): void => { loadSleepers(); };
export function drawStatue(ctx: CanvasRenderingContext2D, x: number, floor: number, k: number): void {
  if (!loadSleepers()) return;
  ctx.save(); ctx.translate(x, floor); ctx.scale(k, k);
  for (const [rx, ry, a] of [[56, 8, 0.28], [42, 5.5, 0.45]] as const) { ctx.fillStyle = `rgba(8,10,12,${a})`; ctx.beginPath(); ctx.ellipse(4, 0, rx, ry, 0, 0, 7); ctx.fill(); }
  // (dark behind its seams: against a bright sky the light came through under its chin)
  ctx.fillStyle = '#1d1a19'; ctx.fillRect(-26, 60 - STATUE.tall, 52, STATUE.tall - 62);
  ctx.imageSmoothingQuality = 'high'; stoneStander(ctx, 0, -STATUE.tall, 0);
  ctx.restore();
}
