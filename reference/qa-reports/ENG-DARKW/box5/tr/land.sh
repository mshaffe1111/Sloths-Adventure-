#!/bin/bash
# ENG-DARKW step 1: land the dark words on the t-eng-w3 tip the lead SENT (by hash). Usage: land.sh <tip-hash> <outdir>
# Steps: merge the tip into t-eng-darkw-land (a3abcf27) by hash; safe-keep push; freeze (chattr; gen2/proven writable); tsc; the D168
# set (every src/tools file changed either side of the merge base, and every test that is one or imports one) in 3 shards, two at a time.
# The fast-forward of t-eng-w3 is a SEPARATE step after every shard is green: git push origin <merge>:t-eng-w3 (no force), ls-remote.
set -e; TIP=$1; O=$2; W=/home/user/wt/land; cd /home/user/Sloths-Adventure-
git fetch -q origin t-eng-w3 t-eng-darkw-land
[ "$(git rev-parse origin/t-eng-darkw-land)" = "$(git rev-parse a3abcf27)" ] || { echo "t-eng-darkw-land moved: STOP"; exit 2; }
git merge-base --is-ancestor "$(git rev-parse origin/t-eng-w3)" "$TIP" || [ "$(git rev-parse origin/t-eng-w3)" = "$(git rev-parse $TIP)" ] || { echo "tip is not t-eng-w3's line: STOP"; exit 2; }
git worktree add -q -B t-eng-darkw-land $W origin/t-eng-darkw-land; ln -sf /home/user/Sloths-Adventure-/node_modules $W/node_modules
cd $W; MB=$(git merge-base HEAD $TIP)
git merge --no-ff -q -m "ENG-DARKW: merge t-eng-w3 $(git rev-parse --short=9 $TIP) by hash into the landing a3abcf27 (the dark words + R-165.598 on f6c18672, the tower ae212a7f)" $TIP
git push -q -u origin t-eng-darkw-land; git ls-remote origin refs/heads/t-eng-darkw-land; git rev-parse HEAD
(git diff --name-only $MB a3abcf27 -- src tools; git diff --name-only $MB $TIP -- src tools) | sort -u > $O/land-changed.txt
node -e 'const fs=require("fs"),path=require("path"),{execSync}=require("child_process");const ch=fs.readFileSync(process.argv[1],"utf8").trim().split("\n").filter(f=>/\.(ts|mts|mjs|js)$/.test(f)).map(f=>path.resolve(f));const t=execSync("git ls-files \"src/**/*.test.ts\" \"tools/**/*.test.ts\" \"src/*.test.ts\"").toString().trim().split("\n");const o=new Set();for(const f of t){if(!fs.existsSync(f))continue;if(ch.includes(path.resolve(f))){o.add(f);continue}for(const m of fs.readFileSync(f,"utf8").matchAll(/(?:from|import)\s*\(?\s*[\x27"](\.[^\x27"]+)[\x27"]/g))if(ch.includes(path.resolve(path.dirname(f),m[1]))){o.add(f);break}}fs.writeFileSync(process.argv[2],[...o].sort().join("\n")+"\n")' $O/land-changed.txt $O/land-set.txt
chattr -R +i $W/src $W/tools; chattr -R -i $W/src/game/gen2/proven
timeout 1200 npx tsc --noEmit -p . > $O/land-tsc.txt 2>&1; echo EXIT $? >> $O/land-tsc.txt
split -n l/3 -d $O/land-set.txt $O/land-shard-
for i in 00 01; do (timeout 7000 npx tsx --test $(cat $O/land-shard-$i) > $O/land-run-$i.txt 2>&1; echo EXIT $? >> $O/land-run-$i.txt) & done; wait
timeout 7000 npx tsx --test $(cat $O/land-shard-02) > $O/land-run-02.txt 2>&1; echo EXIT $? >> $O/land-run-02.txt
grep -hE "^# (tests|pass|fail)|^EXIT" $O/land-run-0*.txt
