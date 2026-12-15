# ENG-CAM39 job 15b: a breath before Dot's tip comes back after a story panel

Branch t-eng-cam41. Code head **abd765d62**, accept vs base **9c482c0cc** (job 15, accepted). Brief
reference/handoffs/briefs-1214/eng-cam41-j15b.txt. Started 10:12 PM ET; paused 10:17 for job 16 (the lead), WIP at abd765d62; resumed
11:07; report finished 11:34 PM ET.

## What it does
After a story panel closes, her card waits **STORY_BREATH_MS = GUIDE.breathMs (600 ms)**, the breath she already keeps between any two
of her lines (dotGuide.ts: "any other line waits this short breath"), so a card back after the story reads as her next line, not a jump.
Then it plays **its own fade in** (dotGuide.css .dg-bub.in, dg-in 0.2 s). No new switch, no new setting. dotGuide.ts storyWaits(up, endT,
t) is the rule; DotGuide.tsx counts it from the game time the panel was last up, keeps the card hidden and its clock still through the
breath (as through the panel), and lets the CSS's in-animation run again when the hide lifts. Ruled, kept: the tip waits whenever a panel
is up, even with a free corner.

## Counts
| check | result |
|---|---|
| dotStoryPanel.test.ts RED on 9c482c0cc | 2/4 (the two breath tests fail; job 15's pass), EXIT 1 |
| plant: STORY_BREATH_MS = 0 | 2/4, EXIT 1 (reverted) |
| GREEN: dotStoryPanel + featherRow + stagePanel | 18/18, EXIT 0 |
| real page, 4-84, the card's state every frame from the frame the panel is gone (measures-WIP.txt, close-stamped.json) | job 15: back 2-72 ms after the close, no fade. 15b: hidden through the breath; first seen at 633-700 ms (opacity rising from 0), whole by 800-900 ms, in all three shapes (upright, 844x390, 780x360) |
| tsc / generalitycheck | 0 / PASS |
| touched vs 9c482c0cc, chunked (3 chunks, 31 files) | 297 tests, 297 pass, 0 fail, every chunk EXIT 0 (touched-abd765d62.txt) |
| lock vs the record on 9c482c0cc | lock: 102/102 stages unchanged, EXIT 0 (lock-abd765d62.txt, lock-record-9c482c0cc.txt) |
| drawcheck 4-84 both ways | PASS, EXIT 0: land 100 sites, port 77 |

## Pictures (stills/): looked at
sheet-close-sideways-stamped.jpg and close-*-shot0/1/2.jpg, each stamped with the in-page time since the close, read just before the
shot: ~50 ms, the card hidden; ~650 ms, the card coming in; ~950 ms, whole. A shot takes 100-250 ms to capture, so the middle one shows
the card later than its stamp (already whole): the frame-by-frame log is the exact record of the fade (sideways 733: 0.38 ... 833: 0.91).
Frames at exactly breath/2 and mid-fade could not be shot: Playwright's fake clock froze the game's time (the breath never ended under
it), so I did not use it.

## Rough, plainly
- The pictures cannot show the fade's middle; the log does.
- The breath is counted in game time at 30 fps, so the card comes ~30-100 ms after 600 ms of wall time.

## Lessons applied
Timing named from what the game already uses; measured frame by frame on the page in every shape; frames labelled with their real times
(the first set's names were not their times: removed); chunked accept runs; df before the long runs; 2 scratch worktrees.
