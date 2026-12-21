#!/bin/sh
# ART-W5SLEEPY step 1 (12-21): 7 key poses x 3 takes, then the two contact sheets the moment the takes are done, then a copy of every
# take to the bucket (w5-xfer/w5sleepy/s1) so step 2 can start from the picks without repainting them.
# In the sandbox: cd /w && nohup sh run-s1.sh > run.log 2>&1 &
set -e
python gens.py spec-s1.json out
python sheets.py out spec-s1.json w5-backdrop.jpg
base64 -w0 out/sheet-phone.jpg > out/sheet-phone.jpg.b64
base64 -w0 out/sheet-4x.webp > out/sheet-4x.webp.b64
md5sum out/sheet-phone.jpg out/sheet-4x.webp
echo SHEETS_READY
mkdir -p /bucket/w5sleepy/s1 && cp out/*.png out/sheet-* /bucket/w5sleepy/s1/ && echo BUCKET_DONE
