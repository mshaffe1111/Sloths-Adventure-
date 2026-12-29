import json,urllib.request
def ask(P,*do):
    r=json.loads(urllib.request.urlopen(f'http://127.0.0.1:{P}',data=json.dumps(list(do)).encode(),timeout=115).read())
    if 'error' in r: raise Exception(r)
    return r['res']
