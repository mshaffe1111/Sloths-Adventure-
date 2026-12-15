# ENG-CAM39 job 17: at rest on a gap's edge, he can see where he will land

## STOPPED 12:45 AM (Matt: "call it a night at 12:45")
Every gate done before the stop (finished 12:29 AM ET); nothing stopped mid-run. Code head **8a21a3b3f** for `accept --kind engine --base abd765d62`.
To resume: nothing left in job 17; next is the lead's accept.

Branch t-eng-cam41. Code head **8a21a3b3f**, accept vs base **abd765d62** (job 15b, accepted). Brief
reference/handoffs/briefs-1214/eng-cam42-j17.txt (the lead's). Started ~11:38 PM ET; pictures to the lead 11:48 PM (approved, 1.54x kept);
the dwell asked 11:46 PM and built 11:53 PM; report written 12:10 AM ET, finished 12:29 AM ET.

## What it does
Standing still near the end of a ledge, facing a gap, the view is asked for the landing's **near part and the air over it**
(cameraFollow.ts REST_LAND / restLandingBox: its first 200 px, 130 px over its top, 40 px of its face) instead of the 60 px lip the walking
look keeps. Upright, where the narrow view cannot hold him and that beside each other, he and the landing's first 100 px are framed
(restFrame) and the view widens for them through the existing frame ease and cap (bossCamera.ts frameWide: GIANT_FRAME.max 1.65; the
fence door needs 1.54x). Sideways the view already holds it, so only the aim moves (the existing LAND_EASE).
- **Dwell (the lead's change):** the look waits **REST_LAND.dwell = 0.4 s** of standing still (|vx| < 30) on that ledge. The count starts
  from his landing there and resets in the air, on a vine or swing, on a route, when he moves or changes ledge, and when the landing look
  is gated off (look / kit camFocus / arena / chase tip; that branch now also clears camLandRest). So a land-then-hop rhythm never pumps
  the zoom; leaving rest eases back as before.
- Generic: no stage id. Not on tower stages (gen2.tower). Turning away or walking on eases back; no jolt (m17-turn.json: upright zoom
  0.574 → 0.731 → 0.852 at 0 / 0.5 / 1.5 s).

## Counts
| check | result |
|---|---|
| restLanding.test.ts RED on abd765d62 | cannot load (no REST_LAND), EXIT 1 (restLanding-red-abd765d62.txt) |
| plant: rest never set (`rest && false`) | 0/2, EXIT 1, reverted (restLanding-plant.txt) |
| plant: the dwell ignored (as 8ac969bac) | 2/3: "the at-rest look started on a 0.25 s stop, 8 !== 0", EXIT 1, reverted (dwell-plant.txt) |
| restLanding.test.ts GREEN | 3/3: walking lip vs rest box; restFrame; real engine upright: 0.25 s stop then jump → camLandRest never set, zoom moved < 0.01; 1 s stop → look at 0.40 s, zoom < usual/1.3, landing edge >= 40 px in view |
| camera tests whole, before the dwell | 140, 139 pass, 1 fail: swingCam "eases back in once he is down" (camera-tests-green.txt). Ruled by the lead: option A (below) |
| camera tests whole, at the dwell (37 files: every src/game test named cam / view / frame / landing / swing / shelter / lead / ahead / zoom / follow) | 243/243, EXIT 0 (camera-tests-dwell.txt) |
| tsc / generalitycheck | 0 / PASS (tsc-generality.txt) |
| touched vs abd765d62, chunked (4 chunks, 46 files) | 264 pass, 0 fail, every chunk EXIT 0 (touched-8a21a3b3f.txt) |
| lock vs the record on abd765d62 | lock: 102/102 stages unchanged, EXIT 0 (lock-8a21a3b3f.txt, lock-record-abd765d62.txt; the "gen2 gained verdicts" note is the same as on 15b's accepted lock) |
| drawcheck 2-2 and 1-3, both ways (the stages the tests touch; 4-2 is not on main) | PASS, EXIT 0, 4 of 4 played: 2-2 land 146 sites, port 129; 1-3 both pass; only the usual shrunkOver2_5x notes (art, reported, under the 32 limit) (drawcheck-2-2-1-3.txt) |

### The swing test (the lead's option A)
swingCam.test.ts stood him on a 120 px perch 70 px from its lip, facing a ledge 560 px across (inside landingAhead's reach 760), so at 2 s
the view read the new rest frame, not the usual. The claim, that the SWING's widening ends once he is down, is kept and made exact:
(1) there, at 2 s: swingWide === 1, camFrame deep-equals restFrame(...), zoom === usual / frameWide (1e-6), with a line naming job 17;
(2) a second identical swing, put down mid ledge 3 (x 3400, nothing in reach): zoom === usual (1e-6), the old assert word for word.
Facing back on the perch is not "nothing in reach" (the bough he swung from is 620 px away), so (2) is on ledge 3; the lead accepted it.

## Real page (m17.mjs; 4-2 = abd765d62 + t-direct-42 merged in a scratch tree; the landing's near edge in css px from the screen edge)
| spot | before (abd765d62) | after (8ac969bac) | at the dwell (8a21a3b3f) |
|---|---|---|---|
| 4-2 Easy fence door, sideways | 95 | 161 | 161 |
| 4-2 fence door, upright | -78 (off) | 73 (zoom 0.886 → 0.574) | 73 |
| 4-2 door 3, sideways | 185 | 185 | 185 |
| 4-2 door 3, upright | 32 | 90 (zoom 0.701) | 90 |
| 2-2 gap, upright (from the right) | -11 (off) | 46 | 46 |
| 2-2 gap, sideways | unchanged | unchanged | unchanged |

## Pictures: looked at
stills/ (before/after, both shapes, the turn frames; the sheets the lead approved) and dwell/ (the same spots at the dwell, 3 s at rest).
dwell/4-2-fence-upright.jpg: Pokey on the door's ledge at the right, the landing ledge in at the lower left with the air over it, Dot's
card clear above.

## Rough, plainly
- Upright at the fence door Pokey is drawn at 1 / 1.54 of his usual size while he stands there (the lead kept it: the frame cap).
- The rest look shows the ledge across whatever crosses the gap (glide, double jump, wind); the engine has no single reach to gate it by.
- The real-engine test of the dwell uses the fence door's shape on a bare world, not 4-2 itself (4-2 is not on main).

## Lessons applied
RED before GREEN, a plant for each new claim, reverted; pictures to the lead before the gates; a rule meeting a rule taken to the lead,
not settled by editing a test; settled numbers re-taken after the change; chunked accept runs, df before the long runs, 2 scratch
worktrees; no time in a file later than its commit.
