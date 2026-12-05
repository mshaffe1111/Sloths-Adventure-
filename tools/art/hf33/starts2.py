"""ART-33: starts for the glowworm thread (K3) and the amber eye blink (K4), and the giant's style ref (Pokey's own walk cells).
  reference/art/hf33/starts/thread.png, thread-knot.png  512x1536 grey: ENG-33A's code thread at 10x (thread.ts THREAD): the strand,
      a glowworm every 170 px one side then the other (the tile repeats every 340 px = 34 world px); the knotted one adds one knot.
  reference/art/hf33/starts/eyes.png  1024x512: w3-props#catEyes (src/assets/props/w3-props.webp 424,2182 200x105), 4.8x, on its dark.
  reference/art/hf33/starts/ref-pokey.png  Pokey's walk cells (src/assets/hero/hero-standard.webp) on grey: the fur and face style.
    python3 -I tools/art/hf33/starts2.py
"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter

R = Path(__file__).resolve().parents[3]
OUT = R / 'reference/art/hf33/starts'
GREY = (128, 128, 128)


S = 10  # paint px per world px for the thread: ENG-33A's THREAD (origin/t-eng-33a src/game/thread.ts:70-86) drawn 10x


def thread(knot):
    """ENG-33A's code thread at 10x: strand 3 px wide, glowworms every 17 px (4.2 tall, 2.5 wide), 3.4 px off the strand one side then
    the other (so the tile repeats every 34 px = 340 here), glow 22 px wide; the knot (9 px drawn, a 12 px piece) at one point only."""
    from PIL import ImageChops
    W, H = 512, 1536
    im = Image.new('RGB', (W, H), GREY)
    glow = Image.new('RGB', (W, H), (0, 0, 0)); g = ImageDraw.Draw(glow)
    d = ImageDraw.Draw(im)
    cx = W // 2
    g.rectangle((cx - 40, 0, cx + 40, H), fill=(10, 40, 34))
    d.line([(cx, 0), (cx, H)], fill=(118, 214, 188), width=3 * S)
    for i in range(-1, 10):
        y = 98 + i * 17 * S; x = cx + (34 if i % 2 else -34)
        d.line([(cx, y - 30), (x, y - 12)], fill=(150, 225, 205), width=8)            # its own short silk to the strand
        g.ellipse((x - 50, y - 70, x + 50, y + 70), fill=(30, 100, 80))
        d.ellipse((x - 25, y - 42, x + 25, y + 42), fill=(222, 255, 240), outline=(60, 110, 100), width=4)
    if knot:  # one knot, midway between two worms: a paw-wide wad of silk and bunched glowworms (ENG-33A's 9-12 px)
        y = 98 + int(8.5 * S * 3); d.ellipse((cx - 60, y - 50, cx + 60, y + 50), fill=(112, 196, 172), outline=(50, 90, 80), width=5)
        for dx, dy in ((-28, -18), (24, -22), (-20, 22), (26, 18), (0, 0)):
            d.ellipse((cx + dx - 14, y + dy - 18, cx + dx + 14, y + dy + 18), fill=(222, 255, 240), outline=(60, 110, 100), width=3)
    glow = glow.filter(ImageFilter.GaussianBlur(22))
    return ImageChops.add(im, glow)


thread(False).save(OUT / 'thread.png')
thread(True).save(OUT / 'thread-knot.png')
eyes = Image.open(R / 'src/assets/props/w3-props.webp').convert('RGBA').crop((424, 2182, 624, 2287)).resize((960, 504), Image.LANCZOS)
c = Image.new('RGBA', (1024, 512), (20, 24, 30, 255)); c.alpha_composite(eyes, (32, 4)); c.convert('RGB').save(OUT / 'eyes.png')
cells = Image.open(R / 'src/assets/hero/hero-standard.webp').convert('RGBA').crop((0, 690, 480, 920))
r = Image.new('RGBA', (960, 460), GREY + (255,)); r.alpha_composite(cells.resize((960, 460), Image.LANCZOS)); r.convert('RGB').save(OUT / 'ref-pokey.png')
print('wrote thread.png thread-knot.png eyes.png ref-pokey.png')
