/**
 * Wayside: the story while you play. The cutscenes carry the big moments (arrival, halfway, guardian, the scenes after); this carries the
 * small ones, one-line asides that never pause the game: Dot grumbling about the dark, the petal warming on Pokey's wrist, a dry remark
 * after a fall. Each stage 2-9 of a world may have one scripted line (at the start, at the halfway mark or near the exit), and the first
 * time Pokey gets hurt in a stage there can be a second, from a small pool.
 *
 * Each world's stages come from its chapter (stagePlan.ts; the names are listed above each world below), so a line can lean on what the
 * player is doing there, and on where the story stands: the halfway scene plays after stage 5, so lines on stages 6-9 know what it told us.
 *
 * Rules the writing follows (see the notes in the story research):
 *   - a line is a thing someone says or does, never a feeling announced
 *   - it is short enough to read in a glance, and funny or tender because of who says it, not because of a pun
 *   - some lines plant something a later scene pays off (Dot's pouch, her tail feathers, the joke she is saving, the badly tied cages),
 *     and some answer a scene we have already seen
 *   - who can speak follows the story: Dot is with Pokey in worlds 1-5, in world 6 until the Last Note scene (she flies away after stage 5),
 *     is gone through world 7, comes back bleeding at the start of world 8, stays through world 9, goes off alone at the foot of the
 *     mountain (the World 10 arrival) and comes back at its halfway scene, after 10-5. Flicker is with Pokey from the Last Note on.
 *     When Dot is gone the aside is Pokey's own thought (first person), the petal's (third person, a narrator) or Flicker's
 *   - a stage line can be a short exchange (`more`): two to four bubbles in turn, each with its speaker (Dot and Flicker, World 8 on)
 *   - the story-gaps map (reference/story-gaps/GAP-MAP.md) keeps a beat at least every three stages: change a line, check the map
 *   - each line shows once ever (per stage), so a replay is quiet
 */

import { ctestEnabled } from './playRecorder.ts';

/** where a stage's line is due: at the start, halfway, near the exit, or `on` a moment of play its data names (StageWay.on) */
export type WayAt = 'start' | 'half' | 'near' | 'on';
/**
 * A PLACE of the level a line belongs to (world px; `y0` to `y1` the floors he stands on there), instead of a share of the road: said once he stands in it, and gone,
 * up or waiting, when his feet have been out of its height PLACE.leftMs (WayPlace). Not read whole by then, it is said again if he comes back. On a road that
 * climbs a share is no place: 6-8's last aside came on the climb to its shelf and stood on into the hardest part (DIRECT-68). The fern's hint of such a stage
 * is said there too, after the stage's own line, never at the start
 */
export interface WayBox { x0: number; x1: number; y0: number; y1: number }
export const PLACE = { leftMs: 1000, slack: 12 } as const;
const highIn = (b: WayBox, py: number): boolean => py >= b.y0 - PLACE.slack && py <= b.y1 + PLACE.slack;
/** he stands in it */
export const standsIn = (b: WayBox, px: number, py: number, onFeet: boolean): boolean => onFeet && px >= b.x0 && px <= b.x1 && highIn(b, py);
/** the clock of one place: step() is true the once he has been out of its height PLACE.leftMs, after he has been in it */
export class WayPlace {
  private was = false;
  private out = 0;
  constructor(readonly box: WayBox) {}
  step(py: number, dtMs: number): boolean {
    if (highIn(this.box, py)) { this.was = true; this.out = 0; return false; }
    if (!this.was) return false;
    this.out += dtMs;
    if (this.out < PLACE.leftMs) return false;
    this.was = false;
    return true;
  }
}
/** which line of a stage: L its scripted line, H the aside after a fall (the letters after it the next ones, where a world has them: WorldWay.each), F the
 *  hint that a Hush Fern is hiding something here */
export type WayFlag = 'L' | 'H' | 'I' | 'J' | 'K' | 'M' | 'N' | 'P' | 'F';
/** a thing that hurts him and that a line may name: said only right after it did (HurtWay.by; the engine names it, engine.ts hurtBy) */
export type HurtThing = 'tea';
/** a thing a line may name where the level lays it (HurtWay.where), read from the level's own pieces */
export type LaidThing = 'web' | 'cake' | 'cloth';
export function laidThings(w5: { web?: unknown; feast?: unknown; rude?: { cloths?: readonly unknown[] } } | undefined): LaidThing[] {
  const out: LaidThing[] = [];
  if (w5?.web) out.push('web');
  if (w5?.feast) out.push('cake');
  if (w5?.rude?.cloths?.length) out.push('cloth');
  return out;
}
/** the asides after a fall: a world's pool in its order (WorldWay.each); one a stage: H */
export const HURT_FLAGS = ['H', 'I', 'J', 'K', 'M', 'N', 'P'] as const satisfies readonly WayFlag[];
export const isHurtFlag = (f: WayFlag): boolean => (HURT_FLAGS as readonly WayFlag[]).includes(f);
export type WayWho = 'Dot' | 'Pokey' | 'Petal' | 'Flicker';
export interface WayLine {
  who: WayWho;
  text: string;
}
interface StageWay extends WayLine {
  at: WayAt | WayBox;
  /** an exchange: said after this line, one bubble each, in turn */
  more?: WayLine[];
  /** `at: 'on'`: the moment of play the line waits for, as the engine names it (GuideView.moments, e.g. 'cast:punch': the first animal
   *  of the stage's cast a punch sends off). It is said then, wherever he is, and never if the moment never comes */
  on?: string;
}
interface HurtWay extends WayLine {
  /** the stages (1-9) of the world this line suits; unset = all of them */
  from?: number;
  to?: number;
  /** it counts the heart: said only when he has lost exactly one */
  oneHeart?: true;
  /** it names this thing: said only when that is what took the heart, and then before the lines that name nothing */
  by?: HurtThing;
  /** it names this thing, which hurts nobody: said only in a level that lays it */
  where?: LaidThing;
}
interface WorldWay {
  stages: Record<number, StageWay>;
  hurt: HurtWay[];
  /** every one of them may be said in a stage, once each, never two within HURT_APART_MS (unset: one a stage, a stable pick) */
  each?: true;
}

const dot = (at: WayAt | WayBox, text: string): StageWay => ({ at, who: 'Dot', text });
const pokey = (at: WayAt, text: string): StageWay => ({ at, who: 'Pokey', text });
const petal = (at: WayAt | WayBox, text: string): StageWay => ({ at, who: 'Petal', text });
const flicker = (at: WayAt, text: string): StageWay => ({ at, who: 'Flicker', text });
/** Flicker's line on a moment of play (StageWay.on) */
const flickerOn = (on: string, text: string): StageWay => ({ at: 'on', on, who: 'Flicker', text });
/** Dot's line on a moment of play (StageWay.on) */
const dotOn = (on: string, text: string): StageWay => ({ at: 'on', on, who: 'Dot', text });
/** Pokey's line on a moment of play (StageWay.on) */
const pokeyOn = (on: string, text: string): StageWay => ({ at: 'on', on, who: 'Pokey', text });
/** a stage line and the replies that follow it */
const talk = (first: StageWay, ...more: [WayWho, string][]): StageWay => ({ ...first, more: more.map(([who, text]) => ({ who, text })) });
const hDot = (text: string, from?: number, to?: number): HurtWay => ({ who: 'Dot', text, from, to });
const hPokey = (text: string, from?: number, to?: number): HurtWay => ({ who: 'Pokey', text, from, to });
const hPetal = (text: string, from?: number, to?: number): HurtWay => ({ who: 'Petal', text, from, to });

export const WAYSIDE: Record<number, WorldWay> = {
  // ── ACT I · THE TRAIL: Dot is chatty, two days late, and sure she is fast ──
  // 2 Petal Trail · 3 Branch Snakes · 4 Up the Kapok · 5 Where She Walked · 6 First Lianas · 7 A Very Good Bush · 8 The Long Branch · 9 The Boa's Branches
  1: {
    stages: {
      2: dot('start', 'She said don\'t stop to smell the flowers. She never said anything about picking up her petals.'),
      // (on the first punch that sends a snake gliding off, never by place: halfway it could land just after a trap, P13 11-12)
      3: dotOn('cast:punch', 'You said "excuse me" just before that punch. I heard it. So did he.'),
      // (1-4.md beat 6, the halfway bough; STORY-KEEPER.md:149, the keeper's words: w1Arc14.ts HALFWAY_14 holds them equal)
      4: pokey('half', 'Meeca climbs this every Sunday. I waved from below.'),
      5: petal('start', 'These petals are fresher. She came this way not long ago.'),
      6: pokey('half', 'Meeca beat me across every time. Then she waited.'),
      // (the bush the stage is named for: Meeca's 1-2 note says she saw her in it; the tea pays it off, "Was it a nice bush?")
      7: dot('start', 'A whole hour in that bush. Meeca says she saw me. Fibs!'),
      // (the story keeper's line 6 for the new 1-8, lines-1-8.md: w1Arc18.ts WAY_18 holds it equal)
      8: pokey('half', 'Dot keeps flying rings round me. Show-off.'),
      9: dot('start', 'I\'m too small to be worth the chase. Best thing about me, honestly.'),
    },
    hurt: [
      hDot("Pokey's down! Wait... up again. Good. Carry on."),
      hDot('Meeca would know what to say here. I only have "ow." So. Ow.'),
      hDot('Ow! That one was yours, but I felt it.'),
    ],
  },
  // the village of PLEASE BE PATIENT, Gruntlewick, the mailman, and a river king in a petal tiara
  // 2 Petals for the Crown · 3 Stuck in the Reeds · 4 Over the Water · 5 River Snappers · 6 Up the Bank Houses · 7 The Mailman's Route · 8 Reed Cages · 9 The Court
  2: {
    stages: {
      2: dot('start', 'A sloth watched me pick a flower and said, "Oh." That was ten minutes ago. He\'s still saying it.'),
      3: dot('half', 'Reeds, reeds, a cage, more reeds. I\'ve looked at so many reeds today. Some of them on purpose.'),
      4: pokey('half', 'I could watch this river all day... Not now. Swing, Pokey.'),
      // (Gruntlewick comes back twice in play, and finishes his warning in the weeks after: storyFinale.ts)
      5: petal('half', 'Up on the bank, Gruntlewick\'s flood warning has reached the word "however."'),
      6: pokey('half', 'Every house in the bank has a round door, and every door says PLEASE BE PATIENT. I\'m climbing past them very patiently.'),
      7: dotOn('post:letter:4', 'I asked the mailman for the time. He said, "Soon." I\'m going to hold him to that.'),
      8: petal('start', 'The river\'s rising. Gruntlewick, up on the bank, just reached that part.'),
      9: pokey('start', 'I bet Meeca admired the whole river out loud.'),
    },
    hurt: [
      hDot('Take your time getting up. Everybody in this village would.'),
      hDot('That was a fall, not a nap. I\'m only asking because it\'s happened.'),
      hDot('Nothing to see. I\'m a witness, and I saw nothing. Very reliable.'),
    ],
  },
  // the dark: glowworms, footprints in a circle, and something that can stand as still as he can
  // 2 Glowworm Path · 3 Footprints in a Circle · 4 The Sinkhole · 5 Sleeping Vines · 6 Grandma's Things · 7 The Hidden Door · 8 Throw the Light · 9 Everyone Who Hurried
  3: {
    stages: {
      2: dot('start', 'Can\'t see you. Stay where I can hear you.'),
      3: petal('half', 'Dot pats the little pouch at her side again. She does it every time the dark gets close.'),
      4: petal('half', 'A glowworm lights his next handhold. He thanks it. It glows a little brighter and pretends not to.'),
      5: pokey('start', 'I used to be good at quiet. In here, quiet is a thing that listens back.'),
      // (he is picking up Grandma's things here, the bell among them: the garden memory's supper line and the finale's bell answer these)
      // (6: halfway, on calm ground after the first ride (H4's first stretch, before the rest's panel: direct/level46.ts sets its exit
      //  so the bar's halfway falls there), never at the start: the lead's ruling 12-17; no dive moment exists)
      6: pokey('half', 'Grandma rang a bell when somebody was coming home. Mostly me.'),
      7: dot('half', 'I can still hear it humming. It\'s being very patient with us.'),
      8: pokey('half', 'It goes the speed it goes. So do I.'),
      // (3-9's aside waits for the cub's walk to end (want:cub:done), after his "Meeca said be kind to them.": on 'half' it took the free
      //  queue just before the cub's calm and held her collar line (its calmed line) 5 s, the cub off screen upright. DIRECT-39, the lead's GO)
      9: pokeyOn('want:cub:done', 'Slow is how I notice who needs me.'),
    },
    hurt: [
      hDot('That was the dark\'s fault. I\'ll keep saying so until we\'re out.'),
      hDot('Say something... That was a grunt. A grunt counts.'),
      hDot('I\'d help you up, but I\'d have to open my eyes.'),
    ],
  },

  // ── ACT II · THE COST: the jokes get thinner and Dot works harder at them ──
  // 1 The Broken Ledge · 2 First Glide · 3 Waterfall Steps · 4 Crosswind · 5 The Sovereign's Dive · 6 Above the Mist · 7 The Long Drop · 8 Nests · 9 The Aerie
  4: {
    stages: {
      2: petal('start', 'The leaf is bigger than he is. He held it over his head and stepped off the edge before he could think about it.'),
      // (4-3 Not in a Hurry: on the quiet walk after the crumble room's second bud (r7b) has lifted him, never over a puzzle: the lead's
      //  ruling 12-15 6:09 PM; the moment is patience.ts's (ENG-43A-bots), the aside is never left to land late (ENG-QUEUE))
      3: dotOn('patience:r7b:done', 'Don\'t look at my tail. It\'s molting season. That\'s a real season. I looked it up.'),
      // (5: on the first knot freed, a calm moment after the nets' teach, never at the start: the lead's ruling 12-17, as 4-3's molting aside;
      //  4-5's first knot is named 'first' in direct/level45.ts)
      5: dotOn('knot:first:free', 'The mist got into the notes. Meeca\'s last one is now mostly weather.'),
      // (6: halfway, on calm ground after the first ride (H4's first stretch, before the rest's panel: direct/level46.ts sets its exit
      //  so the bar's halfway falls there), never at the start: the lead's ruling 12-17; no dive moment exists)
      6: pokey('half', 'Dot\'s flying lower than yesterday. I\'m pretending I haven\'t noticed. She\'s pretending I haven\'t.'),
      7: petal('half', 'Dot flies with her bare patch to the wind, so it won\'t show. It shows.'),
    },
    hurt: [
      hDot('Check the ledge. I\'m going to say that at every ledge for the rest of my life.'),
      hDot('I counted your hearts. I count them every time now. Don\'t ask me why.'),
      hDot('Pokey! Oh. Okay, you\'re up. My heart does a thing. It\'s nothing. It does it all day.'),
    ],
  },
  // silk, a table set for two, and a letter in a pouch
  // 2 Don't Sit · 3 Not One Crumb · 4 Silk Bridges · 5 Caught in Silk · 6 Meeca's Messages · 7 Don't Touch the Silk · 8 Up the Bloom Trees · 9 The Queen's Garden
  5: {
    stages: {
      // (halfway, the table long behind him: at the start 5-2's own lines came in over it and it was said twice; the lead, 12-22)
      2: pokey('half', 'I keep thinking about that table, set for two. A trap only needs one cup.'),
      3: petal('half', 'Somebody baked all night for this. Nobody came.'),
      // (5-4: its story is the level's own lines, direct/level54.ts; the silk bridges' line went with them, 12-22)
      // (5-5 "The Golden Dare", direct/level55.ts: as he stands by its fifth teapot (pieces/darePiece.ts POT_BY), or not at all; as the light turned it came by
      //  the first leaves, no pot in sight. READ-1, 12-23. The lead's words, 12-22)
      5: dotOn('pot:5', 'My aunt nested in a teapot once. Very warm.'),
      // (5-6 is the tables and the butlers now, direct/level56.ts: its story is the level's own lines; the carved reply's line went with the old one)
      // (7: her pouch, the plant for the scene that explains it. It was 5-8's; 5-8 carries no aside now and 5-7's old one was about humming
      //  threads the new stage hasn't got, so it moved here word for word: the lead's ruling, 12-22)
      7: dot('half', 'I\'m just checking it\'s still there. It\'s still there... I\'m going to check again.'),
      // (5-8 "Where She Stopped", direct/level58.ts, carries no aside: its second half is the walk nobody speaks in; the lead's words, 12-22)
    },
    // (the lead's words, 12-22: the old three were about webs and cake, said in levels with neither. RULE: a line after a fall names a thing only
    //  with `where`, so only where it is laid, or with `by`, so only when it has just hurt him; wayside.test holds it)
    hurt: [
      hDot('Ow. I felt that from up here.'),
      hDot('Shake it off, Pokey. I\'m right here.'),
      { ...hDot('That\'s one heart. You\'ve still got me.'), oneHeart: true },
      { ...hDot('Hot! Hot! Blow on it next time.'), by: 'tea' },
      { ...hDot('He says sorry. He doesn\'t mean it.'), by: 'tea' },
      { ...hDot('Careful! Webs are sticky. Don\'t ask how I know.'), where: 'web' },
      { ...hDot('Careful! Cake is sticky. Don\'t ask how I know.'), where: 'cake' },
    ],
    each: true,
  },
  // the mangrove: noon, black water that looks back, and Dot gone after the Last Note (stage 5)
  // 1 The Root Maze · 2 Flat Water · 3 Root to Root · 4 Low Tide · 5 The Spear · 6 Lights in the Roots · 7 The Old Mill · 8 Stilt Climb · 9 Blackwater
  6: {
    stages: {
      // (Flicker lights the roots from here on: STORY-REVIEW-2026-10-27.md item 6, word for word)
      // (6-6 is hand-made, direct/level66.ts: he says it as he sits down in the first pod he is called to; the lead, 12-23)
      6: flickerOn('fireflies:called', 'Don\'t look at me. Look where I\'m lighting.'),
      // (from the bank by the first raft on, up the shaft and along the channel: no lesson comes there. Half way he was in the swings, and theirs took it down in 4 plays of 8;
      //  directLevel67.test.ts holds the bank there)
      7: petal({ x0: 5124, x1: 7220, y0: 1230, y1: 1430 }, 'The sealed note sits in the satchel. He doesn\'t touch it. He knows exactly where it is.'),
      // (on the shelf of beat 8, both settings: DIRECT-68's test holds the shelf there)
      8: petal({ x0: 1815, x1: 2136, y0: 1170, y1: 1170 }, 'He saves Dot\'s spot. Flicker takes it. Roomy, for a firefly.'),
      // (9: none. 6-9 is hand-made, direct/level69.ts, and says it itself as he comes under the dark lid; the lead, 12-23)
    },
    hurt: [
      hDot('The water\'s watching. Don\'t give it anything to talk about.', 1, 4),
      hDot('Up, up, before the mangrove gets ideas.', 1, 4), // (neither of the two in 6-5: one was a third time in one world, READ-1 and the lead)
      hPetal('The petal warms against his wrist until he is on his feet again.', 6, 9),
      hPokey('Something smells like lunch. I hope it isn\'t me.', 5, 5), // (6-5: the lead's words, 12-23)
    ],
  },
  // alone among the statues: the quiet has a shape
  // (the new levels, 12-24: 3, 4, 8 and 9 are silent on the way, for a level may be; 5 and 7 say their own lines themselves, where they belong. SCOUT-W7's w7-words-last.md, the lead's yes)
  7: {
    stages: {
      2: petal('start', 'Flowers push up between the old stones, thin and stubborn. He tells the buds to take their time.'),
      // (his tell: his light stutters when he isn't telling the whole truth; the night before the mountain says why)
      6: pokey('half', 'Flicker\'s quiet. When I say Meeca\'s name, his light goes funny.'),
    },
    hurt: [
      hPetal('He tells the ruins "I\'m fine." Nobody argues. Flicker blinks.'),
      hPetal('A stone face watched him fall. It has seen slower.'),
      hPokey('Don\'t tell Dot. She\'d have so much to say about it. Tell her anyway.'),
      // (it was Flicker's, "I don't. Are you all right?", the one aside after a fall in 7-2 and 7-6, and never said: he is in no picture of World 7. The narrator's now; the lead, 12-30)
      hPetal('Dot would know what to say. The ruins don\'t. He gets up.'),
    ],
  },

  // ── ACT III · THE IRON ROAD: Dot is back and hurt, then gone again ──
  // 2 Night Blooms · 3 Long Swings · 4 Lights Out · 5 Next Branch · 6 Glide by Moonlight · 7 The Tallest Tree · 8 Light Sleepers · 9 Monarch's Wood
  8: {
    stages: {
      // (1: none. 8-1 is hand-made, direct/level81.ts, and Pokey says his one line there, on the long bough before the first great trunk)
      2: dot('start', 'I had a joke saved for you in the mangrove. Three days of flying and it\'s gone. It had a bird in it.'),
      // (at the shut gate the second time: at the start he has no jar yet; the lead, 12-25)
      4: pokeyOn('home:gate', 'Turns out I\'m brave exactly as far as the jar reaches.'),
      // (3: none. 8-3 is hand-made, direct/level83.ts, and Flicker is not on it: his answers in the joke of old were never said, SCOUT-W6; the lead, 12-26)
      5: pokey('start', 'I tell myself, "Next branch, then the one after." That\'s all a long way is.'),
      // (the lead, 12-25: whispered on the walk in; and then she keeps her word, not one line in the air)
      6: dot('start', 'Shh. They\'re all asleep. I won\'t say another word till the ground.'),
      // (7: none. 8-7 is hand-made, direct/level87.ts: there he goes down as it begins, Dot is awake beside him, and she says there what helps)
      // (8: none. 8-8 is hand-made, direct/level88.ts, and says its own lines itself, where they belong)
      // (the story's plant, the hunters' net tied shut with a bow, is said on 8-5, where it hangs: pieces/mothQuietPiece.ts NET_SAYS; the lead, 12-26)
    },
    hurt: [
      hDot('Ow. Oh, that was you. I\'m so used to it being me.', 1, 5),
      hDot('I\'m not counting your scratches. I\'ve got enough of my own.', 1, 5),
      hDot('One branch, then the next. You told me that. I\'m telling you.', 6, 9),
    ],
  },
  // heat, a staircase of a volcano, and a lieutenant who keeps dropping his thread
  // 2 Rising Heat · 3 Ember Canopy · 4 The Drake's Doorstep · 5 Lava Steps · 6 Ash Fields · 7 Vent Riding · 8 Pell's Thread · 9 The Drake's Hoard
  9: {
    stages: {
      // (on the balcony of the climb's rest, both settings, out of the heat: directLevel92.test.ts holds the balcony there)
      2: { at: { x0: 300, x1: 656, y0: 4415, y1: 4505 }, who: 'Dot', text: 'I\'m a small bird. That was a large oven. Write that down.' },
      // (9-3 is hand-made, direct/level93.ts: said on the ground after his first ride on her)
      3: dot({ x0: 7446, x1: 7772, y0: 760, y1: 760 }, 'That branch blinked. I\'m a bird. I know branches.'),
      // (4: none. 9-4 is hand-made, direct/level94.ts: nobody there says "Visitor" now, and Dot speaks only to who is lost, WORDS_94)
      // (5: none. 9-5 is hand-made, direct/level95.ts, and says its own lines itself)
      // (on the last floor but one, before anybody is near: half way it hid the cat on his shelf, DIRECT-53, 12-30; mudCoat.test.ts holds the place there)
      6: dot({ x0: 14070, x1: 14280, y0: 818, y1: 818 }, 'I\'m not touching the pouch. Look. Hands off. Wings off. I\'m a bird.'),
      // (7: none. 9-7 is hand-made, direct/level97.ts, and says its own lines itself: Dot's "Sit straight" too)
      // (8, Pell's Thread: nobody says a word in it, direct/level98.ts)
      9: talk(
        dot('start', 'Plan for the Drake: you say something dry, I panic, he gets confused. It\'s worked eight times.'),
        ['Flicker', 'What do I do?'],
        ['Dot', 'Glow quietly.'],
        ['Flicker', 'I don\'t have a quiet setting.'],
      ),
    },
    hurt: [
      hDot('You\'re smoking. Slightly. Pat it out gently and panic a little.'),
      hDot('Don\'t scare me like that. My wings only go one speed when I\'m scared, and it\'s sideways.'),
      hDot('Walk it off. Not on the lava. Around the lava.'),
    ],
  },
  // the storm: Dot has gone off alone after her confession, Flicker keeps his light up for her, and she comes back halfway up
  // 2 The Thousand Steps · 3 Thunder · 4 Holding On · 5 Halfway Up · 6 The Iron Netting · 7 The Walls · 8 The Last Steps · 9 The Fortress Gate
  10: {
    stages: {
      2: petal('start', 'Even here, in the rain, a few flowers have turned to face the tower.'),
      3: flicker('start', 'Hold on. I\'m keeping my light up, so she can find us.'),
      4: petal('half', 'Lightning shows him every step of the climb. He takes them one at a time.'),
      // (Dot is back from the halfway scene: she and Flicker guide him together, the jealousy done)
      6: talk(dot('half', 'Left vine, Flicker, I said left, the left one.'), ['Flicker', 'His left.'], ['Dot', 'Fine. His left.']),
      7: pokey('half', 'I\'ve been humming Meeca\'s song. About a third of it\'s right. She\'ll know which third.'),
      5: petal('half', 'He counts the steps that are left. Then he stops counting, and just climbs.'),
      8: petal('near', 'Someone has sewn a hole in the netting shut, very badly. Every stitch is in the wrong place.'),
    },
    hurt: [
      hPetal('He sits. He breathes. He stands. In that order, every time.'),
      hPetal('The petal flares once, as if someone far above had felt it.'),
      hPokey('Up. That\'s the whole move.'),
    ],
  },
};

/** does a stage get asides at all? Not the guardian fights (they have their own scenes), not the hidden Hollow, not the guided first stage */
export function waysideApplies(level: { worldIndex: number; miniIndex: number; secret?: unknown; objectiveType?: string; asides?: false }): boolean {
  if (level.secret) return false;
  // (`asides: false`: a stage that carries none, a toy row on another stage's config: threadFixtureStage.ts TOYS cfg; ENG-37A, toy 3-86
  //  borrowed 3-2's config at mini 9 and said 3-9's line once its bar passed half)
  if (level.asides === false) return false;
  if (level.objectiveType === 'boss_lair') return false;
  // the control test stands in for 1-2, whose petal lines would make no sense there (and would cover the middle of the screen)
  if (ctestEnabled()) return false;
  if (level.miniIndex < 1 || level.miniIndex > 9) return false;
  if (level.worldIndex === 1 && level.miniIndex === 1) return false;
  return !!WAYSIDE[level.worldIndex];
}

export function stageLine(world: number, mini: number): (WayLine & { at: WayAt | WayBox; more?: WayLine[]; on?: string }) | undefined {
  return WAYSIDE[world]?.stages[mini];
}

/** the place its line belongs to, if it has one */
export function wayBox(world: number, mini: number): WayBox | undefined {
  const at = stageLine(world, mini)?.at;
  return typeof at === 'object' ? at : undefined;
}

/** the aside after the first fall in a stage: a stable pick from this world's pool, so the same stage always says the same thing */
export function hurtLine(world: number, mini: number): WayLine | undefined {
  const h = hurtLines(world, mini)[0];
  return h && { who: h.who, text: h.text };
}
/** the asides a stage may say after a fall, each with its flag, in the order it says them: one, or its world's whole pool (WorldWay.each) from the
 *  stage's own pick on, the ones that name a thing it does not lay (`things`) left out, and the ones for the thing that hurt him at the end */
export function hurtLines(world: number, mini: number, things: readonly LaidThing[] = []): Array<HurtWay & { flag: WayFlag }> {
  const way = WAYSIDE[world], fits = (h: HurtWay) => (h.from === undefined || mini >= h.from) && (h.to === undefined || mini <= h.to);
  const pool = (way?.hurt ?? []).filter((h) => fits(h) && (!h.where || things.includes(h.where))).map((h) => ({ ...h, flag: way.each ? HURT_FLAGS[way.hurt.indexOf(h)] : 'H' as WayFlag }));
  const plain = pool.filter((h) => !h.by);
  if (!plain.length) return [];
  const at = (mini * 7 + world * 3) % plain.length, turned = [...plain.slice(at), ...plain.slice(0, at)];
  return way.each ? [...turned, ...pool.filter((h) => h.by)] : turned.slice(0, 1);
}

/**
 * is Dot with Pokey at this point of the story? She is away from the second half of world 6 (after the Last Note), all of world 7, and
 * the first half of world 10 (after her confession); she is back from its halfway scene (10-6 to 10-9) and goes around at the gate
 */
export function dotPresent(world: number, mini: number): boolean {
  return !(world === 6 && mini >= 6) && world !== 7 && !(world === 10 && (mini <= 5 || mini >= 10));
}

/**
 * the find this stage hides in a Hush Fern, by its id; undefined: it hides none. Read off what the level LAYS (a find laid `hidden` is one he
 * crouches for beside a fern, types.ts), never off a list of stages: so nobody can say a plant is odd where no fern stands (the lead, 12-23: 6-6's
 * feather lies in plain sight, and Pokey sent the player to look for a plant that was not there)
 */
export function fernFind(laid: ReadonlyArray<{ type: string; findId?: string; hidden?: boolean; plain?: boolean }>): string | undefined {
  return laid.find((c) => c.type === 'find' && c.hidden && !c.plain)?.findId;
}

/**
 * The hint at the very start of a stage that hides a fern (WayProbe.fernOpen, off fernFind): it does not say where, or what to do, only that one
 * plant is not like the others. Whoever is with Pokey says it (Dot, or Pokey's own thought when Dot is away).
 */
export function fernLine(world: number, mini: number): WayLine {
  return dotPresent(world, mini)
    ? { who: 'Dot', text: 'One of these plants looks different from the rest. I wonder what it means.' }
    : { who: 'Pokey', text: 'One of the plants here looks different from the rest. I wonder what it means.' };
}

/** how long a line stays up: long enough to read it twice at a glance */
/** the longest a guiding line from Dot stays up (ms) */
export const GUIDE_MAX_MS = 6500;
/** how long a guiding line handed over for `ms` stays up: long enough to read, never longer than GUIDE_MAX_MS (Wayside, JournalToast) */
export const guideShowMs = (text: string, ms: number): number => Math.min(GUIDE_MAX_MS, Math.max(ms, showMs(text)));

export function showMs(text: string): number {
  return Math.min(7600, 2800 + text.length * 50);
}

// ── when a line is due ──
export const START_AFTER_MS = 2400;
export const HALF_AT = 0.5;
export const NEAR_AT = 0.85;
/** a fall is answered a beat later, not in the middle of the knock-back */
export const HURT_DELAY_MS = 700;
/** quiet time between one aside and the next */
export const GAP_MS = 4000;
/** a fall is only answered if the reply can come within this long; after that it is old news */
export const HURT_WINDOW_MS = 9000;
/** never two of them nearer than this in a stage; and one stands over play this long at most (the lead, 12-22: one stood about 8 s): 4 s with its 0.3 s fade */
export const HURT_APART_MS = 60000;
export const HURT_SHOW_MS = 3700;
/** how long a story card may wait its turn, and stand (Dot's guide: GuideLine.waitMs, capMs, brief) */
export const wayCard = (f: WayFlag): { waitMs: number; capMs?: number; brief?: true; stands?: true } => (isHurtFlag(f) ? { waitMs: 9000, capMs: HURT_SHOW_MS, brief: true, stands: true } : { waitMs: 60000 });

export interface WayProbe {
  /** Dot is away here by the level's own word (dotAway.ts): a line of hers waits, it is not said */
  dotAway?: boolean;
  world: number;
  mini: number;
  /** how far along the stage (0-1) */
  ratio: number;
  /** milliseconds of actual play so far (not while paused or a card is up) */
  playedMs: number;
  /** a fall happened this many ms ago (undefined = none waiting) */
  hurtAgoMs?: number;
  /** he is not on his feet: the line about it waits till he stands, as long as it is still news (HURT_WINDOW_MS) (ENG-W6LEAF) */
  offFeet?: boolean;
  /** where he is (px his middle, py his feet), for a line that belongs to a place (WayBox) */
  px?: number;
  py?: number;
  /** the stage's own line waits, or is up and not read yet: the fern's hint, said at the same place, comes after it */
  lineUnread?: boolean;
  /** the hearts it took (unset: not told, one) */
  lost?: number;
  /** what took them, where a line names it */
  by?: HurtThing | null;
  /** what the level lays that a line may name */
  things?: readonly LaidThing[];
  /** the last aside after a fall was said this many ms ago (unset: none this run) */
  lastHurtMs?: number;
  shownL: boolean;
  shownH: boolean;
  shownI?: boolean;
  shownJ?: boolean;
  shownK?: boolean;
  shownM?: boolean;
  shownN?: boolean;
  shownP?: boolean;
  /** this stage hides a fern that has not been found yet, and its hint has not been given */
  fernOpen?: boolean;
  shownF?: boolean;
  /** the moments of play this stage run has had (GuideView.moments): a line `on` one waits for it */
  moments?: readonly string[];
}

/** which line (if any) is due right now. A fall is answered first; the scripted line waits its turn. */
/** a line Dot says, or answers in, where she is away */
/**
 * FLICKER HAS A WORD ON THIS STAGE (its own line, or an answer in its talk): then he has to be there, for who is not in the picture is not heard (speaker.ts). A level laid by hand seats him itself (a beat's `fireflies` row);
 * for one that is rolled pieces/firefliesPiece.ts asks here and seats him on Pokey's strap: 10-3's "Hold on. I'm keeping my light up" and two of 10-6's three lines had never been said (ENG-W6MUD, 12-30)
 */
export const flickerSpeaks = (world: number, mini: number): boolean => { const s = stageLine(world, mini); return !!s && [s, ...(s.more ?? [])].some((l) => l.who === 'Flicker'); };
const hers = (p: WayProbe, l: WayLine & { more?: readonly WayLine[] }): boolean => !!p.dotAway && (l.who === 'Dot' || !!l.more?.some((m) => m.who === 'Dot'));
export function dueLine(p: WayProbe): { flag: WayFlag; line: WayLine & { more?: WayLine[] } } | null {
  // the fern's hint comes first, at the very start, and only while the fern is still waiting to be found
  const box = wayBox(p.world, p.mini), here = !!box && standsIn(box, p.px ?? NaN, p.py ?? NaN, !p.offFeet);
  // (5-6 hides its find under a tablecloth: it has no fern to look for)
  if (p.fernOpen && !p.things?.includes('cloth') && !p.shownF && (box ? here && p.shownL && !p.lineUnread : p.playedMs >= START_AFTER_MS)) {
    const line = fernLine(p.world, p.mini);
    if (!hers(p, line)) return { flag: 'F', line };
  }
  if (!p.offFeet && p.hurtAgoMs !== undefined && p.hurtAgoMs >= HURT_DELAY_MS && p.hurtAgoMs <= HURT_WINDOW_MS && (p.lastHurtMs ?? Infinity) >= HURT_APART_MS) {
    const said: Partial<Record<WayFlag, boolean>> = { H: p.shownH, I: p.shownI, J: p.shownJ, K: p.shownK, M: p.shownM, N: p.shownN, P: p.shownP };
    const may = hurtLines(p.world, p.mini, p.things).filter((h) => !hers(p, h) && !said[h.flag] && (!h.oneHeart || (p.lost ?? 1) === 1) && (!h.by || h.by === p.by));
    const h = may.find((q) => q.by) ?? may[0];
    if (h) return { flag: h.flag, line: { who: h.who, text: h.text } };
  }
  const s = stageLine(p.world, p.mini);
  if (s && !p.shownL && !hers(p, s)) {
    const ready = typeof s.at === 'object' ? here : s.at === 'on' ? !!s.on && !!p.moments?.includes(s.on)
      : s.at === 'start' ? p.playedMs >= START_AFTER_MS : s.at === 'half' ? p.ratio >= HALF_AT : p.ratio >= NEAR_AT;
    if (ready) return { flag: 'L', line: { who: s.who, text: s.text, ...(s.more ? { more: s.more } : {}) } };
  }
  return null;
}

// ── what has been shown (one tiny entry per stage: L = its scripted line, H = the hurt aside) and the on/off switch ──
type Mem = Pick<Storage, 'getItem' | 'setItem'>;
type PrefMem = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;
const keyFor = (world: number, mini: number) => `sloth_way_${world}-${mini}`;
const browserStore = (): PrefMem | null => {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage;
  } catch {
    return null;
  }
};

export function wasShown(world: number, mini: number, flag: WayFlag, store: Mem | null = browserStore()): boolean {
  try {
    return !!store?.getItem(keyFor(world, mini))?.includes(flag);
  } catch {
    return false;
  }
}

export function markShown(world: number, mini: number, flag: WayFlag, store: Mem | null = browserStore()): void {
  try {
    if (!store) return;
    const cur = store.getItem(keyFor(world, mini)) ?? '';
    if (!cur.includes(flag)) store.setItem(keyFor(world, mini), cur + flag);
  } catch {
    /* no storage: the line just may show again */
  }
}

/** on unless the player turned it off (a device setting, like the sound and the controls; it is not part of a saved game) */
export function waysideEnabled(store: Pick<Storage, 'getItem'> | null = browserStore()): boolean {
  try {
    return store?.getItem('sloth_wayside_off') !== '1';
  } catch {
    return true;
  }
}

export function setWaysidePref(on: boolean, store: Pick<Storage, 'setItem' | 'removeItem'> | null = browserStore()): void {
  try {
    if (!store) return;
    if (on) store.removeItem('sloth_wayside_off');
    else store.setItem('sloth_wayside_off', '1');
  } catch {
    /* ignore */
  }
}
