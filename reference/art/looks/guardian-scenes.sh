S=/tmp/claude-0/s/955264230877/scratchpad; H=$1; T=$S/sc_$2; [ -d $T ] || bash $S/tr.sh $(git -C /home/user/Sloths-Adventure- rev-parse $H) $T >/dev/null 2>&1; cd $T; [ -f story-reader.html ] || cp $S/hold/story-reader.html .
sed 's/cw > ch ? 300 : 150/cw > ch ? 844 : 390/' tools/story-delivery/facesheet.mjs > tools/story-delivery/fsbig.mjs; (npx vite --port 5612 --host 127.0.0.1 >$S/v2.log 2>&1 &); sleep 4
for sc in ${@:3}; do for w in ${WAYS:-sideways upright}; do COLS=1 PER=1 node tools/story-delivery/fsbig.mjs 5612 $S/scs $sc$TAG $w "$sc:0" 2>&1 | tail -1; done; done
ps -eo pid,args | grep "port 5612" | grep -v grep | grep -v "bash -c" | awk '{print $1}' | xargs -r kill
