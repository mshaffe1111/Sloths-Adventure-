/**
 * "Games we love" (Matt, 1-1-2027: "the games that we used as tributes"): one row for each old game that is really in this one, in the order of the stages: its title, what it gave Sloths, and where to meet it.
 * W8-PITCH-1's words, checked against the plans and the built stages (t-w8-pitch-1 048d2f8ec2, reference/design/v2/front-words.md part 1, with the source of each row). Titles only, in our own letters: no logo, no
 * picture, no name of another game's character. What is not in the game is not claimed.
 */
export const GAMES_TITLE = "Games we love";
export const GAMES_INTRO =
  "Sloths is our tribute to the classic 2D platformers and the little arcade games that came before it. Every idea we borrowed, we grew into something the rainforest could call its own.";

export interface LovedGame {
  games: readonly string[];
  gave: string;
  /** the stages it can be met in; the first one says under which world it stands */
  stages: readonly string[];
  /** said instead of the stages, where naming them would give a secret away */
  where?: string;
}
export const GAMES: readonly LovedGame[] = [
  { games: ["Celeste"], gave: "getting right back up after a fall, and wind that pushes you.", stages: ["1-1", "4-2"] },
  { games: ["Donkey Kong Jr."], gave: "climbing two vines at once, and fruit dropped on whoever is below.", stages: ["1-4", "1-3"] },
  { games: ["Pitfall!"], gave: "swinging vines, a road underneath, and stepping stones that bite.", stages: ["1-6", "1-5", "2-5"] },
  { games: ["Metal Gear Solid 3"], gave: "camouflage, which became Pokey's stillness.", stages: ["1-7"] },
  { games: ["Donkey Kong"], gave: "barrels, which became rolling nuts and bouncing fruit.", stages: ["1-8"] },
  { games: ["Qix"], gave: "drawing a line all the way round, which became a knot.", stages: ["1-10"] },
  { games: ["Frogger"], gave: "logs to ride, pads that sink, and lanes to cross.", stages: ["2-1", "2-2", "7-3"] },
  { games: ["Jungle Hunt"], gave: "off the last vine and straight onto the river.", stages: ["2-1"] },
  { games: ["Pikmin", "Yoshi's Island"], gave: "little ones who follow you home.", stages: ["2-3"] },
  { games: ["Paperboy"], gave: "a mail route, door by door.", stages: ["2-7"] },
  { games: ["Wario Land 4"], gave: "all the way there, then a race back.", stages: ["2-7"] },
  { games: ["BIT.TRIP RUNNER"], gave: "a whole level that keeps the beat.", stages: ["2-9"] },
  { games: ["Circus Atari"], gave: "a seesaw: one goes down, the other goes up.", stages: ["2-10"] },
  { games: ["Downwell"], gave: "a whole stage that goes down.", stages: ["3-1"] },
  { games: ["Bionic Commando"], gave: "grabbing the underside of things, and nothing but ropes.", stages: ["3-2", "4-4"] },
  { games: ["Inside"], gave: "something huge in the dark: move when it moves.", stages: ["3-3"] },
  { games: ["Rayman Legends"], gave: "a level that is also a tune.", stages: ["3-4"] },
  { games: ["Thief"], gave: "sneaking by sound.", stages: ["3-5"] },
  { games: ["Metroid Dread"], gave: "a hunter that hears you, and a line where the hunt ends.", stages: ["3-5"] },
  { games: ["Donkey Kong Country"], gave: "hidden rooms, and being thrown from one to the next.", stages: ["3-6", "8-3"] },
  { games: ["Metroid"], gave: "a dead end that was the way on all along.", stages: ["3-7"] },
  { games: ["Klonoa"], gave: "holding on to something, then throwing it or pushing off it.", stages: ["3-8", "8-5"] },
  { games: ["Undertale"], gave: "nobody here has to be beaten.", stages: ["3-9"] },
  { games: ["Rayman"], gave: "one small light in a big dark cave.", stages: ["3-10"] },
  { games: ["Ninja Gaiden"], gave: "a story told on the ledges, between the climbs.", stages: ["4-1"] },
  { games: ["Wonder Boy III"], gave: "learning a new trick, then going back for what you couldn't reach.", stages: ["4-2"] },
  { games: ["Braid"], gave: "time, which became ferns that only grow while you wait.", stages: ["4-3"] },
  { games: ["Shadow Dancer"], gave: "a friend who helps on the climb.", stages: ["4-5"] },
  { games: ["Ori and the Blind Forest"], gave: "a forest that glows, and riding up on somebody else's rush.", stages: ["3-4", "4-6"] },
  { games: ["Sonic the Hedgehog"], gave: "letting the hill do the running.", stages: ["4-7"] },
  { games: ["Kung-Fu Master"], gave: "one floor at a time, with somebody waiting on each.", stages: ["4-8"] },
  { games: ["Tower Toppler"], gave: "a tower that turns while you climb it.", stages: ["4-9"] },
  { games: ["Balloon Fight"], gave: "whoever is higher wins.", stages: ["4-10"] },
  { games: ["Pac-Land"], gave: "a stroll through a storybook, where the right stump hides something.", stages: ["5-1"] },
  { games: ["Cuphead"], gave: "furniture with very good manners.", stages: ["5-2"] },
  { games: ["Super Mario World"], gave: "crumbling ledges, things that creep while you look away, and a diving cape.", stages: ["1-4", "5-2", "8-6"] },
  { games: ["Castle of Illusion"], gave: "a land of cake, and you the size of a crumb.", stages: ["5-3"] },
  { games: ["Mega Man 2"], gave: "steps that pop in and out in order. Learn it, then go.", stages: ["5-4"] },
  { games: ["Shovel Knight"], gave: "treasure, if you dare give up your resting place.", stages: ["5-5"] },
  { games: ["Mega Man 3"], gave: "slipping through low places, which became under the tablecloth.", stages: ["5-6"] },
  { games: ["Sea of Stars"], gave: "nets and ledges that all say: climb me.", stages: ["5-7"] },
  { games: ["Guacamelee!"], gave: "steps that are only there in one light.", stages: ["5-8"] },
  { games: ["Super Meat Boy"], gave: "tiny rooms, and right back in after a miss.", stages: ["5-9"] },
  { games: ["Tapper"], gave: "cups sliding down the table. Be at the other end.", stages: ["5-10"] },
  { games: ["Castlevania"], gave: "small steps over water, and somebody under it.", stages: ["6-1"] },
  { games: ["Earthworm Jim"], gave: "something hungry underneath, and very silly.", stages: ["6-2"] },
  { games: ["Strider"], gave: "over it, around it, and along the underside.", stages: ["6-2"] },
  { games: ["The Lion King", "Rodeo Stampede"], gave: "a road made of animals' backs, all on the move.", stages: ["6-3"] },
  { games: ["Castlevania: Symphony of the Night"], gave: "the same place twice, the second time from above.", stages: ["6-4"] },
  { games: ["Terraria"], gave: "digging, because there is always something in there.", stages: ["6-4"] },
  { games: ["Super Mario Bros. Wonder"], gave: "becoming the snack, and tiptoeing past.", stages: ["6-5"] },
  { games: ["Sonic the Hedgehog 2"], gave: "a friend who flies ahead.", stages: ["6-5"] },
  { games: ["Super Metroid"], gave: "a place lit only by small living things. Be gentle.", stages: ["6-6"] },
  { games: ["Prince of Persia: The Lost Crown"], gave: "leaving something behind on purpose, for later.", stages: ["6-6"] },
  { games: ["Ori and the Will of the Wisps"], gave: "an old mill, put right again.", stages: ["6-7"] },
  { games: ["Mega Man X"], gave: "change something here, and it changes over there.", stages: ["6-7"] },
  { games: ["Muramasa: The Demon Blade"], gave: "walking through a painting.", stages: ["6-8"] },
  { games: ["Flower", "Okami"], gave: "color that blooms where you have been.", stages: ["6-8"] },
  { games: ["Sonic & Knuckles"], gave: "hang on, and the light comes in.", stages: ["6-9"] },
  { games: ["Demon's Crest"], gave: "glide, catch, rest, and glide on.", stages: ["6-9"] },
  { games: ["Prince of Persia"], gave: "tiles that give way under your feet.", stages: ["7-1"] },
  { games: ["Contra"], gave: "the climb beside the waterfall.", stages: ["7-2"] },
  { games: ["Super Mario Land"], gave: "riding a big stone head.", stages: ["7-4"] },
  { games: ["Zelda II"], gave: "statues that may be awake. Knock and find out.", stages: ["7-5"] },
  { games: ["Dig Dug"], gave: "digging your own way down.", stages: ["7-6"] },
  { games: ["Sokoban"], gave: "pushing things into place.", stages: ["7-7"] },
  { games: ["Castlevania III"], gave: "two ways up one tower, and a friend on the other.", stages: ["7-8"] },
  { games: ["BurgerTime"], gave: "step on it, and down it goes.", stages: ["7-9"] },
  { games: ["Super Mario Bros. 3"], gave: "a stage that moves on its own. Keep up.", stages: ["8-1"] },
  { games: ["Contrast"], gave: "things that are only there in the light.", stages: ["8-1"] },
  { games: ["The Legend of Zelda: A Link to the Past"], gave: "two worlds in one place, and a way between them.", stages: ["8-2"] },
  { games: ["Adventure Island"], gave: "energy that runs down, which became a fading jar of lights.", stages: ["8-4"] },
  { games: ["Lemmings"], gave: "a line of little ones who just keep walking.", stages: ["8-7"] },
  { games: ["Mario Bros."], gave: "a bump from below, and over they go.", stages: ["8-8"] },
  { games: ["Oddworld: Abe's Oddysee"], gave: "one call, and they follow you.", stages: ["8-9"] },
  { games: ["DuckTales"], gave: "bouncing on a stick, right over the bad ground.", stages: ["9-1"] },
  { games: ["Ice Climber"], gave: "climbing up, and breaking through from below.", stages: ["9-2"] },
  { games: ["Ninja Gaiden Shadow"], gave: "over the beam or under it, in one tap.", stages: ["9-3"] },
  { games: ["Super Mario Bros."], gave: "fire that comes down the hall before you see who sent it.", stages: ["9-4"] },
  { games: ["Q*bert", "Amidar"], gave: "changing every step you land on.", stages: ["9-5"] },
  { games: ["Ghosts 'n Goblins"], gave: "one good coat, and running on without it.", stages: ["9-6"] },
  { games: ["Angry Birds"], gave: "pull, aim, let go, which became a bent young tree.", stages: ["9-7"] },
  { games: ["Super Mario Galaxy"], gave: "something that does all you did, a moment later.", stages: ["9-8"] },
  { games: ["Montezuma's Revenge"], gave: "rooms full of doors, and only two hands.", stages: ["9-9"] },
  { games: ["Arkanoid", "Pong"], gave: "sending it back, stone by stone, until somebody plays with you.", stages: ["9-10"] },
  { games: ["Yars' Revenge"], gave: "nibbling through a wall, bite by bite.", stages: ["secret"], where: "Somewhere off the road" },
];

/** the last line before the real rainforest */
export const NO_ROOM = "And these gave us ideas we loved and had no room for: Bubble Bobble, Dark Souls, Donkey Kong Country Returns, Elevator Action, Hades and Loop Hero.";
