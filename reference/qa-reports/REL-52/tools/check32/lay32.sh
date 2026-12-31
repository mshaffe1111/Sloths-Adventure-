#!/bin/bash
# lay32.sh <worktree on the joined hash>: my five commits on it, one by one; the one known clash (gates.md: the clipcheck paragraph of the joined tree and my CI line, side by side) is resolved, anything else stops
cd "$1" || exit 2; [ -z "$(git status --porcelain)" ] || { echo "not clean"; exit 2; }
for c in $(git -C /home/user/Sloths-Adventure- rev-list --reverse f0f7c66c3fc2e5a3fc9520f8bba84c5425e1c4d8..shards32); do
  if ! git cherry-pick "$c" >/tmp/cp.$$ 2>&1; then
    [ "$(git diff --name-only --diff-filter=U)" = reference/methods/gates.md ] || { echo "ANOTHER CLASH at $c"; git diff --name-only --diff-filter=U; exit 1; }
    python3 - <<'P' || exit 1
import re
p='reference/methods/gates.md'; s=open(p,encoding='utf8').read(); m=re.findall(r'<<<<<<< HEAD\n(.*?)=======\n(.*?)>>>>>>> [^\n]*\n',s,re.S); assert len(m)==1
ours,theirs=m[0]; k='In CI (`.github/workflows/deploy.yml`)'; assert ours.count(k)==1 and theirs.startswith(k) and theirs.count('\n')==1 and ours[ours.index(k):].count('\n')==1
s=re.sub(r'<<<<<<< HEAD\n.*?>>>>>>> [^\n]*\n',lambda _:ours[:ours.index(k)]+theirs,s,flags=re.S); assert '<<<<' not in s and '>>>>>>>' not in s; open(p,'w',encoding='utf8').write(s)
P
    git add reference/methods/gates.md && git -c core.editor=true cherry-pick --continue >/dev/null 2>&1 || { echo "stuck at $c"; exit 1; }
  fi
done
rm -f /tmp/cp.$$; git log -5 --format='%H %s' | cut -c1-110; git status --porcelain | head -3
