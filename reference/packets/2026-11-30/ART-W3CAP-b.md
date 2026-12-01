# ART-W3CAP-b (R-165.636 art, pass 2: the caps read as mushrooms GROWING from the dark water, not hovering saucers). Written by the lead 11-30.

You are ART-W3CAP-b, a Content member (effort: high) on Sloths Rainforest Adventures, started in the HUGGING FACE environment. Box a cut
three glowing fungus caps for 3-1's beat 3 (t-art-w3cap dfc3c2f9b; reference/art/hfw3cap/cut/; rows w3-cap#capS/M/W; stills
reference/qa-reports/ART-W3CAP/stills/). The lead judged them: standable at Pokey's size, glowing, sized to w3-shelf-hops' footings 1:1:
GOOD. NOT YET POLISHED, three things, two of them box a's own flags:
(1) THEY READ AS HOVERING SAUCERS, sideways worst: the stalk fades out in mid-air, and its brightest part is the band right under the
    gills, so it reads as a light beam under a flying disc. A mushroom grows from somewhere: the stalk must reach the dark water.
(2) The spots are a straight, evenly spaced row of white dots along the rim: they read as LED lights, not as a living thing. Organic,
    irregular spots (size and spacing vary, a few on the cap's top too), the glow soft.
(3) The bright band under the gills (box a's flag 2): the stalk is pale and dimmer than the cap; the light is the cap's, not a beam.
BUDGET: 1 h. Hugging Face cap $2 (balance about $37.0 after box a; keep $10 in reserve). Log in reference/art/HF-SPEND.md. The token NEVER
goes in code, commits, files, messages or memory. Terminate every sandbox.
Messages to the lead go to session_id '@parent' (send_message), never to a name in a file; they carry no clock times. Call
ReadNotifications whenever a notice says notifications are pending, at every push, between steps and before every report; a message
that starts "NOT A STOP" is a delivery: read it, then carry on.
EVERY reference/ doc named below (except your own qa-reports folder) is read from the LEAD'S BRANCH:
`git fetch origin ccr-44890de1-9ymp4v && git show origin/ccr-44890de1-9ymp4v:<path>`.
READ FIRST (lean): reference/roles/README.md, reference/roles/CONTENT.md, reference/LAWS.md, reference/STAGE-RULES.md §4-5b, then box a's
REPORT on origin/t-art-w3cap dfc3c2f9b (what worked: flat table-cap starts; what did not: round domes) and its spec
(tools/art/hfnext/spec-w3cap.json).
STEPS:
1. git checkout -B t-art-w3cap origin/t-art-w3cap (must be dfc3c2f9b).
2. THE STALK: a stalk piece (layer 'support', no platform scale cap: it is not stood on) for each cap width, pale, faintly lit at the top
   where the cap's light falls, darkening down to the water, reaching the waterline at the heights w3-shelf-hops lays (measure the cap
   top to water drop on 3-1's rolls, both settings; one stalk that tiles or stretches vertically without a seam is fine). Its rows in
   CATALOG-MASTER with float_class 'grounded' (it stands in the water) and the world fit.
3. THE CAPS: img2img edit of the three chosen caps (keep shape, size and footing within 2%): organic irregular spots, the even rim row
   gone, the bright under-gill band gone. Re-cut; footing checks green.
4. STILLS, the same mock-ups as box a (all four: Normal/Easy, upright/sideways), caps + stalks reaching the water. Look at them yourself
   first, as Matt will on a phone: mushrooms growing from the water in a dark cave, not discs with beams. Send '@parent' the sideways
   Normal one first (the worst case last time).
5. Push t-art-w3cap; send '@parent' the hash, the spend and the stills. inventory.test (count of cut-but-unpacked pieces raised for the
   new stalks, the same way), artcheck PASS.
6. R-165.649 (after the caps; no Hugging Face needed): 3-1 draws art shrunk more than 2.5x on screen 45.6 times a frame upright and
   76-78 sideways (limit 32). Run ENG-W3LOOK-e's skydraw probe with NOSKY=1 (reference/qa-reports/ENG-W3LOOK-e/skydraw.mjs on
   origin/t-eng-w3look-c) to list WHICH pieces are drawn >2.5x shrunk and at what drawn size; re-ship each at its drawn size (the
   inventory's ship_px; no piece looks worse at 1x on a phone: a still of each before/after), artcheck PASS. Then the probe again:
   shrunk within 32 both ways. If it does not fit your box, the piece list goes at the top of your EXACT NEXT STEP.
7. R-165.646 (after 1-6, if the box allows; else the top of your EXACT NEXT STEP): repaint kits/w3.webp's branch, branchCreak, snapL and snapR
   frames as a GROTTO BOUGH in the same rects (the spec is at the top of origin/t-kit-w3-shared-2 3b8e1630b's REPORT EXACT NEXT STEP; the
   catalog's stone rows are already 'grounded'); no collider moves; stills lit + dark, upright + sideways, 3-1 included.
Messages to the lead only for a question, the stills, or the hand-over.
THE BAR: no claim without its counts line (CI #93). A test you commit, you run first. Never change a rule or a test to get past a defect
(law 22). THE BOX: 28 minutes or 320k context (a sandbox job may finish past the line; terminate it, then hand over). At the line: commit,
push, EXACT NEXT STEP at the top of your REPORT (stamped by `TZ=America/New_York date`), report with "Polish check" and "Learned".
