#!/bin/bash
# plant one fault at a time in the plant worktree, run mistLook.test, restore
S=/tmp/claude-0/s/270964538622/scratchpad; W=$S/wt-plant2; cd $W
plant() { # name file old new
  python3 -c "import sys;p=sys.argv[1];s=open(p).read();o=sys.argv[2];n=sys.argv[3];assert o in s,('missing',o);open(p,'w').write(s.replace(o,n,1))" "$2" "$3" "$4" || { echo "PLANT $1: could not place"; return; }
  echo "== PLANT $1"; timeout 600 npx tsx --test src/game/mistLook.test.ts 2>&1 | grep -E "^not ok|^# (pass|fail)|error: '" ; git checkout -q -- src/game
}
plant P1-thin-is-thick src/game/w4Play.ts "const MIST_THIN = 0.48;" "const MIST_THIN = 1;"
plant P2-end-past-x0 src/game/w4Play.ts "const nearAt = Number.isFinite(nearGround)" "const nearAt = false && Number.isFinite(nearGround)"
plant P3-no-wander src/game/w4Play.ts "const MIST_WAVE = [16, 8] as const;" "const MIST_WAVE = [0, 0] as const;"
plant P4-no-body-rows src/game/w4Play.ts "...ledges.map((p) => ({ top: p.y - MIST_OVER, bottom: p.y + Math.max(p.height, MIST_BODY) }))," ""
plant P5-no-frame src/game/engine.ts "this.lookFrame = u > 0.5 ?" "this.lookFrame = false ?"
plant P8-mist-let-go-at-once src/game/engine.ts "this.mistU - dt / MIST_LOOK.out" "0"
plant P7-no-hold src/game/engine.ts "const k = since < 0 ? 0 : Math.max" "const k = 0 * Math.max"
python3 -c "import sys;p='src/game/engine.ts';s=open(p).read();s=s.replace('const kept = this.roomAim?.pan ? this.camera.x : keepHeroX(this.camera.x, p.x, vw);','const kept = this.camera.x;',1);open(p,'w').write(s)"
plant P9-centre-and-no-keep src/game/engine.ts "else lx = a.x0 + a.x1 >= 2 * p.x ? p.x - HERO_KEEP - pad : p.x + HERO_KEEP + pad - vw;" "else lx = (a.x0 + a.x1) / 2 - vw / 2;"
plant P10-no-snap src/game/w4Play.ts "const ok = typeof m?.a" "const ok = false && typeof m?.a"
plant P11-no-billows src/game/w4Play.ts "if (ends.nearGround) billow(ends.near, 1);" ""
plant P14-puffs-in-every-row src/game/w4Play.ts "const MIST_PUFF_MIN = 0.12;" "const MIST_PUFF_MIN = 0;"
plant P15-billow-beads-back src/game/w4Play.ts "if (thinRow && k % 2 !== 0) continue;" ""
echo EXIT 0
