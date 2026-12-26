"""8-9's moths in paint ($0): ART-W6's moon moth (reference/art/w8-moonmoth/cut), as small as 8-9 shows her: 0.12 of the pictures' size in the world, three dots a px.
     python3 tools/art/w8/mothsmall.py <folder with folded, sits, raised, out, body-open, body-shut .webp>"""
import sys; from PIL import Image
for f, k in (('folded', .36), ('sits', .36), ('raised', .36), ('out', .36), ('body-open', .2), ('body-shut', .2)):
    i = Image.open(f'{sys.argv[1]}/{f}.webp').convert('RGBA'); i = i.resize((round(i.width * k), round(i.height * k)), Image.LANCZOS); i.save(f'src/assets/w8/moth-{f}.webp', quality=90, method=6); print(f, i.size)
