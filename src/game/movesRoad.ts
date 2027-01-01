/**
 * How to Play's pages for what Worlds 4 to 9 teach inside their stages (MENUS, 1-1-2027; the words are W8-PITCH-1's). Each page is one move, with one picture: the move itself, done on the running game and
 * photographed (tools/menus/movePics.mjs; src/assets/moves/<id>.webp). Every line here is held to the running stage by tools/menus/movesProof.test.ts, by a thumb, by the drawn pad and by the keys: change one and it must be proven again.
 */
import type { JournalPage } from './movesJournal.ts';

/** what it does, and how by [a thumb's picture, touch], the pad, the keys */
type Way = [what: string, glyph: 'up' | 'down' | 'run' | 'tap' | 'hold' | 'jump' | null, screen: string, pad: string, keys: string];
const ways = (...w: Way[]): JournalPage['lines'] => ({
  screen: w.map(([what, glyph, how]) => (glyph ? { glyph, how, what } : { how, what })),
  pad: w.map(([what, , , how]) => ({ how, what })),
  keys: w.map(([what, , , , how]) => ({ how, what })),
});

export const ROAD_PAGES: JournalPage[] = [
  {
    id: 'moss', chapter: 'moving', title: 'Wet moss', pic: true, pose: 'duck', open: { cleared: ['4-7'] },
    where: 'Learned in World 4', riddle: 'For once, he can\'t go slowly.',
    intro: 'On wet moss the hill does the running. He can still jump.',
    lines: ways(
      ['Jump, at full speed', 'up', 'Flick up', 'Jump', 'Space'],
      ['Take the high road', 'up', 'Flick up at the very edge, and hold', 'Jump at the very edge, and hold', 'Space at the very edge, and hold'],
    ),
  },
  {
    id: 'head', chapter: 'moving', title: 'Ride the head', pic: true, pose: 'stand', open: { cleared: ['7-4'] },
    where: 'Learned in World 7', riddle: 'It thinks one floor ahead. So should you.',
    intro: 'It keeps your lean, and uses it on the next floor down.',
    lines: ways(
      ['Say which way it goes next', 'run', 'Slide left or right while you ride', 'Pad ← → while you ride', 'A D or ← → while you ride'],
      ['Duck under it', 'down', 'Slide down at a low bar', 'Hold Pad ↓ at a low bar', 'Hold S or ↓ at a low bar'],
    ),
  },
  {
    id: 'flowers', chapter: 'moving', title: 'Flower to flower', pic: true, pose: 'jump', open: { cleared: ['8-4'] },
    where: 'Learned in World 8', riddle: 'Some flowers you pick. These pick you up.',
    intro: 'On the way home, the low flowers carry him.',
    lines: ways(
      ['Wake the lights in the jar', 'up', 'Hop into a flower', 'Hop into a flower', 'Hop into a flower'],
      ['Fly to the next one', 'up', 'Flick up as it bows, on the way home', 'Jump as it bows, on the way home', 'Space as it bows, on the way home'],
    ),
  },
  {
    id: 'swoop', chapter: 'moving', title: 'Swoop', pic: true, pose: 'jump', open: { cleared: ['8-6'] },
    where: 'Learned in World 8', riddle: 'He has to fall for it.',
    intro: 'The longer he falls, the higher he comes up again.',
    lines: ways(
      ['Fold the leaf and dive', null, 'Lift your thumb', 'Lift your thumb', 'Let go of Space'],
      ['Open it and swoop up', 'hold', 'Put it down again and hold', 'Put it down again and hold', 'Press it again and hold'],
    ),
  },
  {
    id: 'stick', chapter: 'moving', title: 'The bouncing stick', pic: true, pose: 'climb', open: { cleared: ['9-1'] },
    where: 'Learned in World 9', riddle: 'The ground is hot. The stick doesn\'t mind.',
    intro: 'Come down on the stick, and it throws him up again.',
    lines: ways(
      ['Bounce', 'hold', 'Jump, and keep your thumb down', 'Jump, and hold the button', 'Jump, and hold Space'],
      ['Push it in: higher off hard ground, a tree in soft earth', 'down', 'Slide down in the air', 'Pad ↓ in the air', 'S or ↓ in the air'],
      ['Stand', null, 'Lift your thumb', 'Let go of Jump', 'Let go of Space'],
    ),
  },
  {
    id: 'bend', chapter: 'moving', title: 'Bend the tree', pic: true, pose: 'climb', open: { cleared: ['9-7'] },
    where: 'Learned in World 9', riddle: 'It\'s a tree. Today it\'s also something else.',
    intro: 'The further the tree bends, the further he flies the other way.',
    lines: ways(
      ['Bend it', 'run', 'Slide back and hold', 'Touch screen only: slide back and hold', 'Touch screen only: slide back and hold'],
      ['Let go and fly', null, 'Lift your thumb', 'Touch screen only: lift your thumb', 'Touch screen only: lift your thumb'],
    ),
  },
  {
    id: 'bump', chapter: 'fighting', title: 'Bump and roll', pic: true, pose: 'jump', open: { cleared: ['8-8'] },
    where: 'Learned in World 8', riddle: 'They aren\'t tired. Ask them from below.',
    intro: 'Bump a branch right under somebody, and over they go.',
    lines: ways(
      ['Over they go. Some take two', 'up', 'Flick up right under them', 'Jump right under them', 'Space right under them'],
      ['Roll them off to bed', 'run', 'Run into them', 'Run into them', 'Run into them'],
    ),
  },
  {
    id: 'net', chapter: 'climbing', title: 'Climb a net', pic: true, pose: 'climb', open: { cleared: ['4-5', '5-7'] },
    where: 'Learned in World 4', riddle: 'It has more holes than rope. It works anyway.',
    intro: 'Hold on anywhere in the mesh. He stops wherever you stop.',
    lines: ways(
      ['Grab on', 'up', 'Flick up into the net', 'Jump into the net', 'Space into the net'],
      ['Climb up, down or across', 'run', 'Slide any way you like', 'Pad, any way you like', 'A D W S or the arrows'],
      ['Hang there', null, 'Lift your thumb', 'Let go of the pad', 'Let go of the keys'],
    ),
  },
  {
    id: 'bloom', chapter: 'climbing', title: 'The sleepy flower', pic: true, pose: 'hang', open: { cleared: ['8-2'] },
    where: 'Learned in World 8', riddle: 'Close your eyes. Something changes.',
    intro: 'Some branches are only there while he\'s dreaming.',
    lines: ways(
      ['Hang on', 'hold', 'Jump to the stem and keep your thumb down', 'Jump to the stem and hold the button', 'Jump to the stem and hold Space'],
      ['Fall asleep, or wake up', null, 'Lift your thumb', 'Let go of everything', 'Let go of everything'],
    ),
  },
  {
    id: 'caught', chapter: 'climbing', title: 'Thrown and caught', pic: true, pose: 'swing', open: { cleared: ['8-3'] },
    where: 'Learned in World 8', riddle: 'Somebody up there has her hands out.',
    intro: 'Fly only to one whose eyes are open. Shut eyes don\'t catch.',
    lines: ways(
      ['Fly to the next one', 'up', 'Flick up near the top of the swing', 'Jump near the top of the swing', 'Space near the top of the swing'],
      ['Swing wider', 'run', 'Hold your other thumb to one side', 'Hold Pad ← or →', 'Hold A or D'],
    ),
  },
  {
    id: 'moth', chapter: 'climbing', title: 'Grab on, push off', pic: true, pose: 'hang', open: { cleared: ['8-5'] },
    where: 'Learned in World 8', riddle: 'She\'s a step, if you say sorry.',
    intro: 'Her feet hold him for a moment, and no longer.',
    lines: ways(
      ['Hold on to her feet', 'up', 'Jump up to her', 'Jump up to her', 'Jump up to her'],
      ['Push off', 'up', 'Flick up', 'Jump', 'Space'],
      ['It throws her back up to you', 'up', 'Push off over a flower bud', 'Push off over a flower bud', 'Push off over a flower bud'],
    ),
  },
  {
    id: 'crust', chapter: 'climbing', title: 'Break the roof', pic: true, pose: 'jump', open: { cleared: ['9-2'] },
    where: 'Learned in World 9', riddle: 'Up is that way. There\'s a floor in it.',
    intro: 'A pale floor breaks from below, and the heat comes up after him.',
    lines: ways(
      ['Knock a hole in it', 'up', 'Flick up under a pale floor', 'Jump under a pale floor', 'Space under a pale floor'],
      ['The heat throws him up through both', 'up', 'Knock two holes, one over the other', 'Knock two holes, one over the other', 'Knock two holes, one over the other'],
    ),
  },
  {
    id: 'feed', chapter: 'sneaking', title: 'Feed him', pic: true, pose: 'punch', open: { cleared: ['6-2'] },
    where: 'Learned in World 6', riddle: 'He\'s hungry, and you\'re not the only thing on the menu.',
    intro: 'Knock a fruit into the gray water, and he hurries after it.',
    lines: ways(
      ['Knock it in', 'tap', 'Tap a fruit, or jump into it', 'Punch a fruit, or jump into it', 'J at a fruit, or jump into it'],
      ['The low road is free until he burps', 'run', 'Walk on', 'Walk on', 'Walk on'],
    ),
  },
  {
    id: 'basket', chapter: 'sneaking', title: 'In the basket', pic: true, pose: 'duck', open: { cleared: ['6-5'] },
    where: 'Learned in World 6', riddle: 'Nobody looks twice at lunch.',
    intro: 'As long as he holds still, a basket is only a basket.',
    lines: ways(
      ['Shuffle', 'run', 'Slide left or right', 'Pad ← →', 'A D or ← →'],
      ['Sit still, like lunch', null, 'Lift your thumb', 'Let go of the pad', 'Let go of the keys'],
      ['Hop out', 'up', 'Flick up, then slide', 'Jump, then Pad ← →', 'Space, then A D'],
    ),
  },
  {
    id: 'bridge', chapter: 'sneaking', title: 'Wall and bridge', pic: true, pose: 'hang', open: { cleared: ['8-7'] },
    where: 'Learned in World 8', riddle: 'Something is missing here. Something about your size.',
    intro: 'Sleepwalkers go straight on. Pokey can be a wall, or a bridge.',
    lines: ways(
      ['They turn around', null, 'Lift your thumb and stand in their way', 'Let go and stand in their way', 'Let go and stand in their way'],
      ['Hang there, and they cross', 'run', 'Step off into the gap', 'Step off into the gap', 'Step off into the gap'],
    ),
  },
  {
    id: 'call', chapter: 'sneaking', title: 'Call', pic: true, pose: 'stand', open: { cleared: ['8-9'] },
    where: 'Learned in World 8', riddle: 'One word is enough.',
    intro: 'Everybody runs to where he called. So don\'t stay there.',
    lines: ways(
      ['Call', 'tap', 'Tap', 'Punch button', 'J'],
    ),
  },
  {
    id: 'cracked', chapter: 'dangers', title: 'Cracked tiles', pic: true, pose: 'run', open: { cleared: ['7-1'] },
    where: 'Learned in World 7', riddle: 'It holds. For now.',
    intro: 'A cracked tile falls a moment after the first step.',
    lines: ways(
      ['Cross it', 'run', 'Keep going', 'Keep going', 'Keep going'],
      ['Drop it', 'run', 'Step on, then step back', 'Step on, then step back', 'Step on, then step back'],
    ),
  },
  {
    id: 'over', chapter: 'dangers', title: 'Over and under', pic: true, pose: 'hang', open: { cleared: ['9-3'] },
    where: 'Learned in World 9', riddle: 'Two sides. One of them is on fire.',
    intro: 'On a glowing branch, one tap takes him around to the other side.',
    lines: ways(
      ['Swing under', 'tap', 'Tap on top', 'Punch button on top', 'J on top'],
      ['Back on top', 'tap', 'Tap underneath', 'Punch button underneath', 'J underneath'],
    ),
  },
  {
    id: 'coals', chapter: 'dangers', title: 'Let it by', pic: true, pose: 'jump', open: { cleared: ['9-4'] },
    where: 'Learned in World 9', riddle: 'It isn\'t for you.',
    intro: 'A coal that flies past him lights the lamp behind him.',
    lines: ways(
      ['Hop a low one', 'up', 'Flick up', 'Jump', 'Space'],
      ['Duck a high one', 'down', 'Slide down', 'Hold Pad ↓', 'Hold S or ↓'],
    ),
  },
  {
    id: 'flip', chapter: 'dangers', title: 'Flip steps', pic: true, pose: 'jump', open: { cleared: ['9-5'] },
    where: 'Learned in World 9', riddle: 'Look down after you land.',
    intro: 'Every landing turns the step over. Black holds, and red sinks.',
    lines: ways(
      ['One flick, one step', 'jump', 'Flick to the side you want', 'Touch screen only: flick to the side', 'Touch screen only: flick to the side'],
    ),
  },
  {
    id: 'mud', chapter: 'dangers', title: 'A coat of mud', pic: true, pose: 'run', open: { cleared: ['9-6'] },
    where: 'Learned in World 9', riddle: 'It\'s yours until you meet somebody hotter.',
    intro: 'Wet mud keeps him cool, and everybody here wants some.',
    lines: ways(
      ['Put the coat on', 'run', 'Run into a puddle', 'Run into a puddle', 'Run into a puddle'],
      ['Give it away', null, 'Lift your thumb beside somebody hot', 'Stop beside somebody hot', 'Stop beside somebody hot'],
      ['Keep it', 'up', 'Flick up twice, over the little ones', 'Jump twice, over the little ones', 'Space twice, over the little ones'],
    ),
  },
  {
    id: 'wheel', chapter: 'finding', title: 'Turn a wheel', pic: true, pose: 'run', open: { cleared: ['6-7'] },
    where: 'Learned in World 6', riddle: 'Something far away is waiting for this.',
    intro: 'A wheel stays turned, and something far off changes for good.',
    lines: ways(
      ['Turn it', 'run', 'Slide into it and keep pushing', 'Push against it with the pad', 'Walk into it and keep going'],
      ['See what it changed', null, 'Watch where the water goes', 'Watch where the water goes', 'Watch where the water goes'],
    ),
  },
  {
    id: 'push', chapter: 'finding', title: 'Push a stone', pic: true, pose: 'run', open: { cleared: ['7-7'] },
    where: 'Learned in World 7', riddle: 'It goes. It just doesn\'t come back.',
    intro: 'He can push a round stone, but he can\'t pull it back.',
    lines: ways(
      ['Push', 'run', 'Slide into it and hold', 'Push against it with the pad', 'Walk into it and keep going'],
      ['It settles', null, 'Lift your thumb', 'Let go of the pad', 'Let go of the keys'],
    ),
  },
  {
    id: 'hands', chapter: 'finding', title: 'Two hands', pic: true, pose: 'stand', open: { cleared: ['9-9'] },
    where: 'Learned in World 9', riddle: 'And three things.',
    intro: 'One thing in each hand. With both full, something has to wait.',
    lines: ways(
      ['Put down what he picked up last', 'tap', 'Tap', 'Punch button', 'J'],
      ['Fit the thing into it', 'tap', 'Tap at a shape in the dust', 'Punch button at a shape in the dust', 'J at a shape in the dust'],
    ),
  },
];
