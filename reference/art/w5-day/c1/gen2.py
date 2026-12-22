"""ART-W5C's edit half: gen789.py's edit path plus a second picture (src2) and a LoRA by repo (repo, with lora or one weight a take in loras).
python gen2.py <spec.json> <out dir> [item:takes]. A take already on disk is skipped. Prints DONE per take, ALL_DONE at the end. The token reaches it only as HF_TOKEN."""
import json, os, sys, time
sys.argv, ARGS = [sys.argv[0], sys.argv[1], sys.argv[2], 'none'], sys.argv[1:]
import gen789 as g  # MODE 'none': only its functions, nothing painted on import
import torch
from huggingface_hub import list_repo_files
from diffusers import QwenImageEditPlusPipeline

pipe = QwenImageEditPlusPipeline.from_pretrained('Qwen/Qwen-Image-Edit-2511', torch_dtype=torch.bfloat16).to('cuda')
pipe.set_progress_bar_config(disable=True)
print('EDIT LOADED', round(time.time() - g.t0), flush=True)
E = [it for it in g.SPEC['items'] if 'src' in it]
if len(ARGS) > 2:  # "sniffa:1": only that item, that many takes (the smoke edit, run first)
    n, k = ARGS[2].split(':')
    E = [{**it, 'seeds': it['seeds'][:int(k)]} for it in E if it['name'] == n]
names = {}
for r in {it['repo'] for it in E if it.get('repo')}:
    try:
        fn = [f for f in list_repo_files(r, token=g.tok) if f.endswith('.safetensors')]
        print('LORA FILES', r, fn, flush=True)
        names[r] = f'l{len(names)}'
        g.add_lora(pipe, r, sorted(fn, key=len)[0], names[r])
    except Exception as x:
        names.pop(r, None)
        print('LORA failed', r, str(x)[:300], flush=True)
for it in E:
    a = names.get(it.get('repo'))
    try:
        imgs = [g.prep(it)]
        if it.get('src2'):
            imgs.append(g.prep({**it, 'src': it['src2'], 'crop': None}))
    except Exception as x:
        print('FAILED', it['name'], 'source', repr(x)[:200], flush=True)
        continue
    for i, s in enumerate(it['seeds']):
        if os.path.exists(os.path.join(g.OUT, f"{it['name']}-s{s}.png")):
            continue
        t1 = time.time()
        w = it['loras'][i] if it.get('loras') else it.get('lora', 0.0)
        try:
            if names:
                pipe.set_adapters(list(names.values()), adapter_weights=[w if n == a else 0.0 for n in names.values()])
            with torch.inference_mode():
                im = pipe(image=imgs, prompt=it['prompt'], negative_prompt=it['neg'], width=it['w'], height=it['h'], num_inference_steps=40,
                          true_cfg_scale=4.0, guidance_scale=1.0, generator=torch.Generator('cuda').manual_seed(s)).images[0].convert('RGB')
            im.save(os.path.join(g.OUT, f"{it['name']}-s{s}.png"))
            print('DONE', it['name'], s, round(time.time() - t1), flush=True)
        except Exception as x:
            print('FAILED', it['name'], s, repr(x)[:300], flush=True)
print('ALL_DONE', round(time.time() - g.t0), flush=True)
