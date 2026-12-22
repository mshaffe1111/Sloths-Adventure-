#!/bin/sh
# ART-W5SLEEPY step 2 (12-21): 8 frames x 2 takes, edits of the step-1 picks (spec-s2.json), then every take packed as a 512-px webp in
# one tar (TAKES_READY), brought back by cat: no bucket. The contact sheets are built locally from the takes (sheets2.py).
# In the sandbox (/sbx/home/w, after fetch2.sh): nohup sh run-s2.sh > run.log 2>&1 &
set -e
python gens.py spec-s2.json out
mkdir -p takes
python -c "
import glob, os
from PIL import Image
for p in sorted(glob.glob('out/*-s[0-9]*.png')):
    im = Image.open(p).convert('RGB'); im = im.resize((512, 512), Image.LANCZOS)
    im.save('takes/' + os.path.basename(p)[:-4] + '.webp', quality=92)
"
tar cf takes.tar takes && base64 -w0 takes.tar > takes.tar.b64 && md5sum takes.tar && ls -la takes.tar takes.tar.b64
echo TAKES_READY
