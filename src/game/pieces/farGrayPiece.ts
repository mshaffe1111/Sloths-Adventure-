/**
 * pieces/farGrayPiece — WHAT STANDS FAR OFF IN A GRAY TOY (DIRECT-64, 7-1): a great face asleep in an old tree, and a window with a ring of stone chairs far below. Two flat grays,
 * so that whoever plays the road sees where they stand and how big they are; the painted level hangs its paintings there instead (viewPiece.ts). Drawn over the gray
 * backdrop and never over a floor. Nothing to touch, nothing that moves but the face's slow breath.
 */
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';

/** `x`, `y`: its middle and its foot, as they stand when the picture's middle is at `x`; `par`: how much of the camera's way it goes along with (0: it stands in the world) */
export interface FarGray { what: 'sleeper' | 'chairs'; x: number; y: number; par: number; from: number; to: number; /** only with his feet as high as this (a y): what he must not see from below */ over?: number }
const INK = { tree: '#c6c6cd', face: '#b9b9c1', line: '#9a9aa3', sky: '#ecebe6' } as const;

export function farGrayFaults(q: FarGray): string[] {
  const at = `the far ${q.what} at x ${q.x}`;
  return [...(q.par >= 0 && q.par < 1 ? [] : [`${at}: par ${q.par} is not 0 to 1`]), ...(q.from < q.to && q.x >= q.from - 400 && q.x <= q.to + 400 ? [] : [`${at}: seen from ${q.from} to ${q.to}, not where it stands`])];
}

class FarGrayPiece implements StagePiece {
  readonly kind = 'farGray';
  readonly layers: readonly PieceLayer[] = ['world'];
  constructor(private readonly rows: readonly FarGray[]) {}
  step() {}
  draw(c: CanvasRenderingContext2D, _layer: PieceLayer, host: PieceHost) {
    const v = host.view, w = v.w / v.zoom, h = v.h / v.zoom, mid = v.x + w / 2, p = host.player;
    for (const q of this.rows) {
      if (p.x < q.from || p.x > q.to || (q.over !== undefined && p.y > q.over + 4)) continue;
      const x = q.x + (mid - q.x) * q.par;
      c.save();
      // (behind the floors: everything but them)
      for (const f of host.platforms) if (!f.broken && f.x < v.x + w + 60 && f.x + f.width > v.x - 60 && f.y < v.y + h + 60 && f.y + f.height > v.y - 60) { c.beginPath(); c.rect(v.x - 60, v.y - 60, w + 120, h + 120); c.rect(f.x, f.y, f.width, f.height); c.clip('evenodd'); }
      if (q.what === 'sleeper') { c.translate(x, q.y); c.scale(0.64, 0.64); sleeper(c, 0, 0, host.t); } else chairs(c, x, q.y);
      c.restore();
    }
  }
}
/** an old trunk wider than the picture is tall, and in it a face as big as a house: shut eyes, a long nose, a mouth a little open, breathing */
function sleeper(c: CanvasRenderingContext2D, x: number, foot: number, t: number) {
  const b = Math.sin(t * 0.9) * 3;
  c.fillStyle = INK.tree;
  c.beginPath();
  c.moveTo(x - 250, foot); c.quadraticCurveTo(x - 165, foot - 120, x - 170, foot - 1300); c.lineTo(x + 170, foot - 1300); c.quadraticCurveTo(x + 165, foot - 120, x + 250, foot);
  c.fill();
  c.fillStyle = INK.face;
  c.beginPath(); c.ellipse(x, foot - 215, 128 + b * 0.4, 158 + b, 0, 0, Math.PI * 2); c.fill();
  c.strokeStyle = INK.line; c.lineWidth = 7; c.lineCap = 'round';
  c.beginPath();
  for (const d of [-1, 1]) { c.moveTo(x + d * 88, foot - 262); c.quadraticCurveTo(x + d * 56, foot - 238 + b * 0.5, x + d * 26, foot - 262); c.moveTo(x + d * 96, foot - 300 - b); c.quadraticCurveTo(x + d * 56, foot - 322 - b, x + d * 22, foot - 300 - b); }
  c.moveTo(x - 6, foot - 270); c.lineTo(x - 18, foot - 186); c.lineTo(x + 14, foot - 184);
  c.stroke();
  c.fillStyle = INK.line;
  c.beginPath(); c.ellipse(x, foot - 128, 40, 9 + b, 0, 0, Math.PI * 2); c.fill();
}
/** an opening in the wall, and far below in it ten small stone chairs in a ring, one of them on its back */
function chairs(c: CanvasRenderingContext2D, x: number, foot: number) {
  c.fillStyle = INK.line; c.beginPath(); c.roundRect(x - 98, foot - 148, 196, 156, 14); c.fill();
  c.fillStyle = INK.sky; c.beginPath(); c.roundRect(x - 88, foot - 138, 176, 136, 8); c.fill();
  c.fillStyle = INK.face; c.beginPath(); c.ellipse(x, foot - 62, 80, 34, 0, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#74747c';
  for (let k = 0; k < 10; k++) {
    const a = (k / 10) * Math.PI * 2 + 0.3, cx = x + Math.cos(a) * 62, cy = foot - 62 + Math.sin(a) * 24;
    if (k === 1) { c.fillRect(cx - 9, cy - 3, 18, 4); c.fillRect(cx - 9, cy - 9, 4, 7); } else { c.fillRect(cx - 5, cy - 4, 10, 6); c.fillRect(cx - 5, cy - 14, 10, 10); }
  }
}
export const FAR_GRAY_PIECE: PieceKind = { id: 'farGray', start: (stage) => (stage.gray && stage.farGray?.length ? new FarGrayPiece(stage.farGray) : null) };
