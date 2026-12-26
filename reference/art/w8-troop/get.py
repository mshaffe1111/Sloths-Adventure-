"""python3 get.py <folder>: lays out what the pictures are made of, out of our own commits (World 4's monkeys as ENG-W6MUD made them whole, World 8's sky, kit and jar, ART-W6's crowns, Pokey hanging)"""
import io, os, re, subprocess, sys
from PIL import Image
O = sys.argv[1]; os.makedirs(O, exist_ok=True); show = lambda ref: subprocess.check_output(['git', 'show', ref])
P = Image.open(io.BytesIO(show('e20f025b0:src/assets/props/w4-props.webp'))).convert('RGBA'); B = Image.open(io.BytesIO(show('e20f025b0:src/assets/props/w4-bellies.webp'))).convert('RGBA')
F = {m[0]: tuple(map(int, m[1:])) for m in re.findall(r'(cap\w+): \{ x: (\d+), y: (\d+), w: (\d+), h: (\d+)', show('e20f025b0:src/game/w4PropsData.ts').decode())}
U = {m[0]: tuple(map(int, m[1:])) for m in re.findall(r'(cap\w+): \{ x: (\d+), y: (\d+), w: (\d+), h: (\d+), dx: (\d+), dy: (\d+)', show('e20f025b0:src/game/w4BelliesData.ts').decode())}
for n, (x, y, w, h) in F.items():
    i = Image.new('RGBA', (w, h)); u = U[n]; i.alpha_composite(B.crop((u[0], u[1], u[0] + u[2], u[1] + u[3])), (u[4], u[5])); i.alpha_composite(P.crop((x, y, x + w, y + h))); i.save(f'{O}/{n}.png')
for ref, to in [('HEAD:src/assets/backdrops/w8-far.webp', 'w8-far.webp'), ('HEAD:src/assets/kits/w8.webp', 'kit.webp'), ('HEAD:src/assets/w6to10/props-made/w8roost.webp', 'roost.webp'), ('HEAD:src/assets/w8/lantern.webp', 'lantern.webp'),
                ('HEAD:reference/art/hf1113/climbcut/c2-hangdangle-s2.png', 'hd.png'), ('f617d46e1:src/assets/w8/crowns.webp', 'crowns.webp'), ('f617d46e1:src/assets/w8/crowns.json', 'crowns.json')]: open(f'{O}/{to}', 'wb').write(show(ref))
