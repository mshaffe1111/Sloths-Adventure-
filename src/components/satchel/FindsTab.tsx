import React, { useState } from 'react';
import { PaintedIcon } from '../icons/PaintedIcon.tsx';
import { BONUS_FIND, FINDS, NOTCH_FIND, POCKET_FINDS, SNAIL_FINDS, SNAIL_PAINTED, allFound, type FindDef } from '../../game/finds.ts';
import { photoUrl } from '../../game/photos.ts';
import { itemUrl } from '../../game/items.ts';
import { KEEPSAKE_LINES } from '../../game/storyFinale.ts';
import { Jump } from '../nav/Jump.tsx';
import { SatchelPopup } from './SatchelPopup.tsx';
import { snailUrl } from '../../game/findArt.ts';

type FindKind = 'keepsake' | 'note' | 'book' | 'more';

/** who a keepsake line belongs to, as the card shows it (the narrator's lines have no name) */
const SPEAKER: Record<string, string> = { Pokey: 'Pokey', Meeca: 'Meeca', Grandfather: 'Grandfather', Dot: 'Dot' };

/**
 * The satchel's first page: everything Pokey picked up on the way, by kind. One kind at a time (all in one roll were seven screens and more). A keepsake opens its page over this one: the painted thing and its
 * lines from the tea table, once he has sat there, the six the finale leaves out included (storyFinale.ts KEEPSAKE_LINES); before
 * the end it opens in the reader, for those lines name who the General is (1-1-2027: the key of World 1 told the whole secret). Notes, albums and Dot's things open
 * in the reader.
 */
export const FindsTab: React.FC<{
  finds: string[];
  onOpenFind: (id: string) => void;
  /** the story is at its end: what was said over each keepsake at the tea table may be read */
  ended: boolean;
  /** the kind that stands there first */
  first?: FindKind;
}> = ({ finds, onOpenFind, ended, first = 'keepsake' }) => {
  const [open, setOpen] = useState<string | null>(null);
  const [kind, setKind] = useState<FindKind>(first);
  const got = (id: string) => finds.includes(id);
  const openKeep = open ? FINDS.find((f) => f.id === open) : undefined;
  const lines = openKeep ? KEEPSAKE_LINES[openKeep.id] ?? [] : [];

  const card = (f: FindDef, onTap: () => void, pic: React.ReactNode) => {
    const has = got(f.id);
    return (
      <div
        key={f.id}
        className={`tr-card tr-find ${has ? 'open' : 'lock'} `}
        role={has ? 'button' : undefined}
        tabIndex={has ? 0 : undefined}
        onClick={has ? onTap : undefined}
        onKeyDown={has ? (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onTap(); } } : undefined}
      >
        <div className="tr-cpic">{has ? pic : <PaintedIcon name="lock" size={36} />}</div>
        <div className="tr-cn">{has ? f.title : '???'}</div>
        <div className="tr-ct">{has ? `World ${f.world}` : f.hint}</div>
      </div>
    );
  };
  const group = (title: string, set: FindDef[], pic: (f: FindDef) => React.ReactNode, tap: (f: FindDef) => void = (f) => onOpenFind(f.id)) => (
    <>
      <div className="tr-sec">{title}</div>
      <div className="tr-grid tr-grid-j">{set.map((f) => card(f, () => tap(f), pic(f)))}</div>
    </>
  );
  const opened = allFound(finds);
  return (
    <>
      <div className="tr-sub tr-jsub">
        {FINDS.filter((f) => got(f.id)).length} of Meeca&apos;s and Grandma&apos;s {FINDS.length} things found · tap one to look again
      </div>
      <Jump
        words
        label="The kinds of finds"
        at={kind}
        onPick={setKind}
        to={[
          { id: 'keepsake', show: 'Keepsakes', label: 'Keepsakes' },
          { id: 'note', show: 'Notes', label: 'Notes from Meeca' },
          { id: 'book', show: 'Albums', label: 'Photo albums' },
          { id: 'more', show: 'And more', label: 'Dot’s lost pocket, the old nest, the snail, and the quest bonus' },
        ]}
      />
      {kind === 'keepsake' && group('Keepsakes', FINDS.filter((f) => f.kind === 'keepsake'), (f) => <img className="tr-thumb tr-item" src={itemUrl(f.icon ?? 'petal') ?? ''} alt="" />, (f) => (ended ? setOpen(f.id) : onOpenFind(f.id)))}
      {kind === 'note' && group('Notes from Meeca', FINDS.filter((f) => f.kind === 'note'), () => <img className="tr-thumb tr-item" src={itemUrl('scroll') ?? ''} alt="" />)}
      {kind === 'book' && group('Photo albums', FINDS.filter((f) => f.kind === 'book'), (f) => {
        const url = photoUrl(f.pages[0]?.photo);
        return url ? <img className="tr-thumb" src={url} alt="" /> : <PaintedIcon name="story" size={44} />;
      })}
      {kind === 'more' && <>
      {group("Dot's lost pocket", POCKET_FINDS, () => <PaintedIcon name="pouch" size={44} />)}
      {group('From the old nest', [NOTCH_FIND], () => <PaintedIcon name="leaf" size={44} />)}
      {SNAIL_PAINTED && group('The snail', SNAIL_FINDS, () => <span className="sc-snail" style={{ backgroundImage: `url(${snailUrl() ?? ''})` }} />)}
      <div className="tr-sec">Quest bonus</div>
      <div className="tr-grid tr-grid-j">
        <div
          className={`tr-card tr-find ${opened ? 'open' : 'lock'}`}
          role={opened ? 'button' : undefined}
          tabIndex={opened ? 0 : undefined}
          onClick={opened ? () => onOpenFind(BONUS_FIND.id) : undefined}
          onKeyDown={opened ? (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onOpenFind(BONUS_FIND.id); } } : undefined}
        >
          <div className="tr-cpic">{opened ? <img className="tr-thumb tr-item" src={itemUrl('token') ?? ''} alt="" /> : <PaintedIcon name="lock" size={36} />}</div>
          <div className="tr-cn">{opened ? BONUS_FIND.title : '???'}</div>
          <div className="tr-ct">{opened ? 'Quest bonus' : BONUS_FIND.hint}</div>
        </div>
      </div>
      </>}
      {openKeep && (
        <SatchelPopup title="A keepsake" label={openKeep.title} onClose={() => setOpen(null)} className="sc-pop">
          <img className="sc-pic" src={itemUrl(openKeep.icon ?? 'petal') ?? ''} alt="" />
          <h2 className="st-name">{openKeep.title}</h2>
          <div className="cr-from">World {openKeep.world}</div>
          {lines.map((b, i) => (
            <p key={i} className={`sc-l ${SPEAKER[b.s] ? '' : 'sc-n'}`}>
              {SPEAKER[b.s] && <b>{SPEAKER[b.s]}</b>}
              {b.t}
            </p>
          ))}
          <button type="button" className="st-btn sc-read" onClick={() => onOpenFind(openKeep.id)}>
            <PaintedIcon name="story" size={24} /> What it looks like
          </button>
        </SatchelPopup>
      )}
    </>
  );
};
