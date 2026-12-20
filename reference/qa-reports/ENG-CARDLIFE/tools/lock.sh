#!/bin/bash
O=/home/user/cl-out
cd /home/user/cl-base2 && { echo "# lock record on base $(git rev-parse --short HEAD) $(TZ=America/New_York date '+%-I:%M %p')"; nice -n 5 npx tsx tools/engine/lockall.ts --layouts 16 --out $O/lock-base-f0aef5788.json; echo "EXIT $?"; } > $O/lock-base-f0aef5788.txt 2>&1
cd /home/user/cl-head2 && { echo "# lock check on head $(git rev-parse --short HEAD) against base f0aef5788 (lockall --layouts 16) $(TZ=America/New_York date '+%-I:%M %p')"; nice -n 5 npx tsx tools/engine/lockall.ts --layouts 16 --check $O/lock-base-f0aef5788.json; echo "EXIT $?"; } > $O/lock-head.txt 2>&1
