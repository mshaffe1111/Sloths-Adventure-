# the A/B tree: the head's code, with the base's drawing beside it on a flag (never committed)
set -e
H=/home/user/Sloths-Adventure-; B=/home/user/perfwt/base; T=/home/user/perfwt/ab
[ -d $T ] || { git -C $H worktree add --detach $T db5991b365c2410e8af774c5fe2ec930d96f5807 >/dev/null 2>&1; ln -s $H/node_modules $T/node_modules; }
cd $T/src/game
SET="sovereignArt lairVenom lairVenomObjects lairCroc lairCrocObjects lairProwler lairProwlerObjects lairSovereign lairSovereignObjects lairGolem lairGolemObjects lairMonarch lairMonarchObjects bossArt artKit terrain lairKit lairArt lairQueen lairQueenObjects lairReaver lairReaverObjects lairWarcamp lairWarcampObjects bossEntrance"
for f in $SET; do
  cp $B/src/game/$f.ts ${f}_old.ts
  cp $H/src/game/$f.ts $f.ts
  for g in $SET; do sed -i "s#from './$g.ts'#from './${g}_old.ts'#g" ${f}_old.ts; done
done
for f in lairArt terrain bossEntrance bossArt sovereignArt; do mv $f.ts ${f}_new.ts; done
cat > lairArt.ts <<'X'
import * as N from './lairArt_new.ts'; import * as O from './lairArt_old.ts';
export * from './lairArt_new.ts';
const old = () => !!(globalThis as any).__oldLair;
export const drawLairBack: typeof N.drawLairBack = (...a) => (old() ? O.drawLairBack(...a) : N.drawLairBack(...a));
export const drawLairWorld: typeof N.drawLairWorld = (...a) => (old() ? O.drawLairWorld(...a) : N.drawLairWorld(...a));
export const drawLairFront: typeof N.drawLairFront = (...a) => (old() ? O.drawLairFront(...a) : N.drawLairFront(...a));
export const drawLairObjects: typeof N.drawLairObjects = (...a) => (old() ? O.drawLairObjects(...a) : N.drawLairObjects(...a));
X
cat > terrain.ts <<'X'
import * as N from './terrain_new.ts'; import * as O from './terrain_old.ts';
export * from './terrain_new.ts';
export const renderWorldObjects: typeof N.renderWorldObjects = (...a) => ((globalThis as any).__oldLair ? O.renderWorldObjects(...a) : N.renderWorldObjects(...a));
X
cat > bossEntrance.ts <<'X'
import * as N from './bossEntrance_new.ts'; import * as O from './bossEntrance_old.ts';
export * from './bossEntrance_new.ts';
export const drawEntrance: typeof N.drawEntrance = (...a) => ((globalThis as any).__oldLair ? O.drawEntrance(...a) : N.drawEntrance(...a));
X
cat > bossArt.ts <<'X'
import * as N from './bossArt_new.ts'; import * as O from './bossArt_old.ts';
export * from './bossArt_new.ts';
const old = () => !!(globalThis as any).__oldLair;
export const drawBossFighter: typeof N.drawBossFighter = (...a) => (old() ? O.drawBossFighter(...a) : N.drawBossFighter(...a));
export const drawHazards: typeof N.drawHazards = (...a) => (old() ? O.drawHazards(...a) : N.drawHazards(...a));
X
cat > sovereignArt.ts <<'X'
import * as N from './sovereignArt_new.ts'; import * as O from './sovereignArt_old.ts';
export * from './sovereignArt_new.ts';
const old = () => !!(globalThis as any).__oldLair;
export const setSovereignPillars: typeof N.setSovereignPillars = (...a) => { O.setSovereignPillars(...a); N.setSovereignPillars(...a); };
export const drawBackCue: typeof N.drawBackCue = (...a) => (old() ? O.drawBackCue(...a) : N.drawBackCue(...a));
X
cp $H/src/game/paintedBoss.ts paintedBoss.ts
python3 - <<'Y'
s=open('paintedBoss.ts').read(); a="      if (spec.glow) glowOf(ctx,"; assert s.count(a)==1
s=s.replace(a,"      if (spec.glow && (globalThis as any).__oldLair) { ctx.shadowColor = spec.glow; ctx.shadowBlur = 9; }\n      else if (spec.glow) glowOf(ctx,"); open('paintedBoss.ts','w').write(s)
Y
