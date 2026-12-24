/**
 * THE GOLEM'S HALLS AS ONE PAGE (7-9), gray: a hall (direct/hallHarness.ts) and nothing else: no menu, no HUD, no Dot, no save, and not a word on the screen: what to do is told
 * by the hall alone. In place of App.tsx in the toy's own build only (python3 tools/testlink/build.py --toy hall3). The switch, top left, holds which hall, the sound and the plays
 * written down: what each piece did and when, the hops, and how long his thumb was off while he stood.
 */
import React from 'react';
import { GameEngine } from '../game/engine.ts';
import { InputEngine } from '../game/inputEngine.ts';
import { ControlSwitch } from '../components/ControlSwitch.tsx';
import { startLoaded } from '../components/screenFlow.ts';
import { bootDone } from '../game/boot.ts';
import { DIRECT_LEVELS } from '../game/direct/registry.ts';
import { HALL_TOYS } from '../game/direct/hallHarness.ts';
import { breathOf, BROW, gripAt, levelAt, PARTS } from '../game/brow.ts';
import { HALL, hisPiece, left, wayOut } from '../game/hall.ts';
import { threadFixtureLevel } from '../game/threadFixtureStage.ts';
import { TOY_CSS } from './toyCss.ts';
import { sound } from '../game/audio.ts';
import type { HallPiece } from '../game/pieces/hallPiece.ts';
import type { PlayerState } from '../game/types.ts';

interface Kept { when: string; hall: string; lines: string[] }
interface Inside { player: PlayerState; pieces: Array<{ kind: string }>; gameTime: number }
const KEY = 'hall-toy-plays';
const load = (): Kept[] => { try { return JSON.parse(localStorage.getItem(KEY) ?? '[]') as Kept[]; } catch { return []; } };
const SAY: Record<string, string> = { shoves: 'a part slides in', place: 'IN ITS PLACE', slides: 'TIPPED OVER', whole: 'WHOLE', goes: 'it goes down', legs: 'it stands up on its fingers', holds: 'a hand, and it stays', misses: 'no hand: they look down', looks: 'they look at him', home: 'back up', top: 'up, and it lies there', stuck: "it can't go", petal: 'a petal', door: 'THROUGH THE DOOR', stair: 'up the stair', early: 'one lifts his moss too early', moss: 'their moss goes up', missed: 'he fell through and is back beside them' };

/** for the touch player (tools/testlink/hallplay.mjs): the piece that is next (its column; null: out), where its middle is, and whether it lies still till he hops */
function next(this: { engine(): unknown }) {
  const e = this.engine() as Inside, h = e.pieces.find((q) => q.kind === 'hall') as unknown as HallPiece;
  if (h.inBrow) {
    // (on the great face: where to stand, as a hand sees it that knows the rule)
    const b = h.brow!, q = b.run, x = e.player.x - b.at.x, side = q.three.reduce((a, z) => a + Math.sign(z.x - x), 0) > 0 ? 1 : -1, t = q.part?.t ?? 0, w = breathOf(q);
    return { brow: true, x, n: q.n, tilt: q.tilt, back: q.back, done: q.done, lost: q.lost, caught: b.caught, t, w, aim: !q.part || t < w - 0.7 ? 0 : q.y > q.n * BROW.notch + 6 ? levelAt(q.n, side, gripAt(q)) : levelAt(q.n, -PARTS[q.n][1]) };
  }
  const r = h.rows[h.now], s = h.runs[h.now], x = e.player.x - r.x, c = wayOut(r, s.pieces, s.g, x)?.next ?? null, on = hisPiece(r, s, x);
  return { c, mid: c === null ? 0 : left(c) + HALL.piece / 2, on: on !== null && on.c === c, hop: on !== null && on.c === c && (!on.armed || s.first === c), out: r.out[0], petals: h.petals.filter((q) => !q.got && q.t > 0).map((q) => ({ dx: q.x - e.player.x, up: e.player.y - q.y, lies: q.at !== undefined, run: !!q.run })), stair: !!r.stair && s.g === r.floors - 1 && s.pieces.some((q) => q.g === 0) ? r.stair : 0, hall: h.now, halls: h.rows.length };
}

/** one play, written down as it goes */
class Watch {
  lines: string[] = [];
  constructor(readonly name = '') {}
  off = 0; longest = 0; run = 0; hops = 0;
  /** the thumb is off, he stands: for what, and how long (s) */
  why: Record<string, number> = {};
  private because(h: HallPiece): string {
    if (h.inBrow) { const q = h.brow!.run; return !q.part ? 'brow, between' : q.back > 0 ? 'brow, tipped over' : q.part.t < breathOf(q) ? 'brow, his fingertips show' : 'brow, a part slides in and he sinks'; }
    const s = h.runs[h.now], on = s && s.three.filter((q) => Math.abs(q.x - (this.x ?? 0)) < 130).length;
    return !s ? '?' : s.ride ? (s.ride.ph === 'feel' ? 'ride, it feels for a hand' : `ride, ${s.ride.kind === 'up' ? 'up' : 'down'}`) : on === 3 ? 'all are there, before it goes or he hops' : 'the three are coming';
  }
  private x = 0;
  private seen = 0;
  private seenBrow = 0;
  private last = 0;
  private air = false;
  look(e: Inside, h: HallPiece, thumb: number) {
    const dt = e.gameTime - this.last;
    this.last = e.gameTime;
    if (dt <= 0 || dt > 1) return;
    for (; this.seen < h.log.length; this.seen++) { const q = h.log[this.seen]; if (SAY[q.what]) this.lines.push(`${q.t.toFixed(1).padStart(6)} s  ${SAY[q.what]}`); }
    for (; this.seenBrow < (h.brow?.log.length ?? 0); this.seenBrow++) { const q = h.brow!.log[this.seenBrow]; if (SAY[q.what]) this.lines.push(`${q.t.toFixed(1).padStart(6)} s  ${SAY[q.what]}`); }
    if (!thumb && e.player.grounded && (h.log.length || h.inBrow) && !h.brow?.run.done) { this.x = e.player.x - (h.rows[h.now]?.x ?? 0); const w = this.because(h); this.why[w] = (this.why[w] ?? 0) + dt; this.off += dt; this.run += dt; this.longest = Math.max(this.longest, this.run); } else this.run = 0;
    if (!e.player.grounded && !this.air) this.hops++;
    this.air = !e.player.grounded;
  }
  end(t: number) { this.lines.push(`${t.toFixed(1).padStart(6)} s  OUT. Hops ${this.hops}; standing with the thumb off ${this.off.toFixed(1)} s, the longest ${this.longest.toFixed(1)} s. For: ${Object.entries(this.why).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${v.toFixed(1)}`).join('; ')}`); }
}

export default function App() {
  const canvas = React.useRef<HTMLCanvasElement>(null);
  const [input] = React.useState(() => new InputEngine());
  const engine = React.useRef<GameEngine | null>(null);
  const watch = React.useRef(new Watch());
  const [hall, setHall] = React.useState(0);
  const now = React.useRef(0);
  const [open, setOpen] = React.useState(false);
  const [done, setDone] = React.useState(false);
  const [log, setLog] = React.useState(false);
  const [plays, setPlays] = React.useState<Kept[]>(load);
  const [muted, setMuted] = React.useState(sound.isMuted);

  const keep = React.useCallback(() => {
    const w = watch.current;
    if (!w.lines.length) return;
    const k: Kept = { when: new Date().toLocaleString(), hall: w.name, lines: w.lines };
    watch.current = new Watch();
    setPlays((was) => {
      const next = [...was, k].slice(-60);
      try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* storage blocked: kept while the page is open */ }
      return next;
    });
  }, []);

  const start = React.useCallback((k: number = now.current) => {
    if (!canvas.current) return;
    keep();
    engine.current?.stop();
    setOpen(false); setDone(false); setLog(false);
    now.current = k; setHall(k);
    const { id, lay, name } = HALL_TOYS[k];
    DIRECT_LEVELS[id] ??= { id, layouts: [{ normal: lay('normal'), easy: lay('easy') }] };
    watch.current = new Watch(name);
    input.clearAll();
    const none = () => {};
    const e = new GameEngine(canvas.current, { ...threadFixtureLevel(id), unlocked: true }, input, {
      onProgressUpdate: none, onDefeat: () => start(), onGuide: none, onFatal: none,
      onVictory: () => { watch.current.end((e as unknown as Inside).gameTime); keep(); setDone(true); },
    } as unknown as ConstructorParameters<typeof GameEngine>[3]);
    engine.current = e;
    startLoaded(e, false);
  }, [input, keep]);

  React.useEffect(() => {
    bootDone();
    start();
    let raf = 0;
    const look = () => {
      raf = requestAnimationFrame(look);
      const e = engine.current as unknown as Inside | null, h = e?.pieces.find((q) => q.kind === 'hall') as unknown as HallPiece | undefined;
      if (e && h) watch.current.look(e, h, input.touchesDown);
    };
    raf = requestAnimationFrame(look);
    (window as unknown as { __toy?: unknown }).__toy = { engine: () => engine.current, next };
    return () => { cancelAnimationFrame(raf); engine.current?.stop(); };
  }, [start, input]);

  const all = plays.map((k, i) => `PLAY ${i + 1}, ${k.hall}, ${k.when}\n${k.lines.join('\n')}`).join('\n\n');
  return (
    <div className="ft">
      <canvas ref={canvas} className="ft-canvas" />
      {!done && <ControlSwitch inputEngine={input} world={7} />}
      <button type="button" className="ft-chip" aria-label="Switch" aria-expanded={open} onClick={() => setOpen(!open)}>•••</button>
      {open && (
        <div className="ft-card ft-pick" role="dialog" aria-label="Switches">
          <div className="ft-row" style={{ flexWrap: 'wrap', maxWidth: 260 }}>
            {HALL_TOYS.map((q, k) => <button type="button" key={q.id} className={hall === k ? 'on' : ''} onClick={() => start(k)}>{q.name}</button>)}
          </div>
          <div className="ft-row">
            <button type="button" className="wide" onClick={() => { sound.toggleMute(); setMuted(sound.isMuted); }}>{muted ? 'Sound is off' : 'Sound is on'}</button>
            <button type="button" className="wide" onClick={() => { setLog(true); setOpen(false); }}>Plays: {plays.length}</button>
          </div>
        </div>
      )}
      {done && !log && (
        <div className="ft-over">
          <button type="button" className="ft-again" aria-label="Play again" onClick={() => start()}>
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
