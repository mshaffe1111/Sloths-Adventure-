# ENG-W9FIRE: 9-4, The Drake's Doorstep, in gray (Fri 12-25)

Base f4ea3b3b5d093c174d96db1c55388dc966ad3fb5, branch t-eng-w9fire. Pages: `python3 tools/testlink/build.py --toy w94` (its switch has the slow coal alone, too), `--toy coal`.
Nobody has played it with a real thumb. "Played" below means a scripted finger sending real touches to the built page, or a bot.

## What it is, 71 to 88 s
1 a low coal: hop, the lamp behind him goes on, the road ahead is lit · 2 a high one: duck · 3 the warm look: stand still · 4 THE TURN: a wick that ends high up; from the floor the coals go under it and it sways, up on the stone they come high ·
5 it is quiet, the light in the dark hops twice; he hops twice, TWO come, as far apart as his hops; each lights a lamp · 6 the look and a high one: duck is both · 7 five in a row · 8 the doormat and the slow coal, six times, the last three beside him.

## The pieces
| Piece | Files (src/game) | For whom |
|---|---|---|
| **FIRE ALONG A LINE** (shared) | `fireLine.ts` rules, `pieces/firePiece.ts` (`Fires.send` for other pieces), row `Beat.fires`; `side: -1` runs along a branch's underside | 9-3, 9-10 |
| **THE SLOW COAL** (shared) | `tapCoal.ts`, `pieces/tapCoalPiece.ts`, row `Beat.tapCoals` | 9-10 |
| The lamp road | `lampRoad.ts`, `pieces/lampRoadPiece.ts`, row `Beat.lampRoad` | 9-4 |
| The warm look | `gaze.ts`, `pieces/gazePiece.ts`, row `Beat.gazes`. Its hot ground is ENG-W9HEAT's | 9-4, 9-9 |
| Gray fire, sparks | `emberArt.ts` | World 9's sketches |
| Bots, search player | `tools/inspect/fireSkill.ts` (one hook in firsttimer.ts), `realReach.ts` REACH_FIRE | |
| The level | `direct/level94.ts` (moves into direct/world9.ts when that is there) | |

## Second round (the lead's three orders for the coal, and the real heat)
| Order | What it does now | Measured |
|---|---|---|
| a rally quickens | everything the coal does takes less time, from the second touch out of the air to the fourth; let one settle, or belt it, and it is slow again (`tapCoal.ts paceOf`) | touch to touch 1.87, 1.63, 1.33, 1.10 s; Easy 1.90, 1.73, 1.60, 1.40 |
| upright it never leaves the picture | the dark it comes from is 290 px off; far off it is small, and waits there glowing; the first one waits till the view is open | out of the picture 0.0 s in every play since, both ways up |
| a sniff of its own | the air that swells before the ocelot's third "beaten" take falls, 0.29 s of it, and nothing of the fall (`sfxRec.ts` 'sniff', new `RecCall.first`) | chosen by its spectrum; NOBODY HAS HEARD IT YET |
| ENG-W9HEAT's heat under the look | bcbdfd7f8e0246aeb03d5fb5e6b6ce5bbaff906f merged; my stand-in is gone. Going on under the look for two seconds sits him down on Normal, never on Easy; standing still he is let go before he is hot | rule test |

Also: never one coal too many (one used to come after him down the road when the lamp was lit already); a swing that is live stays live, however fast he taps.

## Third round (the lead's five rulings, and one fault of mine)
| Ruling | What it does now |
|---|---|
| 1 the end of the light is no wall | he puts a foot into the dark, steps back with his arms up (his painted step-back), and looks over his shoulder; the next times only the look. Only how he is DRAWN: any other wish of the thumb, or a coal that is near, ends it at once |
| 2 the high wick | the light ends before the stone; one coal goes under the wick, it sways and stays cold, and only then the light shows the stone (`LampStand.edges`) |
| 3 two, because he hopped twice | a light rests in the dark; he hops, it hops once; he hops again, it hops twice, then two coals come. One comes by itself after 1.6 s, the next 0.7 s after the last (at 2.5 s a still thumb lay 5.3 to 5.6 s; the 4 s rule wins) |
| 4 the five move him | after each lamp the light ends 46 px further on |
| 5 WELCOME, GO AWAY | as it was |
| nobody is held for ever (mine) | after three hits at a stand the next coal leaps over him and lights his lamp |

## Checked, by me, on this hash's code
| What | Result |
|---|---|
| tsc | 0 errors |
| fireLine, tapCoal, sfxRec, pieceSounds, ciTests tests | 40 pass, 0 fail |
| lampRoadReach.test (search player, bots, planted faults) | 4 pass, 0 fail |
| Built page by one finger, three thumbs, both ways up | Normal 6 of 6 on this very code, 73 to 83 s, longest still thumb 3.4 s; hearts lost 0 to 2 of 5, ONCE 4 (the thumb that never stops, sideways). Easy: late 2 of 2 on this very code, 90 s, 3.9 s; child and never-stops 4 of 4 just before the last trim of the quiet stand. The slow coal out of the picture 0.0 s |
| Five bots, seeds 1-5, just before the last trim of the quiet stand | 45 of 45 at the door, 77 to 132 s |
| generalitycheck | PASS |

**Not checked:** the full suite; the lock over all stages; drawcheck; clipcheck; a real phone; the sniff by ear.

## Found on the way
- **A slower coal is HARDER to hop on the spot:** it is longer under him. At rolling.ts's Easy pace (0.8) a flick of 0.1 s had 4 steps of 30 to be right in. So Easy here is a longer glow and a bump, nearly the same pace. rolling.ts on Easy may have the same fault; not looked at.
- A quick flick down lifts before the coal is there. Once he has ducked for one, he stays down till it is over him.
- `PieceHost.view.w` is world px already. Dividing by the zoom again put a light out of the picture upright.

## Learned
A frame a piece asks for (`PieceHost.frame`) needs `wide`, or upright the engine opens the view for a landing he must not see yet. A wall test proves nothing where the engine's own walls catch him: test what the rule decides.

# 9-3 EMBER CANOPY, the first half (gray sketch)
Page: `python3 tools/testlink/build.py --toy w93`. The rule: `src/game/emberBranch.ts`; the piece: `pieces/emberBranchPiece.ts`; the level: `direct/level93.ts`; a marked branch is clawRoot.ts's, with `tap`.

| Beat | What it asks |
|---|---|
| 1 one ember | the leaves bend, a glow, it rolls along the top; leaves lie low over him, so a hop does not clear it. He taps: he is under the branch |
| 2 below as well | on top, below, on top |
| 3 the fork | up: he hops to the higher branch, or runs off the end and hangs under it; from below, thumb down: the lower one. Petals on both |
| 4 the stump | across the top of black bark; under it a spark comes. He waits a moment on bark that ticks |
| 5 the hard place | over, under, over, over, under |
| 6 the pot | a small flame drips in the doorway; he stands still, holds the pot up: hiss |

An ember blackens the bark it rolls over. Black bark holds him 0.7 s (Easy 1.0), ticks, and falls; he drops into his claws, no heart gone. Put back, the bark is whole.

## Checked, by me, on this code
| What | Result |
|---|---|
| tsc; generalitycheck; toy smoke | 0 errors; PASS; boots clean |
| emberBranch.test (tap and flick, each side safe from the other's ember, bark, fork, pot, sounds counted, three thumbs, search player, bots, two planted faults) | 9 pass, 0 fail |
| fireLine, tapCoal, sfxRec, pieceSounds, ciTests; lampRoadReach (9-4) | 40 pass; 4 pass |
| World 6, since clawRoot.ts and the engine's claw step changed: clawRoot, clawRootCost, clawRootPlay, theV, heldUp, flowerReach, directLevel 62, 66, 67, 68, 69 | all pass |
| Built page by one finger, both ways up, last code | Normal: late and child 35 to 37 s, no heart lost, longest still thumb 2.7 s; never stops 64 and 67 s, FOUR hearts of five lost both times. Easy: 36 to 37 s, never stops 66 to 69 s, no heart lost |
| Five bots, seeds 1-8 on 9-3; 1-3 on 9-4 | 72 of 72, 35 to 91 s; 27 of 27 |

(Late's two Normal plays were on the build just before the cracks were redrawn and the flame hung lower.)

**Not checked:** the full suite; the lock over all stages; drawcheck; clipcheck; a real phone; no person has played it.

## Found on the way
- **He could walk over the whole level.** The search player hopped onto the leaves and strolled along the top, over every ember and the stump. The leaves are now deeper than a double hop.
- **A flick would have rolled him under.** The phone throws a tap as the finger lands and takes it back when it turns out a flick. On a branch the tap now waits until it is certain (test 2).
- **A loop at the fork.** Whoever fell just past the end was taken back into his claws there. Not where another branch lies right under him.
- The glowing cracks in the bark were drawn as a row of > > >: arrows. One long crack now.

## Learned
A roof he must not hop is a floor he can walk on: ask the search player before believing it. A bot with an older skill for the same thing (here World 6's roots) plays that one, and the new skill is never run: change the new one and see that the numbers move.

# 9-4, the cold read's nine rulings (work in progress, Fri 12-25, 5:51 PM ET; code 464c2811e)
Page: `--toy w94` gray, `--toy w94p` in ART-W6's paint (4a2bd05c4 is merged in; it plays on the new layout, I looked at it once, sideways).

| Ruling | State | What it does now |
|---|---|---|
| 1 a real throw | IN | a tap whose flight goes by over the bowl puts it in, the first one too: hop and hit it on the way up. At the top of the hop from far off it flies over; close under the lamp it knocks on the bowl, and the lamp swings. About two of three hits out of a hop go in. From the ground, settled, never before the sixth |
| 2 the picture stays | IN | till the lamp burns and 0.4 s more |
| 3 two cords | IN | from the ground the long cord burns, and its petal comes to him; from the block the short one, and that opens the way. Who lights the way first has left the petal |
| 4 the light from above | OUT of the level | taken out. gaze.ts and its piece are still there, used by no level: delete, or keep for another? |
| 5 the foot in the dark | NOT NEW | it was already in the version they read, and they saw "a wall". So it does not read: open |
| 6 all five lit | IN | upright too, together, for 1.2 s before the light goes on |
| 7 the little coal | IN | out of the bowl, after him, waits when he waits; he looks back at it once; it lies down on the mat |
| 8 they do what he did | IN | at the second lamp: nothing flies; he hops, the light hops; he ducks, it ducks; each thing he did hangs in the dark as a small coal, low or high; then they come in his order, as far apart. The five are his too: what he does there, or, if he does nothing, the last five things he did |
| 9 a breath, and both ways the same | IN | nothing sets off while he is getting up on the block; up there 0.8 s more. Upright a coal comes out nearer and glows longer: the same 1.8 s from first glow to the light's end |

The stretch from the block to the slow coal: 7 coals at the most, was 9.

## Checked, by me, on 464c2811e
| What | Result |
|---|---|
| tsc | 0 errors |
| tapCoal; fireLine, sfxRec, pieceSounds, ciTests; lampRoadReach | 10; 38; 4 pass, 0 fail |
| ... of it: a hand that hops and ducks at random | 8 hands at each of the two places, both settings: each got its own things back, in order, within 0.12 s |
| Built page, Normal | child both ways, late sideways, never-stops upright: 66 to 76 s, no heart lost, longest still thumb 3.9 s |

On the build before (its last road 90 px longer): Normal 6 of 6 and Easy 4 of 4 won, one heart lost once by the child's thumb upright; bots 36 of 36, 68 to 117 s; emberBranch 9 pass; generalitycheck PASS.

**Not checked:** Easy, and two of the six Normal plays, on this very build; the petal's way to him seen on the page (tested headless only); the notes the light answers with, by ear; the full suite, the lock, drawcheck, clipcheck, a real phone.

## Tomorrow
1. 9-4: ruling 5; look at the petal and the knock on the bowl on the page; ART-W6 to look at w94p again (the hanging coals, the little one and the petal lamp are not painted); "the dark gets hills" (the lead, 5:18 PM): I don't know yet what is meant, ask.
2. 9-3's second half, the lead's four: no four hearts lost by the never-stopping thumb (after two in a row the next one comes late enough to be seen); black bark seen to fall once, right at the start, where it costs nothing; name whom he grows fond of BEFORE laying it; sideways the lava in the picture while he is on top.

## Learned
`git fetch --depth=N` of a commit my own branch is built on cuts this clone's history there, and the toy build then says main's release is missing. The release was not missing. Fetch such a commit without `--depth`.

# 9-3's second half in gray, and 9-4 whole (Sat 12-26, 2:20 PM ET)
Pages: `--toy w93`, `--toy w94` (gray), `--toy w94p` (ART-W6's paint). Pictures: 93-5 to 93-8, 94-10 to 94-13. The beats of 9-4: `reference/design/v2/w9-4-beats.md`.

## 9-3, the second half: the branch has knees
Whom he grows fond of, and the answer: **the stick insect with a leaf on its head. He rides it, and after the hiss it comes down over the last fire, its face at his edge, looks at him, and is the way to the door.** Nothing to do for it, nothing to lose.
6. The next branch hangs by six legs. Over or under each ember as before; one that runs past him to its tail tickles it, it giggles, takes a step with him on it, and opens its eyes a bit wider. One that has him goes out on him: no heart, only no step. 7. A longer one, with the leaf: five steps. 8. The flame, the pot, the hiss, and who comes.

| The lead's four | What it does now |
|---|---|
| no four hearts lost by the never-stopping thumb | after two in a row the next one glows 0.6 s longer; after three one stays away; with two hearts left (those on their way counted) none is sent. Embers on the insects take none at all |
| black bark is seen to fall once where it costs nothing | the first piece falls by itself as he comes to the first branch |
| named before it is laid | the insect, above |
| sideways the lava is in the picture | yes, on every branch and insect |

Found by looking, and mended: two insects with a leaf in one picture sideways (the one he rode climbs into its leaves behind him first now); upright its head was out of the picture as it came (it comes face first, and the flame hangs nearer the edge).

| 9-3, by me, on this build | Result |
|---|---|
| tsc; generalitycheck; smoke of w93 and w94 | 0 errors; PASS; clean |
| stickInsect, emberBranch | 8, 10 pass |
| World 6, whose roots I touched: clawRoot, clawRootCost, clawRootPlay; theV; heldUp, 62, 66, 67, 68, 69; flowerReach | all pass, before the last changes, which touch only the insect, the embers and the level file |
| Built page | child 64.0 s upright, 63.6 s sideways, no heart lost, longest still thumb 3.3 s; late Easy 64.1 s |
| ... never-stops, on this build | 110.2 s upright, 116.6 s sideways, three hearts of five lost both times |
| ... of the build before (the flame 180 px further from the edge) | late 60.8 and 60.9 s; Easy child 65.2, late 62.9; Normal never-stops 115 and 116 s |
| Bots, all five | 18 of 18 on this build, 36 of 36 on the one before; hits only for the middle bot on Normal, 1 to 3 in a set |

It is **1:04 long**: as a full level it has to grow to 2:00.

## 9-4 whole
2:03 for the child's thumb on Normal, both ways up (122.9 and 122.7 s on this build, one heart lost once). All nine built plays won on 4f0cb362b: late 2:16, Easy 2:09 to 2:21, never-stops 3:19 to 4:01. Since then only the night's edge changed: the hard line in the hills is gone.

## Not checked
Full suite, lock, drawcheck, clipcheck, chunkcheck, artcheck; a real phone; any sound by ear; w94p played whole. 9-3 and 9-4 are in no world's list yet. The never-stopping thumb lies still up to 8.3 s in 9-4, held right against the edge of the dark.

## Learned
A creature a child should know again must be the only one of its kind in the picture, and its face must be in the picture as it arrives, upright too. A thumb on the built page loses more than the same thumb headless (4 hearts against 2): a mercy is counted there.

# 9-4 in paint, ready for a page (Sat 12-26, 3:00 PM ET)
Page: `--toy w94p`. ART-W6's abaaea33e is merged in; the night has their red-brown and my long soft fade over the hills. Pictures 94-14, 94-15.

**The one who never dodges** was the level, not the paint: 199 s on Normal and 241 s on Easy without it. Now the next coal leaps over him after two misses at a lamp, not three; who was helped so at two lamps running is helped after one, till he does one himself; the light that goes first shows its thing twice, not three times; a coal that lit nothing no longer flies far off before the next comes. At the very first lamp it stays three: a hit costs nothing there, and the child's thumb learns the hop on the third.

**Found by the draw check, mine, mended:** in paint, sideways, the first picture threw if it was drawn before anything had moved (the height of the dark was no number yet), and every picture after it stood askew for the rest of the level. The toy page moves first, so no play there showed it; the real game would have. `fireDraw.test.ts` draws all my pieces on 9-3, 9-4 and 9-4 in paint, from the first picture to the door, on a canvas that minds a number that is none; planted fault caught.
**And:** at the five lamps, sideways, 53 pictures a frame were shrunk more than 2.5 times (32 are allowed). Small lamps are drawn from a copy of the sheet half as big: 12.

| 9-4 in paint, by me, on this build | Result |
|---|---|
| tsc; generalitycheck; artcheck | 0 errors; PASS; PASS |
| fireLine, tapCoal, pieceSounds, ciTests; fireDraw | 41; 2 pass |
| drawcheck, ten places, one at each lamp and the mat, both ways up | PASS: at most 6.8 screens drawn a frame (7.5 allowed), 245 pictures (400) |
| Bots, all five, Normal and Easy; the search player (lampRoadReach) | 18 of 18, 132 to 202 s, one hit; 4 pass |
| Built page | see the table below |

Built page, both ways up:
| Thumb | Normal, upright / sideways | Easy, upright / sideways |
|---|---|---|
| child's | 122.9 / 124.0 s | 125.5 / 128.6 s |
| late | 135.5 / 135.5 s * | 141.3 s * / 141.2 s |
| never dodges | 159.2 / 158.0 s | 168.1 s * / 169.2 s |

\* on 922a68b50, before the two mends in the drawing; the rules are the same. One heart lost in all: the child's thumb sideways on Normal, at x 4310, both times. Longest still thumb 3.9 s for the child's and the late one; the one who never dodges holds right against the edge of the dark up to 8.0 s.
One of the plays on 922a68b50 (child, upright, Easy) ended without a word; played again twice, and once on this build, it won.

The draw check sets him down where every lamp before him is cold and counts a black picture: a PASS there says nothing. With `PERF_BOOT=/tools/engine/lampsboot.ts` the lamps behind him burn; `PERF_SPOT_AT` names the places.

**Not checked:** a real phone; sounds by ear; the full suite, the lock, clipcheck, chunkcheck. 9-4 is in no world's list yet (`direct/world9.ts`).

## Learned
A picture may be drawn before the first step: no number a piece draws with may start as none. And look at what a check measured before believing its PASS: 0.02 screens a frame was the whole story.

# 9-3 whole, in gray (Sat 12-26, 4:10 PM ET)
Page: `--toy w93`. Pictures 93-9 to 93-12. The two things only it can do (the lead's yes, 3:07 PM):

| Beat | What happens |
|---|---|
| 6 it has knees | five steps on the first one, no leaf |
| 7 it shares its leaf | sparks rain out of high leaves; it opens its leaf over the end of its back, and there he is dry (or hanging under it). First the rain alone, then with an ember from below: over, and under the leaf. A spark that has him costs the step, no heart |
| 8 he goes first | the next branch burns: hat pulled down, eyes shut, it shivers and stays. He goes alone. Past the first ember, it creeps after him and stays close; when he goes under, it pulls itself up |
| 9 it dares | on the ground beyond it climbs over his head to the front, lies down, and carries him on |
| 10 who comes | the pot, the hiss, and it comes down face first over the last fire |

The answer: it comes for him as he went first for it. No word anywhere.

Set back, he keeps every step he has had with it: it takes them again by itself, 0.22 s each. Its legs have knees, and feet with two toes that hold the leaves.
**Quiet help:** two misses, and it goes by itself; who has missed often, after one, and now and then a step for nothing. The never-dodging thumb was 203 s on Normal, now 177 to 190.

| By me | Result |
|---|---|
| Child's thumb, Normal | 121.3 s upright, 120.5 s sideways, no heart lost |
| ... the build before (only the picture at the fright differs) | late 117 s both ways; Easy child 127.9, late 125.7; never-dodging 177.2 and 179.8 on Normal (3 hearts of 5 lost), Easy sideways 182.3 (none) |
| Easy, never dodges, upright, this build | 190.3 s, no heart lost: ten seconds over three minutes |
| Longest still thumb | 3.7 s |
| Bots, all five, both settings | 16 of 16; the child bot 204 s on Normal |
| stickInsect, emberBranch, fireDraw, clawRoot, pieceSounds, ciTests, lampRoadReach, fireLine, tapCoal | all pass; the search player gets through with no trap |
| tsc; generalitycheck; smoke | 0; PASS; OK |

**What a child may not see:** why it is afraid (nothing says it but the burning branch before it). Embers fly past it while it creeps, and it only lifts itself when he hangs.
**Not checked:** a cold reader; drawcheck (it is gray); a real phone; sounds by ear; the full suite, the lock. x 4310 in 9-4: a child sees that coal glow 2.1 s and fly 1.6 s; left as it is.

## Learned
Helping only after a fail does not shorten a level for who fails half the time by luck: count misses, not failed steps. And a creature that follows him has to be followed by the picture upright: 120 px behind him it was simply not there.

# 9-4, second pass and READ-2's finds (Sun 12-27, 5:45 PM ET): 718291048, `--toy w94p`
Main's last release (World 8, e99c7d561) is merged in. Newer than Matt's page (959360f3a). The beats: `reference/design/v2/w9-4-beats.md`. Pictures 94-16 to 94-20.

| Asked | What a player meets |
|---|---|
| Harder than World 8, by what it teaches (the lead) | the dark comes up behind him and they come from both sides (the turn); a longer run; the stair under fire; his own five from both sides |
| The copying lamps are seen to answer him (the lead, READ-2) | his first hop or duck is answered alone, big and at once; that light hangs there, grows, and is what flies. If he stands, or two came to nothing, Dot: "It does what you do! Hop. Now duck." |
| The turn never plays itself (READ-2; the lead's strict rule) | one leaps over him for two hits, then they count anew. On Normal its bowl flares and goes out, and he is asked again; on Easy it counts, never two in a row. More than three hearts lost there: each glows half a second longer |
| Nothing flies through him (READ-2) | help goes up early, over his highest hop, and stays over his head wherever he is, at every lamp |
| The coal says what it wants | the first lies down at his foot, he bends and looks at it; five seconds without a tap, and Dot: "Tap to hit it back!" (a tap is the punch, a flick the kick) |
| The last arena is quicker | 3 to 4 s from lamp to lamp |

Built page, by touch, once, on this hash; 12 of 12 through the door:
| Thumb | Normal, upright / sideways | Easy, upright / sideways |
|---|---|---|
| child | 138.2 / 140.5 s, 0 / 1 heart | 142.5 / 142.4 s, none |
| late | 150.6 / 154.8 s, 0 / 1 heart | 151.6 / 151.9 s, none |
| never stops | 174.0 / 174.5 s, none | 191.3 / 190.9 s, none |

Still thumb over 4 s: 4.4 s at the door (doors wait for a touch since World 8's release), and the never-stopping one, 9.9 to 11.0 s, holding right against the dark at x 4408.

**A slow hand that tries, in the turn** (acts at the earliest 0.5 s after the fire is out of the dark, one in three wrong; 60 tries each, headless): Normal 1.9 hearts sideways, 1.1 upright; more than three in 7 and 4 of 60, at most 10 and 6; Easy none. Always through, in about 30 s. Half a second late alone costs nothing. This hand cannot show whether the longer glow helps: it guesses wrong as often with more time.

| Also | Result |
|---|---|
| Bots, all five, both settings, two seeds | 18 of 18, 146 to 229 s |
| fireLine, tapCoal, fireDraw, lampRoadReach, stickInsect, emberBranch, clawRoot, pieceSounds, ciTests | 92 pass |
| drawcheck at 11 places, both ways up (`lampsboot.ts`) | PASS: 6.66 screens (7.5), 241 pictures (400) |
| tsc; generalitycheck; artcheck; smoke | 0; PASS; PASS; OK |
| Planted faults: help lights everything as before; help flies as low as before | both caught |

**Looked at:** stills of the child's thumb, Normal, the whole level both ways up; by script the help over his hop (on 4822d0fbf, same rule), his look at the coal, Dot's two lines.
**Not checked:** a person's hand; a real phone; sounds by ear; Easy and the late thumb by eye; clipcheck, chunkcheck; not in `direct/world9.ts`.
**Still wants paint (ART-W6):** the Drake's eyes and claw, the lanterns by the way, the black claws in the sky at the start, the cut smoke.
**What a child may not see:** that a fire flying high over him is help.

## Learned
Help that is never counted back to none is an autoplay: every "nobody is held for ever" rule wants a test with a thumb that does nothing. And help that leaps over him has to know where he is, not where he stood.

# 9-4: the first one only bumps (Sun 12-27, 5:48 PM ET): da4b355d7
Till a lamp burns at the three copying lamps, a fire there bumps him and takes no heart; after that it does, as everywhere on Normal (tested both ways). Child's thumb, built page, sideways, Normal: 139.2 s, no heart. The twelve plays above are of 718291048; nothing else differs.

# 9-4 READY FOR WORLD 9'S LIST: for the lead's yes, NOT JOINED (Sun 12-27)
The pattern is World 8's (c8b2223fa, 8-3 in its place). The words are proposals; the old ones tell another level (hide from a Drake who says "Visitor" and "Intruder").

| Where | Now | Proposed |
|---|---|---|
| Name (`stagePlan.ts`) | The Drake's Doorstep | stays |
| Start card | stealth: 'First he says, "Visitor." Then he says, "Intruder." Stay out of sight.' | sprint: "Low one, hop! High one, duck!" |
| "This stage: ..." (`end`) | none | "light your own way to the door" |
| Map word (a `W9_MAP`, as World 8's) | none | "Lamplight", icon `sparkle` |
| Clock | the kind's own | none (`untimed`): he waits for whoever throws |
| Third star (`LampRoadPiece.star`, to build) | none | all seven lanterns lit on the run: each he lets by lights one. Skill, seen as it happens, no counter wanted |
| Medals | none of its own on any level of this kind | none |
| Pokey's journal (`pokeyJournal.ts`) | "He said visitor, then he said intruder. I stayed out of sight and tried to be the first one." | "Somebody threw hot coals at me until every lamp was lit. The mat says WELCOME. It also says GO AWAY." |
| Page after the level (`stageClue.ts`) | "A Doormat": "A doormat at the edge of the lava. WELCOME, it says, and then, smaller, GO AWAY." | stays: it is this level's end already |
| Dot's line at the start (`wayside.ts` 9, stage 4; `dotLinesData.ts` way.9-4) | "When he says "Visitor," don't answer. ..." | out, as in 8-8: the level says its own |
| Dot's two in the level (`WORDS_94`; to add to `dotLinesData.ts`) | | "It does what you do! Hop. Now duck." and "Tap to hit it back!", each only when he is lost |
| Sky (`stageBackdrops.ts`) | none for 9-4 | `w9night`, as its toy 9-55 has now |
| Finds | World 9's five lie in 9-2, 9-3, 9-5, 9-6 and 9-8 | none here |

**What the join is:** `LEVEL_94_REAL` (id '9-4', `level94PaintLayout`) in level94.ts; its two lines in `direct/world9.ts`; the rows above; `levelSeeds.ts` stays 0; a directLevel94.test.ts in 8-3's manner (it is the painted one and nothing else, its sky and card, its star, no clock); then levels, zones and petals tests, which read every joined level and may ask for a line of their own.
**Must be there first:** ART-W6's paint (the Drake's eyes and claw, the lanterns by the way); clipcheck and chunkcheck with its pictures in the game. The world's order: 9-1 to 9-3 are not joined either, so the old 9-3 would lead into it.

# 9-3, measured before anything is built (Sun 12-27)
Headless, on da4b355d7 (9-3 is as at fa474f8d0). Bots on Normal, one run each: kid 121 s and expert 130 s, no hit; middle 138 s, one hit.
Tapping blindly, whatever comes, on Normal: over the first insect in 14 to 18 s (a child's thumb that reads: 11 s), over the one with the leaf in 32 to 37 s (22 s), never a heart. A thumb that does nothing: near its tail it is bumped back to the rock; further up its back it WAS carried across for nothing (this line first said it never was; stickInsect.test.ts had known better).
The embers of beats 5 and 8 come 220 to 280 px apart from first to last: about one a second, never two close together. `level93Layout` does not read its setting: Normal is laid as Easy is.

# 9-3 on Normal: the lead's 5, 1 and 2, in gray (Sun 12-27, 6:21 PM ET): 6b8067ff1, `--toy w93`
| | Normal | Easy |
|---|---|---|
| The stick insects | the first miss at a step only bumps him; the second in a row costs a heart, and it takes that ONE step, eyes shut, not laughing; the next step asks him again | as before: nothing costs a heart, who misses often is helped sooner |
| A tap that does him no good (into the way of the next one, or with nothing coming) | answered at once: it pulls itself up, squints, a low note | the same |
| Embers in twos (beats 5 and 8) | one of each side alone first, then over and at once under, the other way round, and in beat 8 last of all three | one at a time, laid as before |

Pictures 93-13, 93-14. Each has its test; planted (help costs nothing; no tap is ever wrong): both caught.

Built page, by touch, Normal: child 123.1 s upright, 120.8 sideways; late 120.9 and 121.0; no heart lost. Easy: child 128.4 and 129.2 s; never-stopping, sideways, 177.5 s; no heart lost. Longest still thumb 3.7 s.
**Blind tapping no longer crosses Normal:** upright it lost a life on the first insect and was put back to the flag; there my test thumb stood till the end, for it never lifts, and after a fall the engine waits for a new touch.
**The slow, careless hand** (turns at the earliest a quarter of a second after a sure one would, one in three wrong; 14 tries, headless, hearts given back each time): Normal 10.0 hearts over the whole level: 2.5 in beats 1 to 4, 1.5 in beat 5, 0.7 on the first insect, 1.6 on the one with the leaf, 2.2 where he goes first, 1.4 on its second ride. Easy none. 14 of 14 to the door on both.
**The search player** had never got to the door on Easy (nobody had asked it): where an insect went across, or dared, while it was still trying its ways, it did not know he could get off there. Mended in realReach.ts; both settings are tested now, no trap.

**Not reached yet:** the level is 2:01 for a sure hand, the lead wants 2:10 to 2:40: points 3, 4 or 6 have to bring it. The mercy on the branches (with two hearts left no ember comes) is as it was, on Normal too.
**Not checked:** a cold reader; a real phone; sounds by ear; drawcheck (it is gray); the whole test list on this hash.

## Learned
A number I give must say where it was measured from: "is not carried" was true 90 px up its back and false at 150.

# 9-3: the mercy, and point 3 (Sun 12-27, 6:38 PM ET)
**afc9d9ea0, what READ-2 reads:** on Normal no ember stays away; with two hearts left each glows half a second longer. Easy as it was. Child's thumb, built page, Normal: 120.7 s upright, 121.0 sideways, no heart. The careless hand's hearts there (20 tries, 11.1 in all): first ember 0.3, below too 1.3, fork 0.6, stump 0.3, twos 1.9, first insect 0.8, the leaf 1.6, he goes first 2.6, its second ride 1.6.

**Point 3, held back from the reader, on its own commit after it: WHERE DO I WAIT** (picture 93-15). After the insect's second ride, a branch with a stump half way. One ember comes out of the stump and burns out before it is at him: near the stump the bark is black, further back it is pale. Then from below two, out of one place, one second apart. He has to let both by before he can go under the stump: about 2.5 s; black bark holds 0.7, and its three pieces 2.1. So he waits on the pale bark. Beyond the stump, over and at once under. On Easy one comes from below, and the last two come apart.

| | Result |
|---|---|
| Child's thumb, built page, Normal | 139.8 s upright, 140.0 s sideways, no heart lost: in the lead's 2:10 to 2:40 |
| Headless, late and child, Normal / Easy | 133, 134 / 139, 140 s, no heart |
| Careless hand there | 1.4 hearts (most 3); Easy none; 14 of 14 to the door on both |
| emberBranch, stickInsect; the search player on both settings | 12, 14 pass; through, no trap |
| Planted: an ember that comes again when he steps back | caught (that WAS so at first: stepping back called them again, for ever) |

**Seen, not mended:** upright the stump is out of the picture while he waits on the pale bark; the glow stands at the picture's edge.

# 9-4 after READ-2's READY: two cures and the star (Sun 12-27, 6:46 PM ET): 88bd5f34a, `--toy w94p`
| | What it is now | Test |
|---|---|---|
| No bump puts him out of a stand | once begun, a stand reaches 460 px back from where it begins, and 130 down off its step; the dark does not lift. A hop counts as his from 0.2 s after a bump (was 0.5: a child who hopped again at once was not answered) | bumped again and again from every place, 24 px apart, at each stand where he is free to stand anywhere (not the block, the cords, the stair; the turn holds him on both sides), both settings: never 3 s without an answer, and the lamps burn |
| The slow coal is never behind the post | it comes down and rests 36 px before it at the least, on his near side | from 90 px before the post to 50 beyond it: a tap sends it by the lamp |
| Third star | all seven lanterns on the run (`LampRoadPiece.star`); one that has him leaves its lantern dark, its petal in it | a hand that answers 0.15 to 0.4 s ahead lights all seven in one run, both settings; the child's thumb does on Easy, on Normal it misses the fifth |

The star does nothing till 9-4 is joined. The card after the level when a star is missing (`WORDS_94.less`, for `stageClue.ts`): "Seven Lanterns": "Seven lanterns by the road, a flower in each. It flies to whoever lights it." It is shown also when only hearts cost him the star, so it says nothing that would not be true then.

Child's thumb, built page, Normal: 142.1 s upright (one heart, at the stair), 139.8 s sideways (one, in the turn). fireLine 37, tapCoal + fireDraw + fonts 16 pass; tsc 0; generalitycheck PASS. Looked at both cured places, both ways up, set down by script.

# 9-3: he sank through whole wood, and could hang at an end for ever (Sun 12-27, 7:00 PM ET)
**For READ-2: e72dc8902** (`--toy w93`): afc9d9ea0 with these two cures and nothing else. Point 3 stays held back; the tip of the branch has it, with the same cures.
1. **READ-2's find:** at x 1500 and 4460 two branches stood 46 px apart inside one trunk that is drawn whole. Every join is 20 px or less now, rock to branch too: he walks, runs and stops on it, both ways, both settings. The fork stays open: there the branches part, and it is seen.
2. **Found by a bot on the way:** where a branch ends at rock and its last piece had turned black and fallen, he came up on nothing and could hang there for ever (beats 5 and 8, in afc9d9ea0 too). The last piece, where the branch grows into its trunk, never turns black now.
**No live level has it:** the ember branch (emberBranch.ts) and the lengths of the branches (level93.ts) are 9-3's alone.
Both tested; planted: the last piece may turn black: caught. Child's thumb, built page, Normal, on e72dc8902: 122.8 s upright, 122.4 sideways, no heart. The search player tries a stump up to five times now, each time at another moment: on Easy it always met the same ember.
The bots read black bark since b14cc7397; with point 3 (e6f70f268) only the thumbs did: my omission.

(The times of day in the headings above were guesses of mine, up to half an hour ahead; set right from the commits.)

# 9-4: the end card with the star's line, seen (Sun 12-27, 7:04 PM ET)
In the game itself (dev server, the painted 9-4 by its toy's number, the card's text and `untimed` put in for the look only, not committed), the engine's own win, he was put at the door by script: all seven lanterns lit: three stars and "A Doormat"; one dark: the third star dark and "Seven Lanterns: Seven lanterns by the road, a flower in each. It flies to whoever lights it." Upright (390 x 844) and sideways (844 x 390) looked at, picture 94-21: nothing is cut off, no button is pushed out. At 667 x 375 only the text was read, not the picture.
The card counts the five flowers that lie on the ground, never the lanterns' seven.
**For the join:** besides the list above, `untimed` (else the third star is for the clock) and the second text on '9-4' in stageClue.ts; stageClue.test.ts names the levels that have one (8-1, 8-6) and wants 9-4 beside them.

# 9-3 after READ-2's NOT YET: everything the lead ordered, one hash (Sun 12-27, 7:32 PM ET): 6bc160e61, `--toy w93`
(The game is as at 4b9cb1b46; the two after it teach only the test thumbs and bots.) Pictures 93-16 to 93-19.

| Order | What a player meets |
|---|---|
| It is afraid FOR ITSELF, seen before the first ride | he comes upon it alone: a spark falls on its back, it jumps with wide eyes, a small burnt mark stays and smokes, it draws in its legs and hides its face. He steps on: it holds still and peeps. Upright its face is in the picture |
| On the rides | each fire he lets by leaves the same mark on IT, on that side, and it winces. The leaf opens over its face first, then over him. The rain over, or across, it shakes itself, the marks are gone, it looks at him |
| Black bark on the second road, with the insect behind him | a stump half way, black near it, pale further back; from below two a second apart (Easy: one, and black holds 1 s, not 0.7). It backs away with him, waits, and climbs over the stump after him |
| x 4540 to 5700 | Normal: a pair, a pair the other way round, three. Easy as it was |
| Easy, no ride plays itself | it takes no step for him: it waits, the next one glows longer, it asks again. Hands off, standing or hanging: 0 or 1 step of 5, 13, 10. A child's thumb does 4, 11 and 9 deeds. Its second road: the first ember comes again till he has let it by |
| Ride three, one new thing | twice the leaf is held over its tail end, for him alone, and it hides its face: he runs over. 10 steps, not 12; three rounds with "under the leaf" where he knows it became two |
| The last coal | he may walk to the very brink; the pot comes out wherever he stands from 150 px before the flame to there, and the flame leans over to him. Holding right only: from the brink to the way on in under 5 s, and he stays there till somebody lies across |
| The knots | in e72dc8902 already; READ-2: 12 of 12 and 7 of 7 stay on top |

| Built page, by touch | Normal, upright / sideways | Easy, upright / sideways |
|---|---|---|
| child | 131.1 / 132.1 s, no heart | 137.2 / 137.7 s, none |
| late | 128.2 / 128.2 s, no heart | 135.6 / 136.5 s, none |

(The late thumb lost two hearts each way on Normal at the first try, at the first stump: it walked back to bark an ember was just about to burn. It sees the ember roll now. The level was not changed for it.)
**Found on the way, mine, mended:** hopping off the brink his claws caught the insect that hides in the leaves, and he hung in the air for good; and at the hiss the brink let him go a second before anything lay there. Both are tested.
**Careless hand** (one in three wrong, 14 tries, hearts given back): Normal 10.4 in all: he goes first 2.4, the pairs 1.8, the leaf 1.5, its second ride and the first stump 1.1 each, below too 1.0, 0.6 or less elsewhere. Easy none. 14 of 14 on both.
**Bots**, all five, one seed: 9 of 9, 128 to 204 s. **Search player:** both settings, no trap. emberBranch 15, stickInsect + clawRoot 28 pass; tsc 0; generalitycheck PASS.
**Still so on Normal:** ride one goes across hands off, for two or three hearts (the paid help, as ruled for point 5).
**Not checked:** a cold reader; a real phone; sounds by ear; drawcheck (gray); late and Easy by eye (their numbers only); the whole test list on this hash; ciTests (it needs the full tree).

# 9-3: ride one asks him on Normal too (Sun 12-27, 7:51 PM ET): ec4c6b8c9, `--toy w93`
| The lead, 7:35 PM | What a player meets |
|---|---|
| No ride anywhere plays itself | the insect takes no step for him, on either setting. Hands off, standing or hanging, all three rides, both settings: 0 or 1 step, however long he stands there |
| Two hearts lost on one ride, then only bumps | Normal, one step: the first miss a bump, the second and third a heart each, then bumps only. It waits, the next one glows 0.7 s longer, then 1.3 s, and it asks again. Counted for each of the three rides by itself |
| (mine) Dot says it once | two misses at one step, and it was an ember: "Tap! Over it, or under it!", the level's own words. Not in the rain, where no tap helps. Picture 93-20 |

**Found on the way, mended, in the engine:** an ember that costs a heart and has him HALFWAY ROUND a branch made him let go. Mostly his claws had it again at once; near the end of a branch with his thumb pushing on he fell in the lava: a life for one ember. Now he comes round to where his tap was taking him. Only on branches a tap turns him on: 9-3 has the only ones. Tested at every moment of a turn, up and down, on branch and insect, thumb on and off; without the cure the test fails.

| Built page, by touch | Normal, upright / sideways | Easy, upright / sideways |
|---|---|---|
| child | 130.6 / 129.6 s, no heart | 136.7 / 136.0 s, none |
| late | 128.1 / 128.0 s, no heart | 134.8 / 134.2 s, none |

**Careless hand** (one in three wrong, 14 tries, hearts given back): Normal 9.1 hearts, no ride over two; Easy none; 14 of 14 on both. **Bots** 9 of 9, one seed. **Search player** both settings, no trap. stickInsect 18, and emberBranch, clawRoot, fireLine, tapCoal, fireDraw, fonts 106 pass; tsc 0; generalitycheck PASS.
**The paint list for ART-W6:** `reference/design/v2/w9-3-paint.md`.
**The whole test list** on da4b355d7 (before 9-3's changes) did NOT end: stopped at its two hours, after 4705 ok and two not ok: the doormat's font (mended in e4643455e) and R-165.312 (known, marked TODO).
**Not checked:** a cold reader; a real phone; sounds by ear; drawcheck (gray); the whole test list and ciTests on this hash.

# 9-3: the draw check (Sun 12-27, 8:01 PM ET)
PASS, in gray, q0, 12 places each way: 3.56 screens upright, 3.93 sideways (limit 7.5); 69 / 124 pictures (400), 611 / 517 fills and strokes (1800), no gradient, shadow, readback or clip.
My first run passed too and said little: the check pins him in the air, and the insects waited for him, no rain, no leaf, no ember on any ride. `tools/engine/canopyboot.ts` sets the insect to its step and lets it rain; I looked at the counted pictures. Painted, it has to be run again.

# 9-3: the insect in the shape of its test picture (Sun 12-27, 8:19 PM ET)
The lead on ART-W6's test picture (94bab4257): head 62 x 55, three pairs of legs, in fear it sinks and draws its head back; what Pokey stands on stays where it is.
- `src/game/stickPose.ts`: one table with ART-W6's own numbers (hips, knees, feet, calm and in fear); it says where thigh, shin, foot and head are at any moment. The gray is drawn from it, and the paint can stamp its parts in the same places.
- It walks three feet at a time; a foot that has hold does not slide, to the pixel, and three at least always have hold. Creeping, climbing over the stump and over his head too.
- Fear: 13 px lower (a third of its thickness), knees folded, head 8 px back and 8 down. It is up again before he is on it: under 2 px as he steps on, 0 while he rides, hanging too. Tested in the real engine, both settings.
- Nothing he can stand on, no time and no rule changed. Built page, child, Normal: upright 129.2 s, sideways 129.5 s, no heart. stickPose 3, stickInsect 18 pass; tsc 0. Pictures 93-21, 93-22.
- **For the paint:** under the high leaves (250 px) a shin is about twice as long as in the test picture: two ends and a middle that repeats. Its knees go up with the leaves (`POSE.share`).
- Not checked again: late and Easy by touch, the bots, the draw check (a few lines more a leg).

# 9-3 after READ-2's READY FOR PAINT: the lead's three, and the insect for ART-W6 (Sun 12-27, 8:52 PM ET)
| Order (8:18 PM) | What a player meets |
|---|---|
| Flags: no more than 2,300 px apart, a lost life about 30 s | Three columns of rock stand between the branches of the first road, each with a flag: x 1465, 3573, 4490. Two of the later flags moved a little (9760, 12040: they were 2,330 apart). Widest gap 2,280. Lost anywhere (16 places, both settings, set back by the engine): he is back there after 16 s at most, 10 or less nearly everywhere |
| Why no flag on a branch | A flag may not stand on one, a rule of the claw roots: Down at a flag means something else. So the columns |
| Why the check was not red | It asked only levels that stand in their own place; 9-3 is still a toy. `WHOLE_TOYS` (threadFixtureStage.ts) names the whole levels that wait: levels.test.ts asks them the same now, both settings, and that each flag stands on a floor. **It found 9-4 too: 2,720 px on the run.** 9-4 has a flag at 6620 now; set back on the run he is there again after 4 s |
| One mistake costs one heart | for 1.5 s after a hit no ember of the branches touches him, he blinks as long, and the black bark under him neither ticks nor falls |
| Easy's first road asks at three more places | one ember on each of three branches sits where it comes out till he has let it by. Holding right he stops 150 px before it, is bumped for nothing every two and a half seconds, and does not get past; one tap, and he is. After three misses in a row Dot says once "Tap! Over it, or under it!" |

**Found on the way, mended:** put back in the middle of a branch, an ember that had set off long before came at him from 130 px; it counts as gone by now. Jumping short off the upper way of the fork he fell between the step and the new column: the step goes up to it (100 jumps tried, none ends in the lava). My first Easy ember stopped him so near that nobody who waits for it to move got by (8 of 14 careless tries stuck): 150 px, not 46; 14 of 14 now.

**For ART-W6:** `stickPose.ts` has their measures (hips, feet, thigh and shin, head); in fear it sinks 24 px. `StickInsectPiece.look(i, host)` gives all of it for one frame (`StickLook`): body, six feet and knees, head, face, where it looks, fear, leaf and how far open, wind, marks, shiver. `hangs`: the boughs, their middle and both ends; where the leaves leave off (x 9726 to 10214) a bare one slants on, for there it walked on air. The first insect has no leaf and hides its face without one. Gray draws the bough before the legs.

| Built page, by touch | Normal, upright / sideways | Easy, upright / sideways |
|---|---|---|
| child | 130.7 / 129.8 s, no heart | 137.4 / 136.0 s, none |
| late | 128.8 s, none / 129.0 s, one heart | 134.5 s, none / 134.7 s before the last change of Easy |

**Careless hand** (one in three wrong, 14 tries, hearts given back): Normal 9.3 hearts, 14 of 14; Easy none, 14 of 14. **Bots:** Normal kid, adult, child, middle pass; Easy kid, child, middle pass on this hash. **Search player:** both settings, no trap; it knows the ember that sits, and planted without the flip it stays before it. Tests: emberBranch 18, stickInsect 18, stickPose 4, and fireLine, tapCoal, clawRoot, fireDraw, fonts, toyNumbers; tsc 0; generalitycheck PASS.
**Not checked:** a cold reader on this one; a real phone; sounds by ear; the draw check with the boughs; 9-4's page by touch with its new flag (headless only: 143 to 152 s, all four through).

# 9-4 against every rule of a level in its place; one hash for Matt's page, and the join as a patch (Sun 12-27, 9:24 PM ET): 36332ea3d, `--toy w94p`
Laid into World 9's list in a trial copy, 657 of 665 tests passed. The eight reds, each with its root:

| Red | Root | Cure |
|---|---|---|
| no flag for 2,720 px | the rule never read levels on a toy (cured in 804b37d36) | a flag at 6620 on the run |
| over 4 s with nothing to do, Normal and Easy | real: between stands 4 and 5, after 5, before the five and after them, 3.9 to 6.2 s: the last lamp burns, 1.6 s till the way opens, then a plain walk | four stones to hop, each another width (140, 80, 44, 110 px). 8 runs a setting, none over 4 s now |
| 4,620 px without a petal | the run's petals lie in its lanterns, and are not counted | four more: on two of the stones, on the step up, by the new flag; none where a low coal rolls as he comes |
| the ground ends inside the first 1,300 px | the first pit, x 960 to 1070 | it is a dip, 50 px deep; the hop and its petal stay (the lead's yes) |
| the sky | no measure of contrast: a table of which level has which sky | named (in the patch). No two neighbours share one, as it asks |
| the map word, the zones | tables that knew no hand-laid level of World 9 | World 9 is held to World 8's own rule for map words; the lamp road counts as World 9's kind, built and in reach, planted three ways |

**The join:** `reference/qa-reports/ENG-W9FIRE/9-4-join.patch`, on this hash: `git apply` it. 14 files: the two lines in world9.ts, card, map word, end card, journal, Dot's lines, sky, directLevel94.test.ts and the tables above. **NOT joined:** the lead's word, ART-W6's last pieces, clipcheck and chunkcheck first.

| Built page, by touch | upright | sideways |
|---|---|---|
| child, Normal | 136.2 s, no heart | 140.8 s, no heart |
| late, Normal | 155.4 s, no heart | 152.5 s, no heart |

Longest still thumb 4.0 s, at the door, as the light runs to it. Bots 9 of 9, one seed (150 to 230 s). With the patch: handMadePace, petals, safeStart, fireLine, tapCoal, lampRoadReach, fireDraw, directLevel94 132 pass; levels, zones, stageBackdrops 64 pass (before the stones got their widths). Picture 94-22.
**Not checked:** Easy by touch on this hash; a cold reader; the draw check with stones and petals; a real phone. **For ART-W6:** the stones are pale against the black rock and hard to see before the red.

# The last hash of the day: 9-4's hollow stones, 9-3 in its second paint, on release 0.10.29 (Sun 12-27, 10:29 PM ET): 4faaa6e21, with the toy pages' pictures d1f32c53f
**9-4.** The four stones on the ways are tables of black rock (140, 80, 64, 110 px; the 44 px one was too narrow for an opening). A low coal rolls through between the far legs and the near ones and is seen all the way (94-24, 94-25). The two stones by the wicks, where none passes, are whole.
- The rule, by numbers: `coalWays` (lampRoad.ts) is every stretch a low coal can take, from every stand, from both sides, and on the run; no way goes through a whole stone or any other rock. Planted: the four whole again, each is named; a rock at x 700, named.
- The same, as played (lampRoadReach.test.ts): the bots play the level, both settings, and no low coal the light shows is ever inside a rock. It found one stretch my list had missed (stand 8, over lower ground; no rock there); the list has it now.
- In the full dark past the light, at stand 7, a coal starts inside the step at x 7900. Neither rock nor coal can be seen there but for the glow.
- No time changed. The end is shorter: longest still thumb 3.8 s, was 4.0; I aimed at 3.5 and did not get there.

**9-3.** ART-W6's c4bd72050 and their three lines for the warning (firePiece.ts). In 763286f23 before it, mine: into the lava with a splash; a hole wherever an ember comes out; no flag at the door; no oval under embers below (93-26).

**Merged with main, 4b212821e:** it came while I worked and the page builder refuses a tree without it. Five files where both sides had added a line, both kept; the strips' first rows measured again by their own tool.
**Found by main's new page check:** both painted pages had empty pixels for the shells in the banks and the burst (the lead's page of 36332ea3d too: made from the same list). On the list now; the check passes on both pages.

| Built page, by touch | upright | sideways |
|---|---|---|
| 9-4 child, Normal | 141.0 s, no heart | 141.7 s, one heart (x 7657, a high one while in the air: as before) |
| 9-4 late, Normal | 152.9 s, no heart | 153.6 s, no heart |
| 9-3 child, Normal | 130.4 s, no heart | 130.5 s, no heart |
| 9-3 late, Easy | 135.5 s, no heart | 135.1 s, no heart |

Bots 9 of 9 on each, one seed. Draw check, painted: 9-4 PASS, most 6.66 screens of 7.5; 9-3 PASS. Tests: fireLine, tapCoal, fireDraw, lampRoadReach, emberBranch, stickInsect, stickPose, clawRootPlay, heatGround, stripInk, levels, stageBackdrops, safeStart, monarch and ciTests, no red (ciTests was red once: my working copy had no .github; run again with it, 5 pass). tsc 0, generalitycheck and artcheck PASS.
**The joined tree on 6a97c5c77** (9-4 in World 9's list, trial copy): 206 tests, vite build, chunkcheck, artcheck, clipcheck PASS (46 known).
**The whole test list** on a1a8516ae: part 1 of 3, 3,520 pass, no red; part 2 stopped at its time limit with 578 pass and no red so far; part 3 never ran.
**Rough, seen and not cured:** at the edge of the light a table's near legs are half see-through, so for a frame or two a coal shows through a leg. Cure: a black shape of the leg under it.
**Not checked:** 9-4 on Easy and 9-3 late on Normal by touch on this hash; a cold reader; a real phone; sounds by ear; the whole test list.

# 9-3 answers the thumb at once (Mon 12-28, 2:35 PM ET), on 7f2af748e
Matt on his phone: "it's not reactive enough... when I try to get under the branch when it's on top, it doesn't allow me to get down there in time. And vice versa."
**He was right, and it was measured.** A swipe down on top did nothing at all (6 of 6), nor did a tap that slid 25 px, nor a tap just after steering. A tap of 0.12 s left him in the fire's reach until 0.34 to 0.38 s after it began: the turn only began as the thumb rose, took 0.4 s, and he counted as on the old side to its end.

**Now** (branches that turn on a tap only; World 6's live claw as it was):
- a swipe down on top is under, a swipe up from under is on top: after a dozen px, no hold, and from a steering thumb without lifting it, which goes on steering;
- the turn takes 0.17 s, quickest at its start; from its first step no fire touches him, and a press on the glass counts already;
- a press up to 0.1 s after the ember wins (Easy 0.15);
- a second thumb turns him as it lands; if it goes on into a flick, the flick's way is the one that counts;
- a press during a turn is kept, one that slides up to 30 px is a tap, one just after a steering thumb rose is a tap.

Middle of six real touches on the built page, ms from the thumb's landing to "the fire cannot touch him"; range over top, under, upright and sideways. From the first frame he moves he is also safe now; before, 0.17 to 0.2 s lay between.

| the thumb | before | now |
|---|---|---|
| tap 0.07 s | 299 to 326 | 117 to 136 |
| tap 0.12 s | 337 to 380 | 163 to 173 |
| tap 0.2 s | 416 to 463 | 255 to 260 |
| tap 0.12 s that slides 25 px | nothing | 109 to 176 |
| swipe down, on top | nothing | 49 to 50 |
| swipe up, from under | 382 | 65 |
| swipe by the steering thumb | nothing (top), 382 to 395 (under) | 84 to 99 |
| second thumb while the first steers | 341 to 357 | 47 to 57 |
| tap 30 ms after steering | nothing | 149 to 157 |

The goal was 50 ms after the gesture is known. It stands 42 to 66 ms after; 24 to 49 of those are this machine handing the touch to the page. Every line, before and after: `93-touch-before.txt`, `93-touch-after.txt` (`node tools/testlink/branchtime.mjs w93p n=6`). The swing, step by step: 93-29.

**Hands for good** (`tools/difficulty/glassHand.ts`, `fireHands.ts`): each goes through the game's own reading of a finger, as a quick tap (0.12 s), a slow one (0.2 s) or a swipe. New: `matt`, who starts 0.35 s after he sees the ember in the picture and never by its glow.

| Built page, by touch, Normal | upright | sideways |
|---|---|---|
| matt, swiping | 121.7 s, no heart | 121.9 s, no heart |
| matt, slow taps | 132.8 s, one heart (x 13,541: it came out 0.6 s before it was at him) | 128.0 s, no heart |
| child | 125.3 s, no heart | 124.9 s, no heart |

Without a page: matt, child and late, each quick, slow and swiping, Normal and Easy: all at the door, no heart. The same matt on the old engine: four hearts by x 4,398.
**Does it still ask something?** A sure hand loses nothing. A child who misses one tap in five loses 3.3 hearts over the level, one in three 7.5; tapping blindly is hit about as often as before. The embers stay as they are.
**Checks:** 307 tests, no red (touch, input, swing, claw, fire, levels, new branchThumb.test.ts with 8); fire bots 9 of 9, one seed; tsc 0; generalitycheck PASS.  Page w93p GREEN.
**Not checked:** a real phone; Easy by touch on this hash; the whole test list; the draw check (nothing new is drawn).

# 9-4: down is as quick as up, and the stair no longer lights itself (Mon 12-28, 3:23 PM ET), on ca736faa8
READ-2 pressed in time and was hit; the lead: "cure it before he does".
**The root, in touchGestures.ts:** a pull on the right half is judged only as the thumb LIFTS, and there it says "duck" and "no duck" in one breath: no step of the game ever saw him down. The left half and a steering thumb want 42 and 61 px. And who had ducked and let go was held down only if he did not steer.
**Now** (`src/game/pullThumb.ts`; only where a lamp road is): 14 px down is a pull, from any finger, on either half, also from a thumb that has long lain still; 18 px from one that runs him. A pull is a whole answer: he goes down in that very step, stays till the coal is over him (from its first glow on, up to 2.4 s before), gets up by himself, or by a hop at once, also with the same thumb. Who runs, runs on. A thumb that lies where it pulled keeps him down as before. A coal at his head waits up to 0.1 s (Easy 0.15) for a finger that has just landed or is on its way down: the same rule as in 9-3.
**For the whole game:** one condition, `ask` in engine.ts step (`quickDown` of a piece). Take it away and it counts wherever he stands or falls. Not on vines, ropes, branches and in water: they read down their own way, and their part is still to be done.

Real touches on the built page, a high coal at his head so many ms after the thumb lands: does it save him? Normal, two tries each, both ways up. Before: `94-duck-before.txt`; after, Easy too: `94-duck-after.txt` (`node tools/testlink/ducktime.mjs w94p`).

| the pull | before | now | he is down after (ms, middle, upright and sideways) |
|---|---|---|---|
| right, 26, 30 or 40 px, lifted at once | never | at 500, 300, 200, 150 and 100 ms | 40 px 81 and 114, 26 px 112 and 142 |
| right, 40 px, held 0.4 s | never | all | 79 and 113 |
| right, 60 px, lifted at once | never | all | 80 |
| right, 60 px in 0.3 s / in 0.5 s | from 300 / from 500 ms | all | 115 and 146 / 181 |
| left, 26 or 40 px | never | all | 40 px 105 to 114, 26 px 146 |
| left, 60 px, lifted at once | from 200 ms | all | 81 and 90 |
| second thumb, 26, 40 or 60 px, the first steers | never | all | 83 to 113 |
| second thumb, 90 px, lifted at once | never (up again too soon) | all | 77 and 79 |
| the steering thumb itself, 40 px | never | all | 101 and 94 |
| it lay still 0.7 s, then 44 px in 0.03 s | not measured | all | right 44 and 45, left 77 and 79 |
| it lay still 0.7 s, then 44 px in 0.35 s | not measured | at 500, 300, 200; not at 150 and 100 | 176 and 179 |

"Within 0.1 s": 14 px into a quick pull it takes 40 to 60 ms more, some 30 to 50 of them this machine's. The first 15 px the browser keeps to itself. So a quick pull of 26 px shows 0.11 to 0.15 s after the thumb lands, one of 40 px 0.08 to 0.11, not always 0.1; the coal waits for it.
**Easy, one try each:** the same but for two slow ones: 60 px in 0.5 s was hit once at 200 ms, 44 px in 0.35 s from a resting thumb at 150 and 100.
**The hop is untouched** (ms): saves from 150 to 200 on, not at 100. It is now the less forgiving of the two.

**The stair on Normal:** after two hits EVERY coal leapt over him and lit a lamp, and the count never began again; and a coal that went through him while he blinked lit one too. Now help is one that leaps, for one lamp, and then it counts from none; one that goes through him only makes the bowl flare. Who only stands there has a lamp for each two hearts, as at every other place.

| Built page, by touch, only pulls of 28 to 40 px | upright | sideways |
|---|---|---|
| late, slow pulls, Normal | 153.7 s, no heart | 154.9 s, no heart |
| child, pulling with the running thumb, Normal | 137.9 s, no heart | 138.8 s, no heart |
| child, quick pulls, Easy | 141.9 s, no heart | 142.8 s, no heart; longest still thumb 4.0 s (x 4333) |

**Still asks something:** a child who misses one answer in three loses 11 hearts. Before the cure, one who only pulls and lets go never got to the door.
**Checks:** 356 tests, no red (touch, input, thumbs, swing, claw, fire, coal, sticks, sounds, help) and pullThumb.test.ts with 10; tsc 0; generalitycheck PASS; page w94p GREEN. **The page check found one:** his leaf, when he glides, was missing on w94p; it is on the list now.
**Not checked:** a real phone; how often a real thumb pulls without meaning to (no recorded fingers here); the whole test list; the draw check (nothing new is drawn).

# 9-3 after READ-1's cold read: she is fair, both roads, press and hold, ground and find; 9-4: the hop's wait (Mon 12-28, 4:36 PM ET), on 9edd1be42
READ-1 lost all three lives upright at ca736faa8. What they fell from was what the level had taught before.

| What the lead asked | Now | Where it is checked |
|---|---|---|
| 1. A held right thumb runs him off her head | Her head, her tail and the rock's edge stop him; he walks on only where something is under his next step. What hits him there cannot carry him off either. A flick takes him off as ever | stickInsect.test HER HEAD STOPS HIM, planted |
| 2. Upright one cannot see what she walks to | All of her and 120 px before her head are in the picture wherever he stands, until he is off her; with it the rock when she is there | emberSeen.test WHEREVER HE STANDS, both ways up, 24 places |
| 3. x 12,258, the rock's edge | stops him till she lies there | the same test |
| 4. The fork | hanging at the end, one pull down or only going on puts him on the lower branch; running on top, right alone, on the higher. Over the fire no pull lets go of a branch any more | branchThumb.test THE FORK |
| 5. x 3,501, the step before the pillar | a tap is a hop up it, a flick too | THE STEP BEFORE THE PILLAR |
| 6. Press and hold | 0.2 s still on the glass and he turns, once, without the lift, WHEN AN EMBER COMES at him within 1.1 s; else it is a tap when it lifts (up to 1.5 s) | PRESSED AND HELD |
| READ-2's slow tap | an ember that is at him waits for a thumb that has landed and may yet be a tap, 0.25 s; on Easy too; one that rests or steers saves nothing | THE PRESS WINS |
| 7. A sign before she wakes | every 1.5 s an eye opens and a foot shifts | stickPose.test |
| 7b. The end words over her legs | they stand on the far side of the door (the level is 200 px longer there) | seen on the page |
| None is at him less than 0.9 s after it is first seen | see below | emberSeen.test, planted |

**Press and hold, why only when one comes.** A thumb put down to steer that lies still first, 30 tries each, then slides at 250 px/s:

| It lies still | turned him by mistake, if always | if only when one comes, nothing coming | ... one coming |
|---|---|---|---|
| 0 and 0.1 s | 0 of 30 | 0 of 30 | 0 of 30 |
| 0.15 s | 11 of 30 | 0 of 30 | 11 of 30 |
| 0.2, 0.3 and 0.45 s | 30 of 30 | 0 of 30 | 30 of 30 |

With one coming he has to turn anyway.

**Seen in time.** Before, the ember itself was in the picture 0.33 to 0.8 s before it was at him. Now, over the whole level, both ways up, both settings, three hands: its first glow 0.9 s or more, itself out 0.7 s or more. Upright, itself inside the picture is 0.5 s at the least: he runs at it, and the picture shows no further; its glow stands at the picture's edge till then. How: who runs at one has it come out sooner; her embers come from further off and a little slower (225 px/s, was 262). The ember that came with no glow (x 8756) comes on the second ride only. The first ride asks one thing after the other: five taps, was four.
**The hint for few hearts was none:** the longer glow only brought the ember out nearer to who ran at it. Now it sets off that much sooner.

**Ground, find, petals:** low ground under the whole first branch, up to its column, 1,356 px from where he starts. The snail lies on the lower way of the fork. Eight petals more. The check that asks where he can get to (levelCheck.ts) knows her ride as a way on: all layouts of 9-3 are whole (REL-52's point 1).

**9-4.** The hop waits as the duck does: a low coal that is at him waits up to 0.1 s (Easy 0.15) for a thumb that has just landed. Real touches, 40 px up in 0.12 s: the first thumb now saves at 100 and 60 ms too (before: from 150 or 200 on), both ways up. The second thumb beside a steering one saves at 100, upright at 150 too; sideways it was hit once in two tries at 150, and at 60 both ways up.
**Found on the way:** the running thumb that flicks him up and slides home again was read as a pull, 43 times in one run, and he landed ducked. Now that counts only when a high one is on its way to him.
**A steering thumb that drifts 18 px down, about once in 1.5 s, a whole run:** in 0.17 s or slower it ducks him by mistake 1 time (child) and 4 (late) in 35 s of steering; in 0.1 s 22 and 24 times, but so fast it is a pull.
**A child who misses one answer in three,** five runs each: 9-4 Normal 5 to 11 hearts, one or two lives (counted by hearts, set back where he was); 9-3 Normal 5 to 7 hearts, one life; Easy none.
**The moves sent again:** none was lost. My player asked "has the page seen it?" too soon, counting from the stroke's first move while its last was still on its way, so it said so once for each pull. It asks now after the last move. Final build, two runs with 23 and more pulls: not one sent again, every pull answered.
**The black bar at the start: not found.** I saw it once too, in 9-3, in the first second, three plays at once. The game's own canvas was clean in 248 first frames, the machine slowed six times, and 286 single screenshots had none. Nothing changed for it.

| Built page, by touch, Normal | upright | sideways |
|---|---|---|
| 9-3 stubborn (right held for ever; the other thumb taps, blindly too when he gets no further for 0.8 s), quick taps | 124.6 s, 3 hearts, no life | 122.2 s, 3 hearts, no life |
| ... slow taps | 134.9 s, 6 hearts: one life, never by walking off | 137.2 s, one life too, as far as his log goes |
| 9-3 matt, slow taps (final build) | 132.1 s, no heart | 132.8 s, no heart |
| 9-3 child | 130.2 s, no heart | 129.8 s, no heart |
| 9-3 late | 128.6 s, no heart | 128.8 s, no heart |
| 9-4 child, quick (final build) | 142.4 s, one heart (the stair) | 143.8 s, two hearts (x 4333, the stair) |
| 9-4 late, slow pulls | 150.3 s, no heart | 150.9 s, no heart |
| 9-4 child, Easy | 141.3 s, no heart | 141.2 s, no heart; longest still thumb 4.0 s |

9-3 child and late were played one build earlier (since then: 200 px behind the door, the end words, the flame that drips sooner).

**Checks:** 416 tests, no red; tsc 0; generalitycheck; both pages GREEN.
**In their real places** (`w9-join.patch`, on this hash; it takes the place of 9-4-join.patch): safeStart, heldUp, petals, finds, handMadePace (both levels, eight seeds, both settings), wayside, mapWord, stageClue, helpVoice, directLevel94 and the level check over all layouts: no red. Four red, all REL-52's lists: the sky w9leaf (stageBackdrops), 9-3's kind (zones, two tests), and levels.test "vine-swing stages really have swing vines" counts more than five levels of that kind, and 9-3 is one no longer.
**For the lead's eye:** wayside, Dot on the rock after his first ride: "That branch blinked. I'm a bird. I know branches." The snail's hint: "Ember Canopy. He took the low branch. Hot feet!" (it said he stays on the ground).
**The end of 9-3 was empty** in one run of eight (5.4 s): he waited up to 2.4 s for a drop. Now it falls half a second after his pot is up.
**Not checked:** a real phone; Easy by touch in 9-3 on this hash; the whole test list, the lock and the draw check (next).

# 9-3 and 9-4, the lead's four points and READ-2's two small ones (Mon 12-28, 5:30 PM ET), on 29f0e7bcc

**1. Upright, the ember itself in the picture 0.7 s and more, everywhere.** Before, 18 throwers came short upright (0.50 to 0.67 s): x 860, 2430, 2650, 3260 (two), 4130, 4410, 5340, 5510, 5850, 5950, 6100, 6102, 8998 (hers), 10912, 11380, 11936, 11960 and 12100. The view was moved, not the throwers: upright the picture now holds 400 px before him and 50 behind him on the branches (it was 30 on either side, plus what the phone's width gave), so Pokey is about 18 % smaller there, and 150 px before her head on the insect (was 120). Now the least is 0.70 s: three phone sizes, four hands, quick and slow taps, both settings. emberSeen.test.ts holds 0.68 s.

**2. The stubborn slow hand upright in 9-3, Normal.** His six hearts fell at x 8596, 8932, 11381, 13120, 13128 and 13688: at most two at one place, but nothing between them to get one back. Two cures: she holds up her leaf after he has been hit twice at one step (was three), and a heart lies at x 9960, between the two rides.

| Built page, by touch, Normal | upright | sideways |
|---|---|---|
| stubborn, slow taps | 127.3 s, four hearts (x 8596, 8932, 11381, 12896), no life; he hopped past the new heart | 124.9 s, four hearts (8596, 11381, 12896, 13120), one got back, no life |
| matt, slow taps | 131.5 s, no heart | 131.5 s, no heart |
| child, Easy | 139.1 s, no heart | 138.9 s, no heart; longest still thumb 3.9 s (x 8868) |

**3. Hearts in 9-4.** There was none at all, from start to door. Now four: x 3775 (after the place that does what he did), 4390 (a step beside where he stands with it behind him: up to five hearts fell there), 4760 (after it) and 7868 (after the stair). The longest stretch without one is the first, 160 to 3775; then 4760 to 7868. They wait: who is whole leaves them lying.
A child who misses one answer in three, eight runs each:

| | Normal | Easy |
|---|---|---|
| 9-4, before | one or two lives | none |
| 9-4, now | no life in four, one in four, never two (5 to 12 hearts) | no heart |
| 9-3, now | no life in four, one in four (4 to 7 hearts) | no heart |

**4. The black bar: caught.** The player reads every still it takes and keeps one with a black area over 100 x 100 the one before did not have. `93-black-at-start.jpg`: 9-3 upright, 0.3 s in, four pages at once: two squares of the ground (x 0 to 352, y 704 to 748 of 390 x 844) are pure black in the moment the painted sheets take the place of the plain stand-in; half a second later they are painted. The toy page starts without waiting for its pictures; the game gets a stage's pictures first (stagePreload.ts). Whether World 9's sheets are all in that list, I did not check. Nothing changed for it. In the plays after that one, none.

**5. A creep is no pull.** To count, a thumb must be going down now at 80 px a second or more, over 3 px or more. A browser keeps a finger's first 15 px and hands them over at once: after a rest that jump alone says nothing. Built page, three tries each, both ways up: a thumb that rests and sinks 16 px in a second or slower, one that slips as it lands, one that runs and sinks 20 px: before, ducked 3 of 3; now 0 of 3. All the pulls of the table above still save him at 500, 200 and 100 ms, but for one: it lay still 0.7 s, then 44 px in 0.35 s, at 100 ms.

**6. 24 px up, quick, is a hop,** in a lamp road only: 21 px at 160 px a second or more. Both thumbs, both ways up, at 500, 200 and 100 ms. Elsewhere 26 px as ever.

| 9-4, built page, by touch, Normal | upright | sideways |
|---|---|---|
| child, quick | 141.9 s, one heart (the stair, x 7660) | 141.5 s, no heart |
| late, slow (final build) | 150.9 s, no heart | 155.7 s, one heart (the stair, x 7665) |

**What I saw myself:** 9-3 upright as a row of stills over the whole level with the wider view, and 9-4 upright at the four hearts and the stair. 3775 was moved a last 45 px after those stills.
**For the lead's eye:** the stair still takes a heart from one play in two: he hops to the next step as a high one comes, 0.6 s after it is out. The heart at 7868 gives it back.
**Checks:** 227 tests of touch, thumbs, fire, embers, stick and lamps, no red; tsc 0; generalitycheck PASS; both pages GREEN. Draw check 9-58 PASS and 9-55 PASS (9-55 before two of the hearts, now at 3775 and 4390, stood where they stand now: to be run again with the whole list).
**In their real places** (`w9-join.patch`, renewed; its directLevel94 test now names hearts among what lies there): safeStart, heldUp, petals, finds, handMadePace, wayside, mapWord, stageClue, helpVoice, directLevel94, levels: no red but the ones that are REL-52's: zones (two), the count of vine levels; and the sky w9leaf (stageBackdrops, not run again since).
**Not checked:** a real phone; the whole test list and the lock (next, on this hash).

# 9-3 after READ-1's second read and READ-2's thumb (Mon 12-28, 7:35 PM ET), on 939e87248

**a. A press that is HELD.** READ-2 had the reason right: an ember that waits for a thumb flew on through him, and was then no longer counted as coming, so the hold never became a tap. It counts now as long as it waits, and it waits a third of a second. Who pressed while one was coming has his answer however long he holds.
**b. What turned him by mistake.** The lift of a thumb that lay longer than 0.8 s with nothing coming turns nobody (it was 1.5 s). A slow stroke has to go 23 px, a quick one (0.4 px in a ms and more) 12, or 14 from a thumb that steers. A creep is no stroke, as in 9-4.
READ-2's table again, my hands, two tries each: `node tools/testlink/presstime.mjs w93p`. The ember is at him 300, 150, 90, 50 and 20 ms after the thumb lands.

| Thumb, from on top and from under | upright | sideways | Easy (upright, one try) | he turns after (ms) |
|---|---|---|---|---|
| no press at all | hit | hit | hit | |
| tap 0.12 s | saved, all five | all five | all five | 148 to 185 |
| tap 0.2, 0.3, 0.35 s | all five | all five | all five | 215 to 255 |
| pressed and held 1 s and 2 s | all five | all five | all five | 212 to 260 |
| held 1 s, trembling 6 px; or slipped 14 px as it landed | all five | all five | all five | 213 to 258 |
| swipe 40 px / 24 px | all five | all five | all five | 78 to 130 / 124 to 158 |
| swipe 60 px in 0.5 s | all five | all five | all five | 246 to 270 (was 170 to 200) |
| second thumb, tap 0.2 s or held 1 s, the first runs | all but 20 ms from on top | the same | all five | 41 to 117 |
| the running thumb swipes 40 px | from on top not at 50 and 20 ms; from under all | the same | all five | about 100 |

With nothing near: lies 1 s or 2 s and lifts, rests and then steers, creeps 20 px across, sinks 20 px in a second, slips 14 or 20 px as it lands, sets off 40 across and 20 down, sags 30 px as it runs, turns round sagging 40, rolls 16 or 22 px in 0.12 s: none turned him. One still does: from UNDER the branch, setting off 40 across and 35 up. That is a flick up to the glass; I left it.

**1. THE LAW: nobody goes off an end by walking.** noWalkIntoFire.test.ts: every branch, insect (at each place she stops), rock and step, both ways, on top and hanging, from three places, right held and left held, both settings: over 200 walks each, none into the fire; planted. He stops at an end that leads nowhere. At the low road's end a tap is a hop up the stub, as at the step before the pillar.
**2. Star and ember ask the same answer.** starAndEmber.test.ts, the whole level, both settings: one tap at the star, 0.3 s later, or at the ember: nothing touches him. For that:
- The first star of a ride, and one asked again after a hit, is always on his side.
- A tap at a star before he is on the branch counts as he comes to it.
- Of two, a tap about the second is kept till the first is by.
- Where he meets her, a second tap does not bring him back into what he turned away from: it is kept too, and she flinches.
Who taps blindly pays as before: the hand that taps every 0.9 s is out of hearts before the second rock, as on 939e87248.
A star on the OTHER side of the wood still asks nothing of him, and who taps at it turns into it. That is the level's question.
**3. A flick at her head** (and tail, and at the rock she comes to): he hops and comes down on her again; it takes him off only if the next foothold is within 130 px. 32 flicks, single and double: none in the fire.
**4. The fork.** The last ember on the branch before it is gone: none in the last second and a half. High: two at once (over, then under) and five petals. Low: longer, quiet, one petal, the snail (now at x 2810, near its beginning), a hop at its end. Upright the picture opens for both from 2 s before: `93-fork-upright.jpg`.
**5. The dull ride.** Her leaf opens at her head, then twice at her tail, each time between two embers. A child loses no heart there; a thumb that never lets go of right gets the leaf brought after one miss.

**Found on the way:** the last stretch, after the flame, left up to 4.9 s with nothing to do in one run of eight on Easy. She sets off now as the drop falls that he will catch. 64 runs: at the door in all; longest 4.3 s, in two of them over 4.
**9-4, the stair (x 7660), the lead's point:** nothing is thrown while a step is asked of him: not while one is on its way that will light the last lamp he can reach from where he stands, nor till he stands where the next can be lit, nor while he hops across to it. Has he not taken the step in 1.8 s, one comes, alone, and shows that it goes by under the wick. On the right step it is under fire as before, one every 1.2 s, two in the air. Help on the stair comes after three that lit nothing, was six, for fewer come. Nine hands in the engine and six plays by touch: no heart on the stair (before: one in every second play). fireLine.test.ts UNDER FIRE, planted.
**9-4:** its goal line has no "!" now: "Low one, hop. High one, duck."

| Built page, by touch | upright | sideways |
|---|---|---|
| 9-3 child, quick | 132.6 s, no heart | 132.5 s, no heart |
| 9-3 stubborn, slow taps | 129.4 s, five hearts (x 8596, 8820, 11381, 12896, 13120), one got back, no life | the same |
| 9-3 matt, slow taps (before the fork's picture was widened) | 133.8 s, no heart | 134.6 s, no heart |
| 9-3 late, slow, Easy (the same) | 143.7 s, no heart | 144.0 s, no heart |
| 9-4 child, quick | 141.3 s, no heart | 141.3 s, no heart |
| 9-4 late, slow | 153.9 s, no heart | 154.7 s, no heart |
| 9-4 matt, quick | 145.3 s, no heart | 145.7 s, no heart |

**What I saw myself:** stills of the child's upright run: the fork from two seconds before, the high road with its two embers, the leaf at her head and at her tail.
**Tests I changed, all of them mine:** a thumb that lay a second no longer turns him (the lead's new word); the leaf at the tail is no longer new on the third ride; the flick at her head comes down on her; the glass waits 0.33 s, was 0.25; the stair's test asked for one coal every 1.2 s whatever he does, and now asks for none while a step is asked of him.
**Checks:** 291 tests of touch, thumbs, claws, fire, embers, stick, lamps and the level check, no red; tsc 0; generalitycheck PASS; both pages GREEN. In their real places (`w9-join.patch`, renewed): pace of all hand-made levels 6-1 to 9-4 (60 tests), petals, safeStart, heldUp, finds, wayside, helpVoice, directLevel94, storyStyle, mapWord, stageClue: no red but REL-52's four (the vine count, the sky list, zones twice), which their own tree has cured.
**Not checked:** a real phone; the whole test list, the lock and the draw checks (next, on this hash).

# Where it stands tonight, not final (Mon 12-28, 8:20 PM ET), on b038e5abe: READ-1's blind thumb, READ-2's slip

**In, with a test:**
- **The blind thumb (blindThumb.test.ts):** 40 of them (right held, a tap every 1.5 to 4 s, four phases, real lives): none at the door in four minutes; on b038e5abe 24 of 44 were. On the insects a step can ask for a row, over and under by turns, 0.85 s apart (`three`, `four`; stickInsect.ts inRow): she takes it once he has let them all by; a miss, and the row begins again. Four in a row no thumb can meet that taps every 1.5 s or slower. The child hand loses no heart. On Easy a row is one shorter each time it has had him.
- **The slip (thumbSweep.test.ts):** with an ember on its way every landing slip of 0 to 40 px, in steps of 2, eight directions, held 1 s or lifted after 0.4 s, begun 0.36, 0.22 and 0.08 s before the touch, over and under: he turns in time. Under the low leaves a flick up turns him too.
- **9-4:** with a high coal on its way a slip or pull of 16 px and more ducks him; with none coming one under 24 px ducks nobody. Under the stair one heart, not two, before help comes.
- **x 11,445:** the second ember from below comes 1.7 s after the first, was 1, and from 120 px further off. In the engine the hand that never lets go is no longer hit there.

**In the engine, not by touch:** the hand that holds right and taps 118 -> 126 to 129 s; the child 129 -> about 138 s.

**RED tonight, two, both in their planted halves:**
1. emberBranch.test "three thumbs to the door ... the search player too": the search player that cannot flip is meant to stay before the first ember; since a flick up under low leaves turns him, it gets on by jumping.
2. thumbSweep.test "ON A LAMP ROAD": its real half holds, but taking away the grace for a hop just begun changes nothing from 0.1 s on. So READ-2's 24 px hop, hit at 0.16 s, is NOT reproduced here, and its cure is not proven.

**Open:** who misses one tap in three needs 10 to 48 s at the row of four, late in the third ride (no life lost there; two hearts a ride at the most); every help I tried for them let blind thumbs through as well. READ-1's own hand not timed. The 24 px hop at 0.08 s before the touch is still hit. The sweep has not been done on the built page. The join, pace, petals, the whole list, the lock and the draw checks have not been run on this state.
**Tests of mine changed because the rule changed:** the stair (a lamp for each heart), the hop under the leaves, the row of a third-miss child may take 300 s (was 200), the search player's budget for one ride 60 s (was 40).
**By touch on the built pages of this state (both GREEN), child, quick, Normal, upright / sideways:** 9-3 141.9 / 141.5 s, 9-4 139.3 / 141.8 s, no heart in any. 282 tests of these pieces: 280 pass, 2 red (above). tsc 0, generalitycheck PASS.

# Tue 12-29: the rows after the lead's word of 10:05 AM, on the commit that holds this section

**The rows (stickInsect.ts `inRow`, `STICK.row`; stickInsectPiece.ts `send`; stickRows.test.ts, new):**
- A row is sent whole: all its stars stand before her head at once, 44 px behind each other, over and under by turns. In the picture, upright and sideways, 0.9 s and more before the first is at him.
- She steps on when the rest is by. The row is not asked again. One mistake costs one heart, never two in the same row; on Easy none. The two-heart limit is off for the rows, on Normal only.
- Easy: three at the most, 1.1 s apart. Normal: 0.85 s apart, one four, the last of all.
- After each row a breath of 1 s: she laughs and shakes the marks off. Whoever let every one of a row by and has lost a heart has one from her. A thumb that does not look never gets one.
- FINGER TO SAFE INSIDE A ROW, through the real recogniser: for each ember of each row, both settings, a finger that lands from 0.95 s before it is at him to the very moment turns him in time. A tap too early is kept till the one before is by. No finger: that one has him, and only that one.

**The blind thumb (blindThumb.test.ts, now the lead's rule):** of the 40, two are at the door, both on their last life (a tap every 2 s). The child who misses one in three (30 of them, real lives): 28 at the door; one of 30 loses a life at the last row, so the four stays.

**The 24 px hop on 9-4 (READ-2: hit 0.16 s before): NOT reproduced; another hole beside it found and cured.** By touch on the built page (`94-hop-after-1229.txt`): 24 px up in 0.12 s, 240 to 120 ms before, both halves, both ways up, three tries each: 72 of 72 over it. In the engine, 24 to 60 px, 0.36 to 0.08 s before by 7 ms, at four moments within a frame: none hit now. What was hit there, and still is if the cure is taken out: 24 and 26 px, 0.087 and 0.080 s before. A hop is ordered in one step and begun in the next, and a coal that touched him in between did not see it; now what is ordered counts (`PieceHost.ordered`). What I had put in for it on 12-28 did nothing, and is out. READ-2, please: the same thumb once more on this page.

**The two red tests of last night, both green:**
1. emberBranch.test, the search player that cannot flip: it gets past the first embers by a flick up under low leaves, which turns him since 12-28. The test follows the rule, its reason beside it: it comes no further than the first insect.
2. thumbSweep.test, see above.

**Other tests of mine changed because the rule changed:** starAndEmber (a row shows all its stars at once: the hand answers them one by one, the nearest first); stickInsect (she shakes herself after each row too); emberBranch (flag to flag may take 60 s, was 45: the longest ride is 47 s on Easy. A fall in it costs 6 s at the most: her steps stay his).

**The sweep of slips by touch, 9-3's built page (`presstime.mjs set=slips`; `93-slips-1229.txt`):** 16, 20, 28 and 40 px in eight directions as the thumb lands, held 1 s, 300 and 90 ms before the ember is at him, over and under, both ways up: 256 presses, none hit. With no press he is hit every time.

| Built page, by touch, Normal unless said | Time | Hearts |
|---|---|---|
| 9-3 child, quick, upright, machine quiet, twice | 148.1 s, 148.1 s | none lost |
| 9-3 child, quick, upright / sideways, machine busy | 147.5 / 147.7 s | one each at x 11,245 / 11,110 (he stood on black bark by the second stump, which is what that place asks), one got back from her |
| 9-3 matt, quick, sideways | 145.8 s | none |
| 9-3 the thumb that never lets go of right, quick, upright | 135.4 s | two lost, both got back |
| 9-3 late, slow, Easy, upright | 160.3 s | none |
| 9-4 child, quick, upright | 141.6 s | none |
| 9-4 matt, quick, sideways | 146.2 s | none |
| 9-4 late, slow, Easy, upright | 152.0 s | none |

Longest still thumb 3.8 s. **9-3 is longer than the 125 to 140 s asked for an ordinary hand: 146 to 148 s,** six seconds of it the breaths. If it is too long, the first single step of the second ride can go.

**What I saw myself:** stills of the child's upright run at the first row of the second ride, at the row of four, and at the second stump. The stars stand in their order before her head, the nearest the biggest; she laughs after. A small thing: at the last row the lower stars stand before the rock.
**In their real places (`w9-join.patch`, unchanged, goes on):** pace 6-1 to 9-4, petals, safeStart, heldUp, finds, wayside, helpVoice, directLevel94, storyStyle, mapWord, stageClue, zones: 186 pass, 2 red, both REL-52's (zones asks for 9-3's kind by name), cured in their tree.
**Checks on this state:** both pages GREEN; tsc 0; generalitycheck PASS; the tests of touch, thumbs, claws, fire, embers, stick, lamps and the level check: no red.
**THE BLACK BARK at the second stump (the lead: does one frame decide there?): no.** In the engine, his thumb made later by one frame after the other on top of the hand's own delay, twenty starts each: the child's hand loses nothing up to 0.30 s later, two of twenty at 0.33 s, all from 0.37 s; the late hand nothing up to 0.23 s, one of twenty at 0.27 s; on Easy neither up to 0.40 s. The rule is 0.10 s on Normal, 0.17 on Easy.
**A quick duck has no such hole as the hop had:** 4,992 pulls, the same with and without a cure, so that half of it is taken out again (the commit after 9c4cbd204).
**Draw checks 9-58 and 9-55 on 9c4cbd204:** PASS, both.
**Not checked:** a real phone; the whole list (it runs once, on REL-52's joined tree: the lead, 12-29).
**FINAL, on bae87d04674c0560cb304b94d35f60c055d60755:** the lock against main 4b212821e: 102 of 102 stages unchanged (3,264 builds); 381 tests (touch, thumbs, claws, fire, embers, stick, rows, lamps, level check, blind thumb, ciTests, the components' own): no red; `w9-join.patch` still applies.

**After READ-1's reading of the rows (fc7f3f72e):** the heart was taken for his own joy: it began where he stood, small, while she still winced. Now she laughs first, it grows before her face on the side away from him, stays there half a second, and then flies over to him (`93-31-up-the-heart-is-hers.jpg`, seen upright and sideways on the built page). stickRows.test.ts asks for that wherever on her he stands. READ-1 by touch on 9c4cbd204: blind thumb 0 of 4 at the door; ordinary hand 131 and 135 s.
Checked on it: the ember, stick, row and blind-thumb tests, no red; tsc 0; generalitycheck PASS; draw check 9-58 PASS; the thumb that never lets go of right 135.5 s, at the door both ways up. The lock was not run again: one piece's drawing and timing changed, no level's layout.

**After READ-2's reading (3bdfd5a56):** sideways the picture followed each of his turns, 114 of the phone's 390 px up and down within one row. Now it stands from the first star of a row till the last is by: 1 px (`93-32-side-the-picture-stands.jpg`, one still every 0.4 s, the row of four). Tested on two phone sizes, both settings, all six rows, begun standing, hanging and in the middle of a turn, all of him and every star in it; planted. Upright it moves once, as it opens for the row, and stands then: not changed.
READ-2 on 9c4cbd204: the 24 px hop gone (hit only 0.02 s before), the slips gone, the order of a row reads both ways up.
Checked on it: 67 tests of embers, insects, rows and blind thumb, no red; tsc 0; generalitycheck PASS; draw check 9-58 PASS; by touch sideways: child 149.1 s, matt slow on Easy 159.7 s, no heart lost. Upright not played again.

# 9-4, the rooms dark on both sides, after READ-1 (Tue 12-29, 12:30 PM), a161d295302f9bebd620672700c0bf650a784471

**Found by READ-1 at x 4,408 and x 9,018:** whoever holds right stands at the end of the light, one ball after the other bursts on his back, nothing changes: 32 s for an ordinary hand, minutes for one that hops blindly.
**Why, three things:** he looked back only while the thumb was off; the first ball there was free every time (12 to 14 hits a minute, no heart); on one px (x 4,210, x 8,810) the room began neither by itself nor for one who stood still.
**Now:** he looks where the next one comes from, from its first glow till it is by, thumb on right or not, and back for 0.9 s where one had him (`94-28`, `94-29`; only how he is drawn). Free once on Normal, then a heart each. The rooms begin on that px. darkRooms.test.ts is the lead's law: twenty starts in each, holding right, holding left, only tapping, only standing, both settings: something new within 15 s (about 12 measured).
**"Something new" for who does nothing** is a bowl that flares and goes out: on Normal nothing plays itself (the lead, 12-27).
**x 7,836, where the lead's never hand "stood" 8.9 s (8.7 s in my play):** it did not stand there. Its finger lay unmoved on right while he was at the end of the light on the stair (x about 7,708), one ball every 5 to 6 s, and moved first at the next step, x 7,836: the player names that place.
**By touch on the page:** child sideways 142.0 s, no heart; never upright 193.6 s, four hearts (x 1,948 twice, x 4,408 twice), at the door.
**9-3:** she does not wince while her heart is before her face (READ-1).
**Checked:** draw checks 9-55 and 9-58 PASS; tsc 0; generalitycheck PASS; the tests of these pieces, no red. **Not checked:** the lock again (no layout changed), a real phone, the whole list.
**Noted, not done (READ-1):** the eyes in the dark are seen 0.7 s at the edge, half cut off upright: longer and further in; the paper wisps of smoke; the black legs in the sky.

**After READ-1's second reading and the lead's word (b73fdb4b3c3158c3d7acf986aa5d04960de5382d):** who answered only what came from before him lost a life in the first dark room, without a word. Now, after the second from behind that has him in one room, Dot says "Behind you! They come from there, too.", again after two more, three times at the most; and from the second on each of them flies on off him to its lamp, which burns. Those from before him stay his own. In the engine, from either edge: room 1 out in 21 s with two hearts gone (a life, 34 to 47 s before, READ-1), room 2 in 14 s with two; Easy 18 s, none. Of 40 hands that hold right and hop (or hop and duck) blindly none is at 9-4's door. Child, late and Matt's thumb: no heart, times as before. Seen on the page, `94-30`, `94-31`. darkRooms.test.ts asks for all of it, planted.
`w9-join.patch` has one more line for Dot's list (`say.9-4.behind`) and the test that counts them; with it directLevel94, helpVoice, storyStyle, dotLines, helpRung, playerText, wayside, tips: no red.
**Not checked:** a real phone; the draw check and the lock again (nothing new is drawn, no layout changed); the whole list.
On Easy, where the other help lights lamps as well, never two helps in a row: a hand that only stands there is not carried through. fireLine.test "THE TURN NEVER PLAYS ITSELF" said "on Normal not to one lamp"; it says now "to no lamp of those from before him", the reason beside it. 121 tests of these pieces, no red.
