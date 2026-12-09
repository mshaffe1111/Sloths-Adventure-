# ENG-34Z: 3-4's pieces on one line (Dot in the light, the help ladder past 1-1, the painted pieces), proven together

**NEXT STEP:** the lead freezes 3-4's pieces for the level builder at t-eng-34 CODEHEAD (this report's commit; later commits, if any,
are logs only). PENDING_NEXT

Branch t-eng-34, forward from 857e84cf6 (no force). Every commit [skip ci]. CHECKED = I ran it here (ENG-34Z); REPORTED = a lane's word.
Logs: `logs/` beside this file; long runs in clean worktrees (base 857e84cf6, head c5d66fd1a = the code head).

## The merges (by hash, `--no-ff`, one merge commit each), CHECKED
| merge | lane | conflicts | how ruled / nothing lost |
|---|---|---|---|
| 7ff35ec25 | t-eng-34l 1d4e93382 (Dot in the light) | none (forward from 857e84cf6) | n/a |
| 642232645 | t-eng-help 318f8c806 (the help rung past 1-1; ruling B) | ONE: engine.ts softFall (~6505): 34A-E's ledge put-back + humDrop beside HL1's `else this.rungPutBack(fellX)`, both after the shared `if (this.help) this.helpPutBack(fellX)` | adjacent edits, no contradiction: kept both, HL1's else first (it binds to that if). Every src+tools changed line from 857e84cf6 = 34L's + HL1's (vs bdd0b7720): 1618 = 1618, sorted multiset equal (engine.ts 198 = 8 + 190; DotGuide.tsx 117 = 113 + 4). Lead accepted 1:03 PM |
| 0ebaa2f92 | t-eng-34p 6c908af21 (the painted pieces; holds 34L again) | none | 3424 = 3424: 34L + HL1 + 34P's own (vs 1d4e93382) + my dotLightRung.test, equal |
| 74263c1a8 | the lead's sharper grotto (own commit) | n/a | see "The grotto" below |

## The join, CHECKED
**(a) the rung's line in the light.** `src/game/dotLightRung.test.ts` (new, 5 tests; real engine, the hum toy, its own camera at 400x880
and 880x400, Normal and Easy): three let-gos off the creep's root into its teaching pool (engine.ts safeWater: rungPutBack, then
splashToLedge back to the phrase's ledge) bring the creep line once, at the 3rd; a 4th says nothing; recorder `help move root:1 3 N|E creep`.
All 90 frames the line is up: GuideView.light on (DotGuide says it from her place), her place the creep ledge's ring, 0.0 px off screen,
nearest the side 75 px upright / 187 px sideways. Pad: untaught (the rung's UNTAUGHT list), nothing said, `help untaught root:1 3`.
Head 5/5 (logs/join-a.txt); base 857e84cf6 0/5 (join-a-red-base.txt); planted (guideView without piecesLight) 4 red (join-a-plant.txt).
**(b) one clock.** `src/game/dotLightClock.test.ts` (new, 2 tests): 16 bars listening on the creep's ledge; her wings and the other ledge's
breathing glow start the same 48 beats on the same frames, k 7..54, ONE with ONE (16 = 16), Normal B 0.95 s, Easy B 1.10 s; the ledge he
listens on is steady from her count-in's first frame. Head 2/2 (join-b.txt). It found two definitions of "the score has shown"
(34L's shownAt, threadPiece.ts:293, vs 34P's markScore, :438, a frame or two later: the ledge at 0.76 on the count-in's first ONE): the
lead ruled one definition (1:12 PM), 34P put it in (789d9380a, ledgeSteady.test); before that line 0/2 (join-b-before-fix.txt).
**(c) the exit**: stills below (the replay over the painted threads, gold for the clean creep and pale for the soft climb; her flight out
along the path x 1979 > 2211 > 3074 and home; the door's call gone at the touch: `exitItemRef.touched` true; the card).

## THE BAR
PENDING_BAR

## The grotto (the lead's sharper pass), CHECKED
grotto-shaft-hd.webp (ad53cf0c7, sha256 38d54c68...a3e0, 2142x3840, 505 KB) replaces src/assets/w3-34/grotto-shaft.webp, same name.
`humArtData.ts` GROTTO_ART is now the DRAWN size, fixed: 928 x 1.8 by 1664 x 1.8 = 1670.4 x 2995.2 world px (34P's exactly; 0.78 world px
a picture px); `backdrop.ts` draws that. GROTTO_PLACE's pool row 0.86 and open middle 0.30-0.72 land the same: the HD picture shrunk to
928x1664 matches 34P's best at shift (0,0), mean difference 4.8/255. Catalog row: w/h 2142x3840, ship_px 2142, 492.8 KB; `--emit` changed
that one row of cast.json (pokey_scale 33.67, the same). tsc EXIT 0; humArt + stageSheets 17/17; artcheck PASS. PENDING_GROTTO

## Stills (pics/; the real page, 2x; probes/joinshoot34z.mjs, 34L's probe + three let-gos and a soft climb; grotto/ by 34P's grottoshoot.mjs)
PENDING_STILLS

## Found, not mine
- Pokey's wayside aside "Seems to me we've been here." (3-9's 'half' line, wayside.ts:123, by position) shows on the hum toy because the
  toy carries miniIndex 9 (threadFixtureStage.ts:221) and its half-way point lies over the creep's water; the rung's line waits behind it
  (ruling B) and shows 13.5-13.7 s after the 3rd let-go. On a REAL stage no wayside line is tied to a put-back except each world's hurt
  aside after the FIRST fall (wayside.ts hurtLine), gone long before a 3rd. The lead's follow-up; no code changed.
- The creep's words are handed to Dot twice on the toy: the rung's at the 3rd let-go, and the rope lesson's own (lessons.ts:522, ids grab
  then creep) when he takes the root again; on her card once (a line's words show once a stage).
PENDING_FOUND

## Learned
- Where two lanes each define the same moment (here "the score has shown"), test the moment, not each piece: a frame-level join test
  found a one-frame split that every lane's own tests passed.
- A probe's still of a queued line must wait for the line's own words on the card, not a fixed time: another card can be ahead of it.

## Hours and cost
PENDING_HOURS
