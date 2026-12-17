#!/bin/sh
# The re-run of spec-789a (the lead, 12-17). Tuesday's run was lost when the lead was stopped before the sheets came back, so the
# contact sheet is written the moment each half ends: a stop mid-run still leaves pictures to fetch.
# In the sandbox (/sbx/home/w): nohup sh run789.sh > run.log 2>&1 &
set -e
python gen789.py spec-789a.json out gen
python sheet789.py out spec-789a.json
echo SHEET_GEN_READY
python gen789.py spec-789a.json out edit
python sheet789.py out spec-789a.json
echo ALL_DONE
