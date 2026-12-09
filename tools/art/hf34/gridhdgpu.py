"""A native pass on ONE opaque picture that is not a strip (3-4's grotto shaft, 12-09): Real-ESRGAN anime 6B x4 to crisp lines, Lanczos
to the target height, then Qwen-Image img2img with the style model at a low strength over overlapping 2D tiles (no wrap: a picture's
left and right edges are not one seam), blended by linear ramps. The composition stays; only real painted detail is added.
After tools/art/hfbatch/striphdgpu.py (its loader and ESRGAN), with the circle taken out.

env: OUT (work dir), SPEC (a file under OUT): {"loras": {"style": [repo, file, scale]}, "neg"?, "tile"?, "items": [{"name", "src" (url),
"h", "prompt", "strength", "seed", "steps"?}]}; SUB (results go to OUT/SUB). The token reaches it only as HF_TOKEN.
Writes <SUB>/<name>.webp (q90), <SUB>/pre-<name>.webp (the ESRGAN start) and <SUB>/crop-<name>.jpg (a 1:1 crop of the middle).
"""
import io, json, math, os, time, urllib.request
from pathlib import Path

import numpy as np
import torch
from PIL import Image
from huggingface_hub import hf_hub_download

tok = os.environ['HF_TOKEN']
ROOT = Path(os.environ.get('OUT', '/out'))
OUT = ROOT / os.environ['SUB']
OUT.mkdir(parents=True, exist_ok=True)
SPEC = json.loads((ROOT / os.environ['SPEC']).read_text())
t0 = time.time()

from diffusers import QwenImageImg2ImgPipeline as P  # noqa: E402
pipe = P.from_pretrained('Qwen/Qwen-Image', torch_dtype=torch.bfloat16).to('cuda')
print('LOADED', round(time.time() - t0), flush=True)
repo, fn, scale = SPEC['loras']['style']
path = hf_hub_download(repo, fn, token=tok)
try:
    pipe.load_lora_weights(path, adapter_name='style')
except Exception as e:
    print('LORA direct failed:', str(e)[:200], flush=True)
    from safetensors.torch import load_file
    sd2 = {}
    for k, v in load_file(path).items():
        k2 = k
        for pre in ('diffusion_model.', 'model.diffusion_model.', 'base_model.model.'):
            if k2.startswith(pre):
                k2 = 'transformer.' + k2[len(pre):]
        if not k2.startswith('transformer.'):
            k2 = 'transformer.' + k2
        sd2[k2] = v
    pipe.load_lora_weights(sd2, adapter_name='style')
pipe.set_adapters(['style'], adapter_weights=[scale])
NEG = SPEC.get('neg', 'blurry, soft focus, smeared, low detail, jpeg artifacts, text, letters, watermark, frame, border, photo, 3d render, people, animal, sloth, face')
T = SPEC.get('tile', 1024)
OV = 256


def esrgan():
    try:
        import spandrel  # noqa: F401
    except ImportError:
        import subprocess, sys
        subprocess.run([sys.executable, '-m', 'pip', 'install', '-q', '--no-deps', '--break-system-packages', 'spandrel'], check=True)
    from spandrel import ModelLoader
    pth = Path('/tmp/anime6b.pth')
    if not pth.exists():
        urllib.request.urlretrieve('https://github.com/xinntao/Real-ESRGAN/releases/download/v0.2.2.4/RealESRGAN_x4plus_anime_6B.pth', pth)
    model = ModelLoader().load_from_file(str(pth)).eval().to('cuda')

    def run(rgb):  # float HxWx3 0-255; edges padded by repeating, tiles of 512 with 32 overlap
        Pd = 32
        x = np.pad(rgb, ((Pd, Pd), (Pd, Pd), (0, 0)), mode='edge') / 255
        h, w = x.shape[:2]
        out = np.zeros((h * 4, w * 4, 3), np.float32)
        S = 512
        for y0 in range(0, h, S - 2 * Pd):
            for x0 in range(0, w, S - 2 * Pd):
                ya, xa = max(0, min(y0, h - S)), max(0, min(x0, w - S))
                t = torch.from_numpy(np.ascontiguousarray(x[ya:ya + S, xa:xa + S])).permute(2, 0, 1).unsqueeze(0).float().cuda()
                with torch.no_grad():
                    o = model(t).float().clamp(0, 1)[0].permute(1, 2, 0).cpu().numpy()
                l = 0 if xa == 0 else Pd; tp = 0 if ya == 0 else Pd
                out[(ya + tp) * 4:(ya + S) * 4, (xa + l) * 4:(xa + S) * 4] = o[tp * 4:, l * 4:]
        return out[Pd * 4:(h - Pd) * 4, Pd * 4:(w - Pd) * 4] * 255
    return run


UP = esrgan()


def starts(n, size):
    k = max(1, math.ceil((n - OV) / (size - OV)))
    return [round(i * (n - size) / (k - 1)) if k > 1 else 0 for i in range(k)]


srcs = {}
for it in SPEC['items']:
    t1 = time.time()
    try:
        if it['src'] not in srcs:
            with urllib.request.urlopen(it['src'], timeout=60) as r:
                srcs[it['src']] = Image.open(io.BytesIO(r.read())).convert('RGB')
            srcs[it['src'] + '#up'] = UP(np.asarray(srcs[it['src']]).astype(np.float32))
        im = srcs[it['src']]
        H = it['h']; W = round(im.width * H / im.height)
        H16, W16 = math.ceil(H / 16) * 16, math.ceil(W / 16) * 16
        big = Image.fromarray(np.clip(srcs[it['src'] + '#up'], 0, 255).astype(np.uint8)).resize((W16, H16), Image.LANCZOS)
        big.crop((0, 0, W, H)).save(OUT / f"pre-{it['name']}.webp", 'WEBP', quality=90, method=4)
        rgb = np.asarray(big).astype(np.float64)
        acc = np.zeros_like(rgb); wsum = np.zeros((H16, W16, 1))
        ys, xs = starts(H16, T), starts(W16, T)
        ramp = np.minimum(np.arange(T) + 1, T - np.arange(T)) / OV
        wt1 = np.clip(ramp, 0, 1)
        for y0 in ys:
            for x0 in xs:
                tile = Image.fromarray(rgb[y0:y0 + T, x0:x0 + T].astype(np.uint8))
                res = pipe(prompt=it['prompt'], negative_prompt=it.get('neg', NEG), image=tile, strength=it['strength'], width=T, height=T,
                           num_inference_steps=it.get('steps', 28), true_cfg_scale=4.0,
                           generator=torch.Generator('cuda').manual_seed(it.get('seed', 7))).images[0].convert('RGB')
                wy = wt1 if (y0 > 0 and y0 + T < H16) else np.where(np.arange(T) < T // 2, 1 if y0 == 0 else wt1, 1 if y0 + T >= H16 else wt1)
                wx = wt1 if (x0 > 0 and x0 + T < W16) else np.where(np.arange(T) < T // 2, 1 if x0 == 0 else wt1, 1 if x0 + T >= W16 else wt1)
                w2 = np.maximum(np.outer(wy, wx), 1e-4)[..., None]
                acc[y0:y0 + T, x0:x0 + T] += np.asarray(res, np.float64) * w2
                wsum[y0:y0 + T, x0:x0 + T] += w2
                print('tile', it['name'], y0, x0, round(time.time() - t1), flush=True)
        out = Image.fromarray(np.clip(acc / wsum, 0, 255).astype(np.uint8)).crop((0, 0, W, H))
        out.save(OUT / f"{it['name']}.webp", 'WEBP', quality=90, method=4)
        cx, cy = W // 2 - 400, H // 2 - 500
        out.crop((cx, cy, cx + 800, cy + 1000)).save(OUT / f"crop-{it['name']}.jpg", 'JPEG', quality=88)
        print('DONE', it['name'], W, H, round(time.time() - t1), flush=True)
    except Exception as e:
        import traceback; traceback.print_exc()
        print('FAILED', it['name'], repr(e)[:300], flush=True)
print('ALL_DONE', round(time.time() - t0), flush=True)
