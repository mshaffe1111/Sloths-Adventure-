0.10.30: Hot feet (World 9's first five hand-made levels: 9-1, 9-2, 9-3, 9-4 and 9-8)
<!-- the first line is the pull request's title; the text starts under it. DRAFT, 12-29: what stands in <...> is still open; nothing here is said to be checked that is not -->

**0.10.30, "Hot feet".** Head: `release-0.10.20`, frozen at `<hash>` (tree `<tree>`). Its full run on GitHub: <run>: <green, 37 jobs>. Built on 0.10.29 (PR #106, main `4b212821e69bde67614bc859b47349aa5072edbd`, which is in it).
**Merging:** please use **"Create a merge commit"** (the other two buttons would stop the live site from publishing).

## What a player gets
- **9-1, "Pepper Air":** the ground burns. He bounces on a stick from shade to shade, plants it where the earth is soft, and a tree grows. <Matt's or the lead's word>
- **9-2, "Rising Heat":** he breaks the pale floor over his head and climbs through; every hole lets the heat in. <...>
- **9-3, "Ember Canopy":** the branches glow from inside. One tap takes him over the fire or under it. <...>
- **9-4, "The Drake's Doorstep":** he lights his own way to the door with the fire that is thrown at him. Low one, hop. High one, duck. <...>
- **9-8, "Pell's Thread":** a loose thread goes into the old tower, and somebody does just what he did. <...>
- **At a rock's edge** he no longer drops in through its side when he comes down fast a little over the end. In every level (ENG-BOTS2).
- **Between two vines** he takes the nearer one, or the one he faces. In every level; it is felt in 1-4 (ENG-W5D).
- **Dot's "Lift your thumb. Then push again."** no longer blinks when something bumps him where he stands (REL-52).
- **What's New** (the lead's yes): "Five new stages in World 9! 9-1, 9-2, 9-3, 9-4 and 9-8 are all new." / "9-1: hot, hot, HOT! I bounce on my stick from shade to shade." / "9-2: every hole lets the heat in! 9-3: over the fire, or under it?" / "9-4: low one, hop! High one, duck! 9-8: somebody does just what I did..." / "I don't slip into the side of a rock any more when I land on its edge."

## What changed
| From | In one line |
|---|---|
| ENG-W6LEAF (`<hash>`) | 9-1 |
| ENG-W5G (`<final hash; 6212df71ea is in since 10:38 AM>`) | 9-2 |
| ENG-W9FIRE (`<hash>`) | 9-3, 9-4 |
| ENG-W5D (`<hash>`; `3d1076148`) | 9-8; the nearer vine |
| ENG-BOTS2 (`68f004b68f`) | the rock's edge |
| REL-52 | the five joined; the lift line; a test that every World 9 level waits for the pictures it draws; tests for what the five hang into shared code; w9dawn's three unused strips put away |

**Not in it:** ENG-W5D's change to the touch controls of the whole game (Touch 1 to 4) comes in the release after.

## What was checked
| What | On | Who | Result |
|---|---|---|---|
| The rock's edge alone on main: draw check 58 of 58, clip check, on the page by finger: inside the rock 30 of 312 before, 0 of 312 now | `f96c84a30` | REL-52 | pass (CHECKED) |
| The nearer vine: 80 flicks by touch in four levels | `dc26a42756` | ENG-W5D | only 1-4 takes another vine, the one he faces (REPORTED); the same thumbs on 100 live levels: only 1-4 differs (CHECKED, REL-52) |
| <the live levels against 0.10.29> | <head> | REL-52 | <...> |
| <the same thumbs on the 97 other levels> | <head> | REL-52 | <...> |
| <draw check of the five, both ways up> | <head> | REL-52 | <...> |
| <code hidden by a join> | <head> | REL-52 | <...> |
| <played by touch on the joined tree> | <head> | the lead | <...> |
| <the full run of the frozen commit> | <head> | GitHub | <...> |

## Play Store §6
<as in PR-0.10.29.md: rows 1 to 8, each asked anew>

## Not checked, and known
- **No phone:** all of it in a browser of a phone's size.
- For later: seven live levels ask for a picture only once play has begun: 3-9, 5-2, 7-2, 7-8, 8-2, 8-3, 8-8 (not new; not looked at whether it shows).
- <...>
