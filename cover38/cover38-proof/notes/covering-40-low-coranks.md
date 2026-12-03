# Nonsaturated coranks one and two for C(40,21,3)

Gardiner's offset-two bounds give 13 ≤ C(40,21,3) ≤ 14. Assume 13 actual blocks, each of size 21, and assume every point pair occurs in at least three blocks. Every point has degree at least six. Write η for the total degree above seven among high points, so the number of degree-six points is 7+η and there are 33−η high points. A low point has total pair excess of three. A degree-seven point has total pair excess 23 and a degree-eight point has 43. Thus at most six or nine points can share a degree-seven or degree-eight mask, respectively. The setup and universal bounds are in [Gardiner's proof](https://github.com/renidrag/covering/blob/d9886e4709b3987974e6920d98cb4df5345ef922/coverings/2k-minus-c-k-3/proof.md).

Let u be the corank of the low incidence rows, p the number of lows with positive excess against highs, and c the number of zero-deficit bipartite components of the low excess graph. The signless Laplacian argument gives c=u+η−6. Such components have balanced parts, so the all-ones term does not lift their kernel. Then p+2u+η≤19 and u≥1. Remove one vertex per kernel component. Let E be the sum of unordered edge weights on the retained rows. Since each removal deletes exactly three units, the high-to-low excess total is D=57−6u−3η−2E. The graph on retained rows has weighted degree at most three and weights at most two. A weight-three edge in the original graph would be an isolated twin component, so the removal would leave only one of its endpoints.

Let F be the regular degree-seven points that share exactly three blocks with every low, and let f be the size of F. All other high points cost at least one unit, where cost is degree surplus plus total excess against lows. Their aggregate cost is D+η, and there are 33−η−f of them. Therefore at least 9+6u−2f+2E outsiders have cost one. A cost-one point is either a degree-seven point that charges one low coordinate or a degree-eight point that charges none. A low that is removed from a kernel component cannot be charged. Since each nonregular degree-seven high uses at least one unit of D, 2E≤24−6u−η+f.

The regular affine fibre has dimension u−1 and closest squared norm below four by the rank-one inverse argument in ./covering-46-nonsaturated.md. Hence it has no binary mask at u=1 and at most one at u=2, since the midpoint of two regular masks would have squared norm at least five. For u=1 the bound c≥0 implies η≥5. Together with f=0 this gives E≤6. The residual space is zero-dimensional, so every cost-one point must have exactly zero residual norm. The replay tests both possible degrees against all graph profiles and finds none. There are at least 15+2E cost-one points, a contradiction.

For u=2, η≥4. When F is present, f≤6, E≤7, and at least 21−2f+2E≥9 cost-one points are needed. Its one-dimensional residual space makes every cost-one point's two-by-two Gram determinant with the regular row zero. The replay finds no such pair at an integer actual intersection. When F is empty, E≤4 and η≤8−2E. It takes at least 21+2E cost-one points. A unit coordinate can supply at most its deficit and all degree-eight points together use at most η units. The replay checks whether any compatible collection of these charge types can supply the required points and finds none. A charge type is allowed to supply its whole capacity even when it would require multiple distinct masks, so the check is a relaxation. With that allowance, a pair of different types must have a valid two-by-two Gram determinant.

The graph enumeration grows one weighted edge at a time up to isomorphism and pads the graphs with isolated vertices to the number of retained rows. The centered Gram matrices below are scaled by 13. The bordered determinant computes the adjugate inner product. All determinant arithmetic uses BigInt.

```js
console.log((()=>{
const orders=n=>n<=1?[[0].slice(0,n)]:orders(n-1).flatMap(x=>Array.from({length:n},(_,i)=>[...x.slice(0,i),n-1,...x.slice(i)]));
function canonical(a) {
  const perms=orders(a.length);return perms.map(p=>p.map(i=>p.map(j=>a[i][j]).join('')).join('')).sort()[0];
}

function growGraphs(limit){
 const groups=[[[]]];
 function edgeKey(a){
  const used=new Set(), parts=[];
  for(let i=0;i<a.length;i++)if(!used.has(i)){
   const part=[i];used.add(i);
   for(const u of part)for(let v=0;v<a.length;v++)if(a[u][v]>0&&!used.has(v)){used.add(v);part.push(v);}
   parts.push(canonical(part.map(u=>part.map(v=>a[u][v]))));
  }
  return parts.sort().join("/");
 }
 for(let e=1;e<=limit;e++){
  const candidates=new Map;
  for(const prev of groups[e-1]){
   const n=prev.length;
   for(let i=0;i<=n;i++)for(let j=i+1;j<=Math.min(n+1,i===n?n+1:n);j++){
    const len=Math.max(n,j+1);
    const a=Array.from({length:len},(_,u)=>Array.from({length:len},(_,v)=>prev[u]?.[v]||0));
    if(a[i][j]===2||a[i].reduce((u,v)=>u+v,0)>=3||a[j].reduce((u,v)=>u+v,0)>=3)continue;
    a[i][j]++;a[j][i]++;
    candidates.set(edgeKey(a),a);
   }
  }
  groups.push([...candidates.values()]);
 }
 return groups;
}
function determinant(rows){
 const a=rows.map(row=>row.map(BigInt));
 let divisor=1n, sign=1n;
 for(let k=0;k<a.length-1;k++){
  const pivotRow=a.findIndex((row,i)=>i>=k&&row[k]!==0n);
  if(pivotRow===-1)return 0n;
  if(pivotRow!==k){[a[k],a[pivotRow]]=[a[pivotRow],a[k]];sign=-sign;}
  const p=a[k][k];
  for(let i=k+1;i<a.length;i++){
   for(let j=k+1;j<a.length;j++)a[i][j]=(p*a[i][j]-a[i][k]*a[k][j])/divisor;
   a[i][k]=0n;
  }
  divisor=p;
 }
 return sign*a.at(-1).at(-1);
}

function gram(graph,n){
 const G=Array.from({length:n},(_,i)=>Array.from({length:n},(_,j)=>i===j?42:3+13*(graph[i]?.[j]||0)));
 const D=determinant(G);
 if(D<=0n)return null;
 const type=(d,i=-1)=>({d,i,y:Array.from({length:n},(_,j)=>39-6*d+13*Number(i===j))});
 const F=type(7), heavy=type(8), units=Array.from({length:n},(_,i)=>type(7,i)), lowCost=[...units,heavy];
 const adj=(a,b)=>-determinant([...G.map((r,i)=>[...r,b.y[i]]),[...a.y,0]]);
 const norm=a=>BigInt(a.d*(13-a.d))*D-adj(a,a);
 const pair=(a,b,m)=>BigInt(13*m-a.d*b.d)*D-adj(a,b);
 return {F,heavy,units,lowCost,norm,pair};
}

const graphs=growGraphs(7), bad1=[],bad2F=[],bad2none=[],count=[];
for(const [e,group] of graphs.entries()){
 let n1=0,n2=0;
 for(const graph of group){
  if(e<=6&&graph.length<=12){
   const m=gram(graph,12);
   if(m){
    n1++;
    if(m.lowCost.some(h=>m.norm(h)===0n))bad1.push(graph);
   }
  }
  if(graph.length>11)continue;
  const model=gram(graph,11);
  if(!model)continue;
  n2++;
  const {F,lowCost,norm,pair}=model;
  const left=Array.from({length:11},(_,i)=>3-(graph[i]?.reduce((x,y)=>x+y,0)||0));
  const items=lowCost.filter(h=>h.i<0||left[h.i]>0).map(h=>({...h,n:norm(h)}));
  function possible(a,b){
   if(a.n<0n||b.n<0n)return false;
   const target=a.n*b.n, max=Math.min(a.d,b.d)-Number(a.d===b.d);
   for(let m=3;m<=max;m++)if(pair(a,b,m)**2n===target)return true;
   return false;
  }
  const Fa={...F,n:norm(F)};
  if(items.some(h=>possible(Fa,h)))bad2F.push({e,graph});
  if(e<=4){
   const etaMax=8-2*e, need=21+2*e;
   const cap=h=>h.d===8?etaMax:left[h.i];
   function holds(pool,sum){
    if(sum>=need)return true;
    if(pool.reduce((a,h)=>a+cap(h),sum)<need)return false;
    return pool.some((h,i)=>holds(pool.slice(i+1).filter(x=>possible(h,x)),sum+cap(h)));
   }
   if(holds(items,0))bad2none.push({e,graph});
  }
 }
 count.push([e,n1,n2]);
}
return {count,bad1,bad2F,bad2none};
})());
```


## Corank three

The regular fibre has dimension two and minimum squared norm below four. Three distinct binary regular rows in it would be affinely independent and form a non-obtuse triangle. The point on their plane nearest zero lies in their convex hull, where the squared norm is at least 13/3 by the pair floor of three. Thus at most two regular support classes occur. At corank three, η≥3 and E≤7 since f≤12. The number of cost-one points is at least 27−2f+2E.

With no regular class, η≤6 and E≤1. At least 21 degree-seven points must charge a low, requiring at least seven distinct charge coordinates. The two-dimensional residual Gram determinant vanishes for any three distinct charges. Neither graph with E≤1 permits even one such triple. With one regular class, E≤4, f≤6, and a single charge type cannot supply the whole cost-one demand. Every pair of different types must appear in the vanishing determinant table with the regular representative. The weighted clique search enforces the regular budget, low budgets and degree surplus. It returns zero.

With two regular classes of sizes a and b, the two residuals span the orthogonal complement of the ten centered low rows inside the sum-zero space. Every cost-one type records its degree, its low charge coordinate if any, and its two actual intersections with the regular masks. Its two residual inner products determine its actual incidence vector uniquely because the low dot products and row sum are fixed by the type. Require each candidate type's residual Gram determinant with both regulars to vanish. Next, for any two distinct types, their inner product computed inside the two-dimensional regular span must agree with an admissible integer block intersection. The two-by-two adjugate performs that check exactly.

When the retained graph has t nonisolated vertices, at least t−⌊E/3⌋ vertices remain in the original graph after allotting two vertices for every kernel component. Indeed, a kernel component larger than a twin contributes one fewer spare vertex than its retained nonisolated vertices. It contributes at least three retained edge units. All its retained vertices stay nonisolated since deleting one neighbor could remove all three units only for an edge of weight three. Hence η≤13−t+⌊E/3⌋. Retaining this upper bound and all other graph constraints only as necessary inequalities is enough.

For an actual candidate low-cost mask of degree d and multiplicity n, its own pair excess budget is d·20−117. Its class consumes (n−1)(d−3) of this before counting its intersections with the regular classes. For each regular class of size a and intersection q with that type, their shared q blocks must cover the 40−a−n outside points, so q(21−a−n)≥40−a−n. These give the additional individual caps in the search. There are 71 candidate determinant records for one class and 1,142 for two classes. Every remaining cost allocation fails.

```js
console.log((()=>{
const orders=n=>n<=1?[[0].slice(0,n)]:orders(n-1).flatMap(x=>Array.from({length:n},(_,i)=>[...x.slice(0,i),n-1,...x.slice(i)]));
function canonical(a) {
  const perms=orders(a.length);return perms.map(p=>p.map(i=>p.map(j=>a[i][j]).join('')).join('')).sort()[0];
}

function growGraphs(limit){
 const groups=[[[]]];
 function edgeKey(a){
  const used=new Set(), parts=[];
  for(let i=0;i<a.length;i++)if(!used.has(i)){
   const part=[i];used.add(i);
   for(const u of part)for(let v=0;v<a.length;v++)if(a[u][v]>0&&!used.has(v)){used.add(v);part.push(v);}
   parts.push(canonical(part.map(u=>part.map(v=>a[u][v]))));
  }
  return parts.sort().join("/");
 }
 for(let e=1;e<=limit;e++){
  const candidates=new Map;
  for(const prev of groups[e-1]){
   const n=prev.length;
   for(let i=0;i<=n;i++)for(let j=i+1;j<=Math.min(n+1,i===n?n+1:n);j++){
    const len=Math.max(n,j+1);
    const a=Array.from({length:len},(_,u)=>Array.from({length:len},(_,v)=>prev[u]?.[v]||0));
    if(a[i][j]===2||a[i].reduce((u,v)=>u+v,0)>=3||a[j].reduce((u,v)=>u+v,0)>=3)continue;
    a[i][j]++;a[j][i]++;
    candidates.set(edgeKey(a),a);
   }
  }
  groups.push([...candidates.values()]);
 }
 return groups;
}
function determinant(rows){
 const a=rows.map(row=>row.map(BigInt));
 let divisor=1n, sign=1n;
 for(let k=0;k<a.length-1;k++){
  const pivotRow=a.findIndex((row,i)=>i>=k&&row[k]!==0n);
  if(pivotRow===-1)return 0n;
  if(pivotRow!==k){[a[k],a[pivotRow]]=[a[pivotRow],a[k]];sign=-sign;}
  const p=a[k][k];
  for(let i=k+1;i<a.length;i++){
   for(let j=k+1;j<a.length;j++)a[i][j]=(p*a[i][j]-a[i][k]*a[k][j])/divisor;
   a[i][k]=0n;
  }
  divisor=p;
 }
 return sign*a.at(-1).at(-1);
}

function gram(graph,n){
 const G=Array.from({length:n},(_,i)=>Array.from({length:n},(_,j)=>i===j?42:3+13*(graph[i]?.[j]||0)));
 const D=determinant(G);
 if(D<=0n)return null;
 const type=(d,i=-1)=>({d,i,y:Array.from({length:n},(_,j)=>39-6*d+13*Number(i===j))});
 const F=type(7), heavy=type(8), units=Array.from({length:n},(_,i)=>type(7,i)), lowCost=[...units,heavy];
 const adj=new WeakMap();
 const product=(a,b)=>{
   if(!adj.has(a))adj.set(a,new WeakMap());
   const row=adj.get(a);
   if(!row.has(b))row.set(b,-determinant([...G.map((r,i)=>[...r,b.y[i]]),[...a.y,0]]));
   return row.get(b);
 };
 const norm=a=>BigInt(a.d*(13-a.d))*D-product(a,a);
 const pair=(a,b,m)=>BigInt(13*m-a.d*b.d)*D-product(a,b);
 return {F,heavy,units,lowCost,norm,pair};
}

const graphs=growGraphs(7);
const det3=(a,b,c,x,y,z)=>a*b*c+2n*x*y*z-a*z*z-b*y*y-c*x*x;
const out={two:[],one:[],zero:[]};
function opts(a,b){return Array.from({length:Math.min(a.d,b.d)-2-Number(a.d===b.d)},(_,i)=>i+3);}
for(const [e,all] of graphs.entries())for(const g of all){
 if(g.length>10)continue;
 const model=gram(g,10);if(!model)continue;
 const {F,lowCost,norm,pair}=model, A=norm(F);
 // Two F supports.
 for(const x of lowCost){
  const B=norm(x);
  for(let q=3;q<=6;q++)for(const v of opts(F,x))for(const w of opts(F,x))if(v<=w&&
    det3(A,A,B,pair(F,F,q),pair(F,x,v),pair(F,x,w))===0n)
      out.two.push({e,g,i:x.i,d:x.d,q,v,w});
 }
 // One F support. g<=7 and eta>=3 imply at most three edge units.
 if(e<=4){
  for(let i=0;i<lowCost.length;i++)for(let j=i;j<lowCost.length;j++){
    const a=lowCost[i], b=lowCost[j], B=norm(a), C=norm(b);
    for(const v of opts(F,a))for(const w of opts(F,b))for(const q of opts(a,b)){
      if(det3(A,B,C,pair(F,a,v),pair(F,b,w),pair(a,b,q))===0n)
        out.one.push({e,g,i:a.i,j:b.i,d:[a.d,b.d],v,w,q});
    }
  }
 }
 // With no regular class, at least 21 unit points are needed.
 if(e<=1){
   const units=lowCost.slice(0,10);
   for(let i=0;i<units.length;i++)for(let j=i+1;j<units.length;j++)for(let k=j+1;k<units.length;k++){
     const a=units[i],b=units[j],c=units[k];
     for(const q of opts(a,b))for(const r of opts(a,c))for(const s of opts(b,c))
       if(det3(norm(a),norm(b),norm(c),pair(a,b,q),pair(a,c,r),pair(b,c,s))===0n)
        out.zero.push({e,i,j,k,q,r,s});
   }
 }
}
const byOne=new Map(),byTwo=new Map();
for(const [list,map] of [[out.one,byOne],[out.two,byTwo]])for(const z of list){
 const key=JSON.stringify(z.g);
 if(!map.has(key))map.set(key,[]);
 map.get(key).push(z);
}
function capacity(types,need,regular,heavy,low,compatible){
 if(need<=0)return true;
 for(let j=0;j<types.length;j++){
  const t=types[j], unit=t.d===7, i=t.i;
  const max=Math.min(need,t.cap??Infinity,unit?low[i]:heavy,...t.cost.map((c,k)=>c===0?Infinity:Math.floor(regular[k]/c)));
  const next=types.slice(j+1).filter(r=>compatible(t,r));
  for(let n=1;n<=max;n++){
   if(unit)low[i]-=n;
   const yes=capacity(next,need-n,regular.map((r,k)=>r-n*t.cost[k]),heavy-(unit?0:n),low,compatible);
   if(unit)low[i]+=n;
   if(yes)return true;
  }
 }
 return false;
}
const one=[],two=[];
let selfPairs=0;
for(const shapes of byOne.values()){
 const {g,e}=shapes[0], edges=new Set(), types=new Map();
 for(const {d,i,j,v,w} of shapes){
  const key1=[d[0],i,v].join(","),key2=[d[1],j,w].join(",");
  if(key1===key2)selfPairs++;
  types.set(key1,{key:key1,d:d[0],i,cost:[v-3]});
  types.set(key2,{key:key2,d:d[1],i:j,cost:[w-3]});
  edges.add([key1,key2].sort().join("/"));
 }
 const low=Array.from({length:10},(_,i)=>3-(g[i]?.reduce((a,b)=>a+b,0)||0));
 for(let f=1;f<=6;f++){
  const eta=Math.min(13-g.length+Math.floor(e/3),6+f-2*e);
  if(eta>=2&&capacity([...types.values()],27-2*f+2*e,[27-4*f],eta,low,
    (a,b)=>edges.has([a.key,b.key].sort().join("/"))))one.push({g,e,f});
 }
}
for(const shapes of byTwo.values()){
 const {g,e}=shapes[0], low=Array.from({length:10},(_,i)=>3-(g[i]?.reduce((a,b)=>a+b,0)||0));
 for(let q=3;q<=6;q++){
  const model=gram(g,10),A=model.norm(model.F),B=model.pair(model.F,model.F,q), D=A*A-B*B;
  if(D<=0n)throw Error("Regular residuals do not span");
  const record=(d,i,v,w)=>{
    const t=model.lowCost.find(x=>x.d===d&&x.i===i);
    return {d,i,t,cost:[v-3,w-3],trace:[model.pair(model.F,t,v),model.pair(model.F,t,w)]};
  };
  function compatible(a,b){
    const [x,y]=a.trace,[z,w]=b.trace;
    const value=A*(x*z+y*w)-B*(x*w+y*z);
    return opts(a.t,b.t).some(m=>model.pair(a.t,b.t,m)*D===value);
  }
  const types=shapes.filter(x=>x.q===q).flatMap(({d,i,v,w})=>[
   record(d,i,v,w),...(v===w?[]:[record(d,i,w,v)])
  ]);
  for(let f=1;f<=6;f++)for(let b=f;b<=6;b++){
   const total=f+b, eta=Math.min(13-g.length+Math.floor(e/3),6+total-2*e);
   const caps=[27-4*f-b*(q-3),27-4*b-f*(q-3)];
   if(eta<3||caps.some(x=>x<0)||q*(21-total)<40-total)continue;
   const limit=types.map(t=>{
    const charges=t.cost[0]*f+t.cost[1]*b,d=t.d;
    const pairCap=t.cost.map((v,j)=>Math.floor((21*(v+3)-40)/(v+2))-(j===0?f:b));
    return {...t,cap:Math.min(...pairCap,Math.floor((d*20-117+d-3-charges)/(d-3)))};
   }).filter(t=>t.cap>0);
   if(capacity(limit,27-2*total+2*e,caps,eta,low,compatible))two.push({g,e,f,b,q,eta});
  }
 }
}
return {onePatterns:out.one.length,twoPatterns:out.two.length,zero:out.zero,selfPairs,one,two};})());
```

