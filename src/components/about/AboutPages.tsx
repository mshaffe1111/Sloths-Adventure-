import React from 'react';
import { PaintedIcon } from '../icons/PaintedIcon.tsx';
import { OUR_STORY, WHATS_OURS } from './aboutWords.ts';
import { GamesPage } from './GamesPage.tsx';
import { GAMES_TITLE } from './gamesWeLove.ts';
import './about.css';

export type AboutPageId = 'story' | 'games';
/** what stands on the log over an open page */
export const ABOUT_TITLE: Record<AboutPageId, string> = { story: 'Our story', games: GAMES_TITLE };

/**
 * Settings > About, R-165.158 (the FINAL layout Matt approved 11-12): "What's ours", then two links, "Our story ›" and "Games we love ›",
 * each a page of its own inside the About tab (Back, Esc and Android's Back return to About). The words: aboutWords.ts.
 */
export const WhatsOurs: React.FC<{ onOpen: (id: AboutPageId) => void }> = ({ onOpen }) => (
  <>
    <section className="ab-ours" aria-labelledby="ab-ours-h">
      <h3 id="ab-ours-h" className="ab-h">What’s ours</h3>
      <ul>
        {WHATS_OURS.map((l) => (
          <li key={l}>{l}</li>
        ))}
      </ul>
    </section>
    <button type="button" className="st-row ab-link" onClick={() => onOpen('story')}>
      <PaintedIcon name="story" size={40} />
      <span className="st-row-t">Our story</span>
      <span className="ab-chev" aria-hidden="true">›</span>
    </button>
    <button type="button" className="st-row ab-link" onClick={() => onOpen('games')}>
      <PaintedIcon name="sparkle" size={40} />
      <span className="st-row-t">{GAMES_TITLE}</span>
      <span className="ab-chev" aria-hidden="true">›</span>
    </button>
  </>
);

/** its own page in the frame: the title on the log, and back to About at the left corner (TitleSettings.tsx) */
export const AboutPage: React.FC<{ page: AboutPageId }> = ({ page }) =>
  page === 'games' ? (
    <GamesPage />
  ) : (
    <div className="ab-page">
      {OUR_STORY.map((l) => (
        <p key={l}>{l}</p>
      ))}
    </div>
  );
