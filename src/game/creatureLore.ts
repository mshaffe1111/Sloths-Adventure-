/**
 * A short backstory for every creature card in the satchel (Matt, 2026-10-31: "If you click on them, it tells you a little brief
 * backstory"). Two or three sentences each, in the narrator's plain voice, with a line from Pokey or Dot where it helps.
 *
 * Approved by Matt, 2026-11-01. Change them only with his OK. Keep each under about 45 words: it is read on a phone.
 */
export const CREATURE_LORE: Record<string, string> = {
  // ── predators ──
  snake: 'Golden eyelash vipers sleep in the sun all morning and are cross about it all afternoon. They rear up and sway to look bigger. Dot says it works on her every time.',
  boa: 'The boa has lived on the same low branch for nine years and considers the whole tree hers. She is never in a hurry. Pokey respects that, from a distance.',
  eagle: 'Harpy eagles see a beetle move from a mile up. Their shadow arrives first, which is the only polite thing about them. Hide in a bush and wait.',
  turtle: 'Snapping turtles have been on the riverbank longer than the village. They dislike visitors, boats, weather and especially being kicked. They forgive nobody, but they forget quickly.',
  ocelot: 'Ocelots hunt the grotto at night and nap through the day in the moss. This one crouches before it pounces, every single time. It has never noticed that it does.',
  jaguar: 'The jaguars of the cascades answer to nobody. Some of them wear collars now, and those ones look tired. Pokey thinks that is the saddest thing in the jungle.',
  spider: 'Jumping spiders in the orchids work for the Queen, or say they do. They crouch, wiggle, then rush. "Very bad manners," says Dot, "for something with eight legs."',
  tayra: 'A tayra will steal anything left out: fruit, eggs, a note, a hat. It stands up to sniff before it runs. Hop over it and keep your satchel shut.',
  caiman: 'Spectacled caimans float in the gray of the mangrove with only their eyes showing. Stomping does nothing: their backs are armour. They are very proud of this.',
  harpy: 'The night harpy is the eagle\'s cousin, who works the late shift. It slides in low and stomps. Dot will not talk about it, which means it scared her once.',
  // ── met on the road ──
  royal_guard: 'The River King\'s guard has stood at the same gate for twenty years and has never once been told what he is guarding. He blocks anyone in front of him, out of habit.',
  glowworms: "Glowworms are the babies of a tiny fly, the fungus gnat. Each one hangs sticky threads and glows to bring insects to them. Glowing gnat babies live in Brazil's rainforests too. Real ones dim slowly when bothered. These ones wait for a sloth to stand still.",
  capuchin: 'The capuchins of the cascades steal for fun and keep a lookout for the same reason. They never hurt anyone. They just never give anything back.',
  butler: 'The Butler has served the Queen\'s tea for longer than anyone remembers. His cakes are delicious, and anyone who eats one falls asleep for a week. He means well.',
  seamstress: 'The Seamstress knits the Queen\'s silk and never looks up. If you watch her work, you start to feel sleepy too. Best to slide on past.',
  soldier: 'Iron-Claw\'s soldiers march in a straight line and sleep in a straight line. Most of them joined for the uniform. None of them have asked where they are going.',
  pell: 'Lieutenant Pell is the General\'s right claw. He found Meeca when she stopped to look at a flower. He has thought about that more than he will say.',
  // ── met on the road in the hand-made Worlds 3 to 9 (W8-PITCH-1, 12-30, for Matt's yes before 0.10.31 ships) ──
  giant_sloth: 'Its footsteps shake the whole grotto, but it is old, gentle and blind, and it was never after anybody. It only stops to listen because it hears something small. Pokey had no idea sloths came in that size.',
  pangolin_mum: "She rolls up and down her lane in a ball and won't stop for anyone, because her baby is stuck up on the bank. Once he was back she uncurled. Then she had a good look at who had been jumping over her.",
  polite_chairs: "The Queen's chairs bow when a guest goes by. They have waited years for one who stays, so they creep a little closer to be sure. No one has told them that the creeping is why guests leave.",
  cake_beetles: 'The beetles came to the tea table for one bite of cake, and that was a while ago. They breathe slowly and don\'t notice feet. "Must be good cake," said Pokey, and kept walking.',
  minute_sitters: "Everyone in this tree was on the way somewhere until they saw a cup of tea and a soft place. They sat down for just a minute. The tea is still warm, and that's the part Pokey doesn't like.",
  otter_lookouts: "The otters watch over somebody's lunch, by turns, so that one of them can always nap. A basket with a sloth in it is still a basket. A basket that giggles gets a second look.",
  somebody_hungry: "Somebody strolls along under the gray water, in step with whoever is above it. He pokes at feet with a spear, misses by an inch and says excuse me. Pokey thinks that's worse.",
  yawning_manatee: "She looks like a rock until she yawns, and then Pokey yawns, and Dot yawns, and there goes the morning. When her whole family moves at once it's a stampede, though a slow one. Her calf is always last.",
  fishing_heron: 'The heron keeps her head low until there is a fish, and high until it is swallowed. She has never asked who is standing on it. She may be polite, or she may not have noticed.',
  cross_crab: 'The crab had a good thick wall of mud in front of him, until a sloth came through it. He snapped twice and stood his ground. Pokey asked if it was his wall, which it was, and said sorry.',
  climbing_stones: 'These stones have lived in the same wall forever and never once seen the top. Then a sloth started up it. They go in, they come out a little higher, and they look at him as if this was their idea.',
  sneezing_face: 'A face as big as a house is set in the old wall, with moss up its nose. It had held still for longer than anyone can remember. Then Pokey stood on it for one breath, and that did it.',
  stone_friends: 'Ten stone animals waited in the court for somebody to give them back their chairs. Pokey did, one by one, and the chairs made a stair. The toucan opened one eye, had a look at him, and moved over.',
  rolling_heads: 'Two great stone heads lost their bodies a long time ago, and rolling is all they have left. They sleep until someone leans. Then they go down through the whole temple, floor by floor, with their eyes wide open.',
  stone_sentry: "He has slept standing at the same door so long that there's dust on his feet. Knock, and he lifts his moss like a hat, bald as an egg under it. Then he comes along, politely, and doesn't ask where.",
  laughing_stone: "A small round stone sleeps on the hillside. Push it off the wrong edge and it laughs, and it still doesn't wake up. Pokey is seeing it home, which isn't far, just mostly the wrong way.",
  dream_tapir: 'The tapir follows Pokey through every dream because it likes the company, though it likes fruit better. Wherever he wakes up it is already there, asleep. He tries not to take the fruit part personally.',
  night_catchers: "The night monkeys play catch until the moon goes down. Tonight they have Pokey, who is rounder than a mango and says thank you. If her eyes are shut, don't fly to her yet.",
  offended_moth: "All she wants is to visit her flowers in peace, and a sloth keeps grabbing her feet and kicking off. He says sorry every time, and he means it every time. She forgets all about him when there's a lamp.",
  the_dozer: 'The Dozer is the biggest sleeper in the wood, with her own wing for a blanket. When she rolls over, anybody close by goes straight up in the air. She has no idea.',
  seven_sleepwalkers: 'Seven little ones share one nest. On the darkest night they all got up and walked off in their nightcaps, sound asleep, and left the beds warm. Dot counted them home, a little slower each time.',
  the_pretender: "Everybody in the big tree is in bed, and one of them has an eye open. Look at her and she stands there asleep, with one paw in the air. Look away and she isn't there.",
  three_cubs: "Three small cubs can't find their way home in the dark, so they come at a run when Pokey calls. So do the big moths. He asked the moths to stop, and they came to that too.",
  belly_jaguars: "On hot days the jaguars lie on their backs and leave their bellies to the breeze. Breathed in, one of them can throw a sloth over a rock. Breathed out, she can't be bothered.",
  warm_ocelot: "Hot air comes up through every hole here, and this ocelot thinks that's the best thing about the place. He floats up on it, round as a pillow, and gets stuck. He's cross until he pops out, and then he waves.",
  branch_with_knees: "Pokey had been walking on it for a while when it took a step. It's a stick insect, and it is so afraid of fire that it goes stiff. When he went first, it followed.",
  lamp_thrower: "Somebody in the dark throws hot coals down the road. They miss Pokey and light the lamps behind him, one after another. It's either terrible aim or the kindest thing that has happened to him all day.",
  light_behind: 'It goes where Pokey went and hops where he hopped, a moment later. Every lamp he walked past, it lit. He ran from it most of the way up the tower, which is how they both got there.',
  // ── guardians ──
  guardian_1: 'Venom Fang guards the Emerald Canopy because nobody else wanted the job. A collar from the north holds him there now. Underneath the hissing, he is mostly tired.',
  guardian_2: 'Crocus Rex crowned himself king of the river and wears the crown crooked so everyone can see it is real. He makes the village wait for everything, because he can.',
  guardian_3: 'The Shadow Prowler was the bravest jaguar in the grotto until the horn sounded and the collar turned red. He warned Pokey to run. He was sorry about the ledge.',
  guardian_4: 'The Sky Sovereign rules the mist from above the clouds and guards her eaglets fiercely. She is not cruel. She just has very high standards for who comes near the nest.',
  guardian_5: 'The Tarantula Queen keeps the oldest tea table in the jungle, with one chair always empty. She knows what the Pact really is. She tells Pokey, over tea.',
  guardian_6: 'The Marsh Reaver hunts the gray of the mangrove with a spear and a very strict lunch hour. The General pays him well. It is never enough, he says.',
  guardian_7: 'The Stone Idol Golem woke when the ruins were built and has sat by its ten stone chairs ever since, waiting for the eleventh guest. It is very patient, for a rock.',
  guardian_8: 'The Night-Wing Monarch stays up every night to write down what everybody dreams. Nobody ever asked what she dreams. She has not slept in years, so she could not say.',
  guardian_9: 'The Magma Drake lives at the top of the volcano and is very bad at visitors. He has not had one in a hundred years and has forgotten how. He tries.',
  guardian_10: 'General Iron-Claw holds the Highland Fortress and every collar in the jungle. He was Meeca\'s grandfather once, before he was the General. He still keeps a chair.',
};

export const loreFor = (id: string): string => CREATURE_LORE[id] ?? '';
