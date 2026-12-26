# The real 8-10 (DIRECT-62, Sat 12-26)

8-10 on the map is the Night-Wing Monarch's own level: three rounds in one stage, nobody is beaten. The old fight is out.

## What a player sees now
- **The map and the start card:** "Let her read to you." Her talk (first line changed: he did take the long way), the card with Dot's "Shut your eyes when I say, Pokey.", then the level. No "FIGHT!", no clubs.
- **At the top:** her pages as small windows, her own painted page: three groups, the round he is in drawn big; a page not read yet is its dark shape; they glow for what she would read him now. Easy has six.
- **From round to round:** she carries him to the second wood; to the third the picture goes dark a moment. One set of hearts for all three; a lost life puts him back at the start of the round he is in; cut off by the phone, he goes on in that round.
- **After it:** GOOD NIGHT · NIGHT-WING MONARCH, her talk, then the story goes on. The save opens World 9.

## Files
| file | what |
|---|---|
| `direct/level810.ts` | the three woods side by side; the toy pages (8-70, 8-71, 8-72) read their rows from here |
| `pieces/monarchNights.ts` | from round to round, the page count |
| `components/PageWindows.tsx`, `pageWindows.css` | the windows; any piece can have them (`StagePiece.windows`) |
| `level810.test.ts` | its own tests |

## Faults found on the way, cured
1. **Round two, since the toy:** taken out of a flower with his last heart, no life was lost and he played on with none.
2. On his last heart he lay flat under her open wings, as if struck. She has him in her feet, asleep.
3. Her line's box stood over her face as she let go of the bough. It opens only when she is off, box and words as one.
4. His feet stood under the drawn Kick button on the smallest phone (320 x 568).
5. Asleep at the right end of round one, sideways: 467 draws a frame, the limit is 400. Now 193, the picture the same.
6. Mine, for ten minutes: I stopped 8-10 loading 8-2's two big sheets, and Dot was gone from his head. She is drawn from one of them. Put back.

7. The level's own sign stood over Dot's first words. Nothing begins till it is gone (`how-it-begins.jpg`).

## Plays, on bf7438a15, the real built page, by script on touch, from the map to the talk after it
| who | held | result |
|---|---|---|
| Normal | upright | won, 165 s, no heart lost |
| Normal | sideways | won, 135 s, no heart lost |
| Easy | upright | won, 90 s |
| Easy | sideways | won, 90 s |
| Normal, thumb always down (on 1930f06d1 and after) | upright | a life every 52 s, Dot tells him again, the kind card after the last (`who-never-shuts-his-eyes.jpg`) |

No child and no hand of mine has played it: the finger is a script that sees what she does.

## Gates on bf7438a15
Speed (8-10, 8-71, 8-72, 8-2) PASS, chunkcheck PASS, first loads of 8-10 hold, type check, generality, artcheck, knowncheck PASS. Clipcheck PASS, begun on 23e1cba7d. Keyboard PASS.
roadmapcheck fails here on 11 old commits this checkout does not have. timecheck fails on two old stamps in DIRECT-810/REPORT.md. The full list: started 2:28 PM ET, its end is told to the lead.
Not run: paintcheck, a phone, sounds listened to.

## Out, with the proof
`monarch-anim.webp`, `lair-monarch-calm.webp`, `lair-monarch-rage.webp`, `lairplates-monarch.webp`: in the built game of c1707db7 none of the four exists as a file and no screen or word names them; only the picture inventory listed their names (written new).
With the fight: `bossDefs` 8, `monarchSprite`, `monarchAtlasData`, `monarch-atlas.webp`, `lairMonarch`, `lairMonarchObjects`, `bossBat` (the crowned bat), the small red-eyed bat in `bossArt`.
**Test lists that lost 8, as they lost 7 with 7-10:** bossAI, bossEasyBar, bossOverPad, drawCountsLair, giantBoss (her five tests), level710, artCutin. In their place: `level810.test.ts`.

## Left in, unread
`free-monarch` in guardiansfree.webp, two frames in story/hd/guard-2.webp, the bat in boss-atk.webp: each a corner of a sheet others use.
