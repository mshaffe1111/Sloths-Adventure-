import json, sys
a = json.load(open(sys.argv[1])); b = json.load(open(sys.argv[2]))
keys = sorted(set(a) | set(b))
diff = [k for k in keys if json.dumps(a.get(k), sort_keys=True) != json.dumps(b.get(k), sort_keys=True)]
stages = sorted({k.split(' ')[0] for k in diff})
print(f'lock compare: {len(a)} builds base, {len(b)} builds mine, {len(diff)} builds differ; stages moved: {stages}')
