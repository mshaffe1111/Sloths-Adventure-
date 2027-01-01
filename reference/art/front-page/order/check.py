"""check.py (ART-W6): every try beside the real Pokey and Meeca, part by part, heads at the same size.  python3 check.py <two|log> <out.jpg> <try.png> ...   (out.jpg, out-2.jpg ...: four tries a page)
The tries keep the places of in-1-two / in-9-log, so the boxes are fixed; BOX is in shares of the picture."""
import sys
from pathlib import Path
from PIL import Image, ImageDraw
H = Path(__file__).resolve().parent; kind, out, tries = sys.argv[1], sys.argv[2], sys.argv[3:]
BOX = {'two': [('his face', .34, .05, .74, .30), ('her face', .14, .53, .50, .74), ('his fist, holding', .70, .04, .94, .27), ('her hand on his ankle', .26, .45, .52, .62), ('her free hand', .36, .69, .62, .82), ('his loose hand, satchel', .26, .30, .56, .48), ('his free foot', .46, .41, .66, .60), ('her feet', .02, .80, .30, .97)],
       'log': [('his face', .32, .09, .66, .38), ('her face', .60, .20, .86, .44), ('the letter', .12, .02, .38, .26), ('her hands, 07', .58, .42, .86, .68), ('his satchel, lap', .32, .42, .62, .68), ('his feet', .34, .60, .62, .82), ('her feet', .54, .66, .80, .86), ('moss and log', .02, .66, .40, .99)]}[kind]
ref = Image.open(H / 'ref-the-two.png').convert('RGB'); W, Hh = ref.size
REAL = {'his face': (.05, .03, .47, .44), 'her face': (.52, .03, .92, .44), 'his fist, holding': (.06, .58, .24, .88), 'her hand on his ankle': (.51, .58, .66, .82), 'her free hand': (.84, .58, .97, .82), 'his loose hand, satchel': (.05, .55, .30, .88), 'his free foot': (.12, .78, .42, .98), 'her feet': (.56, .78, .90, .98),
        'the letter': (.06, .58, .24, .88), 'her hands, 07': (.51, .44, .97, .82), 'his satchel, lap': (.05, .55, .47, .98), 'his feet': (.12, .78, .42, .98), 'moss and log': (0, 0, 1, 1)}
def fit(im, w, h): i = im.copy(); i.thumbnail((w, h), Image.LANCZOS); f = min(w / im.width, h / im.height); i = im.resize((max(1, round(im.width * f)), max(1, round(im.height * f))), Image.LANCZOS); o = Image.new('RGB', (w, h), (60, 60, 60)); o.paste(i, ((w - i.width) // 2, (h - i.height) // 2)); return o
def cut(im, b): return im.crop((round(b[0] * im.width), round(b[1] * im.height), round(b[2] * im.width), round(b[3] * im.height)))
for pg in range(0, len(tries), 4):
    T = tries[pg:pg + 4]; cw, ch, lab = 236, 236, 16; S = Image.new('RGB', (300 + 8 * cw, (len(T) + 1) * (ch + lab)), (30, 30, 30)); d = ImageDraw.Draw(S)
    for r, t in enumerate([None] + T):
        y = r * (ch + lab); im = ref if t is None else Image.open(t).convert('RGB'); S.paste(fit(im, 296, ch), (0, y + lab)); d.text((4, y + 2), 'THE REAL TWO, from the game' if t is None else Path(t).stem, fill=(255, 220, 90))
        for k, (n, *b) in enumerate(BOX): S.paste(fit(cut(im, REAL[n] if t is None else b), cw - 4, ch), (300 + k * cw, y + lab)); d.text((304 + k * cw, y + 2), n, fill=(230, 230, 230))
    p = Path(out); q = p if not pg else p.with_name(f'{p.stem}-{pg // 4 + 1}{p.suffix}'); S.save(q, quality=90); print(q, S.size)
