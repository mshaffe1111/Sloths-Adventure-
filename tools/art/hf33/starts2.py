"""ART-33: starts for the glowworm thread (K3) and the amber eye blink (K4), and the giant's style ref (Pokey's own walk cells).
  reference/art/hf33/starts/thread.png, thread-knot.png  512x1536 grey: a straight silk strand, a glowworm bead every 128 px (period
      128, so 1536 holds 12 and any 128-px slice repeats); the knotted one adds a clump of beads every 384 px.
  reference/art/hf33/starts/eyes.png  1024x512: w3-props#catEyes (src/assets/props/w3-props.webp 424,2182 200x105), 4.8x, on its dark.
  reference/art/hf33/starts/ref-pokey.png  Pokey's walk cells (src/assets/hero/hero-standard.webp) on grey: the fur and face style.
    python3 -I tools/art/hf33/starts2.py
"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter

R = Path(__file__).resolve().parents[3]
OUT = R / 'reference/art/hf33/starts'
GREY = (128, 128, 128)


def thread(knot):
    W, H = 512, 1536
    im = Image.new('RGB', (W, H), GREY)
    glow = Image.new('RGB', (W, H), (0, 0, 0)); g = ImageDraw.Draw(glow)
    d = ImageDraw.Draw(im)
    cx = W // 2
    d.line([(cx, 0), (cx, H)], fill=(170, 200, 196), width=5)
    for i in range(12):
        y = 64 + i * 128
        clump = knot and i % 3 == 1
        for k, (dx, dy, r) in enumerate([(0, 0, 13)] + ([(-14, -16, 10), (13, -12, 10), (-10, 14, 9), (12, 16, 9), (0, -30, 8)] if clump else [])):
            g.ellipse((cx + dx - r * 3, y + dy - r * 3, cx + dx + r * 3, y + dy + r * 3), fill=(40, 120, 120))
            d.ellipse((cx + dx - r, y + dy - r, cx + dx + r, y + dy + r), fill=(150, 240, 230), outline=(40, 70, 70), width=2)
        if not clump:  # a small droplet of silk between beads
            d.ellipse((cx - 5, y + 64 - 5, cx + 5, y + 64 + 5), fill=(190, 225, 225))
    glow = glow.filter(ImageFilter.GaussianBlur(14))
    from PIL import ImageChops
    return ImageChops.add(im, glow)


thread(False).save(OUT / 'thread.png')
thread(True).save(OUT / 'thread-knot.png')
eyes = Image.open(R / 'src/assets/props/w3-props.webp').convert('RGBA').crop((424, 2182, 624, 2287)).resize((960, 504), Image.LANCZOS)
c = Image.new('RGBA', (1024, 512), (20, 24, 30, 255)); c.alpha_composite(eyes, (32, 4)); c.convert('RGB').save(OUT / 'eyes.png')
cells = Image.open(R / 'src/assets/hero/hero-standard.webp').convert('RGBA').crop((0, 690, 480, 920))
r = Image.new('RGBA', (960, 460), GREY + (255,)); r.alpha_composite(cells.resize((960, 460), Image.LANCZOS)); r.convert('RGB').save(OUT / 'ref-pokey.png')
print('wrote thread.png thread-knot.png eyes.png ref-pokey.png')
