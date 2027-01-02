#!/bin/bash
# three.sh <dist> <out> <w> <h> [secs]: three players at once, one strip and one row of ends
D=/home/user/Sloths-Adventure-/reference/qa-reports/FRONT/tools; for i in "new 8881" "mid 8882" "done 8883"; do set -- $i "$@"; SECS=${7:-9} DSF=2 node $D/film.mjs $3 $4/$1 $1 $5 $6 $2 & shift 2; done; wait
python3 $D/strip.py $2/mid $2/mid.jpg 400 9; python3 $D/row.py $2/end.jpg ${6:-1100} $2/{new,mid,done}/end.png
