/**
 * 7-4's TWO BODIES AS ONE PAGE (ENG-STEPFOOT; direct/twoBodiesHarness.ts): bring both heads home, and climb out. No menu, no HUD, no Dot, no save. In place of App.tsx in the toy's own build only
 * (python3 tools/testlink/build.py --toy bodies); never in the game. The small switch, top left, holds the setting and the play log. Nobody is told anything: that is the question it asks.
 */
import React from 'react';
import { GameEngine } from '../game/engine.ts';
import { InputEngine } from '../game/inputEngine.ts';
import { ControlSwitch } from '../components/ControlSwitch.tsx';
import { startLoaded } from '../components/screenFlow.ts';
import { bootDone } from '../game/boot.ts';
import { setDifficulty } from '../game/difficulty.ts';
import { DIRECT_LEVELS } from '../game/direct/registry.ts';
import { TWO_BODIES_TOY, twoBodiesLayout } from '../game/direct/twoBodiesHarness.ts';
import { threadFixtureLevel } from '../game/threadFixtureStage.ts';
import { sound } from '../game/audio.ts';
import type { TwoBodiesPiece } from '../game/pieces/twoBodiesPiece.ts';

type Setting = 'normal' | 'easy';
interface Kept { when: string; setting: Setting; lines: string[] }
interface Inside { pieces: Array<{ kind: string }>; gameTime: number }
const SAYS: Record<string, string> = { home: 'lies in its hand', click: 'sits', wakes: 'opens its eyes', looks: 'they look at each other', stands: 'one stands up', holds: 'they hold out two palms', sits: 'they sit down', sleeps: 'they sleep', again: 'he is back: they hold them out again', draws: 'they draw the vine down', drawn: 'they hold it', lets: 'they let the vine go', trod: 'he treads on it', rises: 'goes up', up: 'is up', falls: 'goes down', low: 'lies low', away: 'is off to the vine' };
const KEY = 'bodies-toy-plays';
const load = (): Kept[] => { try { return JSON.parse(localStorage.getItem(KEY) ?? '[]') as Kept[]; } catch { return []; } };
function linesOf(e: Inside, done: boolean): string[] {
  const two = e.pieces.find((q) => q.kind === 'twoBodies') as unknown as TwoBodiesPiece | undefined;
  const all = (two?.log ?? []).map((l) => `${l.t.toFixed(1)} s  ${l.palm !== undefined ? `palm ${l.palm + 1} ` : l.n === undefined ? '' : l.n ? 'the three-cornered head ' : 'the round head '}${SAYS[l.what]}`);
  return all.length ? [...all, `${e.gameTime.toFixed(1)} s  ${done ? 'OUT' : 'left it'}`] : [];
}

export default function App() {
  const canvas = React.useRef<HTMLCanvasElement>(null);
  const [input] = React.useState(() => new InputEngine());
  const engine = React.useRef<GameEngine | null>(null);
  const [setting, setSetting] = React.useState<Setting>('normal');
  const now = React.useRef<Setting>('normal');
  const [open, setOpen] = React.useState(false);
  const [done, setDone] = React.useState(false);
  const [log, setLog] = React.useState(false);
  const [plays, setPlays] = React.useState<Kept[]>(load);
  const [muted, setMuted] = React.useState(sound.isMuted);

  const keep = React.useCallback((out: boolean) => {
    const lines = engine.current ? linesOf(engine.current as unknown as Inside, out) : [], was = now.current;
    if (!lines.length) return;
    setPlays((all) => {
      const next = [...all, { when: new Date().toLocaleString(), setting: was, lines }].slice(-40);
      try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* storage blocked: kept while the page is open */ }
      return next;
    });
  }, []);
  const start = React.useCallback((s: Setting, kept = false) => {
    if (!canvas.current) return;
    if (!kept) keep(false);
    engine.current?.stop();
    now.current = s;
    setSetting(s); setOpen(false); setDone(false); setLog(false);
    setDifficulty(s);
    DIRECT_LEVELS[TWO_BODIES_TOY] = { id: TWO_BODIES_TOY, layouts: [{ normal: twoBodiesLayout('normal'), easy: twoBodiesLayout('easy') }] };
    input.clearAll();
    const none = () => {};
    const e = new GameEngine(canvas.current, { ...threadFixtureLevel(TWO_BODIES_TOY), unlocked: true }, input, {
      onProgressUpdate: none, onDefeat: () => start(now.current), onGuide: none, onFatal: none, onVictory: () => { keep(true); setDone(true); },
    } as unknown as ConstructorParameters<typeof GameEngine>[3]);
    engine.current = e;
    startLoaded(e, false);
  }, [input, keep]);
  React.useEffect(() => {
    bootDone();
    start(now.current);
    (window as unknown as { __toy?: unknown }).__toy = { engine: () => engine.current };
    return () => { engine.current?.stop(); };
  }, [start]);

  const all = plays.map((k, i) => `PLAY ${i + 1}, ${k.when}, ${k.setting === 'easy' ? 'Easy' : 'Normal'}\n${k.lines.join('\n')}`).join('\n\n');
  return (
    <div className="ft">
      <canvas ref={canvas} className="ft-canvas" />
      {!done && <ControlSwitch inputEngine={input} world={7} />}
      <button type="button" className="ft-chip" aria-expanded={open} onClick={() => setOpen(!open)}>{setting === 'easy' ? 'Easy' : 'Normal'}</button>
      {open && (
        <div className="ft-card ft-pick" role="dialog" aria-label="The toy">
          <div className="ft-row">
            <span className="ft-wide">From the start</span>
            {(['normal', 'easy'] as const).map((s) => <button type="button" key={s} className={setting === s ? 'on' : ''} onClick={() => start(s)}>{s === 'easy' ? 'Easy' : 'Normal'}</button>)}
          </div>
          <div className="ft-row">
            <button type="button" className="wide" onClick={() => { sound.toggleMute(); setMuted(sound.isMuted); }}>{muted ? 'Sound is off' : 'Sound is on'}</button>
            <button type="button" className="wide" onClick={() => { setLog(true); setOpen(false); }}>Plays: {plays.length}</button>
          </div>
        </div>
      )}
      {done && !log && (
        <div className="ft-over">
          <button type="button" className="ft-again" aria-label="Play again" onClick={() => start(now.current, true)}>
            <svg viewBox="0 0 60 60" width="60" height="60" aria-hidden="true"><path d="M46 22 A19 19 0 1 0 49 34" fill="none" stroke="#26262b" strokeWidth="6" strokeLinecap="round" /><path d="M34 22 H48 V8 Z" fill="#26262b" /></svg>
          </button>
        </div>
      )}
      {log && (
        <div className="ft-over">
          <div className="ft-card ft-log" role="dialog" aria-label="The plays written down">
            <pre>{all || 'No play yet.'}</pre>
            <div className="ft-row">
              <button type="button" className="wide" onClick={(ev) => { const b = ev.currentTarget; void navigator.clipboard?.writeText(all).then(() => { b.textContent = 'Copied'; }, () => { b.textContent = 'Not copied'; }); }}>Copy</button>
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
.ft-card { background: #fff; border-radius: 14px; padding: 12px; box-shadow: 0 4px 18px rgba(0, 0, 0, 0.25); }
.ft-pick { position: absolute; z-index: 80; left: calc(env(safe-area-inset-left, 0px) + 10px); top: calc(env(safe-area-inset-top, 0px) + 62px); display: grid; gap: 8px; }
.ft-row { display: flex; gap: 8px; align-items: center; }
.ft-row > span { width: 104px; line-height: 1.2; }
.ft-over { position: absolute; inset: 0; z-index: 70; display: flex; align-items: center; justify-content: center; padding: 64px 12px 16px; background: rgba(217, 217, 222, 0.6); }
.ft .ft-again { margin-top: 38vh; width: 104px; height: 104px; border-radius: 56px; display: grid; place-items: center; background: #fffbe8; }
.ft-log { display: flex; flex-direction: column; gap: 10px; width: 100%; max-width: 640px; max-height: 100%; }
.ft-log pre { margin: 0; overflow: auto; flex: 1; min-height: 60px; white-space: pre-wrap; font: 13px/1.45 ui-monospace, monospace; user-select: text; -webkit-user-select: text; }
`;
