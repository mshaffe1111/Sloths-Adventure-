#!/bin/bash
# open3.sh <toy> <port> <outname> [--wide]
S=/tmp/hands; cd /home/user/play-$1; mkdir -p $S/$3; cp /tmp/hands/handplay.mjs tools/testlink/handplay.mjs
nohup node tools/testlink/handplay.mjs tools/testlink/dist-toy-$1 $S/$3 --port $2 $4 > $S/$3.log 2>&1 &
for i in $(seq 40); do grep -q "ready\|rror" $S/$3.log && break; sleep 1; done; cat $S/$3.log
