import json
P="slothadv style, painted storybook illustration, hand-painted 2D storybook platformer game asset, painterly detail, "
items=[]
def add(name,prompt,seeds,w,h,lora,neg):
    for s in seeds: items.append({"name":f"{name}-s{s}","prompt":prompt,"seed":s,"w":w,"h":h,"lora":lora,"neg":neg})
add("tallfallb",P+"seen from the side across a deep gorge, an immense waterfall far taller than anything else, pouring in one long thin white ribbon from under a towering dark stone spire very high above in grey storm clouds, on the very top of the spire an EMPTY giant nest of branches, small and far away, no bird, the waterfall plunges a very long way into a deep gorge filled with white mist far below, wet dark teal-green cliffs with moss and hanging ferns on both sides, misty rainforest, soft storm light, distant background scenery, very tall vertical view",[11,23,37,51],928,1664,"style","text, letters, watermark, signature, frame, border, photo, 3d render, eagle, bird, animal, people, sloth, sunny, bright blue sky, desert, snow, city, buildings")
add("veilb",P+"seamless texture of fine white spray droplets and thin soft wisps of mist scattered evenly across the whole frame from edge to edge, no objects, no shapes, no centre, even all over"+", on a flat plain solid pure black background",[11,23,37],1024,1024,"lite","text, letters, watermark, frame, border, photo, 3d render, cloud shape, single cloud, face, sloth, animal, leaf, leaves, flower, plant, ghost, character, object, vignette, coloured background, grey background, blue background")
SOV="skysovereign, a huge grey harpy eagle with a feathered crest and yellow talons, "
END=", seen from the side, painted storybook illustration, clean dark outline, the whole bird inside the picture, isolated on a flat plain solid cobalt blue background"
NEGS="text, letters, watermark, frame, border, photo, 3d render, collar, armour, rider, scenery, sky, clouds, trees, ground, more than one bird, cropped, cut off, grey background, white background, perched, standing, gliding level"
for pose,txt in [("plungeb","in a vertical stoop dive, plunging straight DOWN toward the ground head first, body pointing straight down, wings folded tight against her body, tail up at the top, like a falling spear"),
                 ("tuckb","tilting steeply nose down to begin a dive, body angled forty five degrees downward, wings half folded and swept back"),
                 ("pullupb","swooping up out of a dive, body curving from pointing down to pointing up, wings spread wide and cupped forward, talons reaching forward"),
                 ("flapb","climbing steeply upward away from the viewer's ground, body pointing up toward the sky, wings raised high in a strong upstroke")]:
    add("dive-"+pose,SOV+txt+END,[11,23],1024,1024,"sov75",NEGS)
spec={"loras":{"style":["mshaffe111/slothadv-style-lora","slothadv_style_v1.safetensors",0.8],"lite":["mshaffe111/slothadv-style-lora","slothadv_style_v1.safetensors",0.45],"sov75":["mshaffe111/sovereign-qwen-lora","sovereign_qwen_v1.safetensors",0.75]},"items":items}
json.dump(spec,open('spec-46b.json','w'),indent=1)
print(len(items))
