#!/bin/sh
# ART-W5PROPS step 2 (12-21): gen half, sheet + full-size crops packed, then the B2 edits, sheet + crops again.
set -e
python gen789.py spec-w5p2.json out gen
python keysheet.py out refs spec-w5p2.json sheets
python crops.py out sheets gen
echo SHEET_GEN_READY
python gen789.py spec-w5p2.json out edit
python keysheet.py out refs spec-w5p2.json sheets
python crops.py out sheets edit
echo RUN2_DONE
