import sys,re
p=sys.argv[1]+'/src/game/levelCheck.ts'
s=open(p).read()
a='export function validateStage(stage: GeneratedStage, opts: CheckOptions = {}): CheckResult {'
assert s.count(a)==1
s=s.replace(a,'''let __depth = 0;
(globalThis as any).__checks = [];
export function validateStage(stage: GeneratedStage, opts: CheckOptions = {}): CheckResult {
  if (__depth > 0) return validateStageRaw(stage, opts);
  __depth++;
  const t0 = performance.now();
  try { return validateStageRaw(stage, opts); } finally {
    __depth--;
    const st = '';
    (globalThis as any).__checks.push({ ms: performance.now() - t0, opts: Object.keys(opts).join(','), caller: st });
  }
}
function validateStageRaw(stage: GeneratedStage, opts: CheckOptions = {}): CheckResult {''')
open(p,'w').write(s)
