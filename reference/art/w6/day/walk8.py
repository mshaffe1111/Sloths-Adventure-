"""World 8 (ART-W6), in the sandbox after the pictures: Pokey WALKS in his sleep. Wan2.2-I2V-A14B with the picked sleepkey as first AND last frame, so the walk
closes on itself (bridgegpu.py's proven way, ART-NEXT 11-26). python walk8.py   Waits for the line "sleepkey <take>" in picks.txt, Matt's yes: without it, nothing.
Leaves out/walk-s<seed>/ (33 frames), walk-s<seed>.jpg(.b64) (every fourth frame side by side) and walk-s<seed>.p<k> (every second frame, WebP, a tar in base64 parts)."""
import base64, hashlib, io, json, os, subprocess, sys, tarfile, time
import numpy as np
from PIL import Image
t0 = time.time(); P = float(os.environ.get('PATIENCE', '300'))
picks = lambda: {l.split()[0]: l.split()[1] for l in open('picks.txt') if len(l.split()) > 1} if os.path.exists('picks.txt') else {}
while 'sleepkey' not in picks():
    if os.path.exists('stop') or time.time() - t0 > P: print('NO YES FOR sleepkey: no walk', flush=True); sys.exit(0)
    time.sleep(5)
f = f"out/sleepkey-s{picks()['sleepkey']}.png"; key = Image.open(f).convert('RGB').resize((480, 704), Image.LANCZOS); print('WALK FROM', f, flush=True)
import glob, shutil
for d in glob.glob(os.path.expanduser(os.environ.get('HF_HOME', '~/.cache/huggingface') + '/hub/models--Qwen*')): shutil.rmtree(d, ignore_errors=True)  # (room for Wan: the pictures are done)
import torch
from diffusers import WanImageToVideoPipeline
pipe = WanImageToVideoPipeline.from_pretrained('Wan-AI/Wan2.2-I2V-A14B-Diffusers', torch_dtype=torch.bfloat16).to('cuda'); print('WAN LOADED', round(time.time() - t0), flush=True)
SAY = ('A cute cartoon sloth with a brown satchel on a strap across his chest and bandage-wrapped forearms, on a flat plain grey background, the camera locked still. He walks in his sleep on the '
       'spot, in side view, facing right: slow, soft, even steps, first one foot and then the other, his body rising and sinking a little, both arms stretched out in front of him all the time, his eyes '
       'always shut, a small sleeping smile. One full step with each foot, then he is exactly as he began.')
NEG = ('camera movement, zoom, pan, tracking shot, background change, scenery, extra limbs, extra characters, human hands, fingers, blurry, deformed, text, watermark, flicker, morphing, changing art style, '
       'leaving the frame, open eyes, blinking, arms down, running, jumping, sliding feet, standing still, turning round, shadow, ground, floor line, changing colours, losing the bag, losing the strap')
for s in (7, 19, 31, 43):
    if os.path.exists('stop'): print('STOPPED', flush=True); break
    t1 = time.time(); n = f'walk-s{s}'
    try:
        out = pipe(image=key, last_image=key, prompt=SAY, negative_prompt=NEG, height=704, width=480, num_frames=33, guidance_scale=3.5, num_inference_steps=30, generator=torch.Generator('cuda').manual_seed(s)).frames[0]
        F = [x if isinstance(x, Image.Image) else Image.fromarray((np.asarray(x) * 255).clip(0, 255).astype(np.uint8)) for x in out]; os.makedirs('out/' + n, exist_ok=True)
        with tarfile.open(n + '.tar', 'w') as tf:
            for k, im in enumerate(F):
                im.save(f'out/{n}/{k:02d}.png')
                if k % 2 == 0: b = io.BytesIO(); im.save(b, 'WEBP', quality=88); d = b.getvalue(); ti = tarfile.TarInfo(f'{n}/{k:02d}.webp'); ti.size = len(d); tf.addfile(ti, io.BytesIO(d))
        S = Image.new('RGB', (9 * 170, 250)); [S.paste(im.resize((170, 250), Image.LANCZOS), (i * 170, 0)) for i, im in enumerate(F[::4])]; q = 85
        while S.save(n + '.jpg', quality=q) or os.path.getsize(n + '.jpg') > 70000: q -= 5
        open(n + '.jpg.b64', 'w').write(base64.b64encode(open(n + '.jpg', 'rb').read()).decode())
        raw = open(n + '.tar', 'rb').read(); b = base64.b64encode(raw).decode(); parts = [b[i:i + 95000] for i in range(0, len(b), 95000)]; [open(f'{n}.p{k}', 'w').write(c) for k, c in enumerate(parts)]
        print('DONE', n, len(F), 'frames', round(time.time() - t1), 's', len(parts), 'parts md5', hashlib.md5(raw).hexdigest(), flush=True)
    except Exception as e: print('FAILED', n, repr(e)[:300], flush=True)
