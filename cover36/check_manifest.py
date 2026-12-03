"""Check that the declared unit intervals partition every required index universe."""
from collections import defaultdict
from nonsat_plan import HARD, MID, HIGH, PREFIXES

def demand(test, msg):
    if not test: raise ValueError(msg)

def covers(items, first, end, label):
    cursor=first
    for lo,hi in sorted(items):
        demand(lo==cursor and lo<hi<=end, f'Gap, overlap or empty range for {label} at {cursor}: {(lo,hi)}')
        cursor=hi
    demand(cursor==end, f'Incomplete {label}: expected {end}, got {cursor}')

def validate(units):
    required={'ns-low','ns-three','ns-zero-one','ns-c4-orbits','ns-c4-inv',
              'raw45-order','sat-upper-witness-1','sat-five-saturated-pairs-1','sat-five-saturated-pairs-2',
              'sat-four-pairs-low-endpoints-1','sat-four-pairs-low-endpoints-2','sat-conditional-two-pair-r9',
              'sat-conditional-two-pair-r8-complete','sat-compare45','sat-check-four-column-projection',
              'sat-r8-single-pair-two-sided','sat-r9-single-pair-two-sided','sat-r10-one-sided-1','sat-r10-two-sided'}
    ids={u['id'] for u in units}
    demand(required<=ids,'Missing structural prerequisite')
    sat=defaultdict(list); ns=defaultdict(list)
    for u in units:
        if 'lo' not in u: continue
        t=u.get('kind')
        n=u.get('ns_kind')
        if t=='native': key=(t,u['s'],u['p'],u['q'])
        elif n in ('mid','midanchor','isolated'): key=('mid',u['u'],u['eta'])
        elif n=='prefix': key=('prefix',u['u'],u['eta'],u['graph_index'])
        elif n=='high': key=(n,u['group'])
        else: key=t or n
        (sat if t else ns)[key].append((u['lo'],u['hi']))
    for t,a,b in [('prefix45',0,35000),('suffix45',35000,177726),('full44',0,34382),('endpoint3',0,4201)]:
        covers(sat.pop(t),a,b,t)
    for s,counts in enumerate((
        [3690,80026,10113,109191,2077,2772],[None,None,13124,134144,1576,2254],
        [None,None,31096,42095,72,93],[None,None,5371,8090,6,18])):
        for (p,q),n in zip([(4,4),(4,5),(4,6),(5,5),(4,7),(5,6)],counts):
            if n is not None: covers(sat.pop(('native',s,p,q)),0,n,(p,q,s))
    demand(not sat,'Unknown saturated partition')
    hard=[(i,i+1) for i in HARD]
    demand(len(hard)==14 and next(u for u in units if u['id']=='ns-c4-orbits')['indices']==list(HARD),'Hard profile list')
    covers(ns.pop('c4')+hard,0,160,'corank four')
    demand(set(MID)=={5,6,7,8} and sum(map(len,MID.values()))==30 and sum(map(sum,MID.values()))==1475,'Middle graph universe')
    for (u,e,i),keys in PREFIXES.items():
        covers(ns.pop(('prefix',u,e,i)),0,len(keys),('prefix',u,e,i))
        ns['mid',u,e].append((i,i+1))
    for u,counts in MID.items():
        for e,n in enumerate(counts,8-u): covers(ns.pop(('mid',u,e)),0,n,(u,e))
    demand(len(HIGH)==16 and sum(HIGH)==781,'High anchor universe')
    for i,n in enumerate(HIGH): covers(ns.pop(('high',i)),0,n,('high',i))
    demand(not ns,'Unknown nonsaturated partition')
