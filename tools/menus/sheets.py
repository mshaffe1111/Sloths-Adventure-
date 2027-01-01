"""The tour's pictures on sheets: python3 tools/menus/sheets.py <tour out> <sheets out>   (one sheet a part, a save and a way up; a scrolled picture only where it shows something else)"""
import glob, os, sys
from PIL import Image, ImageChops, ImageDraw, ImageStat
src, out = sys.argv[1:3]; os.makedirs(out, exist_ok=True)
PART = ['title', 'settings', 'howto', 'map', 'satchel', 'start', 'story', 'pause', 'cards']
for d in sorted(x for x in glob.glob(src + '/*-*') if os.path.isdir(x)):
    way = d.split('-')[-1]; cw, cols = (300, 6) if way == 'up' else (460, 4)
    groups = {}
    for f in sorted(glob.glob(d + '/*.jpg')):
        k = int(os.path.basename(f)[0]) if os.path.basename(f)[0].isdigit() else 9
        groups.setdefault('settings' if k < 2 else 'howto' if k == 2 else 'map' if k == 3 else 'satchel' if k == 4 else 'play', []).append(f)
    for g, fs in groups.items():
        fs.sort(key=lambda f: f.replace('-end.jpg', '~.jpg')); ims = []
        for f in fs:
            im = Image.open(f).convert('RGB')
            if f.endswith('-end.jpg') and ims and ImageStat.Stat(ImageChops.difference(im.resize((80, 80)), last.resize((80, 80)))).mean[0] < 2: continue
            last = im; ims.append((os.path.basename(f)[:-4], im.resize((cw, im.height * cw // im.width), Image.LANCZOS)))
        ch = ims[0][1].height + 18; S = Image.new('RGB', (cols * (cw + 6), ch * -(-len(ims) // cols)), '#1c1c1c'); dr = ImageDraw.Draw(S)
        for i, (n, im) in enumerate(ims): x, y = i % cols * (cw + 6), i // cols * ch; dr.text((x + 3, y + 3), n, fill='white'); S.paste(im, (x, y + 16))
        S.save(f'{out}/{os.path.basename(d)}-{g}.webp', quality=72, method=4)
