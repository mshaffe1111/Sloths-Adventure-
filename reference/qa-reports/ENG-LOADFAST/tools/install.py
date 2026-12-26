import sys
p=sys.argv[1]+'/src/game/levelCheck.ts'
s=open(p).read()
a='export function validateStage(stage: GeneratedStage, opts: CheckOptions = {}): CheckResult {'
assert s.count(a)==1
s=s.replace(a,'''(globalThis as any).__all = [];
export function validateStage(stage: GeneratedStage, opts: CheckOptions = {}): CheckResult {
  const r = validateStageRaw(stage, opts);
  (globalThis as any).__all.push(JSON.stringify(r.errors) + JSON.stringify([...r.reachableIds].sort((a, b) => a - b)));
  return r;
}
function validateStageRaw(stage: GeneratedStage, opts: CheckOptions = {}): CheckResult {''')
open(p,'w').write(s)
