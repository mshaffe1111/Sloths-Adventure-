"""spec-strips.json (ART-W5C, 12-22): World 5's HALL (5-6) and CANDLES (5-9) backdrops, from reference/art/w5-light/STRIPS-HALL-CANDLES.md
(t-eng-light ef8f8d958). Each strip starts from the World 5 strip named there, painted over at rising strength (0.75, 0.85, 0.95: how far
each take may leave the old grove). HALL's cut strips stand on magenta; CANDLES' on green, because its wine and plum are too near magenta."""
import json, os
H = os.path.dirname(os.path.abspath(__file__))
SRC = 'https://raw.githubusercontent.com/mshaffe1111/Sloths-Adventure-/c5c433d56f36ddcdee1966c2099bbcf21e76e4c4/src/assets/backdrops/'
ST = ('slothadv style, painted storybook illustration, a wide side-scrolling game background layer, soft cel shading, thin dark outline, crisp clean '
      'hand-painted gouache brushwork with fine detail, light from the upper left. ')
NEG = ('text, letters, watermark, frame, border, photo, 3d render, people, animal, creature, sloth, bird, face, eyes, spider, writing, sign, bright '
       'light, high contrast, sunlight, blurry')
MAG, GRN = 'flat plain solid bright magenta', 'flat plain solid bright green'
CUT = ' All of it stands in front of one {} background that shows through every gap and fills the empty top.'
it = []


def strip(name, src, prompt, part, neg='', key=None, seeds=((11, .75), (23, .85), (37, .95)), sky=None):
    it.append({'name': name, 'part': part, 'src': SRC + src + '.webp', 'prompt': ST + prompt + (CUT.format(key) if key else ''), 'neg': NEG + neg,
               'key': {None: None, MAG: [255, 0, 255], GRN: [0, 255, 0]}[key], 'takes': [list(s) for s in seeds], 'sky': sky})


strip('w5hall-far', 'w5dusk2-far', 'The far end of a great outdoor dining hall under a low roof of leaves: rows of dark tree trunks standing like pillars, going '
      'back into warm brown dusk, a long pale table far away between them with small empty chairs, a few tiny hanging lamps glowing dim gold, soft mist along '
      'the floor, plum and umber shadow, quiet, dim, low contrast, no sky.', 'far', ', big orchids, moon, open sky',
      sky=ST + 'A low roof of dark leaves and boughs going up into shadow, a few dim gold chinks of light, plum and umber, calm.')
strip('w5hall-mid', 'w5dusk2-mid', 'Seen from the floor, looking up: the undersides and carved legs of three long tall dining tables, unevenly spaced, lace '
      'tablecloths hanging low in dusty rose and grey cream, the backs of tall wooden chairs, thick dark tree trunks between them with a few closed white '
      'orchids, one small dim brass lamp hanging from a bough, leaves hanging in at the top, plum dark and umber shadow, quiet.', 'mid',
      ', open orchids, webs, plates, food', MAG)
strip('w5hall-near', 'w5dusk2-near', 'A low dark mossy floor at the foot of dining tables: roots, ferns, a dropped napkin, a fallen teaspoon, a few pink petals, '
      'closed white orchid buds, deep shadow. Everything is low, along the bottom third only.', 'near', ', lamp, flame, tall trees, log, flat ledge', MAG,
      seeds=((11, .75), (23, .88)))
strip('w5candles-far', 'w5arena-webs', 'Inside a grand old parlour grown out of a hollow tree: a wide carved wooden staircase going up and away in shadow, tall '
      'arches of dark red-violet walnut, wine-coloured curtains tied back, cobweb lace in the corners, a few tiny candle flames far off, soft dim honey haze, '
      'very dark and calm, low contrast.', 'far', ', web wall, big lamps, orange wood, chair',
      sky=ST + 'Dark carved red-violet walnut ceiling beams going up into shadow, lace cobwebs in the corners, no lights, very dark and calm.')
strip('w5candles-mid', 'w5twi1-mid', 'Tall carved newel posts and banisters of very dark red-violet walnut with orchid carvings, standing apart like trees, lace '
      'runners hanging over the rail, wine velvet drapes, one slim wall sconce with one small dim candle, thin cobwebs, one dried white orchid.', 'mid',
      ', stairs, stair treads, steps, green leaves, trees, light brown wood', GRN)
strip('w5candles-near', 'w5twi1-near', 'The foot of a very dark panelled wall: a low carved skirting board, the fringe of a wine carpet, a fold of lace, dust, two or '
      'three dried petals, a cobweb. Everything is low, along the bottom third only.', 'near', ', lamp, candle, flame, green leaves, plants, tall', GRN,
      seeds=((11, .8), (23, .92)))
if __name__ == '__main__':
    json.dump({'size': {'far': [1488, 736], 'mid': [1360, 736], 'near': [1488, 736]}, 'deliver': {'far': 1302, 'mid': 1302, 'near': 1736}, 'items': it},
              open(os.path.join(H, 'spec-strips.json'), 'w'), indent=1)
    # the test create 2 opens with: one HALL strip, one take, through the painter, the join and the full-size pass
    t = {**it[0], 'takes': it[0]['takes'][:1], 'sky': None}
    json.dump({'size': {'far': [1488, 736]}, 'deliver': {'far': 1302}, 'items': [t]}, open(os.path.join(H, 'spec-striptest.json'), 'w'), indent=1)
    print(len(it), 'strips', sum(len(i['takes']) for i in it), 'takes, 2 skies')
