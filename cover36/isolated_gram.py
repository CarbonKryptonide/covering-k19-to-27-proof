from itertools import product,combinations,combinations_with_replacement
from time import perf_counter, process_time
import json
def det(a):
    a=[r.copy() for r in a]; d=1;sgn=1
    for i in range(len(a)-1):
        if a[i][i]==0:
            r=next((r for r in range(i+1,len(a)) if a[r][i]),None)
            if r is None:return 0
            a[i],a[r]=a[r],a[i];sgn=-sgn
        for r in range(i+1,len(a)):
            for c in range(i+1,len(a)):
                q,rem=divmod(a[i][i]*a[r][c]-a[r][i]*a[i][c],d);assert rem==0;a[r][c]=q
        d=a[i][i]
    return sgn*a[-1][-1]
t=perf_counter();hit=set();probes=0
for tr in combinations_with_replacement(range(3,7),4):
 a=[[0]*5 for _ in range(5)];a[0][0]=198
 for j,v in enumerate(tr,1):a[j][j]=184;a[0][j]=a[j][0]=63*v-240
 for v in product(range(3,7),repeat=6):
  for (i,j),x in zip(combinations(range(1,5),2),v):a[i][j]=a[j][i]=63*x-236
  probes+=1
  if det(a)==0:hit.add(tr);break
surv=[tr for tr in combinations_with_replacement(range(3,7),5) if all(x in hit for x in combinations(tr,4))]
assert not surv
print(json.dumps({'probes':probes,'hits':sorted(hit),'survivors':surv,'seconds':round(perf_counter()-t,3),'python_cpu_s':round(process_time(),6)}))
