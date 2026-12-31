"""THE DRAKE IN THE STORY PAINTED THROUGH (ART-W6, 12-30; $0): the same three things as on his fight's sheet (arm.py), on the pictures it was carved from: the pale rectangle on his upper arm, the ring on his knee, the dust on his back; and a small square corner behind his eye.
python3 reference/art/w9-drake/story.py   (src/drake-{sit,bowed,cup}-before.webp -> src/assets/story/drake/drake-*.webp; same size, same places). His card, his badge, his satchel card (tools/art/journal/pack.py) and his cave at the end all read these."""
from arm import D, R, Image, dust, np, through
ARM = [(986, 88), (1010, 96), (1025, 118), (1027, 144), (1016, 168), (992, 180), (968, 174), (953, 152), (950, 124), (962, 98)]; KNEE = [(922, 246), (934, 246), (942, 258), (941, 276), (933, 292), (916, 297), (906, 280), (910, 256)]
ARM2 = [(466, 600), (486, 604), (500, 624), (502, 652), (492, 682), (470, 700), (448, 692), (434, 668), (429, 640), (436, 614)]; KNEE2 = [(378, 742), (392, 746), (399, 758), (396, 774), (388, 791), (372, 794), (359, 776), (364, 752)]
off = lambda r, x, y: [(a - x, b - y) for a, b in r]
WHAT = {
    'sit': [(off(ARM, 567, -163), 9), ([(346, 402), (356, 403), (366, 412), (374, 424), (374, 439), (366, 455), (350, 460), (339, 443), (340, 416)], 3)],
    'bowed': [(off(ARM2, 2, 472), 9), (off(KNEE2, 2, 472), 3), ([(600, 104), (612, 106), (621, 120), (622, 131), (608, 135), (597, 128), (594, 114)], 0)],
    'cup': [([(402, 193), (424, 194), (440, 208), (445, 232), (440, 254), (428, 270), (406, 276), (390, 262), (381, 240), (376, 214), (386, 198)], 9), ([(385, 361), (400, 362), (409, 372), (411, 388), (405, 404), (392, 414), (377, 412), (370, 396), (371, 376)], 5), ([(518, 375), (528, 380), (530, 394), (524, 408), (514, 413), (506, 403), (504, 388)], 0), ([(530, 77), (540, 78), (549, 92), (548, 101), (536, 102), (528, 94), (527, 84)], 0)],
}
if __name__ == '__main__':
    for n, rings in WHAT.items():
        a = np.asarray(Image.open(D / f'src/drake-{n}-before.webp').convert('RGBA')).astype(float).copy(); k = sum(dust(a, (0, 0, a.shape[1], a.shape[0])) for _ in range(3))
        for i, (r, l) in enumerate(rings): through(a, r, l, seed=i + 1)
        o = R / f'src/assets/story/drake/drake-{n}.webp'; Image.fromarray(a.round().clip(0, 255).astype('uint8'), 'RGBA').save(o, quality=94, method=6, exact=True); print(n, 'specks', k, o.stat().st_size)
