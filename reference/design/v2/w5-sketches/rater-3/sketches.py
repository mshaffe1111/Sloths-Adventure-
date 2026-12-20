"""Rough key-moment sketches for rater 3's World 5 directions (390x844, upright phone). Writes 5-N.html beside this file;
shoot.mjs renders each to 5-N.png with Playwright. Rough pictures of the idea, not art."""
import os

HERE = os.path.dirname(os.path.abspath(__file__))
W, H = 390, 844


def sky(top, bottom):
    return (f'<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{top}"/>'
            f'<stop offset="1" stop-color="{bottom}"/></linearGradient></defs><rect width="{W}" height="{H}" fill="url(#sky)"/>')


def bark(x, y, w, h=24, c='#7a5232'):
    return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="6" fill="{c}" stroke="#4a301c" stroke-width="2"/>'


def ring(x, y):
    return (f'<ellipse cx="{x}" cy="{y}" rx="18" ry="5" fill="#cfeeff" stroke="#ffffff" stroke-width="2" opacity="0.95"/>'
            f'<circle cx="{x+6}" cy="{y-2}" r="2.5" fill="#fff"/>')


def pokey(x, y, s=1.0, flip=False, upside=False, doily=False, eyes='open'):
    t = f'translate({x},{y}) scale({-s if flip else s},{-s if upside else s})'
    eye = ('<path d="M-9,-38 q4,3 8,0 M4,-38 q4,3 8,0" stroke="#222" stroke-width="2" fill="none"/>' if eyes == 'sleepy'
           else '<circle cx="-5" cy="-38" r="2.5" fill="#222"/><circle cx="8" cy="-38" r="2.5" fill="#222"/>')
    d = ('<ellipse cx="1" cy="-54" rx="16" ry="5" fill="#fff" stroke="#bbb"/><path d="M-15,-54 l3,6 l4,-5 l4,6 l4,-6 l4,6 l4,-5 l3,5"'
         ' fill="none" stroke="#ccc"/>') if doily else ''
    return (f'<g transform="{t}"><ellipse cx="0" cy="-18" rx="18" ry="20" fill="#a07850" stroke="#5c4026" stroke-width="2"/>'
            f'<circle cx="2" cy="-38" r="14" fill="#c8a47a" stroke="#5c4026" stroke-width="2"/>'
            f'<ellipse cx="2" cy="-37" rx="10" ry="6" fill="#e8d2b0"/>{eye}'
            f'<path d="M-14,-12 l-10,10 M14,-12 l10,10" stroke="#5c4026" stroke-width="4" stroke-linecap="round"/>{d}</g>')


def dot(x, y, s=1.0):
    return (f'<g transform="translate({x},{y}) scale({s})"><ellipse cx="0" cy="0" rx="9" ry="7" fill="#e05050" stroke="#7a2020"/>'
            f'<circle cx="7" cy="-5" r="5" fill="#e05050" stroke="#7a2020"/><path d="M11,-5 l6,1 l-6,2z" fill="#f0b020"/>'
            f'<circle cx="8" cy="-6" r="1.2" fill="#111"/><path d="M-4,-2 q-8,-8 -12,2" fill="#b03030"/></g>')


def chair(x, y, s=1.0, wrapped=False):
    c = '#eeeeee' if wrapped else '#d86a9a'
    return (f'<g transform="translate({x},{y}) scale({s})"><rect x="-22" y="-50" width="44" height="34" rx="10" fill="{c}" stroke="#7a2a50" stroke-width="2"/>'
            f'<rect x="-26" y="-20" width="52" height="16" rx="7" fill="{c}" stroke="#7a2a50" stroke-width="2"/>'
            f'<path d="M-20,-4 v14 M20,-4 v14" stroke="#6a4020" stroke-width="4"/></g>')


def orchid(x, y, open_=True, s=1.0, c='#e78fc0'):
    if open_:
        return (f'<g transform="translate({x},{y}) scale({s})"><ellipse cx="-12" cy="-6" rx="12" ry="7" fill="{c}"/>'
                f'<ellipse cx="12" cy="-6" rx="12" ry="7" fill="{c}"/><ellipse cx="0" cy="-14" rx="8" ry="11" fill="{c}"/>'
                f'<circle cx="0" cy="-6" r="4" fill="#f6e060"/></g>')
    return f'<g transform="translate({x},{y}) scale({s})"><path d="M-6,0 q6,-24 12,0z" fill="#8a4a72"/></g>'


def silk(x, y1, y2, sway=0):
    return (f'<path d="M{x},{y1} q{sway},{(y2-y1)/2} 0,{y2-y1}" stroke="#ffffff" stroke-width="2.5" fill="none" opacity="0.95"/>'
            f'<path d="M{x},{y1} q{sway},{(y2-y1)/2} 0,{y2-y1}" stroke="#7ab8e0" stroke-width="6" fill="none" opacity="0.45"/>')


def vine(x, y1, y2, sway=10):
    return f'<path d="M{x},{y1} q{sway},{(y2-y1)/2} 0,{y2-y1}" stroke="#3f8a2e" stroke-width="5" fill="none"/>'


def label(x, y, text, w=None, anchor='start'):
    lines = text.split('|')
    w = w or max(len(t) for t in lines) * 6.6 + 14
    h = 16 * len(lines) + 8
    x0 = x - w / 2 if anchor == 'middle' else x
    out = f'<rect x="{x0}" y="{y}" width="{w}" height="{h}" rx="6" fill="#fffdf4" fill-opacity="0.93" stroke="#555" stroke-width="1"/>'
    for i, t in enumerate(lines):
        tx = x if anchor == 'middle' else x + 7
        out += (f'<text x="{tx}" y="{y + 17 + 16*i}" font-family="Arial, sans-serif" font-size="12.5" fill="#222" '
                f'text-anchor="{anchor}">{t}</text>')
    return out


def arrow(x1, y1, x2, y2, c='#333'):
    return (f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="{c}" stroke-width="2" stroke-dasharray="5,4" marker-end="url(#ah)"/>')


def wrap(text, n=52):
    out, cur = [], ''
    for word in text.split():
        if len(cur) + len(word) + 1 > n:
            out.append(cur)
            cur = word
        else:
            cur = (cur + ' ' + word).strip()
    return '|'.join(out + [cur])


def title(n, name, game, line):
    return (label(10, 10, f'{n} {name}  ·  {game}', w=370) + label(10, 44, wrap(f'"{line}"'), w=370))


ARROWHEAD = '<defs><marker id="ah" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0,0 L6,3 L0,6z" fill="#333"/></marker></defs>'


def page(body):
    return (f'<!doctype html><html><head><meta charset="utf-8"><style>html,body{{margin:0;background:#fff}}</style></head><body>'
            f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}">{ARROWHEAD}{body}</svg></body></html>')


S = {}

# 5-1: the drip and the bounce chair
b = sky('#f7d58a', '#f3b0a0')
b += '<rect width="390" height="844" fill="none" stroke="#f48fb0" stroke-width="26" opacity="0.35"/>'  # drowsy pink edges
b += bark(0, 640, 390, 204) + bark(230, 470, 160, 22)
b += chair(150, 640, 1.3) + pokey(178, 468, 0.95) + arrow(150, 560, 176, 480)
b += '<path d="M40,330 q40,-30 80,0 q-40,20 -80,0z" fill="#5aa040" transform="rotate(14 80 330)"/>'
b += '<ellipse cx="96" cy="400" rx="4" ry="7" fill="#bfe6ff" stroke="#fff"/><ellipse cx="96" cy="450" rx="4" ry="7" fill="#bfe6ff" stroke="#fff"/>'
b += ring(96, 640) + pokey(70, 640, 0.95, eyes='sleepy') + dot(118, 620, 1.1)
b += label(20, 100, '1. A cold drip falls on a dew ring on bark:|standing under it wakes him. Bark is always safe.', w=330)
b += label(170, 360, '2. Bounce off the soft armchair|up to the ledge. Stay on it and|he sinks into "a very still chair".', w=210)
b += label(20, 700, 'Drowsy shows on HIM (eyelids, a nod) and the|soft pink screen edges. No bar. Dot sits on|the first dew rings so a child sees where to stand.', w=350)
b += title('5-1', 'Don\'t Sit', 'Wonder Boy (8)', 'the one where Pokey keeps falling asleep and the cold drips wake him')
S['5-1'] = b

# 5-2: the coati asleep on the cake stand
b = sky('#f8dc96', '#f5c08a') + bark(0, 660, 390, 184)
b += '<rect x="60" y="560" width="10" height="100" fill="#8a6a40"/><ellipse cx="65" cy="560" rx="58" ry="10" fill="#fff" stroke="#c9a"/>'
b += '<rect x="30" y="535" width="70" height="22" rx="6" fill="#f2a6c8"/>'
b += '<g><ellipse cx="65" cy="522" rx="34" ry="16" fill="#9a6a3a" stroke="#5a3a1a" stroke-width="2"/><circle cx="96" cy="516" r="11" fill="#9a6a3a" stroke="#5a3a1a"/>'
b += '<path d="M28,520 q-20,-20 -6,-34" stroke="#5a3a1a" stroke-width="6" fill="none"/><text x="100" y="490" font-size="20" font-family="Arial">z z</text></g>'
b += pokey(70, 506, 0.9) + arrow(110, 470, 200, 470)
b += vine(260, 300, 660, 8) + pokey(262, 450, 0.85)
b += '<rect x="300" y="300" width="90" height="20" rx="6" fill="#7a5232"/>'
b += '<rect x="320" y="600" width="8" height="60" fill="#8a6a40"/><ellipse cx="324" cy="600" rx="34" ry="7" fill="#fff" stroke="#c9a"/><rect x="304" y="584" width="40" height="14" rx="4" fill="#f2a6c8"/>'
b += label(20, 600, 'The coati ate, and sleeps where he ate:|a soft step Pokey climbs over.', w=250) if False else ''
b += label(14, 720, 'The coati is faster, but stops at every cake stand,|eats, and falls asleep. Pokey never eats, never stops,|and climbs over him. The vine is a shortcut he can\'t take.', w=362)
b += label(150, 380, 'Shortcut: the coati|can\'t climb.', w=130)
b += dot(170, 500, 1.1) + label(150, 520, 'Dot: "He\'s fast!"|Pokey: "He\'s hungry."', w=150)
b += title('5-2', 'Don\'t Eat', 'Kirby Super Star Ultra (68)', 'the one where you race the greedy coati and he keeps stopping to eat')
S['5-2'] = b

# 5-3: one silk room
b = sky('#f6d999', '#e8c39a') + '<rect x="15" y="150" width="360" height="560" rx="14" fill="#f3e3c0" stroke="#8a6a40" stroke-width="3" opacity="0.6"/>'
b += bark(15, 690, 360, 30) + bark(270, 300, 105, 20)
b += silk(200, 150, 640, 0) + silk(280, 150, 620, 0) + vine(240, 150, 690, 22)
b += pokey(246, 520, 0.85)
b += ring(50, 690) + '<g opacity="0.45">' + pokey(50, 690, 0.85) + '</g>'
b += arrow(205, 470, 70, 640, '#666')
b += label(30, 380, 'Touch the shining silk:|"boing", held a second,|then back at the door.|No heart lost.', w=150)
b += label(222, 640, 'Green vine SWAYS:|climb it.', w=130)
b += label(270, 230, 'Silk hangs|dead still', w=100)
b += label(20, 740, 'Each room is one phone screen. The door is a dew ring:|you pop back there and try again at once.|Hands never touch silk.', w=350)
b += title('5-3', 'Hands Off the Silk', 'Super Meat Boy (77)', 'the one with the little silk rooms where you pop right back and try again')
S['5-3'] = b

# 5-4: the dusk wave
b = sky('#f2b27a', '#c77a9a') + bark(0, 640, 390, 204)
for i, x in enumerate(range(20, 390, 40)):
    b += orchid(x, 640, open_=(x > 150), s=1.1)
b += '<rect x="0" y="420" width="150" height="220" fill="#5a3060" opacity="0.28"/>'
b += '<path d="M150,420 v220" stroke="#5a3060" stroke-width="3" stroke-dasharray="6,5"/>'
b += pokey(200, 640, 0.95) + arrow(230, 600, 300, 600)
b += ring(330, 640) + dot(330, 618, 1.0)
b += vine(360, 220, 520, 18)
b += label(14, 330, 'The orchids close behind him|at exactly his walking pace.|Walking always stays ahead.', w=220)
b += label(236, 530, 'Bark ring: the wave|STOPS here. Rest as|long as he likes.', w=150) + arrow(320, 586, 330, 628)
b += label(14, 720, 'Then a vine swing, a leaf glide over closing blooms,|warm steam to ride, a net: every move, one run.', w=360)
b += title('5-4', 'Barely Afternoon', 'Jungle Hunt (2)', 'the one where the flowers close behind you as the sun goes')
S['5-4'] = b

# 5-5: the fork with her mark
b = sky('#e9a37e', '#9a6a90') + bark(0, 660, 390, 184)
b += '<rect x="230" y="260" width="40" height="400" fill="#6a4a2a" stroke="#3a2a1a" stroke-width="2"/>'
b += '<circle cx="250" cy="420" r="12" fill="none" stroke="#fff" stroke-width="3"/><path d="M250,408 v-16 m-6,6 l6,-6 l6,6" stroke="#fff" stroke-width="3" fill="none"/>'
b += bark(250, 280, 140, 18) + vine(274, 280, 660, 6)
b += chair(330, 660, 1.0) + chair(380, 660, 0.9, wrapped=True)
b += '<path d="M310,612 l14,10 l-10,8" stroke="#666" stroke-width="2" fill="none"/>'
b += pokey(190, 660, 0.95) + dot(215, 600, 1.0) + arrow(215, 585, 245, 430, '#fff')
b += label(14, 130, 'Her circle on the trunk points up:|HER way is the climb (short, awake).', w=260)
b += label(280, 480, 'Soft way:|easy, longer,|sleepy. Torn|chair: she|got out.', w=106)
b += label(14, 720, 'Every fork shows her mark; a child follows it.|A grown-up takes the unmarked high branch for the album.|Ends on the orchid branch: the pouch scene.', w=362)
b += title('5-5', 'Where She Ran', 'Hollow Knight (88)', 'the one where you follow Meeca\'s little circles on the trees')
S['5-5'] = b

# 5-6: the butler and the pot
b = sky('#d98a6a', '#7a5070') + bark(0, 660, 390, 184)
b += '<g transform="translate(110,660)"><ellipse cx="0" cy="-40" rx="26" ry="22" fill="#3a2a3a"/><rect x="-14" y="-62" width="28" height="22" fill="#fff"/>'
b += '<circle cx="0" cy="-74" r="14" fill="#3a2a3a"/><path d="M-26,-40 l-16,30 M26,-40 l16,30 M-20,-30 l-26,24 M20,-30 l26,24" stroke="#3a2a3a" stroke-width="4"/>'
b += '<path d="M12,-58 l40,-8" stroke="#3a2a3a" stroke-width="4"/><ellipse cx="62" cy="-48" rx="22" ry="5" fill="#ddd" transform="rotate(30 62 -48)"/></g>'
b += label(40, 520, '"How RUDE."', w=90)
b += pokey(200, 660, 0.95) + arrow(225, 620, 280, 620)
b += '<g transform="translate(300,420) rotate(40)"><ellipse cx="0" cy="0" rx="26" ry="20" fill="#e8e0f0" stroke="#666"/><path d="M24,-4 l22,-10" stroke="#666" stroke-width="5"/></g>'
b += '<path d="M330,430 l40,60" stroke="#c98a40" stroke-width="10" opacity="0.8"/><path d="M325,436 l40,60" stroke="#7a5a3a" stroke-width="2"/>'
b += '<path d="M340,510 v-90" stroke="#555" stroke-width="2"/><path d="M325,520 h50 l-6,30 h-38z" fill="#b07a4a" stroke="#555"/>'
b += label(14, 300, 'Walk straight past while he bows: he drops the tray.|Walk into the pot: it tips, tea runs down the trough,|the basket fills, and a platform lifts him.', w=362)
b += label(14, 720, 'Stop to be polite and he pours: steam, a sleepy nod.|Being rude is just: keep walking.', w=330)
b += title('5-6', 'No Tea. Be Rude.', 'Earthworm Jim (41)', 'the one where you\'re rude to the spider butlers and it\'s really funny')
S['5-6'] = b

# 5-7: under the garden
b = sky('#6a5a8a', '#2e2a4a')
b += '<rect x="0" y="330" width="390" height="40" fill="#5a8a4a" stroke="#2a4a2a" stroke-width="2"/>'
b += chair(80, 330, 1.0, wrapped=True) + chair(250, 330, 1.0, wrapped=True)
b += '<text x="96" y="268" font-size="16" fill="#fff" font-family="Arial">z</text><text x="266" y="268" font-size="16" fill="#fff" font-family="Arial">z</text>'
b += '<rect x="0" y="370" width="390" height="474" fill="#3a2a2a" opacity="0.65"/>'
b += '<path d="M0,440 q100,20 200,0 t200,10" stroke="#7a5232" stroke-width="10" fill="none"/>'
b += '<path d="M70,370 v40 M90,370 v40 M240,370 v40 M260,370 v40" stroke="#6a4020" stroke-width="4"/>'
b += pokey(190, 450, 0.9, upside=True)
b += ring(320, 446) + '<ellipse cx="60" cy="436" rx="14" ry="8" fill="#333"/>'
b += silk(150, 370, 560, 0)
b += label(14, 130, 'The top road: the guests who sat, still sitting,|wrapped and snoring. Then the lawn turns to silk.', w=362)
b += label(14, 520, 'He crosses BACK under the same garden, hanging|on the roots: chair legs and dangling feet above.|Silk hanging down: never touched.', w=362)
b += label(220, 470, 'Bark knot: wait here|till the beetle turns.', w=160)
b += label(14, 720, 'The place you just walked, seen from below.', w=300)
b += title('5-7', 'The Guests Who Sat', 'Symphony of the Night (51)', 'the one where the floor turns to silk and you go back under it, hanging')
S['5-7'] = b

# 5-8: the wonder
b = sky('#141a3a', '#2a2a5a')
for i in range(40):
    b += f'<circle cx="{(i*97)%390}" cy="{(i*53)%600+120}" r="1.6" fill="#fff" opacity="0.7"/>'
b += bark(0, 700, 390, 144, '#3a2a2a')
b += '<g transform="translate(195,700)">' + ''.join(
    f'<ellipse cx="0" cy="-70" rx="22" ry="60" fill="#f4f0ff" opacity="0.9" transform="rotate({a})"/>' for a in range(0, 360, 45)) + '<circle cx="0" cy="0" r="14" fill="#fff6a0"/></g>'
for (x, y) in [(70, 560), (150, 470), (250, 400), (330, 320)]:
    b += orchid(x, y, True, 1.3, '#bfa8ff') + f'<path d="M{x},{y+6} v20" stroke="#bfa8ff" stroke-width="2" stroke-dasharray="3,3"/>'
b += '<path d="M20,420 q170,-120 360,-40" stroke="#cfe8ff" stroke-width="3" fill="none" opacity="0.8"/>'
b += pokey(150, 456, 0.85)
b += arrow(170, 430, 240, 400, '#ffe080')
b += label(14, 120, 'The moonflower opens and the whole clearing changes:|blooms float up as steps, the silk lights up, petals rise.', w=362)
b += label(14, 600, 'Keep walking from bloom to bloom. Stop to look|and the scent takes him back to the ring.', w=330)
b += label(220, 240, 'The camera drifts back|toward the flower, as|if it wants to stay.', w=165)
b += label(14, 750, 'Then: the place she was caught, and her last|carving: DON\'T STOP TO LOOK. LOVE, M.', w=362)
b += title('5-8', 'Don\'t Stop to Look', 'Super Mario Bros. Wonder (100)', 'the one where the garden lights up like magic and you mustn\'t stop')
S['5-8'] = b

# 5-9: the table
b = sky('#5a4a7a', '#a0708a') + '<rect x="0" y="600" width="390" height="244" fill="#f4eee4" stroke="#bba" stroke-width="2"/>'
b += '<path d="M0,600 q20,14 40,0 t40,0 t40,0 t40,0 t40,0 t40,0 t40,0 t40,0 t40,0 t40,0" fill="none" stroke="#ddd" stroke-width="3"/>'
b += '<g transform="translate(70,600)"><rect x="-20" y="-40" width="40" height="40" rx="6" fill="#fff" stroke="#999"/><ellipse cx="0" cy="-2" rx="34" ry="6" fill="#fff" stroke="#999"/></g>'
b += '<g><rect x="150" y="594" width="80" height="6" rx="3" fill="#c0c8d0"/><ellipse cx="146" cy="597" rx="14" ry="6" fill="#c0c8d0"/></g>' + ring(146, 594)
b += '<rect x="282" y="420" width="6" height="180" fill="#c0c0c0"/>' + ''.join(
    f'<ellipse cx="285" cy="{y}" rx="{r}" ry="8" fill="#fff" stroke="#999"/><rect x="{285-r+8}" y="{y-24}" width="{2*r-16}" height="22" rx="5" fill="#f2a6c8"/>'
    for (y, r) in [(600, 60), (520, 44), (440, 30)])
b += '<g opacity="0.9">' + ''.join(f'<line x1="215" y1="{y}" x2="250" y2="{y+30}" stroke="#fff" stroke-width="1.5"/>' for y in range(430, 580, 14)) + '</g>'
b += pokey(180, 594, 0.95, doily=True)
for x in (40, 120, 200, 280, 360):
    b += f'<circle cx="{x}" cy="200" r="9" fill="#ffd060" opacity="0.9"/><path d="M{x},185 v6" stroke="#888"/>'
b += label(14, 230, 'Lanterns light one by one ahead of him: she is watching.', w=362)
b += label(14, 300, 'First silk touch: a doily on his head (you can see it).|Second touch: a heart. A cold drip clears it.', w=362)
b += label(80, 650, 'Spoons are cold metal: the dew|rings, the only places to stand.', w=230)
b += label(14, 730, 'Webs part for a steady walk; jump in and they tangle.|Cups are steps, the cake stand three tiers. The head|chair, its cup still full: he walks past it.', w=362)
b += title('5-9', 'All That Silk', 'Ghosts \'n Goblins (6)', 'the one where you climb her tea table, and the silk leaves a doily on your head')
S['5-9'] = b

for k, v in S.items():
    with open(os.path.join(HERE, f'{k}.html'), 'w') as f:
        f.write(page(v))
print('wrote', len(S))
