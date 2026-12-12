# 3-9's painted pieces (the lead, 12-12; HF-SPEND.md "2026-12-12 (3-9's painted pieces, round 1")

Painted on Hugging Face in ONE sandbox. First 27 bases (spec-39a.json: Qwen-Image + the style model 0.8, flat light grey ground),
then image edits from the picked bases (Qwen-Image-Edit-2511): spec-39f.json (the cub's iron collar, the mum's poses, the rolling
ball, the salamander asleep, the crack lit), spec-39g.json (the cub's seven poses, from the iron-collar cub), spec-39h.json (three more shoulder-push takes, all rejected). spec-39e.json was the
first edit run, stopped after 3 takes (below). For ENG-39A's and ENG-39B's plan art lists.

`cut/` is keyed WebP (clear pixels black, `exact`, no light fringe), cut by `cut39.py` (it keys the flat ground, a painted cast shadow
and a white sticker rim, trims, and draws every pose of one animal at ONE scale, except a walking pose, which keeps its stand's length).
Every file is at **4 px per world unit**; `cut/sizes.json` gives each file's px and WORLD size. Pokey is about 89 world px tall.
Everything faces RIGHT; mirror for left.

| piece | file | world size | for |
|---|---|---|---|
| the jaguar cub, standing | cub-stand.webp | 68 x 51 | ENG-39A (the cub on the bridge) |
| the cub's poses | cub-stride (same length as the stand), cub-crouch (growl), cub-pounce, cub-sit, cub-lie (head on paws), cub-chin (sitting, the collar shown, one tear) | see sizes.json | ENG-39A; the shoulder push = cub-crouch tipped up a few degrees under the rising post (no push file) |
| the thorn-wood post / log | bar-post.webp / bar-lying.webp | 21 x 110 / 110 x 21 | ENG-39A (the wall the cub lifts) |
| the pangolin mum | mum-stand, mum-stride (same length: alternate them), mum-sniff (up on her hind legs), mum-curl (round the pup) | 90 x 36 standing | ENG-39B |
| her ball | ball-curl.webp | 36 x 33 | ENG-39B: drawn UNROTATED while rolling (rock, squash, a code dust trail) |
| the pup | pup-stand.webp, pup-curl.webp (carried) | 26 x 14, 22 x 16 | ENG-39B |
| the blind salamander | sal-walk.webp (its glowing tail), sal-doze.webp (asleep) | 71 x 20, 41 x 22 | ENG-39B |
| its home crack | crack.webp, crack-lit.webp (cross-fade when it is home) | 75 x 108 | ENG-39B |

Picks: cub-s11 (then its iron collar, cub-iron-s11), mum-s37, ball-s23, pup-s23, pupball-s23, sal-s11 (flipped to face right),
crack-s11, bar-s23; cub-stride-s23, cub-crouch-s23, cub-pounce-s23, cub-sit-s23, cub-lie-s23, cub-chin-s23; mum-stride-s11, mum-sniff-s11, mum-curl-s11, sal-doze-s11, cracks11-lit-s11.

**The collar is IRON.** The bases wore a wreath of thorny vine; the story in the code (storyWorlds.ts, Meeca's note: "Every guardian
wears an iron collar with thorns on the inside") and the Prowler's painted collar are iron. The lead caught it after 3 pose takes,
stopped that run (spec-39e), re-painted the collar first (cub-iron s23 and s37 rejected: spikes pointing OUT, a dog's collar) and
painted every pose from it.

Rejected: every cub-push and cub-shove take (a wooden beam painted in, the cub standing like a person, a noisy ground, an extra paw on its back): the push reuses the crouch; cub-stride-s11 (a speckled ground), cub-crouch-s11, cub-sit-s11 and cub-lie-s11 (it stayed standing), cub-pounce-s11 (motion lines), cub-chin-s11 (kept s23); cub-s23/37/53 (s53 a heavy eye patch and a sticker rim), mum-s11 (white ground), mum-s23 and s53 (sticker rims), ball-s11
(half curled), ball-s37 (sticker rim), pup-s37 (a grey square behind it), sal-s23 (a glowing nose), sal-s37 and s53, crack-s23 (drippy
teal), crack-s37, bar-s11 and s37. **No faceless rolling ball:** both ball-roll takes kept her face (s23 also came out gold), so the
ball is drawn unrotated. The crack is graded in code (65% saturation, 85% brightness) for the dark grotto; sal-doze is graded (80%
saturation) toward the walking salamander's paler pink. NOT painted (the lead's ruling, reuse first): the fruit bat (its frames; the
flip in code), the roof ring (3-7's glowworm thread code), the calmed bloom (code). Every piece is new: no other game's art.
