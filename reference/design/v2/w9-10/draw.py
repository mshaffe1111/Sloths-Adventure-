# The gray sketches of 9-10 (w9-10.md): plain shapes, to scale (1 = one px of the game's world; Pokey is 89 tall). python3 draw.py > rounds.html
STONE, GAP = 21, 1
WX0, WX1 = 306, 372            # the wall
LAV = '#8d8d8d'                # lava: light, with a wavy line. Black crust: dark
out = []
def P(s): out.append(s)

def pokey(x, y, pose='stand'):
    P(f'<g transform="translate({x},{y})">')
    P('<ellipse cx="0" cy="-34" rx="22" ry="33" fill="#e9e9e9" stroke="#222" stroke-width="3"/><circle cx="3" cy="-72" r="17" fill="#e9e9e9" stroke="#222" stroke-width="3"/><circle cx="9" cy="-74" r="3" fill="#222"/>')
    if pose == 'tap': P('<path d="M14 -46 L48 -50" stroke="#222" stroke-width="9" stroke-linecap="round"/>')
    elif pose == 'pot':
        P('<path d="M-14 -50 L-14 -100 M16 -50 L14 -100" stroke="#222" stroke-width="8" stroke-linecap="round"/><path d="M-24 -126 L24 -126 L17 -100 L-17 -100 Z" fill="#cfcfcf" stroke="#222" stroke-width="3"/><path d="M-20 -119 L20 -119" stroke="#777" stroke-width="3"/>')
    else: P('<path d="M12 -44 L20 -22" stroke="#222" stroke-width="8" stroke-linecap="round"/>')
    P('</g>')

def coal(x, y, r=17, white=False, lab=''):
    P(f'<circle cx="{x}" cy="{y}" r="{r*2.1}" fill="#fff" opacity="{.55 if white else .28}"/><circle cx="{x}" cy="{y}" r="{r}" fill="{"#fff" if white else "#3a3a3a"}" stroke="#111" stroke-width="3"/>')
    if not white: P(f'<path d="M{x-8} {y+3} L{x-1} {y-5} L{x+8} {y+2}" stroke="#ddd" stroke-width="3" fill="none"/>')
    if lab: P(f'<text x="{x}" y="{y-r-9}" font-size="22" text-anchor="middle" font-weight="700" fill="#111">{lab}</text>')

def way(d): P(f'<path d="{d}" stroke="#222" stroke-width="3" stroke-dasharray="4 9" stroke-linecap="round" fill="none"/>')

def wall(n, lone=False):
    for i in range(n):
        y = -(i+1)*(STONE+GAP); dx = (0, 5, -4, 3, -2)[i % 5]; tone = ('#5c5c5c', '#6b6b6b', '#626262')[i % 3]
        P(f'<rect x="{WX0+dx}" y="{y}" width="{WX1-WX0}" height="{STONE}" rx="6" fill="{tone}" stroke="#222" stroke-width="3"/>')

def drake(mode, x=470):
    # he sits behind it, his snout to the left. all: whole; head low or high
    c, k = '#9d9d9d', 'stroke="#222" stroke-width="4"'
    if mode == 'hid':
        for sx in (306, 334, 362): P(f'<path d="M{sx-4} -340 L{sx+14} -384 L{sx+26} -340 Z" fill="#d8d8d8" stroke="#222" stroke-width="3"/>')
        P(f'<path d="M{WX1+40} -2 C{WX1+150} -8 {WX1+250} -60 {WX1+330} -14 C{WX1+270} -34 {WX1+160} 6 {WX1+40} 0 Z" fill="{c}" {k}/>')
        return
    if mode == 'eyes':   # all of him that is seen: a brow and two eyes over the top stone
        P(f'<path d="M286 -330 C286 -396 392 -396 392 -330 Z" fill="{c}" {k}/>')
        for ex in (320, 358): P(f'<circle cx="{ex}" cy="-362" r="14" fill="#fff" stroke="#222" stroke-width="3"/><circle cx="{ex-5}" cy="-358" r="6" fill="#111"/>')
        return
    hx, hy = {'plays': (326, -282), 'laughs': (318, -232), 'near': (300, -205)}[mode]
    bx = {'near': 420}.get(mode, 480)
    P(f'<path d="M{bx+70} -10 C{bx+200} 0 {bx+300} -10 {bx+330} -60 C{bx+290} -34 {bx+180} -50 {bx+90} -70 Z" fill="{c}" {k}/>')
    P(f'<path d="M{bx-80} 0 C{bx-110} -150 {hx+60} {hy+120} {hx+34} {hy+14} L{hx+100} {hy-8} C{bx+40} {hy+60} {bx+110} -180 {bx+110} 0 Z" fill="{c}" {k}/>')
    for j, (a, b) in enumerate([(.0, 0), (.22, 0), (.44, 0), (.64, 0), (.82, 0)]):
        sx = hx+100+(bx+104-hx-100)*a; sy = hy-4+(-120-hy)*a**1.25
        P(f'<path d="M{sx-4} {sy+12} L{sx+26} {sy-24} L{sx+22} {sy+26} Z" fill="#d8d8d8" stroke="#222" stroke-width="3"/>')
    P(f'<path d="M{hx-64} {hy+20} C{hx-70} {hy-8} {hx-20} {hy-20} {hx+4} {hy-34} C{hx+50} {hy-46} {hx+108} {hy-26} {hx+100} {hy+12} C{hx+90} {hy+42} {hx-20} {hy+46} {hx-64} {hy+20} Z" fill="{c}" {k}/>')
    P(f'<circle cx="{hx+22}" cy="{hy-14}" r="11" fill="#fff" stroke="#222" stroke-width="3"/><circle cx="{hx+17}" cy="{hy-12}" r="5" fill="#111"/>')
    if mode in ('laughs',): P(f'<path d="M{hx-56} {hy+24} C{hx-30} {hy+58} {hx+20} {hy+54} {hx+36} {hy+28}" fill="#444" {k}/>')
    else: P(f'<path d="M{hx-50} {hy+22} C{hx-20} {hy+32} {hx+10} {hy+30} {hx+34} {hy+18}" fill="none" {k}/>')

def ground(kind):
    if kind == 'bank':
        P('<rect x="-900" y="0" width="1146" height="600" fill="#4a4a4a"/>'); lava(246, 304)
    elif kind == 'stones':
        lava(-900, 304)
        for x0, black in ((-24, False), (66, True), (156, False)):
            P(f'<rect x="{x0}" y="0" width="74" height="52" rx="8" fill="{"#2c2c2c" if black else "#c9c9c9"}" stroke="#222" stroke-width="3"/>')
            if not black: P(f'<path d="M{x0+14} 12 l12 12 l-6 12 M{x0+44} 8 l-6 16 l14 14" stroke="#666" stroke-width="3" fill="none"/>')
        P('<rect x="-900" y="0" width="850" height="600" fill="#4a4a4a"/>')
    else: P('<rect x="-900" y="0" width="1210" height="600" fill="#3a3a3a"/>')
    P('<rect x="304" y="0" width="1500" height="600" fill="#4a4a4a"/>')

def lava(a, b):
    P(f'<rect x="{a}" y="14" width="{b-a}" height="600" fill="{LAV}"/>')
    w = ''.join(f' q9 -9 18 0 q9 9 18 0' for _ in range(int((b-a)//36)))
    P(f'<path d="M{a} 18{w}" stroke="#f4f4f4" stroke-width="4" fill="none"/>')

def spark(x, y): P(f'<circle cx="{x}" cy="{y}" r="20" fill="#fff" opacity=".5"/><circle cx="{x}" cy="{y}" r="9" fill="#fff" stroke="#111" stroke-width="3"/><path d="M{x-3} {y-11} q3 -9 0 -15" stroke="#111" stroke-width="3" fill="none"/>')

def one():
    drake('hid'); wall(15); ground('bank'); pokey(96, 0, 'tap')
    way('M322 -372 C290 -420 190 -400 164 -60'); way('M166 -44 C220 -100 270 -70 300 -20'); coal(160, -40)
    P('<path d="M348 -396 q-14 -14 2 -26 q14 -12 2 -26" stroke="#eee" stroke-width="7" fill="none" stroke-linecap="round"/>')
def nothing():
    drake('eyes'); wall(15); ground('bank'); pokey(96, 0); coal(190, -17)
def two():
    drake('plays'); wall(10); ground('stones'); pokey(103, 0, 'tap')
    way('M258 -262 C220 -300 180 -240 162 -80'); way('M170 -62 C220 -120 270 -110 300 -60'); coal(160, -58)
def three():
    P('<g transform="translate(0,-34)">'); drake('laughs'); P('</g>')
    wall(3); ground('firm'); pokey(60, -58); P('<ellipse cx="60" cy="-3" rx="24" ry="5" fill="#111" opacity=".45"/><ellipse cx="480" cy="-6" rx="110" ry="8" fill="#111" opacity=".45"/>')
    P('<g transform="translate(262,-86) rotate(-28)"><rect x="-33" y="-11" width="66" height="21" rx="6" fill="#6b6b6b" stroke="#222" stroke-width="3"/></g>')
    coal(170, -17); spark(-6, -10)
def end():
    ground('firm'); drake('near', 0); wall(1); pokey(96, 0, 'pot'); coal(96, -190, 24, True); way('M234 -212 C210 -290 130 -290 100 -218'); spark(46, -10)

SC = .5
def panel(px, py, w, h, x0, foot, f, title, text):
    """a view w x h of the world, its left edge at x0, the floor `foot` from its top"""
    P(f'<g transform="translate({px},{py})"><text x="0" y="-12" font-size="17" font-weight="700" fill="#111">{title}</text>')
    P(f'<svg x="0" y="0" width="{w*SC}" height="{h*SC}" viewBox="{x0} {-foot} {w} {h}" style="overflow:hidden"><rect x="{x0}" y="{-foot}" width="{w}" height="{h}" fill="#b9b9b9"/>'); f(); P('</svg>')
    P(f'<rect width="{w*SC}" height="{h*SC}" fill="none" stroke="#111" stroke-width="2"/>')
    for i, t in enumerate(text): P(f'<text x="0" y="{h*SC+20+i*18}" font-size="14" fill="#222">{t}</text>')
    P('</g>')

W, H = 1250, 1345
P(f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" font-family="Helvetica, Arial, sans-serif"><rect width="{W}" height="{H}" fill="#f2f2f2"/>')
P('<text x="25" y="36" font-size="22" font-weight="700">9-10, gray. Upright: 440 px of the world across, Pokey 89 tall. Dotted: the coal’s way, not drawn in the game</text>')
U = [(one, '1. The wall', ['One coal back,', 'one stone less.', 'The wall sinks.']), (nothing, 'Pokey does nothing', ['Two eyes come up.', 'He does nothing, too.', 'Pokey moves: gone.']), (two, '2. The floor', ['Don’t let it land', 'on my stone! Black', 'holds, pale sinks.']), (three, '3. Your turn', ['I hop. He hops, too.', 'BOOM: a stone falls.', 'Mine, his, ours.']), (end, 'The last one', ['White, slow. Thumb off.', 'He holds up the pot.', 'The fire goes in.'])]
for i, (f, t, s) in enumerate(U): panel(25+i*243, 82, 440, 950, -36, 610, f, t, s)
P('<text x="25" y="672" font-size="22" font-weight="700">Sideways: the same room, the same numbers, more of him</text>')
L = [(one, '1. The wall', ['He thinks nobody sees him: his spikes, his tail.']), (two, '2. The floor', ['His head is over it now. He laughs, and it spills.']), (three, '3. Your turn', ['He is much too big to copy a sloth behind a wall.']), (end, 'The last one', ['One stone is left. He just steps over it.'])]
for i, (f, t, s) in enumerate(L): panel(25+(i % 2)*608, 715+(i//2)*322, 1170, 520, -260, 440, f, t, s)
P('</svg>')
print('<!doctype html><meta charset="utf-8"><body style="margin:0">' + ''.join(out))
