**FINDING: 8-3 (sent to the lead 4:27 PM).** Four Normal tiers worse, passes unchanged, every moved run still at the shrine:
kid N lives 34 -> 35, hits 118 -> 120; child N lives 174 -> 184, hits 234 -> 215, median 416.9 -> 410.2 s; middle N hits 60 -> 62, lives
94 -> 93; expert N lives 71 -> 75, hits 59 -> 56. The lives are "pit" lives, moving both ways seed by seed (child N seed 29: 6 -> 12;
middle N seed 29: 9 -> 3). One-reader replay of the 25 moved runs (scratch tree at 16d9d4f9d, `tools/replayst.sh`, `tools/verdict.py`,
`replay/8-3-verdict.txt`): **the heart-fall gap reader alone** (engine.ts:10305 switched back to `p.x + p.width / 2`) returns 25 of 25
to their base rows; kick, behind, tip band and the untouched control leave 25 of 25 as head. The same reader as 8-2's move, accepted
12-20 7:19 PM; 8-3 is a heart-fall stage (MIDPLAY's survey) that nobody had run. **ACCEPTED by the lead (its reply queued 4:28 PM): the 8-2 ruling covers it, a correct read is not re-tuned to match a wrong one; nothing changes in the code. The lead also set the rule for the rest: a move that is the heart-fall reader alone, with every PASS count unchanged and every moved run at the shrine, is logged the same way and the lane goes on.**

**8-5 (sent to the lead 4:48 PM as a STOP under its rule: one moved run went PASS to FAIL; ACCEPTED, below).** Four Normal tiers moved; every tier's PASS
count stayed or ROSE: kid N 0/40 both, lives 73 -> 76; child N 7 -> 8/40, lives 326 -> 338, hits 12 -> 11, median 299 s both; middle N
10 -> 11/40, lives 265 -> 259, median 202.8 -> 203.9 s; expert N 26 -> 27/40, lives 112 -> 122, median 185.7 -> 187 s. Every moved run
ends at the shrine (a pass also needs 0 rescues): PASS -> FAIL child N seed 37 (0 -> 2 rescues, 17 -> 24 lives); FAIL -> PASS child N 5
and 21, middle N 37, expert N 25; the rest fail on both (`replay/8-5-moved-runs.txt`). One-reader replay of the 15 moved runs
(`replay/8-5-verdict.txt`): **the heart-fall gap reader alone** returns 15 of 15 to base; kick, behind, tip band and the control leave
15 of 15 as head. Every moved life is a "pit" life. **ACCEPTED by the lead (its reply queued 4:48 PM) under the 8-2 / 8-3 ruling: the same correct read, moving runs both ways by seed. Moved, ACCEPTED, heart-fall reader only; the one PASS to FAIL is child N 37, the four the other way child N 5 and 21, middle N 37, expert N 25.**

**The 45 covered.** This lane: 6-9 7-1 7-3 7-5 7-7 7-9 8-3 8-5 8-8 (9; 7 IDENTICAL by rows and text, 8-3 and 8-5 moved by the
heart-fall reader alone). ENG-MIDCAST-B: the other 36, all IDENTICAL by rows (t-eng-midcast-b 4b3c39eb7,
reference/qa-reports/ENG-MIDCAST-B/REPORT.md; REPORTED by it, not re-run here). The lists met between 1-4 (its last) and 8-3 (mine). No
stage on either side moved through any reader but the heart-fall gap; the danger watch, back on the base's read, moved nothing.
**Stages not run: none.**
