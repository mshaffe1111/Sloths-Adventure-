S=/tmp/claude-0/s/955264230877/scratchpad; H=$1; T=$S/en_$2; rm -rf $T; bash $S/tr.sh $(git -C /home/user/Sloths-Adventure- rev-parse $H) $T >/dev/null 2>&1; cd $T
for toy in ${@:3}; do TOY=$toy npx vite build -c tools/testlink/vite.testlink.config.ts > $S/en_$toy.log 2>&1 || tail -3 $S/en_$toy.log
for w in sideways upright; do timeout 170 node tools/testlink/guardplay.mjs $toy $S/ends/$toy who=quick ways=$w round=3 stills=1.5 secs=150 2>&1 | tail -2 | cut -c1-260; done; done; du -sh $T | cut -f1; rm -rf $T
