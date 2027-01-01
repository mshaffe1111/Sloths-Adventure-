import { MenuPage, type MenuTab } from './nav/MenuPage.tsx';
import React from 'react';
import { GestureGlyph } from './GestureGlyph.tsx';
import { TextGlyph } from './icons/TextGlyph.tsx';
import { PaintedIcon, type PaintedName } from './icons/PaintedIcon.tsx';
import { JournalDemo } from './JournalDemo.tsx';
import { POSE_RUN } from './poseRun.ts';
import { askScene, openBook } from '../game/journalScenes.ts';
import { CHAPTERS, PAGES, PAGE_BY_ID, chapterPages, isNew, markLooked, openPages, type ChapterId, type JournalPage, type PoseId } from '../game/movesJournal.ts';
import { lessonInputMode, type InputMode, type LessonLine } from '../game/lessons.ts';

/**
 * How to Play (once called Pokey's Journal; Matt, 2026-10-24): a book that fills in as you play. Chapters by kind of move; each page is one move
 * or idea with Pokey doing it on a loop and the moves for this player's own controls; pages still to come are mystery pages. The pages
 * and their unlock rules are in game/movesJournal.ts, the scenes in game/journalScenes.ts. Stars, lives and saving keep a short section
 * of their own at the back.
 *
 * `intro` is the first-time version before the very first stage: the three basics (run, jump, punch) and one big "Let's go".
 */
interface Props {
  onClose: () => void;
  /** the first-time pop-up: the basics only, and the button says "Let's go" */
  intro?: boolean;
}

const POSES_URL = new URL('../assets/hero/journal-poses.webp', import.meta.url).href;
const FOREST_URL = new URL('../assets/backdrops/w1c-mid.webp', import.meta.url).href;
const POSE_CELL: Record<PoseId, number> = { stand: 0, run: 1, jump: 2, duck: 3, punch: 4, kick: 5, climb: 6, hang: 7, swing: 8 };

const MODE_LABEL: Record<InputMode, string> = { screen: 'touch screen', pad: 'thumb pad', keys: 'keyboard' };

/** a move page's own picture, by its id (movesRoad.ts, tools/menus/movePics.mjs) */
const movePic = (id: string): string => new URL(`../assets/moves/${id}.webp`, import.meta.url).href;

/** Pokey's pose for a page's tile, from the pose sheet (3 x 3 cells) */
const Pose: React.FC<{ pose: PoseId; dark?: boolean }> = ({ pose, dark }) => {
  const i = POSE_CELL[pose];
  return (
    <span
      className={`jr-pose${dark ? ' dark' : ''}`}
      aria-hidden="true"
      style={pose === 'run' ? { backgroundImage: `url(${POSE_RUN})`, backgroundSize: '100% 100%' } : { backgroundImage: `url(${POSES_URL})`, backgroundPosition: `${(i % 3) * 50}% ${Math.floor(i / 3) * 50}%` }}
    />
  );
};

/** the sheet of his poses, asked for first of all as the book opens: every page shows one till its own picture is in */
let sheet: HTMLImageElement | null = null;
function poses(): HTMLImageElement {
  if (!sheet || (sheet.complete && !sheet.naturalWidth)) {
    sheet = new Image();
    sheet.fetchPriority = 'high';
    sheet.src = POSES_URL;
  }
  return sheet;
}
/** ... and while the sheet itself is on its way he runs (poseRun.ts): on a slow line half a Pokey stood there, or none */
const Stand: React.FC<{ pose: PoseId }> = ({ pose }) => {
  const [isIn, setIn] = React.useState(() => poses().complete);
  React.useEffect(() => {
    if (isIn) return;
    const im = poses(), f = () => setIn(true);
    im.addEventListener('load', f);
    return () => im.removeEventListener('load', f);
  }, [isIn]);
  return <Pose pose={isIn ? pose : 'run'} />;
};

/** each chapter's painted object (icons-painted): moving the winged leaf, fighting the clubs, climbing the vine, sneaking the fern,
 * dangers the bramble, finding the spyglass, extras the star */
const CHAPTER_ART: Record<ChapterId | 'extras', PaintedName> = {
  moving: 'sprint', fighting: 'clubs', climbing: 'ascent', sneaking: 'fern', dangers: 'bramble', finding: 'spyglass', extras: 'star',
};

/** one way of doing the move: the thumb picture (touch), how, and what it does */
const Line: React.FC<{ l: LessonLine; mode: InputMode }> = ({ l, mode }) => (
  <div className="jr-line">
    {mode === 'screen' && l.glyph ? (
      <span className="jr-glyph">
        <GestureGlyph kind={l.glyph} size={50} bare />
      </span>
    ) : (
      <span className="jr-glyph jr-glyph-txt" aria-hidden="true">
        <TextGlyph name="arrow" size={18} />
      </span>
    )}
    <span className="jr-line-txt">
      <span className="jr-how">{l.how}</span>
      <b>{l.what}</b>
      {l.sub && <small>{l.sub}</small>}
    </span>
  </div>
);

const NewBadge: React.FC = () => <span className="jr-new">NEW!</span>;

/** the page after this one: its pictures are asked for once this one's are in */
const askPage = (p?: JournalPage): void => {
  if (p?.demo) askScene(p.demo);
  else if (p?.pic) new Image().src = movePic(p.id);
};

/** a page you have: Pokey doing it, and how */
const PageView: React.FC<{ p: JournalPage; next?: JournalPage; mode: InputMode; fresh: boolean }> = ({ p, next, mode, fresh }) => (
  <div className="jr-page">
    <div className="jr-left">
      {/* (his pose from the page's tile, till the page's own picture is here and lies over it: on a slow line the box is never empty) */}
      <div className="jr-demo-wrap jr-waits">
        <Stand pose={p.pose} />
        {p.demo && <JournalDemo demo={p.demo} onIn={() => askPage(next)} label={`Pokey: ${p.title}`} className="jr-demo" />}
        {p.pic && <img className="jr-demo jr-pic" src={movePic(p.id)} alt={`Pokey: ${p.title}`} width={640} height={400} decoding="sync" draggable={false} onLoad={() => askPage(next)} />}
      </div>
    </div>
    <div className="jr-page-txt">
      <div className="jr-page-kick">
        {fresh && <NewBadge />}
        {p.where && <span className="ui-kicker">{p.where}</span>}
      </div>
      <h3 className="jr-page-title">{p.title}</h3>
      <p className="jr-intro">{p.intro}</p>
      <div className="jr-lines">
        {p.lines[mode].map((l, i) => (
          <Line key={i} l={l} mode={mode} />
        ))}
      </div>
    </div>
  </div>
);

/** a page still to come */
const LockedView: React.FC<{ p: JournalPage }> = ({ p }) => (
  <div className="jr-page">
    <div className="jr-left">
      <div className="jr-demo-wrap jr-locked-art">
        <Pose pose={p.pose} dark />
        <span className="jr-q"><PaintedIcon name="lock" size="40%" label="Not learned yet" /></span>
      </div>
    </div>
    <div className="jr-page-txt">
      <span className="ui-kicker">A page still to come</span>
      <h3 className="jr-page-title">? ? ?</h3>
      <p className="jr-intro">
        <b>{p.where}.</b> Keep going and this page fills in by itself.
      </p>
      <div className="jr-riddle">
        <PaintedIcon name="howto" size={28} />
        <span>
          <b>Dot's hint:</b> {p.riddle}
        </span>
      </div>
    </div>
  </div>
);

const Extras: React.FC = () => (
  <div className="jr-extras">
    <section className="htp-sec">
      <h3 className="ui-label">Each stage</h3>
      <p className="ui-copy">
        Most stages end at an <b>exit shrine</b>. Some ask for something first, like petals to gather: the yellow count at the top right shows how many. A few end by themselves, when what you came for is done. The last stage of every world has a <b>guardian</b>.
      </p>
    </section>
    <section className="htp-sec">
      <h3 className="ui-label">Hearts and lives</h3>
      <p className="ui-copy">
        <b>Hearts</b> are your health: a hit costs one, a heart pick-up gives one back. Lose every heart and a <b>life</b> goes, and you start again from the last flag. With no lives left, you can try the
        stage again.
      </p>
    </section>
    <section className="htp-sec">
      <h3 className="ui-label">Stars for a stage</h3>
      <p className="ui-copy">
        <b>One star</b> for finishing. <b>Two</b> for keeping at least half your hearts, or beating the clock where there is one. <b>Three</b> for losing no life, keeping most of your hearts, and doing it well: being quick, or gathering nearly everything, or something kind that the stage only hints at.
      </p>
    </section>
    <section className="htp-sec">
      <h3 className="ui-label">Your game saves itself</h3>
      <p className="ui-copy">
        Every stage, star and trophy is kept <b>on this device, in this browser</b>. Switching phones or clearing the browser's data loses it, so <b>Save / Load</b> (in Settings, under Saves) can write your game
        to a file or a save code, and bring it back.
      </p>
      <p className="ui-copy ui-warn">New Game erases your progress. It offers a backup first, so use it.</p>
    </section>
    <section className="htp-sec">
      <h3 className="ui-label">Settings</h3>
      <p className="ui-copy">
        In a stage, <b>Settings</b> (the leaf at the top) pauses the game. It has Resume, Restart, Trophies, the World Map, the start screen, this journal, how you control the game, and the sound.
      </p>
      <p className="ui-copy">
        The phone's <b>Back</b> swipe pauses the game too, instead of leaving it. Keep your thumbs <b>a finger's width in from the edges</b>: the phone keeps swipes that start at the very edge for itself.
      </p>
    </section>
  </div>
);

/** the first-time card: run, jump and punch, one at a time, then off you go */
const BASICS = ['run', 'jump', 'punch'] as const;
type Basic = (typeof BASICS)[number];
const BASIC_ART: Record<Basic, PaintedName> = { run: 'sprint', jump: 'ascent', punch: 'clubs' };

const Intro: React.FC<{ mode: InputMode; onGo: () => void; onMore: () => void }> = ({ mode, onGo, onMore }) => {
  const [at, setAt] = React.useState<Basic>('run');
  const i = BASICS.indexOf(at);
  return (
    <MenuPage
      title="How to Play"
      label="How to Play"
      onClose={onGo}
      className="mf-how mf-how-short"
      tabs={BASICS.map((id, k) => ({ id, name: `${k + 1}. ${PAGE_BY_ID[id].title}`, icon: BASIC_ART[id] }))}
      tab={at}
      onTab={setAt}
      tabsLabel="The basics"
      top={<div className="mf-kicker">Before you start</div>}
      footUnderPage
      foot={
        <>
          {i < BASICS.length - 1 ? (
            <button type="button" className="ui-btn ui-btn-gold" onClick={() => setAt(BASICS[i + 1])}>
              Next: {PAGE_BY_ID[BASICS[i + 1]].title}
            </button>
          ) : (
            <button type="button" className="ui-btn ui-btn-gold" onClick={onGo} data-start="true">
              Let&apos;s go!
            </button>
          )}
          <button type="button" className="ui-btn ui-btn-plain" onClick={onMore}>
            Open the journal
          </button>
        </>
      }
    >
      <PageView p={PAGE_BY_ID[at]} next={PAGE_BY_ID[BASICS[i + 1]]} mode={mode} fresh={false} />
      <p className="jr-foot-note">Every new move you meet gets its own page here.</p>
    </MenuPage>
  );
};

type View = { kind: 'chapter'; ch: ChapterId } | { kind: 'page'; id: string } | { kind: 'extras' };

export const HowToPlay: React.FC<Props> = ({ onClose, intro = false }) => {
  const mode = React.useMemo(() => lessonInputMode(), []);
  const open = React.useMemo(() => openPages(), []);
  // (each page asks for its own pictures, and when they are in for those of the page after it: journalScenes.ts)
  React.useState(() => {
    openBook();
    poses();
  });
  const [short, setShort] = React.useState(intro);
  const [view, setView] = React.useState<View>({ kind: 'chapter', ch: 'moving' });
  // which pages were NEW when the journal opened: a page stays marked for this visit even after you look at it
  const [fresh] = React.useState(() => new Set(PAGES.filter((p) => isNew(p.id, open)).map((p) => p.id)));
  const [looked, setLooked] = React.useState<Set<string>>(new Set());
  const show = (id: string) => {
    setView({ kind: 'page', id });
    if (open.has(id)) {
      markLooked(id);
      setLooked((s) => new Set(s).add(id));
    }
  };

  const page = view.kind === 'page' ? PAGE_BY_ID[view.id] : null;
  const ch: ChapterId | null = view.kind === 'chapter' ? view.ch : page ? page.chapter : null;
  const list = ch ? chapterPages(ch) : [];
  const at = page ? list.findIndex((p) => p.id === page.id) : -1;
  const step = (d: number) => {
    const n = list[at + d];
    if (n) show(n.id);
  };

  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!short && view.kind === 'page' && (e.code === 'ArrowRight' || e.code === 'ArrowLeft')) {
        e.preventDefault();
        step(e.code === 'ArrowRight' ? 1 : -1);
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  });

  const total = PAGES.length;
  const have = open.size;
  const newIn = (c: ChapterId) => chapterPages(c).filter((p) => fresh.has(p.id) && !looked.has(p.id)).length;

  if (short) return <Intro mode={mode} onGo={onClose} onMore={() => setShort(false)} />;

  const tabs: MenuTab<ChapterId | 'extras'>[] = [
    ...CHAPTERS.map((c) => { const n = newIn(c.id); return { id: c.id, name: c.name, icon: CHAPTER_ART[c.id], fresh: n ? `${n} new` : undefined }; }),
    { id: 'extras' as const, name: 'Stars, lives & saving', icon: CHAPTER_ART.extras },
  ];
  const nameAt = (k: number) => (open.has(list[k].id) ? list[k].title : '? ? ?');
  return (
    <MenuPage
      title="How to Play"
      label="How to Play"
      onClose={onClose}
      className="mf-how"
      back={page ? { to: CHAPTERS.find((c) => c.id === page.chapter)?.name ?? '', onBack: () => setView({ kind: 'chapter', ch: page.chapter }) } : undefined}
      // (a page has the room to itself: back to its chapter is at the left corner)
      tabs={page ? undefined : tabs}
      tab={view.kind === 'extras' ? 'extras' : ch ?? 'moving'}
      onTab={(id) => setView(id === 'extras' ? { kind: 'extras' } : { kind: 'chapter', ch: id })}
      tabsLabel="Chapters"
      pageKey={page?.id ?? ''}
      footUnderPage
      top={
        <div className="jr-top">
          <span>{page ? `Page ${at + 1} of ${list.length}` : view.kind === 'extras' ? 'Good to know' : `${list.filter((p) => open.has(p.id)).length} of ${list.length} pages`}</span>
          <span className="jr-bar" role="img" aria-label={`${have} of ${total} pages in the whole book`}>
            <span style={{ width: `${Math.round((have / total) * 100)}%` }} />
          </span>
          <span>{have} of {total} in all</span>
        </div>
      }
      foot={
        page && (
          <>
            <button type="button" className="ui-btn ui-btn-plain" disabled={at <= 0} onClick={() => step(-1)}>
              ‹ {at > 0 ? nameAt(at - 1) : 'Back'}
            </button>
            <button type="button" className="ui-btn ui-btn-gold" disabled={at >= list.length - 1} onClick={() => step(1)}>
              {at < list.length - 1 ? nameAt(at + 1) : 'Last page'} ›
            </button>
          </>
        )
      }
    >
      {view.kind === 'extras' && <Extras />}
      {view.kind === 'chapter' && (
        <>
          <div className="jr-grid">
            {chapterPages(view.ch).map((p) => {
              const has = open.has(p.id);
              const isFresh = fresh.has(p.id) && !looked.has(p.id);
              return (
                <button
                  key={p.id}
                  type="button"
                  className={`jr-tile${has ? '' : ' locked'}${isFresh ? ' fresh' : ''}`}
                  onClick={() => show(p.id)}
                  aria-label={has ? p.title : `A page still to come: ${p.where}`}
                >
                  <span className="jr-tile-art" style={has ? { backgroundImage: p.pic ? `url(${movePic(p.id)})` : `linear-gradient(rgba(10,30,18,.38), rgba(10,30,18,.38)), url(${FOREST_URL})` } : undefined}>
                    {!(has && p.pic) && <Pose pose={p.pose} dark={!has} />}
                    {!has && <span className="jr-q"><PaintedIcon name="lock" size="40%" label="Not learned yet" /></span>}
                    {isFresh && <NewBadge />}
                  </span>
                  <span className="jr-tile-name">{has ? p.title : p.where}</span>
                </button>
              );
            })}
          </div>
          <p className="jr-foot-note">The pages are written for your {MODE_LABEL[mode]}.</p>
        </>
      )}
      {page && (open.has(page.id) ? <PageView p={page} next={list.slice(at + 1, at + 2).find((p) => open.has(p.id))} mode={mode} fresh={fresh.has(page.id)} /> : <LockedView p={page} />)}
    </MenuPage>
  );
};

/** the first-time pop-up is shown once per device */
const SEEN_KEY = 'sloth_howto_seen';
export function howToSeen(): boolean {
  try {
    return localStorage.getItem(SEEN_KEY) === '1';
  } catch {
    return true; // storage blocked: never nag
  }
}
export function markHowToSeen() {
  try {
    localStorage.setItem(SEEN_KEY, '1');
  } catch {
    /* ignore */
  }
}

/** how many pages are NEW (for a badge on the journal tile in Settings) */
export function journalNewCount(): number {
  const open = openPages();
  return PAGES.filter((p) => isNew(p.id, open)).length;
}
