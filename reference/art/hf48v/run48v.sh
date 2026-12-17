#!/bin/sh
# 4-8's spire view (her nest, two eaglets peeking) + 4-9's crown-band s11 and spire-wall s37 regenerated for a hard-seam re-cut
# (the lead, 12-17). In the sandbox (/sbx/home/w): nohup sh run48v.sh > run.log 2>&1 &
set -e
python gen789.py spec-48v.json out gen
python sheet789.py out spec-48v.json
echo ALL_DONE
