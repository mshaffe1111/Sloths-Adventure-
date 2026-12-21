#!/bin/sh
# ART-W5PROPS step 1 (12-21): 5-1's pieces, 3 takes each. In the sandbox (/sbx/home/w, after fetch.sh): nohup sh run.sh > run.log 2>&1 &
# The contact sheets are written the moment the gen half ends (SHEET_GEN_READY), again after the B2 edits (ALL_DONE).
set -e
python gen789.py spec-w5p1.json out gen
python keysheet.py out refs spec-w5p1.json sheets
echo SHEET_GEN_READY
python gen789.py spec-w5p1.json out edit
python keysheet.py out refs spec-w5p1.json sheets
python pack.py out sheets
echo ALL_DONE
