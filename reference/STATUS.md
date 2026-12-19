# Status (one page; rewritten, never appended). Lead: session_01FhBbYNaMzqjyr4Y3Ldjhke. Sat 12-19, updated 11:05 AM ET.

Rules: `reference/RULES.md`. CHECKED = the lead saw it himself; REPORTED = a helper said so. Every time here comes from `date`.
Thu 12-17 in full (freeze 4 of 0.10.14, 4-8's five engine jobs and DIRECT-48's merge, every lane's entry and ruling):
`reference/archive/status/2026-12-17.md`. Tue 12-15: `reference/archive/status/2026-12-15.md`. Fri 12-18: nothing ran (closed).

## Matt's rulings (standing)
- CLOSING UP 12-17 (Matt 10:11 PM: "Can we start shutting down? Once everybody's done with what they're working on, let's close it up
  for tonight."): the running work finishes (REL-44's freeze-4 list + CI 50212390097; DIRECT-48's suite), nothing new starts, no fixes
  tonight; each lane reports once and stops; the lead updates Matt's test link only if freeze 4 is green, then closes.
- NORMAL PACE (Matt 12-17 10:38 AM): the all-out "use the week" burn (12-15) is over. The lead runs about five working lanes at a time,
  resumes a lane only when it is needed, and lets waiting lanes sit idle (an idle lane costs nothing; a resumed one re-reads its whole context).
- LANES ARE THE LEAD'S (Matt 12-15 11:37 AM): the lead sets the count (RULES rule 8); every lane looked at every 30 minutes.
- STORY IN A BOX (Matt 12-15 1:36 PM: "That may be the best innovation we've had in this game in a long time."): every new level tells its
  story in boxes on its own ledges (`src/game/direct/stagePanel.ts`); the lead writes their words. Older worlds: a later question for Matt.
- MORE THAN ONE LEVEL AT A TIME (Matt 12-14 2:33 PM). Each level: pieces (engine line) -> the level (data only) -> its release; levels
  built side by side share ONE base (World 4: t-eng-w4base).
- WORDS ARE THE LEAD'S (Matt 12-11 10:28 AM): Dot's and Pokey's lines, 12-word cap per card, named to Matt when the level ships.
- ART IS THE LEAD'S (Matt 12-12 11:42 PM); HF runs from the lead's thread whenever needed (Matt 12-15 5:59 PM). Painted art only (HF
  first); a code-drawn stand-in for a major look never ships. About $10 stays in reserve; "paint" from Matt tops it up.
- NO TUNNEL VISION (Matt 11-18, 12-11): design choices come from fresh helpers deciding for themselves, from PLATFORMER-100-MATT.md.
- Builders on Opus 5.5 (engine high, xhigh for the hardest; levels high; release xhigh); Fable 5.2 an advisor only.
- World 4 (12-11): the lead's mix `reference/design/v2/w4-mix.md`; Matt's page https://claude.ai/artifact/PmoQwr4ok6Znrrs6BwE8WV.

## Live
- 0.10.13 LIVE (4-2 First Glide): PR #90 merged Tue 12-15 (main 8939dee94). APK v0.10.13-58 on Releases (CHECKED):
  https://github.com/mshaffe1111/Sloths-Adventure-/releases/download/v0.10.13-58/app-debug.apk. Site gh-pages d91b46b99 (CHECKED).
- World 3: 9 of 9 live. World 4: 2 of 9 live (4-1 in 0.10.12, 4-2 in 0.10.13).
- 0.10.14 (4-3 Not in a Hurry + 4-4 Both Hands): Matt 11:02 AM Sat: "Lets start... Lets merge first" = his "push". PR #91 OPENED
  11:04 AM, release-0.10.14 5573297cc -> main, not a draft, body = REL-44's PR-BODY.md (footer the lead's session); mergeable_state
  clean (CHECKED 11:05). https://github.com/mshaffe1111/Sloths-Adventure-/pull/91. Matt merges; then the lead checks the three runs
  (Publish game to the gh-pages branch, pages build and deployment, Build Sloths Adventure Android APK), gh-pages and the APK.
- Matt's test link EnK5 (https://claude.ai/artifact/EnK5hmtGubQeKhKEdgignb) = FREEZE 4 e6d5e1dad (version 1797565676-e41a; smoke OK;
  CHECKED), the same code as PR #91 (outside reference/).
- The next release merge adds `thing: 'chimes'` to 4-2's row (level42.ts:355).

## Today, Sat 12-19: what reaches Matt, and by when
1. 0.10.14's merge link: now (PR #91). After his merge: the deploy, gh-pages and the APK link, ~15-25 min after the merge.
2. Then the day's work starts (Matt: "Lets start"), in the order under Next. Times for each are set when its lane starts.

## Lanes (about five working; the lead opens each every 30 minutes: its branch, logs and pictures, not its summary)
Briefs: reference/handoffs/briefs-1215/. accept.ts on t-eng-accept (b70dfd33d); worktree scratchpad/wt-accept. Inherited reds by
ruling: validate.test 40-43 (not in CI). Every lane below is STOPPED since 12-17's close (each one's full entry: the 12-17 archive).
- REL-44 session_01FhBbYLm9adbjQaVGD2qffj (release): 0.10.14 DONE: freeze 4 e6d5e1dad, full set green, docs final 5573297cc.
- DIRECT-48 session_01FhBbYNTBQGR8jv3nPnkTvD (level): 4-8 merge 76da216d5, REPORT final t-direct-48 389ce333e; HELD for the Dot-queue item.
- ENG-MIST session_01FhBbYMBzZuXtU5wUpyCLde (engine): ENG-43FIX ACCEPTED e0c617cdc (in freeze 4). Knows the fern bridge: the polish job.
- ENG-CHIME / QUEUE session_01FhBbYMp8wUe1qx3vhTfktP (engine): ENG-QUEUE3 ACCEPTED 217e7ea6a (lands in REL-45).
- ENG-QUEUE4 session_01FhBbYMQabfxvLBhTeh9pdD (engine): head fa3eec972 (lands in REL-45).
- ENG-CHIME2 session_01FhBbYP7w3sedRAfipSmfzT (engine): head 8b9ee920e (lands in REL-45).
- ENG-46F session_01FhBbYKnwxPDR8grg6tzqV4 (engine): head 8a1d89684. ENG-46B session_01FhBbYNT2y9X5vor7u3eDMY: job 2 for REL-45.
- ENG-45A (archived): e89490b44 (zones #14). DIRECT-45 session_01FhBbYNwtYvPbydP9PD99vu, DIRECT-46 session_01FhBbYJYUHWeTcZkZePpFYm:
  4-5 and 4-6 laid; ENG-46E 9961c5989. ENG-48E/F/G/H: accepted, merged in DIRECT-48.
- No lane-look trigger is armed (deleted 12-17); re-armed when the first lane starts.

## Next, in order
1. 0.10.14: Matt merges PR #91; the lead checks deploy, gh-pages, APK and sends the APK link.
2. The fern-bridge polish engine job (on main after the merge): wider strips where the deck is flat, so the deck's lower edge shows no
   dotted line at a phone's density and the bridges stay well under 400 drawImage calls sideways (384 now); a phone-density check of the
   bridges beside the mist rooms'. Goes out with REL-45.
3. REL-45 (4-5 + 4-6) on main after 0.10.14: ENG-QUEUE3 217e7ea6a, ENG-QUEUE4 fa3eec972, ENG-46F 8a1d89684, ENG-46E 9961c5989,
   ENG-45A e89490b44, ENG-CHIME2 8b9ee920e, ENG-46B job 2; 4-3's own Stage Cleared clue (the lead's words); the chimes-at-once count on
   4-2; `thing: 'chimes'` on 4-2's row; its bar names the lessons-ON trace on 4-6 on the union.
4. The Dot-queue engine item (a kit/lesson line ahead of a level's story line: 4-8's collar line late, the spire line losing its slot
   to lesson.shrine), then 4-8's release from t-direct-48 389ce333e.
5. 4-7 (ENG-47A with its art) and 4-9 (ENG-49A) engine lanes resume.
6. Next HF run (when 4-9 comes near): re-cut 4-9's crown-band and spire-wall with the seam in plain wall.
CARRIED: child N s26 bot late start (a real child makes it, 0.29 s spare); castBots `--input touch` taps; 4-2 updraft-top HUD overlap;
netting frames art repack; 4-2 tapped wind-line drop; Dot over "Touch the door!" (4-8); only the last hint due in a frame is said;
old 4-9 mist band hard ends; the knot stall near x7400; the rest of the 12-17 archive's item 4 list.

## Scoreboard (levels live / hours per level / dollars per level)
- World 3: 9 of 9 live. World 4: 4-1 (0.10.12), 4-2 (0.10.13) live 12-15.
- Session costs seen this morning at archive (whole sessions, REPORTED by the platform): REL-42 $45.93, ENG-ROUTE $48.77, DIRECT-41 $58.16,
  ENG-W4 $34.76, DIRECT-39 $104.90, ENG-45A $53.08 so far. Hours and dollars per level for 4-1/4-2: to be written up with 4-3/4-4.

## Lane log (today)
- 11:02 AM Matt: "Lets start... Lets merge first".
- 11:04 AM: drill done (no notifications; main 8939dee94 an ancestor of release-0.10.14 5573297cc; no open PRs; package 0.10.14).
  PR #91 opened (not a draft); 11:05 mergeable_state clean (CHECKED). 12-17's page saved to archive/status/2026-12-17.md.
