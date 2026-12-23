/**
 * THE LEAN TOY AS ONE PAGE (ENG-W6HERD): one gray room (direct/leanHarness.ts) and nothing else: no menu, no HUD, no Dot, no save, no word about the rule. In
 * place of App.tsx in the toy's own build only (python3 tools/testlink/build.py --toy lean; vite.testlink.config.ts); never in the game. A small switch, top
 * left, holds the three breaths on both settings; the play log (leanWatch.ts) is behind it.
 */
import React from 'react';
import { GameEngine } from '../game/engine.ts';
import { InputEngine } from '../game/inputEngine.ts';
import { ControlSwitch } from '../components/ControlSwitch.tsx';
import { startLoaded } from '../components/screenFlow.ts';
import { bootDone } from '../game/boot.ts';
import { setDifficulty } from '../game/difficulty.ts';
import { DIRECT_LEVELS } from '../game/direct/registry.ts';
import { LEAN_TOY, leanToyLayout } from '../game/direct/leanHarness.ts';
import { threadFixtureLevel } from '../game/threadFixtureStage.ts';
import { LEAN_TRY, tryLean } from '../game/roller.ts';
import { sayLean } from '../game/leanWatch.ts';
import { sound } from '../game/audio.ts';
import type { RollerPiece } from '../game/pieces/rollerPiece.ts';
import { CSS } from './FaceToyApp.tsx';

type Setting = 'normal' | 'easy';
interface Pick { setting: Setting; i: number }
interface Inside { pieces: Array<{ kind: string }>; gameTime: number }
const KEY = 'lean-toy-plays';
const load = (): string[] => { try { return JSON.parse(localStorage.getItem(KEY) ?? '[]') as string[]; } catch { return []; } };

DIRECT_LEVELS[LEAN_TOY] = { id: LEAN_TOY, layouts: [{ normal: leanToyLayout('normal'), easy: leanToyLayout('easy') }] };

export default function App() {
  const canvas = React.useRef<HTMLCanvasElement>(null);
  const [input] = React.useState(() => new InputEngine());
  const engine = React.useRef<GameEngine | null>(null);
  const [pick, setPick] = React.useState<Pick>({ setting: 'normal', i: 0 });
  const now = React.useRef(pick);
  const [open, setOpen] = React.useState(false);
  const [done, setDone] = React.useState(false);
  const [log, setLog] = React.useState(false);
  const [plays, setPlays] = React.useState<string[]>(load);
  const [muted, setMuted] = React.useState(sound.isMuted);
  const piece = () => (engine.current as unknown as Inside | null)?.pieces.find((q) => q.kind === 'roller') as unknown as RollerPiece | undefined;

  /** write this play down (one with no lean in it is no play) */
  const kept = React.useRef(true);
  const keep = React.useCallback((ended: number | null) => {
    const w = piece();
    if (kept.current || !w?.log.length) return;
    kept.current = true;
    const p = now.current, head = `${new Date().toLocaleString()}, ${p.setting === 'easy' ? 'Easy' : 'Normal'}, a breath of ${LEAN_TRY[p.setting][p.i]} s, sound ${sound.isMuted ? 'off' : 'on'}`;
    setPlays((was) => {
      const next = [...was, `${head}\n${sayLean(w, ended).lines.join('\n')}`].slice(-60);
      try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* storage blocked: kept while the page is open */ }
      return next;
    });
  }, []);

  const start = React.useCallback((p: Pick) => {
    if (!canvas.current) return;
    keep(null);
    engine.current?.stop();
    now.current = p;
    setPick(p); setOpen(false); setDone(false); setLog(false);
    setDifficulty(p.setting);
    tryLean(p.i);
    input.clearAll();
    const none = () => {};
    const e = new GameEngine(canvas.current, { ...threadFixtureLevel(LEAN_TOY), unlocked: true }, input, {
      onProgressUpdate: none, onDefeat: () => start(now.current), onGuide: none, onFatal: none,
      onVictory: () => { keep((e as unknown as Inside).gameTime); setDone(true); },
    } as unknown as ConstructorParameters<typeof GameEngine>[3]);
    engine.current = e;
    kept.current = false;
    startLoaded(e, false);
  }, [input, keep]);

  React.useEffect(() => {
    bootDone();
    start(now.current);
    (window as unknown as { __toy?: unknown }).__toy = { engine: () => engine.current };
    return () => engine.current?.stop();
  }, [start]);

  const all = plays.map((t, i) => `PLAY ${i + 1}, ${t}`).join('\n\n');
  return (
    <div className="ft">
      <canvas ref={canvas} className="ft-canvas" />
      {!done && <ControlSwitch inputEngine={input} world={7} />}
      <button type="button" className="ft-chip" aria-expanded={open} onClick={() => setOpen(!open)}>{LEAN_TRY[pick.setting][pick.i].toFixed(1)}</button>
      {open && (
        <div className="ft-card ft-pick" role="dialog" aria-label="The breath">
          {(['normal', 'easy'] as const).map((s) => (
            <div key={s} className="ft-row">
              <span>{s === 'easy' ? 'Easy' : 'Normal'}</span>
              {LEAN_TRY[s].map((b, i) => (
                <button type="button" key={b} className={pick.setting === s && pick.i === i ? 'on' : ''} onClick={() => start({ setting: s, i })}>{b.toFixed(1)}</button>
              ))}
            </div>
          ))}
          <div className="ft-row">
            <button type="button" className="wide" onClick={() => { sound.toggleMute(); setMuted(sound.isMuted); }}>{muted ? 'Sound is off' : 'Sound is on'}</button>
            <button type="button" className="wide" onClick={() => { setLog(true); setOpen(false); }}>Plays: {plays.length}</button>
          </div>
        </div>
      )}
      {done && !log && (
        <div className="ft-over">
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
