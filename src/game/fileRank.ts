/**
 * fileRank — WHAT A LEVEL'S PICTURES ARE WORTH WHEN THE LINE IS SLOW (the lead, 12-24: 4-9 opened on an empty phone at the card's limit without its ground and walls: "a bare forest is a pity, a missing floor is a fault").
 * A file goes in the order of this number, so that the limit can only ever cost scenery. By its name under src/assets: 0 the ground (and the sheet all painted ground waits for, props-atlas: protoArt.ts protoArtReady), 0.5 Pokey himself; 1 the rest he stands on, climbs, finds and picks up (fruit and petals he could not see were his before they were drawn: 5 KB each), and every file no rule below names; 2 what
 * hurts or moves by itself; 3 the near plants; 4 the far strips and the effects; 5 Pokey's clips (his painted poses stand in for one that is not here); 6 the story's own portraits and players, which a guardian's level has with it for the story after the fight: 10 MB, and they came before the guardian (ENG-STEPFOOT, 12-30). Read by the build (vite.config.ts), which writes it beside
 * each file's size.
 */
const RULES: Array<[number, RegExp]> = [
  // (of a talk's own pictures the painting it stands in first, then Pokey, Meeca and Dot, then the crowd: 7-10's came last, and the talk after it stood before a dark wall for four seconds, 1-1)
  [6, /^story\/plates\//],
  [6.1, /^story\/hd\//],
  [6.2, /^characters\/(cels-|crier-under)/], // (2-6 draws the crier in the level: seen there, it stands with what that level opens with, nextFiles.ts inOrder)
  [5, /^hero\/clips\//],
  [4, /^(backdrops|flora)\/|^bosses\/(boss|touch)-fx\.|^props\/w4-grit\.|^ui\/trails\.|\/grotto-shaft\./],
  // (8-6's own folder, ENG-SWIM: the treetops he lands on and the leaf he flies by are his floor; its sky, its far wood and the tree's foot at the very end are scenery; who sleeps, and Dot, are who lives there)
  [0, /^w8\/(crowns|canopy)\./],
  [2, /^w8\/(flight-sleepers|dozer|dothead)\./],
  [4, /^w8\/(sky\d|moon|far|great|foot)\./],
  [3, /^icons\/|^props\/dress|^characters\/dot-/],
  [1, /^story\/finds\//],
  [2, /^(enemies|bosses|characters|story)\/|\/creatures\//],
  [0, /^(ground|kits)\/|^proto\/props-atlas\./],
  [0.5, /^hero\//],
];
export const rankOf = (file: string): number => RULES.find(([, r]) => r.test(file))?.[0] ?? 1;
