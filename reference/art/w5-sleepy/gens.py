"""ART-W5SLEEPY (12-21): Pokey's World 5 sleepy frames, painted as image edits FROM his own frames in the HF sandbox.
python gens.py <spec.json> <out dir>. Qwen-Image-Edit-2511 + the Pokey LoRA (mshaffe111/pokey-qwen-lora), each take with its own seed
and LoRA weight. The same edit path as reference/art/hf789/gen789.py. Prints DONE <name> <seed> per take, ALL_DONE at the end.
The token reaches it only as HF_TOKEN (--forward-hf-token); it is never written."""
import io, json, os, sys, time, urllib.request
import torch
from PIL import Image
from huggingface_hub import hf_hub_download

SPEC, OUT = json.load(open(sys.argv[1])), sys.argv[2]
ONLY = set(sys.argv[3].split(',')) if len(sys.argv) > 3 else None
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


def load(src):
    if src.startswith('file:'):
        return Image.open(src[5:]).convert('RGBA')
    commit, path = src[3:].split(':', 1)
    return Image.open(io.BytesIO(urllib.request.urlopen(GH + commit + '/' + path).read())).convert('RGBA')


def prep(it, key='src', crop='crop', margin='margin'):
    im = load(it[key])
    if it.get(crop):
        im = im.crop(tuple(it[crop]))
    pad = tuple(it.get('pad', [200, 200, 200]))
    bg = Image.new('RGBA', im.size, pad + (255,)); bg.alpha_composite(im); im = bg.convert('RGB')
    w, h, m = it['w'], it['h'], it.get(margin, 0.12)
    s = min(w * (1 - 2 * m) / im.width, h * (1 - 2 * m) / im.height)
    im = im.resize((max(1, round(im.width * s)), max(1, round(im.height * s))), Image.LANCZOS)
    c = Image.new('RGB', (w, h), pad); c.paste(im, ((w - im.width) // 2, (h - im.height) // 2))
    return c


from diffusers import QwenImageEditPlusPipeline
pipe = QwenImageEditPlusPipeline.from_pretrained('Qwen/Qwen-Image-Edit-2511', torch_dtype=torch.bfloat16).to('cuda')
pipe.set_progress_bar_config(disable=True)
print('EDIT LOADED', round(time.time() - t0), flush=True)
path = hf_hub_download('mshaffe111/pokey-qwen-lora', 'pokey_qwen_v1.safetensors', token=tok)
try:
    pipe.load_lora_weights(path, adapter_name='pokey')
except Exception as e:
    print('LORA direct failed:', str(e)[:200], flush=True)
    pipe.load_lora_weights(lora_sd(path), adapter_name='pokey')
print('LORA LOADED', round(time.time() - t0), flush=True)
for it in SPEC['items']:
    if ONLY and it['name'] not in ONLY:
        continue
    img = prep(it)
    img.save(os.path.join(OUT, f"src-{it['name']}.png"))
    imgs = [img]
    if it.get('src2'):  # step 1B: picture 1 is his own frame (identity and line), picture 2 a picked take (the pose only)
        imgs.append(prep(it, 'src2', 'crop2', 'margin2'))
    for tk in it['takes']:
        s, lw = tk['seed'], tk['lora']
        pipe.set_adapters(['pokey'], adapter_weights=[lw])
        t1 = time.time()
        try:
            with torch.inference_mode():
                out = pipe(image=imgs, prompt=it['prompt'], negative_prompt=it.get('neg', ' '), width=it['w'], height=it['h'],
                           num_inference_steps=40, true_cfg_scale=4.0, guidance_scale=1.0,
                           generator=torch.Generator('cuda').manual_seed(s)).images[0].convert('RGB')
            out.save(os.path.join(OUT, f"{it['name']}-s{s}.png"))
            print('DONE', it['name'], s, lw, round(time.time() - t1), flush=True)
        except Exception as e:
            print('FAILED', it['name'], s, repr(e)[:300], flush=True)
print('ALL_DONE', round(time.time() - t0), flush=True)
