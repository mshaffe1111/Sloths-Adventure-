"""ART-33: starts for the giant's 3-claw mud print and the packed mud wall, from World 3's OWN kit (src/assets/kits/w3.webp):
  print.png 1536x512: w3#bank (the floor-top strip) recoloured to wet mud, one giant 3-claw print pressed in at the middle, on the strip's own
      mud laid flat as a floor, seen from a low angle (an oval ~4x wider than deep). Cut later to Pokey's height wide (89 world px).
  wall.png 768x1152: w3#wall (the root wall) recoloured to packed mud, a tunnel plug ~1.8 Pokey tall; the broken one is a relight of
      the chosen take in the same sandbox (spec-33a: 'wallX').
    python3 -I tools/art/hf33/starts3.py
"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter, ImageOps

R = Path(__file__).resolve().parents[3]
OUT = R / 'reference/art/hf33/starts'
GREY = (128, 128, 128)
kit = Image.open(R / 'src/assets/kits/w3.webp').convert('RGBA')


def mud(im, dark=(58, 40, 28), light=(168, 128, 88)):
    """recolour the grey-green kit stone to mud: its own light and shade kept (the luminance), mapped dark brown -> wet clay"""
    a = im.split()[3]
    L = ImageOps.autocontrast(im.convert('L'), cutoff=1)
    out = ImageOps.colorize(L, dark, light).convert('RGBA'); out.putalpha(a)
    return out


# the print: a mud floor strip with one giant print pressed into it
bank = mud(kit.crop((395, 626, 955, 876))).resize((1536, 686), Image.LANCZOS)
pr = Image.new('RGB', (1536, 512), GREY)
face = bank.crop((0, 200, 1536, 560)).convert('RGB')  # the strip's own mud (opaque), laid flat as the floor the print is pressed in
pr.paste(face.resize((1536, 380), Image.LANCZOS), (0, 132))
d = ImageDraw.Draw(pr)
cx, cy = 720, 330
d.ellipse((cx - 330, cy - 70, cx + 330, cy + 92), fill=(52, 36, 26))               # the pressed hollow of the foot (side of the foot)
d.ellipse((cx - 300, cy - 54, cx + 300, cy + 76), fill=(76, 54, 38))
d.arc((cx - 330, cy - 70, cx + 330, cy + 92), 180, 360, fill=(190, 150, 108), width=10)  # the squeezed-up rim of mud at the back
for i, (dx, dy) in enumerate(((330, -30), (370, 10), (350, 52))):                     # three long claw gouges dragged forward
    x0, y0 = cx + dx - 40, cy + dy
    d.polygon([(x0, y0 - 12), (x0 + 210, y0 - 4 + i * 6), (x0 + 240, y0 + 2 + i * 6), (x0, y0 + 14)], fill=(48, 32, 22))
    d.line([(x0, y0 - 13), (x0 + 210, y0 - 5 + i * 6)], fill=(186, 146, 104), width=5)
pr = pr.filter(ImageFilter.GaussianBlur(1.2))
pr.save(OUT / 'print.png')

# the packed mud wall: the kit's root wall, recoloured, stood upright as a tunnel plug
wl = mud(kit.crop((156, 0, 712, 542)), (64, 44, 30), (176, 136, 96)).resize((560, 940), Image.LANCZOS)
wall = Image.new('RGB', (768, 1152), GREY)
wall.paste(wl, (104, 150), wl)
d = ImageDraw.Draw(wall)
for x, y, r in ((230, 420, 30), (470, 610, 38), (330, 860, 34), (560, 330, 24), (250, 990, 28)):  # stones packed into the mud
    d.ellipse((x - r, y - r * 0.75, x + r, y + r * 0.75), fill=(110, 108, 100), outline=(50, 40, 32), width=4)
for x0, pts in ((180, [(180, 160), (200, 300), (170, 460)]), (520, [(520, 160), (500, 280), (540, 400), (520, 520)])):  # old roots in it
    d.line(pts, fill=(84, 60, 40), width=14, joint='curve')
wall.filter(ImageFilter.GaussianBlur(1)).save(OUT / 'wall.png')
print('wrote print.png wall.png')
