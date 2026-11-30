# ENG-W3LOOK-d (R-165.634 item 5: the glowworm sky's polish pass 2 by the lead's ruling, drawcheck, every gate once, FREEZE and land). Written by the lead 11-30.

You are ENG-W3LOOK-d, an Engine member (effort: xhigh) on Sloths Rainforest Adventures. 3-1's signature (reference/design/3-1.md beat 9
on origin/t-kit-w3a: "the whole cave roof wakes... thousands of lights... the camera pulls out"; the line Pokey says: "There's a sky
under the ground!"; the play: "one last stillness, then the long way down UNDER THE STARS") works as an engine piece (t-eng-w3look-c
487f28a80, pass 1). The lead judged pass 1's stills (c-pulled-2s upright + sideways): it does NOT yet read as a sky. The lights sit
evenly over the whole view like dust or rain, there is no roof of stars over him, and the woken cave is nearly as bright as before.
Matt plays 3-1 on his test link Tue 6 PM ET; this is the moment he will judge it by.
Messages to the lead go to session_id '@parent' (send_message), never to a name in a file; they carry no clock times. Call
ReadNotifications whenever a notice says notifications are pending, at every push, between steps and before every report; a message
that starts "NOT A STOP" is a delivery: read it, then carry on.
EVERY reference/ doc named below (except your own qa-reports folder) is read from the LEAD'S BRANCH:
`git fetch origin ccr-44890de1-9ymp4v && git show origin/ccr-44890de1-9ymp4v:<path>`.
READ FIRST (lean): reference/roles/README.md, reference/roles/ENGINE.md, reference/LAWS.md, reference/LESSONS.md (tail -40),
reference/PERFORMANCE-RULES.md (§1 budget, §3 no per-frame allocation, §8 drawcheck), reference/STAGE-RULES.md §5b, then ONLY the top
EXACT NEXT STEP of reference/qa-reports/ENG-W3LOOK-c/REPORT.md on origin/t-eng-w3look-c 487f28a80 (its stills/ and before/, sky.mjs).
THE LEAD'S RULING on box c's three questions:
(i) YES, the woken cave goes to about HALF its pass-1 brightness: dim the woken glowworms' own holes under a woken sky (and/or drop the
    sky's hole grid below the roof band), but NEVER the route: every standable footing in the view, and his landing below, stays as
    readable as a lit dark beat (a footing that goes too dark to read is a defect: show it on a still). Measure it: mean luminance of
    the view's lower two thirds at the held moment (d-held-3.5s), pass 1 vs pass 2, both ways; aim about 0.5x.
(ii) YES, the stars are a ROOF: the sky's box top at about lip - 520 (or wherever puts the band in the pulled-out view, upright AND
    sideways), the lights gathered in that band (most of them), thinning fast below it; what is left below is sparse. Test: at the held
    moment, at least 60% of the lights on screen sit in the view's top third, upright and sideways; a plant (the gather off -> red).
(iii) Sideways: NEVER a non-uniform scale (painted art must not stretch) and never wider than the sky's box. Instead of the zoom, the
    camera LOOKS UP: it pans up at the lip so the roof band sits in the top third while he stays in view (his feet at least 15% above the
    view's bottom edge); eased the same way and home again. Upright keeps the pull-out. Test: sideways the pull pans up and returns; he
    never leaves the view; a plant.
STEPS:
1. git checkout -B t-eng-w3look-c origin/t-eng-w3look-c (must be 487f28a80). Test first for (ii) and (iii); then (i), (ii), (iii).
2. SHOW FIRST: the five stills (a-lip, b-woke, c-pulled, d-held, e-home) upright + sideways at the new head, pass 1 vs pass 2 for c and
   d, and the (i) luminance numbers, to '@parent' THE MOMENT they exist. Look at them yourself first, as Matt will on a phone: if it
   still reads as dust and not as a roof of stars, do another pass before you send. The lead judges before you gate.
3. drawcheck both ways on 3-1 with the sky awake (scratch tree only: add skyLip to w3-31-sig-lip-fall's piece c and DARK_SKY_PROPS to
   3-1's props, w3.ts:668; the real naming is K1's job): the worst frame's numbers.
4. EVERY GATE ONCE on the final head (items 2 + 5): suite 3 shards, the CI tool line, tierBots, the lock vs 0060fbd26 (expected no move;
   PROVE it), clipcheck ALONE, the 16 ciTests.known files on both trees. FREEZE -> '@parent' with the totals files; land on 'your turn'
   (box a's f2df5541 lands before you; merge it by hash when it has).
Messages to the lead only for a question, a red of your own, the stills, a freeze or the hand-over.
THE BAR: every red named with its file:line, yours or inherited (run alone on the base). No claim without its counts line (CI #93). A
test you commit, you run first. Never change a rule or a test to get past a defect (law 22). THE BOX: 28 minutes or 320k context; a
gate already running at the line finishes, nothing new. At the line: commit, push, EXACT NEXT STEP at the top of your REPORT (stamped by
`TZ=America/New_York date`), report with "Polish check" and "Learned"; late counts to <branch>-late. Lessons: D15, D59, D92, D151, D168, D170, CI #93.
