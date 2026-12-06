# Status (one page; rewritten, never appended). Lead: session_01FhBbYNaMzqjyr4Y3Ldjhke. Sat 12-05, updated 10:31 PM ET.

Rules: `reference/RULES.md`. CHECKED = the lead saw it himself; REPORTED = a helper said so. Every time here comes from `date`.
Saturday in full: `reference/archive/status/2026-12-05-evening.md` (and -afternoon, -midday, -morning). Friday: 2026-12-04-*.

## Matt's rulings (standing)
- WORLD 3 GOES ONE LEVEL AT A TIME, each released when ready: that level's new pieces, then the level, then its release.
- 3-3 NEXT. 3-3's exit: THE GIANT'S LAST STAMP BREAKS THE PACKED MUD WALL (no lying-down ramp). 3-3 = Inside, the board's mix
  (`reference/plans/W3-ONE-GAME.md`; t-board-33 3-3.md s6). New levels are built DIRECT, as data (like 3-2).
- Every new Dot/Pokey line needs Matt's word. Painted art: Hugging Face first, the lead decides each job (the giant included); the HF
  allow rule in .claude/settings.json needs Matt's own words ("add the Hugging Face rule").
- Sat 2:15-2:30 PM: "just make decisions"; "100% urgency ... put expectations out there and meet them"; "scrap the engine" rather than
  perfect it; "solve the WHY"; "use Fable 5.2". The lead decides; only "push" is his.
- Sat 8:37 PM: "At 930... Lets call it a day." Work stops at 9:30 PM; one quiet check at 10:30 PM (is 0.10.6 live), nothing else.

## Where the line stands
- RELEASE 0.10.6 "Down into the dark" (3-1 Into the Grotto + 3-2 Glowworm Path): Matt 8:34 PM "Release it"; PR #82 opened 8:34 (not
  a draft; head 70bf3a485), MERGED BY MATT 8:36 PM, merge commit 2c2a49d65 (CHECKED). Three all-green full runs on the same game
  bytes before it (47565268323 on c57fcac6f, 47573671196 on abf4f248c, 47583347278 on 70bf3a485). Report:
  `reference/qa-reports/REL-31/FINAL.md`. Matt's test link = the frozen head's build (version 1796506973-ecb3).
- AFTER THE MERGE (started 8:37 PM, CHECKED): APK build run 47594012393; publish run 47594012523 (tests + gates again, then publish;
  ~100 min for 3-1's list, so ~10:15-10:30 PM). APK: run 47594012393 SUCCESS; Releases has "Sloths Adventure v0.10.6
  (Dec 5, 2026)", tag v0.10.6-51, app-debug.apk (CHECKED 8:40 PM). LIVE (10:31 PM check, CHECKED by gh api): publish run 47594012523 SUCCESS
  (ended 9:56 PM); gh-pages commit be2d7334c "Publish 2c2a49d" 9:56 PM, its version.json build 2026-12-05T20:36:34-05:00 (the merge);
  "pages build and deployment" 47600756127 SUCCESS (its twin 47600756185 cancelled, GitHub's duplicate). package.json at the merge:
  0.10.6. NOT CHECKED: the live page itself (this container cannot reach github.io); Matt's Refresh on his phone is the last proof.
- Lanes: 0 of 4. Every helper archived (REL-31 7:17 PM, ENG-33B 4:44, ENG-COV31 2:59, ENG-31FIX, ART-33 2:33).

## Next (Sun 12-06), in order
1. 0.10.6 is published (above); Matt's Refresh shows it. Tick Matt's handoff doc (methods/release.md
   "After the merge" 6); the 15-minute retro. If the publish failed: the failing job's log line, a small fix PR from main.
2. FIRST ENGINE JOB (Fable high): split 3-1's seed-list check across shards (it takes 72-100 min alone on a runner; cap now 180).
3. 3-3: its pieces on t-eng-33b (K5 pacer, K6 body + camera, K7 frogs; K6's unit suite never finished) get the full set on GitHub
   (candidate.yml runs on t-* pushes); then ONE direct level builder for 3-3. Painting can start now that 3-1 and 3-2 are out (HF rule:
   Matt's words).
4. Logged follow-ups (not urgent): castBots glow-waiting bot; trace 3-1's 9 new stuck lines (FINAL.md); 3-1-sky upright
   drawImageScreens 6.90 of 7.5 (watch); funcheck's 22 World 1 reds and validate/world1's 12 (old, named in PR #82); COV31's docs-only
   97d190d5c to land with the next engine merge; creep + ocelot unpriced when 3-2's draft is listed; no bot waits out a spore cloud; Easy
   reads harder than Normal at a puff-lit rim (2.32 vs 1.97 bits); engine job 5 (lay closes the way down on 11 of 172 raw seeds); tower
   wall squares have no ring; drawBranchArt; split 3-1's one list check (item 2).
5. MON 12-07 6 PM ET: the decision point (levels live, hours and dollars per level).

## THE WHY (Sat, CHECKED) and its fixes
(1) 3-1 sat on the shared level maker, so 3-1 fixes moved other stages -> a world's change is its kit's choice; (2) the full set ran
only at release, ~6 h in one box, so reds came days late -> the full set on GitHub in ~1-1.5 h on every release-* and t-* push; (3) time
went into polishing the level maker -> no polishing; new levels built direct, as data. Today proved (2): every red surfaced in one run.

## Cost (CHECKED from session records)
Sat: ENG-33A $37.33; ENG-33B $88.22; ENG-31FIX $68.96; REL-31 $38.18; ENG-COV31 $8.95+ (later turns not read); ART-33 $5.41.
Saturday's helpers: about $247 (COV31 counted at its 2:50 line). Fri: REL-W3 $61.77; ENG-REDS no cost line (a GUESS of $30-40). The lead's own session is not counted here.

## The lead's own misses (Sat; full list in the evening archive)
Typed times (several notes carried a time typed or guessed ahead of `date`, up to 2 min; the last at 4:54 PM, logged); the wrong
stumps.test claim (3:14, corrected 3:16); "360/360" castBots runs (it was 180/180; corrected 4:19). Fix: `date` in the same step as
every message that carries a time; count rows x seeds before writing a total.
