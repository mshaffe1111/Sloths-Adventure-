import React from 'react';
import type { PieceCard } from '../game/stagePiece.types.ts';
import { endCardAt } from './endCard.ts';
import './guardCard.css';

/** A GUARDIAN IS DONE WITH (engine.ts onCard, StagePiece.endCard; DIRECT-64, for all of them): his or her own line, big, the name small under it, at the top of the picture and beside whoever's head is up there. It takes no touch, and goes as the level does */
export const GuardCard: React.FC<{ card: PieceCard; w?: number; h?: number }> = ({ card, w = innerWidth, h = innerHeight }) => {
  const at = endCardAt(w, h, card.head);
  return <div className="guard-card" role="status" style={{ left: at.left, right: at.right, top: at.top, textAlign: at.align }}><b>{card.big}</b><span>{card.small}</span></div>;
};
