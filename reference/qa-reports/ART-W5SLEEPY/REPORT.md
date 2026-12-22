# ART-W5SLEEPY report (Pokey's World 5 sleepy frames). Updated 7:34 PM ET, Mon 12-21

## State and exact next step
STOPPED for tonight (the lead, 7:30 PM: no step 2, no create tonight, hard stop 8:30 PM). Step 1 is back and judged by the lead; its
mood is wrong in two rows and the line is wrong in all of them, so **step 1B** replaces it.
**Next step (Tue 12-22, after Matt has seen today's poses, on the lead's word): ONE create, step 1B:**
- create: `--name paint-w5sleepy-s1b --image ostris/aitoolkit:latest --flavor rtx-pro-6000 --timeout 35m --forward-hf-token` (NO bucket).
  21 takes at ~62 s = ~22 min + ~1 min load; ~$1.60 at the full limit. Job so far ~$1.60 of $9; step 1B keeps the job under ~$3.20.
- in it: `mkdir -p /sbx/home/w && cd /sbx/home/w && curl -fsSO <raw>/<commit>/reference/art/w5-sleepy/fetch1b.sh && sh fetch1b.sh <commit>`
  (commit = this branch's tip), then `nohup sh run-s1b.sh > run.log 2>&1 &`. SHEETS_READY: cat back out/sheet-phone.jpg.b64 and
  out/sheet-4x.webp.b64 (~90 KB parts; md5 in run.log). TAKES_READY: cat back takes.tar.b64. Never terminate, never status: the limit ends it.
- back here: `python3 measure.py <takes dir> spec-s1b.json 512` (needs scipy) and put the table beside step 1's (below), then send the lead
  both sheets and the table, and WAIT.

## Step 1B: what changes (spec-s1b.json, run-s1b.sh, fetch1b.sh; gens.py now takes a second picture)
Every take: his own idle frame is **picture 1** (line, colour, identity); where the lead picked a pose, that step-1 take is **picture 2**
(pose only). LoRA 0.3 / 0.2 / 0.1 across the three seeds (the lead: 0.3 and below). The prompt asks for a soft thin warm-brown outline and
painted shading; the negative names black outline, thick lines, flat colour, frowns, brows, teeth, ribbons, mummy wraps. No blue box: he
sits on "a plain flat block of exactly the background grey, no outline" so nothing is drawn that must be erased.
| Pose | Lead's call (7:30 PM) | Step 1B |
|---|---|---|
| droop_3 | none: all three read SAD | idle only; heavy lids, soft level mouth, no frown, no brows (2 takes) + droop_3y: a small yawn (1 take) |
| nod | s2's face on s1's posture | picture 2 = nod s1; eyes shut, small closed peaceful smile |
| sit_1 | s1 (s2 reads sly) | picture 2 = sit_1 s1; eyes shut, content closed smile |
| sitsilk_1 | s1's pose, sit_1 s1's mouth, silk on lap + one arm only | picture 2 = sitsilk_1 s1; that mouth; threads on lap and one arm |
| wiggle_l/r | none: teeth and brows too fierce, wrapped like a mummy | idle only; cheeks puffed, eyes squeezed shut, mouth closed, leaning hard L / R; the SAME 4-6 thin threads lap/waist to seat; belly and bag clear |
| pop_0 | s1's pose and face; wrist wraps must STAY | picture 2 = pop_0 s1; wraps stay on; thin threads snap from lap and seat |

## The line, measured (measure.py; CHECKED, table in reference/art/w5-sleepy/step1/measure-step1.md)
At atlas scale (standing 200 px) and at game size (89 px), his idle against all 21 step-1 takes:
- **His line is warm brown, the takes' is near black.** Idle: the darkest third of his outermost ring averages luminance **79**, colour
  **118,65,44**, and no ring inside the edge is darker than 0.7 x his fur (width **0**). Takes: luminance **6-47**, colour from **6,5,8** to
  **59,43,40**, a dark band **1-2 px** wide at atlas scale in 20 of 21 (wiggle_l_0 s3: 0 px, but its line is still dark, 47). At game size: idle **82**, takes **34-67**.
- **The fur colour is already close.** Idle fur 175,112,69 (saturation 0.61); takes 160-175, 108-117, 68-75 (0.55-0.60).
- **Bar for 1B (proposed):** line luminance >= 70 at atlas scale, a warm line hue (R well above B), no dark band (width 0-1), fur within
  ~10 of 175,112,69. If the prompt alone misses it, the cut recolours the outermost 1-2 px ring to his line brown (a local, $0 step).
- Lowest LoRA in step 1 (droop_3 s3, 0.3) was NOT the lightest line (18): the LoRA weight alone does not set the line; the prompt and
  picture 1 must.

## Also ready (proposal, $0, nothing cut): droop_1/2 and droopwalk_0..7 as a local paint-over
`step2-proposal/lids.py`: finds his eye in each of his own frames (idle and the walk frames: found in all four tried) and paints a lid of
his own eye-patch brown over the top 1/3, 2/3 and ~9/10 of it, anti-aliased. His body stays pixel-identical to idle and walk (the brief's
first ask). Proof: step2-proposal/lids-proof.jpg, lids-proof-head.jpg. Rough: the 1/3 step reads a little like a frowning brow; the lid
edge needs a flatter curve. For the lead to decide after 1B.

## Found
- **403 on create with a bucket mount** (5:46 PM; the same create with no bucket returned a handle ~7:02 PM). Lesson for every paint
  lane: bring files back by cat, no bucket. (One success, one refusal; a second sandbox running at the time is the other difference.)
- `hf_sandbox_fs cat` replies of ~90-100 KB are saved to a file in the session's tool-results folder, not printed: a whole tar comes back
  without filling the context; joined and md5-checked from those files.
- The contact sheet's cells must be tall enough for the pop and wiggle poses (the sandbox's own sheet cut their heads); fixed in sheets.py.

## Money (cap $9 job, $3.50 step 1)
~$1.60 (sandbox 6b29be28b24e6835cb5e82dc, the full 35-min limit at ~$2.75/h; the upper bound, not read from the bill), plus $0 for the
refused create. HF-SPEND.md has every row. Never terminated or status-checked (the lead, 5:48 PM).
