# The gray sketches of 5-10 (w5-10.md; the plan is W8-PITCH-2's, bosses-5-6.md): plain shapes, to scale (1 = one px of the world; Pokey is 89 tall). python3 draw.py > rounds.html
out = []
def P(s): out.append(s)
K = 'stroke="#222" stroke-width="3"'
T0, T1, TOPS = 0, 360, (0, -150, -300)   # three tables: from, to, their tops
def pokey(x, y, pose='stand', eyes=True):
    P(f'<g transform="translate({x},{y})">')
    if pose == 'sit': P('<path d="M4 -18 L34 -18 L36 2" stroke="#222" stroke-width="11" stroke-linecap="round" fill="none"/>')
    P(f'<ellipse cx="0" cy="-34" rx="22" ry="33" fill="#f2f2f2" {K}/><circle cx="3" cy="-72" r="17" fill="#f2f2f2" {K}/>')
    P('<circle cx="9" cy="-74" r="3" fill="#222"/>' if eyes else '<path d="M4 -73 L13 -73" stroke="#222" stroke-width="3"/>')
    if pose == 'catch': P('<path d="M14 -46 L44 -40 M12 -36 L42 -28" stroke="#222" stroke-width="8" stroke-linecap="round"/>')
    P('</g>')
def cup(x, y, hot=True, tip=0):
    P(f'<g transform="translate({x},{y}) rotate({tip})"><path d="M-15 -24 L15 -24 L10 0 L-10 0 Z" fill="#fff" {K}/><path d="M15 -19 q13 2 -2 13" fill="none" {K}/><path d="M-20 1 L20 1" stroke="#222" stroke-width="4"/>')
    if hot: P('<path d="M-5 -30 q-6 -8 0 -15 M6 -30 q-6 -8 0 -15" stroke="#fff" stroke-width="3" fill="none"/>')
    P('</g>')
def table(y): P(f'<rect x="{T0}" y="{y}" width="{T1-T0}" height="13" rx="4" fill="#4d4d4d" {K}/><path d="M{T0+4} {y+13} ' + ' '.join('q11 16 22 0' for _ in range(16)) + f'" fill="#dedede" {K}/>')
def step(x, y): P(f'<rect x="{x}" y="{y-75}" width="46" height="10" rx="3" fill="#7a5a5a" {K}/><path d="M{x+7} {y-65} L{x+3} {y} M{x+39} {y-65} L{x+43} {y}" {K}/>')
def soft(x, y):
    P(f'<g transform="translate({x},{y})"><path d="M-34 0 L-34 -74 q22 -26 40 0 L10 -34 L34 -34 q10 4 8 14 L42 0 Z" fill="#d9d9d9" {K}/><path d="M-6 -34 q22 -12 44 0" fill="#eee" {K}/></g>')
def wood(x, y, tall=False, dusted=False):
    h = 170 if tall else 104
    P(f'<g transform="translate({x},{y})"><path d="M-24 0 L-24 {-h} M22 0 L22 -40 M-24 -40 L26 -40" stroke="#222" stroke-width="9" stroke-linecap="round"/><path d="M-24 {-h} L-24 -44" stroke="#7a5a5a" stroke-width="16"/></g>')
def shelf(n, x=250):
    P(f'<rect x="{x}" y="-560" width="116" height="8" fill="#4d4d4d" {K}/>')
    for i in range(n): cup(x+14+(i % 5)*22, -560 if i < 5 else -590, False)
def queen(x, y, s=1, pours=True, looks=-1):
    P(f'<path d="M{x} -1000 L{x} {y-46*s}" stroke="#fff" stroke-width="3"/><g transform="translate({x},{y}) scale({s})">')
    for d in (-1, 1):
        for a, b, e, f in ((30, -20, 92, -58), (34, -8, 112, -14), (32, 6, 104, 40), (26, 16, 76, 76)): P(f'<path d="M{d*a} {b} L{d*e} {f} L{d*(e+16)} {f+44}" stroke="#222" stroke-width="10" fill="none" stroke-linejoin="round" stroke-linecap="round"/>')
    P(f'<ellipse cx="0" cy="-14" rx="56" ry="44" fill="#6b6b6b" {K}/><circle cx="{looks*26}" cy="22" r="30" fill="#7d7d7d" {K}/>')
    for ex, ey, r in ((-12, 14, 8), (8, 14, 8), (-21, 27, 4), (18, 27, 4), (-3, 2, 4)): P(f'<circle cx="{looks*26+ex}" cy="{ey}" r="{r}" fill="#fff" stroke="#222" stroke-width="2"/><circle cx="{looks*26+ex+looks*2}" cy="{ey+2}" r="{r*.45}" fill="#111"/>')
    if pours: P(f'<g transform="translate({looks*100},58) rotate({looks*24})"><ellipse cx="0" cy="0" rx="24" ry="18" fill="#fff" {K}/><path d="M{looks*20} 2 L{looks*42} -14" stroke="#222" stroke-width="9"/></g>')
    P('</g>')
def room(steps=True):
    for y in TOPS: table(y)
    P(f'<rect x="-900" y="60" width="2300" height="600" fill="#4a4a4a"/>')
    if steps: step(-52 + 60, 0 - 0); step(306, -150)
WIDE = False
def hangs(x, y, s, wx, wy, pours=True):
    if WIDE: queen(wx, wy, 1.0, pours)
    else: queen(x, y, s, pours)
def saved(n):
    if WIDE: P('<g transform="translate(-270,330)">'); shelf(n, 0); P('</g>')
    else: shelf(n, 10)
def way(y, a, b): P(f'<path d="M{a} {y} L{b} {y}" stroke="#222" stroke-width="3" stroke-dasharray="4 9"/>')
def one(): hangs(250, -420, .9, 478, -236); saved(2); room(); cup(210, -150); way(-164, 330, 236); pokey(96, -150, 'catch')
def nothing(): hangs(262, -110, 1.05, 470, -92, False); saved(3); room(False); soft(66, 0); pokey(136, 0); cup(330, 0)
def two(): hangs(230, -430, .9, 478, -330); saved(4); room(); cup(262, -300); cup(150, -150); pokey(96, -300); soft(44, -300); way(-166, 150, 110); way(-316, 262, 150)
def three():
    P('<rect x="-900" y="60" width="2300" height="600" fill="#4a4a4a"/>'); saved(9); hangs(296, -210, 1.0, 440, -190); wood(300, 60, True); wood(94, 60); pokey(98, 22, 'sit', False)
    P(f'<rect x="156" y="8" width="72" height="9" rx="3" fill="#4d4d4d" {K}/><path d="M192 17 L192 58" stroke="#222" stroke-width="7"/>'); cup(192, 7)
SC = .5
def panel(px, py, w, h, x0, foot, f, title, text):
    P(f'<g transform="translate({px},{py})"><text x="0" y="-12" font-size="17" font-weight="700" fill="#111">{title}</text><svg x="0" y="0" width="{w*SC}" height="{h*SC}" viewBox="{x0} {-foot} {w} {h}" style="overflow:hidden"><rect x="{x0}" y="{-foot}" width="{w}" height="{h}" fill="#b9b9b9"/>'); f(); P('</svg>')
    P(f'<rect width="{w*SC}" height="{h*SC}" fill="none" stroke="#111" stroke-width="2"/>')
    for i, t in enumerate(text): P(f'<text x="0" y="{h*SC+20+i*18}" font-size="14" fill="#222">{t}</text>')
    P('</g>')
W, H = 1250, 1360
P(f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" font-family="Helvetica, Arial, sans-serif"><rect width="{W}" height="{H}" fill="#f2f2f2"/><text x="25" y="36" font-size="22" font-weight="700">5-10, gray. Upright: 440 px across, Pokey 89 tall. Dotted: the cup’s way, not drawn in the game</text>')
A = [(one, '1. One cup', ['She lets herself down, she pours, it slides.', 'He is at the end in time. It goes up on the shelf.'], ['Upright she hangs behind the tables. Sideways beside them, or she is cut off.']),
     (nothing, 'Pokey does nothing', ['She stops pouring and comes down to look.', 'She is happy. Behind him comes a chair.'], ['No new cup, no heart. One soft chair.']),
     (two, '2. Two cups and a chair', ['Which first? And who waits at one end', 'gets a chair pushed under him.'], ['Two cups at once, never on the two tables furthest apart.']),
     (three, '3. “Pokey. Sit.”', ['The last cup. The tall chair is taken.', 'The other one is wood. He sits down.'], ['The tables are cleared. Two wooden chairs.'])]
for i, (f, t, s, _) in enumerate(A): panel(25+i*306, 82, 440, 950, -40, 740, f, t, s)
P('<text x="25" y="655" font-size="22" font-weight="700">Sideways: the same tables, the view 540 high</text>')
WIDE = True
for i, (f, t, _, s) in enumerate(A): panel(25+(i % 2)*608, 700+(i//2)*325, 1170, 540, -400, 430, f, t, s)
P('</svg>'); print('<!doctype html><meta charset="utf-8"><body style="margin:0">' + ''.join(out))
