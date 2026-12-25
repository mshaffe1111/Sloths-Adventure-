# reread.sh <hash|-> : everything READ-1 asks of a touch hash, against cn (e23be3af5) and rel (live)
R=/home/user/Sloths-Adventure-; O=/tmp/claude-0/s/720495105076/scratchpad; cd $O; mkdir -p rr; rm -f rr/*
if [ $1 != - ]; then rm -f sf/node_modules; rm -rf sf; mkdir sf; git -C $R archive $1 src public tools index.html package.json vite.config.ts tsconfig.json metadata.json | tar x -C sf; ln -sfn $R/node_modules sf/node_modules; fi
(cd $R; timeout 300 npx tsx $O/c1.mts $O/cn $O/sf 2000 > $O/rr/c1; timeout 60 npx tsx $O/c2.mts $O/cn $O/sf 1 $O/rel > $O/rr/c2; for f in b1 b2 a3 ab4; do timeout 100 npx tsx $O/$f.mts $O/cn $O/sf > $O/rr/$f; done; cd $O/sf; timeout 400 npx tsx --test $(ls src/game/*.test.ts | xargs grep -l -i "touchgestures\|touchRig\|padControl") > $O/rr/tests 2>&1; echo done > $O/rr/A) &
(cd cn; setsid nohup npx vite --port 5391 --strictPort --host 127.0.0.1 > /dev/null 2>&1 &); (cd sf; setsid nohup npx vite --port 5392 --strictPort --host 127.0.0.1 > /dev/null 2>&1 &); sleep 8; export OUTD=$O/tf; mkdir -p tf
pages(){ (setsid nohup node th.mjs 5391 $1 $2 5491 old > tf1.log 2>&1 &); (setsid nohup node th.mjs 5392 $1 $2 5492 new > tf2.log 2>&1 &); for C in 5491 5492; do for i in $(seq 30); do curl -s -m 60 -d "typeof window.__play" http://127.0.0.1:$C/ev 2>/dev/null | grep -q function && break; sleep 4; done; curl -s -d 0 http://127.0.0.1:$C/shots >/dev/null; done; }
stop(){ pkill -9 -f "th.mjs 539"; sleep 1; }
pages gesture upright
for C in 5491 5492; do curl -s -d "(window.__play('1-1'),1)" http://127.0.0.1:$C/ev >/dev/null; curl -s -d W7000 http://127.0.0.1:$C >/dev/null; done
timeout 400 python3 pg.py > rr/page
for C in 5491 5492; do timeout 200 python3 vines.py $C 1-5 -1 x > rr/vines.$C 2>&1; done
timeout 200 python3 vgrab.py 5491 5492 > rr/vgrab 2>&1
stop; pages pad sideways; timeout 420 python3 abpad.py 5491 5492 7 60 > rr/pad 2>&1; stop
pkill -f "port 5391"; pkill -f "port 5392"; echo done > rr/B; wait
