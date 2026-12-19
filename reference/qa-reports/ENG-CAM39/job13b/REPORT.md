# ENG-CAM39 job 13b: soft mist band ends (plus the 6:04 PM order: swap, merge, 12c)

Branch t-eng-cam41. Final code head **2e2f92cc63185dae3d44e2b0dc686f8905ebda03**, accept vs base **ae51d398c**.
Started 6:06 PM ET, final run started 6:38 PM ET, report finished 6:52 PM ET (budget 40 min, hard stop 1 h: 46 min, 6 over budget, inside the hard stop).

## What changed, in order on the branch
| commit | what |
|---|---|
| a66852baf | 12c: placeBubble gets a `must` list (the guide's keep-outs: wantRects, so the shelter roof): a card over one costs 5e6 + overlap x 100, above law (1e6) and below the HUD (1e7). DotGuide fills it and passes it in all 3 calls. |
| e3a38c267 | the lead's re-cut lip-root.webp (deb44f6c0, byte-identical 409x400) swapped in, on its own |
| 67898318f | merge of origin/t-eng-w4base at ae51d398c (--no-ff). Two conflicts, both doc/import only: the gorgeArt.ts header (my 'root' lines + 1b's 'mist' lines kept) and gorgePiece.ts's import line (both name lists). 1b's 'front' mist block is byte-identical to ae51d398c's. |
| 6a8cfacc6 | 13b: MIST_END {reach 180, min 0.45}, mistEndRun(y) (an uneven run, 81..180 px, smooth down the band), mistEndAlpha (smoothstep), mistEnd() bakes each end once from the band's own continuing columns (and the foot fill), faded outward. The middle (over the pit) is 1b's tiles untouched: no fade where he can fall. No solid, no hurt zone, no camera change. |
| 2e2f92cc6 | the two seams the 6a8 stills showed: each end now overlaps the band's own end by END_SEAM 1 px (was a hairline), and the fill's end is tiled from the band's top in the band's rows (was a step) |

## Counts
| check | result |
|---|---|
| 12c RED on f852c94d2 / GREEN / plant | 6/8 (card at 16..376 x 58..158, over the roof) / 8/8 / 6/8 (job12c/) |
| merge tests (67898318f) | lipRootCap + gorgeArt + 1b's mist 8/8, shelterCamera 8/8, tsc 0 |
| mistEnds RED on 67898318f | cannot load (no MIST_END), 0/1, EXIT 1 (mistEnds-red-67898318f.txt) |
| mistEnds GREEN 6a8cfacc6 / 2e2f92cc6 | 10/10 / 10/10 (mistEnds-green.txt, mistEnds-green-seam.txt) |
| plant: a hard end (alpha 0 past the end) | 0/2, EXIT 1 (mistEnds-plant.txt), reverted |
| tsc --noEmit | 0 |
| generalitycheck | PASS |
| touched vs ae51d398c on 2e2f92cc6 | 7 changed source files, 923 tests, 923 pass, 0 fail, EXIT 0 (touched-2e2f92cc6.txt) |
| lock on 2e2f92cc6 vs the record on ae51d398c | 102/102 stages unchanged, EXIT 0 (the "gen2 gained verdicts and drops (not hashed)" line is a note, the same as on 6a8cfacc6) (lock-2e2f92cc6.txt, lock-record-ae51d398c.txt) |
| drawcheck 4-1 both ways (scratch 0f7dd8cbd = 2e2f92cc6 + t-direct-41) | PASS, EXIT 0: land 92 sites, port 72 (job 13: 90 / 72); one note, shrunkOver2_5x 4.00 at x 21416 from drawGroundFlora (reported, fails over 32), not from this job (drawcheck-4-1-2e2f92cc6.txt) |
| card probe, 4-1 sideways 844x390, x 1996 / 2000 | card [456..827, 288..377] screen, roof (wants [1916..2096, 5544..5590], cam 1560/5381, zoom 0.722) on screen [257..387, 118..151]: no overlap, the same at 1.5 s and 3 s and at x 2000 (page-probe-2e2f92cc6.txt) |
| seam, measured on the real page (mean column jump over the mist rows) | upright left end 10.8 -> 3.0 (noise), upright right end 23.3 -> 1.2; sideways the old hard edge 115.9 -> gone; the jumps left sideways (1201, 1461, 1672) are in the before stills too: rock painting |

## Stills (stills/, real page of 4-1, scratch 2e2f92cc6 + t-direct-41): looked at
- The 4 caps (stills/upright-under-cap*.jpg, sideways-under-cap*.jpg, the two sheets): the re-cut has no rubble foot hanging under the shelf any more. Each cap ends in a broken rock edge about 90 px (upright) under the shelf top, read as the ledge's root knuckle. At caps 2 and 3 (the back-to-back pair) the knuckle sits on the joint and rises a little above the shelf, as the painting does.
- Dot's card at shelter 1, sideways x 1996 (stills/sideways-under-cap1-x2126.jpg is shot from x 1996): the card is right of him and below the roof, off it (probe above).
- Band ends (band 2's left end and band 1's right end, x 6656), before = ae51d398c-era (67898318f + t-direct-41), after = 2e2f92cc6, both shapes. Before: the mist stops in a straight vertical wall, hard as a cut. After: it thins out over the rock across 81..180 px, the cloud tops roll on into it, no hairline, no step.

## Rough, plainly
1. The fade reads as an airbrush, not a painted cloud edge: at phone zoom the soft end is a smooth vertical smear. The uneven run (81..180 px) shows only faintly. A painted end cap (a cloud edge with its own silhouette, Hugging Face) would read better than any alpha ramp. That is the lead's art call, not code.
2. Upright, at band 2's left end, the band painting's own light bottom line carries into the fade as a thin light strip over the rock (about 230 px long, fading). It is the art's own line, not a seam, but over bare rock it reads as a shelf line in the air.
3. Not from this job (in job 13's stills-fix on a4255b204 too, before the merge and 13b): under cap 3 (x 7924), right of him at about his knee height, a dark see-through box with hard top and left edges, both shapes. Under the back-to-back lips (caps 2 and 3) the shelf's dark underside ends in a hard straight bottom edge, upright. Whose drawing each is, I have not traced.

## Found
- 12c's `must` keeps Dot's card off the roof at x 1996 sideways, where law rects fill the screen (a corner of the roof was the cheapest spot before).
- The headless canvas stub throws in getImageData: mistEnd() returns null and the piece draws 1b's hard end there (tests use a FakeCanvas). On a real page the soft end is drawn.

## Lessons applied
Judge the real screen in every state (both shapes, before and after); check the fact (measured the seam, not eyeballed); one long run at a time; the logs name the head the lead accepts.
