# World 3's kit for 3-3..3-9: pieces, hours, money, order (KIT-W3, architect, Fri 12-04 2:17 PM ET start)
Plan only: nothing built, no Hugging Face job run. Base a15fc4993. CHECKED = I opened the file or ran the search; REPORTED = a board page,
the lead's brief or a report says so. Matt's picks win over a board's cost list (W3-ONE-GAME.md "Matt's picks", lead branch, CHECKED):
3-6 the right fern GLINTS in Dot's light; 3-7 the key is dark ledges ALWAYS solid that faint glints show (P3's Echo Well), no
stillness-lit thread; 3-9 beat 9 is the friends' chimney, the cub's thorn collar kept. Boards read: 3-N.md sections 5-7 on t-board-3N.

**Sizes and rate.** S = 1-1.5 h (ENG-ROUTE-a, one tool fix, 1 h 15 min, REPORTED by the lead; ENG-CAGE-b, one engine piece, 8:54-9:55 PM
11-20, CHECKED in its REPORT.md). M = 2-3.5 h (DIRECT-32, a whole level, 7:43-9:53 PM, of which 52 min were checks and running down reds,
CHECKED in its REPORT.md; ENGINE-NEEDS.md:37 "M 2-4 h", CHECKED). L = 4-6 h (ENGINE-NEEDS.md:37 "L 6 h+", CHECKED; READY-32 2.5 h for a
readiness pass, CHECKED). Each size already includes the card's test-first, bot skill, lock twice and drawcheck. Fable 5.2 high costs
$16-20 an hour ($24 / 1.25 h and $36 / 2.2 h, both REPORTED by the lead). Every hour and dollar below is a GUESS sized from those clocks.

## 1. The engine pieces, each once
| # | Piece | Levels | Size | Builds from (CHECKED, file:line) | Bot skill it lands with | Hours | $ |
|---|---|---|---|---|---|---|---|
| K1 | Dot's light: a light that follows him outside rooms, shaped taller upright, longer sideways; the grotto never black | 3-6, 3-7, 3-8 | M | puzzleKit.ts:117 `glow` (Flicker, rooms only); lantern.ts:123 lanternRadius (drop the drain) | "no blind jump": every required landing is lit when he gets there, both settings | 2.5 | 40-50 |
| K2 | Shown-in-light: ledge solid `lit` (3-8) or `always` with a faint glint (3-7); the fern that glints in Dot's light (3-6) | 3-6, 3-7, 3-8 | M | puzzleKit.ts:87 `ledge`, :89 `mark` (rooms only today); engine.ts:3643 `relic_hunt` | bots read `lit` ledges as solid only while lit; route check on toy rows | 2.5 | 40-50 |
| K3 | Glowworm thread: dark / lit / gold, plain or knotted, climbable; swings on a clock; lit outward by a fuse at a set speed | 3-3, 3-4, 3-8 | M | vines (rope.ts:8-15 speeds); clock.ts:73 beatOf | climbs as a vine (existing skill); waits behind a fuse front | 2.5 | 40-50 |
| K4 | The Prowler's amber eye pair: scenery, open / half / shut, slides away; no hit box | 3-3, 3-8, 3-9 | S | art w3-props#catEyes (catalog, packed, never drawn) | none (no hit box); lock only | 1 | 16-20 |
| K5 | Giant pacer: walk / stop / listen clock, 0.5 s tell, slide back to the last print, the half-step, the look-back, the closing hold, the exit (stamp or ramp) | 3-3 | L | clock.ts:73, :147 stageClock; stillness.ts:57 isStill | "step when it steps": moves only while it walks, flown Easy and Normal | 5 | 80-100 |
| K6 | Giant's body: drawn in parts, legs in front of Pokey, foot shadows 0.6 s ahead; a camera that frames a creature 5x his height upright | 3-3 | M | bossCamera.ts:42 bossViewWidth, :71 keepInView | camera only (pictures upright and sideways) | 2.5 | 40-50 |
| K7 | Frog line hopping on the giant's clock | 3-3 | S | K5's clock; frog-atlas idle/prep/hop/land (catalog) | none of its own (scenery that teaches) | 1.25 | 20-25 |
| K8 | Song kit: a touched/crept thread judged on the stage beat (true / soft, bead, ring, gold); note voices on game time; a phrase clock that starts on step-off and restarts on respawn; preview on a still ledge; band layers per clean phrase; replay and tally | 3-4 | L+ | src/audio/drum.ts:49 DrumSchedule; clock.ts:24 cyclePos (offsets fixed today); motifs.ts lullaby (composer.ts:27) | creep-on-beat: plays each phrase clean at 85 px/s | 7.5 | 120-150 |
| K9 | Phrase check: every note reachable on its beat, both settings | 3-4 | M | K8; THROW-style fixed-step flight (puzzleKit.ts:278) | it IS the bot | 2.5 | 40-50 |
| K10 | Lit caps (hold lit, sink dim) and drips on a beat | 3-4 | S-M | podfall.ts:78 podBeat; art w3-cap#capS/M/W (catalog) | hold-on-three under a drip | 1.75 | 28-35 |
| K11 | Roof-rail hunter: a `seek` kind whose head runs a roof path; 3 moods, eye-light cone, chase, feeling tip with a 0.6 s shadow tell; loses a still sloth in cover, finds one in the open only while hunting | 3-5 | L | predators/types.ts:18 Habit, core.ts:98-99 seek rules; stillness.ts:85 inCover; heroNoise.ts:83 hears | hide in cover; run to the light; chase speed flown both settings | 5 | 80-100 |
| K12 | Hunter's ground: doors it fears (checkpoints), caught = tangle and back to the door; edge cues code-drawn; dry leaves that sound each step; moss curtain cover | 3-5 | M | predators/lure.ts:21 LurePost; heroNoise.ts:44 landingNoise (quiet ground); stillness.ts:73 Cover | step on moss not leaves; curtain to curtain | 2.5 | 40-50 |
| K13 | Fern hunt: fern door (a gate wired to a find, dressed as a fern) into a pocket room; wind decoy on a clock; wrong and rude ferns; the count chip | 3-6 | M | puzzleKit.ts:68 gate; clock.ts:147; engine.ts:3643 relic_hunt | find the glinting fern, crouch, go through | 3 | 48-60 |
| K14 | Explorer's aids: still-look camera, hum compass, let-down root, exit past the start's far side (trail of lights only if kept) | 3-7 | M | puzzleKit.ts:111 knot, :113 ladder; direct/lay.ts | the stripped bot finds the loop and stays over 2:00 | 3.5 | 56-70 |
| K15 | Dot's hint ladder: timed by "no new ground" or N wrong tries; names places, then flies a little way | 3-6, 3-7, 3-9 | M | dotGuide.ts:33 topics; dotGuidePerch.ts:173 | lost-cap bot: a bot that waits is shown the way | 2.5 | 40-50 |
| K16 | Bead kit: the glow-bead (an item with a light), cradle latch and roll home, a miss rolls back, bounce off a mushroom, the bud a landed bead opens; uses K2 `lit` ledges and K3's fuse | 3-8 | M | puzzleKit.ts:33 ItemVariant, :120 moonflower, :71 basket, :78 lift; THROW :278 | toss-landing check: every toss lands where its light shows a ledge | 3.5 | 56-70 |
| K17 | Want kit: a creature with a tell loop and its own calm test (hung near / item given / led home at its pace / N rounds endured), one calmed sign, a cheap "not that" bump; a new outcome beside `beatenBy` | 3-9 | L | predators/types.ts:39-43 Outcome (stunned / flees / dozes / chasedOff) | each calm test played by the bots | 5 | 80-100 |
| K18 | Pangolin mum rolls a lane; the pup is a carry; mum takes it like a trader | 3-9 | S-M | puzzleKit.ts:99 trader, :64 item | carry the pup down; jump the rolls | 1.75 | 28-35 |
| K19 | Blind salamander follower: its own pace, turns back when left, dozes in spores | 3-9 | M | follow.ts:220 stepLine, :21 FollowRow; zones.ts:54 'spore' | lead it home without getting 300 px ahead | 2.5 | 40-50 |
| K20 | Endure arena (the cub's softening drop, roof ring, the bar); bat hang-beside; the outflow parade | 3-9 | S-M | predators/world3.ts:32 JAGUAR `drop`; rope.ts:13 HANG_DROP | sit beside the cub N rounds; hang by the bat 2 s | 1.75 | 28-35 |
| K21 | Friends' chimney: scripted cameo steps from the creatures he helped | 3-9 | M | K17-K20 | climbs the cameo steps | 2.5 | 40-50 |
| K22 | World READY proof: the jumps flown once for the world, art at drawn size, the speed check | all | M | flight.ts, lockall.ts, drawcheck (engine card) | the 2-minute floor bot on every level row | 3 | 48-60 |
| | **Engine total** | | | | | **~66 h** | **$1,050-1,310** |
3-4's music, priced apart (offline, no Hugging Face): the lullaby (motifs.ts) arranged as drumless stems (pad, bass, drip percussion, bell
note set, harmony), rendered with tools/music/record.mjs (CHECKED, exists): S-M, 1.5-2.5 h, $25-50. Each stem under 4 MiB.

## 2. Painted art (Hugging Face), each picture once
Rates from HF-SPEND.md (CHECKED): ART-678, a creature pose set (12 harpy edits + 4 perch): 41 GPU-min, $1.88; ART 11-13, about 150 stills:
92 min, $4.22; ART-W3CAP a/b/c, one prop family in three passes: 51 min, $2.33; BUILD-18, 4 pieces: 9 min, $0.41. So: a prop family
about 15-35 min, a creature set about 40-60, a big walking creature cut in parts about 120, a tall backdrop about 25-30 (high end has one redo).
| Picture | Levels | Catalog already has (CHECKED, src/game/art/inventory) | GPU-min |
|---|---|---|---|
| Glowworm thread dark / lit / gold, plain and knotted | 3-3, 3-4, 3-8 | no (w3GlowWorms is dressing, not a thread) | 20-35 |
| Amber eye pair blink (open / half / shut) | 3-3, 3-8, 3-9 | w3-props#catEyes (one pose) | 5-10 |
| Dot with a glowworm on her back, flight frames | 3-6 (3-7, 3-8) | dot-atlas fly0-3 (edit these) | 15-20 |
| Giant ground sloth: walk cycle in parts, stop, listen, look-back, head down, lie down; its prints; the mud wall | 3-3 | no (only sloth-statue, W7) | 90-145 |
| Lit cap dark and sunk; drip swell / fall / splash; listening ledge; tall grotto backdrop | 3-4 | w3-cap#capS/M/W lit; w3-new#stalactite-fall (one frame) | 45-70 |
| Old vine head (3 moods, reach-down, feeling tip); roof-root body; dead-thorn border; glow hollow door; dry-leaf strip; tangle | 3-5 | small vines w3-props#thorn0-12; w3-props#mossCurtain in game | 90-130 |
| Fern door (parted) and rude fold; hollow interiors (small, big glowworm grotto); 2 of Grandma's things | 3-6 | w3-props#fern, #fernRustle; root curtain P-10-d; grandma-things spectacles, teacup, seed-pouch (W10) | 45-70 |
| Hub root knot; far ledge and river mouth; glowworm river backdrop; Listening Pool | 3-7 | w3-props#rootLadder (the let-down root) | 55-80 |
| Bead dim / set / lit; hook; cradle dead / lit; bud shut / open; tall shaft backdrop | 3-8 | rootLadder, rootBridge | 45-70 |
| Bat flip pose; pangolin mum and pup (roll, curl, walk); blind salamander (walk, glowing tail); young jaguar with thorn collar (crouch, drop, lie down, show collar); Prowler hall mouth; chimney backdrop | 3-9 | bat-asleep/flap/stir (W3); jaguar-anim walk/stalk/leap/land (adult, edit from it) | 180-275 |
| **Total** | | | **590-905 min = $27-41** |
**Money: the newest balance line is ~$35.6 (HF-SPEND.md:184, ART-W3CAP-c, 12-02, CHECKED; no later line on any branch, CHECKED by
`git log --all`). Less the $10 reserve: $25.6 to spend. The art does NOT fit:** even the low end is over by ~$1.5. The five creatures
(giant, vine head, pangolins, salamander, collared cub) are about $13-20 of it (280-430 GPU-min). Fix by choice, not by thinning: creatures to Matt's Gemini sheets
(reference/art/PROMPTS-2026-11-11.md route), or more money, or fewer levels in this batch. The lead decides; I recommend Gemini for the giant
and the 3-9 cast, Hugging Face for the props and backdrops (about $14-22).

## 3. The order (engine builders, Fable 5.2 high, four lanes at most; engine.ts one holder at a time)
| Lane | Wave 1 (no blockers) | Then | Must prove | Lane hours |
|---|---|---|---|---|
| A light | K1 -> K2 | K16 -> K13 -> K14 | a toy row per piece, both settings; no blind jump; toss landings | 15 |
| B thread, song | K3 -> K4 | K8 -> K9 -> K10 (music stems beside, offline) | thread climbed by bots; every phrase played clean by the bot at 85 px/s | 15.25 |
| C wants | K17 | K15 -> K18 -> K19 -> K20 -> K21 | each calm test played by bots; the cub never unfair (tell >= 0.5 s) | 16 |
| D walkers, hunters | K11 | K12 -> K5 -> K6 -> K7 | chase flown (speed fixed only after flying); step-when-it-steps flown | 16.25 |
| last | K22 (one builder, all rows) | | World 3 READY: the 2-minute floor, art at drawn size, drawcheck | 3 |
What blocks what: K16 and K13 need K1 + K2; K16 needs K3's fuse; K8 needs K3; K15 before K18-K21 (Dot's point); K5's clock before K7;
art for each piece before its "look at it" pictures (art waits on the money call in section 2). 3-1 and 3-2's kits are out of scope.

## 4. Totals (all GUESSES from the clocks named above)
- Hours: **~66 h summed** (range 52-85 h; DIRECT-32 laid its level three times, so overrun is normal). **Wall clock ~19 h** with four
  lanes (the longest lane 16.25 h + K22's 3 h; range 16-26 h), before any level of 3-3..3-9 can start.
- Engine $: **$1,050-1,310** at $16-20 an hour (range $830-1,700). Music $25-50.
- Art $: **$27-41** on Hugging Face against $25.6 spendable; or $14-22 if the five creatures go to Gemini.
- All in: about **$1,090-1,400** (engine + music + art).

## 5. Risks, and what Matt must answer first (the lead asks, one at a time)
- **The song kit (K8) is the biggest engine unknown**: live notes on game time judged against a creep, with a phrase clock that restarts
  on a respawn; the 2-9 drum is the nearest thing (REPORTED by the board). It could run to 10 h.
- **The giant's walk art**: a walk cycle cut into parts, at 5x Pokey's height, has not been made on Hugging Face before (no such row in
  HF-SPEND, CHECKED). If it fails, 3-3 has no level.
- **The roof hunter's fairness** (K11): its speed against Pokey's walk is the whole feel and is not set; it must be flown upright and sideways.
- **The want kit** (K17) is a new way a creature ends; every 3-9 creature rides on it. Fairness of the cub's drop must hold under core.ts's rules.
- **The 2-minute floor** is close on 3-5, 3-6, 3-7, 3-8 (boards' own sums, REPORTED); K22 proves it before levels start.
- Matt must answer before the piece starts:
  1. 3-3 (K5): the exit: the stamp breaks the mud wall, or the giant lies down as a ramp?
  2. 3-6 (K1 art): how Dot holds the light: a glowworm on her back (board's lean), a leaf-cup lantern, or a glowing bud?
  3. 3-6 / 3-7 (K13): how many of Grandma's things in 3-6 (board: 3 on the path, 2 hidden), and does the old 3-7 relic hunt move to 3-6?
  4. 3-7 (K2): do the faint glints need Dot's light, or show on their own? (If on their own, 3-7 does not need K1.)
  5. 3-8 (K16): beat 6 is the weight plate or the lift? The bead: a knot of thread, or glowworms who fell?
  6. 3-9 (K21): with the millipede cut, who is the ladder up the chimney wall (the pangolins, bats and salamander have their jobs)?
  7. 3-5 (K12): Dot rides in his fur, or waits at each light?
