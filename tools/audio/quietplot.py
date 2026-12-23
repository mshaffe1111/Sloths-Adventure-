"""The picture of a quiet place's recording (tools/audio/quietrec.mjs): loudness over time, 50 ms at a time, of what the player hears, the music
bus and the forest, with where the quiet began, its line and where it ended.   python3 tools/audio/quietplot.py <prefix>  ->  <prefix>.png and numbers"""
import json, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw
pre = sys.argv[1]
log = json.load(open(pre + '.json'))
R, W = 48000, 2400
def level(k):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', f'{pre}-{k}.webm', '-ac', '1', '-ar', str(R), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    a = np.frombuffer(raw, np.float32); a = a[:len(a) // W * W].reshape(-1, W)
    return 20 * np.log10(np.sqrt((a ** 2).mean(1)) + 1e-5), np.abs(a).max()
L = {k: level(k) for k in ('mix', 'music', 'amb')}
n = min(len(v[0]) for v in L.values()); secs = n * W / R
w, h, x0, y0 = 1400, 640, 70, 30
im = Image.new('RGB', (w + 90, h + 110), 'white'); d = ImageDraw.Draw(im)
X = lambda t: x0 + t / secs * w
Y = lambda db: y0 + (0 - max(-80, min(0, db))) / 80 * h
for db in range(0, -81, -10):
    d.line([(x0, Y(db)), (x0 + w, Y(db))], fill='#e4e4e4'); d.text((22, Y(db) - 6), f'{db} dB', fill='#666')
for t in range(0, int(secs) + 1, 2): d.text((X(t) - 5, y0 + h + 6), f'{t}s', fill='#666')
marks = [(t, {'quiet': 'music asked away' if a is True else 'music asked back', 'phrase': f'line: {a}'}[k]) for t, k, a in log['did'] if t > 0.5]
for i, (t, s) in enumerate(marks):
    d.line([(X(t), y0), (X(t), y0 + h)], fill='#c04080', width=2); d.text((X(t) + 5, y0 + 4 + 14 * (i % 3)), f'{s} ({t:.1f}s)', fill='#c04080')
for k, col, wd in (('amb', '#3f9f5f', 2), ('music', '#3060d0', 3), ('mix', '#222222', 1)):
    d.line([(X((i + .5) * W / R), Y(v)) for i, v in enumerate(L[k][0][:n])], fill=col, width=wd)
for i, (s, col) in enumerate((('music bus (the level\'s music, and the line)', '#3060d0'), ("the forest's own sounds", '#3f9f5f'), ('what the player hears', '#222222'))):
    d.rectangle([x0 + i * 330, y0 + h + 40, x0 + 18 + i * 330, y0 + h + 52], fill=col); d.text((x0 + 25 + i * 330, y0 + h + 40), s, fill='#222')
im.save(pre + '.png')
def mean(k, a, b): v = L[k][0][int(a * R / W):int(b * R / W)]; return round(float(10 * np.log10((10 ** (v / 10)).mean())), 1)
t_in, t_line, t_out = (next(t for t, s in marks if s.startswith(q)) for q in ('music asked away', 'line', 'music asked back'))
print('seconds', round(secs, 1), 'peaks', {k: round(float(v[1]), 3) for k, v in L.items()})
for name, a, b in (('before', 0.5, t_in), ('0-1 s after', t_in, t_in + 1), ('1-2 s after', t_in + 1, t_in + 2), ('sunk', t_in + 2.1, t_line), ('the line', t_line + .1, t_line + 4.8), ('after it', t_line + 6.5, t_out), ('0-1 s back', t_out, t_out + 1), ('1-2 s back', t_out + 1, t_out + 2), ('back', t_out + 2.1, secs)):
    print(f'{name:12s}', {k: mean(k, a, b) for k in L})
