# ART-W5SLEEPY report (Pokey's World 5 sleepy frames). Updated 7:30 PM ET, Mon 12-21

## State and exact next step
STEP 1 DONE and pushed; WAITING for the lead's look. Nothing is cut or extended until the lead says.
**Next step (on the lead's word):** step 2 in ONE sandbox (no bucket, rtx-pro-6000, limit sized to the frame count): droop_1, droop_2 and the
8 droopwalk frames as the smallest edits of idle/walk_0..7 (eyelids + small head tip), nod_0..3, sit_0, sitsilk_0, wiggle_*_1, pop_1, from
the picks below (or the lead's), then the cut (step 3) locally from the brought-back takes. Budget: 1 h 30 from the 7:02 PM handle (to ~8:32
PM), no create after 8:00 PM (the lead, 5:47 PM).

## Step 1: what came back (CHECKED: I looked at every take on sheet-4x.webp and sheet-phone.jpg)
Files: `reference/art/w5-sleepy/step1/` sheet-phone.jpg (each take at game size: standing Pokey 89 px, beside his real idle, on a World 5
backdrop crop; seated takes on a 74 x 62 px placeholder seat), sheet-4x.webp (same layout at 4x), takes/ (all 21 at 512 px; the paint
canvas was 1024), sandbox-sheet-phone.jpg (the sandbox's own sheet: its cells were too short and cut the pop and wiggle heads; the two
sheets above were rebuilt locally from the takes with taller cells).

| Pose | Verdict | Pick |
|---|---|---|
| droop_3 | s1 sleepy but sad mouth + "zz" marks; s2 FAIL: a tear, reads crying; s3 (LoRA 0.3) heavy lids, small frown, softest shading, closest to his sheet | s3 |
| nod | s1 head dropped to his chest, mouth open: reads nodding off; s2 weak (smiling, head barely down); s3 tongue out: reads silly | s1 |
| sit_1 | s1 eyes shut, content, legs over the edge; s2 heavy half-shut eyes + small smile: reads drowsy; s3 FAIL: one eye shut, reads a wink | s2 |
| sitsilk_1 | s1 wrapped in silk, sleepy, faces right; s2 and s3 FAIL: they face LEFT | s1 |
| wiggle_l_0 | s1 mild (scared face, little lean); s2 FAIL: faces left; s3 strongest strain, leans back, threads pulled taut | s3 |
| wiggle_r_0 | all three reach forward right with effort; s2 the clearest silhouette, s3 the most effort | s2 (s3 close) |
| pop_0 | all three read "free" (big grin, arms up, legs kicking); s1 the cleanest | s1 |

## Rough spots, named plainly (CHECKED on the sheets)
1. **Style drift.** Every take has a darker, heavier outline and flatter, more saturated colour than his soft cel sheet (worst at LoRA 0.7,
   least at 0.3: droop_3 s3). At 89 px the outline reads as a slightly darker Pokey. Fix in step 2: LoRA 0.3-0.5 for every frame, and a
   colour match to idle in the cut.
2. **Size.** The seated, wiggle and pop takes came out roughly 15-25% larger than his standing size when drawn at the source's scale
   (visible beside idle on sheet-phone.jpg). The cut scales each frame to his head size, not to the paint canvas.
3. **The blue seat box left its outline.** The model drew the box's black edge lines; keying the blue leaves them (the stray lines on the
   placeholder seats). The cut must erase them where they cross his legs; next time the prompt says "no outline on the box".
4. **Silk vs bandages.** In pop_0 the snapping strands are wide cream ribbons that read as his bandages unwinding, not silk. Step 2's pop
   prompt: thin pale threads, not ribbons.
5. **Facing.** 3 of 21 takes turned to face left (sitsilk s2, s3; wiggle_l s2). A facing check goes in the cut.

## Found
- **403 on create with a bucket mount** (CHECKED 5:46 PM: "API request failed: 403 Forbidden", no handle). The same create with NO bucket
  (6:15 PM call) returned a handle ~7:02 PM. Lesson for every paint lane: "a rw bucket mount on create gets 403 on this account; bring files
  back by cat". (One success, one refusal: strong evidence, not proof; a second sandbox running at the time is the other difference.)
- Large `hf_sandbox_fs cat` replies (~90-100 KB) are saved to a file in the session's tool-results folder, not printed: a whole tar comes
  back without filling the context. Joined and md5-checked by scratchpad join.py.

## Money (cap $9 job, $3.50 step 1)
~$1.60 (the full 35-min limit at ~$2.75/h; the upper bound, not read from the bill). HF-SPEND.md: header row, the refused row ($0), the
row before and the row after. Never terminated or status-checked (the lead, 5:48 PM); its 35-min limit ends it ~7:37 PM.
