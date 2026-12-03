import sys
p=sys.argv[1]+'/src/game/protoArt.ts'; s=open(p).read()
old="""export function drawPerchArt(ctx: CanvasRenderingContext2D, trunkX: number, perchY: number, perchRight: number): boolean {
  if (!protoArtReady()) return false;
  const f = frameOf('perch').f;
  const w = Math.max(120, perchRight - trunkX + 70);
  const h = (w * f.h) / f.w;
  // the art's trunk stub is its left third: centre that on the trunk
  blit(ctx, 'perch', trunkX - w * 0.2, perchY - h * 0.42, w, h);
  return true;
}"""
new="""const MOCK_FOOT: Record<number, [number, number, number]> = { 1: [72, 2, 426], 2: [252, 7, 352], 3: [3, 67, 177], 4: [144, 101, 251], 6: [154, 9, 253], 7: [170, 145, 381], 8: [9, 33, 348], 9: [10, 76, 233], 10: [97, 1, 240] };
export function drawPerchArt(ctx: CanvasRenderingContext2D, trunkX: number, perchY: number, perchRight: number, perchLeft = trunkX - 30): boolean {
  if (!protoArtReady()) return false;
  const f = frameOf('perch').f;
  const [wy, x0, x1] = MOCK_FOOT[KIT_FRAMES[kitWorld]?.perch ? kitWorld : 1];
  // MOCK (ENG-PERCH-a, scratch only): walk line on the piece top, walk span over the box (4 px tucked each end), body cropped 90 px down
  const k = (perchRight - perchLeft + 8) / (x1 - x0), w = f.w * k, h = f.h * k, left = perchLeft - 4 - x0 * k, top = perchY - wy * k;
  ctx.save(); ctx.beginPath(); ctx.rect(left - 2, top - 2, w + 4, perchY + 90 - top); ctx.clip();
  blit(ctx, 'perch', left, top, w, h);
  ctx.restore();
  return true;
}"""
assert old in s; s=s.replace(old,new)
s=s.replace("drawPerchArt(ctx, trunk.x, p.y, p.x + p.width);","drawPerchArt(ctx, trunk.x, p.y, p.x + p.width, p.x);")
open(p,'w').write(s)
