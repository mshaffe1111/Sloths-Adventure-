/**
 * pieces/grayPiece — A GRAY TOY: a stage laid `gray` (direct/lay.ts DirectLayout.gray) is drawn with no paint at all: one flat backdrop
 * with faint uprights (so his run shows), every plain floor a flat block, over whatever the world painted. For a toy that asks one
 * question about a rule: a painted ruin answers for it (World 7's own backdrop has a great sleeping face in it). It steps nothing.
 */
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import { drawLoosePetal } from '../chairArt.ts'; // (ENG-W6LIGHTS)
import { drawPlainFind, PLAIN_FINDS } from '../plainFindArt.ts';
import { drawThornGateArt } from '../stageArt.ts';
import type { Collectible } from '../types.ts'; // (ENG-W6LIGHTS)

const DAY = { back: '#d9d9de', upright: '#cdcdd3', stone: '#74747c', edge: '#55555c', top: '#8e8e97' };
/** (a night toy: dark enough that a light is a light; DIRECT-59) */
const NIGHT: typeof DAY = { back: '#34343c', upright: '#3b3b44', stone: '#5c5c66', edge: '#46464e', top: '#7c7c88' };
const EVERY = 240;

/** how a gray stage shows a thing to pick up: its own picture where it lies in plain sight, the Thorn Gate as the gate, anything else as five leaves (this backdrop is painted over the engine's own) */
export const grayLook = (c: Collectible): 'plain' | 'gate' | 'leaves' => (c.type === 'thorn_gate' ? 'gate' : c.type === 'find' && c.plain && PLAIN_FINDS[c.findId ?? ''] ? 'plain' : 'leaves');

class GrayPiece implements StagePiece {
  readonly kind = 'gray';
  readonly layers: readonly PieceLayer[] = ['world'];
  constructor(private readonly out: { x: number; y: number } | null, private readonly look: typeof DAY, private readonly flags: ReadonlyArray<{ x: number; y: number; reached?: boolean }>, private readonly petals: readonly Collectible[], private readonly finds: readonly Collectible[], /** what he climbs: a green line with leaves (DIRECT-58: a way up nobody saw) */ private readonly vines: ReadonlyArray<{ x: number; topY: number; bottomY: number; rope?: boolean }> = [], private readonly waters: ReadonlyArray<{ kind: 'clear' | 'gray'; x0: number; x1: number; y: number; bed: number }> = []) {}
  step() {}
  draw(ctx: CanvasRenderingContext2D, _layer: PieceLayer, host: PieceHost) {
    const GRAY = this.look, v = host.view, w = v.w + 80, h = v.h + 80, /* (the view is in world px already: divided once more, a picture nearer than 1 had a black strip at its right) */ x0 = v.x - 40, y0 = v.y - 40;
    ctx.fillStyle = GRAY.back;
    ctx.fillRect(x0, y0, w, h);
    ctx.fillStyle = GRAY.upright;
    for (let x = Math.floor(x0 / EVERY) * EVERY; x < x0 + w; x += EVERY) ctx.fillRect(x, y0, 60, h);
    // (ENG-W6LIGHTS: open water, a flat darker band to its bed, a pale line where its top is: painted water lies under this flat ground, and nobody saw it)
    for (const q of this.waters) if (q.x0 < x0 + w && q.x1 > x0 && q.y < y0 + h) { ctx.fillStyle = q.kind === 'clear' ? '#a9c3cc' : '#7f929b'; ctx.fillRect(q.x0, q.y, q.x1 - q.x0, q.bed - q.y); ctx.fillStyle = '#e4edf0'; ctx.fillRect(q.x0, q.y, q.x1 - q.x0, 4); }
    for (const q of host.platforms) {
      if (q.broken || q.art === 'kit' || q.x > x0 + w || q.x + q.width < x0 || q.y > y0 + h) continue;
      ctx.fillStyle = GRAY.stone;
      ctx.fillRect(q.x, q.y, q.width, q.height);
      ctx.fillStyle = GRAY.top;
      ctx.fillRect(q.x, q.y, q.width, 8);
      ctx.fillStyle = GRAY.edge;
      ctx.fillRect(q.x, q.y + 8, q.width, 3);
    }
    for (const q of this.vines) {
      if (q.rope || q.x > x0 + w || q.x < x0 || q.topY > y0 + h || q.bottomY < y0) continue;
      ctx.fillStyle = '#4f8a45';
      ctx.fillRect(q.x - 4, q.topY, 8, q.bottomY - q.topY);
      for (let y = q.topY + 14, d = 1; y < q.bottomY - 6; y += 34, d = -d) { ctx.beginPath(); ctx.ellipse(q.x + d * 12, y, 11, 5, d * -0.4, 0, 7); ctx.fill(); }
    }
    // a flag: a pole and a pennant, whole once he has it
    for (const f of this.flags) {
      if (f.x > x0 + w || f.x < x0) continue;
      ctx.fillStyle = GRAY.edge;
      ctx.fillRect(f.x - 3, f.y - 104, 6, 104);
      ctx.beginPath();
      ctx.moveTo(f.x + 3, f.y - 104);
      ctx.lineTo(f.x + 48, f.y - 88);
      ctx.lineTo(f.x + 3, f.y - 72);
      ctx.closePath();
      if (f.reached) { ctx.fillStyle = '#fffbe8'; ctx.fill(); }
      ctx.lineWidth = 3;
      ctx.strokeStyle = GRAY.edge;
      ctx.stroke();
    }
    // (ENG-W6LIGHTS: the petals, over this flat ground: painted under it nobody ever saw them. Those a piece hangs and drops itself (`arc`) it draws itself)
    for (const q of this.petals) if (!q.collected && q.x > x0 && q.x < x0 + w && q.y > y0 && q.y < y0 + h) drawLoosePetal(ctx, q.x, q.y, host.t * 0.6 + q.id);
    // (ENG-STEPFOOT) whatever else he picks up: five round leaves and a heart of light, still
    for (const c of this.finds) {
      if (c.collected || c.x > x0 + w || c.x < x0 || c.y > y0 + h) continue;
      // (one with a picture of its own, as itself: 7-7's bear; and the Thorn Gate)
      const look = grayLook(c);
      if (look !== 'leaves') { ctx.save(); ctx.translate(c.x, c.y); if (look === 'plain') drawPlainFind(ctx, c, host.t); else drawThornGateArt(ctx, host.t, false); ctx.restore(); continue; }
      ctx.fillStyle = GRAY.edge;
      ctx.beginPath();
      for (let k = 0; k < 5; k++) { const a = k * Math.PI * 0.4 - Math.PI / 2, x = c.x + Math.cos(a) * 11, y = c.y + Math.sin(a) * 11; ctx.moveTo(x + 8, y); ctx.arc(x, y, 8, 0, Math.PI * 2); }
      ctx.fill();
      ctx.fillStyle = '#fffbe8';
      ctx.beginPath(); ctx.arc(c.x, c.y, 6, 0, Math.PI * 2); ctx.fill();
    }
    // the way out: a plain arch (a hall lights its own, hallArt.ts)
    const e = this.out;
    if (!e) return;
    ctx.fillStyle = GRAY.edge;
    ctx.fillRect(e.x - 46, e.y - 130, 92, 130);
    ctx.fillStyle = '#fffbe8';
    ctx.fillRect(e.x - 32, e.y - 114, 64, 114);
  }
}

export const GRAY_PIECE: PieceKind = {
  id: 'gray',
  start(stage) {
    return stage.gray ? new GrayPiece(stage.endsSelf || stage.golemHalls ? null : { x: stage.exitTotemX, y: stage.exitTotemY }, stage.gray === 'night' ? NIGHT : DAY, stage.checkpoints ?? [], stage.collectibles.filter((q) => q.type === 'flower' && !q.arc), stage.collectibles.filter((q) => q.type !== 'flower' && q.type !== 'exit_totem' && !q.arc && !q.own), /* (a climb no piece of the stage draws itself) */ (stage.vines ?? []).filter((v) => !(stage.rollers ?? []).some((q) => q.edges?.vines?.some((k) => Math.abs(k.x - v.x) < 1))), stage.openWater ?? []) : null;
  },
};
