# LEAD-1209: the lead's plays on the real page

## pagebot.mjs: how the lead plays a level to the exit (from 12-09)
- The castBots first-timer bot (tools/inspect/firsttimer.ts FirstTimerRun) decides each frame against the PAGE's own engine (vite dev).
  It gets no help: the page's start grace, Dot's cards, lives, respawns, camera and lessons are all real.
- Input goes through the game's touch path (RealPlay's real input: triggerTouchMove/Up/Climb on engine.input). Key state does not
  work here: the page re-reads it, and every jump fell short.
- A bot "rescue" (put past) counts as a fail. Dot's cards that wait are tapped after 2 s on screen. Stills come every 15 s.
- Usage: `node pagebot.mjs <stage> <kid|adult|child|middle|expert> <normal|easy> <upright|sideways> <outdir> <port> [layout] [seed]`,
  with vite dev serving the branch: `npx vite --port=<port> --strictPort --host=127.0.0.1`.
- Two of my early tries were wrong; neither was a game fault:
  - a tape replayed by clock diverged at once (the headless run has no start grace and no life-loss respawn);
  - a callback wrapper dropped the HUD's arguments and crashed the screen.

## 3-4 "The Humming Glowworms", t-direct-34 at 34833a217 (code 6cac4fcd), played 5:55 PM (CHECKED: I ran it and read the stills)
- adult, Normal, upright 390x844: SHRINE at game 146.0 s. Lives lost 0, hits 0, rescues 0, page errors 0, console errors 0.
  Pokey's closing line was on screen: "They were humming it the whole time."
- middle, Easy, sideways 844x390: SHRINE at game 168.6 s. Lives lost 0, hits 0, rescues 0, page errors 0, console errors 0.
- Seen in the stills: the grotto stretch reads very dark upright, with Pokey small in it. DIRECT-34 had already named it rough; it
  goes to the engine follow-ups (lit water surface, grotto light).

## 3-5 EARLY PLAY at t-direct-35 5eae550c3 (6:01 PM, CHECKED; not the final: the throw and curtain skills are not merged yet)
- adult, Normal, upright: SHRINE at game 149.6 s. kid, Easy, sideways: SHRINE at game 141.8 s. Each: 0 lives lost, 0 hits, 0 rescues,
  0 page errors, 0 console errors.
- FOUND: Dot's lines lag far behind their spots (3-5-early-said-5eae550c3.txt, each line's game time and x when it came on screen).
  | Line | Laid at | On screen (Normal) | On screen (Easy) |
  |---|---|---|---|
  | border | 1650 | 1790, and again at 5078 | 5597 |
  | "In the moss! Hold still!" | 2650 | 4011 | 3202 |
  | "Don't. Move." | 2820 | 6122 | 6471 |
  | the pebble | 8450 | 9087, and again at 10229 | 9015, and again at 10248 |
  | Dot's closing reply | 16700 | never shown before the shrine at 18300 | never shown |
- WHY:
  - Dot's guide keeps 10-12 s between cards (STAGE-RULES §6).
  - The first 3,000 px also fire the dark fallback card (it waits for a tap), the rope lesson "Flick up by the post to grab on." and,
    on Easy, World 3's fern line. The curtains' bare roots are laid as ropes (lay.ts roots -> Rope), so the rope lesson fires.
  - 3-5's own lines sit 170 px apart (the curtain pair) and 100 px apart (the closing pair).
  - A card cut short is shown again later (the border line, the pebble line).

## 3-5 at 038358544 (DIRECT-35 after ruling (C)), played 6:31 PM
CHECKED on the page (wt35p, vite 5198, fresh save). adult Normal upright SHRINE 211.6 s; kid Easy sideways SHRINE 207.2 s; each 0 lives,
0 hits, 0 rescues, 0 page errors, 0 console errors. The lines trace (`trace.py` against `says.mts`'s spots) PASSES both: every Matt line
within 600 px of its spot except the curtain line (1,254 / 1,611 px, behind the rope lesson, allowed). FOUND: Dot's closing reply is on
screen ~1 s before the shrine scene replaces it (cut off in effect); sent back: exit out ~700 px. Asked: the pebble line shows twice.
Files: 3-5-plays-038358544.jsonl, 3-5-trace-038358544.txt.

## 3-5 at 83b431809, played 7:09 PM
CHECKED on the page: adult Normal upright SHRINE 210.6 s; kid Easy sideways SHRINE 222.3 s; each 0 lives/hits/rescues/errors. Lines trace
PASS both; Dot's reply ~3.5 s on screen before the shrine (fixed). FOUND: Dot's first card is now ZONE_LINE.dark "So dark. Follow the
fireflies." (no fireflies on screen; the still at 3 s shows awake glowworms) where it was darkStill: from 1c3746363's zone split. Sent back.
TOOL NOTE: after a checkout in wt35p, restart vite: a stale module instance left the bot unhooked (`{"none":true}`) twice.

## 3-5 FINAL 2413f4448 (DIRECT-35's final head), played to the exit 7:18 PM
CHECKED on the page (fresh save, vite restarted after the checkout): adult Normal upright SHRINE 210.5 s; kid Easy sideways SHRINE 224.1 s;
each 0 lives, 0 hits, 0 rescues, 0 page errors, 0 console errors; the end scene "World 3 · All Ferns Look Alike". First card is darkStill
("Too dark? Stand still. The glowworms will wake.") again. Lines trace PASS both (3-5-trace-2413f4448.txt): every Matt line within 600 px
of its spot (curtain line 1,301 / 1,685 px behind the rope lesson, allowed); Dot's reply ~3 s on screen before the shrine. Sheets:
3-5-adult-normal-upright-sheet.jpg, 3-5-kid-easy-sideways-sheet.jpg (read: heads, curtains, petals, Easy hearts, Dot's cards; dark by
design). child Normal sideways was cut at 420.8 s (x 25,144, one heart down, 0 lives) by a container restart; rerun started.

## 3-5 FINAL 627fbf902, played 7:54 PM
CHECKED on the page (wt35q, vite 5197): adult Normal upright SHRINE 232.1 s; kid Easy sideways SHRINE 226.5 s; each 0 lives, 0 hits,
0 rescues, 0 page errors, 0 console errors. The keepsake card ("A tarnished medal") opened at x ~2,680 and paused the stage until closed
(pagebot now closes a find's card after 2 s; before that all three runs sat on it). Lines trace PASS both (3-5-trace-627fbf902.txt).
This head lays the keepsake in plain sight; REL-0109's lay.ts fix (2f842ed92) hides it by a fern: the release's page plays check that.
