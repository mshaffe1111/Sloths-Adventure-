# 8-8, light sleepers: the first look (12-24)

Toy: https://claude.ai/artifact/Nxz1HHbmCbnfeqJAEGxc57 (private to Matt). Code: 140204389bdd05cf9ba2b06887c398854a2b645c, on ENG-W6A's 944b38d48. Pictures: light-strip.jpg.

**What is not fun yet, first**
- No thumb of a person has played it. Every number here is from hands I wrote.
- The twist is a warning more often than a loss: in 16 nights an eye opened in 8 to 16, somebody woke in 3 to 6, by the hand (14 with a slow one that minds nobody, on the tree of seven).
- The last one is quick (1.5), but not yet "one quiet place left": since the middle of every bough is always free, there are always several. That and the lead's first wish pull against each other.
- Nothing says in words what the blue on the bough means. The ear and the eye should. Watch whether they do.
- By real touches the ordinary hand needed 81 and 106 s upright and 134 s sideways, the slow one (0.5 s late) 93 s sideways and 67, 86 and 91 s upright, but once it was not done after 150 (all five in bed, he not yet in his; in the other three he was there 3 to 4 s after the last); without a screen between, the ordinary one takes 26 to 90.

**The rule.** One in bed snores over her end of the bough (blue, z's): 115 px at the most, and never to within 24 px of the bough's middle. As he passes under it her ear goes up. The first bump there opens one eye, 7 s long; a second in that time wakes her: she comes out drowsy, a third slower, and one bump is enough, for an ocelot too. The log wakes nobody. With all in bed nobody wakes.

**Changed, and why: every night ends.** Counted first, as asked, and it did not hold:
1. By a hollow two could swap one bed for ever, every 5 s: he tips the one, that wakes the other. So one woken three times (Easy two) pulls the leaf over her ears and hears nothing. (To lie down again after a while would not have stopped it: the swap is quicker.)
2. One always rolled to the wrong end. Over eight times in a night, she goes home of herself, and a bump only makes her hop.
3. Up the bark she sat down, and that counted as rest: the last harpy never tired. Now it does not.
Then 6,912 nights on starts never tuned on (four hands, 0.1, 0.3 and 0.5 s late, both settings, three trees): **every one ends.** The toy's first choice, small tree and then this one: middle 52 to 70 s, longest 207 s. light-games.txt.

**Found on the way, in everybody's controls** (e23be3af57c0023477aea60d5df35b9282cf3e4b, on aa0ab20bf): a lazy flick (under half a px a ms) whose thumb stays down, then the other thumb pushes: the jump was lost if that thumb landed early, and its push was forgotten if the first one lifted soon after. He stood, as long as it held. Of 79,403 recorded touches it changes 20; no jump lost, three taps no longer punch (one of them was a push). 1,267 tests green, READ-1's 40,000 orders 0 dead.

Checked: 26 tests of the tree (4 new, every storey, every open bed), the built page both ways up without an error. Not checked: a real phone, draw cost with the snores.

## Later the same day: late thumbs (7cabd2c0929184bc82ba64f96bec8955562a3dd4; not on Matt's page yet)

**Taken back:** "slow hands" above were late only in SEEING the hunters; their own running and leaping never were. The 6,912 nights are true for slow eyes, not for slow thumbs.

**A hand with late thumbs** (tools/inspect/treeHand.ts: `thumb` steps late, `sloppy` 25 px beside its spot and 0.1 s off its second press; THUMB=6 in treeFirst.ts and treeTouch.mjs). Small tree and light sleepers, 24 nights each, Normal / Easy, the paws below already in for the last two rows:

| its thumbs | middle | longest | not in 5 minutes |
|---|---|---|---|
| not late | 55 / 49 s | 82 / 74 s | 0 / 0 |
| 0.1 s late | 102 / 66 s | 188 / 237 s | 0 / 0 |
| 0.2 s late | 103 / 105 s | 163 / 248 s | 0 / 0 |
| 0.3 s late | 206 / over 300 s | | 2 / 14 |

At 0.3 s it is too long, and Easy is the harder one. One lies there and he does not get up to her (55% of the time on Easy), so she is up again. **How far that hand is like a child nobody knows:** it swings to and fro before a leap as I doubt a child does. A child should play it before the level is changed for this.

**In:** (1) All in bed and no thumb down for 1.6 s, anywhere: he goes home by himself, along his bough, by the bark, and in (home.png). A thumb, and he is his own again. 1,920 places and beds, all home inside 11.3 s. (2) His paws have a bough's end from 64 px under it, in both settings, all level long (the lead): a good hand is no quicker for it (55 s against 56), the one 0.2 s late is, on Normal (103 against 139).
**Tried and out:** his head sliding round a bough's end he only just hits, 28 and 40 px, and wider with each miss. Little gain over all 24, and 40 px swallowed bumps an older test wants.
