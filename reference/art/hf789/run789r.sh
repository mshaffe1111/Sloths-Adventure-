#!/bin/sh
# Round 2 of the re-run (the lead, 12-17): waits for run789.sh to finish, then re-paints three gen items whose first takes failed
# (moss-lip: faces in the stone; crown and spire-tex: whole towers, not flat bands) and Pokey's surprised frame from each slide take.
# In the sandbox (/sbx/home/w): nohup sh run789r.sh > run2.log 2>&1 &
until grep -qx ALL_DONE run.log; do sleep 5; done
python gen789.py spec-789r.json out2 gen
python gen789.py spec-789r.json out2 edit
python sheet789.py out2 spec-789r.json
echo R2_DONE
