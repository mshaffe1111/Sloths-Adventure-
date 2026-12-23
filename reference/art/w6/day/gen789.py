"""Paint spec-789 in the HF sandbox (the lead, 12-15): 4-7, 4-8 and 4-9's art in one run.
python gen789.py <spec.json> <out dir> [gen|edit|all]. Items with "src" are image edits (Qwen-Image-Edit-2511, the Pokey LoRA when
"lora" is set); the rest are Qwen-Image + the style LoRA. Prints DONE <name> per take, ALL_DONE at the end. The token reaches it only
as HF_TOKEN (--forward-hf-token)."""
import io, json, os, sys, time, urllib.request
import torch
from PIL import Image
from huggingface_hub import hf_hub_download
from turns import turns  # (ART-W6: her yes, stop, extra; the rest is 12-17's proven painter)

SPEC, OUT = json.load(open(sys.argv[1])), sys.argv[2]
MODE = sys.argv[3] if len(sys.argv) > 3 else 'all'
os.makedirs(OUT, exist_ok=True)
t0 = time.time()
tok = os.environ.get('HF_TOKEN')
GH = 'https://raw.githubusercontent.com/mshaffe1111/Sloths-Adventure-/'


def lora_sd(path):
    from safetensors.torch import load_file
    sd = {}
    for k, v in load_file(path).items():
        for pre in ('diffusion_model.', 'model.diffusion_model.', 'base_model.model.'):
            if k.startswith(pre):
                k = k[len(pre):]
        sd[k if k.startswith('transformer.') else 'transformer.' + k] = v
    return sd


def add_lora(pipe, repo, fn, name):
    path = hf_hub_download(repo, fn, token=tok)
    try:
        pipe.load_lora_weights(path, adapter_name=name)
    except Exception as e:
        print('LORA direct failed:', str(e)[:200], flush=True)
        pipe.load_lora_weights(lora_sd(path), adapter_name=name)


def load(src):
    if src.startswith('file:'):
        return Image.open(src[5:]).convert('RGBA')
    commit, path = src[3:].split(':', 1)
    return Image.open(io.BytesIO(urllib.request.urlopen(GH + commit + '/' + path).read())).convert('RGBA')


def prep(it):
    im = load(it['src'])
    if it.get('crop'):
        im = im.crop(tuple(it['crop']))
    pad = tuple(it.get('pad', [200, 200, 200]))
    bg = Image.new('RGBA', im.size, pad + (255,)); bg.alpha_composite(im); im = bg.convert('RGB')
    w, h = it['w'], it['h']
    m = it.get('margin', 0.12)
    s = min(w * (1 - 2 * m) / im.width, h * (1 - 2 * m) / im.height)
    im = im.resize((max(1, round(im.width * s)), max(1, round(im.height * s))), Image.LANCZOS)
    c = Image.new('RGB', (w, h), pad); c.paste(im, ((w - im.width) // 2, (h - im.height) // 2))
    return c


def gens(items):
    from diffusers import DiffusionPipeline
    pipe = DiffusionPipeline.from_pretrained('Qwen/Qwen-Image', torch_dtype=torch.bfloat16).to('cuda')
    pipe.set_progress_bar_config(disable=True)
    print('GEN LOADED', round(time.time() - t0), flush=True)
    add_lora(pipe, 'mshaffe111/slothadv-style-lora', 'slothadv_style_v1.safetensors', 'style')
    pipe.set_adapters(['style'], adapter_weights=[0.8])
    for it, s in turns(items, False):
        if True:
            t1 = time.time()
            try:
                img = pipe(prompt=it['prompt'], negative_prompt=it['neg'], width=it['w'], height=it['h'], num_inference_steps=30,
                           true_cfg_scale=4.0, generator=torch.Generator('cuda').manual_seed(s)).images[0].convert('RGB')
                img.save(os.path.join(OUT, f"{it['name']}-s{s}.png"))
                print('DONE', it['name'], s, round(time.time() - t1), flush=True)
            except Exception as e:
                print('FAILED', it['name'], s, repr(e)[:300], flush=True)
    del pipe
    torch.cuda.empty_cache()


def edits(items):
    from diffusers import QwenImageEditPlusPipeline
    pipe = QwenImageEditPlusPipeline.from_pretrained('Qwen/Qwen-Image-Edit-2511', torch_dtype=torch.bfloat16).to('cuda')
    pipe.set_progress_bar_config(disable=True)
    print('EDIT LOADED', round(time.time() - t0), flush=True)
    have = False
    if any(it.get('lora') for it in items):
        try:
            add_lora(pipe, 'mshaffe111/pokey-qwen-lora', 'pokey_qwen_v1.safetensors', 'pokey'); have = True
        except Exception as e:
            print('LORA failed:', str(e)[:300], flush=True)
    for it, s in turns(items, True):
        sc = it.get('lora') or 0
        if have:
            pipe.set_adapters(['pokey'], adapter_weights=[sc])
        img = prep(it)
        img.save(os.path.join(OUT, f"src-{it['name']}.png"))
        if True:
            t1 = time.time()
            try:
                with torch.inference_mode():
                    out = pipe(image=[img], prompt=it['prompt'], negative_prompt=it.get('neg', ' '), width=it['w'], height=it['h'],
                               num_inference_steps=40, true_cfg_scale=4.0, guidance_scale=1.0,
                               generator=torch.Generator('cuda').manual_seed(s)).images[0].convert('RGB')
                out.save(os.path.join(OUT, f"{it['name']}-s{s}.png"))
                print('DONE', it['name'], s, round(time.time() - t1), flush=True)
            except Exception as e:
                print('FAILED', it['name'], s, repr(e)[:300], flush=True)
    del pipe
    torch.cuda.empty_cache()


G = [it for it in SPEC['items'] if 'src' not in it]
E = [it for it in SPEC['items'] if 'src' in it]
if MODE in ('gen', 'all') and G:
    gens(G)
if MODE in ('edit', 'all') and E:
    edits(E)
print('ALL_DONE', round(time.time() - t0), flush=True)
