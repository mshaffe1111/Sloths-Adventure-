"""python3 -I make_spec.py <commit that holds order/*.png>  -> spec-front1.json (and spec-front2.json once PICKS are filled in).
For tools/art/hfpokey/pokeygpu.py (Qwen-Image-Edit-2511). NOTHING runs before Matt's yes."""
import json, sys
from pathlib import Path
H = Path(__file__).resolve().parent; C = sys.argv[1]; src = lambda n: f'gh:{C}:reference/art/front-page/order/{n}.png'
STYLE = ('Painted like a hand-painted storybook film poster: real volume, soft shaded fur painted in strokes, warm dark brown outline that grows thick and thin, '
         'one low golden evening sun from the LEFT: warm light on the left side of every form, deep cool shade on the right side and under the chin, arms and belly. No pale rim round the figures. ')
WHO = ('The slow one is the orange-brown sloth of Picture 2 on the left: cream face, dark brown eye patches, cream belly, cream bandage wraps on both wrists, small brown leather satchel on a strap across his chest, no clothes. '
       'The quick one is the grey-brown sloth of Picture 2 on the right: pink headband, pink running vest with a white bib that says 07, pink wristbands, teal shorts, pink sneakers with green laces. Keep both exactly these people. ')
NEG = ('extra arms, extra legs, extra hands, extra characters, human hands, five fingers, pale outline, white halo, glow round the figure, sticker, flat colours, photo, 3d render, text, watermark, blurry, '
       'tail, wrong number, missing satchel, missing headband')
E = []
def add(n, s, prompt, seeds, w, h, refs=(), neg=NEG): E.append(dict(name=n, src=src(s), refs=[src(r) for r in refs], prompt=prompt, neg=neg, seeds=seeds, w=w, h=h, steps=40))
add('two', 'in-1-two', 'Repaint Picture 1 as ONE drawing by one hand, same places, same sizes, same flat blue background. ' + WHO +
    'The orange-brown sloth hangs by ONE long arm from something above: his fist is closed over an edge at the top right, shoulder pulled up to his ear, the whole body stretched long and heavy and turned a little by the weight. '
    'He looks straight at us, eyes half shut, sleepy, perfectly content, smiling. His other arm hangs loose, one leg kicks free. '
    'The grey-brown sloth hangs under him: ONE clear hand grips ONE of his ankles, arm stretched long, her body swinging out to the left, feet kicking in the air; her mouth is wide open, she is scolding, brows up; '
    'her free arm pushes out to the right with the palm flat. ' + STYLE, [1, 2, 3, 5, 8, 13, 21, 34], 1104, 1648, ['ref-the-two'])
add('croc', 'in-2-croc', 'Repaint Picture 1 in the paint and line of a storybook film poster, same place, same flat magenta background. A friendly-foolish king crocodile, the one of Picture 2, rises out of the water, head tipped up, jaws WIDE open, '
    'a broad strong snout, rounded teeth, pink tongue, a small pink flower crown with gold beads; one round eye rolls UP, hopeful, like a dog under a table. He stands in calm green water to the neck: a clean waterline with two rings and a few drops. ' + STYLE,
    [1, 2, 3, 5], 1328, 1328, ['ref-croc'], 'photo, realistic, scary, blood, extra jaws, two heads, thin snout, text, watermark, white halo, blurry')
add('valley', 'in-6-valley', 'Repaint this as one wide rainforest valley at a golden low sun, hand-painted storybook film poster, no outlines in the distance: the sun low at the left behind one bare round hill, layer behind layer of trees losing themselves in '
    'glowing mist, a still green pool in front at the bottom with the sky in it, soft shafts of light falling to the right. Calm and empty in the middle. Keep the hill and the sun where they are.', [1, 2, 3, 5], 1664, 1536, (),
    'characters, animals, people, buildings, castle, text, watermark, photo, pink sky, frame, border, black outlines, blurry')
add('dragon', 'in-7-dragon', 'Repaint this same old grey-green dragon, same pose, same place, same flat magenta background. He is huge and kind and a little worried, he leans down and looks at something small below right. ' + STYLE, [1, 2, 3, 5], 1200, 1200, (),
    'wings, fire, scary, teeth, extra legs, text, watermark, photo, white halo, blurry')
add('stone', 'in-8-stone', 'Repaint this same giant of mossy stone blocks, same place, same flat magenta background. He is as big as a hill, patient, amused; heavy eyelids, calm amber eyes looking down to the left. ' + STYLE, [1, 2, 3, 5], 1200, 1200, (),
    'glowing eyes, scary, text, watermark, photo, white halo, blurry')
add('log', 'in-9-log', 'Repaint Picture 1 as ONE drawing by one hand, same places, same flat blue background. ' + WHO + 'They sit side by side on the mossy log with their full weight, knees bent, lower legs and feet hanging down in front of the log, moss pressed down under them, soft shadow '
    'under them on the wood. The orange-brown sloth holds a cream letter with a red seal high up in his left hand, slow smile. The grey-brown sloth leans on his side and looks UP at the letter, bright and curious. There is a small gap between his nose and her headband. ' + STYLE,
    [1, 2, 3, 5, 8, 13, 21, 34], 1376, 1264, ['ref-the-two'])
(H / 'spec-front1.json').write_text(json.dumps(dict(tag='front1', edits=E), indent=1)); print('front1', len(E), 'pictures', sum(len(e['seeds']) for e in E), 'tries')
# round 2, from the picks: python3 -I make_spec.py <commit> two=5 croc=2 log=8   (the seed of each pick). Without picks the file holds PICK in their place.
PICKS = dict(x.split('=') for x in sys.argv[2:]); pic = lambda n: f"b:hfpokey/edits/{n}-s{PICKS.get(n, 'PICK')}.png"
K = ' Change nothing else: same two or one, same arms, hands, legs and feet, same pose, same place, same size, same light, same lines, same flat background.'; E2 = []
for n, p, t, w, h in (('two-blink', 'two', 'The orange-brown sloth has his eyes softly shut, still smiling.', 1104, 1648), ('two-quiet', 'two', 'The grey-brown sloth has her mouth shut, lips pressed together, and looks up at him.', 1104, 1648),
                      ('croc-half', 'croc', 'The crocodile has his jaws half shut, disappointed, the eye still rolled up.', 1328, 1328), ('log-blink', 'log', 'The orange-brown sloth has his eyes softly shut, still smiling.', 1376, 1264), ('log-away', 'log', 'The grey-brown sloth looks at us instead of at the letter.', 1376, 1264)):
    E2.append(dict(name=n, src=pic(p), prompt=t + K, neg=NEG, seeds=[1, 2, 3, 5] if n == 'croc-half' else [1, 2, 3], w=w, h=h, steps=40))
(H / 'spec-front2.json').write_text(json.dumps(dict(tag='front2', edits=E2), indent=1)); print('front2', len(E2), 'pictures', sum(len(e['seeds']) for e in E2), 'tries', 'picks', PICKS or 'missing')
