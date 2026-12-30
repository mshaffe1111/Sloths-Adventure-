# 9-6 Ash Fields (ENG-W9HEAT), Wed 12-30

Branch `t-eng-w7face`, hash: see the last section. To play: `python3 tools/testlink/build.py --toy w96p` (painted; the switch, top left, opens it at any place) or the game itself, stage 9-6. Rule: src/game/mudCoat.ts. Piece: src/game/pieces/coatPiece.ts. Level: src/game/direct/level96.ts. Paint: ART-W6 (src/game/coatPaint.ts).

**Wet mud is a coat. The little ones grab it, the big ones ask for it, and to stay beside somebody with it IS giving. Who has it sleeps, and is a step.**

## What I do not trust, worst first
1. The sloppy child, Normal, on the last level (with 'behind him'), seed 5: 232 s upright, 262 sideways, one quiet of 17 s in place 3; other tests ran beside it, so it may be a little slow. The lead accepts a few seconds over 4:00.
2. A very halting thumb (it stands 6 tenths of every second) that wanders on past both thieves of 'the third one' and then turns back loses a heart.
3. Easy has not been played on the page since Tuesday: by its tests, and by DIRECT-53 on Easy before the last changes.
4. Nobody has heard the call or the sniff, and nobody has played it on a real phone.
5. A big sleeper's back throws him a little higher than the ground does. No picture shows it.

## The lead's six orders of 12:31 PM
| # | order | how it is now | how it is checked |
|---|---|---|---|
| 1 | the mum calls, and stays | he runs off without having been lifted: one sigh, she looks at him, and her paws go up at that moment, not up to 2.6 s later. She calls again after 5 s at the soonest. She waits there for ever, and the picture keeps her in it up to 385 px off (upright is 440 wide) | test "he runs off from who would lift him"; pictures upright and sideways |
| 2 | a cat takes the mud from behind too | the reach is as long as his picture: whoever touches it in mud has been noticed, left or right. Without mud he bumps no further than before | test "from either side" |
| 3 | the hot tiles of place 11 | the edge of the pool is cool ground for 65 px more, on the side he comes back to; the first hot tile after the pool is that much later | played; the heat rule's own tests |
| 4 | the pointing arm | ART-W6: it grows out of the far shoulder, from behind the cheek; the face stays clear | pictures |
| 5 | "+100" never on his face | it starts 104 px over his feet when he picks something at his own place | test: all the petals of the level; without the change it fails at 44 px |
| 6 | trousers in the roll and on the climb | ART-W6: they stay on through the somersault both ways, up the tail, and on his back after a bump. In mud his face is clean and a thin light line runs round him | pictures |
| | the cloud at the door | it drifts back as he nears the door, so its top is seen | pictures |

## Wednesday: DIRECT-53's cold read (YES, on Easy) and the lead's play
| what | how it is now | how it is checked |
|---|---|---|
| the ground was missing in the first pictures, in the real game too | 9-6's own ground picture comes last, and the squares painted before it counted as done: one was redone a frame. Now all in view are painted in the first frame after it is in (protoArt.ts, for every level) | groundSeams.test.ts, red without it (5 of 8 squares); the real game, 4x slower, pictures 0.3 s late, the ground 4 s late: whole from the first frame, both ways up |
| the ledge missed from a sleeper's back, 13 to 33 s in one place | a slow swipe hops lower: every big sleeper lies 106 high (it was 98), the pile's top one 104 (96), as high as one hop still reaches; a hop off a big one goes a little higher | tests: one hop gets on to each; no ledge without a sleeper; the slow swipe; the plays |
| a cat asleep in the wrong place helps nobody | he sniffs, his head comes up, one eye opens; after 5 s of waiting Dot says "He would wake for mud."; after 9 s he goes to the wall by himself | test: a thumb that stops too early on purpose, both settings, who then fetches mud and who only stands there; pictures |
| narrow hot strips pressed into teeth | cut out of the pattern where two columns meet best, never pressed under 0.74 | test over every strip; pictures of every edge, upright |
| flowers cut off straight | the base's cure (lipGap) holds for the ash ground | pictures of every edge, upright |
| the mum | as she calls all of her is in the picture, then back | test; pictures |
| one robber less on Easy | the one in place 6: he cost a child 25 s there, now 16 | test |
| mud behind the robber of place 6 | who was robbed ran 730 px back and 730 on | the law test |

## Wednesday afternoon (DIRECT-53's second read, REL-52's read, the lead)
- **Robbed where both thieves must have him:** the mud in his fur keeps him cool 3 s, till he stands on cool ground. Tests: a halting thumb gets out of every such field unhurt (red without it); who never had a coat has none of it; it carries nobody over another field.
- **The ground, second half:** World 9's open rock waits for two pictures. One function answers for who draws and for who keeps (groundSheetIn). Test: both orders, the second failing twice, given up before.
- **One place more, 'behind him':** the sure hand was home in 119.6 s, two minutes are the least. Now 126 s without a page on Normal, 127 on Easy; on the page 132 and 133 s, 0 hearts. The child's hand needs 7 s for it.
- Dot speaks after 3.5 s, he gets up after 10; her joke is said on the floor of 'all of it'; nothing of a cut bloom at hot ground; the one on the shelf notices him from all of it.

## The dead end behind the coat, and how it is tested now
**What it was:** place 14 ('all of it'). The big one hands his coat on to the tired little one and follows whoever has mud. A quick hand ran on to the wall in a new coat while she was still handing the first one on. She only sees 440 px; he stood at the wall 700 px away, she never came, and nothing ever happened again.
**Why my test had not found it:** its hands all wait, or turn round after a while. None ran to the wall and stayed there.
**Now:**
- She comes to the end of her way to whoever waits there in her coat, however far off he is; and if she lies asleep in the wrong place she gets up for it.
- The law test ("from every state of every place he gets on") has a second hand, 'hops': it runs to the wall, pushes there and hops, and never turns back by itself. 804 starts for each setting: every place, everybody awake, each one alone asleep at both ends of his way and in the middle, all asleep, with a coat and without, from three points, both hands.
- A start fails after 45 s, or when nothing at all has happened for 15 s. The longest is 23 s, the longest quiet 8.2 s.
- A test of its own for her: "he runs ahead to the end of her way".
**What it still does not test:** two or more of them half way through something at the same moment. Only whole plays go through that.

## The places, each a new question
| | question | what is new |
|---|---|---|
| 1 give | will you stay with him? | a shy big one under a ledge |
| 2 keep it | can you keep it? | a greedy little one on the way: hop |
| 3 to whom | who gets it? | two big ones: over the shelf, or low and long |
| 4 where | where does he lie down? | he follows the coat |
| 5 let them | what if they have it? | the robbers are the stairs |
| 6 past a robber | two things at once | lead him, and hop |
| 7 two friends | where must he lie to help his friend? | one below, one on the shelf; both are seen from below before the first coat is spent |
| 8 up to him | how do you give it to somebody up there? | hold it up; his tail comes down; mud up the tail |
| 9 upstairs | the same, over a hot stretch | mud up the tail, past the heat, to the next big one |
| 10 for somebody else | who needs it more? | the tired little one; then the big one lifts Pokey |
| 11 the third one | is one step enough? | two robbers on hot tiles are the stairs |
| 12 behind him | the mud lies behind him: who comes to whom? | past the one who wants it; he comes after it and is the step |
| 13 for him | the tired one is far, over the hot tiles, past a robber | the coat is what crosses the heat |
| 14 all of it | | robbers, one who follows and has a tired one |
| 15 the end | | the paw, mud for him, a cloud |

## Hearts (the lead, 12:02 PM)
Normal: with the coat a bump costs the coat; without it a bump or a burn costs a heart. Easy: no hearts are lost. Two hearts lie on the way (place 7 and place 13). The flags give none back.

## Finger on the page, 390x844 and 844x390
Wednesday, dff16e61e2, the sloppy child on Normal (the lead's four seeds; theirs was 301 s with seed 5):
| seed | upright | sideways | hearts lost | longest quiet |
|---|---|---|---|---|
| 5 | 231 s | 254 s | 2 and 4 | 10.7 and 12.5 s |
| 2 | 237 s | 226 s | 3 and 4 | 12.1 and 9.2 s |
| 3 | 244 s | 253 s | 3 and 1 | 8.7 and 15.5 s |
| 11 | 237 s | 250 s | 3 and 3 | 9.3 and 9.6 s |

On 1fc00d8769 (Tue 12-29), every hand both ways up. After it only the cloud at the door was drawn behind the frame (e4e2986f48).
| hand | upright | sideways | hearts lost |
|---|---|---|---|
| sure | 125 s | 127 s | 0 and 0 |
| ordinary, 0.10 s late | 189 s | 193 s | 0 and 0 |
| ordinary, sloppy | 190 s | 199 s | 0 and 0 |
| impatient, sloppy | 159 s | 174 s | 0 and 0 |
| child, first | 233 s | 231 s | 0 and 0 |
| child, second | 228 s | 240 s | 2 and 3 |
| blind | stuck at 2231 of 15530 after 90 s | the same | 0 and 0 |
| child, sloppy, on Easy | 249 s | 261 s | 0 and 0 |

## Where the ordinary hand's time goes (0.10 s late, mean of six plays without a page: 187 s; the sure hand 120 s)
| place | sure | ordinary | more |
|---|---|---|---|
| 6 past a robber | 10 | 23 | 13 |
| 9 upstairs | 6 | 19 | 13 |
| 12 behind him | the mud lies behind him: who comes to whom? | past the one who wants it; he comes after it and is the step |
| 13 for him | 6 | 16 | 10 |
| 3 to whom | 6 | 13 | 7 |
| 2 keep it | 6 | 12 | 6 |
| 10 for somebody else | 6 | 11 | 5 |
| the other nine together | 80 | 93 | 13 |

It is not one place. The three slowest are the three where a greedy one sits between the mud and who needs it: he is robbed there and goes back once. That is the lesson itself, so nothing was shortened.

## Checked, and not
On the hash of the last commit of the level (a6976b4b6e): its own tests 81 of 81, handMadePace 9-6 both settings, types; pictures of the new place both ways up. On 7c90fc1964, before the new place: shipped build, chunk check, draw check 9-6, clip check. NOT: the whole list of tests in one go by me (77 of 555 files on 7c90fc1964; nothing of 9-6 red but its pace, cured since), a real phone, sound.
