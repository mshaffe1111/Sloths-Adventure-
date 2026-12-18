#!/bin/bash
S=/tmp/claude-0/s/270964538622/scratchpad; cd $S/wt-plant2
T="src/game/fix43.test.ts src/game/patience.test.ts src/game/w4Stage46.test.ts"
plant() { # name; then python edits from stdin
  python3 - || { echo "PLANT $1: could not place"; git checkout -q -- src; return; }
  echo "== PLANT $1"; timeout 1200 npx tsx --test $T 2>&1 | grep -E "^not ok|^# (pass|fail)"; git checkout -q -- src
}
plant P1-frond-culled-by-its-root <<'PY'
p='src/game/w4Play.ts'; s=open(p).read()
a="if (s.kind === 'frond') { const [a, b] = frondSpan(s, platforms); if (b > view.x0 - 300 && a < view.x1 + 300) drawFrond(ctx, s, this.patience[i], platforms); }"
assert a in s; open(p,'w').write(s.replace(a,"if (s.kind === 'frond' && near(s.x1)) drawFrond(ctx, s, this.patience[i], platforms);"))
PY
plant P2-the-mist-rises-again <<'PY'
p='src/game/patience.ts'; s=open(p).read()
a="  }\n  // (a frond, a mist or a bud that has started and is left just stops where it is"
assert a in s; s=s.replace(a,"  } else if (s.kind === 'mist' && !waiting) level = Math.max(0, level - dt * 0.25);\n  // (a frond, a mist or a bud that has started and is left just stops where it is",1)
b="((s.kind === 'frond' || s.kind === 'mist') && level >= 1)"
assert b in s; s=s.replace(b,"(s.kind === 'frond' && level >= 1)",1)
open(p,'w').write(s)
PY
plant P3-a-settled-mist-not-done <<'PY'
p='src/game/patience.ts'; s=open(p).read()
b="((s.kind === 'frond' || s.kind === 'mist') && level >= 1)"
assert b in s; open(p,'w').write(s.replace(b,"(s.kind === 'frond' && level >= 1)",1))
PY
echo EXIT 0
