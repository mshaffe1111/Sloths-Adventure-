/**
 * StagePanel — the card of THE IN-STAGE STORY PANEL (ENG-41A P1; stagePanel.ts is the hold, engine.ts onStagePanel tells this card what
 * to show). While a panel holds play, its line shows on a card on the side of the screen AWAY from him and Dot (the engine picks the side,
 * stagePanel.ts panelSide): the line's own story picture, drawn exactly as the story player draws it (storyDirect.ts directedScene,
 * storyArt.ts drawStoryScene: its plate, its cast and their poses; the lead, 12-12: no new painting), the speaker and the words, typed at
 * the speaker's pace (storyTyping.ts typeSchedule, voiceLine.ts typeMs).
 *
 * No tap is needed: the engine moves the lines on by itself. A tap anywhere (but the HUD) only hurries: it finishes the typing, then moves
 * on (engine.ts hurryPanel). The tap layer lies over the touch controls (z 30) and under the HUD (z 35), so the Menu button still
 * pauses the game in a hold, and the hold waits while it is paused.
 */
import React, { useEffect, useMemo, useRef, useState } from 'react';
import type { StagePanelView } from '../game/engine.ts';
import { directedScene, directScene } from '../game/storyDirect.ts';
import { warmThornbark } from '../game/thornbarkSprite.ts';
import { drawStoryScene, preloadScenePlates, releaseStoryArt, SCENE_H, warmStoryCast } from '../game/storyArt.ts';
import { withWorldPlate } from '../game/plateData.ts';
import { typeSchedule } from '../game/storyTyping.ts';
import { typeMs } from '../audio/voiceLine.ts';
import { SpeakerMark } from './SpeakerMark.tsx';
import { HUD_BAND } from '../game/cameraFollow.ts';

/** the card's size (css px): upright across the screen less the gutters, at most `w`; sideways at most `wSide` wide. The picture is
 *  `pic` (sideways `picSide`) of the card's width tall (a wide shot: the story player's own sideways framing). A card on top or at the
 *  side starts under the HUD band (cameraFollow.ts HUD_BAND: the band the view keeps his head under; the progress plaque covered the
 *  card's picture at 64 px) */
export const PANEL_CARD = { w: 420, gutter: 16, wSide: 340, sideShare: 0.42, pic: 0.5, picSide: 0.4, bottom: 18, font: 15, fontSide: 14 } as const;

export const StagePanel: React.FC<{ view: StagePanelView; onTap: () => void }> = ({ view, onTap }) => {
  const line = view.lines[view.line];
  const dirs = useMemo(() => directScene([...view.lines]), [view.lines]);
  const scene = useMemo(() => directedScene(line.scene, dirs[view.line], true), [line, dirs, view.line]);
  const [size, setSize] = useState(() => ({ w: window.innerWidth, h: window.innerHeight }));
  useEffect(() => {
    const on = () => setSize({ w: window.innerWidth, h: window.innerHeight });
    window.addEventListener('resize', on);
    return () => window.removeEventListener('resize', on);
  }, []);
  const side = view.side;
  const upright = side === 'top' || side === 'bottom';
  const cardW = upright ? Math.min(PANEL_CARD.w, size.w - 2 * PANEL_CARD.gutter) : Math.min(PANEL_CARD.wSide, Math.round(size.w * PANEL_CARD.sideShare));
  const picH = Math.round(cardW * (upright ? PANEL_CARD.pic : PANEL_CARD.picSide));
  // (under the HUD band: upright or sideways by the screen itself, as the view's own band is)
  const hudTop = size.h >= size.w ? HUD_BAND.port : HUD_BAND.land;

  // the plates and the cast, warm while a panel is up; let go after
  useEffect(() => {
    preloadScenePlates(view.lines.map((p) => withWorldPlate(p.scene, true).plate));
    warmStoryCast(view.lines); warmThornbark(view.lines);
    return () => releaseStoryArt();
  }, [view.lines]);

  // the picture, as the story player draws it, 30 times a second
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    const c = canvasRef.current;
    const ctx = c?.getContext('2d', { alpha: false });
    if (!c || !ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    c.width = Math.round(cardW * dpr);
    c.height = Math.round(picH * dpr);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    const sh = SCENE_H;
    const sw = Math.max(720, Math.min(1500, sh * (cardW / picH)));
    const sc = c.width / sw;
    const top = Math.max(0, c.height / sc - sh);
    const t0 = performance.now();
    let raf = 0;
    let last = 0;
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      if (now - last < 1000 / 30) return;
      last = now;
      ctx.setTransform(sc, 0, 0, sc, 0, top * sc);
      drawStoryScene(ctx, scene, (now - t0) / 1000, sw, sh, 0, 0.95, top, 0.95);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [scene, cardW, picH]);

  // the words, typed at the speaker's pace; whole once a tap has hurried them
  const at = useMemo(() => typeSchedule(line.text, typeMs(line.speaker)), [line]);
  const [shown, setShown] = useState(0);
  useEffect(() => {
    if (view.whole) {
      setShown(line.text.length);
      return;
    }
    setShown(0);
    const t0 = performance.now();
    let raf = 0;
    const tick = () => {
      const ms = performance.now() - t0;
      let n = 0;
      while (n < at.length && at[n] <= ms) n++;
      setShown(n);
      if (n < at.length) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [line, at, view.whole]);

  const pos: React.CSSProperties = side === 'top'
    ? { top: `calc(env(safe-area-inset-top, 0px) + ${hudTop}px)`, left: '50%', transform: 'translateX(-50%)' }
    : side === 'bottom'
      ? { bottom: `calc(env(safe-area-inset-bottom, 0px) + ${PANEL_CARD.bottom}px)`, left: '50%', transform: 'translateX(-50%)' }
      : side === 'left'
        ? { left: `calc(env(safe-area-inset-left, 0px) + ${PANEL_CARD.gutter}px)`, top: `calc(env(safe-area-inset-top, 0px) + ${hudTop}px)` }
        : { right: `calc(env(safe-area-inset-right, 0px) + ${PANEL_CARD.gutter}px)`, top: `calc(env(safe-area-inset-top, 0px) + ${hudTop}px)` };
  const narrator = line.speaker === 'Narrator';
  return (
    <>
      {/* (the tap layer: over the touch controls, under the HUD and its Menu button) */}
      <div className="stage-panel-tap" style={{ position: 'fixed', inset: 0, zIndex: 32, touchAction: 'none' }} onPointerDown={(e) => { e.preventDefault(); onTap(); }} />
      <div
        className="stage-panel"
        data-hud-keepout="panel"
        data-panel={view.id}
        data-side={side}
        role="dialog"
        aria-label={`${line.speaker}: ${line.text}`}
        style={{ position: 'fixed', zIndex: 33, width: cardW, pointerEvents: 'none', borderRadius: 14, overflow: 'hidden', background: 'rgba(12,18,14,0.94)', boxShadow: '0 6px 22px rgba(0,0,0,0.45)', border: '2px solid rgba(214,196,150,0.55)', ...pos }}
      >
        <canvas ref={canvasRef} style={{ display: 'block', width: cardW, height: picH }} />
        <div style={{ padding: '8px 12px 10px', color: '#f4ecd8', fontSize: upright ? PANEL_CARD.font : PANEL_CARD.fontSide, lineHeight: 1.35 }}>
          {!narrator && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 700, fontSize: 13, marginBottom: 3, color: '#e9d9a8' }}>
              <SpeakerMark name={line.speaker} size={18} talking={shown < line.text.length} />
              {line.speaker}
            </div>
          )}
          <div style={{ fontStyle: narrator ? 'italic' : 'normal', minHeight: '2.7em' }}>
            {line.text.slice(0, shown)}
            <span style={{ visibility: 'hidden' }}>{line.text.slice(shown)}</span>
          </div>
        </div>
      </div>
    </>
  );
};
