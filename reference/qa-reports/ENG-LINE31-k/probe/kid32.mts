// the kid on the 3-1 draft's Normal roll 32 (cap 135): every stop and rescue (ENG-LINE31-k; the seam rescue was 911,6450 at t 78.3)
import '../../../../src/game/headlessDom.ts';
import { readied, readyDraft } from '../../../../tools/engine/draft.ts';
if (readied !== '3-1') readyDraft('3-1');
const { firstTimer } = await import('../../../../tools/inspect/firsttimer.ts');
const { CAST_BOTS } = await import('../../../../tools/inspect/castBots.ts');
const r = firstTimer('3-1', 32, { ...CAST_BOTS.kid.normal! }, { cap: 135 });
const res = r.stuck.filter((q) => q.rescued);
console.log(JSON.stringify({ rescues: res.map((q) => `${Math.round(q.x)},${Math.round(q.y)} t ${q.t.toFixed(1)} ${q.what}`), seam: res.filter((q) => q.y >= 6277 && q.y <= 6628).length,
  stuck: r.stuck.filter((q) => !q.rescued).map((q) => `${Math.round(q.x)},${Math.round(q.y)} t ${q.t.toFixed(1)} dur ${q.dur.toFixed(1)}`), done: (r as { done?: unknown }).done, t: (r as { t?: number }).t }));
