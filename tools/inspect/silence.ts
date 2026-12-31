/**
 * WHO STANDS THERE AND DOES NOTHING: DOES DOT COME BACK TO HIM? (the lead, 12-31, after 9-7: three times the same words, then nothing for four minutes.)
 *   npx tsx tools/inspect/silence.ts <level> [normal|easy] [minutes, 4]
 * He is set down along the level, floor by floor, and only stands. The first place where the level's OWN help is given (PieceHost.help and the pieces' say: not the general lessons, which are said once on purpose) is
 * where he stays, so many minutes, with the page's own queue (dotGuide.ts) deciding what is seen. Last line, JSON: {id, setting, at: [x, y] or null (no help for who stands, anywhere on it), words, shown: [s], gap: the longest
 * quiet (s) once she has begun, last: the quiet at the end}. A place is SILENT when `last` is over a minute.
 */
import '../../src/game/headlessDom.ts';
const [id, setting = 'normal', minutes = '4'] = process.argv.slice(2) as [string, 'normal' | 'easy', string?];
const { setDifficulty } = await import('../../src/game/difficulty.ts'); setDifficulty(setting);
const { RealPlay, levelConfig } = await import('../../src/game/realPlay.ts'), { THORNBARK_LEVEL } = await import('../../src/game/secret.ts'), { engineGuideLine } = await import('../../src/game/dotLines.ts'), { GuideQueue, TIPS_GAP_MS } = await import('../../src/game/dotGuide.ts'), { forgetSent } = await import('../../src/game/tipMemory.ts');
const cfg = id === THORNBARK_LEVEL.id ? THORNBARK_LEVEL : levelConfig(id), DT = 1000 / 30;
type Guide = { callbacks: { onGuide?: (t: string, s: number, gone?: boolean, o?: { lost?: object }) => void }; lives: number; player: { hp: number }; platforms: Array<{ x: number; y: number; width: number; type?: string; broken?: boolean }> };
/** stands at (x, y) so long (s): what help was asked for, and what the page showed */
function stand(x: number, y: number, secs: number) {
  forgetSent(); const r = new RealPlay(id, 1, cfg), e = r.e as unknown as Guide, Q = new GuideQueue(true, TIPS_GAP_MS), help = new Set<string>(), shown: Array<{ t: number; w: string }> = []; let ms = 3000, was = '', threw = '';
  e.callbacks.onGuide = (t, _s, gone, o) => { if (gone) return; if (o?.lost) help.add(t); const l = engineGuideLine(t, id, (o ?? {}) as never); if (l) Q.push(l, ms); };
  try { r.stand(x, y); } catch { return { help, shown, threw: 'no footing' }; }
  for (let i = 0; i < secs * 30; i++) {
    e.lives = 3; e.player.hp = 5; try { r.frame({}); } catch (q) { threw = String(q).slice(0, 120); break; }
    ms += DT; const c = Q.tick(ms, { danger: false, moveCount: () => 0 } as never), w = c?.line.text ?? ''; if (w && w !== was && help.has(w)) shown.push({ t: (ms - 3000) / 1000, w }); was = w;
  }
  return { help, shown, threw };
}
const probe = new RealPlay(id, 1, cfg), floors = (probe.e as unknown as Guide).platforms.filter((p) => p.width >= 40 && !p.broken).map((p) => ({ ...p })).sort((a, b) => a.x - b.x || a.y - b.y), spots: Array<[number, number]> = [[probe.p.x, probe.p.y]];
for (const p of floors) for (let x = p.x + 20; x < p.x + p.width; x += 420) spots.push([x, p.y]);
let at: [number, number] | null = null; const step = Math.max(1, Math.ceil(spots.length / 60));
for (let i = 0; i < spots.length && !at; i += step) if (stand(...spots[i], 25).help.size) at = spots[i];
if (!at) console.log(JSON.stringify({ id, setting, at, places: Math.ceil(spots.length / step) }));
else { const T = +minutes * 60, q = stand(...at, T), s = q.shown.map((z) => z.t); let gap = 0; for (let i = 1; i < s.length; i++) gap = Math.max(gap, s[i] - s[i - 1]); console.log(JSON.stringify({ id, setting, at: at.map(Math.round), words: [...new Set(q.shown.map((z) => z.w))], shown: s.map(Math.round), gap: Math.round(gap), last: Math.round(T - (s.at(-1) ?? 0)), threw: q.threw })); }
process.exit(0);
