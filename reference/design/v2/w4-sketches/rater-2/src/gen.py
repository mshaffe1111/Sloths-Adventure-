"""Rough key-moment sketches for rater 2's World 4 directions (390x844, portrait). Writes one HTML per stage."""
import os, sys

OUT = sys.argv[1]
os.makedirs(OUT, exist_ok=True)

W, H = 390, 844
FONT = "font-family: 'Trebuchet MS', Verdana, sans-serif"


def pokey(x, y, s=1.0, pose="stand", flip=False):
    """Pokey: feet at (x, y), about 62*s px tall."""
    f = -1 if flip else 1
    g = f'<g transform="translate({x},{y}) scale({f*s},{s})">'
    body = '<ellipse cx="0" cy="-26" rx="17" ry="22" fill="#8a5a34" stroke="#3b2414" stroke-width="2"/>'
    head = ('<circle cx="4" cy="-50" r="13" fill="#9b6a40" stroke="#3b2414" stroke-width="2"/>'
            '<ellipse cx="7" cy="-50" rx="8" ry="6" fill="#e8cfa3"/>'
            '<ellipse cx="4" cy="-51" rx="3" ry="2" fill="#3b2414"/><ellipse cx="11" cy="-51" rx="3" ry="2" fill="#3b2414"/>'
            '<circle cx="8" cy="-47" r="1.5" fill="#3b2414"/>')
    if pose == "hang":  # arms up
        arms = ('<path d="M-10,-40 L-6,-72" stroke="#6b4426" stroke-width="6" stroke-linecap="round"/>'
                '<path d="M10,-40 L8,-72" stroke="#6b4426" stroke-width="6" stroke-linecap="round"/>')
    elif pose == "climb":
        arms = ('<path d="M-10,-38 L-14,-66" stroke="#6b4426" stroke-width="6" stroke-linecap="round"/>'
                '<path d="M10,-36 L16,-50" stroke="#6b4426" stroke-width="6" stroke-linecap="round"/>')
    elif pose == "slide":
        arms = ('<path d="M-8,-36 L-28,-46" stroke="#6b4426" stroke-width="6" stroke-linecap="round"/>'
                '<path d="M10,-36 L26,-30" stroke="#6b4426" stroke-width="6" stroke-linecap="round"/>')
    else:
        arms = ('<path d="M-12,-34 L-16,-14" stroke="#6b4426" stroke-width="6" stroke-linecap="round"/>'
                '<path d="M12,-34 L16,-14" stroke="#6b4426" stroke-width="6" stroke-linecap="round"/>')
    legs = ('<path d="M-7,-8 L-9,0" stroke="#6b4426" stroke-width="6" stroke-linecap="round"/>'
            '<path d="M7,-8 L9,0" stroke="#6b4426" stroke-width="6" stroke-linecap="round"/>')
    return g + arms + legs + body + head + '</g>'


def leaf(x, y, s=1.0):
    return (f'<g transform="translate({x},{y}) scale({s})"><path d="M-34,0 Q0,-26 34,0 Q0,-8 -34,0Z" fill="#3fa34d" stroke="#1d5c27" stroke-width="2"/>'
            '<path d="M-30,-1 L30,-1" stroke="#1d5c27" stroke-width="1.5"/></g>')


def dot(x, y, s=1.0, flip=False):
    f = -1 if flip else 1
    return (f'<g transform="translate({x},{y}) scale({f*s},{s})"><ellipse cx="0" cy="0" rx="10" ry="8" fill="#3b82f6" stroke="#1e3a8a" stroke-width="2"/>'
            '<circle cx="6" cy="-6" r="6" fill="#60a5fa" stroke="#1e3a8a" stroke-width="2"/><circle cx="8" cy="-7" r="1.5" fill="#111"/>'
            '<path d="M11,-6 L17,-4 L11,-3Z" fill="#f59e0b"/><path d="M-4,-2 Q-14,-14 -18,-4" fill="#93c5fd" stroke="#1e3a8a" stroke-width="1.5"/></g>')


def label(x, y, text, size=14, anchor="middle", color="#0f172a", bg=None, weight="bold"):
    out = ""
    if bg:
        w = len(text) * size * 0.56 + 14
        bx = x - w / 2 if anchor == "middle" else (x - 7 if anchor == "start" else x - w + 7)
        out += f'<rect x="{bx}" y="{y - size}" width="{w}" height="{size + 9}" rx="6" fill="{bg}" opacity="0.92"/>'
    out += f'<text x="{x}" y="{y}" font-size="{size}" text-anchor="{anchor}" fill="{color}" font-weight="{weight}" style="{FONT}">{text}</text>'
    return out


def caption(stage, title, line1, line2=""):
    out = f'<rect x="0" y="{H-150}" width="{W}" height="150" fill="#0f172a" opacity="0.88"/>'
    out += label(16, H - 118, f"{stage}  {title}", 16, "start", "#fef3c7")
    out += label(16, H - 88, line1, 13, "start", "#e2e8f0", weight="normal")
    if line2:
        out += label(16, H - 66, line2, 13, "start", "#e2e8f0", weight="normal")
    out += label(16, H - 30, "Rater 2 rough sketch, key moment. Not final art.", 11, "start", "#94a3b8", weight="normal")
    return out


def sky(top="#9ec9e6", bottom="#eef6fb"):
    return (f'<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{top}"/><stop offset="1" stop-color="{bottom}"/></linearGradient>'
            '<linearGradient id="mist" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff" stop-opacity="0"/><stop offset="1" stop-color="#ffffff" stop-opacity="1"/></linearGradient></defs>'
            f'<rect width="{W}" height="{H}" fill="url(#sky)"/>')


def falls(x, w, y0=0, y1=H):
    out = f'<rect x="{x}" y="{y0}" width="{w}" height="{y1-y0}" fill="#cfe3ea" opacity="0.85"/>'
    for i in range(6):
        xx = x + 6 + i * (w - 12) / 5
        out += f'<path d="M{xx},{y0} L{xx+3},{y1}" stroke="#ffffff" stroke-width="3" opacity="0.7"/>'
    return out


def page(svg):
    return (f'<!doctype html><html><head><meta charset="utf-8"><style>html,body{{margin:0;background:#fff}}</style></head>'
            f'<body><svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}">{svg}</svg></body></html>')


S = {}

# 4-1: hanging over the white nothing, Dot on his claw, panel 1
s = sky("#b8cfdc", "#f4f8fa")
s += falls(300, 50, 80, 560)
s += '<path d="M0,0 L170,0 L190,120 L150,260 L175,330 L0,330Z" fill="#6f6a62" stroke="#3f3b35" stroke-width="3"/>'
s += '<path d="M150,262 L205,250 L196,272 L152,280Z" fill="#8a8378" stroke="#3f3b35" stroke-width="2"/>'  # broken lip
s += label(240, 248, "the cut ledge", 12, "start", "#334155", weight="normal")
s += '<path d="M168,200 Q172,300 178,410" stroke="#3f7d32" stroke-width="5" fill="none"/>'  # vine
s += pokey(178, 470, 1.15, "hang")
s += dot(206, 392, 1.0)
s += label(232, 380, "Dot pulls at his claw", 12, "start", "#1e3a8a", weight="normal")
s += '<ellipse cx="120" cy="190" rx="26" ry="8" fill="#000" opacity="0.18"/>'
s += label(30, 176, "rock shadow grows", 11, "start", "#334155", weight="normal")
s += f'<rect x="0" y="520" width="{W}" height="180" fill="url(#mist)"/>'
s += label(195, 640, "the long white nothing", 15, "middle", "#94a3b8")
s += '<rect x="20" y="30" width="350" height="96" rx="12" fill="#fffbeb" stroke="#92400e" stroke-width="2"/>'
s += label(36, 62, "Pokey: I'm looking down.", 15, "start", "#78350f")
s += label(36, 90, "Dot: Don't look at the down!", 15, "start", "#1e3a8a")
s += label(36, 114, "Look at the up! The up is nice!", 15, "start", "#1e3a8a")
s += caption("4-1", "Out of the gorge (Ninja Gaiden)", "Panel between pitches: the act card's own lines,", "then the next pitch is harder. Dot holds his claw all the way.")
S["4-1"] = s

# 4-3: stand still, the frond unrolls into a bridge
s = sky("#7fa99a", "#e5f1ea")
s += falls(0, 70, 0, 700)
s += '<rect x="70" y="470" width="120" height="240" fill="#4d7c47" stroke="#284a24" stroke-width="3"/>'
s += '<rect x="280" y="470" width="110" height="240" fill="#4d7c47" stroke="#284a24" stroke-width="3"/>'
s += '<rect x="190" y="560" width="90" height="150" fill="#9fc3cf" opacity="0.8"/>'
s += label(235, 640, "gap", 13, "middle", "#1e3a5f")
# unrolling frond as bridge
s += '<path d="M186,472 Q235,452 278,470" stroke="#2f8f3b" stroke-width="10" fill="none" stroke-linecap="round"/>'
for i in range(7):
    xx = 196 + i * 12
    s += f'<path d="M{xx},466 l-4,-12" stroke="#2f8f3b" stroke-width="3"/>'
s += '<circle cx="186" cy="470" r="9" fill="none" stroke="#2f8f3b" stroke-width="5"/>'
s += pokey(150, 470, 1.1, "stand")
s += label(150, 380, "standing still", 13, "middle", "#0f3d1a", bg="#ecfdf5")
s += label(240, 430, "the frond unrolls", 13, "middle", "#0f3d1a", bg="#ecfdf5")
# curled frond far away
s += '<path d="M330,470 Q330,430 350,428 Q368,430 362,446 Q356,456 346,450" stroke="#2f8f3b" stroke-width="6" fill="none"/>'
s += label(335, 410, "too far: stays curled", 11, "middle", "#334155", weight="normal")
# note leaf
s += '<ellipse cx="320" cy="250" rx="52" ry="30" fill="#86c27a" stroke="#2f6b2a" stroke-width="2"/>'
s += label(320, 246, "Meeca's note", 12, "middle", "#14532d")
s += label(320, 262, "(opens if he waits)", 10, "middle", "#14532d", weight="normal")
s += dot(110, 300, 1.0)
s += caption("4-3", "Not in a hurry (Braid)", "One rule, a new twist each room: the path grows", "only while he stands still. Grandma's frond, seen happening.")
S["4-3"] = s

# 4-4: swinging on the soldiers' lines in the storm, a horn slackens a line
s = sky("#4b5a6b", "#a9b6c2")
for i in range(9):
    xx = 20 + i * 45
    s += f'<path d="M{xx},40 l-30,120" stroke="#dbe5ee" stroke-width="1.5" opacity="0.5"/>'
s += '<rect x="20" y="120" width="14" height="40" fill="#5b3a1e"/><rect x="356" y="110" width="14" height="40" fill="#5b3a1e"/>'
s += '<path d="M27,130 L363,120" stroke="#c8b07a" stroke-width="3"/>'  # top cable
s += label(195, 104, "the soldiers' lines", 13, "middle", "#f8fafc")
s += '<path d="M110,128 L150,360" stroke="#c8b07a" stroke-width="4"/>'
s += pokey(152, 420, 1.05, "hang")
s += '<path d="M120,450 Q160,500 230,470" stroke="#e2e8f0" stroke-width="2" stroke-dasharray="6 6" fill="none"/>'
s += label(240, 500, "let go at the top", 12, "start", "#f8fafc", weight="normal")
# slack line
s += '<path d="M280,124 Q300,300 268,380" stroke="#c8b07a" stroke-width="4" fill="none" stroke-dasharray="10 4"/>'
s += label(262, 300, "HORN:", 13, "end", "#fde68a")
s += label(262, 318, "this line", 12, "end", "#fde68a", weight="normal")
s += label(262, 334, "goes slack", 12, "end", "#fde68a", weight="normal")
# chimes
s += '<rect x="356" y="150" width="4" height="40" fill="#5b3a1e"/><path d="M358,190 l-10,26 M358,190 l0,28 M358,190 l10,26" stroke="#e7d49a" stroke-width="3"/>'
s += label(384, 236, "chimes swing:", 11, "end", "#f8fafc", weight="normal")
s += label(384, 250, "gust coming", 11, "end", "#f8fafc", weight="normal")
s += dot(210, 360, 1.0)
s += f'<rect x="0" y="560" width="{W}" height="140" fill="url(#mist)"/>'
s += label(195, 660, "no ground at all", 15, "middle", "#64748b")
s += caption("4-4", "Both hands (Bionic Commando)", "The swing is the jump for the whole stretch.", "Thunder is a gust; a horn slackens a line.")
S["4-4"] = s

# 4-5: netting; Pokey holds a gap open, Dot slips through
s = sky("#9ec2d4", "#eef6fb")
s += falls(0, 390, 0, 700)
s += '<rect x="30" y="140" width="330" height="440" fill="none" stroke="#5c4a32" stroke-width="3"/>'
for i in range(12):
    s += f'<path d="M{30+i*30},140 L{30+i*30},580" stroke="#6b5a40" stroke-width="2"/>'
for j in range(16):
    s += f'<path d="M30,{140+j*30} L360,{140+j*30}" stroke="#6b5a40" stroke-width="2"/>'
s += '<ellipse cx="200" cy="330" rx="46" ry="34" fill="#cfe3ea" stroke="#5c4a32" stroke-width="3"/>'  # torn gap
s += pokey(200, 400, 1.05, "hang")
s += dot(240, 318, 1.0)
s += '<path d="M150,318 Q190,296 232,316" stroke="#1e3a8a" stroke-width="2" stroke-dasharray="4 4" fill="none"/>'
s += label(195, 250, "he holds the gap open (stillness)", 13, "middle", "#0f172a", bg="#f8fafc")
s += label(195, 460, "Dot slips through", 13, "middle", "#1e3a8a", bg="#eff6ff")
for (bx, by) in [(90, 200), (330, 420), (60, 500)]:
    s += f'<path d="M{bx},{by} l8,-8 l4,10 l8,-6" stroke="#b91c1c" stroke-width="3" fill="none"/>'
s += label(80, 548, "barbs catch feathers", 11, "start", "#7f1d1d", weight="normal")
s += '<path d="M330,170 q10,8 0,16 q-10,8 0,16" stroke="#7c5a2a" stroke-width="5" fill="none"/>'
s += label(312, 132, "knot: Dot picks it", 11, "middle", "#334155", weight="normal")
s += caption("4-5", "Feathers (Shadow Dancer)", "The nets that tore her feathers are his ladder.", "They trade turns; once, he climbs to free her.")
S["4-5"] = s

# 4-6: she dives down the falls; he rides her wake up on the leaf
s = sky("#87b5d6", "#eef6fb")
s += falls(140, 120, 0, 700)
# eagle diving
s += ('<g transform="translate(190,560) rotate(90)"><path d="M-60,0 L40,-14 L60,0 L40,14Z" fill="#3f3a35" stroke="#1c1917" stroke-width="2"/>'
      '<path d="M0,-10 L-30,-44 L10,-12Z" fill="#57534e"/><path d="M0,10 L-30,44 L10,12Z" fill="#57534e"/><circle cx="48" cy="-2" r="4" fill="#facc15"/></g>')
s += label(260, 560, "her dive", 13, "start", "#1c1917", bg="#f8fafc")
# wake column
s += '<rect x="150" y="80" width="100" height="420" fill="#ffffff" opacity="0.55"/>'
for i in range(7):
    yy = 460 - i * 55
    s += f'<path d="M170,{yy} l10,-22 l10,22 M210,{yy-10} l10,-22 l10,22" stroke="#64748b" stroke-width="2" fill="none"/>'
s += label(150, 70, "the wake rises after her", 12, "start", "#0f172a", bg="#f8fafc")
s += leaf(200, 212, 1.0)
s += pokey(200, 290, 1.0, "hang")
s += '<rect x="20" y="470" width="110" height="18" fill="#6f6a62"/>'
s += '<rect x="280" y="150" width="100" height="18" fill="#6f6a62"/>'
s += '<path d="M240,240 Q270,190 300,150" stroke="#0f172a" stroke-width="2" stroke-dasharray="5 5" fill="none"/>'
s += label(330, 140, "top ledge", 12, "middle", "#0f172a", weight="normal")
s += dot(70, 440, 1.0)
s += label(70, 420, "“She's going!”", 12, "middle", "#1e3a8a", weight="normal")
s += caption("4-6", "Mid-dive (Ori and the Blind Forest)", "“I'll wait till she's done.” Then the wind she leaves", "lifts his leaf: what was meant to hit him carries him up.")
S["4-6"] = s

# 4-7: down the moss slope, launched off a lip, leaf over the gap; the last lip into the white
s = sky("#9cc7d9", "#f1f7fa")
s += '<path d="M0,120 L230,360 L250,350 L250,420 L0,420Z" fill="#3f6f3a" stroke="#1f3d1c" stroke-width="3"/>'
s += '<path d="M0,120 L230,360" stroke="#7fbf5a" stroke-width="6"/>'
s += pokey(150, 282, 1.0, "slide")
s += '<path d="M252,340 Q300,280 340,330 Q360,360 360,420" stroke="#0f172a" stroke-width="2" stroke-dasharray="6 6" fill="none"/>'
s += leaf(318, 300, 0.7)
s += label(300, 236, "the lip throws him", 12, "middle", "#0f172a", bg="#f8fafc")
s += pokey(318, 352, 0.6, "hang")
s += label(262, 404, "hold: the leaf", 11, "middle", "#0f172a", weight="normal")
s += '<path d="M330,440 L390,440 L390,520 L330,520Z" fill="#3f6f3a"/>'
s += label(195, 470, "the slowest animal, going fast", 14, "middle", "#14532d")
# inset: the last lip
s += '<rect x="20" y="500" width="300" height="180" rx="10" fill="#ffffff" stroke="#475569" stroke-width="2"/>'
s += '<path d="M20,560 L180,560 L180,680 L20,680Z" fill="#5b5650"/>'
s += pokey(160, 560, 0.8, "stand")
s += '<path d="M120,512 l6,10 l-8,6 l8,8" stroke="#57534e" stroke-width="3" fill="none"/>'
s += label(250, 600, "the last lip:", 12, "middle", "#0f172a")
s += label(250, 618, "he stops, then", 12, "middle", "#0f172a", weight="normal")
s += label(250, 636, "steps off on purpose", 12, "middle", "#0f172a", weight="normal")
s += caption("4-7", "Off the edge (Sonic the Hedgehog)", "Speed he never pressed for: the ground throws him.", "It ends in the chosen step off the last lip, into the white.")
S["4-7"] = s

# 4-8: her cliff floor by floor; floor 3, a horn-hauled snare holds a chick
s = sky("#a5c6d8", "#eff6fa")
floors = [600, 500, 400, 300, 200]
for i, fy in enumerate(floors):
    s += f'<rect x="{20 + (i % 2) * 30}" y="{fy}" width="320" height="16" fill="#6f6a62" stroke="#3f3b35" stroke-width="2"/>'
    lit = i < 2
    s += f'<circle cx="{360}" cy="{fy - 8}" r="10" fill="{"#fbbf24" if lit else "#e5e7eb"}" stroke="#78350f" stroke-width="2"/>'
s += label(360, 180, "5 nests", 11, "middle", "#0f172a", weight="normal")
s += label(300, 140, "floor 3 of 5", 16, "middle", "#0f172a", bg="#fef3c7")
s += pokey(140, 400, 0.95, "stand", flip=True)
s += '<path d="M230,300 L230,370" stroke="#c8b07a" stroke-width="3"/>'
s += '<rect x="212" y="366" width="36" height="30" fill="none" stroke="#6b5a40" stroke-width="3"/>'
s += '<circle cx="230" cy="384" r="9" fill="#e7e5e4" stroke="#57534e" stroke-width="2"/>'
s += label(230, 356, "a chick in the snare", 11, "middle", "#0f172a", bg="#f8fafc", weight="normal")
s += label(270, 330, "HORN: it hauls up", 12, "start", "#7c2d12")
s += dot(92, 360, 0.9)
s += ('<g transform="translate(110,90)"><path d="M-40,0 L0,-10 L40,0 L0,6Z" fill="#3f3a35"/><circle cx="2" cy="-4" r="3" fill="#facc15"/></g>')
s += label(110, 70, "their mother circles", 11, "middle", "#0f172a", weight="normal")
s += caption("4-8", "Her cliff, floor by floor (Kung-Fu Master)", "Five floors, a new trap of the General's on each,", "a chick to free on every one; you always see how far.")
S["4-8"] = s

# 4-9: the spire turns as he climbs round it
s = sky("#7fb0d4", "#e9f3fa")
s += f'<rect x="0" y="620" width="{W}" height="80" fill="url(#mist)"/>'
s += '<rect x="115" y="60" width="160" height="600" fill="#7a746b" stroke="#3f3b35" stroke-width="3"/>'
for i in range(8):
    xx = 125 + i * 20
    s += f'<path d="M{xx},60 L{xx},660" stroke="#5f5a52" stroke-width="2" opacity="{0.3 + 0.08*i}"/>'
for ry in [180, 300, 420, 540]:
    s += f'<path d="M100,{ry} Q195,{ry+26} 290,{ry}" stroke="#4b463f" stroke-width="12" fill="none"/>'
s += '<ellipse cx="240" cy="380" rx="16" ry="24" fill="#1f1d1a"/>'
s += label(300, 386, "door: through", 11, "start", "#0f172a", weight="normal")
s += label(300, 400, "to the far face", 11, "start", "#0f172a", weight="normal")
s += pokey(170, 432, 0.9, "stand")
s += '<path d="M120,470 Q100,470 96,450 M270,470 Q290,470 294,450" stroke="#0f172a" stroke-width="2" fill="none"/>'
s += label(195, 500, "walk = the spire turns", 13, "middle", "#0f172a", bg="#f8fafc")
s += ('<g transform="translate(195,40)"><path d="M-50,0 L0,-12 L50,0 L0,8Z" fill="#3f3a35"/><circle cx="2" cy="-5" r="3" fill="#facc15"/></g>')
s += label(320, 40, "her door", 12, "middle", "#0f172a", weight="normal")
s += label(195, 690, "the gorge, far below", 13, "middle", "#64748b")
s += caption("4-9", "Nothing climbs my cliffs (Tower Toppler)", "“How?” “Slowly.” Round and up her spire,", "doors through it, a flag each ring, to her door.")
S["4-9"] = s


# 4-2: the feather drifts; he glides back over the gaps he walked under
s = sky("#8fc0dc", "#f0f7fb")
s += falls(250, 110, 0, 700)
s += '<rect x="0" y="600" width="390" height="100" fill="#4d7c47" stroke="#284a24" stroke-width="3"/>'
s += label(120, 640, "the low path (walked first)", 12, "middle", "#f0fdf4")
for (x0, x1, yy) in [(0, 70, 330), (150, 220, 440), (270, 340, 330)]:
    s += f'<rect x="{x0}" y="{yy}" width="{x1-x0}" height="16" fill="#6f6a62" stroke="#3f3b35" stroke-width="2"/>'
s += '<circle cx="305" cy="318" r="8" fill="#f472b6" stroke="#9d174d" stroke-width="2"/>'
s += label(305, 300, "a find he saw from below", 11, "middle", "#0f172a", bg="#f8fafc", weight="normal")
s += leaf(100, 330, 0.9)
s += pokey(100, 400, 0.9, "hang")
s += '<path d="M62,328 Q80,340 100,360 Q130,400 165,438" stroke="#0f172a" stroke-width="2" stroke-dasharray="5 5" fill="none"/>'
s += label(150, 490, "back over the gap", 13, "middle", "#0f172a", bg="#f8fafc")
# the feather
s += ('<g transform="translate(200,170) rotate(-25)"><path d="M0,-46 Q14,0 0,46 Q-14,0 0,-46Z" fill="#e7e5e4" stroke="#57534e" stroke-width="2"/>'
      '<path d="M0,-46 L0,52" stroke="#57534e" stroke-width="2"/></g>')
s += '<path d="M240,60 Q170,100 220,130 Q260,150 205,175" stroke="#64748b" stroke-width="2" stroke-dasharray="3 5" fill="none"/>'
s += label(150, 110, "her feather drifts down", 12, "middle", "#0f172a", bg="#f8fafc")
s += dot(40, 380, 0.9)
s += label(48, 410, "\u201cI've got you.\u201d", 11, "middle", "#1e3a8a", weight="normal")
s += caption("4-2", "The falls (Wonder Boy III)", "He moves a new way, like the feather, and the high", "ledges he walked under on the way in are his now.")
S["4-2"] = s

for k, v in S.items():
    with open(os.path.join(OUT, f"{k}.html"), "w") as fh:
        fh.write(page(v))
print("wrote", len(S))
