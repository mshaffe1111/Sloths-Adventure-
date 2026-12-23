"""Puts game.js and the four sketches into index.html, one plain file.   python3 build.py   (sketches: *.webp beside it)"""
import base64, os
d = os.path.dirname(os.path.abspath(__file__)) + '/'
s = open(d + 'page.html').read().replace('@game', open(d + 'game.js').read())
for n in ('one', 'two', 'three', 'end'):
    s = s.replace('@' + n, 'data:image/webp;base64,' + base64.b64encode(open(d + n + '.webp', 'rb').read()).decode())
open(d + 'index.html', 'w').write(s); print(len(s), 'bytes')
