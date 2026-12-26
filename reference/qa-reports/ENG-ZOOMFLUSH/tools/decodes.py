# ENG-ZOOMFLUSH: every image decode over 3 ms in a Chrome trace (zf.mjs TRACE=), with its thread, the cache key's size and the time
# from the first event; python3 decodes.py <trace.json> [WxH to pick one image's decodes]
import json,sys
d=json.load(open(sys.argv[1])); ev=d['traceEvents'] if isinstance(d,dict) else d
names={}
for e in ev:
  if e.get('ph')=='M' and e.get('name')=='thread_name': names[(e['pid'],e['tid'])]=e['args']['name']
t0=min(e['ts'] for e in ev if e.get('ts'))
pick=sys.argv[2] if len(sys.argv)>2 else None
for e in sorted([e for e in ev if e.get('ph')=='X' and e['name'] in ('SoftwareImageDecodeCache::GetDecodedImageForDrawInternal','Decode Image') and e.get('dur',0)>3000],key=lambda e:e['ts']):
  k=e.get('args',{}).get('key','').replace('\n',' | ')
  if pick and pick not in k and e['name']!='Decode Image': continue
  if pick and e['name']=='Decode Image': continue
  print('%8.0f ms %6.1f ms %-28s %s %s'%((e['ts']-t0)/1000,e['dur']/1000,names.get((e['pid'],e['tid']),'?')[:28],e['name'],k[:200]))
