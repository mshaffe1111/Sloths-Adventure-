/**
 * THE SLEEP TOY AS ONE PAGE (ENG-W8SLEEP): the three night blooms (direct/sleepHarness.ts) and nothing else: no menu, no HUD, no Dot, no save.
 * In place of App.tsx in the toy's own build only (python3 tools/testlink/build.py --toy sleep; vite.testlink.config.ts); never in the game.
 * A small switch, top left, holds the four lengths, the two settings and "rest a thumb to sleep"; the play log (sleepWatch.ts) is behind it,
 * so whoever plays is told nothing but where to go (START): never what to do with his thumbs, which is what the toy asks.
 */
import React from 'react';
import { GameEngine } from '../game/engine.ts';
import { InputEngine } from '../game/inputEngine.ts';
import { ControlSwitch } from '../components/ControlSwitch.tsx';
import { startLoaded } from '../components/screenFlow.ts';
import { bootDone } from '../game/boot.ts';
import { setDifficulty } from '../game/difficulty.ts';
import { DIRECT_LEVELS } from '../game/direct/registry.ts';
import { SLEEP_TOY, sleepToyLayout } from '../game/direct/sleepHarness.ts';
import { threadFixtureLevel } from '../game/threadFixtureStage.ts';
import { SLEEP_START, SLEEP_TRY, setRestToSleep, trySleep } from '../game/sleepBloom.ts';
import { SleepWatch } from '../game/sleepWatch.ts';
import { sound } from '../game/audio.ts';
import { READY_MS, readyBuiltStage } from '../game/stageReady.ts';
import type { SleepPiece } from '../game/pieces/sleepPiece.ts';
import type { PlayerState } from '../game/types.ts';

type Setting = 'normal' | 'easy';
interface Pick { setting: Setting; seconds: number; rest: boolean }
interface Kept { when: string; pick: Pick; sound: boolean; lines: string[] }
interface Inside { player: PlayerState; pieces: Array<{ kind: string }>; gameTime: number }
const KEY = 'sleep-toy-plays';
/** the one short line at the very start, gone once he has walked a moment */
const START = 'Walk him to the light.';
const load = (): Kept[] => { try { return JSON.parse(localStorage.getItem(KEY) ?? '[]') as Kept[]; } catch { return []; } };
const text = (k: Kept, i: number) => `PLAY ${i + 1}, ${k.when}, ${k.pick.setting === 'easy' ? 'Easy' : 'Normal'}, asleep after ${k.pick.seconds} s${k.pick.rest ? ', a resting thumb counts' : ''}, sound ${k.sound ? 'on' : 'off'}\n${k.lines.join('\n')}`;

/** which row the page plays, and what it says at the start (toy/WalkToyApp.tsx plays the sleepwalk's) */
export interface Row { id: string; lay: typeof sleepToyLayout; start: string; /** in its world's paint (its pictures are waited for) */ paint?: true }
export default function App() { return <SleepPage row={{ id: SLEEP_TOY, lay: sleepToyLayout, start: START }} />; }

export function SleepPage({ row }: { row: Row }) {
  const canvas = React.useRef<HTMLCanvasElement>(null);
  const [input] = React.useState(() => new InputEngine());
  const engine = React.useRef<GameEngine | null>(null);
  const watch = React.useRef(new SleepWatch());
  const [pick, setPick] = React.useState<Pick>({ setting: 'normal', seconds: SLEEP_START.normal, rest: false });
  const now = React.useRef(pick);
  const [open, setOpen] = React.useState(false);
  const [done, setDone] = React.useState(false);
  const [cover, setCover] = React.useState(false);
  const [line, setLine] = React.useState('');
  const [log, setLog] = React.useState(false);
  const [plays, setPlays] = React.useState<Kept[]>(load);
  const [muted, setMuted] = React.useState(sound.isMuted);

  /** write this play down (one with no ask in it is no play) */
  const keep = React.useCallback(() => {
    const w = watch.current;
    if (!w.plays.length) return;
    const k: Kept = { when: new Date().toLocaleString(), pick: now.current, sound: !sound.isMuted, lines: w.say() };
    watch.current = new SleepWatch();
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
    setPick(p); setOpen(false); setDone(false); setLog(false); setLine(row.start);
    DIRECT_LEVELS[row.id] ??= { id: row.id, layouts: [{ normal: row.lay('normal'), easy: row.lay('easy') }] };
    setDifficulty(p.setting);
    trySleep(p.setting, p.seconds);
    setRestToSleep(p.rest);
    watch.current = new SleepWatch();
    input.clearAll();
    const none = () => {};
    const e = new GameEngine(canvas.current, { ...threadFixtureLevel(row.id), unlocked: true }, input, {
      onProgressUpdate: none, onDefeat: () => start(now.current), onFatal: none,
      // (the stand-in for Dot: her line, plain, for as long as it is up)
      onGuide: (said: string, seconds: number, passed?: boolean, o?: { who?: string }) => { if (passed) return setLine(''); if (!said) return; const text = `${o?.who ?? 'Dot'}: ${said}`; setLine(text); window.setTimeout(() => setLine((t) => (t === text ? '' : t)), seconds * 1000); },
      onVictory: () => {
        watch.current.ended = (e as unknown as Inside).gameTime;
        keep();
        setDone(true);
      },
    } as unknown as ConstructorParameters<typeof GameEngine>[3]);
    engine.current = e;
    if (!row.paint) return startLoaded(e, false);
    // (in its world's paint: its pictures in and cut under a dark cover first, as a stage is under its card in the game)
    setCover(true);
    const go = () => { if (engine.current !== e) return; setCover(false); startLoaded(e, false); };
    void readyBuiltStage(threadFixtureLevel(row.id), e, canvas.current, () => engine.current !== e, performance.now() + READY_MS).then(go, go);
  }, [input, keep, row]);

  React.useEffect(() => {
    bootDone();
    start(now.current);
    let raf = 0, seen = -1;
    const look = () => {
      raf = requestAnimationFrame(look);
      const e = engine.current as unknown as Inside | null, f = e?.pieces.find((q) => q.kind === 'sleep') as unknown as SleepPiece | undefined;
      if (!e || !f || e.gameTime === seen) return;
      seen = e.gameTime;
      if (watch.current.began !== null && e.gameTime - watch.current.began > 1.2) setLine((t) => (t === row.start ? '' : t));
      watch.current.step(f, { fingers: input.touchesDown }, e.gameTime, Math.abs(e.player.vx) > 20);
    };
    raf = requestAnimationFrame(look);
    (window as unknown as { __toy?: unknown }).__toy = { engine: () => engine.current, watch: () => watch.current };
    return () => { cancelAnimationFrame(raf); engine.current?.stop(); };
  }, [start, input, row]);

  const all = plays.map(text).join('\n\n');
  return (
    <div className="ft">
      <canvas ref={canvas} className="ft-canvas" />
      {!done && <ControlSwitch inputEngine={input} world={8} />}
      <button type="button" className="ft-chip" aria-label="Switch" aria-expanded={open} onClick={() => setOpen(!open)}>•••</button>
      {cover && <div style={{ position: 'fixed', inset: 0, background: '#0b0d1a' }} aria-label="Getting ready" />}
      {line && !done && !log && <p className="ft-line">{line}</p>}
      {open && (
        <div className="ft-card ft-pick" role="dialog" aria-label="How long until he is asleep">
          {(['normal', 'easy'] as const).map((s) => (
            <div key={s} className="ft-row">
              <span>{s === 'easy' ? 'Easy' : 'Normal'}</span>
              {SLEEP_TRY.map((b) => (
                <button type="button" key={b} className={pick.setting === s && pick.seconds === b ? 'on' : ''} onClick={() => start({ ...pick, setting: s, seconds: b })}>{b.toFixed(1)}</button>
              ))}
            </div>
          ))}
          <div className="ft-row">
            <button type="button" className={pick.rest ? 'wide on' : 'wide'} aria-pressed={pick.rest} onClick={() => start({ ...pick, rest: !pick.rest })}>Rest a thumb to sleep: {pick.rest ? 'on' : 'off'}</button>
          </div>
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
      <style>{TOY_CSS}</style>
    </div>
  );
}

/** the toy pages' look (toy/HallToyApp.tsx wears it too) */
export const TOY_CSS = `
.ft { position: fixed; inset: 0; overflow: hidden; background: #34343c; user-select: none; -webkit-user-select: none; font: 600 15px/1.3 'Outfit', sans-serif; color: #26262b; }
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
.ft-row > span { width: 62px; }
.ft-over { position: absolute; inset: 0; z-index: 70; display: flex; align-items: center; justify-content: center; padding: 64px 12px 16px; background: rgba(30, 30, 36, 0.6); }
.ft .ft-again { margin-top: 38vh; width: 104px; height: 104px; border-radius: 56px; display: grid; place-items: center; background: #fffbe8; }
.ft-log { display: flex; flex-direction: column; gap: 10px; width: 100%; max-width: 640px; max-height: 100%; }
.ft-log pre { margin: 0; overflow: auto; flex: 1; min-height: 60px; white-space: pre-wrap; font: 13px/1.45 ui-monospace, monospace; user-select: text; -webkit-user-select: text; }
`;
