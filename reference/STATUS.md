# Status (one page; rewritten, never appended). Lead: session_01FhBbYNaMzqjyr4Y3Ldjhke. Tue 12-08, updated 9:45 PM ET.

Rules: `reference/RULES.md`. CHECKED = the lead saw it himself; REPORTED = a helper said so. Every time here comes from `date`.
Yesterday's logs: `reference/archive/status/2026-12-07-night.md` (to 12:49 AM 12-08), `2026-12-07-afternoon.md`, `-midday.md`,
`-morning.md`; earlier days beside them. Today's full detail (the hold, freezes 5 and 6, ENG-33U): git history of this page.

## Matt's rulings (standing)
- World 3 goes one level at a time, each released when ready (pieces, then the level, then its release). Levels built direct.
- Every new Dot/Pokey line needs Matt's word. "Just make decisions"; "100% urgency"; "solve the WHY". Only "push" is his.
- Every builder on Opus 5.5 (engine role `engine`, high; xhigh for the hardest); Fable 5.2 an ADVISOR only (role `advisor`).
- "We don't draw art." Painted art only (HF first); a code-drawn stand-in for a major look never ships.
- The HF rule is in project settings (58f06af2b). The HF server still asks a person to approve its sandbox calls.

## 0.10.7 IS LIVE (3-3 Footprints in a Circle; "Something huge in the dark")
- Matt said "Push" 7:14 PM; PR #83 opened 7:15 PM; MERGED by Matt 7:18 PM (main bdd0b7720 = release-0.10.7 5cc4bd3e1's tree).
- CHECKED by the lead (gh api): Publish run 48194894820 success, every job (gates/gates 15.8 min of its 30; the slowest test
  shard, test (3), 43.5 min vs 33.7 on the candidate; deploy.yml's test jobs have NO time limit); pages build 48201647948 success
  on gh-pages 1569029a8 "Publish bdd0b77"; gh-pages version.json build 2026-12-08T19:18:45-05:00 (the merge); its main script
  index-D61w29P2.js holds the 0.10.7 what's-new entry; APK run 48194894735 success, APK v0.10.7-52 on Releases.
- NOT CHECKED: the live page itself (github.io is blocked from here, by curl and by the fetch agent). Matt asked to open it,
  tap Refresh, and look for 0.10.7 on the title screen (8:06 PM).
- Matt's link (EnK5) REPUBLISHED 8:06 PM, version 1796778381-8e03, built from bdd0b7720 (only the commit stamp differs from
  freeze 6). CHECKED by the lead on that build: smoke OK (0 problems); bare33 Normal upright to the exit 88 s, 0 deaths;
  play33b Normal sideways to the exit 184 s, 0 deaths; 0 page errors.
- Links sent to Matt 8:06 PM: live, testers' ?fresh=1#ctest, Releases v0.10.7-52, EnK5. Handoff doc ticked 8:06 PM.
- The reveal question (A keep "it's a sloth" / B hide it longer / C new end line) was never answered: shipped as A (told him).

## Lanes (9:34 PM): FOUR (the most). The lead looks at each every 30 minutes, its branch and logs, not its summary.
- ENG-33V (Next 1), session_01FhBbYNu4PfAgpz4x6vgVzP, Opus high, base main bdd0b7720, t-eng-33v; brief briefs-1208/eng-33v/.
  Push due ~10:10 PM, hard stop ~11:10 PM. The cause (CHECKED in its code, 8:28 PM): the quick player walks under body 1 and out of
  its view, where it hears nothing (gait.ts:988, ~666); run 2 waits for body 1's walk home (gait.ts:563) and is past when it rises
  (:588). FIX 1: he keeps behind a giant walking his way with path left. FIX 2, the lead's ruling (B) 8:35 PM: a player who obeys
  Dot's rule is never trod by a giant walking toward him (now a foot held high over him, a step at most). REPORTED 9:06 PM: 3-3 bare
  320/320 (was 6 rescued), obedient treads 0/80, longest hold 3.9 s (bound 7.4), lock 102/102. Open: an EXPERT bot's own dodge
  (firsttimer gait skill only, allowed 9:06 PM). Its stills must show him at the leg, not air, and no foot through him.
- ENG-34C, session_01FhBbYM95CHSWswJsbD73Yr, Opus high, base fc3980127, t-eng-34c; brief briefs-1208/eng-34c.txt. Started 9:34 PM:
  notes you hear (a voice per note on the audio clock, the drum's way), a band layer per clean phrase, Easy's every-other-note.
  CHECKPOINT 1 ~10:19 PM, push ~12:34 AM, hard stop ~1:34 AM.
  CHECKPOINT 1 9:43 PM ACCEPTED 9:44 PM (RED 5ab5fdc92: humMusic.test, the module not there). Ruled: pitch = the lullaby's notes in
  phrase and beat order, no new data; an early TRUE note rings on its beat; on a hum stage the recorded piece and the drum rest, the
  live band is the music, the cave's ambience stays; 2-9 and threadless World 3 stages sound exactly as before (a test).
- ENG-34D, session_01FhBbYNPYsEinQqLpVFXdLj, Opus high, base fc3980127, t-eng-34d; brief briefs-1208/eng-34d.txt. Started 9:34 PM:
  the exit replays his song (gold/pale), the card's per-phrase tally, no new words. CHECKPOINT 1 ~10:19 PM, push ~12:04 AM.
  CHECKPOINT 1 9:46 PM ACCEPTED 9:45 PM (37ae33d88, RED 6 of 11 on base). Ruled: the card WAITS for the replay on a hum stage (6 s at
  most, any tap ends it; the brief's 'never hold the card' was wrong: the replay played under a 74% scrim); evenly paced, not one
  blur per phrase; stages without hum phrases: the card exactly as now.
- ENG-34E, session_01FhBbYPJLsDPkPFui5niSRW, Opus high, base fc3980127, t-eng-34e; brief briefs-1208/eng-34e.txt. Started 9:34 PM:
  the phrase check (every note reachable on its beat at 85 px/s, both settings; no hazard in a phrase's reach) + a TRUE new-player bot
  and a careful bot on both toys, with never-stuck guards. CHECKPOINT 1 ~10:19 PM, push ~12:34 AM.
  9:42 PM finding: the bar toy's pool lies inside the start phrase's reach on purpose (34A's splash tests). Ruled 9:43 PM (A): the
  ledge row names its put-back stretches (a general field, itself checked); one field on barHarness 'start', no geometry moved.
- ENDED: ENG-34M ACCEPTED 9:34 PM, archived ($4.84, 1.3 h). t-eng-34 9c361266a, code head fc3980127 = main 0.10.7 + 34B 8d8937cea +
  34A b4a3ae168 (one conflict, rolled.units.json, all three lines kept: CHECKED). CHECKED by the lead in its logs: lock 102/102
  unchanged; 192 files 1647 pass / 2 fail, the 2 the mixer reds on ciTests.known.json (red on main, not run by CI); drawcheck 48/48
  PASS. REPORTED: tsc, generalitycheck, timecheck PASS; 0.10.7's gait files all green.
- Rate limit: ENG-34M's session showed the seven-day limit at "allowed_warning" (9:34 PM). Watch it before starting more.

## Next, in order
1. ENG-33V's push: the lead reads its report, stills and logs, plays its built page (bare33 + play33b, four shapes), then a PR
   from t-eng-33v to main ONLY on Matt's "push" (a 0.10.8 for 3-3). Tell Matt what it changes in plain words with a picture.
2. ENG-34C/D/E's checkpoints and pushes; then ONE merge box (34C + 34D + 34E onto t-eng-34, thread.ts is shared by all three).
3. 3-4's other pieces, not yet briefed: DOT IN THE LIGHT (she waits in each lit ring Pokey makes; her wings flash the count-in;
   she flies the lit cave at the end; design rows 16-17); starts when ENG-33V ends (four lanes). The PAINTED ART (HF, the lead):
   hum thread (asleep, lit, gold; plain and knotted), lit cap (dark, lit, sunk), drip (swell, fall, splash), listening ledge, one
   tall grotto backdrop for the fall home; each sized against Pokey from the toys' stills. Every new Dot/Pokey line: Matt's word.
4. ENG-33N (a story line queued at the exit is lost); THUMB's follow-on (t-eng-thumb takes main first, release.md step 8).
5. Matt still to give: Skip tips hiding a level's own story lines; whether his phone shows 0.10.7 (asked 8:06 PM).
6. Follow-ups: deploy.yml test jobs need a time limit (a hung test would hold the deploy 6 hours); drawcheck time (now ~19 min);
   3-3's upright framing (the first screen about 40% dark); Dot over Pokey upright; Dot's wall card covers the head at the closing
   (sideways) and hangs up through the hold; one invisible 'walk' frame before a still step; play33b walks to an old fixed mark;
   t-eng-33k's owed CI; a bare CHILD takes 280-480 s on 3-3; remove scratch worktrees (f5, link4, art33).

## Scoreboard (RULES: levels live / hours per level / dollars per level)
- World 3 levels live: 3 of 9 (3-1, 3-2 in 0.10.6; 3-3 in 0.10.7). 3-3's data was laid in one sitting (DIRECT-33S, 12-07);
  3-2 ~2.2 h; 3-1 weeks.
- Dollars for 3-3: about $375 of helpers and HF (pieces ~$131, DIRECT-33S $31.69, ENG-33Q $25.18, REL-33 $37.11, ENG-33R $41.46,
  HF ~$6.61, ENG-33T $49.47, REL-33B ~$4.41, ENG-33U $37.66, REL-33C $10.04). 0.10.6 cost about $213 for two levels.

## Retro for 3-3 (8:07 PM): where the money went, by cause
- About $150 of the $375 went to faults found AFTER the level was laid, all three in pieces that were called READY:
  the ending did not work for a player who knows nothing (ENG-33R $41; Matt found it), the art was a code-drawn stand-in
  (ENG-33T $49 + HF), and a careful player froze the giant for good (ENG-33U $38 + two re-freezes $14).
- The one change (in code, not a sentence): gaitBots now runs a careful player beside the bare one, under a never-stuck
  guard (tools/inspect/gaitCareful.ts StillWatch, 7.4 s bound on 3-3). 3-4's pieces are READY only when both bots pass on them.
