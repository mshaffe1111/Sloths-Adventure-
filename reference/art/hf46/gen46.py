"""Paint spec-46a in the HF sandbox (the lead, 12-15): Qwen-Image + a LoRA per item, as tools/art/w6to10/stillsgpu.py does.
python gen46.py <spec.json> <out dir>; prints DONE <name> per take and ALL_DONE at the end. The token reaches it only as HF_TOKEN."""
import json, os, sys, time
import torch
from diffusers import DiffusionPipeline
from huggingface_hub import hf_hub_download

SPEC, OUT = json.load(open(sys.argv[1])), sys.argv[2]
os.makedirs(OUT, exist_ok=True)
t0 = time.time()
pipe = DiffusionPipeline.from_pretrained('Qwen/Qwen-Image', torch_dtype=torch.bfloat16).to('cuda')
print('LOADED', round(time.time() - t0), flush=True)


def load_lora(key):
    repo, fn, _ = SPEC['loras'][key]
    path = hf_hub_download(repo, fn, token=os.environ.get('HF_TOKEN'))
    try:
        pipe.load_lora_weights(path, adapter_name=key)
    except Exception as e:
        print('LORA direct failed:', str(e)[:200], flush=True)
        from safetensors.torch import load_file
        sd = {}
        for k, v in load_file(path).items():
            for pre in ('diffusion_model.', 'model.diffusion_model.', 'base_model.model.'):
                if k.startswith(pre):
                    k = k[len(pre):]
            sd[k if k.startswith('transformer.') else 'transformer.' + k] = v
        pipe.load_lora_weights(sd, adapter_name=key)


items = sorted(SPEC['items'], key=lambda it: it.get('lora', 'style'))
loaded = set()
for it in items:
    key, t1 = it.get('lora', 'style'), time.time()
    try:
        if key not in loaded:
            load_lora(key); loaded.add(key)
        pipe.set_adapters([key], adapter_weights=[SPEC['loras'][key][2]])
        img = pipe(prompt=it['prompt'], negative_prompt=it['neg'], width=it['w'], height=it['h'], num_inference_steps=30,
                   true_cfg_scale=4.0, generator=torch.Generator('cuda').manual_seed(it['seed'])).images[0].convert('RGB')
        img.save(os.path.join(OUT, it['name'] + '.png'))
        print('DONE', it['name'], round(time.time() - t1), flush=True)
    except Exception as e:
        print('FAILED', it['name'], repr(e)[:300], flush=True)
print('ALL_DONE', round(time.time() - t0), flush=True)
