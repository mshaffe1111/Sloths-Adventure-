import React from 'react';
import { createPortal } from 'react-dom';
import { PaintedIcon, paint, type AnyIcon } from '../icons/PaintedIcon.tsx';
import { TextGlyph } from '../icons/TextGlyph.tsx';
import { Plaque } from '../KitParts.tsx';
import { useBack } from './useBack.ts';
import { useMenuTaps } from './menuTaps.ts';
import './menuPage.css';

/**
 * THE one page every menu stands on (MENUS, 1-1-2027; Matt: "upgrade the menus and give it a real final polishing"). Settings, the satchel, How to Play, pause, Save / Load and New Game
 * each had a card of their own, with its own title, tabs and X. Here, always the same:
 *   the log with the title in the middle of the top edge; the X on the right corner, which leaves the menu; on the left corner the way one step back, only where there is one;
 *   the tabs all in sight, never a row that runs off the edge: upright one row (two when there are more than five), sideways a column at the left;
 *   the page under them: it alone scrolls, and shows a leaf at its foot while there is more below;
 *   the foot for the big answers, in sight without a scroll.
 * Its size comes from the screen, never from what is in it, so nothing moves when a tab is pressed. Android's Back and Escape go one step back.
 */
export interface MenuTab<T extends string = string> {
  id: T;
  name: string;
  icon: AnyIcon;
  /** a green dot: something new in there */
  fresh?: string;
}

export interface MenuPageProps<T extends string = string> {
  title: React.ReactNode;
  /** what a screen reader calls it */
  label: string;
  /** leave the menu: the X, a tap beside the card, and Back when there is no step back */
  onClose: () => void;
  closeLabel?: string;
  /** one step back inside the menu (a move's page to its chapter) */
  back?: { to: string; onBack: () => void };
  tabs?: readonly MenuTab<T>[];
  tab?: T;
  onTab?: (id: T) => void;
  tabsLabel?: string;
  /** stays over the page while it scrolls (a count, a jump to a world) */
  top?: React.ReactNode;
  foot?: React.ReactNode;
  /** as high as what is in it, for a question or a small card; everything else has the whole height */
  small?: boolean;
  className?: string;
  /** a tap beside the card does nothing (pause: a stray thumb must not start the stage again) */
  stay?: boolean;
  /** over another menu (a question over Settings) */
  over?: boolean;
  /** sideways the foot stands under the page, not under the tabs (How to Play: seven tabs fill their column) */
  footUnderPage?: boolean;
  /** somebody sitting on the top edge, at the left (Dot on the satchel): never where there is a step back */
  perch?: React.ReactNode;
  /** a new value starts the page at its top */
  pageKey?: string;
  children: React.ReactNode;
}

/** is there more above or below? */
function useMore(ref: React.RefObject<HTMLDivElement | null>, key: string | undefined): { up: boolean; down: boolean } {
  const [more, setMore] = React.useState({ up: false, down: false });
  React.useLayoutEffect(() => {
    const m = ref.current;
    if (!m) return;
    m.scrollTop = 0;
    const look = () => {
      const up = m.scrollTop > 6, down = m.scrollHeight - m.scrollTop - m.clientHeight > 8;
      setMore((was) => (was.up === up && was.down === down ? was : { up, down }));
    };
    look();
    const sizes = new ResizeObserver(look);
    sizes.observe(m);
    for (const c of m.children) sizes.observe(c);
    // (what is on the page is changed for something else: the new ones are measured too, or the leaf stays up over a page that has become short)
    const kids = new MutationObserver(() => { for (const c of m.children) sizes.observe(c); look(); });
    kids.observe(m, { childList: true, subtree: true });
    m.addEventListener('scroll', look, { passive: true });
    return () => { sizes.disconnect(); kids.disconnect(); m.removeEventListener('scroll', look); };
  }, [key, ref]);
  return more;
}

export function MenuPage<T extends string = string>(p: MenuPageProps<T>): React.ReactElement {
  const { tabs, back } = p;
  useBack(() => (back ? back.onBack() : p.onClose()));
  const page = React.useRef<HTMLDivElement>(null);
  const more = useMore(page, `${p.tab ?? ''}|${p.pageKey ?? ''}`);
  const taps = useMenuTaps();
  return createPortal(
    <div className={`mf-scrim select-none${p.over ? ' mf-over' : ''}`} role="dialog" aria-modal="true" aria-label={p.label} onClick={p.stay ? undefined : p.onClose} {...taps}>
      <div className={`mf-card${p.small ? ' mf-small' : ''}${p.footUnderPage ? ' mf-footpage' : ''}${tabs ? ` mf-tabbed${tabs.length > 5 ? ' mf-many' : ''}` : ''}${p.className ? ` ${p.className}` : ''}`} onClick={(e) => e.stopPropagation()}>
        {!back && p.perch}
        {back && (
          <button type="button" className="mf-corner mf-back" onClick={back.onBack} aria-label={`Back to ${back.to}`}>
            <PaintedIcon name="back" size={26} />
          </button>
        )}
        <Plaque className="mf-title">{p.title}</Plaque>
        <button type="button" className="mf-corner mf-x" onClick={p.onClose} aria-label={p.closeLabel ?? 'Close'}>
          <PaintedIcon name="close" size={26} />
        </button>
        {tabs && (
          <div className="mf-tabs" role="tablist" aria-label={p.tabsLabel ?? 'Sections'}>
            {tabs.map((t) => (
              <button key={t.id} type="button" role="tab" aria-selected={p.tab === t.id} className={`mf-tab${p.tab === t.id ? ' on' : ''}`} onClick={() => p.onTab?.(t.id)}>
                <PaintedIcon name={paint(t.icon)} size={30} />
                <span>{t.name}</span>
                {t.fresh && <i className="mf-dot" aria-label={t.fresh} />}
              </button>
            ))}
          </div>
        )}
        <div className="mf-body">
          {p.top && <div className="mf-top">{p.top}</div>}
          <div className={`mf-page${more.up ? ' up' : ''}${more.down ? ' down' : ''}`} ref={page} role={tabs ? 'tabpanel' : undefined} aria-label={tabs?.find((t) => t.id === p.tab)?.name}>
            {p.children}
          </div>
          {more.down && (
            <span className="mf-more" aria-hidden="true">
              <TextGlyph name="arrow" size={19} rotate={90} />
            </span>
          )}
        </div>
        {p.foot && <div className="mf-foot">{p.foot}</div>}
      </div>
    </div>,
    document.body,
  );
}

/** the small painted picture a short page ends in: one of our own objects, big, and whoever sits on it */
/** the chest at its full size (ART-W6, 1-1-2027; the icon is 96 px) */
const CHEST_URL = new URL('../../assets/ui/chest.webp', import.meta.url).href;
export const Vignette: React.FC<{ icon?: AnyIcon; children?: React.ReactNode }> = ({ icon, children }) => (
  <div className="mf-vign" aria-hidden="true">
    <div className="mf-vign-in">
      {icon === 'save' ? <img className="pic" src={CHEST_URL} width={160} height={160} alt="" draggable={false} /> : icon && <PaintedIcon name={paint(icon)} size={160} />}
      {children}
    </div>
  </div>
);
