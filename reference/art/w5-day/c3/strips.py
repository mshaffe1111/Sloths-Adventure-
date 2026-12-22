"""Backdrop strips that repeat sideways, in the sandbox (ART-W5C). DRY=1 runs every step with a stand-in painter, no GPU.
python strips.py compose <spec> <dir>            every take of every strip: <dir>/<strip>-s<seed>.png
python strips.py finish <spec> <dir> <picks.txt> per picked strip ("w5hall-far 23"; no line = its middle take):
   1 the join: the picture is turned half way round, so its two ends meet in the middle, and the band over them is painted anew. What are now
     the ends were neighbours in one painting, so the strip repeats with no seam of its own.
   2 mid and near: the plain colour keyed to see-through.   3 far: the sky above it, painted from the strip's own top, its wrap painted the same way.
   writes ready-<strip>.webp and spec-hd.json for tools/art/hfbatch/striphdgpu.py (the native-size pass round the circle)
proof(): a strip's right end against its left, as the mean colour step there over the usual step between two columns, and it laid three times."""
import io, json, os, sys, time, urllib.request
import numpy as np
from PIL import Image, ImageFilter
DRY = os.environ.get('DRY') == '1'
t0 = time.time()


def proof(im, path=None):
    a = np.asarray(im.convert('RGBA')).astype(np.float32); p = np.dstack([a[..., :3] * a[..., 3:] / 255, a[..., 3:]])
    step = np.abs(np.diff(p, axis=1)).mean((0, 2)); wrap = np.abs(p[:, 0] - p[:, -1]).mean()
    if path:
        w, h = im.width, im.height; o = Image.new('RGBA', (w * 3, h), (58, 70, 86, 255))
        for i in range(3):
            o.alpha_composite(im.convert('RGBA'), (i * w, 0))
        o.convert('RGB').resize((1800, round(h * 600 / w)), Image.LANCZOS).save(path, quality=80)
    return round(float(wrap), 2), round(float(step.mean()), 2), round(float(np.percentile(step, 99)), 2)


def fetch(u):
    return Image.open(io.BytesIO(urllib.request.urlopen(u, timeout=60).read())).convert('RGBA')


def painters():
    if DRY:
        class R:  # the stand-in: the input with noise, or a flat fill inside the mask
            def __init__(s, im): s.images = [im]
        rng = np.random.default_rng(1)
        def i2i(image, **k):
            return R(Image.fromarray(np.clip(np.asarray(image).astype(int) + rng.integers(-6, 7, (image.height, image.width, 3)), 0, 255).astype(np.uint8)))
        def inp(image, mask_image, **k):
            assert image.size == mask_image.size == (k['width'], k['height']) and not (k['width'] % 16 or k['height'] % 16)
            return R(image.filter(ImageFilter.GaussianBlur(30)))
        return i2i, inp, lambda s: None
    import torch
    from diffusers import QwenImageImg2ImgPipeline, QwenImageInpaintPipeline
    import gen789 as g
    p = QwenImageImg2ImgPipeline.from_pretrained('Qwen/Qwen-Image', torch_dtype=torch.bfloat16).to('cuda'); p.set_progress_bar_config(disable=True)
    g.add_lora(p, 'mshaffe111/slothadv-style-lora', 'slothadv_style_v1.safetensors', 'style'); p.set_adapters(['style'], adapter_weights=[0.8])
    q = QwenImageInpaintPipeline(**p.components); q.set_progress_bar_config(disable=True)
    print('STRIPS LOADED', round(time.time() - t0), flush=True)
    return p, q, lambda s: torch.Generator('cuda').manual_seed(s)


def key(im, col):
    a = np.asarray(im.convert('RGB')).astype(np.float32); r, g, b = a[..., 0], a[..., 1], a[..., 2]
    k = np.minimum(r, b) - g - np.abs(r - b) * .5 if col[0] else g - np.maximum(r, b)
    from scipy import ndimage
    al = np.clip((170 - k) / 120, 0, 1); lab, n = ndimage.label(al > .3)
    if n:  # loose specks out: nothing may float
        z = ndimage.sum(al > .3, lab, range(1, n + 1)); al = al * ~np.isin(lab, [i + 1 for i, v in enumerate(z) if v < 0.0008 * al.size])
    rim = ndimage.binary_dilation(al < .98, iterations=3); ex = np.clip(k, 0, None) * rim
    if col[0]:
        a[..., 0] -= ex; a[..., 2] -= ex
    else:
        a[..., 1] -= ex
    return Image.fromarray(np.dstack([np.clip(a, 0, 255), al * 255]).astype(np.uint8), 'RGBA')


def compose(S, D):
    i2i, _, gen = painters()
    for it in S['items']:
        w, h = S['size'][it['part']]
        im = fetch(it['src']); bg = Image.new('RGBA', im.size, tuple(it['key'] or (90, 80, 90)) + (255,)); bg.alpha_composite(im)
        start = bg.convert('RGB').resize((w, h), Image.LANCZOS)
        for s, st in it['takes']:
            t1 = time.time(); f = os.path.join(D, f"{it['name']}-s{s}.png")
            if os.path.exists(f):
                continue
            try:
                i2i(image=start, prompt=it['prompt'], negative_prompt=it['neg'], strength=st, width=w, height=h, num_inference_steps=30, true_cfg_scale=4.0,
                    generator=gen(s)).images[0].convert('RGB').save(f)
                print('DONE', it['name'], s, round(time.time() - t1), flush=True)
            except Exception as e:
                print('FAILED', it['name'], s, repr(e)[:300], flush=True)
    print('COMPOSE_DONE', round(time.time() - t0), flush=True)


def finish(S, D, picks):
    _, inp, gen = painters(); P = dict(l.split()[:2] for l in open(picks) if l.strip()) if os.path.exists(picks) else {}; hd = []

    def paint(im, mask, it, prompt, seed):
        m = np.clip(mask, 0, 1); hard = Image.fromarray(((m > 0.02) * 255).astype(np.uint8), 'L')
        r = inp(image=im, mask_image=hard, prompt=prompt, negative_prompt=it['neg'], strength=1.0, width=im.width, height=im.height, num_inference_steps=30,
                true_cfg_scale=4.0, generator=gen(seed)).images[0].convert('RGB')
        m = m[..., None]; return Image.fromarray(np.clip(np.asarray(im) * (1 - m) + np.asarray(r) * m, 0, 255).round().astype(np.uint8))

    def turned(im, it, prompt, seed, rows=None, half=230):
        w, h = im.size; a = np.roll(np.asarray(im), w // 2, axis=1); d = np.abs(np.arange(w) - w / 2)
        m = np.repeat(np.clip((half - d) / 60, 0, 1)[None], h, 0)
        if rows is not None:
            m = m * rows[:, None]
        return paint(Image.fromarray(a), m, it, prompt, seed)
    for it in S['items']:
        t1 = time.time(); n = it['name']; s = P.get(n, str(it['takes'][len(it['takes']) // 2][0]))
        if s == 'skip':
            continue
        try:
            im = turned(Image.open(os.path.join(D, f'{n}-s{s}.png')).convert('RGB'), it, it['prompt'], 7)
            out = key(im, it['key']) if it['key'] else im
            out.save(os.path.join(D, f'ready-{n}.webp'), lossless=True); print('JOINED', n, s, proof(out, os.path.join(D, f'x3-{n}.jpg')), round(time.time() - t1), flush=True)
            H = S['deliver'][it['part']]
            hd.append({'name': n, 'pre': 'esrgan', 'src': 'file://' + os.path.abspath(os.path.join(D, f'ready-{n}.webp')), 'h': H, 'strength': 0.25, 'seed': 7,
                       'steps': 24, 'prompt': it['prompt'].split(' All of it stands')[0] + (' On one flat plain grey background.' if it['key'] else ''), 'neg': it['neg'], 'bg': [128, 128, 128]})
            if it['sky']:
                w, h = im.size; E, C = 256, 336; a = np.asarray(im)
                up = np.asarray(Image.fromarray(a[:96]).resize((w, E), Image.LANCZOS).filter(ImageFilter.GaussianBlur(24)))
                cv = Image.fromarray(np.concatenate([up, a[:C]])); rows = np.clip((E + 30 - np.arange(E + C)) / 30, 0, 1).astype(np.float32)
                cv = paint(cv, np.repeat(rows[:, None], w, 1), it, it['sky'], 7); cv = turned(cv, it, it['sky'], 8, rows)
                cv = np.roll(np.asarray(cv), -(w // 2), axis=1)  # back over its own far strip
                cv = Image.fromarray(cv[:E + round(208 / 1302 * h)]); nm = n.replace('-far', '-sky')
                cv.save(os.path.join(D, f'ready-{nm}.webp'), lossless=True); print('SKY', nm, proof(cv, os.path.join(D, f'x3-{nm}.jpg')), round(time.time() - t1), flush=True)
                hd.append({**hd[-1], 'name': nm, 'src': 'file://' + os.path.abspath(os.path.join(D, f'ready-{nm}.webp')), 'h': 656, 'prompt': it['sky']})
        except Exception as e:
            import traceback; traceback.print_exc(); print('FAILED', n, repr(e)[:300], flush=True)
    json.dump({'loras': {'style': ['mshaffe111/slothadv-style-lora', 'slothadv_style_v1.safetensors', 0.8]}, 'tw': 1024, 'items': hd}, open(os.path.join(D, 'spec-hd.json'), 'w'), indent=1)
    print('FINISH_DONE', round(time.time() - t0), flush=True)


if __name__ == '__main__':
    S = json.load(open(sys.argv[2])); os.makedirs(sys.argv[3], exist_ok=True)
    if not DRY:  # gen789 reads sys.argv on import and paints nothing in mode 'none'
        A, sys.argv = sys.argv, [sys.argv[0], sys.argv[2], sys.argv[3], 'none']
    else:
        A = sys.argv
    compose(S, A[3]) if A[1] == 'compose' else finish(S, A[3], A[4])
