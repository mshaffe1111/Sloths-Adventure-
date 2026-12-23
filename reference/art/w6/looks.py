# The nine lights of World 6 (read by relight.py). A look: its far strip (a set's name, or a painting of Matt's), its lights, and which middle and
# near strips stand in front of it (strip, mirrored?, dark-to-light colours, how much of the strip's own colour stays, (haze colour, amount)).
UP = os.environ.get('W6_UP', 'reference/art/w6/up')
def matt(name, lap=220, top=None):
    """one of Matt's wide paintings, 4x by up4x.py, brought to 1302 rows, its ends joined, and room made above it for upright phones"""
    def make():
        im = Image.open(f'{UP}/{name}.png').convert('RGB') if os.path.exists(f'{UP}/{name}.png') else Image.open(f'{UP}/{name}.webp').convert('RGB')
        w = round(im.width * H / im.height); a = np.asarray(im.resize((w, H), Image.LANCZOS), float) / 255
        k = np.linspace(0, 1, lap)[None, :, None]; k = k * k * (3 - 2 * k)
        a = np.concatenate([a[:, -lap:] * (1 - k) + a[:, :lap] * k, a[:, lap:-lap]], 1)
        n = 448
        if top == 'mirror': t = a[1:n + 1][::-1] * np.linspace(.25, 1, n)[:, None, None]
        else: t = np.repeat(blur(a[:24], 30)[6:7], n, 0)
        return np.concatenate([t, a])
    return make

LOOKS = {
 'noon': dict(far='w6moon', flip=True, hz=.745, sky=(.27, .34), skyc=[(0, '#4fa9d8'), (.45, '#8fd0e6'), (.8, '#d9f1ee'), (1, '#fbfff4')],
    land=[(0, '#0d2a20'), (.08, '#1d4a33'), (.16, '#4c8a52'), (.24, '#93bf7c'), (.4, '#dcebae')], water=[(0, '#4d97a0'), (.06, '#6fb4b6'), (.2, '#a9d9d2'), (.6, '#ffffff')],
    fog=('#e6f6ee', .10, .45, .12, .24), discs=[dict(x=.40, y=.16, r=0, c='#ffffff', glow=250)],
    mid=('w6-mid', False, [(0, '#0f2c22'), (.35, '#2c6242'), (.7, '#6da75c'), (1, '#c9de8c')], .15, ('#dff3ea', .08)),
    near=('w6-near', False, [(0, '#0b211b'), (.35, '#2a5a48'), (.7, '#5f9a83'), (1, '#e9fbf2')], .15)),
 'white': dict(far='w6', hz=.725, sky=(.08, .165, .36, .52), melt=(.225, .32), skyc=[(0, '#ffdf9c'), (.35, '#ffecb8'), (.7, '#fff8dc'), (1, '#ffffff')], cloud=.04,
    land=[(.05, '#6d684a'), (.14, '#9c9672'), (.24, '#cfc8a0'), (.4, '#f5efd0'), (.7, '#fffdf0')], water=[(.05, '#7f7440'), (.2, '#c9b877'), (.45, '#faf0c6'), (.7, '#ffffff')],
    fog=('#fff6d2', .13, .45, .12, .34), discs=[dict(x=.45, y=.27, r=62, c='#fffce8', core='#ffffff', glow=360, g='#fffbe0')],
    mid=('w6moon-mid', True, [(0, '#4c4a34'), (.4, '#928d6c'), (.8, '#d3cca4'), (1, '#fffbe4')], .02, ('#fffdf0', .16)),
    near=('w6-near', True, [(0, '#35331f'), (.4, '#7e7856'), (.8, '#cfc79c'), (1, '#fffef4')], .02, ('#fffdf0', .06))),
 'honey': dict(far='w6dawn', hz=.72, sky=(.52, .72), skyc=[(0, '#e9b45a'), (.5, '#f7c564'), (.85, '#ffd980'), (1, '#ffefb4')],
    land=[(0, '#2b1c0c'), (.12, '#54390f'), (.3, '#94702a'), (.55, '#e0b45c'), (.8, '#fbe2a0')], water=[(0, '#3b260f'), (.2, '#7d5a1f'), (.4, '#c58f35'), (.7, '#f5cd72'), (.95, '#fff6cf')],
    fog=('#ffe3a0', .08, .4, .2, .5), discs=[dict(x=.725, y=.60, r=66, c='#ffe58c', core='#fff8cc', glow=330, g='#fff2b0')],
    mid=('w6-mid', True, [(0, '#33200c'), (.4, '#744f18'), (.75, '#c08a2a'), (1, '#fbd878')], .03, ('#ffd98a', .10)),
    near=('w6dawn-near', False, [(0, '#2a1a0c'), (.4, '#77501f'), (.75, '#c98f3e'), (1, '#fff0bd')], .10)),
 'copper': dict(far=matt('mudflats'), hz=.655, sky=(.66, .80), skyc=[(0, '#1b3148'), (.3, '#54465a'), (.62, '#c0542c'), (.9, '#fb9038'), (1, '#ffb255')], clouds=(3.4, .62, '#ff9a5a'),
    land=[(.1, '#1d1113'), (.35, '#54291f'), (.55, '#9a4c2a'), (.7, '#d07a3e'), (.85, '#ffbf73')], water=[(.15, '#26161a'), (.4, '#5c2f26'), (.55, '#91482b'), (.68, '#c9753e'), (.85, '#ffc27a')],
    fog=('#f0894a', .05, .35, .3, .7), discs=[dict(x=.24, y=.615, r=62, c='#ffb83e', core='#ffeeb0', glow=330, g='#ffb35c')],
    mid=('w6moon-near@mid', True, [(0, '#1c1016'), (.4, '#4a2620'), (.8, '#8f4b2a'), (1, '#e8955a')], .04, ('#e07a40', .10), None, [(330, 960, 780, 33, False), (1420, 985, 640, 22, True)]),
    near=('w6-near', False, [(0, '#170d11'), (.4, '#4b261f'), (.75, '#9c5230'), (1, '#ffc88a')], .04)),
 'plum': dict(far='w6dusk', hz=.64, sky=(2, 3), skyc=[(0, '#000000'), (1, '#000000')], land=[(0, '#1a0b26'), (.08, '#2c1238'), (.18, '#532152'), (.32, '#97406f'), (.46, '#df7f7c'), (.6, '#ffc08a')],
    lit=[(.2, '#c8641e'), (.45, '#ffb347'), (.7, '#fff1b8')], fog=('#b45480', .08, .25, .02, .2),
    mid=('w6dusk-mid', True, [(0, '#170a22'), (.4, '#33173f'), (.8, '#6a3160'), (1, '#c86f78')], .05, None, [(405, 850, 22, 84), (735, 640, 60, 96), (1120, 700, 36, 100), (1430, 760, 40, 84), (1722, 880, 14, 92), (110, 690, 50, 78)]),
    near=('w6dusk-near', True, [(0, '#13081c'), (.4, '#2f1539'), (.8, '#62305c'), (1, '#d98b84')], .05)),
 'night': dict(far='w6moon', hz=.745, sky=(.27, .34), skyc=[(0, '#050a20'), (.5, '#0c2147'), (1, '#1d4a72')], cloud=1.1,
    land=[(0, '#02050c'), (.08, '#061120'), (.2, '#0f2b3c'), (.35, '#2c5868')], water=[(0, '#02040b'), (.1, '#0a1c30'), (.5, '#7fb0cc'), (.9, '#eaf8ff')],
    mid=('w6moon-mid', False, [(0, '#02050d'), (.5, '#0b1c2e'), (.85, '#17384a'), (1, '#3d6f80')], .12),
    near=('w6moon-near', False, [(0, '#02040a'), (.5, '#0c1a30'), (.85, '#1b3a55'), (1, '#6f9fb8')], .12)),
 'predawn': dict(far='w6dawn', flip=True, hz=.72, sky=(.52, .72), skyc=[(0, '#2c3a5c'), (.45, '#54658a'), (.70, '#8c9cae'), (.86, '#d8d8b0'), (1, '#ffef96')],
    land=[(0, '#0c1322'), (.12, '#1a2438'), (.3, '#38485f'), (.55, '#6d8094'), (.8, '#a9b6bb')], water=[(0, '#0f1828'), (.2, '#2a3a52'), (.4, '#4b5f79'), (.7, '#93a2aa'), (.95, '#d9d9b6')],
    fog=('#8fa1b2', .09, .6, .16, .5), discs=[dict(x=.52, y=.20, r=5, c='#ffffff', glow=13, g='#dfe9ff')],
    mid=('w6dusk-mid', False, [(0, '#0f1726'), (.4, '#26364a'), (.8, '#4d6274'), (1, '#93a6ab')], .06, ('#8fa1b2', .14)),
    near=('w6dawn-near', True, [(0, '#0b1220'), (.4, '#25334a'), (.8, '#53667c'), (1, '#d6dcc4')], .05)),
 'ink': dict(far='w6', flip=True, hz=.725, sky=(.36, .50), skyc=[(0, '#d9d5cb'), (.6, '#e6e2d8'), (1, '#f1eee5')], cloud=.10,
    land=[(.04, '#121216'), (.16, '#2b2b30'), (.28, '#7a7873'), (.45, '#d6d2c8')], water=[(.05, '#1c1c20'), (.18, '#5d5c5a'), (.32, '#bdb9b0'), (.55, '#efece3')],
    fog=('#ebe7dd', .13, .45, .1, .3),
    mid=('w6moon-mid', False, [(0, '#0e0e12'), (.45, '#2a2a2e'), (.8, '#77756f'), (1, '#d9d5cb')], 0),
    near=('w6-near', True, [(0, '#0c0c10'), (.4, '#333337'), (.8, '#96938b'), (1, '#efece3')], 0)),
 'gold': dict(far='w6', flip=True, hz=.725, sky=(.36, .50), skyc=[(0, '#8f8fd0'), (.3, '#d79ac0'), (.6, '#ffc787'), (1, '#fff0a8')], cloud=.35,
    land=[(.04, '#2a1840'), (.16, '#5c3562'), (.28, '#b0696c'), (.45, '#ffc47a')], water=[(.05, '#3a2454'), (.18, '#8a5480'), (.32, '#e59a72'), (.55, '#fff0b0')],
    fog=('#ffdf9c', .13, .5, .1, .3), discs=[dict(x=.60, y=.50, r=0, c='#fffbd8', glow=420, g='#fff2ae')],
    mid=('w6moon-mid', False, [(0, '#241338'), (.45, '#5e3560'), (.8, '#b87468'), (1, '#ffd58a')], .08),
    near=('w6-near', True, [(0, '#1f1030'), (.4, '#5a3460'), (.8, '#c98070'), (1, '#fff0b0')], .05)),
 'roof': dict(far=matt('fireflies', top='mirror'), hz=.80, sky=(2, 3), skyc=[(0, '#000000'), (1, '#000000')],
    land=[(.02, '#0b2a1e'), (.10, '#1d5038'), (.17, '#357a50'), (.26, '#5c9f63'), (.42, '#8cc27a')], unspeck=True, great=('w6dawn', 1640, 330, [(0, '#020604'), (.12, '#0a1c13'), (.3, '#17382a'), (.5, '#24523b')]),
    mid=('w6dusk-mid', False, [(0, '#020604'), (.45, '#081a12'), (.85, '#153a24'), (1, '#3a6c38')], .0),
    near=('w6dusk-near', False, [(0, '#020705'), (.45, '#0a1f16'), (.85, '#1c4429'), (1, '#5c9048')], .0)),
}
