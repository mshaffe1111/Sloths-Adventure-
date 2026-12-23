# the five pictures of README.md: python3 sketch.py writes sketch.html; sketch.png is a photo of it
import os
d=os.path.dirname(os.path.abspath(__file__))+'/'; r=lambda p:open(d+p).read()
open(d+'sketch.html','w').write('<!DOCTYPE html><meta charset="utf-8"><style>body{margin:0;background:#fff}canvas{display:block}</style><canvas id="c" width="2300" height="1000"></canvas><script>{'+r('../films.js')+r('sketch.js')+'}</script>')
