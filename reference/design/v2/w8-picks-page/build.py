import os
d = os.path.dirname(os.path.abspath(__file__)) + '/'
s = open(d + 'page.html').read().replace('@films', open(d + '../films.js').read()).replace('@game', open(d + 'game.js').read() + open(d + '../picks.js').read())
open(d + 'index.html', 'w').write(s); print(len(s), 'bytes')
