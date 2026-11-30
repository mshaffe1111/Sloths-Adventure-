import '../src/game/headlessDom.ts';
import { readyDraft } from '../tools/engine/draft.ts';
readyDraft('3-1');
const { RealPlay } = await import('../src/game/realPlay.ts');
const { firstTimer } = await import('../tools/inspect/firsttimer.ts');
const { CAST_BOTS } = await import('../tools/inspect/castBots.ts');
const [bot, setting, a, b] = [process.argv[2], process.argv[3], Number(process.argv[4]), Number(process.argv[5])];
for (let seed = a; seed <= b; seed++) {
  const st: any = new RealPlay('3-1', seed).stage; const g = st.gen2;
  const band: Record<string, [number, number]> = {};
  for (const f of g.fills) { const v = band[f.section] ?? [1e9, -1e9]; band[f.section] = [Math.min(v[0], f.y), Math.max(v[1], f.y)]; }
  const secAt = (x: number, y: number) => { let best = '', bd = 1e9; for (const s of g.sections) { const bb = band[s.uid]; if (!bb) continue; const d = y < bb[0] ? bb[0] - y : y > bb[1] ? y - bb[1] : 0; const dx = x < s.x0 ? s.x0 - x : x > s.x1 ? x - s.x1 : 0; if (d + dx * 0.25 < bd) { bd = d + dx * 0.25; best = `${s.uid}:${s.template}${d ? `(+${Math.round(d)})` : ''}`; } } return best; };
  const t0 = Date.now();
  const r: any = firstTimer('3-1', seed, CAST_BOTS[bot][setting as 'normal'], { cap: 1200, dotSetting: true });
  const out = { bot, setting, seed, end: r.end, rescues: r.rescues, time: r.time, ms: Date.now() - t0,
    stuck: r.stuck.map((s: any) => ({ x: s.x, y: s.y, t: s.t, sec: secAt(s.x, s.y), what: s.what, rescued: s.rescued })),
    harms: r.harms.map((h: any) => ({ ...h, sec: h.x !== undefined ? secAt(h.x, h.y) : '' })),
    falls: g.falls, sections: g.sections.map((s: any) => [s.uid, s.template, s.x0, s.x1, band[s.uid]]) };
  console.log(JSON.stringify(out));
}
