#!/usr/bin/env python3
import collections, json, re
from pathlib import Path
root=Path(__file__).resolve().parent
inv=root/'inventories'
replay=root/'replay'
def field(text,key):
 m=re.search(r'\b'+key+r': (\d+)',text)
 if m is None: raise ValueError(f'Missing {key}')
 return int(m[1])
def read_json(p): return json.loads(p.read_text())
def checked_ranges(files,n,read):
 covered=set();bad=[]
 for f in sorted(files):
  try:
   start,end,good=read(f)
   if not 0<=start<=end<=n or good != end-start: raise ValueError('Invalid range or exclusion count')
   covered.update(range(start,end))
  except Exception as e: bad.append([f.name,str(e)])
 return {'excluded':len(covered),'inventory':n,'errors':bad}
high={}
for f in sorted(inv.glob('high-corrected-*.log')):
 i=field(f.read_text(),'i');n=field(f.read_text(),'inventory')
 def highread(q):
  t=q.read_text()
  assert field(t,'i')==i and field(t,'inventory')==n
  assert field(t,'open')==0
  return [field(t,k) for k in ('start','end','anchors')]
 high[i]=checked_ranges(replay.glob(f'high-corrected-{i}-*.log'),n,highread)
generic={}; isolated_zero={}
for f in sorted(inv.glob('nonsat-*.jsonl')):
 with f.open() as fp:
  h=json.loads(next(fp));rows=[json.loads(l) for l in fp]
 u,e,n=(h[k] for k in ('u','eta','retained'));covered=set();bad=[]
 assert n==len(rows)
 for q in replay.glob(f'nonsat-{u}-{e}-*.log'):
  for l in q.read_text().splitlines():
   if not l.startswith('{"index":'):continue
   r=json.loads(l);i=r['index']
   if not 0<=i<n or r['survivors'] or r['x']!=rows[i]:bad.append(i)
   else:covered.add(i)
 for pf in inv.glob(f'nonsat-prefix-{u}-{e}-*.json'):
  z=read_json(pf);i=z['index'];K=z['keys']
  assert 0<=i<n and z['x']==rows[i] and K and len(K)==len(set(K))
  if i in covered:continue
  def prefixread(f):
   r=read_json(f); lo,hi=r['from'],r['to']
   assert r['index']==i and r['x']==rows[i] and not r['survivors'] and r['keys']==K[lo:hi]
   return lo,hi,hi-lo
  ps=checked_ranges(replay.glob(f'prefix-{u}-{e}-{i}-*.log'),len(K),prefixread)
  if ps['errors']:bad.extend(ps['errors'])
  if ps['excluded']==len(K) and not ps['errors']:covered.add(i)
 if (u,e)==(7,1) and 0 not in covered and (inv/'u7-empty.json').exists():
  z=read_json(inv/'u7-empty.json');assert len(z['geometries'])==20 and [r['test'] for r in z['counts']]==[1,1,3,7,14,20]
  assert rows[0]['twins']==0 and not rows[0]['shape'] and not any(any(a) for a in rows[0]['m'])
  triple_closed=0
  for i,geo in enumerate(z['geometries']):
   g=inv/f'u7-empty-triples-{i}.json'
   if not g.exists():continue
   tr=read_json(g);n_tr=len(tr['anchors'])
   assert tr['i']==i and tr['L']==geo['L'] and tr['regular']==len(geo['Rpool'])
   def read_tr(f):
    r=read_json(f)
    assert r['i']==i and r['L']==geo['L'] and r['anchors']==n_tr and not r['open'] and not r['exceptions']
    return r['lo'],r['hi'],r['hi']-r['lo']
   o=checked_ranges(replay.glob(f'u7-empty-triples-{i}-*.log'),n_tr,read_tr)
   if o['errors']:bad.extend(o['errors'])
   if o['excluded']==n_tr and not o['errors']:triple_closed+=1
  if triple_closed==20:covered.add(0)
 key=f'{u}:{e}'
 generic[key]={'excluded':len(covered),'inventory':n,'errors':bad}
 if u in (5,6) and n>0 and 0 not in covered and not rows[0]['shape'] and not any(any(row) for row in rows[0]['m']):
  isolated_zero[(u,e)]=key
sat={}
for s in range(3):
 for p,q in ((4,4),(4,5),(4,6),(4,7),(5,5),(5,6)):
  pfx=f'{s}-{p}-{q}'
  base=p==5 or q==7 or (s==2 and p==4 and q==6 and (replay/f'exact-{pfx}.log').is_file())
  f=inv/(pfx+'.json' if base else f'fourgroup-{pfx}.json')
  if not f.exists():continue
  raw=read_json(f)
  n=raw['survivors']; assert len(raw['examples'])==n
  logs=[replay/f'exact-{pfx}.log'] if base and not(p==q==5 and s<2) else list(replay.glob(f'sat-batch-{pfx}-*.log'))
  if s in (0,1) and p+q==10:logs+=list(replay.glob(f'one-side-{pfx}-*.log'))
  if s in (0,1) and (p,q)==(4,5):logs+=list(replay.glob(f'variance-{pfx}-*.log'))
  if (s,p,q)==(0,4,4):logs+=list(replay.glob('r8-oneside-*.log'))
  if (s,p,q)==(0,4,5):logs+=list(replay.glob('r9-oneside-*.log'))
  if s==1 and p==4 and q in (4,5):logs+=list(replay.glob(f'new-twopair-{pfx}-*.log'))
  if (s,p,q)==(1,4,4):logs+=list(replay.glob("r8-twopair-complete-*.log"))
  if s in (0,1):logs+=list(replay.glob(f'marginal-{pfx}-*.log'))+list(replay.glob(f'joint-marginal-{pfx}-*.log'))+list(replay.glob(f'sym-cached-{pfx}-*.log'))
  def satread(z):
   a=read_json(z)
   assert [a[k] for k in ('s','p','q','candidates')]==[s,p,q,n]
   assert not any(a[k] for k in ('badCert','unfinished','found'))
   if z.name.startswith('sym-cached-'):
    assert a['tally']['seen']==a['to']-a['from'] and not a['tally'].get('witness') and not a['survivors']
   if z.name.startswith('joint-marginal-'):
    prior=a['priorMarginalSurvivors'];joint=a['joint']
    assert len(prior)==len({tuple(h) for h in prior})==joint['tally']['seen']
    assert not joint['survivors'] and not joint['tally'].get('witness')
    assert a['tally']['seen']==a['to']-a['from']
    assert {tuple(h) for h in prior}<={tuple(r['d']) for r in raw['examples'][a['from']:a['to']]}

   return [a[k] for k in ('from','to','excluded')]
  sat[pfx]=checked_ranges([x for x in logs if x.exists()],n,satread)
  if (s,p,q)==(0,5,5) and not sat[pfx]['errors']:
   C=set()
   for z in logs:
    if z.exists():
     start,end,_=satread(z);C.update(range(start,end))
   rows=[tuple(z['d']) for z in raw['examples']]
   by={d:i for i,d in enumerate(rows)}
   assert len(by)==n
   swaps=[by.get(d[5:10]+d[:5]+d[10:]) for d in rows]
   assert all(j is None or swaps[j]==i for i,j in enumerate(swaps))
   via={swaps[i] for i in C if swaps[i] is not None}-C
   C.update(via)
   sat[pfx]['excluded']=len(C)
   sat[pfx]['viaEndpointExchange']=len(via)
   sat[pfx]['remainingIndices']=[i for i in range(n) if i not in C and (swaps[i] is None or i<=swaps[i])]

def endpoint(z):
 t=read_json(z)
 assert t['inventory']['local']==23832 and t['inventory']['unique']==4201 and not t['open']
 return [t[k] for k in ('from','to','excluded')]
endpoint3=checked_ranges(replay.glob('endpoint3-*.log'),4201,endpoint)
c4set=set();c4bad=[];iso={}
f=inv/'corank4-regular.json'
if f.exists():
 a=read_json(f);assert len(a)==160
 for p in replay.glob('corank4-regular-*.log'):
  for l in p.read_text().splitlines():
   t=json.loads(l);i=t['i']
   if not 0<=i<160 or t['edges']!=a[i]['E'] or not t['tuples'] or t['open'] or t['checked']!=t['elementary']+t['cert']:c4bad.append(i)
   else:c4set.add(i)
 complete_joint=set()
 for p in replay.glob('c4-joint-*.log'):
  for r in read_json(p):
   i=r['i']
   if not 0<=i<374 or r['open'] or not r['cert']:c4bad.append(['joint',i])
   else:complete_joint.add(i)
 if len(complete_joint)==374 and not any(isinstance(x,list) and x[0]=='joint' for x in c4bad):
  g=[i for i,r in enumerate(a) if not r['E'] and r['R']==[7736,8128]]
  assert len(g)==14
  c4set.update(g)
 for p in inv.glob('c4-tuples-*.json'):
  z=read_json(p);i=z['i'];n=len(z['tuples'])
  assert z['p']==a[i] and n
  if i in c4set:continue
  def c4read(f):
   r=read_json(f)
   assert r['i']==i and r['inventory']==n and r['edges']==a[i]['E']
   assert not r['open'] and r['checked']==r['elementary']+r['cert']
   return r['from'],r['to'],r['to']-r['from']
  rc=checked_ranges(replay.glob(f'c4-split-{i}-*.log'),n,c4read)
  if rc['errors']:c4bad.extend(rc['errors'])
  if rc['excluded']==n and not rc['errors']:c4set.add(i)
for u,lo,hi in ((5,3,11),(6,2,9)):
 good=[]
 for e in range(lo,hi+1):
  p=replay/f'iso{u}-{e}.log'
  if not p.exists():continue
  s=p.read_text()
  assert field(s,'u')==u and field(s,'eta')==e and field(s,'cases')==field(s,'certificates')
  assert field(s,'remaining')==field(s,'uncertain')==0
  good.append(e)
 iso[str(u)]=good
 for e in good:
  key=isolated_zero.get((u,e))
  if key is not None:generic[key]['excluded']+=1
print(json.dumps({'high':high,'generic':generic,'saturation':sat,'endpoint3':endpoint3,'corank4':{'excluded':len(c4set),'inventory':160,'errors':c4bad},'isolated':iso},indent=2))
