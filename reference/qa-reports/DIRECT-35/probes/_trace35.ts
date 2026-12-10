// @ts-nocheck
import '../headlessDom.ts';
import { firstTimer, FT_KID, FT_EXPERT, FT_CHILD, FT_MIDDLE } from '../../../tools/inspect/firsttimer.ts';
const who = ({ expert: FT_EXPERT, kid: FT_KID, child: FT_CHILD, middle: FT_MIDDLE } as any)[process.argv[2]];
const setting = (process.argv[3] ?? 'normal') as 'normal' | 'easy';
let last = '', f = 0;
const r = firstTimer('3-5', Number(process.argv[4] ?? 1), { ...who, setting }, { cap: 300, onFrame: (sim) => {
  f++;
  const e = sim.e as any; const p = e.player ?? e.state?.player; const en = (e.enemies ?? e.state?.enemies ?? []) as any[];
  const moods = ((e.cast?.members ?? []) as any[]).filter((m) => m.s.rail).map((m) => `${Math.round(m.s.x)}:${m.s.rail.mood}`).join(' ');
  const s = `${moods}`;
  const lv = (e.lives ?? e.state?.lives); const key = s + '|' + lv;
  if ((globalThis as any).__lv !== lv) { console.log((f/30).toFixed(1), 'LIVES', lv, 'at', Math.round(p?.x), Math.round(p?.y)); (globalThis as any).__lv = lv; }
  if (s.replace(/\d+:/g, '') !== last.replace(/\d+:/g, '') ) { console.log((f / 30).toFixed(1), 'px', Math.round(p?.x ?? -1), Math.round(p?.y ?? -1), s); last = s; }
} });
console.log('done', (r as any).time ?? (r as any).seconds, (r as any).reached ?? (r as any).ok, JSON.stringify((r as any).lives ?? ''));
