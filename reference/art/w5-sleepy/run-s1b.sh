#!/bin/sh
# ART-W5SLEEPY step 1B (12-22, after Matt has seen step 1): the 7 key poses again (+ a yawn take of droop_3), his own idle as picture 1
# for the line and colour, the lead's picks as picture 2 for the pose, LoRA 0.3 and below. Sheets FIRST (SHEETS_READY), then every take
# as a 512-px webp in one tar (TAKES_READY), all brought back by cat: no bucket.
# In the sandbox (/sbx/home/w, after fetch1b.sh): nohup sh run-s1b.sh > run.log 2>&1 &
set -e
python gens.py spec-s1b.json out
python sheets.py out spec-s1b.json w5-backdrop.jpg
base64 -w0 out/sheet-phone.jpg > out/sheet-phone.jpg.b64
base64 -w0 out/sheet-4x.webp > out/sheet-4x.webp.b64
md5sum out/sheet-phone.jpg out/sheet-4x.webp
echo SHEETS_READY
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
