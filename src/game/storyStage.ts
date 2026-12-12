/**
 * storyStage — the story that happens IN a stage (ENG-41A, World 4's mix, 4-1 "Out of the Gorge"): a stage lays a story PANEL at a spot
 * (direct/lay.ts Beat.panels, by id); when he reaches it standing or hanging, and stopping is safe, play holds and the panel shows its
 * lines one at a time (stagePanel.ts is the hold; StagePanel.tsx the card). A panel needs no tap: a tap only hurries the text.
 *
 * These lines are the story's own words, kept here and NOWHERE else: a line a stage plays is taken out of its chapter, so no line is
 * ever said twice (storyNoTwice.test.ts holds every chapter, every halfway scene, every guardian scene and every memory against this
 * list). The words are the act card's live lines, moved verbatim (the lead, 12-12: Matt's story review SR-3, SR-12 and SR-13 set them;
 * STORY-REWRITE.md is older there): a change is a text edit in one row here.
 *
 * Each panel: 1 to 3 lines; `art` names its painting (the lead paints them; until one is in, the card draws a stand-in, toys only).
 */

export type PanelSpeaker = 'Pokey' | 'Dot' | 'Narrator';

export interface PanelLine {
  who: PanelSpeaker;
  text: string;
}

export interface StoryPanelDef {
  /** its painting's name (two panels may share one) */
  art: string;
  lines: readonly PanelLine[];
}

const P = (text: string): PanelLine => ({ who: 'Pokey', text });
const D = (text: string): PanelLine => ({ who: 'Dot', text });
const N = (text: string): PanelLine => ({ who: 'Narrator', text });

/** every in-stage story panel, by id (the id a stage lays) */
export const STAGE_PANELS: Readonly<Record<string, StoryPanelDef>> = {
  // ── ACT II · THE COST, climbed (the act card's chapter keeps only the fall and her grip: storyWorlds.ts W4_ACT) ──
  /** the opening hang, at the vine's knot */
  'cost.hang': {
    art: 'cost-hang',
    lines: [P('I\'m looking down.'), D('Don\'t look at the down! Look at the up! The up is nice! Hold on, I\'ve got you, I\'ve got you—')],
  },
  /** the first ledge (he is still over the drop) */
  'cost.ledge': {
    art: 'cost-ledge',
    lines: [P('Dot. Let go. If I fall, I\'m not taking you with me.'), D('Don\'t you dare say that. Don\'t you dare.')],
  },
  /** the top: she sits down hard */
  'cost.top': {
    art: 'cost-top',
    lines: [
      N('She didn\'t let go. It took Pokey the better part of an hour to climb up, and she held on to that claw the whole way, as if she was the one doing the climbing. At the top she sat down hard.'),
      P('That wasn\'t the Prowler. That was the General. He used the Prowler like a hand.'),
      D('I know.'),
    ],
  },
  /** the top, straight after (the same painting) */
  'cost.sorry': {
    art: 'cost-top',
    lines: [P('The Prowler said sorry. He was still saying it when the ledge went.')],
  },
  /** the top: the horn */
  'cost.horn': {
    art: 'cost-horn',
    lines: [
      P('That was a loud horn.'),
      D('It was a horn, Pokey. A horn has somebody on the other end. I always listen for which one it is.'),
    ],
  },
};

/** every line any stage panel plays (for the no-line-twice test and the panel check) */
export function stagePanelLines(): PanelLine[] {
  return Object.values(STAGE_PANELS).flatMap((p) => p.lines);
}
