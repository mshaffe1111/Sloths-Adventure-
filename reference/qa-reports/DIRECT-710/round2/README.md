# 7-10, round 2: "He can't get down here. So I have to make him a hole." (idea and drawing SCOUT-W7, rule and numbers DIRECT-54, 12-23)
**Play it: `index.html`** (gray, no engine; drag, flick up, tap; or arrow keys and space). Pictures: `upright.jpg`, `sideways.jpg`, `elbow.jpg`. No person has played it yet, only my scripts.
The idea and the lead's two conditions: `w7-boss.md`, round 2 (t-w7-scout 39e5568af). The holes are HIS hops; the first hop is free and can't be missed.

**What happens.** He comes in from the left and has to hop over a stump. He lands on slab 2: the hand lifts a finger, the print burns down, the hand hops there, the slab goes, **and the hand is in it up to the elbow, feeling about.** Light falls through the hole on three columns, and the places to knock on that he can reach now light up. Pokey goes down, knocks, steps away; a breath later the hand finishes it.

| | |
|---|---|
| the room | 440 wide; slab i from 30 + 76 i; the floor below 274 lower; the stump 40 high, from -10 to 38 |
| breath | 2.0 s, Easy 2.5 |
| places | under slabs 1, 3, 5; Easy 1 and 5 |
| he reaches | through a hole: that column and one to each side. In the dark he knocks on the slab from above, and nothing happens |
| a fallen slab | lies in its column, 34 high, he walks over it. On a place it covers it: one knock more |
| hurts | only being within 46 px of where he hopped or knocked when the hand lands, or under his own slab. Until the first hole is there he only rolls over |
| the hearts | show when the first slab has gone. Five; none left: the round from its start, without the stump |
| several at once | he may knock on all three and run: the hand does them one after the other, each a breath after its own. That is round 3 in small |

**The lead's two questions**
1. *Can a child SEE that he copies, a breath late, before the first miss?* The first copy is free, and every hand has seen 2 to 4.5 copies on average before it loses its first heart (COUNTED). Three signs at once: finger, eyes, print. Whether a child READS them, only a child can say.
2. *One moment where copying makes him do something funny that the player caused?* The elbow. A child who hops once and then stands still gets four seconds of it, and nothing hurts (`elbow.jpg`, played by touch). If Pokey is under the hole meanwhile, the hand finds him and pats him once. **Whoever does the next thing at once cuts it short:** the hand is never late.

**The hands** (`node hands.cjs`, 300 runs each; COUNTED, made-up hands, and their hearts are rough: a clumsy script stands badly)

| plan | Normal: s, hearts, holes | Easy: s, hearts |
|---|---|---|
| knows it: 2 and 4 | 9, 0.1, 2.0 | 10, 0.7 |
| a hole over each place | 13, 1.6, 3.6 | 13, 0.2 |
| one hole, then looks | 12, 1.2, 2.5 | 13, 1.0 |
| child, any three | 18, 2.1, 3.3 | 14, 0.8 |
| child, hops everywhere | 25, 3.5, 4.1 | 16, 1.1 |
| stands still and hits | never | never |

**Never stuck** (`node every.cjs`, CHECKED): 1,944 places the room can be in, a way out of every one, with at most 6 more hops and knocks. The best way from the start takes 5: holes 2 and 4, then three knocks.

**On the page** (`play54.cjs`, real keys, one run each): holes 2 and 4, 9.0 s, no heart lost; 1, 3 and 5, 16.3 s, 1 lost; only 3 and then from below, sideways, 16.9 s, 2 lost; 2, 1, 3, 5 sideways, 16.1 s, 1 lost; Easy 2 and 4, 9.5 s, none.

**What I'd say about it**
- It reads. Light, reach and place are one picture, upright and sideways.
- **It is short for one who knows:** 9 s. As the middle round of three I think that is right, but it is no spike.
- **The first hole is a right one by the stump, so half of the answer is given.** The question left is only "and the other?" For a child that is enough; for a grown-up it is little.
- Sideways his face isn't there (ruled); finger, print and arm carry it.

**Tried and dropped:** gravel falling through every hole at each blow, so that the roof matters. Nearly every ordinary hand lost its first heart to it before it could know. SCOUT-W7's idea needs no new danger.
