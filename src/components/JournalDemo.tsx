import React from 'react';
import { drawScene, sceneIn, SCENE_H, SCENE_LEN, SCENE_W } from '../game/journalScenes.ts';
import type { DemoId } from '../game/movesJournal.ts';

/**
 * One journal page's little scene, playing on a loop (journalScenes.ts). Only one plays at a time (the page that is open), since the
 * demo Pokey has one memory of his own. With reduced motion asked for, it holds a single still.
 * It starts when all its pictures are in, and is clear till then: what lies under it (the page's own pose, HowToPlay.tsx) shows, never a scene with holes.
 * `onIn`: a moment after that, when the line is free for the page he is likely to turn to.
 */
export const JournalDemo: React.FC<{ demo: DemoId; onIn?: () => void; label: string; className?: string }> = ({ demo, onIn, label, className }) => {
  const ref = React.useRef<HTMLCanvasElement>(null);
  const then = React.useRef(onIn);
  then.current = onIn;
  React.useEffect(() => {
    const c = ref.current;
    const ctx = c?.getContext('2d');
    if (!c || !ctx) return;
    let still = false;
    try {
      still = !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    } catch {
      /* no matchMedia */
    }
    let raf = 0;
    let t0 = -1;
    let soon: ReturnType<typeof setTimeout> | undefined;
    c.style.opacity = '0';
    const len = SCENE_LEN[demo];
    const frame = (now: number) => {
      if (t0 < 0) {
        if (!sceneIn(demo)) {
          raf = requestAnimationFrame(frame);
          return;
        }
        t0 = now;
        c.style.opacity = '1';
        soon = setTimeout(() => then.current?.(), 300);
      }
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const w = Math.max(1, Math.round(c.clientWidth * dpr));
      const h = Math.max(1, Math.round(c.clientHeight * dpr));
      if (c.width !== w || c.height !== h) {
        c.width = w;
        c.height = h;
        ctx.imageSmoothingQuality = 'high';
      }
      const sec = (now - t0) / 1000;
      const t = still ? len * 0.55 : sec % len;
      // cover the box with the scene, centred
      const s = Math.max(w / SCENE_W, h / SCENE_H);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, w, h);
      ctx.setTransform(s, 0, 0, s, (w - SCENE_W * s) / 2, (h - SCENE_H * s) / 2);
      try {
        drawScene(ctx, demo, t, still ? t : sec);
      } catch (err) {
        console.error('journal demo', err);
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(soon);
    };
  }, [demo]);
  return <canvas ref={ref} className={className} role="img" aria-label={label} />;
};
