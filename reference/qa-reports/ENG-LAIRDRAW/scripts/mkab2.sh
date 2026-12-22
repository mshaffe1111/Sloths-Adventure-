set -e
cd /home/user/perfwt/ab; git checkout -qf --detach $(cd ../n && git rev-parse HEAD); git clean -fdq src
git show HEAD:src/game/w5MoonLook.ts > src/game/w5MoonLookOld.ts; cp ../n/src/game/w5MoonLook.ts src/game/w5MoonLookNew.ts
for f in life w5GapMist; do cp ../n/src/game/$f.ts src/game/$f.ts; done
cat > src/game/w5MoonLook.ts <<'T'
import * as O from './w5MoonLookOld.ts';
import * as N from './w5MoonLookNew.ts';
export * from './w5MoonLookNew.ts';
const L = () => ((globalThis as any).__old ? O : N);
export const warmMoonArt: typeof N.warmMoonArt = (d) => { O.warmMoonArt(d); N.warmMoonArt(d); };
export const drawMoonBack: typeof N.drawMoonBack = (...a) => L().drawMoonBack(...a);
export const drawMoonFront: typeof N.drawMoonFront = (...a) => L().drawMoonFront(...a);
export const putWarm: typeof N.putWarm = (...a) => L().putWarm(...a);
T
