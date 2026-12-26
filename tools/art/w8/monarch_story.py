"""HER IN THE STORY, from our own paint (DIRECT-62; the lead, 12-25): python3 tools/art/w8/monarch_story.py
 1. src/assets/story/cards/night-wing-monarch.webp: the ending's card. The butterfly goes, the hole is closed with the card's own wood, its moonlit branch is mirrored to the right tree, and she hangs from it with her page.
    (It is seen only after World 10: her face may be known there. The card as it was: reference/art/w8-monarch/card-before.webp)
 2. src/assets/w8/monarch-small.webp: her once, wings half open (after 8-10), and her sign: a shadow with golden eyes before the moon (the map, the card before the fight, beside her name). game/monarchSmall.ts reads it."""
import os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
import monarch as M

R = M.R; blur = lambda im, r: im.filter(ImageFilter.GaussianBlur(r)); LAN = Image.LANCZOS


def lay(cv, im, x, y): cv.alpha_composite(im, (round(x), round(y)))


def her(hang, wings, eyes='eyes3', page=False, k=2):
    """her put together as monarchArt.ts does, `k` times her own size; back: the picture, and where her feet are in it"""
    P = M.parts; W, H, fx = 760, 700, 380; n, u = ('h', 1) if hang else ('u', -1); fy = 40 if hang else 430; cv = Image.new('RGBA', (W, H))
    def put(name, x=0, y=0, flip=False, s=1.0, rot=0.0, pivot=None, sx=1.0):
        im, px, py, _ = P[name]
        big = Image.new('RGBA', (W, H)); im2 = im.resize((max(1, round(im.width * s * sx)), max(1, round(im.height * s))), LAN); lay(big, im2, fx + px * s * sx, fy + py * s) if 0 <= fx + px * s * sx and 0 <= fy + py * s else big.paste(im2, (round(fx + px * s * sx), round(fy + py * s)), im2)
        if rot: big = big.rotate(-np.degrees(rot), Image.BICUBIC, center=(fx, fy))
        big = big.transform((W, H), Image.AFFINE, (1, 0, -x, 0, 1, -y), Image.BICUBIC) if x or y else big
        if flip: big = big.transpose(Image.FLIP_LEFT_RIGHT)
        cv.alpha_composite(big)
    if wings:
        for f in (False, True): put(f'spread-{n}', -46, 226 * u, f, rot=u * wings)
    else:
        for f in (False, True): put('fold-' + n, 0, 0, f)
    put('body-' + n)
    for f in (False, True): put('ear-' + n, -38.5 if hang else 38.5, 310 * u, f)
    if eyes:
        for x in (-26, 27): put('eye' if eyes == 'eyes3' else 'half', x + 1.5, 283 * u, s=.52)
    if page:
        put('page', 0, 190, s=.8)
        for f in (False, True): put('claw', -41, 206, f, s=1.05, rot=0)
    return cv, fx, fy


def ending_card():
    C = Image.open(os.path.join(R, 'reference/art/w8-monarch/card-before.webp')).convert('RGBA'); o = C.copy()
    # the butterfly out: the same wood, from further right, its edges soft; then the leaves on the ground run through
    hole = Image.new('L', C.size); ImageDraw.Draw(hole).polygon([(922, 625), (985, 570), (1200, 570), (1320, 590), (1366, 640), (1370, 860), (1350, 925), (1240, 950), (1110, 930), (1060, 830), (922, 755)], fill=255); hole = blur(hole, 9)
    wood = C.crop((1448, 0, 1920, 1080)); src = C.copy(); src.paste(wood, (900, 0))
    # (its shining seed is there once, not twice)
    w = 120; spot = Image.new('L', (w, 90)); ImageDraw.Draw(spot).ellipse((14, 14, w - 14, 76), fill=255); src.paste(C.crop((1500, 905, 1500 + w, 995)), (1304 - w // 2, 826), blur(spot, 8)); o.paste(src, (0, 0), hole)
    # its branch, mirrored
    ps = [(196, 612), (232, 574), (300, 541), (372, 524), (430, 512), (486, 494), (512, 491), (540, 485), (572, 472), (603, 456), (600, 463), (566, 482), (520, 508), (456, 534), (390, 552), (330, 570), (276, 596), (240, 628), (222, 668), (204, 670)]
    m = Image.new('L', (C.width * 3, C.height * 3)); ImageDraw.Draw(m).polygon([(x * 3, y * 3) for x, y in ps], fill=255); m = blur(m.resize(C.size, LAN), .8); b = C.copy(); b.putalpha(m); b = b.crop((190, 440, 610, 675)).transpose(Image.FLIP_LEFT_RIGHT); b = b.resize((round(b.width * 1.36), round(b.height * 1.36)), LAN).rotate(20, Image.BICUBIC, expand=True); print('branch', b.size)
    sh = Image.new('RGBA', C.size); lay(sh, Image.merge('RGBA', (*[Image.new('L', b.size, v) for v in (8, 14, 34)], b.getchannel('A').point(lambda v: v * .55))), 890, 288); o = Image.alpha_composite(o, blur(sh, 10)); lay(o, b, 878, 268)
    fig, fx, fy = her(True, 0, 'eyes2', True); k = 1.2; fig = fig.resize((round(fig.width * k), round(fig.height * k)), LAN).filter(ImageFilter.UnsharpMask(1.4, 60, 2)); g = np.asarray(fig, float); grey = g[..., :3].mean(-1, keepdims=True); g[..., :3] = ((g[..., :3] - grey) * .84 + grey) * .9; fig = Image.fromarray(g.clip(0, 255).astype('uint8'), 'RGBA'); X, Y = 1150 - fx * k, 462 - fy * k
    halo = Image.new('RGBA', C.size); ImageDraw.Draw(halo).ellipse((980, 480, 1340, 930), fill=(120, 170, 235, 70)); o = Image.alpha_composite(o, blur(halo, 60)); lay(o, fig, X, Y)
    o.convert('RGB').save(os.path.join(R, 'src/assets/story/cards/night-wing-monarch.webp'), quality=88, method=6); return o


def small():
    fig, fx, fy = her(False, -0.12); box = fig.getbbox(); fig = fig.crop(box); foot = (fx - box[0], fy - box[1])
    # her sign: head and shoulders, a shadow, gold eyes, the moon behind
    N = 260; sky = Image.open(os.path.join(R, 'src/assets/backdrops/w8night-far.webp')).convert('RGBA'); s = Image.new('RGBA', (N, N), (22, 44, 104, 255)); g = Image.new('RGBA', (N, N)); ImageDraw.Draw(g).ellipse((36, 14, 224, 202), fill=(176, 206, 246, 255)); s = Image.alpha_composite(s, blur(g, 16)); g = Image.new('RGBA', (N, N)); ImageDraw.Draw(g).ellipse((46, 24, 214, 192), fill=(196, 220, 250, 255)); s = Image.alpha_composite(s, blur(g, 1))
    big, bx, by = her(False, -0.12); dark = Image.new('RGBA', big.size, (13, 16, 40, 255)); dark.putalpha(big.getchannel('A').filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.MinFilter(5)))
    for x in (-26, 27): e = M.parts['eye'][0].resize((42, 42), LAN); lay(dark, e, bx + x - 21, by - 283 - 21)
    k = .82; dark = dark.resize((round(big.width * k), round(big.height * k)), LAN); s2 = Image.new('RGBA', (N * 3, N * 3)); lay(s2, dark, N + 130 - bx * k, N + 122 - (by - 290) * k); s = Image.alpha_composite(s, s2.crop((N, N, 2 * N, 2 * N)))
    W = max(fig.width, N); sheet = Image.new('RGBA', (fig.width + 2 + N, max(fig.height, N))); sheet.paste(fig, (0, 0)); sheet.paste(s, (fig.width + 2, 0)); sheet.save(os.path.join(R, 'src/assets/w8/monarch-small.webp'), quality=90, method=6); print('her', fig.size, 'foot', foot, 'sign at', fig.width + 2, 'eyes', [(foot[0] + x + 1.5, foot[1] - 283) for x in (-26, 27)]); return sheet


if __name__ == '__main__':
    c = ending_card(); s = small(); D = '/tmp/claude-0/s/901810787930/scratchpad/'
    if os.path.isdir(D): c.convert('RGB').save(D + 'card2.png'); t = Image.new('RGB', s.size, (70, 90, 140)); t.paste(s, (0, 0), s); t.save(D + 'small.png')
