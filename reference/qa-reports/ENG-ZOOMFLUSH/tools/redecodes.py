# ENG-ZOOMFLUSH: the image decodes in a Chrome trace taken from before the stage opens (zf.mjs TRACE= TRACE_EARLY=1), split at the moment
# he is put on the spot (the 'zf-put' user-timing mark): in play, each decode of a whole sheet (type Original, over 1 ms) is NEW (that
# sheet never decoded before) or a RE-DECODE (decoded before, thrown out, decoded again). python3 redecodes.py <trace.json> [label]
import json,re,sys
d=json.load(open(sys.argv[1])); ev=d['traceEvents'] if isinstance(d,dict) else d
names={}
for e in ev:
  if e.get('ph')=='M' and e.get('name')=='thread_name': names[(e['pid'],e['tid'])]=e['args']['name']
put=[e['ts'] for e in ev if e.get('name')=='zf-put']
if not put: sys.exit('no zf-put mark in the trace')
put=min(put); seen=set(); rows=[]
for e in sorted([e for e in ev if e.get('name')=='SoftwareImageDecodeCache::DecodeImageIfNecessary' and e.get('ph')=='X'],key=lambda e:e['ts']):
  k=e['args'].get('key','');
  if 'type[Original]' not in k or e['dur']<=1000: continue
  cid=re.search(r'content_id: (\d+)',k).group(1); m=re.search(r'target_size\[(\d+)x(\d+)\]',k)
  if e['ts']>=put: rows.append(((e['ts']-put)/1000,e['dur']/1000,cid,m.group(1)+'x'+m.group(2),'RE-DECODE' if cid in seen else 'new',names.get((e['pid'],e['tid']),'?')))
  seen.add(cid)
main=[r for r in rows if r[5]=='CrRendererMain']
print('%s: in play (after he is put there): %d whole-sheet decodes, %d re-decodes, %d on the main thread (%.0f ms), main-thread re-decodes %d (%.0f ms)'%(sys.argv[2] if len(sys.argv)>2 else sys.argv[1],len(rows),sum(r[4]=='RE-DECODE' for r in rows),len(main),sum(r[1] for r in main),sum(r[4]=='RE-DECODE' for r in main),sum(r[1] for r in main if r[4]=='RE-DECODE')))
for r in rows: print('  +%6.0f ms %6.1f ms cid %-4s %-10s %-9s %s'%r)
