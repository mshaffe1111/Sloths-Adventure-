#!/bin/sh
# ART-W5SLEEPY step 1 (12-21): 7 key poses x 3 takes, then the two contact sheets the moment the takes are done (SHEETS_READY),
# then every take packed as a 512-px webp in one tar (TAKES_READY), all brought back by cat: no bucket.
# In the sandbox (/sbx/home/w, after fetch.sh): nohup sh run-s1.sh > run.log 2>&1 &
set -e
python gens.py spec-s1.json out
python sheets.py out spec-s1.json w5-backdrop.jpg
base64 -w0 out/sheet-phone.jpg > out/sheet-phone.jpg.b64
base64 -w0 out/sheet-4x.webp > out/sheet-4x.webp.b64
md5sum out/sheet-phone.jpg out/sheet-4x.webp
echo SHEETS_READY
mkdir -p takes
python -c "
import glob, os
from PIL import Image
for p in sorted(glob.glob('out/*-s*.png')):
    im = Image.open(p).convert('RGB'); im = im.resize((512, 512), Image.LANCZOS)
    im.save('takes/' + os.path.basename(p)[:-4] + '.webp', quality=92)
"
tar cf takes.tar takes && base64 -w0 takes.tar > takes.tar.b64 && md5sum takes.tar && ls -la takes.tar takes.tar.b64
echo TAKES_READY
