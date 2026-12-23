# World 6 as one journey (SCOUT-W6, Wed 12-23)

**Read, not played.** Seven levels in their own files: 6-1 f8d6e4fdb, 6-2 2dbbee0fc, 6-3 8ca64056d, 6-4 a1d8c5367, 6-5 2878593a4, 6-6 (t-direct-58) ca180d21d, 6-8 08de2f976. (Looked at again just before I sent this: 6-2, 6-3, 6-5 and 6-8 had moved; what changed in their lines is in here.) **6-7 is a plan** (t-direct-56, 552c1f91b), so its lines are not written yet. **6-9: I found nothing.** t-direct-55 (ca94cc147) holds only 5-5's work, and there is no
branch for DIRECT-69. What I say about 6-9 comes from the story and the old lines. I could not find `w6-plan.md` on any of these branches, so where I ask "meant?", it may be answered there. These branches are moving; the heads above are what I read, 12:38 to 12:44 PM.

**In one breath:** it is a journey. Noon to noon, an hour a level, and the best thread in the game: she says "let's stay", he says no, and one level later she is gone. Nothing is broken in the big line. The faults are at the joins, as you would expect.

## The faults, worst first
| # | Level | What is wrong | What to change |
|---|---|---|---|
| 1 | **6-8** | All five lines come out of Pokey. Three are Flicker's, so he tells himself "Sleep. I'll keep watch." and "That's not me. That's the sun." It is a stand-in, and the file says so | 6-8 now HAS the `speaker.ts` where Flicker can speak (cbbe64ed0), but its lines are still Pokey's. Lay an empty `fireflies` row so he is on the strap, and give him `line`, `heron`, `sun` and `sleep`. Pokey keeps only "She's waiting." *(who says the heron is a guess)* |
| 2 | **6-10**, because of 6-2 | The one under the water in 6-2 **is** the Reaver (`theVArt.ts` says so). Pokey feeds him, and he says excuse me. At the boss he asks "Who wades into the blackwater?" and meets a stranger | One line before "I thought you'd be taller": **"Wait. I know those feet."** *(draft)* He has only ever seen him from below. Then "I'm taller upside down" *(built)* is twice as funny. Nothing else changes |
| 3 | **6-7** and 6-8 | The sun rises twice. 6-7 ends with the gray running "out into the morning"; 6-8 is bare paper before dawn, and its sunrise is its best moment | 6-7 ends in the first gray light: no sun, no gold, and not the word "morning". The sun belongs to 6-8 |
| 4 | **6-8** | Dot can still speak here. 6-6 is marked `dotAway`, 6-8 is not, so her general lines ("Jump, then flick up again in the air!") can come up when he falls. **6-7 and 6-9 need the same mark** | One word in each layout: `dotAway: true` |
| 5 | **6-7** then 6-8 | Two climbs in a row, and the same new move in both. 6-7's crux goes up 1,180 px through the mill; 6-8 is nothing but up. 6-7's cellar is a creep under marked roots over gray; so are 6-8's beats 6, 7 and 9 | Let 6-7's crux go ALONG more than up: one bucket, not three, and more of the channel. And in its cellar only under and up again, never "round the end": that is 6-8's |
| 6 | **6-7** | Its new journal line says "It isn't mine, so I left it shut." But the find opens and we read it, and half of it is to him: "Pokey, I told Pell the soup was lovely", and later "if Dot gave you this by mistake, hello" | The journal: "There was a letter at the bottom. Half of it was for me. I read that half." *(draft)* |
| 7 | **6-2, 6-7** | Until 6-7 ships, that letter lies in 6-2, three levels before Dot says "I'm going to leave it somewhere you'll find it by accident" | Fine while building. **Don't release 6-2 without 6-7,** or a player finds it before she has hidden it |
| 8 | **6-8** to 6-9 | He climbs out of the swamp, sees the ruins in full sun, and the next level is under a black roof of leaves | In 6-8's last look, a dark lid of leaves lies between him and the ruins. A picture, no words. He has seen where he must go |
| 9 | **6-4** then 6-5 | Both cruxes are "don't look back, it is behind you": the gray, then the spear. In 6-8 the gray comes up behind him as well | 6-5's spear takes the FRONT basket in beat 7. Let it go on doing that in the crux, faster: he watches it come toward him, not after him. Or leave 6-5 and make 6-4's gray slower. Not both |
| 10 | **6-6** | Dot is gone, and nobody says so. Then he finds the gray feather, the find opens on the spot, and **Dot is talking in it:** "That's not mine, I know it's not mine, it's from a friend..." (`FindReader.tsx` shows her words at once). The green one in 6-7 must not do it either. World 7's ribbon has the same fault today | While she is away, a find opens without her words. They are there when he reads it again after she is back (8-1) |
| 10b | **6-8** | The album is in no beat yet (the rattle went into 6-5 while I was reading). Its hint, "the wide rest shelf", will be wrong once it is out on the brave way | Lay it, and change the hint with it |
| 11 | **6-5** then 6-6 | "Be still" is the main verb twice running, and both have a thing that carries him along (the line of baskets, the boat of light) | They mean opposite things, and that is good: still so nobody sees, then still so somebody comes. Keep both. But 6-6's first minute must be all going, which it is today. Don't let anybody add a stop there |
| 12 | **6-3** to 6-4 | He leaves by a door over deep clear water and stands on a dry sea floor | At 6-3's last root, a wet mark a hand over the water. The tide has begun to go. No words |
| 13 | names | The Root Maze, Root to Root, Lights in the Roots, Through the Roots: four of nine. And 6-7 has no roots to go through any more | 6-7 becomes **"The Old Mill"** *(draft)*. The letter's new hint already says "under the old mill". One name, before anyone tests it |
| 14 | **6-2** | The goal says "Feed **it**, or hang on." Every line says **he** | "Feed him, or hang on." |
| 15 | **6-6** | The card says "Let the firefly light the way." In this level a light is never the way: he lights water | "Stand still, and the light comes to you." *(draft; it gives the rule away, so perhaps only "The roots go dark. Flicker doesn't.")* |
| 16 | **6-9** | Its old journal is about roots that are caimans and frogs he mustn't touch, and its goal is "Fight through" | With the new level. Whoever builds it should know that 6-3 already has the caimans, asleep |

## Every line, in order
*(D Dot, P Pokey, F Flicker, O the otter. A lesson is always Dot's. **Bold** = I would change it.)*

**The opening scene:** noon. A spear. "Did the water just look at us?" She backs up about nine feet. The note: do NOT meet him at noon.

| Level | Hour | The lines |
|---|---|---|
| 6-1 | noon | D "That's a lunch bell. Why is that a lunch bell." · D "Rings first. Then otter. Rings first. I'm learning." · D "Can't see the bottom? Somebody's in it." · D "Hold your thumb the way you want to swim." · D "Slide down to dive. Let go and you float up." · P "Oh. I'm good at this." · D "Flick up to leap right out!" · D "He's embarrassed. Don't look at him." · D "I could see the bottom. I can't see the bottom. Out! Out!" · D "Still nine feet. They're just closer feet now." |
| 6-2 | white afternoon | D **"Hold down on the pale ones. Roll under!"** · D "Flick up. Back on top." · D **"Keep going. Right round the end."** · D "Was that ours? It didn't come down." · D **"I'm not afraid of black water. I'm afraid of what lives in it and has opinions."** · D "He's just walking. Under us. In step with us." · D "He's hungry. Knock it in." · P "That was close to my good foot." · D **"He's had nothing since the last one. He's counting."** · D "He said excuse me. Why is that worse?" |
| 6-3 | honey | P "That rock yawned at me." · D "I'm not tired. I'm... haaah. Stop that!" · D "He'll hold you. He won't hold you long." · D "Down for the fish. Up to swallow." · D "Not the end with the teeth." · D "Low branch! Up and hang!" · D "Is that... are they RUNNING?" · D "She breathes in..." · D "There's always one who's late." |
| 6-4 | copper | D "You dig. I'll sit on this door. It's a very important door." · D "That's mud, not a wall. Dig!" · P "Sorry! Was this your wall?" · P "One chair. He eats lunch by himself." · P "I think I let the sea in." · P "It's awake. Swim!" · D "Let's stay till it's dark." · P "She's waiting." |
| 6-5 | plum dusk | D "I'm saving a joke for the halfway. A real one. Don't let me forget it." · D **"My cheeks puff? Be STILL!"** · P "He thinks we are lunch." · D **"Nobody looking? Hop out, over, and in again!"** · O "This one's off." · *then nothing, on purpose* |
| *halfway scene* | dusk | "I tried to make it funny the whole way over. I got as far as a pelican, and then I couldn't." She goes. One leaf shivers. Flicker |
| 6-6 | night | F "Don't look at me. Look where I'm lighting." · F "You're slow. I like it." |
| 6-7 | before dawn | *planned:* P "Oh. It was me." · the narrator: "He doesn't touch the sealed note. He knows exactly where it is." |
| 6-8 | ink, then sunrise | F "It's coming out of your foot!" · F "That bit of paper just flew off." · the narrator: "He saves Dot's spot. Flicker takes it. Roomy, for a firefly." · F "That's not me. That's the sun." · F "Sleep. I'll keep watch." · P "She's waiting." |
| 6-9 | under the roof | *old, and right:* P "Blackwater. Dot would call it something rude. I'm working on one." |

**When he is hurt,** 6-1 to 6-5: D "The water's watching. Don't give it anything to talk about." and D "Up, up, before the mangrove gets ideas." **In 6-4 she is sitting on a door 5,000 px away.** Silence there, or the petal's line, until he is home.

### Doubles
- **"She's waiting."** is said twice, at the end of 6-4 and the end of 6-8. **Keep it.** First Dot asks him to stay and he says it. Then Dot is gone, Flicker offers to watch, and he says it again. It only works once fault 1 is cured. Then nobody may say it a third time.
- **"I'm not tired."** (6-3) is a joke, and "I'm tired" (the sealed note, after the Reaver) is not. Good. Keep every other line about being tired out of 6-9.
- **Hungry, lunch, one chair, "we are lunch":** one thread through five levels, and it ends in "Lunch has never lost." Good. 6-9 should have the bell again.
- **The joke she is saving** pays in the halfway scene and once more in 8-2 *("My saved joke's gone. It had a bird in it.")*. Don't cut it to save room.

### Lines a child can't read in time, or can't follow
| Level | Now | Try (draft) | Why |
|---|---|---|---|
| 6-5 | My cheeks puff? Be STILL! | **When my cheeks puff, be STILL!** | It reads as a question to him. It is the rule of the level |
| 6-5 | Nobody looking? Hop out, over, and in again! | **Nobody looking? Hop over!** | Nine words, with 2.8 seconds to act in |
| 6-2 | Hold down on the pale ones. Roll under! | **Hold down on a pale root. Roll under!** | Pale what? |
| 6-2 | Keep going. Right round the end. | **Keep going. All the way around the end.** | American, and "right" is a direction to a child |
| 6-2 | He's had nothing since the last one. He's counting. | **He ate the last one. He wants another.** | Two riddles while a spear comes. "Counting" is also the General's word |
| 6-2 | I'm not afraid of black water. I'm afraid of what lives in it and has opinions. | the short one that is there: **Not afraid of black water. Just what lives in it, with opinions.** | 6-2 shows the long column of the line list; the other hand-made levels show the short one. Pick one rule. I'd say short |
| 6-3 | "That rock yawned" and "I'm not tired..." | no change | DIRECT-63 reports both are gone before they can be read: he steps off her. Keep them up after he has landed |

## Where Dot is, and why
| Level | Where | Does he, and do we, know why? |
|---|---|---|
| 6-1, 6-2, 6-3 | at his ear | yes |
| 6-4 | on the door, 480 px over his head; asleep when he is back | yes, and it is funny. It is also the first time she isn't beside him, and nobody will notice until later. Good |
| 6-5 | ahead of him, then in the basket with him, then on the last root, and she doesn't fly on | the end, yes. **The beginning, no:** why is she in a hurry? She has the news on her and can't sit with it. Leave it unsaid, but she shouldn't look playful in beat 1 |
| 6-6 to 6-9 | gone, looking for the open seam | yes, from the scene. In 6-6 there is a gap in the fireflies where she would be |
| 6-10 | gone | the sealed note comes after |

## Does each ending hand over to the next beginning?
| | Ends with | Begins with | |
|---|---|---|---|
| story to 6-1 | noon, a spear | noon, a lunch bell | yes |
| 6-1 to 6-2 | up high, the whole mangrove lying flat | "Flat Water" | yes, the best one |
| 6-2 to 6-3 | he gives back a fruit; a high bank | a rock that yawns in clear water | yes: from one who is alone to ones who aren't |
| 6-3 to 6-4 | a door over clear water | a dry sea floor | **no, 12** |
| 6-4 to 6-5 | the door, low sun, "She's waiting." | dusk, Dot already going | yes |
| 6-5 to the scene to 6-6 | the last root; one leaf shivers | roots like hers; the leaf still shivers | yes, and it is lovely |
| 6-6 to 6-7 | dry ground, lights in his fur | mist, a shut mill | yes, plainly |
| 6-7 to 6-8 | morning | before the sun | **no, 3** |
| 6-8 to 6-9 | the sun, the ruins | a shut roof | **no, 8** |
| 6-9 to 6-10 | the bell, noon | "Nobody wades at noon. It is LUNCH." | it should; not laid |

**The sky:** one set for each level is in the base, noon, white, honey, copper, plum, night, before dawn, ink, roof (`stageBackdrops.ts`), and they run in the right order. The gold for 6-8's sunrise is painted and not switched on yet.

## How the tries climb (Normal, tries lost over a level)
| | 6-1 | 6-2 | 6-3 | 6-4 | 6-5 | 6-6 | 6-7 | 6-8 | 6-9 |
|---|---|---|---|---|---|---|---|---|---|
| Aim, child | 3 | 4 | 4.25 | 5 | 5 to 6 | 4 | 3.5 to 4.25 | 5 to 6.5 | ? |
| Aim, grown-up | 1 | ? | 2 | 2 | 2 to 3 | 1.25 | 1.4 to 1.8 | 2 to 3 | ? |
| Bots, child (as the builders report) | 1 | about none | 0 to 1 | 3, only the way out | 2 to 5 | none | not counted | 1 | |

- **The aims make a good shape:** up to 6-5, down for two levels when she is gone and it is dark, then up. A sad child shouldn't be a stuck child.
- **The bots don't show that shape at all.** Only 6-4 and 6-5 cost what they should. Bots read every ring, so nobody knows how hard this world is. **One real child on 6-2 and 6-3 would tell us more than another night of bots.**
- **6-9 must top 6-8,** or the world ends on its second last level. It has no number yet.

## What I would not touch
The nine feet. Lunch, from the bell to the one chair. The calf who is late. "I think I let the sea in." The last root, with nothing on it. The gap beside his head.
