#!/bin/bash
# ship.sh <version name> "<one line for the README>": the base as it stands goes out: a bundle on release-0.10.20, the README's hash line, get.sh; [skip ci]
SP=/tmp/claude-0/s/814435744300/scratchpad; V=$1; W="$2"; cd $SP/pack || exit 1; [ -n "$(git status --porcelain)" ] && { echo "pack is not clean"; exit 1; }
H=$(git rev-parse w7trial6); git branch -f $V w7trial6; D=/home/user/Sloths-Adventure-/reference/qa-reports/REL-52/w7base; O=$(grep -oE 'V=w7base-3rc[0-9]+' $D/get.sh | cut -d= -f2)
rm -f $SP/$V.bundle $SP/trial.bundle; git bundle create $SP/$V.bundle $V ^origin/main ^origin/t-eng-w6a ^origin/t-eng-w6leaf ^origin/t-eng-w6herd ^origin/t-direct-52 ^origin/t-eng-w7face ^origin/t-direct-62 > $SP/b.out 2>&1 || { cat $SP/b.out; exit 1; }
cd /home/user/Sloths-Adventure- || exit 1; cp $SP/$V.bundle $D/; [ "$O" != "$V" ] && git rm -q $D/$O.bundle; sed -i "s/V=$O;/V=$V;/" $D/get.sh
python3 - "$O" "$V" "$H" "$W" <<'P'
import sys,re,subprocess
O,V,H,W=sys.argv[1:]; p='/home/user/Sloths-Adventure-/reference/qa-reports/REL-52/w7base/README.md'; s=open(p).read(); T=subprocess.check_output("TZ=America/New_York date '+%-I:%M %p'",shell=True,text=True).strip()
s=re.sub(r"## WHERE IT STANDS \([^)]*\)",f"## WHERE IT STANDS ({T} ET, Thu 12-24)",s,count=1)
s=re.sub(r"\*\*The base:\*\* [0-9a-f]{40}, file \S+\.bundle, name \S+?\.",f"**The base:** {H}, file {V}.bundle, name {V}.",s,count=1)
i=s.index("### 3, CANDIDATE"); s=s[:i]+f"### {V} ({T} ET, 12-24)\n\n{H}. {W}\n\n"+s[i:]
open(p,'w').write(s)
P
$SP/tools/hashcheck.sh $D/README.md | grep -v done; git add -A reference/qa-reports/REL-52; git commit -qm "World 7's base, $V: $W [skip ci]

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01FhBbYNkzDVWVCfHCwa76yD"; git push -q origin release-0.10.20 2>&1 | tail -1; git log -1 --format='pushed %h'; echo "$V $H"
