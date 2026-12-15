# ENG-CAM39 job 12: the sideways camera shows a shelter over him (4-1's overhangs; one rule for every overhang)

Branch t-eng-cam41 from 764d498af (t-eng-w4base). Code 497352194. Started 4:20 PM ET, report 4:53 PM ET (33 min of the 1 h 15 budget;
the lock alone was 21 min of it). Brief: reference/handoffs/briefs-1214/eng-cam41.txt.

## The rule (cameraFollow.ts shelterFrame, engine.ts; no stage id, no level data)
On a stage with rock drops (proto.w4.rocks), a shelf over the floor he stands on is an OVERHANG when its underside is over his head and
at most SHELTER.up (360) over his feet (4-1 lays them 240 up, the claw toy 300). While he is under one with a rock within a screen of
it, or comes to one with a rock's column between, the view frames the box of its underside, its drawn lip (SHELTER.lip, 16 over the
shelf's top) and all of him: through the existing frame rule (camFrame: under the HUD band, widened by frameWideOf and eased by
frameWideEase, Y at most CAM_RISE_STEP a frame), joined to any frame a piece asked for. His floor is his last grounded y.
SIDEWAYS ONLY. The lead asked whether the shape-free rule is better: it is not. Upright the same rule moves the camera a lot (below), and
upright already shows the shelf (the stills: its lip 114 px or more under the band).

## Counts
| check | result |
|---|---|
| shelterCamera.test (4-82 the claw toy, 4-1's shelf; both settings; 844x390 and 780x360) | base 764d498af **0/4** ("the lip's top 388 draws -15 into the view: under the HUD band") -> **4/4**; PLANT (rule dropped) 0/4; reverted |
| tsc / generality | EXIT 0 / PASS (103 engine files, 26 literals, 26 known) |
| touched set vs 764d498af (45 files) | **257/257**, 0 fail, 0 todo, EXIT 0 (touched-497352194.txt) |
| lock --layouts 16 vs a record on 764d498af | **102/102 stages unchanged**, EXIT 0 |
| camera trace (camtrace.txt), base vs fix | **identical** on 1-1, 3-9, 4-83 both ways and 4-82 upright; 4-82 sideways 219 frames differ, all while the shelter and its rock are within a screen (he x 953..2966: the toy's rock mass over the walk past it is a second roof) |
| upright WITHOUT the shape gate (scratch) | the upright camera moves: 4-82 up to 163 px across, 322 down, zoom 0.224; 4-1 shelter 1 up to 120 / 287 / zoom 0.322; shelter 2 20 / 41 / 0.093. So the gate stays |
| no jolt: the camera's biggest one-frame step | 4-1 sideways: y 11.0 (the rise cap), zoom never changes (its 240 shelf fits unwidened); 4-82 sideways y **33.7** vs the base's 22.6 and zoom 0.0063 a frame (its 300 shelf needs the eased widening, and the widening re-centres him); every other run's steps equal the base's |
| drawcheck 4-1 and 3-9, both ways (scratch 497352194 + t-direct-41 d724a7860) | PASS, EXIT 0 (4-1 land 90 sites, port 72; 3-9 126 / 133) |
| stills on the real page, 4-1 (scratch with t-direct-41), both shelters | sideways the lip **12 px or more under the band** at every still under it (zoom 0.722, unwidened); upright 114 or more |

camFeel.mjs was not run: it drives the climbing-vine moves only (grab, vault, step, leap, off, down), none of which is a walk under a
shelter. The trace above stands in for it, with the step sizes.

## The stills (stills/): looked at, and what is rough
- Sideways under each shelter the whole shelf and its lip show under the HUD band, him whole under it, the rock's dust landing beside
  him (side-s1-under-03, side-s2-under-02). The view does not widen on 4-1: it only rises.
- ROUGH: **Dot's card covers the shelf.** Sideways at shelter 1 "Grit falling means a rock's coming. Under the ledge, quick!" sits over
  the left half of the shelf (side-s1-under-03); at shelter 2 "Flick up into the trunk to grab it." over its left end
  (side-s2-under-02). The camera now shows the roof; the card hides part of it. Not fixed here (the card's place is the guide's: its
  keep-outs would need the shelter's box, as job 2 gave them the wants'): the lead's call.
- No still shows a rock hitting a shelf: on 4-1 a rock never falls under a shelf (direct/lay.ts rockRowFaults), it lands a step beside
  it; the stills show its shadow and dust there.
- Upright (up-*): unchanged by this job; the shelf over him, the card under him. Under shelter 1 upright he stands near the screen's
  left edge (up-s1-under-03), the base's framing.

## Found, not mine
- Dot's card over the shelter, both shapes sideways (above).
- A rock mass over the walk (the claw toy's `mass`, 140 over the floor) counts as an overhang by this rule; 4-1's lips' root blocks
  (124 tall, 122 over the floor) too, as part of their own shelf. Both are roofs he walks under; neither framed anything wrong.

## Cost
Session usage at the report: see the lead's ledger (the session's figure lags; job 12 ran 4:20-4:53 PM ET).

## Job 12b: Dot's card keeps off the shelter's roof (code fd96a953f; 4:54 -> 5:12 PM ET, 18 min of 40)
The guide's keep-outs (engine.ts guideView -> GuideView.wants, both shapes) take the shelter's ROOF (cameraFollow.ts shelterRoof: its lip's
top to its underside, across its span), so it is in dangerRects and lawRects and cardOnWant re-places a card over it (job 9a). The lead's
ruling 5:09 PM: the roof, not shelterFrame's whole box (down to his feet, the claw toy's widened 844x390 view left her card no clear spot:
it fell back onto the roof). shelterOf is the one rule both read.
| check | result |
|---|---|
| shelterCamera.test (12b: the real guide view on 4-82, both shapes, teach spot and under: the roof in danger and law, a card over it seen) | on 497352194's code **4/6** -> **6/6**; PLANT (no roof keep-out) 4/6; reverted |
| tsc / generality | EXIT 0 / PASS |
| touched vs 764d498af (45 files) | **259/259**, EXIT 0 |
| lock vs 764d498af | **102/102 unchanged** |
| camera trace | vs 764d498af as job 12; vs 497352194 **identical everywhere** (12b moves no camera) |
| stills re-shot (stills12b/) | sideways the card is OFF the roof and off him in every still under both shelters (bottom-right at 1, bottom-left at 2); upright as before |
Rough, plainly: sideways at shelter 1, stepping out right, the card goes bottom-right -> top (out-0 -> out-1): the guide's existing
off-him rule, as the card now sits where he walks (the lead: fine).
