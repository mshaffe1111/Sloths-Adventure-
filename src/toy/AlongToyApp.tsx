/**
 * WHOEVER WAKES COMES ALONG, AS ONE PAGE (ENG-W7SENTRY): one hall (direct/alongHarness.ts) and nothing else: no menu, no HUD, no Dot, no save. The words are SCOUT-W7's.
 * In place of App.tsx in the toy's own build only (python3 tools/testlink/build.py --toy along; vite.testlink.config.ts); never in the game.
 */
import React from 'react';
import { GameEngine } from '../game/engine.ts';
import { InputEngine } from '../game/inputEngine.ts';
import { ControlSwitch } from '../components/ControlSwitch.tsx';
import { startLoaded } from '../components/screenFlow.ts';
import { bootDone } from '../game/boot.ts';
import { setDifficulty } from '../game/difficulty.ts';
import { DIRECT_LEVELS } from '../game/direct/registry.ts';
import { ALONG_TOY, alongToyLayout } from '../game/direct/alongHarness.ts';
import { threadFixtureLevel } from '../game/threadFixtureStage.ts';
import { sound } from '../game/audio.ts';
import type { SentryPiece } from '../game/pieces/sentryPiece.ts';
import type { PlayerState } from '../game/types.ts';

interface Pick { setting: 'normal' | 'easy' }
interface Kept { when: string; pick: Pick; sound: boolean; lines: string[] }
interface Inside { player: PlayerState; pieces: Array<{ kind: string }>; gameTime: number }
const KEY = 'along-toy-plays';
const load = (): Kept[] => { try { return JSON.parse(localStorage.getItem(KEY) ?? '[]') as Kept[]; } catch { return []; } };
const text = (k: Kept, i: number) => `PLAY ${i + 1}, ${k.when}, ${k.pick.setting === 'easy' ? 'Easy' : 'Normal'}, sound ${k.sound ? 'on' : 'off'}\n${k.lines.join('\n')}`;

/** what the page saw of a play: when he first moved, the longest he stood with nothing to do, whether he looked back at them on the way */
interface Seen { from: number; still: number; most: number; mostAt: number; back: number; was: number }
/** a play in words: SCOUT-W7's four questions */
function lines(f: SentryPiece, q: Seen): string[] {
  const n = (w: string, who?: number) => f.log.filter((e) => e.what === w && (who === undefined || e.who === who)).length, end = f.log.find((e) => e.what === 'through')?.t, dusty = f.men.men.findIndex((m) => m.dust > 0);
  const first = f.log.findIndex((e) => e.what === 'sinks');
  return [
    `${end ? `through the door in ${(end - q.from).toFixed(1)} s` : 'not through the door'}; friends down in the sand ${n('sinks')}${first < 0 ? '' : ` (the first at ${(f.log[first].t - q.from).toFixed(1)} s)`}, tiles gone ${n('breaks')}`,
    `looked back at them ${q.back}; knocked on the dusty one ${n('knock', dusty)}, present ${n('got') ? 'taken' : 'not taken'}; the third woken by ${f.men.men.some((m) => !m.dust && m.by !== undefined) ? 'the friend' : n('opens') > 1 ? 'him' : 'nobody'}; knocks a step too far off ${n('stirs')}`,
    `longest still ${q.most.toFixed(1)} s, at x ${Math.round(q.mostAt)}`,
  ];
}

export default function App() {
  const canvas = React.useRef<HTMLCanvasElement>(null);
  const [input] = React.useState(() => new InputEngine());
  const engine = React.useRef<GameEngine | null>(null);
  const piece = React.useRef<SentryPiece | null>(null);
  const written = React.useRef<SentryPiece | null>(null);
  const seen = React.useRef<Seen>({ from: NaN, still: 0, most: 0, mostAt: 0, back: 0, was: 0 });
  const [line, setLine] = React.useState('');
  const [time, setTime] = React.useState(0);
  const [down, setDown] = React.useState(0);
  const [pick, setPick] = React.useState<Pick>({ setting: 'normal' });
  const now = React.useRef(pick);
  const [open, setOpen] = React.useState(false);
  const [done, setDone] = React.useState(false);
  const [log, setLog] = React.useState(false);
  const [told, setTold] = React.useState(true);
  const [plays, setPlays] = React.useState<Kept[]>(load);
  const [muted, setMuted] = React.useState(sound.isMuted);

  /** write this play down (one with no ask in it is no play) */
  const keep = React.useCallback(() => {
    const f = piece.current;
    if (!f?.log.length || f === written.current) return; // (a finished play is written once, not again as the next one starts)
    written.current = f;
    const k: Kept = { when: new Date().toLocaleString(), pick: now.current, sound: !sound.isMuted, lines: lines(f, seen.current) };
    setPlays((was) => {
      const next = [...was, k].slice(-60);
      try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* storage blocked: kept while the page is open */ }
      return next;
    });
  }, []);

  const start = React.useCallback((p: Pick) => {
    if (!canvas.current) return;
    keep();
    engine.current?.stop();
    now.current = p;
    setPick(p); setOpen(false); setDone(false); setLog(false); setTold(true);
    setDifficulty(p.setting);
    DIRECT_LEVELS[ALONG_TOY] = { id: ALONG_TOY, layouts: [{ normal: alongToyLayout('normal'), easy: alongToyLayout('easy') }] };
    input.clearAll();
    seen.current = { from: NaN, still: 0, most: 0, mostAt: 0, back: 0, was: 0 }; setLine('');
    const none = () => {};
    const e = new GameEngine(canvas.current, { ...threadFixtureLevel(ALONG_TOY), unlocked: true }, input, {
      onProgressUpdate: none, onDefeat: () => start(now.current), onGuide: none, onFatal: none,
      onVictory: () => {
        keep();
        setDone(true);
      },
    } as unknown as ConstructorParameters<typeof GameEngine>[3]);
    engine.current = e;
    startLoaded(e, false);
  }, [input, keep]);

  React.useEffect(() => {
    bootDone();
    start(now.current);
    let raf = 0;
    const look = () => {
      raf = requestAnimationFrame(look);
      const e = engine.current as unknown as Inside | null, f = e?.pieces.find((q) => q.kind === 'sentry') as unknown as SentryPiece | undefined;
      if (!e || !f) return;
      piece.current = f;
      const p = e.player, q = seen.current, dt = Math.max(0, Math.min(0.1, e.gameTime - q.was)), end = f.log.find((z) => z.what === 'goodbye'), hall = f.hall!; q.was = e.gameTime;
      if (Number.isNaN(q.from) && Math.abs(p.vx) > 20) q.from = e.gameTime;
      if (!Number.isNaN(q.from) && !hall.through) {
        if (p.grounded && Math.abs(p.vx) < 8) { q.still += dt; if (q.still > q.most) { q.most = q.still; q.mostAt = p.x; } if (p.facing < 0 && q.still - dt < 0.3 && q.still >= 0.3 && f.men.men.some((m) => m.phase === 'awake' && m.x < p.x)) q.back++; } else q.still = 0;
      }
      if (f.log.some((z) => z.what === 'knock')) setTold(false);
      setLine(f.line && e.gameTime < f.line.until ? f.line.text : '');
      if (end && e.gameTime > end.t + 1.9 && f !== written.current) { keep(); setTime((f.log.find((z) => z.what === 'through')?.t ?? end.t) - q.from); setDown(f.log.filter((z) => z.what === 'sinks').length); setDone(true); }
    };
    raf = requestAnimationFrame(look);
    (window as unknown as { __toy?: unknown }).__toy = { engine: () => engine.current };
    return () => { cancelAnimationFrame(raf); engine.current?.stop(); };
  }, [start, keep]);

  const all = plays.map(text).join('\n\n');
  return (
    <div className="ft">
      <canvas ref={canvas} className="ft-canvas" />
      {!done && <ControlSwitch inputEngine={input} world={7} />}
      <button type="button" className="ft-chip" aria-expanded={open} onClick={() => setOpen(!open)}>{pick.setting === 'easy' ? 'Easy' : 'Normal'}</button>
      {!done && !log && (line || told) && <p className={line ? 'ft-line said' : 'ft-line'}>{line || 'Find out who is awake. Look at their feet, then tap to knock.'}</p>}
      {open && (
        <div className="ft-card ft-pick" role="dialog" aria-label="Normal or Easy">
          <div className="ft-row">
            {(['normal', 'easy'] as const).map((s) => <button type="button" key={s} className={pick.setting === s ? 'on wide' : 'wide'} onClick={() => start({ setting: s })}>{s === 'easy' ? 'Easy' : 'Normal'}</button>)}
          </div>
          <div className="ft-row">
            <button type="button" className="wide" onClick={() => { sound.toggleMute(); setMuted(sound.isMuted); }}>{muted ? 'Sound is off' : 'Sound is on'}</button>
            <button type="button" className="wide" onClick={() => { setLog(true); setOpen(false); }}>Plays: {plays.length}</button>
          </div>
        </div>
      )}
      {done && !log && (
        <div className="ft-over">
          <p className="ft-end">They held the door for you.<br /><b>{time.toFixed(0)} s</b>{down ? `, ${down} down in the sand` : ', nobody in the sand'}</p>
          <button type="button" className="ft-again" aria-label="Play again" onClick={() => start(now.current)}>
            <svg viewBox="0 0 60 60" width="60" height="60" aria-hidden="true"><path d="M46 22 A19 19 0 1 0 49 34" fill="none" stroke="#26262b" strokeWidth="6" strokeLinecap="round" /><path d="M34 22 H48 V8 Z" fill="#26262b" /></svg>
          </button>
        </div>
      )}
      {log && (
        <div className="ft-over">
          <div className="ft-card ft-log" role="dialog" aria-label="The plays written down">
            <pre>{all || 'No play yet.'}</pre>
            <div className="ft-row">
              <button type="button" className="wide" onClick={(ev) => { const b = ev.currentTarget; void navigator.clipboard?.writeText(all).then(() => { b.textContent = 'Copied'; }, () => { b.textContent = 'Hold the text to copy'; }); }}>Copy</button>
              <button type="button" className="wide" onClick={() => setLog(false)}>Close</button>
            </div>
          </div>
        </div>
      )}
      <style>{CSS}</style>
    </div>
  );
}

const CSS = `
.ft { position: fixed; inset: 0; overflow: hidden; background: #d9d9de; user-select: none; -webkit-user-select: none; font: 600 15px/1.3 'Outfit', sans-serif; color: #26262b; }
.ft-canvas { width: 100%; height: 100%; display: block; touch-action: none; }
.ft button { font: inherit; color: inherit; min-height: 44px; min-width: 44px; border: 2px solid #8e8e97; border-radius: 10px; background: #f1f1f4; padding: 0 10px; }
.ft button.on { background: #26262b; color: #fffbe8; border-color: #26262b; }
.ft button:focus-visible { outline: 3px solid #26262b; outline-offset: 2px; }
.ft button.wide { flex: 1; }
.ft .ft-chip { position: absolute; z-index: 80; left: calc(env(safe-area-inset-left, 0px) + 10px); top: calc(env(safe-area-inset-top, 0px) + 10px); opacity: 0.75; }
.ft-line { position: absolute; z-index: 60; left: 50%; transform: translateX(-50%); top: calc(env(safe-area-inset-top, 0px) + 72px); width: max-content; max-width: calc(100% - 32px); margin: 0; text-align: center; pointer-events: none; font-size: 19px; padding: 6px 14px; border-radius: 12px; background: rgba(255, 255, 255, 0.88); }
.ft-line.said { background: #fffbe8; border: 2px solid #26262b; }
.ft-end { position: absolute; top: calc(env(safe-area-inset-top, 0px) + 72px); margin: 0; text-align: center; font-size: 22px; padding: 10px 18px; border-radius: 14px; background: #fffbe8; border: 2px solid #26262b; }
.ft-card { background: #fff; border-radius: 14px; padding: 12px; box-shadow: 0 4px 18px rgba(0, 0, 0, 0.25); }
.ft-pick { position: absolute; z-index: 80; left: calc(env(safe-area-inset-left, 0px) + 10px); top: calc(env(safe-area-inset-top, 0px) + 62px); display: grid; gap: 8px; }
.ft-row { display: flex; gap: 8px; align-items: center; }
.ft-row > span { width: 62px; }
.ft-over { position: absolute; inset: 0; z-index: 70; display: flex; align-items: center; justify-content: center; padding: 64px 12px 16px; background: rgba(217, 217, 222, 0.6); }
.ft .ft-again { margin-top: 38vh; width: 104px; height: 104px; border-radius: 56px; display: grid; place-items: center; background: #fffbe8; }
.ft-log { display: flex; flex-direction: column; gap: 10px; width: 100%; max-width: 640px; max-height: 100%; }
.ft-log pre { margin: 0; overflow: auto; flex: 1; min-height: 60px; white-space: pre-wrap; font: 13px/1.45 ui-monospace, monospace; user-select: text; -webkit-user-select: text; }
`;
