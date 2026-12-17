#!/bin/sh
# 4-6's wind and rest nook (the lead, 12-17, for ENG-46C): gen only, the contact sheet written as soon as the gen half ends.
# In the sandbox (/sbx/home/w): nohup sh run46c.sh > run.log 2>&1 &
set -e
python gen789.py spec-46c.json out gen
python sheet789.py out spec-46c.json
echo ALL_DONE
