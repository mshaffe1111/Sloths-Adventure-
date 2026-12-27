import React, { useLayoutEffect, useRef } from 'react';
import { drawBubble, useHudArt } from './hud/painted.tsx';
import './pieceWords.css';

/**
 * The plain words over a stage whose own way of moving is new to him (engine.ts onPieceWords, StagePiece.words; 8-6's "Hold to fly. Let go to fall."): nobody says them, so no name and no tail, on Dot's
 * parchment, low in the picture where his way does not lie. They take no touch: a thumb put down on them flies.
 */
export const PieceWords: React.FC<{ text: string }> = ({ text }) => {
  const box = useRef<HTMLParagraphElement>(null), paper = useRef<HTMLCanvasElement>(null), art = useHudArt();
  useLayoutEffect(() => {
    const paint = () => { if (art && box.current && paper.current) drawBubble(paper.current, box.current.offsetWidth, box.current.offsetHeight); };
    paint();
    window.addEventListener('resize', paint);
    return () => window.removeEventListener('resize', paint);
  }, [art, text]);
  return (
    <p ref={box} className={art ? 'piece-words painted' : 'piece-words'} role="note">
      {art && <canvas ref={paper} aria-hidden="true" />}
      <span>{text}</span>
    </p>
  );
};
