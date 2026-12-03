#!/usr/bin/env node
'use strict';
/*
Computer-assisted verification of C(42,22,3)=14.
Node.js 22+; no external dependencies. Run: node verify_cover_42.js --jobs 4
Replay a single branch with, e.g., --part iso:1. Expected runtime: minutes.
Gardiner's Propositions 10a and 11 establish 13 <= C(42,22,3) <= 14:
https://github.com/renidrag/covering/blob/d9886e4709b3987974e6920d98cb4df5345ef922/coverings/2k-minus-c-k-3/proof.md
This file rules out an actual 13-block covering. Not formalized in Lean.
Numerical simplex proposes candidates and infeasibility multipliers only;
every LP contradiction used by this verifier is checked with BigInt.
*/
const A=require('node:assert/strict');
const tasks=['sat-one','sat-two','sat-three','sat-four','sat-five','low','high:9:0','iso:0','iso:1'];
for (let u=5;u<=8;u++) for(let e=0;e<=18-2*u;e++)tasks.push((u<=6?'mid':'high')+':'+u+':'+e);
for(const [p,q] of [[4,5],[4,6],[5,5],[4,7],[5,6]])for(let s=0;s<=p;s++)tasks.push('trace:'+p+':'+q+':'+s);
function capture(fn,...args){
 const logs=[];
 fn({log(...x){logs.push(x.map(y=>typeof y==='string'&&y.startsWith('{')?JSON.parse(y):y));},error(){}},...args);
 return logs.map(x=>x[0]);
}

/*
# Excluding low coranks 1–4 in the 42-point covering problem

Assume 13 actual 22-point blocks covering all triples of 42 points, with every point pair occurring at least three times. Write η for the sum of high degrees above seven, ℓ=8+η for the number of degree-six points, u for the corank of their incidence rows, and p for the number of low points with positive excess against highs. Gardiner's bounds give p+2u+η≤18 and g=|F|≥6u−20+η. Here F consists of degree-seven points meeting all low points in exactly three blocks. A class with the same degree-seven mask has size at most seven, and a degree-eight class has size at most ten. These bounds follow from the total pair excess at a point, 24 or 45 respectively, since each other copy costs four or five units.

Remove one row from each of the κ=u+η−5 zero-deficit connected bipartite components of the low excess graph. This leaves 13−u independent low rows, and drops exactly 3κ unordered low excess units. Write E for the unordered excess on the remaining rows. The total low-to-high excess is D=54−6u−3η−2E. Because at least 34−2η−g nonregular degree-seven points each require at least one unit, 2E≤20+g−6u−η. The retained weighted graph has maximum weighted degree three and no weight-three edge. An edge of weight three makes its own twin component, so one of its copies was removed. A high point with a single low excess unit has it against a retained row because the removed points have zero deficit.

For an outside-F high point define its cost to be its degree above seven plus its excess against all the low points. Every such point costs at least one. The cost-one points are exactly degree-seven rows with a single low excess and degree-eight rows with no low excess. These two kinds can be exhausted together. The total cost is η+D, and the number of outside-F highs is 34−η−g. Thus there are at least 14+6u−2g+2E cost-one points. Each degree-eight one uses one unit of η and each degree-seven one uses a unit of a retained low coordinate, whose remaining budget is at most three minus its retained degree.

The regular support fibre has dimension u−1 and its closest point to zero has squared norm below four. The midpoint and binary non-obtuse triangle arguments in (see accompanying argument) give no regular masks at u=1, at most one class at u=2, and at most two at u=3. At corank four it has a common block by the four-column norm argument. This reduces its support dimension to at most two because a coordinate fixed to one and row sum seven would otherwise force minimum squared norm at least four by Cauchy–Schwarz. Affine dimension two admits at most four distinct binary masks, and four form a Boolean square.

## Coranks one and two

At corank one, g=0, rank forces η≥4, and 34−2η≤3p≤48−3η forces η≤14. Thus at least 20−η degree-seven points have exactly one excess, and E≤5. The 12 retained rows span the whole sum-zero hyperplane. In every retained low graph profile with at most five weighted edge units, a weight-seven unit-excess row has nonzero residual squared norm. This is impossible in that hyperplane.

At corank two with F nonempty, η≥3 gives E≤6 and one regular class. The residuals lie on a line. The test of their two-by-two Gram determinant gives no possible integer intersection for the regular support paired with either kind of cost-one point. But at least 26−2g+2E≥12 are needed. With F empty, η≤8 and E≤2. The only compatible pair of distinct cost-one supports has two degree-seven points with the different endpoint charges of one weight-two low edge and with intersection six. Hence at most two support classes, of total size at most 14, could coexist if more than one class is used. A single class can hold at most ten. This contradicts the required 26+2E points.

## Corank three

Rank forces η≥2, and F has zero, one or two classes. If empty, η=2 and E=0. In the rank-two residual space, the determinant for three distinct cost-one masks can vanish only for two degree-seven points with different charged coordinates and one degree-eight point. At most three masks can coexist, because among four some triple would have a different composition. These masks hold at most 24 points and 32 are required. The code uses symmetry to represent three charge coordinates and the degree-eight type.

With one regular class, g≤7, E≤3 and at least 32−2g+2E≥18 cost-one points are required. Each pair of distinct cost-one supports must pass the rank-two determinant together with the regular representative. A type records its degree, its charged low coordinate when present, and actual intersection with the regular support. The table allows no pair of distinct masks of the same type. A lone support cannot suffice since its cap is ten, so every type has to occur in the pair table. A weighted clique search enforces the low-coordinate budgets, η≤min(12,2+g−2E), and outgoing regular budget 28−4g. Zero assignments survive.

With two regular classes let q be their intersection and g the sum of their sizes. If q=3, covering all points in those three blocks gives 3·22−2g≥42, so g≤12. If q≥4, the sum of their outgoing budgets gives (q+1)g≤56, and g≤11. Thus E≤6. The two regular representatives and a cost-one row determine a singular residual Gram matrix of size three. The code enumerates the two integer actual intersections and allocates cost-one rows to all types allowed by the determinant. It applies both class outgoing budgets, all coordinate budgets, and η, allowing arbitrary compatibility between cost-one rows. The relaxation still gives no survivor.

## Corank four

There must be at least one regular class because g≥4+η and η≥1. With just one, g≤7 and η≤g−4−2E≤3, so E≤1 and at least 21 of the required cost-one rows are degree-seven unit rows. At least seven distinct charged low coordinates are used, as each contributes at most three. Pick one unit row per such coordinate. Among isolated vertices of the retained excess graph, the four-by-four Gram determinant for any three chosen rows and the regular row is zero only when their three intersections with the regular mask, up to order, are (4,5,5). No collection of four coordinates can have that multiset on each triple. At most two coordinates are nonisolated, hence seven charged coordinates require at least five isolated ones, a contradiction. The code confirms the allowed triples for both retained graphs.

With two regular classes the pair of regular rows and any two distinct cost-one rows must have residual Gram rank at most three. The replay lists types, keeps those with a nonnegative corresponding three-row determinant, and joins two types only when an integer intersection can give rank at most three. Types are permitted to repeat up to the η or coordinate budget, so there is no unnecessary restriction on multiple supports with the same type. Exact allocation against those budgets and both regular class budgets rejects all 169 regular profile and graph combinations.

For three or four regular classes, any three distinct regular supports have affinely independent masks. Their orthogonal residuals span the full three-dimensional space. Otherwise the residual affine plane contains zero, placing the closest point of the full fibre in the original affine plane, which the binary triangle argument excludes. Thus the residual Gram of three regular rows determines the allowed cost-one intersections via a three-by-three adjugate identity. Four classes have the additional parallelogram relation. The square with c common-one columns and c−1 zero columns obeys (c+1)g≤56. The low contribution has equal numbers of common and zero hits, while the nonregular high contribution to zero-minus-common is at most 34−g. Capacities require cg−22. Exact budget allocation with the remaining types rejects all three-class and four-class profiles.

All exact projections multiply the centered dot products by 13. A row of degree d has scaled squared norm d(13−d), and its scaled centered dot products against low rows are 39−6d plus 13 for its charged coordinate when present. The bordered low Gram determinant evaluates projected inner products without rounding.

[Gardiner's non-saturated rank and support bounds](https://github.com/renidrag/covering/blob/main/coverings/2k-minus-c-k-3/proof.md#76-the-nonsaturated-thirteen-block-case)



*/

function low0(console){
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
const graphs=growGraphs(6), out={u1:[],u2F:[],u2noF:[]}, counts=[];
for(const [e,group] of graphs.entries()){
 let n1=0,n2=0;
 for(const g of group){
  if(e<=5&&g.length<=12){
   const model=gram(g,12);
   if(model){
    n1++;
    if(model.units.some(h=>model.norm(h)===0n))out.u1.push({e,g});
   }
  }
  if(g.length>11)continue;
  const model=gram(g,11);
  if(!model)continue;
  n2++;
  const {F,lowCost,norm,pair}=model;
  function possible(a,b){
   const target=norm(a)*norm(b), max=Math.min(a.d,b.d)-Number(a.d===b.d);
   for(let m=3;m<=max;m++)if(pair(a,b,m)**2n===target)return m;
   return null;
  }
  for(const x of lowCost){
   const m=possible(F,x);if(m!==null)out.u2F.push({e,g,d:x.d,i:x.i,m});
  }
  if(e<=2)for(let i=0;i<lowCost.length;i++)for(let j=i;j<lowCost.length;j++){
   const a=lowCost[i],b=lowCost[j],m=possible(a,b);
   if(m!==null)out.u2noF.push({e,g,types:[[a.d,a.i],[b.d,b.i]],m});
  }
 }
 counts.push([e,n1,n2]);
}
return {counts,out};
})());

}

function low1(console){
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

const graphs=growGraphs(6);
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
 // One F support. g<=7 and eta>=2 imply at most three edge units.
 if(e<=3){
  for(let i=0;i<lowCost.length;i++)for(let j=i;j<lowCost.length;j++){
    const a=lowCost[i], b=lowCost[j], B=norm(a), C=norm(b);
    for(const v of opts(F,a))for(const w of opts(F,b))for(const q of opts(a,b)){
      if(det3(A,B,C,pair(F,a,v),pair(F,b,w),pair(a,b,q))===0n)
        out.one.push({e,g,i:a.i,j:b.i,d:[a.d,b.d],v,w,q});
    }
  }
 }
 // No F support forces eta=2, E=0. Use symmetry of the empty graph.
 if(e===0){
   const idx=[...lowCost.slice(0,3),lowCost.at(-1)];
   for(let i=0;i<idx.length;i++)for(let j=i;j<idx.length;j++)for(let k=j;k<idx.length;k++){
     const a=idx[i],b=idx[j],c=idx[k];
     for(const q of opts(a,b))for(const r of opts(a,c))for(const s of opts(b,c))
       if(det3(norm(a),norm(b),norm(c),pair(a,b,q),pair(a,c,r),pair(b,c,s))===0n)
        out.zero.push([i,j,k,q,r,s]);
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
  const max=Math.min(need,unit?low[i]:heavy,...t.cost.map((c,k)=>c===0?Infinity:Math.floor(regular[k]/c)));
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
 for(let f=1;f<=7;f++){
  const eta=Math.min(12,2+f-2*e);
  if(eta>=2&&capacity([...types.values()],32-2*f+2*e,[28-4*f],eta,low,
    (a,b)=>edges.has([a.key,b.key].sort().join("/"))))one.push({g,e,f});
 }
}
for(const shapes of byTwo.values()){
 const {g,e}=shapes[0], low=Array.from({length:10},(_,i)=>3-(g[i]?.reduce((a,b)=>a+b,0)||0));
 for(let q=3;q<=6;q++){
  const types=shapes.filter(x=>x.q===q).flatMap(({d,i,v,w})=>[
   {d,i,cost:[v-3,w-3]},...(v===w?[]:[{d,i,cost:[w-3,v-3]}])
  ]);
  for(let f=1;f<=7;f++)for(let b=f;b<=7;b++){
   const total=f+b, eta=Math.min(12,2+total-2*e);
   const caps=[28-4*f-b*(q-3),28-4*b-f*(q-3)];
   if(eta<2||caps.some(x=>x<0)||q*(22-total)<42-total)continue;
   if(capacity(types,32-2*total+2*e,caps,eta,low,()=>true))two.push({g,e,f,b,q,eta});
  }
 }
}
return {onePatterns:out.one.length,twoPatterns:out.two.length,zero:out.zero,selfPairs,one,two};})());

}

function low2(console){
const results=(()=>{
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

function det4([a,b,c,d], x,y,z,h,j,k){
 // Diagonal entries and the six upper-triangular entries in row order.
 return a*b*c*d-a*b*k*k-a*c*j*j-a*d*h*h-b*c*z*z-b*d*y*y-c*d*x*x
       +x*x*k*k+y*y*j*j+z*z*h*h
       +2n*(a*h*j*k+b*y*z*k+c*x*z*j+d*x*y*h-x*h*k*z-x*j*k*y-y*h*j*z);
}


const options=[3,4,5,6], result=[];
for(const [e,graph] of growGraphs(1).flat().entries()){
 const {F,units,norm,pair}=gram(graph,9), A=norm(F);
 const triples=[];
 for(let i=0;i<9;i++)for(let j=i+1;j<9;j++)for(let k=j+1;k<9;k++){
  const u=units[i],v=units[j],t=units[k], ds=[A,norm(u),norm(v),norm(t)];
  const P=[options.map(m=>pair(F,u,m)),options.map(m=>pair(F,v,m)),options.map(m=>pair(F,t,m))];
  const Q=[options.map(m=>pair(u,v,m)),options.map(m=>pair(u,t,m)),options.map(m=>pair(v,t,m))];
  const allowed=[];
  for(let a=0;a<4;a++)for(let b=0;b<4;b++)for(let c=0;c<4;c++){
    const cert=[];
    for(let d=0;d<4;d++)for(let f=0;f<4;f++)for(let g=0;g<4;g++)
      if(det4(ds,P[0][a],P[1][b],P[2][c],Q[0][d],Q[1][f],Q[2][g])===0n)cert.push([d+3,f+3,g+3]);
    if(cert.length)allowed.push([a+3,b+3,c+3,cert]);
  }
  triples.push({i,j,k,allowed});
 }
 result.push({e,graph,triples});
}
return result;})();
console.log(results.map(({e, graph, triples}) => [...new Set(triples.filter(({i,j,k})=>[i,j,k].every(v=>v>=graph.length)).map(x=>JSON.stringify(x.allowed)))]));

}

function low3(console){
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

const w=new Uint8Array(8192);for(let m=1;m<8192;m++)w[m]=w[m>>1]+(m&1);
function masks(counts,n){const R=Array(n).fill(0);let j=0;for(let p=0;p<counts.length;p++)for(let k=0;k<counts[p];k++,j++)for(let i=0;i<n;i++)if(p&(1<<i))R[i]|=1<<j;return R;}
function sizes(n,fn,v=[]){if(v.length===n){fn(v);return;}for(let x=1;x<=7;x++)sizes(n,fn,[...v,x]);}
function iterate(R,filter){
 sizes(R.length,g=>{
  if(!filter(g))return;
  const sum=g.reduce((a,b)=>a+b,0);
  if(sum<4)return;
  for(let i=0;i<R.length;i++){
   if(R.reduce((z,h,j)=>z+(i===j?0:g[j]*(w[h&R[i]]-3)),0)>28-4*g[i])return;
   for(let j=i+1;j<R.length;j++){
    const v=R[i]&R[j],S=g[i]+g[j];
    if(w[v]<3||!R.every(h=>h&v))return;
    const extra=R.reduce((t,h,k)=>t+((k===i||k===j)?0:(w[h&v]-1)*g[k]),0);
    if(w[v]*(22-S)-(42-S)-extra<0)return;
   }
  }
  const caps=Array.from({length:13},(_,i)=>22-R.reduce((s,h,j)=>s+((h&(1<<i))?g[j]:0),0));
  if(caps.some(x=>x<0))return;
  out.push({R,g,sum});
 });
}
const out=[];
for(let q=3;q<=6;q++)iterate(masks([q-1,7-q,7-q,q],2),g=>g[0]>=g[1]);
for(let q=3;q<=6;q++)for(let r=q;r<=6;r++)for(let s=r;s<=6;s++)for(let c=1;c<=q;c++){
 const Q=[13-(21-q-r-s+c),7-q-r+c,7-q-s+c,q-c,7-r-s+c,r-c,s-c,c]; if(Q.every(x=>x>=0))iterate(masks(Q,3),g=>q===r&&r===s?g[0]>=g[1]&&g[1]>=g[2]:true);
}
for(let a=1;a<=4;a++)for(let b=a;b<=4;b++){
 const c=7-a-b;if(c<3)continue;const Q=Array(16).fill(0);Q[0]=13-c-2*a-2*b;Q[15]=c;Q[3]=Q[12]=a;Q[5]=Q[10]=b; if(Q[0]>=0)iterate(masks(Q,4),g=>g[0]===Math.max(...g));
}

function det4([a,b,c,d], x,y,z,h,j,k){
 // Diagonal entries and the six upper-triangular entries in row order.
 return a*b*c*d-a*b*k*k-a*c*j*j-a*d*h*h-b*c*z*z-b*d*y*y-c*d*x*x
       +x*x*k*k+y*y*j*j+z*z*h*h
       +2n*(a*h*j*k+b*y*z*k+c*x*z*j+d*x*y*h-x*h*k*z-x*j*k*y-y*h*j*z);
}

const graphCases=growGraphs(3).flat().flatMap(g=>{
 const model=gram(g,9);return model?[{g,model,E:g.flat().reduce((a,b)=>a+b,0)/2}]:[];
});
const opinions=new Map();
const opts=(a,b)=>Array.from({length:Math.min(a.d,b.d)-2-Number(a.d===b.d)},(_,i)=>i+3);
function graph(model,q){
 const {F,lowCost,norm,pair}=model,A=norm(F),x=pair(F,F,q), types=[];
 for(const h of lowCost){
  const B=norm(h);
  for(const v of opts(F,h))for(const z of opts(F,h)){
   const a=pair(F,h,v), b=pair(F,h,z);
   if(A*A*B+2n*x*a*b-A*(a*a+b*b)-B*x*x>=0n)types.push({h,d:h.d,i:h.i,cost:[v-3,z-3],a,b,B});
  }
 }
 const edges=types.map(()=>[]);
 for(let i=0;i<types.length;i++)for(let j=i+1;j<types.length;j++){
  const a=types[i], b=types[j];
  if(opts(a.h,b.h).some(m=>det4([A,A,a.B,b.B],x,a.a,b.a,a.b,b.b,pair(a.h,b.h,m))===0n))
   edges[i].push(j);
 }
 return {types,edges};
}
let tested=0;const survive=[];
for(const {R,g,sum:f} of out.filter(x=>x.R.length===2)){
 const q=w[R[0]&R[1]], B=[28-4*g[0]-g[1]*(q-3),28-4*g[1]-g[0]*(q-3)];
 for(const [j,{g:shape,E,model}] of graphCases.entries()){
  const eta=Math.min(10,f-4-2*E), need=38-2*f+2*E;
  if(eta<1)continue;
  const key=q+"/"+j;
  if(!opinions.has(key))opinions.set(key,graph(model,q));
  const {types,edges}=opinions.get(key);
  const coord=Array.from({length:9},(_,i)=>3-(shape[i]?.reduce((a,b)=>a+b,0)||0));
  function search(indices,need,B,surplus){
   if(need<=0)return true;
   if(indices.length===0)return false;
   const avail=new Set(indices.filter(i=>types[i].d===7).map(i=>types[i].i));
   if([...avail].reduce((a,i)=>a+coord[i],0)+(indices.some(i=>types[i].d===8)?surplus:0)<need)return false;
   for(let j=0;j<indices.length;j++){
    const id=indices[j], z=types[id], unit=z.d===7;
    const child=indices.slice(j+1).filter(i=>edges[id].includes(i));
    const max=Math.min(need,unit?coord[z.i]:surplus,...z.cost.map((c,i)=>c?Math.floor(B[i]/c):Infinity));
    for(let n=1;n<=max;n++){
     if(unit)coord[z.i]-=n;
     const yes=search(child,need-n,B.map((v,i)=>v-n*z.cost[i]),surplus-(unit?0:n));
     if(unit)coord[z.i]+=n;
     if(yes)return true;
    }
   }
   return false;
  }
  tested++;
  if(search(types.map((_,j)=>j).filter(j=>types[j].cost.every((v,i)=>v<=B[i])),need,B,eta))survive.push({R,g,f,q,E,shape,eta});
 }
}
return {tested,survive};})());

}

function low4(console){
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

const w=new Uint8Array(8192);for(let m=1;m<8192;m++)w[m]=w[m>>1]+(m&1);
function masks(counts,n){const R=Array(n).fill(0);let j=0;for(let p=0;p<counts.length;p++)for(let k=0;k<counts[p];k++,j++)for(let i=0;i<n;i++)if(p&(1<<i))R[i]|=1<<j;return R;}
function sizes(n,fn,v=[]){if(v.length===n){fn(v);return;}for(let x=1;x<=7;x++)sizes(n,fn,[...v,x]);}
function iterate(R,filter){
 sizes(R.length,g=>{
  if(!filter(g))return;
  const sum=g.reduce((a,b)=>a+b,0);
  if(sum<4)return;
  for(let i=0;i<R.length;i++){
   if(R.reduce((z,h,j)=>z+(i===j?0:g[j]*(w[h&R[i]]-3)),0)>28-4*g[i])return;
   for(let j=i+1;j<R.length;j++){
    const v=R[i]&R[j],S=g[i]+g[j];
    if(w[v]<3||!R.every(h=>h&v))return;
    const extra=R.reduce((t,h,k)=>t+((k===i||k===j)?0:(w[h&v]-1)*g[k]),0);
    if(w[v]*(22-S)-(42-S)-extra<0)return;
   }
  }
  const caps=Array.from({length:13},(_,i)=>22-R.reduce((s,h,j)=>s+((h&(1<<i))?g[j]:0),0));
  if(caps.some(x=>x<0))return;
  out.push({R,g,sum});
 });
}
const out=[];
for(let q=3;q<=6;q++)iterate(masks([q-1,7-q,7-q,q],2),g=>g[0]>=g[1]);
for(let q=3;q<=6;q++)for(let r=q;r<=6;r++)for(let s=r;s<=6;s++)for(let c=1;c<=q;c++){
 const Q=[13-(21-q-r-s+c),7-q-r+c,7-q-s+c,q-c,7-r-s+c,r-c,s-c,c]; if(Q.every(x=>x>=0))iterate(masks(Q,3),g=>q===r&&r===s?g[0]>=g[1]&&g[1]>=g[2]:true);
}
for(let a=1;a<=4;a++)for(let b=a;b<=4;b++){
 const c=7-a-b;if(c<3)continue;const Q=Array(16).fill(0);Q[0]=13-c-2*a-2*b;Q[15]=c;Q[3]=Q[12]=a;Q[5]=Q[10]=b; if(Q[0]>=0)iterate(masks(Q,4),g=>g[0]===Math.max(...g));
}


const graphCases=growGraphs(6).flat().filter(g=>g.length<=9).flatMap(graph=>{
 const model=gram(graph,9);
 return model?[{graph,model,E:graph.flat().reduce((a,b)=>a+b,0)/2}]:[];
});
function patterns(model,qs){
 const {F,lowCost,norm,pair}=model,A=norm(F);
 const [B,C,D]=qs.map(q=>pair(F,F,q));
 const det=A**3n+2n*B*C*D-A*(B*B+C*C+D*D);
 if(det<=0n)return null;
 const M=[A*A-D*D,A*A-C*C,A*A-B*B,C*D-A*B,B*D-A*C,B*C-A*D];
 const result=[];
 for(const h of lowCost){
  const options=Array.from({length:h.d===7?4:5},(_,j)=>j+3);
  const V=options.map(m=>pair(F,h,m)), target=norm(h)*det;
  for(let i=0;i<V.length;i++)for(let j=0;j<V.length;j++)for(let k=0;k<V.length;k++){
   const [x,y,z]=[V[i],V[j],V[k]];
   if(M[0]*x*x+M[1]*y*y+M[2]*z*z+2n*(M[3]*x*y+M[4]*x*z+M[5]*y*z)===target)
     result.push({d:h.d,i:h.i,trace:[i+3,j+3,k+3]});
  }
 }
 return result;
}
const cache=new Map(), survivors=[];
function canAllocate(types,need,B,extra,low){
 if(need<=0)return true;
 const available=new Set(types.filter(t=>t.d===7).map(t=>t.i));
 if([...available].reduce((a,j)=>a+low[j],0)+(types.some(t=>t.d===8)?extra:0)<need)return false;
 for(let k=0;k<B.length;k++){
  const canSkip=new Set(types.filter(t=>t.d===7&&t.cost[k]===0).map(t=>t.i));
  const cap=[...canSkip].reduce((a,j)=>a+low[j],B[k])+(types.some(t=>t.d===8&&t.cost[k]===0)?extra:0);
  if(cap<need)return false;
 }
 const seen=new Set;
 function rec(index,need,B,extra,low){
  if(need<=0)return true;
  if(index===types.length)return false;
  const key=[index,need,extra,...B,...low].join(",");
  if(seen.has(key))return false;seen.add(key);
  const t=types[index], unit=t.d===7;
  const max=Math.min(need,unit?low[t.i]:extra,...t.cost.map((c,j)=>c?Math.floor(B[j]/c):Infinity));
  for(let n=max;n>=0;n--){
   if(unit)low[t.i]-=n;
   const ok=rec(index+1,need-n,B.map((v,k)=>v-n*t.cost[k]),extra-(unit?0:n),low);
   if(unit)low[t.i]+=n;
   if(ok)return true;
  }
  return false;
 }
 return rec(0,need,B,extra,low);
}
for(const {R,g,sum:f} of out.filter(z=>z.R.length>=3)){
 const B=R.map((r,i)=>28-4*g[i]-R.reduce((n,t,j)=>n+(i===j?0:g[j]*(w[t&r]-3)),0));
 if(R.length===4&&(w[R.reduce((a,b)=>a&b,8191)]+1)*f>56)continue;
 const qs=[w[R[0]&R[1]],w[R[0]&R[2]],w[R[1]&R[2]]], key=qs.join(",");
 if(!cache.has(key))cache.set(key,graphCases.map(({model,graph,E})=>({graph,E,types:patterns(model,qs)})));
 const relation=R.length===4?[[0,1,2,3],[0,2,1,3],[0,3,1,2]].find(([a,b,c,d])=>
  (R[a]&R[b])===(R[c]&R[d])&&(R[a]|R[b])===(R[c]|R[d])):null;
 for(const {graph,E,types} of cache.get(key)){
  const eta=Math.min(10,f-4-2*E), need=38-2*f+2*E;
  if(eta<1||types===null)continue;
  const allowed=types.flatMap(t=>{
   const m=t.trace;
   const candidates=R.length===3?[m]:Array.from({length:t.d===7?4:5},(_,j)=>[...m,j+3]).filter(p=>{
    const [a,b,c,d]=relation;return p[a]+p[b]===p[c]+p[d];
   });
   return candidates.map(p=>({...t,cost:p.map(x=>x-3)})).filter(p=>p.cost.every((x,j)=>x<=B[j]));
  });
  const low=Array.from({length:9},(_,i)=>3-(graph[i]?.reduce((a,b)=>a+b,0)||0));
  if(canAllocate(allowed,need,B,eta,low))survivors.push({R,g,f,E,graph,eta,need,B,allowed});
 }
}
return survivors;})());

}

/*
# Saturated trace profiles for the 42-point problem

In a hypothetical 13-block covering, a saturated pair is supported by two blocks with complementary 20-point sides X and Y. The remaining 11 blocks split into P, Q, and N as in the 44-point proof. Write p=|P|, q=|Q|, r=p+q, and s for the other saturated pairs crossing the sides. The degree floor gives 4≤p≤q and r≤11. A P/Q block of residual size 21 covers at most 110 cross pairs and an N block of size 22 covers at most 121. Thus the total trace loss is at most 131−11r+s. Initially s≤pq≤30 by injection into the P and Q supporting blocks, so the loss is at most 73. A second saturated partner of an endpoint or a same-side saturated pair would require a loss of 90 or 81 respectively, by the forced complementary support blocks. Therefore saturated pairs form a matching, all other ones cross, and their support blocks are distinct within each of P and Q. In particular s≤p.

Write h_j=|B_j∩Y|−11 and H=Σh_j. The loss is h²+h in P/Q and h² in N. For the two supporting columns of a matched cross pair the Y occupancies sum to 21, so their h values sum to −1. The two minimum low counts are max(0,r+H−1) on X and max(0,−1−H) on Y. The same-side occupancy sums are 121−r−H or 121+H. The total low count is at least eight. The fixed pair contains one low for each of p and q equal to four. A low outside the original pair has five residual columns including at least two P and two Q. Its sum of opposite deviations is at least five when unmatched and four when matched, since opposite incidence totals are at least 60 or 59. The local opposite deviations on Y are −1−h for P/Q and −h for N.

For the strengthened check, all r≥10 groups are one-sided in their low points. This also holds at r=9 with s≤3, and at r=8 with s=0. If both sides have lows, choose an opposite pair that is not each other's match. They share at least three residual blocks, and each uses at most one N block. For r=9, s≤3 there is an unmatched residual low because there are at least seven and at most six matched. The opposite pair can be chosen to include it. For r=8, s=0 both are unmatched.

When one N block is shared, the remaining (at most four) unshared blocks are all P/Q and the sum of local deviations over them is at least S+2, where S=8, 9 or 10 according as both selected points are matched, one is unmatched, or both are unmatched. This is because a shared P/Q block has combined local deviation −1 and a shared N has combined deviation zero. Completing squares in the unshared slots gives loss at least (S+4)²/4−1, padding with zeros to four slots if necessary. With no N shared, the sum of unshared deviations is at least S+3, and at most two unshared slots are N. Completing squares gives loss at least (S+4)²/4−1/2. In each indicated parameter group these bounds exceed 131−11r+s. After exchanging sides, the lows are on X, forcing H≥−1. In other cases the program only uses H≥−r/2 by side-swap symmetry.

The stronger check also bounds any selected low subset's use of total cross slack, applies a within-group variance bound, and validates row choices against both lower and upper column-load bounds. For sufficiently large subsets it enumerates candidate integer column loads by group before choosing masks. Finally, if one side has at least m lows, choose at least z=max(0,m−s) unmatched ones. Their residual rows have weight five and pair intersections at least two. Let E denote off-diagonal excess over two among them. The matrix 3I+E is positive semidefinite by diagonal dominance, because weighted row sums of E are at most three. The residual Gram is 3I+E+2J with 11 columns. If p_+ retained rows have positive deficit, the signless-kernel bound gives z+p_+≤22. The P and Q endpoint excess summed over these rows is at least max(0,A_P−p(20−z)−2z)+max(0,A_Q−q(20−z)−2z), where A_P,A_Q are their side's total column loads in the two groups before selecting rows. At most three units can come from each positive-deficit row, so this yields an immediate extra rejection.

The replay excludes every r=10 and r=11 group. In the (5,5,s=0) group the earlier integer load screen retained only the all-ones deviation vector. It forces all 20 X points low and gives five endpoint-excess units on each of P and Q, so the rank bound above rejects it. At r=9, s=1, 2, 3 and 4, the strengthened check returned zero on 416,048, 252,885, 67,846 and 12,195 profiles respectively. The r=8 groups with s=3 or 4 do have trace-level survivors, but the exact endpoint arguments below exclude them. The r=8,s=2 relaxed check leaves 9,040 profiles. The next endpoint checks close the remaining parameter groups.

```js

function screen(p,q,s){
 const r=p+q, n=11-r, d=Array(11).fill(0), all=(1<<11)-1;
 const P=(1<<p)-1,Q=((1<<q)-1)<<p;
 const w=new Uint8Array(2048); for(let m=1;m<=all;m++)w[m]=w[m>>1]+(m&1);
 const slots=Array.from({length:s},(_,i)=>(1<<i)|(1<<(p+i)));
 const masks=[];
 for(let m=1;m<=all;m++){
   if(w[m]!==5 || w[m&P]<2 || w[m&Q]<2) continue;
   const intersections=slots.map(x=>w[m&x]);
   if(intersections.includes(0)||intersections.filter(x=>x===2).length>1)continue;
   const matched=intersections.indexOf(2);
   const cap=matched===-1 ? 2-(w[m&P]-2)-(w[m&Q]-2) : 1;
   masks.push({m,matched,counts:Array.from({length:11},(_,j)=>j).filter(j=>m&(1<<j)), cap, pq:w[m&(P|Q)]});
 }
 const groups=[Array.from({length:p-s},(_,i)=>s+i),Array.from({length:q-s},(_,i)=>p+s+i),Array.from({length:n},(_,i)=>r+i)];
 let profiles=0,survivors=0,max=0;
 const examples=[];
 
 function feasible(netSide,minimum,pool,slack){
   if(minimum<=0)return true;
   const traces=d.map((h,i)=>netSide?11+h:11-h-Number(i<r));
   const capacities=traces.map((a,i)=>(i<r?21:22)-a);
   const unmatched=Math.max(0,minimum-s);
   const extraP=Math.max(0,capacities.slice(0,p).reduce((a,b)=>a+b,0)-p*(20-unmatched)-2*unmatched);
   const extraQ=Math.max(0,capacities.slice(p,r).reduce((a,b)=>a+b,0)-q*(20-unmatched)-2*unmatched);
   if(unmatched+Math.ceil((extraP+extraQ)/3)>22)return false;
   const groupSizes=[p,q,n], groupTotals=[0,0,0];
   for(let j=0;j<11;j++)groupTotals[j<p?0:j<r?1:2]+=traces[j]-11;
   const scale=p*q*n, budgetP=21*(p+2)-122, budgetQ=21*(q+2)-122;
   const spread=scale*traces.reduce((a,v)=>a+(v-11)**2,0)
     -groupTotals.reduce((a,v,g)=>a+scale/groupSizes[g]*v*v,0);
   const mates=Math.min(minimum,s,pool.filter(z=>z.matched>=0).length);
   let spreadOK=false;
   for(let ep=0;ep<=Math.min(budgetP,minimum);ep++)for(let eq=0;eq<=Math.min(budgetQ,minimum-ep);eq++){
     const cols=[2*minimum+ep,2*minimum+eq,minimum-ep-eq];
     const norm=scale*(2*minimum*minimum+6*minimum-ep-eq+mates)
       -cols.reduce((a,v,g)=>a+scale/groupSizes[g]*v*v,0);
     const gap=scale*(5*minimum-mates)
       -cols.reduce((a,v,g)=>a+scale/groupSizes[g]*v*groupTotals[g],0);
     if(norm>=0&&(gap<=0||gap*gap<=norm*spread)){spreadOK=true;break;}
   }
   if(n>0&&!spreadOK)return false;
   if(n>0){if(minimum>=12){
     const dyn=[new Map(),new Map(),new Map()];
     for(let g=0;g<3;g++){
       const group=Array.from({length:11},(_,i)=>i).filter(j=>(j<p?0:j<r?1:2)===g);
       const visit=(i,sum,dot,sq)=>{
         if(i===group.length){
           const D=dyn[g].get(sum)||new Map(), old=D.get(dot)??Infinity;
           if(sq<old)D.set(dot,sq);
           dyn[g].set(sum,D);return;
         }
         const j=group[i], lo=Math.max(0,capacities[j]-20+minimum), hi=Math.min(minimum,capacities[j]);
         for(let a=lo;a<=hi;a++)visit(i+1,sum+a,dot+(traces[j]-11)*a,sq+a*a);
       };
       visit(0,0,0,0);
     }
     let loadOK=false;
     for(let ep=0;ep<=Math.min(budgetP,minimum)&&!loadOK;ep++)for(let eq=0;eq<=Math.min(budgetQ,minimum-ep)&&!loadOK;eq++){
       const lists=[dyn[0].get(2*minimum+ep),dyn[1].get(2*minimum+eq),dyn[2].get(minimum-ep-eq)];
       if(lists.some(x=>!x))continue;
       const cap=2*minimum*minimum+6*minimum-ep-eq+mates, demand=5*minimum-mates;
       for(const [a,A] of lists[0])for(const [b,B] of lists[1])for(const [c,C] of lists[2])
         if(a+b+c>=demand&&A+B+C<=cap)loadOK=true;
     }
     if(!loadOK)return false;
   }}
   const exhaust=(candidates,used,left,pBudget,qBudget,mateMask,crossLeft)=>{
     if(left<=0)return capacities.every(v=>v<=20-minimum);
     if(capacities.some(v=>v>left+20-minimum))return false;
     for(let j=0;j<11;j++)if(capacities[j]>20-minimum+candidates.reduce((n,z)=>n+((z.m&(1<<j))?z.cap:0),0))return false;
     if(candidates.reduce((a,z)=>a+z.cap,0)<left)return false;
     for(let i=0;i<candidates.length;i++){
       const z=candidates[i], extraP=w[z.m&P]-2, extraQ=w[z.m&Q]-2;
       const bit=z.matched<0?0:1<<z.matched;
       const cross=z.counts.reduce((a,j)=>a+traces[j],0)-(bit?59:60);
       if(extraP>pBudget||extraQ>qBudget||(bit&mateMask))continue;
       const ex=used.map(v=>w[v.row.m&z.m]-2);
       const cost=ex.reduce((a,e,j)=>a+e*used[j].copies,0);
       const budget=3+Number(bit!==0)-extraP-extraQ;
       if(cost>budget)continue;
       const remaining=candidates.slice(i+1).filter(v=>{
         const both=v.m&z.m;
         if(w[both]<2||v.matched===z.matched&&v.matched!==-1)return false;
         let hits=0;
         for(const j of z.counts)if((1<<j)&both)hits+=traces[j];
         return hits>=20;
       });
       for(let copies=1;copies<=Math.min(z.cap,left);copies++){
         if(copies*cross>crossLeft||cost+3*(copies-1)>budget||copies*extraP>pBudget||copies*extraQ>qBudget||
           z.counts.some(j=>capacities[j]<copies)||ex.some((e,j)=>e*copies>used[j].left))continue;
         for(const j of z.counts)capacities[j]-=copies;
         const ok=exhaust(remaining,[...used.map((v,j)=>({...v,left:v.left-copies*ex[j]})),
           {row:z,copies,left:budget-cost-3*(copies-1)}],left-copies,pBudget-copies*extraP,qBudget-copies*extraQ,mateMask|bit,crossLeft-copies*cross);
         for(const j of z.counts)capacities[j]+=copies;
         if(ok)return true;
       }
     }
     return false;
   };
   return exhaust(pool,[],minimum,p===4?4:21*(p+2)-122,q===4?4:21*(q+2)-122,0,slack);
 }

 function test(H,slack){
   if(2*H< -r||((r>=10||r===9&&s<=3||r===8&&s===0)&&H< -1))return;
   profiles++;
   let a=0,b=0, ax=0,by=0; const poolA=[],poolB=[];
   for(const z of masks){
     const c=z.counts;
     const net=d[c[0]]+d[c[1]]+d[c[2]]+d[c[3]]+d[c[4]];
     const left=-net-z.pq;
     const goal=z.matched===-1?5:4;
     if(net>=goal&&net-goal<=slack){poolA.push(z);if(z.matched<0)a+=z.cap;else ax|=1<<z.matched;}
     if(left>=goal&&left-goal<=slack){poolB.push(z);if(z.matched<0)b+=z.cap;else by|=1<<z.matched;}
   }
   a+=w[ax]; b+=w[by];
   if(a<r+H-1||b<-1-H) return;
   max=Math.max(max,a+b);
   if(a+b>=8-Number(p===4)-Number(q===4)){
     if(!feasible(true,r+H-1,poolA,slack)||!feasible(false,-1-H,poolB,slack))return;
     survivors++;
     if(examples.length<2) examples.push({a,b,H,d:[...d]});
   }
 }
 function unpaired(g,i,lo,budget,H){
   if(g===3){test(H,budget);return;}
   if(i===groups[g].length){unpaired(g+1,0,-8,budget,H);return;}
   for(let a=lo;a<=8;a++){
     const cost=a*a+(g===2?0:a);
     if(cost>budget)continue;
     d[groups[g][i]]=a;unpaired(g,i+1,a,budget-cost,H+a);
   }
 }
 function paired(i,lo,budget,H){
   if(i===s){unpaired(0,0,-8,budget,H);return;}
   for(let a=lo;a<=8;a++){
     const b=-1-a,cost=a*a+a+b*b+b;
     if(cost>budget)continue;
     d[i]=a;d[p+i]=b;paired(i+1,a,budget-cost,H-1);
   }
 }
 paired(0,-8,131-11*r+s,0);
 return {p,q,s,profiles,survivors,max,examples};
}


const parts=process.argv.slice(2).map(Number);
if(parts.length===3)console.log(JSON.stringify(screen(...parts)));
else for(const [p,q] of [[4,7],[5,6],[4,6],[5,5],[4,5],[4,4]])for(let s=p;s>=0;s--)
 console.log(JSON.stringify(screen(p,q,s)));
```
 
# Additional endpoint-trace pruning for C(42,22,3)

Rerunning the existing screen settles r=9,s=0: 306,789 profiles, zero survivors. For any residual point, each P/Q subgroup must cover all 20 opposite side points in its incident blocks, to cover triples with the corresponding endpoint. Add this necessary sum check for both subgroup traces for each candidate low. For r=8 and s=0,1,2 the stronger screen leaves respectively 4, 14,730, and 8,852 profiles (these are upper bounds only). It records all survivors with their residual deviations.

All four single-saturated-pair profiles (r=8,s=0) use the full loss budget 43 and have H=−1. Thus every cross pair has multiplicity exactly three; each residue row, low or high, must hit the opposite side traces exactly 60 times. In the first and third (which exchange P and Q), enumerating weight at least five masks meeting both endpoint-group conditions and with opposite trace exactly 60 gives 24 X supports, all of which omit column zero (or column four after exchange), where actual occupancy would have to be 14. The second profile has no admissible Y mask. The only residual trace is [0,0,0,0,0,0,0,0,−3,−3,5]. Here the X loads are [10×8,14,14,6] and Y loads [11×8,8,8,16]. X and Y points meet in exactly three residual blocks. Every Y has degree six on residual columns; six X lows must all use the final column, and every other X has residual degree six, using the other two N blocks, as is forced by the sum of 60. Y in the final N column uses exactly one other N column and 2+2 P/Q. Y outside it uses neither other N and six P/Q. The exact anchored check below excludes this final trace.

Use `node sat.js p q s` to select a group. The additional trace restrictions are necessary, not sufficient.



## Exact closure of the single-saturated-pair case

For the last trace, one of the eight Y points in N8 also uses N10; by permuting P and Q labels independently, normalize its 2+2 projected slots to (0,1) and (4,5). Choose one of the six X lows. Its intersection with the normalized Y is exactly three, one due to N10. Triple coverage with the two original endpoints forces it to meet that Y once in P and once in Q. Permuting labels within the two pairs of each of P and Q while fixing the Y row, normalize its projection to (0,2) and (4,6). Both anchors must therefore exist after relabeling. The solver enumerates 73 remaining residual support types. It uses necessary pair/triple intersections (X–Y exact three and at least one in each P and Q, same side residual at least two), exact side marginal counts, positive multiplicities bounded by outgoing pair excess, and the two anchors. For a fixed saturation trace, every other pair is nonsaturated; ordinary rows have no saturated partners. The solver only uses part of the pair excess for pruning and does not need sufficiency. Candidate branching selects a column with few types, bounding a prospective multiplicity by residual capacity, excess and available slack. All 339 recursion nodes reject. This closes r=8,s=0. The result is independent of the exploratory MILP.



*/

function trace(console,p,q,s){

function screen(p,q,s){
 const r=p+q, n=11-r, d=Array(11).fill(0), all=(1<<11)-1;
 const P=(1<<p)-1,Q=((1<<q)-1)<<p;
 const w=new Uint8Array(2048); for(let m=1;m<=all;m++)w[m]=w[m>>1]+(m&1);
 const slots=Array.from({length:s},(_,i)=>(1<<i)|(1<<(p+i)));
 const masks=[];
 for(let m=1;m<=all;m++){
   if(w[m]!==5 || w[m&P]<2 || w[m&Q]<2) continue;
   const intersections=slots.map(x=>w[m&x]);
   if(intersections.includes(0)||intersections.filter(x=>x===2).length>1)continue;
   const matched=intersections.indexOf(2);
   const cap=matched===-1 ? 2-(w[m&P]-2)-(w[m&Q]-2) : 1;
   masks.push({m,matched,counts:Array.from({length:11},(_,j)=>j).filter(j=>m&(1<<j)), cap, pq:w[m&(P|Q)]});
 }
 const groups=[Array.from({length:p-s},(_,i)=>s+i),Array.from({length:q-s},(_,i)=>p+s+i),Array.from({length:n},(_,i)=>r+i)];
 let profiles=0,survivors=0,max=0;
 const examples=[];
 
 function feasible(netSide,minimum,pool,slack){
   if(minimum<=0)return true;
   const traces=d.map((h,i)=>netSide?11+h:11-h-Number(i<r));
   const capacities=traces.map((a,i)=>(i<r?21:22)-a);
   const unmatched=Math.max(0,minimum-s);
   const extraP=Math.max(0,capacities.slice(0,p).reduce((a,b)=>a+b,0)-p*(20-unmatched)-2*unmatched);
   const extraQ=Math.max(0,capacities.slice(p,r).reduce((a,b)=>a+b,0)-q*(20-unmatched)-2*unmatched);
   if(unmatched+Math.ceil((extraP+extraQ)/3)>22)return false;
   const groupSizes=[p,q,n], groupTotals=[0,0,0];
   for(let j=0;j<11;j++)groupTotals[j<p?0:j<r?1:2]+=traces[j]-11;
   const scale=p*q*n, budgetP=21*(p+2)-122, budgetQ=21*(q+2)-122;
   const spread=scale*traces.reduce((a,v)=>a+(v-11)**2,0)
     -groupTotals.reduce((a,v,g)=>a+scale/groupSizes[g]*v*v,0);
   const mates=Math.min(minimum,s,pool.filter(z=>z.matched>=0).length);
   let spreadOK=false;
   for(let ep=0;ep<=Math.min(budgetP,minimum);ep++)for(let eq=0;eq<=Math.min(budgetQ,minimum-ep);eq++){
     const cols=[2*minimum+ep,2*minimum+eq,minimum-ep-eq];
     const norm=scale*(2*minimum*minimum+6*minimum-ep-eq+mates)
       -cols.reduce((a,v,g)=>a+scale/groupSizes[g]*v*v,0);
     const gap=scale*(5*minimum-mates)
       -cols.reduce((a,v,g)=>a+scale/groupSizes[g]*v*groupTotals[g],0);
     if(norm>=0&&(gap<=0||gap*gap<=norm*spread)){spreadOK=true;break;}
   }
   if(n>0&&!spreadOK)return false;
   if(n>0){if(minimum>=12){
     const dyn=[new Map(),new Map(),new Map()];
     for(let g=0;g<3;g++){
       const group=Array.from({length:11},(_,i)=>i).filter(j=>(j<p?0:j<r?1:2)===g);
       const visit=(i,sum,dot,sq)=>{
         if(i===group.length){
           const D=dyn[g].get(sum)||new Map(), old=D.get(dot)??Infinity;
           if(sq<old)D.set(dot,sq);
           dyn[g].set(sum,D);return;
         }
         const j=group[i], lo=Math.max(0,capacities[j]-20+minimum), hi=Math.min(minimum,capacities[j]);
         for(let a=lo;a<=hi;a++)visit(i+1,sum+a,dot+(traces[j]-11)*a,sq+a*a);
       };
       visit(0,0,0,0);
     }
     let loadOK=false;
     for(let ep=0;ep<=Math.min(budgetP,minimum)&&!loadOK;ep++)for(let eq=0;eq<=Math.min(budgetQ,minimum-ep)&&!loadOK;eq++){
       const lists=[dyn[0].get(2*minimum+ep),dyn[1].get(2*minimum+eq),dyn[2].get(minimum-ep-eq)];
       if(lists.some(x=>!x))continue;
       const cap=2*minimum*minimum+6*minimum-ep-eq+mates, demand=5*minimum-mates;
       for(const [a,A] of lists[0])for(const [b,B] of lists[1])for(const [c,C] of lists[2])
         if(a+b+c>=demand&&A+B+C<=cap)loadOK=true;
     }
     if(!loadOK)return false;
   }}
   const exhaust=(candidates,used,left,pBudget,qBudget,mateMask,crossLeft)=>{
     if(left<=0)return capacities.every(v=>v<=20-minimum);
     if(capacities.some(v=>v>left+20-minimum))return false;
     for(let j=0;j<11;j++)if(capacities[j]>20-minimum+candidates.reduce((n,z)=>n+((z.m&(1<<j))?z.cap:0),0))return false;
     if(candidates.reduce((a,z)=>a+z.cap,0)<left)return false;
     for(let i=0;i<candidates.length;i++){
       const z=candidates[i], extraP=w[z.m&P]-2, extraQ=w[z.m&Q]-2;
       const bit=z.matched<0?0:1<<z.matched;
       const cross=z.counts.reduce((a,j)=>a+traces[j],0)-(bit?59:60);
       if(extraP>pBudget||extraQ>qBudget||(bit&mateMask))continue;
       const ex=used.map(v=>w[v.row.m&z.m]-2);
       const cost=ex.reduce((a,e,j)=>a+e*used[j].copies,0);
       const budget=3+Number(bit!==0)-extraP-extraQ;
       if(cost>budget)continue;
       const remaining=candidates.slice(i+1).filter(v=>{
         const both=v.m&z.m;
         if(w[both]<2||v.matched===z.matched&&v.matched!==-1)return false;
         let hits=0;
         for(const j of z.counts)if((1<<j)&both)hits+=traces[j];
         return hits>=20;
       });
       for(let copies=1;copies<=Math.min(z.cap,left);copies++){
         if(copies*cross>crossLeft||cost+3*(copies-1)>budget||copies*extraP>pBudget||copies*extraQ>qBudget||
           z.counts.some(j=>capacities[j]<copies)||ex.some((e,j)=>e*copies>used[j].left))continue;
         for(const j of z.counts)capacities[j]-=copies;
         const ok=exhaust(remaining,[...used.map((v,j)=>({...v,left:v.left-copies*ex[j]})),
           {row:z,copies,left:budget-cost-3*(copies-1)}],left-copies,pBudget-copies*extraP,qBudget-copies*extraQ,mateMask|bit,crossLeft-copies*cross);
         for(const j of z.counts)capacities[j]+=copies;
         if(ok)return true;
       }
     }
     return false;
   };
   return exhaust(pool,[],minimum,p===4?4:21*(p+2)-122,q===4?4:21*(q+2)-122,0,slack);
 }

 function test(H,slack){
   if(2*H< -r||((r>=10||r===9&&s<=3||r===8&&s===0)&&H< -1))return;
   profiles++;
   let a=0,b=0, ax=0,by=0; const poolA=[],poolB=[];
   for(const z of masks){
     const c=z.counts;
     const net=d[c[0]]+d[c[1]]+d[c[2]]+d[c[3]]+d[c[4]];
     const left=-net-z.pq;
     const goal=z.matched===-1?5:4; const Popp=c.reduce((n,j)=>n+((P&(1<<j))?11+d[j]:0),0),Qopp=c.reduce((n,j)=>n+((Q&(1<<j))?11+d[j]:0),0); const Pback=21*w[z.m&P]-Popp,Qback=21*w[z.m&Q]-Qopp;
     if(net>=goal&&net-goal<=slack&&Popp>=20&&Qopp>=20){poolA.push(z);if(z.matched<0)a+=z.cap;else ax|=1<<z.matched;}
     if(left>=goal&&left-goal<=slack&&Pback>=20&&Qback>=20){poolB.push(z);if(z.matched<0)b+=z.cap;else by|=1<<z.matched;}
   }
   a+=w[ax]; b+=w[by];
   if(a<r+H-1||b<-1-H) return;
   max=Math.max(max,a+b);
   if(a+b>=8-Number(p===4)-Number(q===4)){
     if(!feasible(true,r+H-1,poolA,slack)||!feasible(false,-1-H,poolB,slack))return;
     survivors++;
     if(examples.length<100000) examples.push({a,b,H,d:[...d]});
   }
 }
 function unpaired(g,i,lo,budget,H){
   if(g===3){test(H,budget);return;}
   if(i===groups[g].length){unpaired(g+1,0,-8,budget,H);return;}
   for(let a=lo;a<=8;a++){
     const cost=a*a+(g===2?0:a);
     if(cost>budget)continue;
     d[groups[g][i]]=a;unpaired(g,i+1,a,budget-cost,H+a);
   }
 }
 function paired(i,lo,budget,H){
   if(i===s){unpaired(0,0,-8,budget,H);return;}
   for(let a=lo;a<=8;a++){
     const b=-1-a,cost=a*a+a+b*b+b;
     if(cost>budget)continue;
     d[i]=a;d[p+i]=b;paired(i+1,a,budget-cost,H-1);
   }
 }
 paired(0,-8,131-11*r+s,0);
 return {p,q,s,profiles,survivors,max,examples};
}


console.log(screen(p,q,s));
}

/*
# Excluding four saturated pairs in a 42-point covering

The saturated pairs are a matching with eight distinct supporting blocks. For any fixed pair its three other saturated pairs are across its residual sides. The r≥10 trace groups and the r=9, s=3 group were excluded, so each fixed pair has p=q=4 and both endpoints have degree six. An endpoint belongs to both blocks of its own pair and one of each other pair's supporting blocks. This accounts for five memberships, leaving exactly one of the five remaining blocks. The two endpoints within one pair must use different remaining blocks.

There are 34 ordinary points. Each chooses one supporting block of each pair. Each of the eight supporting blocks contains five matched endpoints, so it has 17 ordinary points. Thus the four binary coordinates of the ordinary choices each split 17 and 17. Normalize the supporting block orientations using an arbitrary ordinary point, whose choices then become all positive. The four by four sign matrix has zero diagonal, with entry (i,j) specifying the endpoint of pair j in the positive supporting block of pair i. For the normalized ordinary point to meet both endpoints of pair j three times, the three signs off the diagonal of column j cannot all agree. Their supporting contribution to each endpoint is one from j plus its sign matches among the other three, and a remaining block can add at most one. Swap endpoint labels inside each pair to make the first off-diagonal sign in each column positive. Each column then has three options, giving 81 matrices.

The replay enforces all endpoint pair and endpoint triple requirements. Whenever two endpoints from different pairs have only two supporting blocks in common they must use the same remaining block. The same requirement holds for a pair of endpoints when their triple with the normalized ordinary point fails in the supporting blocks. When three endpoints share no supporting block, all three use the same remaining block. It lists the remaining block assignments up to label permutations, respecting that matched endpoints use different blocks. For each normalized matrix and free assignment, it records ordinary binary choice types that can meet every endpoint in at least three blocks and cover every triple consisting of it and two endpoints. Any actual ordinary point must be a retained type. Availability uses only necessary conditions on the ordinary point's remaining blocks.

Thirty matrices and 210 assignments pass these screens, and every retained binary choice set consists of exactly four choices in two complementary pairs. If some choices are unavailable in a real design, allow them multiplicity zero. The balanced supporting columns require the positive and negative choice in each complementary pair to have equal multiplicities. This follows because the two distinct ±1 vectors representing the two lines are linearly independent. Therefore every ordinary point's complementary choice occurs. Such points share no supporting block. Their triple with any endpoint must use that endpoint's sole block outside the eight supports. Hence every ordinary point belongs to every block used by an endpoint outside those supports. Any one such block would contain at least 34 points, exceeding capacity 22. Contradiction.

This is independent of the surviving one-side trace profiles for (4,4,s=3). It uses only the earlier exclusions to force all saturated endpoints to be low.

## Replay in Node.js




# Excluding five saturated pairs in a 42-point covering

Assume a 13-block, 22-uniform triple cover of 42 points has five saturated pairs. The matching and separation argument in (see accompanying argument) says their ten supporting blocks are all distinct and each pair is split across the supports of any other pair. With four other saturated pairs each pair's r≥9 profiles have already been excluded. Thus p=q=4 for every saturated pair and its endpoints have degree six. Each endpoint belongs to both of its own supporting blocks and exactly one supporting block of each other pair. No endpoint belongs to any of the three remaining blocks.

Represent the choices of the supporting blocks by a 5-by-5 sign matrix with zero diagonal. Entry (i,j) records which endpoint of pair j lies in the positive supporting block of pair i. Every one of the 32 non-endpoints chooses one supporting block of each of the five pairs. In each support column there are exactly six matched endpoints (two of its own and one of each of the other four), so its required load of ordinary points is 16. Accordingly each coordinate of the ordinary sign vectors must take both values.

An ordinary point already shares one supporting block with each endpoint of any fixed pair j. Across the other four groups, its total number of further shared blocks is four, split exactly two per endpoint by the true pair floor of three. Hence its sign vector must have dot product zero with column j of the sign matrix. Fix one ordinary point's choices all positive by orienting each support pair. Consequently every sign column has two plus and two minus off its diagonal. Interchange endpoints inside each pair to set its first off-diagonal entry positive. There are three possibilities per column and 243 matrices in total.

The replay filters these by the actual pair floor on endpoints from different matched pairs, and ordinary sign choices by the column dot products and coverage of triples with two endpoints. Six sign matrices pass. For each, at most two ordinary choices remain. It searches ordinary choice sets that include the all-positive choice and allow every triple with one endpoint and two ordinary points of different choices. It needs both signs in every coordinate to supply the 16-and-16 loads, and gets zero possible sets. This excludes the five-pair case. The proof only needs support availability up to choice, so it may ignore capacity and coverage in the three endpoint-free blocks.

[Gardiner’s original five-pair setup](https://github.com/renidrag/covering/blob/main/coverings/2k-minus-c-k-3/proof.md#five-saturated-pairs)

## Replay in Node.js




# Three saturated pairs at 42 points: necessary active-mask screen

Assume exactly three saturated pairs. Trace exclusions for r≥9 when s=2 force both endpoints of each pair to have degree six. The six supporting blocks contain four endpoints and 18 ordinary points each. Each of the 36 ordinary points chooses one block per pair, so the three sign coordinates have 18 positives and 18 negatives. Each endpoint is in its own two and one block of each other pair; it has exactly two free memberships in the other seven blocks. A matched endpoint pair's free memberships are disjoint. Normalize an ordinary point's three choices to positive and the first off-diagonal sign in each of the three sign columns to positive by endpoint relabeling. There are eight sign matrices. Exhaustively allocate the six endpoint free masks up to relabeling of identical column prefixes. Verify pair multiplicity and endpoint triples; keep only ordinary row masks covering all triples with two endpoints and pair floor against each endpoint. This gives 556 complete assignments, 311 having ordinary masks adequate to hit both signs in each coordinate.

For each active choice support containing the all-positive type, apply pairwise arc consistency on its possible free masks. Any two ordinary points not from the same saturated pair must share at least three blocks and cover their triple with every endpoint. A row with no compatible counterpart of an active choice can thus be dropped. This is a necessary test, not sufficiency. For a remaining active set, balance implies sign multiplicities decomposed as q_j copies in each antipodal pair with an extra max(±t,0) in the corresponding parity tetrahedron. This follows by taking the null space of the three sign equations on four antipodal differences: it is generated by the all-ones vector when one representative per pair has even parity. For 36 ordinary points, sum q =18−2|t|. Check all such candidate count assignments against the minimum per-type incidence floor by free block, maximum by free block, and outgoing endpoint pair excess budgets (4 minus endpoint-to-endpoint costs). The screen leaves 142 active-set/endpoint arrangements of 88,822 considered count assignments (one representative count per kept active set). They are not coverings or resolved cases.

The inventory and closing refinement run together in the sat-three branch.





## Closing refinement

For any occupied pair of complementary ordinary types a,b, their triples with an endpoint e cannot occur in the six supporting blocks, so every pair of their free masks has a shared coordinate in e's two free blocks. If a shares three supporting blocks with e, then every a point uses at least one extra free incidence against e. Therefore n_a≤B_e, the leftover endpoint excess. If a and b both share exactly two supports with e and each count exceeds B_e, each type has a point occupying exactly one of e's two free blocks. Those two points must occupy the same free block. Every point of either type must then occupy that block by using the opposite singleton point in the triple. Thus n_a+n_b cannot exceed the larger of e's two available free block capacities (relaxed test). These rules rule out all 311 endpoint traces and active sets, in 89,962 tested balanced count assignments. This closes the three-saturated-pair case (r=8,s=2), independently of its surviving trace relaxation. The second program below supersedes the prior necessary screen; the first program is unchanged.



# Two saturated pairs at 42 points: local profiles

There are four endpoints of degree six, each in three of the four distinct supporting blocks and three of nine free blocks. Within a match, free sets are disjoint; between matches any two endpoints share exactly two supporting blocks and require at least one free intersection. Thus their 2×2 matrix of free intersection counts has entries one or two with row and column sums no greater than three. Construct all matrix patterns up to free column permutation, placing remaining unique slots freely. Every support block has 19 ordinary points, and every ordinary point chooses one block per supporting pair. The four sign choices have respective counts a,19−a,19−a,a by coordinate balance. In a given endpoint's three free blocks, an ordinary point needs at least one or two memberships depending on whether its supporting contribution is two or one. The sum of these minimum requirements over the ordinary points is 57. The exact three free column capacities for ordinary points are either [20,20,20] or [20,20,21]. For a pair of complementary sign types, ordinary pairs cannot meet in supporting blocks; hence each pair must share at least one of the endpoint's free slots to cover the triple with that endpoint. The necessary local screen below forces min(a,19−a)≥7.

Stronger local screen enumerates exact occupancy vectors by ordinary type and endpoint. If an ordinary type shares no supporting triple with two endpoints, it must hit their free intersection; this applies to the higher-required endpoint of each match. Compare occupancy per ordinary type on each of the common free columns across the two local endpoint lists. This eliminates every matrix with one or more double intersections in the necessary relaxation; all six a values still pass when all four intersections are singletons. The exact certificate check below excludes these six profiles.








# Integer certificates for the last two-saturated-pair pattern at 42 points

Assume 13 blocks of size 22 cover all triples on 42 points and exactly two pairs have block multiplicity two. Use the local reductions in (see accompanying argument). The only surviving endpoint free-intersection matrix has entries one in all four positions. The four ordinary-point types have counts (a,19−a,19−a,a) for integers a=7,…,12.

Label the four supporting blocks 0–3. Label the nine other blocks with four grid intersections 0–3, four endpoint-private blocks 4–7, and one block 8 with no endpoints. The free masks of the endpoints are {0,1,4}, {2,3,5}, {0,2,6}, {1,3,7}. Ordinary free-column occupancies are exactly (20,20,20,20,21,21,21,21,22). Their supporting mask takes one block in each pair of supporting blocks. Orient a pair's supporting blocks by the labels of the endpoints of the other pair it contains. This allows the fixed endpoint masks used in the code.

For each ordinary type enumerate all free masks of size at least four. The degree floor is six, with two supporting blocks already used. Keep masks that meet each endpoint at least three times and that cover each triple consisting of that ordinary point and two endpoints. There are 121 masks per type. An ordinary mask of degree d can occur at most 1+floor((21d−123)/(d−3)) times. A point sees total pair multiplicity 21d, and each other occurrence of its mask consumes d−3 of the available 21d−123 excess above the pair floor three.

The search is over integer multiplicities. Relax to nonnegative real multiplicities while imposing the four type counts and nine free-column capacities. When the relaxation chooses incompatible supports, branch on one optional support being present or absent. In the present branch discard incompatible support pairs and triples with already required masks. If a proposed multiplicity exceeds its valid bound, add that bound. Branch on adjacent integers for fractional solutions as needed. The branch choices do not use the numerical solver to justify any exclusion.

When the numerical simplex detects infeasibility, the phase-one tableau supplies candidate nonnegative multipliers for the linear constraints. The program rescales them to integers and verifies y≥0, yᵀA≥0 and yᵀb<0 using BigInt, for Ax≤b with x≥0. This is a direct contradiction, and any numerical result without an exact certificate stays unresolved. The replay found no such unresolved leaves and no candidate solution. Each completed leaf carried one verified certificate, so floating-point precision does not affect the exclusion.

The six results, as (a, search nodes, exact certificates), are (7,189,95), (8,297,149), (9,327,164), (10,301,151), (11,361,181), and (12,205,103). Total 1,680 nodes and 843 integer certificates. Together with the other endpoint matrix and trace exclusions this resolves the saturated branch. The last isolated corank-five replays remain separate.

## Replay in Node.js




*/

function sat1(console){
const pc=Array.from({length:2048},(_,m)=>m.toString(2).replace(/0/g,'').length);
const X=[...Array(8).fill(10),14,14,6],Y=[...Array(8).fill(11),8,8,16],anc=[[0,1|4|16|64|1024],[1,1|2|16|32|256|1024]];
function ok([a,m],[b,n]){return a===b?pc[m&n]>=2:pc[m&n]===3&&Boolean(m&n&15)&&Boolean(m&n&240);}
function tri(a,b,c){return a[0]===b[0]&&b[0]===c[0]||Boolean(a[1]&b[1]&c[1]);}
const T=[];
for(const [a,S] of [[0,X],[1,Y]])for(let m=0;m<2048;m++){
 const V=a===0?Y:X;
 const cap=V.reduce((s,x,j)=>s+(m&(1<<j)?x:0),0);
 if(pc[m]<5||pc[m&15]<2||pc[m&240]<2||cap!==60||!anc.every(b=>ok([a,m],b)))continue;
 if(V.slice(0,4).reduce((s,x,j)=>s+(m&(1<<j)?x:0),0)<20||V.slice(4,8).reduce((s,x,j)=>s+(m&(1<<(j+4))?x:0),0)<20)continue;
 const d=pc[m]+1,t=[a*12+11,...Array.from({length:11},(_,j)=>j).filter(j=>m&(1<<j)).map(j=>a*12+j)];
 T.push({a,m,raw:[a,m],d,t,U:Math.floor((21*d-123)/(d-3))+1});
}
const indices=anc.map(a=>T.findIndex(x=>x.a===a[0]&&x.m===a[1]));
if(indices.some(x=>x<0))throw Error('anchor lost');
const state=[...X,20,...Y,20], picks=new Int8Array(T.length), left=state.slice();
const pair=T.map(a=>T.map(b=>ok(a.raw,b.raw)));
const can=(i,chosen)=>chosen.every((j,p)=>pair[i][j]&&chosen.slice(0,p).every(k=>tri(T[i].raw,T[j].raw,T[k].raw)));
let nodes=0, answer;
function maxMult(i,chosen){
 const x=T[i];let cap=Math.min(x.U-picks[i],...x.t.map(j=>left[j]));
 for(const j of chosen)if(j!==i&&T[j].a===x.a){
  const q=pc[T[j].m&x.m]-2;
  if(q>0){
   const total=21*T[j].d-123-(picks[j]-1)*(T[j].d-3)-chosen.reduce((s,k)=>s+(k===j||T[k].a!==T[j].a?0:picks[k]*(pc[T[j].m&T[k].m]-2)),0);
   cap=Math.min(cap,Math.floor(total/q));
  }
 }
 return cap;
}
function go(A,C){
 nodes++;
 const L=A.map(i=>[i,maxMult(i,C)]).filter(x=>x[1]>0);
 if(rightAll()) {answer=Array.from(picks);return true;}
 let best=-1,nTypes=Infinity,slack=Infinity;
 for(let j=0;j<24;j++)if(left[j]>0){
  let sum=0,count=0;
  for(const [i,m] of L)if(T[i].t.includes(j)){sum+=m;count++;}
  if(sum<left[j])return false;
  if(count<nTypes||count===nTypes&&sum-left[j]<slack){best=j;nTypes=count;slack=sum-left[j];}
 }
 const Z=L.filter(([i])=>T[i].t.includes(best));
 const [i,m]=Z.sort((a,b)=>b[1]-a[1])[0], x=T[i];
 const rest=L.map(a=>a[0]).filter(j=>j!==i);
 let floor=Math.max(0,m-slack);
 for(let k=m;k>=floor;k--){
  const before=picks[i];picks[i]+=k;x.t.forEach(j=>left[j]-=k);
  const newC=k&&!before?[...C,i]:C;
  const Q=k?rest.filter(j=>can(j,newC)):rest;
  const ok=go(Q,newC);
  picks[i]-=k;x.t.forEach(j=>left[j]+=k);
  if(ok)return true;
 }
 return false;
}
function rightAll(){return left.every(x=>x===0);}
for(const i of indices){picks[i]++;for(const j of T[i].t)left[j]--;}
const yes=go(T.map((_,i)=>i).filter(i=>can(i,indices)),indices);
console.log({types:T.length,nodes,yes,answer});

}

function sat2Pre(console){
const K=[1,2,4,3,5,6,7],pc=m=>m.toString(2).replace(/0/g,'').length;
function list(n,floor,B){
 const m=K.filter(x=>pc(x)>=floor);const out=[];
 function go(i,left,leftCost,c,active){
  if(i===m.length){if(left===0)out.push({c,active,cost:B-leftCost});return;}
  const x=m[i], e=pc(x)-floor;
  for(let a=0;a<=left&&a*e<=leftCost;a++)go(i+1,left-a,leftCost-a*e,c.map((v,j)=>v+a*Number(!!(x&(1<<j)))),a?[...active,x]:active);
 }
 go(0,n,B,[0,0,0],[]);return out;
}
const sum=(x,y)=>x.map((a,i)=>a+y[i]);
function local(cap,a){
 const B=cap.reduce((a,b)=>a+b,0)-57;
 const left=list(a,1,B),right=list(a,2,B);
 const otherLeft=list(19-a,1,B),otherRight=list(19-a,2,B);
 const tuples=(A,C)=>A.flatMap(x=>C.filter(y=>x.cost+y.cost<=B&&x.active.every(m=>y.active.every(h=>m&h))).map(y=>sum(x.c,y.c)));
 const U=new Set(tuples(otherLeft,otherRight).map(x=>x.join(',')));
 return tuples(left,right).some(x=>U.has(cap.map((y,i)=>y-x[i]).join(',')));
}
for(const cap of [[20,20,20],[20,20,21]])console.log({cap,possible:Array.from({length:10},(_,a)=>a).filter(a=>local(cap,a))});

}

function sat2Local(console){
const pc=m=>m.toString(2).replace(/0/g,'').length;
const K=[1,2,4,3,5,6,7], O=Array.from({length:4},(_,t)=>(1<<(t&1))|(1<<(2+((t>>1)&1))));
const E=Array.from({length:4},(_,i)=>(i<2?3:12)|(1<<((i<2?2:0)+(i&1))));
const lowChoice=(i,t)=>pc(E[i]&O[t])===2;
const g=a=>Array.from({length:3},(_,i)=>Number(!!(a&(1<<i))));
const sum=(a,b)=>a.map((x,i)=>x+b[i]);
function list(n,floor,B,need){
 const m=K.filter(x=>pc(x)>=floor&&(!need||x&need));const out=[];
 function go(i,left,leftCost,c,active){
  if(i===m.length){if(left===0)out.push({c,active,cost:B-leftCost});return;}
  const x=m[i], e=pc(x)-floor;
  for(let a=0; a<=left&&a*e<=leftCost; a++)go(i+1,left-a,leftCost-a*e,c.map((v,j)=>v+a*Number(!!(x&(1<<j)))),a?[...active,x]:active);
 }
 go(0,n,B,[0,0,0],[]);return out;
}
function endpoints(S,i,n){
 const F=S[i], cap=F.map(b=>22-S.filter(t=>t.includes(b)).length), budget=cap.reduce((a,b)=>a+b,0)-57;
 const options=n.map((q,t)=>{
  if(lowChoice(i,t))return list(q,1,budget,0);
  const highOther=[0,1,2,3].find(j=>(j>>1)!==(i>>1)&&!lowChoice(j,t));
  const need=F.reduce((x,b,z)=>x|(S[highOther].includes(b)?1<<z:0),0);
  return list(q,2,budget,need);
 });
 let pairs=[];
 for(const t of [0,1])pairs.push(options[t].flatMap(a=>options[3-t].flatMap(b=>a.cost+b.cost<=budget&&a.active.every(m=>b.active.every(n=>m&n))?[{a,b,c:sum(a.c,b.c),cost:a.cost+b.cost}]:[])));
 const by=new Map();
 for(const y of pairs[1]){const k=y.c.join(',');if(!by.has(k))by.set(k,[]);by.get(k).push(y);}
 const out=[];const keys=new Set();
 for(const x of pairs[0])for(const y of by.get(cap.map((a,i)=>a-x.c[i]).join(','))??[]){
   if(x.cost+y.cost!==budget)continue;
   const M=[x.a.c,y.a.c,y.b.c,x.b.c],key=M.map(r=>r.filter((_,j)=>cap[j]===20).join(',')).join(';');if(!keys.has(key)){keys.add(key);out.push(M);}
 }
 return out;
}
let profiles=0, local=0,unresolved=[];
for(let bits=0;bits<16;bits++){
 const e=[0,1,2,3].map(i=>1+Number(!!(bits&(1<<i))));
 if(e[0]+e[1]>3||e[2]+e[3]>3||e[0]+e[2]>3||e[1]+e[3]>3)continue;
 const S=[[],[],[],[]];let col=0;
 for(let i=0;i<2;i++)for(let j=0;j<2;j++)for(let k=0;k<e[2*i+j];k++){S[i].push(col);S[2+j].push(col++);}
 for(let i=0;i<4;i++)while(S[i].length<3)S[i].push(col++);
 for(let a=7;a<=12;a++){
  profiles++;
  const n=[a,19-a,19-a,a], candidates=S.map((_,j)=>endpoints(S,j,n));
  if(candidates.some(c=>!c.length))continue;local++;
  const compat=(A,i,B,j)=>S[i].every((x,k)=>{const t=S[j].indexOf(x);return t<0||A.every((r,l)=>r[k]===B[l][t]);});
  const order=[0,1,2,3].sort((a,b)=>candidates[a].length-candidates[b].length);
  function dfs(L,i){
   if(i===4)return true;
   const j=order[i];
   for(const C of candidates[j])if(L.every((B,k)=>compat(C,j,B,order[k]))&&dfs([...L,C],i+1))return true;
   return false;
  }
  const d=dfs([],0);console.log({e,a,cats:candidates.map(x=>x.length),d});if(d)unresolved.push({e,a,count:candidates.map(x=>x.length)});
 }
}
console.log({profiles,local,unresolved});

}

function sat2(console){
const S=[[0,1,4],[2,3,5],[0,2,6],[1,3,7]].map(r=>r.reduce((a,b)=>a|(1<<b),0));
const O=Array.from({length:4},(_,t)=>(1<<(t&1))|(1<<(2+((t>>1)&1))));
const E=Array.from({length:4},(_,i)=>(i<2?3:12)|(1<<((i<2?2:0)+(i&1))));
const pc=m=>m.toString(2).replace(/0/g,"").length;
const types=O.map(o=>Array.from({length:512},(_,m)=>m)
 .filter(m=>pc(m)>=4&&S.every((s,i)=>pc(o&E[i])+pc(m&s)>=3)
   &&S.every((s,i)=>S.slice(i+1).every((u,j)=>(o&E[i]&E[i+j+1])||(m&s&u))))
 .map(m=>({m,extra:S.reduce((a,s)=>a+pc(m&s),0)-6})));
const run=(({S,O,E,types})=>{
function maximize(A,b,c){
 const eps=1e-8,m=b.length,n=c.length;
 const T=Array.from({length:m+2},()=>new Float64Array(n+2)), B=Array(m), N=Array(n+1);
 for(let i=0;i<m;i++){
  for(let j=0;j<n;j++)T[i][j]=A[i][j];
  B[i]=n+i;T[i][n]=-1;T[i][n+1]=b[i];
 }
 for(let j=0;j<n;j++){N[j]=j;T[m][j]=-c[j];}
 N[n]=-1;T[m+1][n]=1;
 function pivot(r,s){
  const inv=1/T[r][s];
  for(let i=0;i<m+2;i++)if(i!==r&&Math.abs(T[i][s])>eps){
   const a=T[i][s]*inv;
   for(let j=0;j<n+2;j++)if(j!==s)T[i][j]-=T[r][j]*a;
   T[i][s]=-a;
  }
  for(let j=0;j<n+2;j++)if(j!==s)T[r][j]*=inv;
  T[r][s]=inv;
  [B[r],N[s]]=[N[s],B[r]];
 }
 function run(phase){
  const x=phase===1?m+1:m;
  for(let z=0;z<1200;z++){
   let s=-1,r=-1;
   for(let j=0;j<=n;j++)if((phase===1||N[j]>=0)&&
    (s<0||T[x][j]<T[x][s]-eps||Math.abs(T[x][j]-T[x][s])<=eps&&N[j]<N[s]))s=j;
   if(T[x][s]>=-eps)return 1;
   for(let i=0;i<m;i++)if(T[i][s]>eps){
    if(r<0)r=i;else{
     const a=T[i][n+1]/T[i][s],b=T[r][n+1]/T[r][s];
     if(a<b-eps||Math.abs(a-b)<=eps&&B[i]<B[r])r=i;
    }
   }
   if(r<0)return 0;
   pivot(r,s);
  }
  throw Error("iteration cap");
 }
 let r=0;for(let i=1;i<m;i++)if(T[i][n+1]<T[r][n+1])r=i;
 if(T[r][n+1]<-eps){
  pivot(r,n);
  if(!run(1)||Math.abs(T[m+1][n+1])>eps){
   const dual=Array.from({length:m},()=>0);
   for(let j=0;j<=n;j++)if(N[j]>=n)dual[N[j]-n]=T[m+1][j];
   return {dual,art:T[m+1][n+1]};
  }
  const idx=B.indexOf(-1);
  if(idx>=0){
   let j=0;for(let k=1;k<=n;k++)if(T[idx][k]<T[idx][j]-eps)j=k;
   if(Math.abs(T[idx][j])>eps)pivot(idx,j);
  }
 }
 if(!run(2))return Infinity;
 const solution=Array(n).fill(0);
 for(let i=0;i<m;i++)if(B[i]<n)solution[B[i]]=T[i][n+1];
 return {value:T[m][n+1],solution};
}
const caps=[20,20,20,20,21,21,21,21,22];
const pc=x=>x.toString(2).replace(/0/g,"").length;
const all=types.flatMap((c,t)=>c.map(z=>({...z,t,o:O[t],total:z.m|(O[t]<<9)})));
const A=Array.from({length:13},(_,j)=>all.map(({m,t})=>j<4?Number(j===t):Number(Boolean(m&(1<<(j-4))))));
const pairable=all.map(x=>all.map(y=>pc(x.total&y.total)>=3&&S.every((s,i)=>(x.o&y.o&E[i])||(x.m&y.m&s))));
const colA=all.map((_,i)=>A.map(row=>row[i]));
const cls=all.map(x=>1+Math.floor((21*pc(x.total)-123)/(pc(x.total)-3)));
const ga=(i,j,k)=>Boolean(all[i].total&all[j].total&all[k].total);
function run(a,nodeCap=5000){
 const counts=[a,19-a,19-a,a,...caps], stats={nodes:0,cert:0,uncert:0,maxDepth:0,open:0};
 const witness=[];
 function search(indices,base,bounds,depth){
  if(stats.nodes++>=nodeCap){stats.open++;return null;}
  stats.maxDepth=Math.max(depth,stats.maxDepth);
  const mandatory=[...base.keys()];
  const b=counts.map((v,j)=>v-mandatory.reduce((x,i)=>x+base.get(i)*colA[i][j],0));
  if(b.some(x=>x<0))return false;
  if(indices.length===0)return b.every(x=>x===0)?[...base]:false;
  const row=A.map(x=>indices.map(i=>x[i]));
  const limits=[], liB=[];
  for(const [i,u] of bounds){
   const w=indices.indexOf(i);
   if(w<0)continue;
   const rr=Array(indices.length).fill(0);rr[w]=1;limits.push(rr);liB.push(u-(base.get(i)||0));
  }
  const L=[...row,...row.map(r=>r.map(x=>-x)),...limits], rhs=[...b,...b.map(x=>-x),...liB];
  const x=maximize(L,rhs,indices.map(i=>Number(all[i].extra===0)));
  if(x.dual){
   function check(d){
    const y=x.dual.map(v=>Math.round(v*d));
    if(y.some((n,i)=>!Number.isSafeInteger(n)||n<0||Math.abs(n-x.dual[i]*d)>1e-5))return false;
    const exact=y.map(BigInt);
    if(exact.reduce((s,v,i)=>s+v*BigInt(rhs[i]),0n)>=0n)return false;
    for(let j=0;j<indices.length;j++)if(exact.reduce((s,v,i)=>s+v*BigInt(L[i][j]),0n)<0n)return false;
    return true;
   }
   for(let d=1;d<=4000;d++)if(check(d)){stats.cert++;return false;}
   stats.uncert++;return null;
  }
  const totals=new Map(base);
  for(let j=0;j<indices.length;j++)if(x.solution[j]>1e-7)totals.set(indices[j],x.solution[j]+(totals.get(indices[j])||0));
  const now=[...totals.keys()];
  let decision=null, priority=-1;
  function propose(list){
   const open=list.filter(i=>!base.has(i));
   if(open.length===0)throw Error("incompatible mandatory profiles");
   const score=list.reduce((t,i)=>t+Math.min(5,totals.get(i)),0)+4*(3-list.length)+3*(list.length-open.length);
   if(score>priority){priority=score;decision=open.sort((i,j)=>totals.get(j)-totals.get(i))[0];}
  }
  for(let i=0;i<now.length;i++)for(let j=i+1;j<now.length;j++){
   if(!pairable[now[i]][now[j]]){propose([now[i],now[j]]);continue;}
   for(let k=j+1;k<now.length;k++)if(!ga(now[i],now[j],now[k]))propose([now[i],now[j],now[k]]);
  }
  let left,right;
  if(decision!==null){
   const id=decision;
   const p=new Map(base);p.set(id,1);
   const pool=indices.filter(j=>pairable[id][j]&&mandatory.every(i=>ga(i,id,j))&&
      (bounds.get(j)??cls[j])>(p.get(j)||0));
   const ok=search(pool,p,bounds,depth+1);
   if(Array.isArray(ok))return ok;
   const alt=search(indices.filter(j=>j!==id),base,bounds,depth+1);
   if(Array.isArray(alt))return alt;
   return ok===false&&alt===false?false:null;
  }
  for(const i of now){
   const w=totals.get(i);
   if(w>cls[i]+1e-6){
    const c=new Map(bounds);c.set(i,cls[i]);
    return search(indices,base,c,depth+1);
   }
  }
  const fractional=now.find(i=>Math.abs(totals.get(i)-Math.round(totals.get(i)))>1e-6);
  if(fractional!==undefined){
   const id=fractional,v=totals.get(id),lo=Math.floor(v),hi=lo+1;
   const p=new Map(base);p.set(id,hi);
   const up=search(indices.filter(i=>(bounds.get(i)??cls[i])>(p.get(i)||0)),p,bounds,depth+1);
   if(Array.isArray(up))return up;
   const c=new Map(bounds);c.set(id,lo);
   const down=search(indices.filter(i=>i!==id||lo>(base.get(i)||0)),base,c,depth+1);
   if(Array.isArray(down))return down;
   return up===false&&down===false?false:null;
  }
  return now.map(i=>[i,Math.round(totals.get(i))]);
 }
 const indices=all.map((_,i)=>i),x=search(indices,new Map,new Map,0);
 return {stats,status:Array.isArray(x)?"found":x===false?"excluded":"unfinished",solution:Array.isArray(x)?x.map(([i,n])=>({...all[i],n})):null};
}
return run;
})({S,O,E,types});
for(const a of [7,8,9,10,11,12]){
 const r=run(a);
 console.log(JSON.stringify({a,...r}));
 if(r.status!=="excluded"||r.stats.uncert||r.stats.open)throw Error("a case is unresolved");
}

}

function sat3Inventory(console){
const size=Array.from({length:8192},(_,m)=>m.toString(2).replace(/0/g,'').length);
const fullFree=127;
const two=[...Array(128).keys()].filter(x=>size[x]===2);
const r=(x)=>Array.from({length:7},(_,i)=>i).filter(i=>x&(1<<i));
let leaves=0, filtered=0, first=0;const cases=[];
function checkMasks(M){
 const n=3,N=6;
 const own=Array.from({length:N},(_,i)=>{
  const a=i>>1,s=i&1;let m=3<<(2*a);
  for(let j=0;j<n;j++)if(j!==a)m|=1<<(2*j+Number(((M[j]>>a)&1)===s));
  return m;});
 const P=Array.from({length:8},(_,a)=>[0,1,2].reduce((m,i)=>m|1<<(2*i+((a>>i)&1)),0));
 const sets=[];
 function add(L,G){
  const i=L.length;
  if(i===6){leaves++;
   const types=P.map((m,a)=>[...Array(128).keys()].filter(x=>size[x]>=3&&L.every((f,j)=>size[m&own[j]]+size[x&f]>=3&&L.slice(0,j).every((g,k)=>(m&own[j]&own[k])||(x&f&g)))));
   if(!types[7].length||P.some((_,bit)=>bit<3&&(!types.some((x,a)=>x.length&&a&(1<<bit))||!types.some((x,a)=>x.length&&!(a&(1<<bit))))))return;
   filtered++;
   cases.push({M,L,own,types});return;
  }
  for(const m of two){
   if(G.some(g=>{const a=g&~m,b=g&m;return a&&b>=2*(a&-a);}))continue;
   if(i%2===1&&(m&L[i-1]))continue;
   if(L.some((h,j)=>((i>>1)!==(j>>1)&&size[own[i]&own[j]]+size[m&h]<3)
      ||L.slice(0,j).some((c,k)=>!(m&h&c)&&!(own[i]&own[j]&own[k]))))continue;
   add([...L,m],G.flatMap(g=>[g&m,g&~m].filter(Boolean)));
  }
 }
 add([], [fullFree]);
}
for(let x=0;x<8;x++){
 const M=Array(3).fill(0);
 for(let j=0;j<3;j++){const [a,b]=[0,1,2].filter(i=>i!==j);M[a]|=1<<j;if(x&(1<<j))M[b]|=1<<j;}
 checkMasks(M);
}
console.log(JSON.stringify({leaves,filtered,cases}));

}

function sat3(console,C){
const W=Array.from({length:128},(_,m)=>m.toString(2).replace(/0/g,'').length);
const P=Array.from({length:8},(_,a)=>[0,1,2].reduce((m,i)=>m|1<<(2*i+((a>>i)&1)),0));
const parity=[0,3,5,6], complements=parity.map(v=>7-v);
let full=0, combos=0;const keep=[];
for(const z of C){
 const {types,L,own}=z, free=Array.from({length:7},(_,j)=>22-L.filter(m=>m&(1<<j)).length);
 const masks=types.flatMap((lst,t)=>lst.map(m=>({t,m,E:own.map((x,j)=>W[x&P[t]]+W[m&L[j]]-3)})));
 const budget=own.map((x,j)=>4-own.reduce((s,a,i)=>s+(i===j||(i>>1)===(j>>1)?0:W[a&x]+W[L[j]&L[i]]-3),0));
 const compatible=(a,b)=>W[P[a.t]&P[b.t]]+W[a.m&b.m]>=3 &&
    own.every((e,i)=>(e&P[a.t]&P[b.t])||(a.m&b.m&L[i]));
 const eq=(x,b)=>x[0]===b[0]&&x[1]===b[1]&&x[2]===b[2];
 for(let S=128;S<256;S++){
  const I=[...Array(8).keys()].filter(i=>S&(1<<i));
  if(I.some(i=>!types[i].length))continue;
  let T=I.map(i=>masks.filter(x=>x.t===i)), prev;
  do {prev=T.map(x=>x.length).join(',');T=T.map(g=>g.filter(x=>T.every(h=>h.some(y=>compatible(x,y)))));}
  while(T.every(g=>g.length)&&prev!==T.map(x=>x.length).join(','));
  if(T.some(g=>!g.length))continue;
  const costs=T.map(g=>[...budget.map((_,j)=>Math.min(...g.map(x=>x.E[j]))),
    ...free.map((_,b)=>Math.min(...g.map(x=>Number(Boolean(x.m&(1<<b)))))), 
    ...free.map((_,b)=>-Math.max(...g.map(x=>Number(Boolean(x.m&(1<<b))))))]);
  const limits=[...budget,...free,...free.map(x=>-x)];
  function valid(count){
   if(I.some(i=>count[i]===0)||count.some((n,i)=>n>0&&!(S&(1<<i))))return false;
   combos++;
   for(const i of parity){
    const j=7-i,a=count[i],b=count[j];
    if(!a||!b)continue;
    for(let k=0;k<own.length;k++){
     const x=W[own[k]&P[i]],y=W[own[k]&P[j]];
     if((x===3&&a>budget[k])||(y===3&&b>budget[k]))return false;
     if(x===2&&y===2&&a>budget[k]&&b>budget[k]&&a+b>Math.max(...free.filter((_,z)=>L[k]&(1<<z))))return false;
    }
   }
   if(limits.some((b,j)=>I.reduce((s,i,k)=>s+count[i]*costs[k][j],0)>b))return false;
   return true;
  }
  let found;
  for(let t=-9;t<=9&&!found;t++){
   const paired=18-2*Math.abs(t);if(paired<0)continue;
   for(let a=0;a<=paired&&!found;a++)for(let b=0;b<=paired-a&&!found;b++)for(let c=0;c<=paired-a-b&&!found;c++){
    const q=[a,b,c,paired-a-b-c], count=Array(8).fill(0);
    for(let j=0;j<4;j++){count[parity[j]]=q[j]+Math.max(0,t);count[complements[j]]=q[j]+Math.max(0,-t);}
    if(valid(count))found=count;
   }
  }
  if(found){full++;keep.push({M:z.M,L,S,count:found,sizes:T.map(x=>x.length)});}
 }
}
console.log(JSON.stringify({full,combos,keep}));

}

function sat4(console){
console.log((()=>{
const n=4, full=15, end=8;
const s=(mask,i)=>mask&(1<<i)?1:-1;
const bits=m=>m.toString(2).replace(/0/g,"").length;
const indices=Array.from({length:4},(_,j)=>Array.from({length:4},(_,i)=>i).filter(i=>i!==j));
const values=indices.map((ix,j)=>Array.from({length:16},(_,m)=>m)
 .filter(m=>!(m&(1<<j))&&s(m,ix[0])===1&&Math.abs(ix.reduce((a,i)=>a+s(m,i),0))===1));
const ordinary=Array.from({length:16},(_,m)=>indices.reduce((v,_,i)=>v|(1<<(2*i+Number(s(m,i)>0))),0));
let matrices=0, endpointCompatible=0, partitions=0, balanced=0;
const state=[];
function inspect(M){
 matrices++;
 const masks=Array.from({length:end},(_,i)=>{
   const a=i>>1, sign=2*(i%2)-1;let mask=3<<(2*a);
   for(let b=0;b<n;b++)if(a!==b)mask|=1<<(2*b+Number(s(M[a],b)===sign));
   return mask;
 });
 const root=Array.from({length:end},(_,i)=>i);
 const find=x=>root[x]===x?x:find(root[x]);
 const join=(a,b)=>{root[find(a)]=find(b);};
 for(let a=0;a<end;a++)for(let b=a+1;b<end;b++){
  const q=masks[a]&masks[b];
  if((a>>1)!==(b>>1)&&bits(q)===2)join(a,b);
  if(!(q&ordinary[full]))join(a,b);
  for(let c=b+1;c<end;c++)if(!(q&masks[c])){join(a,b);join(b,c);}
 }
 if(masks.some((_,i)=>i%2===0&&find(i)===find(i+1)))return;
 endpointCompatible++;
 const classes=[...new Set(root.map((_,i)=>find(i)))];
 const assign=Array(classes.length).fill(0);
 function finish(){
  partitions++;
  const free=root.map((_,i)=>assign[classes.indexOf(find(i))]);
  const types=ordinary.flatMap((m,choice)=>{
    let need=0;
    for(let j=0;j<end;j++){
      if(bits(m&masks[j])<2)return[];
      if(bits(m&masks[j])===2)need|=1<<free[j];
    }
    for(let a=0;a<end;a++)for(let b=a+1;b<end;b++)if(!(m&masks[a]&masks[b])){
      if(free[a]!==free[b])return[];
      need|=1<<free[a];
    }
    return [{choice,need}];
  });
  if(!types.some(t=>t.choice===full)||indices.some((_,j)=>!types.some(t=>s(t.choice,j)<0)))return;
  balanced++;state.push({M,free,types,masks});
 }
 function allocate(ii,next){
  if(ii===classes.length){finish();return;}
  for(let f=0;f<=Math.min(next,4);f++){
    if(root.some((_,j)=>find(j)===classes[ii]&&classes.indexOf(find(j^1))<ii&&assign[classes.indexOf(find(j^1))]===f))continue;
    assign[ii]=f;allocate(ii+1,Math.max(next,f+1));
  }
 }
 allocate(0,0);
}
function visit(M){
 if(M.length===4){inspect(M);return;}
 for(const m of values[M.length])visit([...M,m]);
}
visit([]);
const noncomplementary=state.filter(z=>z.types.length!==4||!z.types.every(a=>z.types.some(b=>b.choice===15-a.choice)));
return {matrices,endpointCompatible,partitions,balanced,noncomplementary};
})());

}

function sat5(console){
console.log((()=>{
const dim=5, full=(1<<dim)-1;
const signs=(mask,i)=>mask&(1<<i)?1:-1;
const cols=Array.from({length:dim},(_,j)=>Array.from({length:dim},(_,i)=>i).filter(i=>i!==j));
const values=cols.map(idx=>Array.from({length:32},(_,m)=>m).filter(m=>signs(m,idx[0])===1&&!(m&(1<<(10-idx.reduce((a,b)=>a+b,0))))&&idx.reduce((s,i)=>s+signs(m,i),0)===0));
// Return masks of supporting blocks occupied by an ordinary point or endpoint.
const ordinary=m=>Array.from({length:5},(_,i)=>1<<(2*i+Number(signs(m,i)>0))).reduce((a,b)=>a|b,0);
const maskO=Array.from({length:32},(_,m)=>ordinary(m));
let matrices=0, endpointPairFloor=0, goodZero=0, supportCases=0, fiveBalanced=0, max=0;
const examples=[];
function search(M){
 matrices++;
 const endpoints=Array.from({length:10},(_,j)=>{
  const group=Math.floor(j/2),sgn=2*(j%2)-1;
  let mask=3<<(2*group);
  for(let i=0;i<5;i++)if(i!==group)mask|=1<<(2*i+Number(signs(M[group],i)===sgn));
  return mask;
 });
 const count=m=>m.toString(2).replace(/0/g,"").length;
 if(endpoints.some((a,i)=>endpoints.slice(i+1).some((b,j)=>Math.floor(i/2)!==Math.floor((i+j+1)/2)&&count(a&b)<3)))return;
 endpointPairFloor++;
 const available=Array.from({length:32},(_,m)=>m).filter(m=>M.every((a,j)=>cols[j].reduce((t,i)=>t+signs(a,i)*signs(m,i),0)===0))
  .filter(m=>endpoints.every((a,i)=>endpoints.slice(i+1).every(b=>a&b&maskO[m])));
 if(!available.includes(full))return;
 goodZero++;max=Math.max(max,available.length);
 function compatible(x,y){return endpoints.every(t=>t&maskO[x]&maskO[y]);}
 function solve(used,next) {
  if(used.length>1&&[0,1,2,3,4].every(j=>used.some(i=>signs(i,j)<0)&&used.some(i=>signs(i,j)>0))){
   supportCases++;if(examples.length<6)examples.push({M,used});return;
  }
  if(![0,1,2,3,4].every(j=>[...used,...next].some(i=>signs(i,j)<0)))return;
  for(let i=0;i<next.length;i++)solve([...used,next[i]],next.slice(i+1).filter(m=>compatible(m,next[i])));
 }
 solve([full],available.filter(m=>m!==full&&compatible(full,m)));
}
function visit(M){if(M.length===dim){search(M);return;}for(const m of values[M.length])visit([...M,m]);}
visit([]);
return {sizes:values.map(x=>x.length),matrices,endpointPairFloor,goodZero,supportCases,examples,max};
})());

}

/*
# C(42,22,3), coranks five and six: graph inventory and exact search

For corank u in {5,6}, the low incidence matrix has rank 13−u and 8+η rows. It has c=u+η−5 zero-deficit bipartite components. Allocating two points per component leaves 18−2u−η vertices. An eight-point component costs six. A ten-point component would require eight spare vertices; the only parameter with eight spare vertices is u=5, η=0, which has no zero-deficit component. The available larger component combinations in the screen are therefore complete. The residual graph has weighted degree at most three, weight at most two per edge, and no additional saturated bipartite component. Exactly canonicalized graphs are grown one edge at a time; completed full-degree bipartite components cannot acquire edges, so those prefixes are safely discarded.

At u=5, η=0 through 8, the complete graph counts are [1288,496,194,62,28,8,4,1,1], with [118,38,14,6,5,2,2,1,1] low screens retained. At u=6, η=0 through 6, they are [188,62,28,8,4,1,1], with [102,20,10,3,2,1,1] retained. Every regular degree-seven support class has at most seven points. A class of seven cannot coexist with another class above five (their three exactly common blocks would cover at most 40 points). Thus for a floor f≥8 at least ceil(f/6) distinct regular types are needed. If f≥21 all columns need regulars; if f=20 only one column can miss all regulars (the unique complement, where blocks are distinct); otherwise, using degree-six rows, at most floor(3(8+η)/(f+η−12)) columns may miss regulars if the denominator is positive.






Parent replays exclude all 139 retained corank-six profiles (102+20+10+3+2+1+1). Corank five: all nonzero-surplus profiles for η≥2 returned zero; all 117 non-isolated η=0 and 37 non-isolated η=1 profiles returned zero. The two isolated profiles are excluded separately below by the exact multiplicity search, with integer-certified linear pruning and the regular-class and charge-coordinate restrictions.



# Regular supports in the isolated corank-five cases at 42 points

This note applies to the last two isolated profiles in (see accompanying argument). At η=0 all eight degree-six supports are independent and every pair meets in three. At η=1 there is one twin component and seven isolated lows. After keeping one twin representative there are again eight independent lows with mutual intersections three. The retained excess graph has E=0 in both.

Use the cost calculation in (see accompanying argument). At least 44−2f high points outside the regular set F have cost one, where f=|F|. At most η of these are degree-eight zero-excess points. Therefore at least 44−2f−η degree-seven points have exactly one low excess unit. For this note, call such a point a unit point. Its charged coordinate cannot be a twin row. Each isolated low supplies at most three unit points.

The exact residual Gram matrix can be scaled to small integers. For a regular representative the squared residual norm is 198, and for a unit point it is 184. The off-diagonal entry for actual intersection m between regulars is 63m−243. Between a regular and a unit it is 63m−240. Between two units it is 63m−236 if they charge different low rows and 63m−257 if they charge the same row. These follow from projection using 39I+3J on the eight selected lows and scaling the centered Gram by 63/13 after its initial factor of 13.

## At most four charged low coordinates

Take one unit representative per charged low coordinate and fix any regular support. The Gram of the regular and four distinct charge representatives has rank at most four, so its determinant is zero. Enumerating all integer intersections in 3–6 gives only the multisets (3,3,3,4), (3,3,4,6), (4,4,5,5), and (4,6,6,6) for the four intersections against that regular support. No five-element multiset in 3–6 has all its four-element submultisets in the list. Thus only four low coordinates can be charged. At most twelve unit points exist, so 44−2f−η≤12 forces f≥16 for η=0 or 1.

## At least four regular support classes

One or two regular support classes cannot have 16 points, since each class has size at most seven. Assume exactly three classes. Each pair of regular classes with combined size S and intersection q uses q blocks to cover all outside points. It must satisfy q(22−S)≥42−S. Each class has remaining excess budget 28−4g_i−Σ_{j≠i}g_j(q_ij−3). These screens leave 28 possible choices of class sizes and pair intersections after relabeling.

The three regular residual vectors are independent. Three distinct binary rows are affinely independent and form a non-obtuse triangle. If their residual affine plane contained zero, the point of the full support fibre nearest to zero would lie in that original affine plane, contradicting the triangle's norm lower bound 13/3. This proves independence. The complementary residual line after projecting onto the three regulars gives a two-row Gram equality for any two unit supports. Enumerate their individual intersections with regulars and their mutual intersection q in 3–6 using the three-by-three adjugate formula. A type records its three intersections and its charged coordinate. If two types coexist, their compatibility must pass that line Gram test. A type may occur up to the three-unit budget of its charge coordinate, thereby also allowing multiple actual masks of that type. Enforce the three regular class budgets and the count of 44−2f−η necessary unit points. Every one of the 28 class profiles fails for both η values.

These cuts reduce the remaining capacity search to f≥16, at least four distinct regular masks, and at most four charged low coordinates. They do not themselves exclude the remaining isolated profiles.



*/

function midInventory(console,u,eta){

const FULL = (1 << 13) - 1;
const size = Array.from({length: FULL + 1}, (_, mask) => {
  let count = 0;
  while (mask) {
    mask &= mask - 1;
    count++;
  }
  return count;
});
const masksOf = n => size.flatMap((weight, mask) => weight === n ? [mask] : []);
const six = masksOf(6), seven = masksOf(7), eight = masksOf(8);


function check(surplus,g,twins) {
const singletonStart = twins;
const need=twins+g.length, deficit=g.map(row=>3-row.reduce((a,b)=>a+b,0)), extra=deficit.reduce((a,b)=>a+b,surplus);
const floor=34-2*surplus-deficit.reduce((a,b)=>a+b,0), minR=(floor<=7?1:Math.ceil(floor/6));
const larger = [...(deficit.some(v=>v>0)?seven:[]),...Array.from({length:surplus},(_,i)=>masksOf(8+i)).flat()];
const columns = Array.from({length:13},(_,i)=>1<<i);
let leaves=0, candidates=0, coarse=0, profiles=0, survivors=0;
function compatible(a,b,low,chosen) {
  return size[a&b]>=3 && low.every(r=>r&a&b) && chosen.every(r=>r&a&b);
}
function fits(chosen,low,exceptional,g) {
  const left=columns.map(bit=>23-low.reduce((n,r,i)=>n+((r&bit)?(i>=singletonStart?1:2):0),0)-
    exceptional.filter(r=>r&bit).length);
  const coverage=chosen.map((_,i)=>columns.map(bit=>chosen.slice(i+1).filter(x=>x&bit).length));
  const singletons=low.slice(singletonStart);
  const budget=singletons.map((s,i)=>deficit[i]-exceptional.reduce((n,r)=>n+size[r&s]-3,0));
  function visit(i,balance) {
    if(balance.some(n=>n<0))return false;
    if(i===chosen.length)return balance.every(n=>n===0)&&left.every(x=>x===0);
    let lo=1,hi=7;
    for(let j=0;j<13;j++){
      const count=coverage[i][j];
      if(chosen[i]&columns[j]){
        lo=Math.max(lo,left[j]-7*count);
        hi=Math.min(hi,left[j]-count);
      }else if(left[j]<count||left[j]>7*count)return false;
    }
    for(let q=lo;q<=hi;q++){
      for(let j=0;j<13;j++)if(chosen[i]&columns[j])left[j]-=q;
      const ok=visit(i+1,balance.map((n,j)=>n-q*(size[chosen[i]&singletons[j]]-3)));
      for(let j=0;j<13;j++)if(chosen[i]&columns[j])left[j]+=q;
      if(ok)return true;
    }
    return false;
  }
  return visit(0,budget);
}
function completeHigh(chosen,low,available,larger){
  if(chosen.length+available.length<minR)return;
  if(chosen.length>=minR){
    candidates++;
    if(columns.every(bit=>low.reduce((n,r,i)=>n+((r&bit)?(i>=singletonStart?1:2):0),0)+
        7*chosen.filter(r=>r&bit).length+extra>=23)){
      coarse++;
      const singleton=low.slice(singletonStart);
      const pool=larger.filter(h=>(size[h]>7||singleton.some(r=>size[r&h]>3)));
      const hits=columns.map(b=>chosen.filter(r=>r&b).length);
      const room=columns.map(b=>23-low.reduce((n,r,i)=>n+((r&b)?(i<singletonStart?2:1):0),0));
      function run(selection,pool,remaining,budget,space) {
        if(space.some((v,j)=>v<hits[j]||v>7*hits[j]+remaining+budget.reduce((a,b)=>a+b,0)))return;
        if(remaining===0&&budget.every(x=>x===0)){
          profiles++;
          if(fits(chosen,low,selection,g)){survivors++;console.log({chosen,low,selection});}
          return;
        }
        for(let i=0;i<pool.length;i++){
          const a=pool[i], excess=size[a]-7, charge=singleton.map(r=>size[r&a]-3);
          if(excess>remaining||charge.some((c,j)=>c>budget[j]))continue;
          const next=pool.slice(i).filter(b=>compatible(a,b,low,[...chosen,...selection]));
          run([...selection,a],next,remaining-excess,budget.map((v,j)=>v-charge[j]),space.map((v,j)=>v-Number(Boolean(columns[j]&a))));
        }
      }
      run([],pool,surplus,deficit,room);
    }
  }
  for(let i=0;i<available.length;i++){
    const a=available[i];
    const next=available.slice(i+1).filter(b=>compatible(a,b,low,chosen));
    const ample=larger.filter(b=>compatible(a,b,low,chosen));
    if(extra>0&&!ample.length)continue;
    completeHigh([...chosen,a],low,next,ample);
  }
}
function addLow(low,groups,available,high,large){
  if(low.length===need){leaves++;completeHigh([],low,high,large);return;}
  for(const x of available){
    if(groups.some(g=>{const no=g&~x,yes=g&x;return no&&yes>=2*(no&-no);}))continue;
    const trip=h=>low.every(r=>r&x&h);
    const nextHigh=high.filter(h=>size[x&h]===3&&trip(h));
    if(nextHigh.length<minR||(floor>=21&&nextHigh.reduce((a,b)=>a|b,0)!==FULL))continue;
    const d=low.length<singletonStart?0:deficit[low.length-singletonStart];
    const ample=large.filter(h=>size[x&h]>=3&&size[x&h]<=3+d&&trip(h));
    if(extra>0&&!ample.length)continue;
    const next=(low.length<singletonStart?available:six).filter(y=>[...low,x].every((z,i)=>size[y&z]===3+(i<singletonStart?0:(g[i-singletonStart][low.length+1-singletonStart]??0))&&[...low,x].slice(0,i).every(q=>q&y&z)));
    if(low.length<singletonStart-1&&next.length<singletonStart-1-low.length)continue;
    addLow([...low,x],groups.flatMap(g=>[g&x,g&~x].filter(Boolean)),next,nextHigh,ample);
  }
}
addLow([],[FULL],six,seven,larger);
return {surplus,leaves,candidates,coarse,profiles,survivors};
}

const W=size;const four=[[0,0,1,2],[0,0,2,1],[1,2,0,0],[2,1,0,0]];
const orders=n=>n<=1?[[0].slice(0,n)]:orders(n-1).flatMap(x=>Array.from({length:n},(_,i)=>[...x.slice(0,i),n-1,...x.slice(i)]));
function canonical(a) {
  const perms=orders(a.length);return perms.map(p=>p.map(i=>p.map(j=>a[i][j]).join('')).join('')).sort()[0];
}
function lift(twins,parts) {
 let n=twins+parts.reduce((s,a)=>s+a.length,0), offset=twins;
 const a=Array.from({length:n},()=>Array(n).fill(0));
 for(const m of parts){m.forEach((row,i)=>row.forEach((x,j)=>a[i+offset][j+offset]=x));offset+=m.length;}
 return a;
}
function lowProfile(twins,parts,floor){
 const a=lift(twins,parts), need=a.length, minHigh=(floor<=7?1:Math.ceil(floor/6));
 let calls=0, first=null;
 function visit(rows, groups, available,high) {
  calls++;
  if(rows.length===need){first=rows;return true;}
  for(const x of available){
   if(groups.some(g=>{const no=g&~x,yes=g&x;return no&&yes>=2*(no&-no);}))continue;
   const hi=high.filter(h=>W[x&h]===3&&rows.every(y=>x&h&y));
   if(hi.length<minHigh||(floor>=21&&hi.reduce((s,h)=>s|h,0)!==8191))continue;
   const list=[...rows,x], next=list.length;
   if(next===need){first=list;return true;}
   const candidates=(rows.length<twins?available:six).filter(y=>list.every((z,j)=>
     W[z&y]===3+a[j][next]&&list.slice(0,j).every(h=>h&y&z)));
   if(rows.length<twins-1&&candidates.length<need-next)continue;
   if(visit(list,groups.flatMap(g=>[g&x,g&~x].filter(Boolean)),candidates,hi))return true;
  }
  return false;
 }
 const feasible=visit([],[8191],six,seven);
 return {twins,parts,minHigh,feasible,calls,first};
}
function sixComponents(){
 const found={}, rowTypes=[];
 for(let a=0;a<=2;a++)for(let b=0;b<=2;b++)for(let c=0;c<=2;c++)if(a+b+c===3)rowTypes.push([a,b,c]);
 const perms=orders(3);
 for(const a of rowTypes)for(const b of rowTypes)for(const c of rowTypes){
  const m=[a,b,c];
  if(a.some((_,i)=>a[i]+b[i]+c[i]!==3))continue;
  const key=perms.flatMap(p=>perms.map(q=>p.map(i=>q.map(j=>m[i][j]).join('')).join(''))).sort()[0];
  const n=Array.from({length:6},(_,i)=>Array.from({length:6},(_,j)=>
    i<3&&j>=3?m[i][j-3]:j<3&&i>=3?m[j][i-3]:0));
  if(!found[key])found[key]=n;
 }
 return Object.values(found);
}
function residualFour(){
 const out={}, pairs=[[0,1],[0,2],[0,3],[1,2],[1,3],[2,3]];
 function add(a,i,e){
  if(i===pairs.length){
   const deg=a.map(row=>row.reduce((s,w)=>s+w,0));
   // A four-point zero-deficit bipartite component would increase nullity.
   if(deg.every(d=>d===3)&&orders(4).some(p=>a[p[0]][p[1]]===0&&a[p[2]][p[3]]===0))return;
   const key=canonical(a);if(!out[key])out[key]={m:a.map(r=>[...r]),e};return;
  }
  const [j,k]=pairs[i];
  for(let n=0;n<=2;n++){
   if(a[j].reduce((s,w)=>s+w,0)+n>3||a[k].reduce((s,w)=>s+w,0)+n>3)continue;
   a[j][k]=a[k][j]=n;add(a,i+1,e+n);
   a[j][k]=a[k][j]=0;
  }
 }
 add(Array.from({length:4},()=>Array(4).fill(0)),0,0);
 return Object.values(out);
}

function residual(n){
 const out={},pairs=[];
 for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)pairs.push([i,j]);
 function visit(a,i,deg,e){
  if(i===pairs.length){
   const seen=new Set();
   for(let v=0;v<n;v++)if(!seen.has(v)){
    const queue=[v],color=new Map([[v,0]]);seen.add(v);let bip=true;
    for(let z=0;z<queue.length;z++){const x=queue[z];for(let y=0;y<n;y++)if(a[x][y]){
     if(!color.has(y)){color.set(y,1-color.get(x));seen.add(y);queue.push(y);}
     else if(color.get(y)===color.get(x))bip=false;
    }}
    if(bip&&queue.every(x=>deg[x]===3))return;
   }
   const key=canonical(a);if(!out[key])out[key]={m:a.map(r=>[...r]),e};return;
  }
  const [j,k]=pairs[i];for(let w=0;w<=Math.min(2,3-deg[j],3-deg[k]);w++){
   a[j][k]=a[k][j]=w;deg[j]+=w;deg[k]+=w;visit(a,i+1,deg,e+w);deg[j]-=w;deg[k]-=w;
  }
 }
 if(n===0)return [{m:[],e:0}];
 visit(Array.from({length:n},()=>Array(n).fill(0)),0,Array(n).fill(0),0);return Object.values(out);
}


function eightComp(){
 const perms=orders(4), rt=[], found={};
 for(let a=0;a<=2;a++)for(let b=0;b<=2;b++)for(let c=0;c<=2;c++){const d=3-a-b-c;if(d>=0&&d<=2)rt.push([a,b,c,d]);}
 function go(rows,sum,from){
  if(rows.length===4){
   if(sum.some(x=>x!==3))return;
   const seen=new Set([0]), todo=[0];
   while(todo.length){const x=todo.pop();for(let y=0;y<8;y++)if(!seen.has(y)&&((x<4&&y>=4&&rows[x][y-4])||(y<4&&x>=4&&rows[y][x-4]))){seen.add(y);todo.push(y);}}
   if(seen.size!==8)return;
   const transpose=rows.map((_,i)=>rows.map(row=>row[i]));
   const key=[rows,transpose].flatMap(m=>perms.map(p=>m.map(row=>p.map(i=>row[i]).join('')).sort().join(''))).sort()[0];
   if(!found[key])found[key]=Array.from({length:8},(_,i)=>Array.from({length:8},(_,j)=>i<4&&j>=4?rows[i][j-4]:j<4&&i>=4?rows[j][i-4]:0));
   return;
  }
  for(let i=from;i<rt.length;i++){const v=rt[i],n=sum.map((x,j)=>x+v[j]);if(n.every(x=>x<=3))go([...rows,v],n,i);}
 }go([], [0,0,0,0],0);return Object.values(found);
}
function key(a){
 const deg=a.map(r=>r.reduce((a,b)=>a+b,0));
 let colors=deg;
 for(let i=0;i<a.length;i++){
  const labels=a.map((r,j)=>colors[j]+':'+r.flatMap((v,k)=>v?[v+':'+colors[k]]:[]).sort().join(','));
  const order=[...new Set(labels)].sort();
  const next=labels.map(l=>order.indexOf(l));
  if(next.every((v,j)=>v===colors[j]))break;
  colors=next;
 }
 const groups=Array.from({length:Math.max(...colors)+1},(_,v)=>a.map((_,i)=>i).filter(i=>colors[i]===v)).filter(g=>g.length);
 let best;
 function go(k,p){
  if(k===groups.length){
   let s='';
   for(let i=0;i<p.length;i++)for(let j=i+1;j<p.length;j++)s+=a[p[i]][p[j]];
   if(best===undefined||s<best)best=s;
   return;
  }
  const g=groups[k];
  for(const idx of (perm.get(g.length)??perm.set(g.length,orders(g.length)).get(g.length)))go(k+1,[...p,...idx.map(i=>g[i])]);
 }
 go(0,[]);
 return groups.map(g=>g.length).join(',')+'|'+best;
}
const perm=new Map();
function canonicalResidual(n){
 const root=Array.from({length:n},()=>Array(n).fill(0));
 let layer=[root],result=[];
 for(let e=0;layer.length;e++){
  const next=new Map();
  for(const a of layer){
   const degree=a.map(r=>r.reduce((s,x)=>s+x,0));
   const seen=new Set();let bad=false;
   for(let v=0;v<n;v++)if(!seen.has(v)){
    const q=[v],c=new Map([[v,0]]);seen.add(v);let bip=true;
    for(let i=0;i<q.length;i++)for(let j=0;j<n;j++)if(a[q[i]][j]){
     if(!seen.has(j)){q.push(j);seen.add(j);c.set(j,1-c.get(q[i]));}
     else if(c.get(j)===c.get(q[i]))bip=false;
    }
    if(bip&&q.every(v=>degree[v]===3))bad=true;
   }
   if(bad)continue;
   result.push({m:a,e});
   for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)if(degree[i]<3&&degree[j]<3&&a[i][j]<2){
    const b=a.map(r=>[...r]);b[i][j]++;b[j][i]++;
    const k=key(b);if(!next.has(k))next.set(k,b);
   }
  }
  layer=[...next.values()];
 }
 return result;
}
function scan(u,eta){
 const c=u+eta-5,n=18-2*u-eta;let total=0;
 const shapes=[[c,[],n],...(c>=1&&n>=2?[[c-1,[four],n-2]]:[]),
   ...(c>=1&&n>=4?sixComponents().map(a=>[c-1,[a],n-4]):[]),
   ...(c>=2&&n>=4?[[c-2,[four,four],n-4]]:[]),
   ...(c>=1&&n>=6?eightComp().map(a=>[c-1,[a],n-6]):[]),
   ...(c>=2&&n>=6?sixComponents().map(a=>[c-2,[a,four],n-6]):[])];
 const memo=new Map();
 for(const [twins,shape,rem] of shapes){
  if(!memo.has(rem))memo.set(rem,canonicalResidual(rem));
  for(const {m,e} of memo.get(rem)){
   const f=34-2*eta-3*rem+2*e;const state=lowProfile(twins,[...shape,m],f);total++;
   if(state.feasible)console.log(JSON.stringify({u,eta,twins,shape,m,f,first:state.first}));
  }
 }
 console.log(JSON.stringify({u,eta,total}));
}
scan(u,eta);

}

function midExact(console,data){


const FULL = (1 << 13) - 1;
const size = Array.from({length: FULL + 1}, (_, mask) => {
  let count = 0;
  while (mask) {
    mask &= mask - 1;
    count++;
  }
  return count;
});
const masksOf = n => size.flatMap((weight, mask) => weight === n ? [mask] : []);
const six = masksOf(6), seven = masksOf(7), eight = masksOf(8);


function check(surplus,g,twins) {
const singletonStart = twins;
const need=twins+g.length, deficit=g.map(row=>3-row.reduce((a,b)=>a+b,0)), extra=deficit.reduce((a,b)=>a+b,surplus);
const floor=34-2*surplus-deficit.reduce((a,b)=>a+b,0), minR=(floor<=7?1:Math.ceil(floor/6));
const larger = [...(deficit.some(v=>v>0)?seven:[]),...Array.from({length:surplus},(_,i)=>masksOf(8+i)).flat()];
const denom=floor+surplus-12;
const minColumns=denom<=0?0:Math.max(0,13-(floor>=21?0:floor===20?1:Math.floor(3*(8+surplus)/denom)));
const columns = Array.from({length:13},(_,i)=>1<<i);
let leaves=0, candidates=0, coarse=0, profiles=0, survivors=0;
function compatible(a,b,low,chosen) {
  return size[a&b]>=3 && low.every(r=>r&a&b) && chosen.every(r=>r&a&b);
}
function fits(chosen,low,exceptional,g) {
  const left=columns.map(bit=>22-low.reduce((n,r,i)=>n+((r&bit)?(i>=singletonStart?1:2):0),0)-
    exceptional.filter(r=>r&bit).length);
  const coverage=chosen.map((_,i)=>columns.map(bit=>chosen.slice(i+1).filter(x=>x&bit).length));
  const singletons=low.slice(singletonStart);
  const budget=singletons.map((s,i)=>deficit[i]-exceptional.reduce((n,r)=>n+size[r&s]-3,0));
  function visit(i,balance) {
    if(balance.some(n=>n<0))return false;
    if(i===chosen.length)return balance.every(n=>n===0)&&left.every(x=>x===0);
    let lo=1,hi=7;
    for(let j=0;j<13;j++){
      const count=coverage[i][j];
      if(chosen[i]&columns[j]){
        lo=Math.max(lo,left[j]-7*count);
        hi=Math.min(hi,left[j]-count);
      }else if(left[j]<count||left[j]>7*count)return false;
    }
    for(let q=lo;q<=hi;q++){
      for(let j=0;j<13;j++)if(chosen[i]&columns[j])left[j]-=q;
      const ok=visit(i+1,balance.map((n,j)=>n-q*(size[chosen[i]&singletons[j]]-3)));
      for(let j=0;j<13;j++)if(chosen[i]&columns[j])left[j]+=q;
      if(ok)return true;
    }
    return false;
  }
  return visit(0,budget);
}
function completeHigh(chosen,low,available,larger){
  if(chosen.length+available.length<minR)return;
  if(chosen.length>=minR&&size[chosen.reduce((a,b)=>a|b,0)]>=minColumns){
    candidates++;
    if(columns.every(bit=>low.reduce((n,r,i)=>n+((r&bit)?(i>=singletonStart?1:2):0),0)+
        7*chosen.filter(r=>r&bit).length+extra>=22)){
      coarse++;
      const singleton=low.slice(singletonStart);
      const pool=larger.filter(h=>(size[h]>7||singleton.some(r=>size[r&h]>3)));
      const hits=columns.map(b=>chosen.filter(r=>r&b).length);
      const room=columns.map(b=>22-low.reduce((n,r,i)=>n+((r&b)?(i<singletonStart?2:1):0),0));
      function run(selection,pool,remaining,budget,space) {
        if(space.some((v,j)=>v<hits[j]||v>7*hits[j]+remaining+budget.reduce((a,b)=>a+b,0)))return;
        if(remaining===0&&budget.every(x=>x===0)){
          profiles++;
          if(fits(chosen,low,selection,g)){survivors++;console.log({chosen,low,selection});}
          return;
        }
        for(let i=0;i<pool.length;i++){
          const a=pool[i], excess=size[a]-7, charge=singleton.map(r=>size[r&a]-3);
          if(excess>remaining||charge.some((c,j)=>c>budget[j]))continue;
          const next=pool.slice(i).filter(b=>compatible(a,b,low,[...chosen,...selection]));
          run([...selection,a],next,remaining-excess,budget.map((v,j)=>v-charge[j]),space.map((v,j)=>v-Number(Boolean(columns[j]&a))));
        }
      }
      run([],pool,surplus,deficit,room);
    }
  }
  for(let i=0;i<available.length;i++){
    const a=available[i];
    const next=available.slice(i+1).filter(b=>compatible(a,b,low,chosen));
    const ample=larger.filter(b=>compatible(a,b,low,chosen));
    if(extra>0&&!ample.length)continue;
    completeHigh([...chosen,a],low,next,ample);
  }
}
function addLow(low,groups,available,high,large){
  if(low.length===need){leaves++;completeHigh([],low,high,large);return;}
  for(const x of available){
    if(groups.some(g=>{const no=g&~x,yes=g&x;return no&&yes>=2*(no&-no);}))continue;
    const trip=h=>low.every(r=>r&x&h);
    const nextHigh=high.filter(h=>size[x&h]===3&&trip(h));
    if(nextHigh.length<minR||(size[nextHigh.reduce((a,b)=>a|b,0)]<minColumns))continue;
    const d=low.length<singletonStart?0:deficit[low.length-singletonStart];
    const ample=large.filter(h=>size[x&h]>=3&&size[x&h]<=3+d&&trip(h));
    if(extra>0&&!ample.length)continue;
    const next=(low.length<singletonStart?available:six).filter(y=>(g.some(row=>row.some(Boolean))||low.length<singletonStart||y>x)&&[...low,x].every((z,i)=>size[y&z]===3+(i<singletonStart?0:(g[i-singletonStart][low.length+1-singletonStart]??0))&&[...low,x].slice(0,i).every(q=>q&y&z)));
    if(low.length<singletonStart-1&&next.length<singletonStart-1-low.length)continue;
    addLow([...low,x],groups.flatMap(g=>[g&x,g&~x].filter(Boolean)),next,nextHigh,ample);
  }
}
addLow([],[FULL],six,seven,larger);
return {surplus,leaves,candidates,coarse,profiles,survivors};
}

const W=size;const four=[[0,0,1,2],[0,0,2,1],[1,2,0,0],[2,1,0,0]];
const orders=n=>n<=1?[[0].slice(0,n)]:orders(n-1).flatMap(x=>Array.from({length:n},(_,i)=>[...x.slice(0,i),n-1,...x.slice(i)]));
function canonical(a) {
  const perms=orders(a.length);return perms.map(p=>p.map(i=>p.map(j=>a[i][j]).join('')).join('')).sort()[0];
}
function lift(twins,parts) {
 let n=twins+parts.reduce((s,a)=>s+a.length,0), offset=twins;
 const a=Array.from({length:n},()=>Array(n).fill(0));
 for(const m of parts){m.forEach((row,i)=>row.forEach((x,j)=>a[i+offset][j+offset]=x));offset+=m.length;}
 return a;
}
function lowProfile(twins,parts,floor){
 const a=lift(twins,parts), need=a.length, minHigh=(floor<=7?1:Math.ceil(floor/6));
 let calls=0, first=null;
 function visit(rows, groups, available,high) {
  calls++;
  if(rows.length===need){first=rows;return true;}
  for(const x of available){
   if(groups.some(g=>{const no=g&~x,yes=g&x;return no&&yes>=2*(no&-no);}))continue;
   const hi=high.filter(h=>W[x&h]===3&&rows.every(y=>x&h&y));
   if(hi.length<minHigh||(floor>=21&&hi.reduce((s,h)=>s|h,0)!==8191))continue;
   const list=[...rows,x], next=list.length;
   if(next===need){first=list;return true;}
   const candidates=(rows.length<twins?available:six).filter(y=>list.every((z,j)=>
     W[z&y]===3+a[j][next]&&list.slice(0,j).every(h=>h&y&z)));
   if(rows.length<twins-1&&candidates.length<need-next)continue;
   if(visit(list,groups.flatMap(g=>[g&x,g&~x].filter(Boolean)),candidates,hi))return true;
  }
  return false;
 }
 const feasible=visit([],[8191],six,seven);
 return {twins,parts,minHigh,feasible,calls,first};
}
function sixComponents(){
 const found={}, rowTypes=[];
 for(let a=0;a<=2;a++)for(let b=0;b<=2;b++)for(let c=0;c<=2;c++)if(a+b+c===3)rowTypes.push([a,b,c]);
 const perms=orders(3);
 for(const a of rowTypes)for(const b of rowTypes)for(const c of rowTypes){
  const m=[a,b,c];
  if(a.some((_,i)=>a[i]+b[i]+c[i]!==3))continue;
  const key=perms.flatMap(p=>perms.map(q=>p.map(i=>q.map(j=>m[i][j]).join('')).join(''))).sort()[0];
  const n=Array.from({length:6},(_,i)=>Array.from({length:6},(_,j)=>
    i<3&&j>=3?m[i][j-3]:j<3&&i>=3?m[j][i-3]:0));
  if(!found[key])found[key]=n;
 }
 return Object.values(found);
}
function residualFour(){
 const out={}, pairs=[[0,1],[0,2],[0,3],[1,2],[1,3],[2,3]];
 function add(a,i,e){
  if(i===pairs.length){
   const deg=a.map(row=>row.reduce((s,w)=>s+w,0));
   // A four-point zero-deficit bipartite component would increase nullity.
   if(deg.every(d=>d===3)&&orders(4).some(p=>a[p[0]][p[1]]===0&&a[p[2]][p[3]]===0))return;
   const key=canonical(a);if(!out[key])out[key]={m:a.map(r=>[...r]),e};return;
  }
  const [j,k]=pairs[i];
  for(let n=0;n<=2;n++){
   if(a[j].reduce((s,w)=>s+w,0)+n>3||a[k].reduce((s,w)=>s+w,0)+n>3)continue;
   a[j][k]=a[k][j]=n;add(a,i+1,e+n);
   a[j][k]=a[k][j]=0;
  }
 }
 add(Array.from({length:4},()=>Array(4).fill(0)),0,0);
 return Object.values(out);
}

function residual(n){
 const out={},pairs=[];
 for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)pairs.push([i,j]);
 function visit(a,i,deg,e){
  if(i===pairs.length){
   const seen=new Set();
   for(let v=0;v<n;v++)if(!seen.has(v)){
    const queue=[v],color=new Map([[v,0]]);seen.add(v);let bip=true;
    for(let z=0;z<queue.length;z++){const x=queue[z];for(let y=0;y<n;y++)if(a[x][y]){
     if(!color.has(y)){color.set(y,1-color.get(x));seen.add(y);queue.push(y);}
     else if(color.get(y)===color.get(x))bip=false;
    }}
    if(bip&&queue.every(x=>deg[x]===3))return;
   }
   const key=canonical(a);if(!out[key])out[key]={m:a.map(r=>[...r]),e};return;
  }
  const [j,k]=pairs[i];for(let w=0;w<=Math.min(2,3-deg[j],3-deg[k]);w++){
   a[j][k]=a[k][j]=w;deg[j]+=w;deg[k]+=w;visit(a,i+1,deg,e+w);deg[j]-=w;deg[k]-=w;
  }
 }
 if(n===0)return [{m:[],e:0}];
 visit(Array.from({length:n},()=>Array(n).fill(0)),0,Array(n).fill(0),0);return Object.values(out);
}



for(const x of data){if(!x.first)continue;console.log(JSON.stringify({...x,...check(x.eta,lift(0,[...x.shape,x.m]),x.twins)}));}

}

function isoLemma1(console){
const quadruples=(()=>{
const nums=[3,4,5,6], out=[];
const perms=(a)=>a.length===0?[[]]:a.flatMap((x,i)=>perms(a.slice(0,i).concat(a.slice(i+1))).map(v=>[x,...v]));
const detTerms=perms([0,1,2,3,4]).map(p=>[p,p.reduce((z,x,i)=>z+p.slice(i+1).filter(y=>y<x).length,0)%2?-1:1]);
function zero(a){
 let sum=0;
 for(const [[v,w,x,y,z],sgn] of detTerms)sum+=sgn*a[0][v]*a[1][w]*a[2][x]*a[3][y]*a[4][z];
 return sum===0;
}
const edges=[[1,2],[1,3],[1,4],[2,3],[2,4],[3,4]];
for(const a of nums)for(const b of nums)for(const c of nums)for(const d of nums){
 if(a>b||b>c||c>d)continue;
 const f=[a,b,c,d], M=Array.from({length:5},(_,i)=>Array.from({length:5},(_,j)=>i===j?(i===0?198:184):0));
 for(let i=1;i<=4;i++)M[0][i]=M[i][0]=63*f[i-1]-240;
 let total=0,example=null;
 function visit(i,p){
  if(i===6){if(zero(M)){total++;if(!example)example=p;}return;}
  const [x,y]=edges[i];
  for(const m of nums){M[x][y]=M[y][x]=63*m-236;visit(i+1,[...p,m]);}
 }
 visit(0,[]);
 if(total)out.push({f,total,example});
}
return out;
})();
console.log(quadruples);
const allowed=new Set(quadruples.map(o=>o.f.join(",")));
let possible=[[]];
for(let k=1;k<=5;k++){
 possible=possible.flatMap(L=>[3,4,5,6].filter(m=>!L.length||m>=L.at(-1)).map(m=>[...L,m]));
 possible=possible.filter(L=>{for(let a=0;a<k;a++)for(let b=a+1;b<k;b++)for(let c=b+1;c<k;c++)for(let d=c+1;d<k;d++)if(!allowed.has([L[a],L[b],L[c],L[d]].join(",")))return false;return true;});
}
console.log({possibleFive:possible});

}

function isoLemma2(console){
console.log((()=>{
const profiles=[];
for(let a=1;a<=7;a++)for(let b=1;b<=7;b++)for(let c=1;c<=7;c++){
 const g=[a,b,c],f=a+b+c;if(f<16)continue;
 for(let p=3;p<=6;p++)for(let q=p;q<=6;q++)for(let r=q;r<=6;r++){
  const A=[[7,p,q],[p,7,r],[q,r,7]];
  if(g.some((x,i)=>g.some((y,j)=>i<j&&A[i][j]*(22-x-y)<42-x-y)))continue;
  const cap=g.map((x,i)=>28-4*x-g.reduce((a,y,j)=>a+(i===j?0:y*(A[i][j]-3)),0));
  if(cap.some(x=>x<0))continue;
  profiles.push({g,f,q:[p,q,r],cap});
 }
}
const V=[3,4,5,6], output=[];
function algebra(q){
 const a=198,[b,c,d]=q.map(i=>63*i-243),D=a**3+2*b*c*d-a*(b*b+c*c+d*d);
 if(D<=0)throw Error("nonpositive principal determinant");
 const M=[[a*a-d*d,c*d-a*b,b*d-a*c],[c*d-a*b,a*a-c*c,b*c-a*d],[b*d-a*c,b*c-a*d,a*a-b*b]];
 const mv=x=>M.map(row=>row.reduce((a,v,i)=>a+v*x[i],0));
 const dot=(a,b)=>a.reduce((x,v,i)=>x+v*b[i],0);
 const types=[];
 for(const q of V)for(const r of V)for(const s of V){
  const v=[q,r,s].map(m=>63*m-240), test=184*D-dot(v,mv(v));
  if(test>=0)types.push({m:[q,r,s],v,adj:mv(v),test});
 }
 const compat=types.map((x)=>types.map(y=>[false,true].map(eq=>V.some(m=>{
  const value=(63*m-(eq?257:236))*D-dot(x.v,y.adj);
  return BigInt(value)**2n===BigInt(x.test)*BigInt(y.test);
 }))));
 return {types,compat};
}
const qs=new Map();
for(const z of profiles){
 const t=z.q.join(",");
 if(!qs.has(t))qs.set(t,algebra(z.q));
 const {types,compat}=qs.get(t);
 for(const eta of [0,1]){
  const need=44-2*z.f-eta;
  if(need<1)continue;
  const valid=types.flatMap(({m},id)=>m.every((v,i)=>v-3<=z.cap[i])?[id]:[]);
  const coord=Array(4).fill(3), masks=coord.flatMap((_,i)=> valid.map(id=>({i,id,c:types[id].m.map(m=>m-3)})));
  function search(A,need,B){
   if(need<=0)return true;
   const offsets=new Set(A.map(a=>a.i));if([...offsets].reduce((a,i)=>a+coord[i],0)<need)return false;
   for(let j=0;j<A.length;j++){
    const x=A[j], hi=Math.min(need,coord[x.i],...x.c.map((v,i)=>v?Math.floor(B[i]/v):Infinity));
    const sub=A.slice(j+1).filter(y=>compat[x.id][y.id][Number(x.i===y.i)]);
    for(let n=1;n<=hi;n++){
     coord[x.i]-=n;
     const ok=search(sub,need-n,B.map((b,i)=>b-n*x.c[i]));
     coord[x.i]+=n;
     if(ok)return true;
    }
   }
   return false;
  }
  if(search(masks,need,z.cap))output.push({...z,eta,need,valid});
 }
}
return {output,table:[...qs].map(([q,{types,compat}])=>[q,types.length,compat.flat(1).filter(a=>a[0]).length,compat.flat(1).filter(a=>a[1]).length])};
})());

}

function iso(console,surplus){
function maximize(A,b,c){
 const eps=1e-8,m=b.length,n=c.length;
 const T=Array.from({length:m+2},()=>new Float64Array(n+2)), B=Array(m), N=Array(n+1);
 for(let i=0;i<m;i++){
  for(let j=0;j<n;j++)T[i][j]=A[i][j];
  B[i]=n+i;T[i][n]=-1;T[i][n+1]=b[i];
 }
 for(let j=0;j<n;j++){N[j]=j;T[m][j]=-c[j];}
 N[n]=-1;T[m+1][n]=1;
 function pivot(r,s){
  const inv=1/T[r][s];
  for(let i=0;i<m+2;i++)if(i!==r&&Math.abs(T[i][s])>eps){
   const a=T[i][s]*inv;
   for(let j=0;j<n+2;j++)if(j!==s)T[i][j]-=T[r][j]*a;
   T[i][s]=-a;
  }
  for(let j=0;j<n+2;j++)if(j!==s)T[r][j]*=inv;
  T[r][s]=inv;
  [B[r],N[s]]=[N[s],B[r]];
 }
 function run(phase){
  const x=phase===1?m+1:m;
  for(let z=0;z<1200;z++){
   let s=-1,r=-1;
   for(let j=0;j<=n;j++)if((phase===1||N[j]>=0)&&
    (s<0||T[x][j]<T[x][s]-eps||Math.abs(T[x][j]-T[x][s])<=eps&&N[j]<N[s]))s=j;
   if(T[x][s]>=-eps)return 1;
   for(let i=0;i<m;i++)if(T[i][s]>eps){
    if(r<0)r=i;else{
     const a=T[i][n+1]/T[i][s],b=T[r][n+1]/T[r][s];
     if(a<b-eps||Math.abs(a-b)<=eps&&B[i]<B[r])r=i;
    }
   }
   if(r<0)return 0;
   pivot(r,s);
  }
  throw Error("iteration cap");
 }
 let r=0;for(let i=1;i<m;i++)if(T[i][n+1]<T[r][n+1])r=i;
 if(T[r][n+1]<-eps){
  pivot(r,n);
  if(!run(1)||Math.abs(T[m+1][n+1])>eps){
   const dual=Array.from({length:m},()=>0);
   for(let j=0;j<=n;j++)if(N[j]>=n)dual[N[j]-n]=T[m+1][j];
   return {dual,art:T[m+1][n+1]};
  }
  const idx=B.indexOf(-1);
  if(idx>=0){
   let j=0;for(let k=1;k<=n;k++)if(T[idx][k]<T[idx][j]-eps)j=k;
   if(Math.abs(T[idx][j])>eps)pivot(idx,j);
  }
 }
 if(!run(2))return Infinity;
 const solution=Array(n).fill(0);
 for(let i=0;i<m;i++)if(B[i]<n)solution[B[i]]=T[i][n+1];
 return {value:T[m][n+1],solution};
}


const FULL = (1 << 13) - 1;
const size = Array.from({length: FULL + 1}, (_, mask) => {
  let count = 0;
  while (mask) {
    mask &= mask - 1;
    count++;
  }
  return count;
});
const masksOf = n => size.flatMap((weight, mask) => weight === n ? [mask] : []);
const six = masksOf(6), seven = masksOf(7), eight = masksOf(8);


function check(surplus,g,twins) {
const singletonStart = twins;
const need=twins+g.length, deficit=g.map(row=>3-row.reduce((a,b)=>a+b,0)), extra=deficit.reduce((a,b)=>a+b,surplus);
const floor=34-2*surplus-deficit.reduce((a,b)=>a+b,0), minR=4;
const larger = [...(deficit.some(v=>v>0)?seven:[]),...Array.from({length:surplus},(_,i)=>masksOf(8+i)).flat()];
const denom=floor+surplus-12;
const minColumns=denom<=0?0:Math.max(0,13-(floor>=21?0:floor===20?1:Math.floor(3*(8+surplus)/denom)));
const columns = Array.from({length:13},(_,i)=>1<<i);
let leaves=0, candidates=0, coarse=0, profiles=0, survivors=0;
function compatible(a,b,low,chosen) {
  return size[a&b]>=3 && low.every(r=>r&a&b) && chosen.every(r=>r&a&b);
}
function fits(chosen,low,exceptional,g) {
  const left=columns.map(bit=>22-low.reduce((n,r,i)=>n+((r&bit)?(i>=singletonStart?1:2):0),0)-
    exceptional.filter(r=>r&bit).length);
  const coverage=chosen.map((_,i)=>columns.map(bit=>chosen.slice(i+1).filter(x=>x&bit).length));
  const singletons=low.slice(singletonStart);
  const budget=singletons.map((s,i)=>deficit[i]-exceptional.reduce((n,r)=>n+size[r&s]-3,0));
  function visit(i,balance) {
    if(balance.some(n=>n<0))return false;
    if(i===chosen.length)return balance.every(n=>n===0)&&left.every(x=>x===0);
    let lo=1,hi=7;
    for(let j=0;j<13;j++){
      const count=coverage[i][j];
      if(chosen[i]&columns[j]){
        lo=Math.max(lo,left[j]-7*count);
        hi=Math.min(hi,left[j]-count);
      }else if(left[j]<count||left[j]>7*count)return false;
    }
    for(let q=lo;q<=hi;q++){
      for(let j=0;j<13;j++)if(chosen[i]&columns[j])left[j]-=q;
      const ok=visit(i+1,balance.map((n,j)=>n-q*(size[chosen[i]&singletons[j]]-3)));
      for(let j=0;j<13;j++)if(chosen[i]&columns[j])left[j]+=q;
      if(ok)return true;
    }
    return false;
  }
  return visit(0,budget);
}
function completeHigh(chosen,low,available,larger){
  if(chosen.length+available.length<minR)return;
  if(chosen.length>=minR&&size[chosen.reduce((a,b)=>a|b,0)]>=minColumns){
    candidates++;
    if(columns.every(bit=>low.reduce((n,r,i)=>n+((r&bit)?(i>=singletonStart?1:2):0),0)+
        7*chosen.filter(r=>r&bit).length+extra>=22)){
      coarse++;
      const singleton=low.slice(singletonStart);
      const pool=larger.filter(h=>(size[h]>7||singleton.some(r=>size[r&h]>3)));
      const hits=columns.map(b=>chosen.filter(r=>r&b).length);
      const room=columns.map(b=>22-low.reduce((n,r,i)=>n+((r&b)?(i<singletonStart?2:1):0),0));
      function run(selection,pool,remaining,budget,space) {
        if(space.some((v,j)=>v<hits[j]||v>7*hits[j]+remaining+budget.reduce((a,b)=>a+b,0)))return;
        if(remaining===0&&budget.every(x=>x===0)){
          profiles++;
          if(fits(chosen,low,selection,g)){survivors++;console.log({chosen,low,selection});}
          return;
        }
        for(let i=0;i<pool.length;i++){
          const a=pool[i], excess=size[a]-7, charge=singleton.map(r=>size[r&a]-3);
          if(excess>remaining||charge.some((c,j)=>c>budget[j]))continue;
          const next=pool.slice(i).filter(b=>compatible(a,b,low,[...chosen,...selection]));
          run([...selection,a],next,remaining-excess,budget.map((v,j)=>v-charge[j]),space.map((v,j)=>v-Number(Boolean(columns[j]&a))));
        }
      }
      run([],pool,surplus,deficit,room);
    }
  }
  for(let i=0;i<available.length;i++){
    const a=available[i];
    const next=available.slice(i+1).filter(b=>compatible(a,b,low,chosen));
    const ample=larger.filter(b=>compatible(a,b,low,chosen));
    if(extra>0&&!ample.length)continue;
    completeHigh([...chosen,a],low,next,ample);
  }
}
function fast(H,L){
 const cap=columns.map(b=>22-L.reduce((s,r,i)=>s+(r&b?(i<twins?2:1):0),0));
 const regular=H.map(h=>size[h]===7&&L.every(r=>size[r&h]===3));
 if(regular.filter(Boolean).length<4)return;
 const charge=H.map((h,i)=>{if(regular[i]||size[h]!==7)return -1;const hit=L.slice(twins).map(r=>size[h&r]-3);return hit.reduce((a,b)=>a+b,0)===1?hit.indexOf(1):-1;});
 const leftover=[...cap,...deficit,surplus,34-surplus];
 const C=H.map(h=>[...columns.flatMap((b,j)=>h&b?[[j,1]]:[]),...L.slice(twins).flatMap((r,i)=>size[h&r]>3?[[13+i,size[h&r]-3]]:[]),...(size[h]>7?[[13+deficit.length,size[h]-7]]:[]),[14+deficit.length,1]]);
 const W=H.map(h=>size[h]-3);
 const remain=H.map(h=>22*size[h]-126);
 const E=H.map(a=>H.map(b=>size[a&b]-3));
 let nodes=0;
 const coeff=leftover.map((_,j)=>H.map((h,i)=>C[i].find(([k])=>k===j)?.[1]??0));
 const objective=H.map(()=>0);
 function contradiction(p,B,rc){
    const cols=p.map(x=>x[0]);
    const A=[],b=[];
    for(let k=0;k<leftover.length;k++){
      const row=cols.map(i=>coeff[k][i]);
      A.push(row,row.map(x=>-x));b.push(leftover[k],-leftover[k]);
    }
    A.push(cols.map(i=>regular[i]?-1:0));b.push(rc-16);
    for(const j of B){A.push(cols.map(i=>E[i][j]));b.push(remain[j]);}
    for(let k=0;k<cols.length;k++){const row=cols.map((_,u)=>Number(k===u));A.push(row);b.push(p[k][1]);}
    const r=maximize(A,b,cols.map(i=>objective[i]));
    if(!r.dual)return false;
    for(let d=1;d<=500;d++){
      const z=r.dual.map(x=>Math.round(x*d));
      if(z.some((v,j)=>v<0||!Number.isSafeInteger(v)||Math.abs(v-r.dual[j]*d)>1e-5))continue;
      const y=z.map(BigInt);
      if(y.reduce((n,v,j)=>n+v*BigInt(b[j]),0n)>=0n)continue;
      if(cols.every((_,k)=>y.reduce((n,v,j)=>n+v*BigInt(A[j][k]),0n)>=0n))return true;
    }
    return false;
 }
 function visit(A,B,rc=0,rd=0,cm=0){
  nodes++;
  if(size[cm]>4)return false;
  if(rc+leftover.at(-1)<16||rd+A.filter(i=>regular[i]).length<4)return false;
  if(leftover.every(x=>x===0)){survivors++;console.log({L,B,H});return true;}
  const p=[];const sum=leftover.map(()=>0), sizeK=leftover.map(()=>0);
  for(const i of A){
   if(charge[i]>=0&&size[cm]===4&&!(cm&(1<<charge[i])))continue;
   let b=Math.floor(remain[i]/W[i]);
   for(const [j,v] of C[i])b=Math.min(b,Math.floor(leftover[j]/v));
   for(const j of B)if(E[i][j]>0)b=Math.min(b,Math.floor(remain[j]/E[i][j]));
   if(b<=0)continue;
   p.push([i,b]);for(const [j,v] of C[i]){sum[j]+=b*v;sizeK[j]++;}
  }
  let best=-1;
  for(let j=0;j<leftover.length;j++)if(leftover[j]>0){
   if(sum[j]<leftover[j])return false;
   if(best<0||sizeK[j]<sizeK[best]||sizeK[j]===sizeK[best]&&sum[j]-leftover[j]<sum[best]-leftover[best])best=j;
  }
  if(nodes%1===0&&contradiction(p,B,rc))return false;
  const pool=p.filter(([i])=>C[i].some(([j])=>j===best));
  const [i,max]=pool.sort((a,b)=>b[1]-a[1])[0], v=C[i].find(([j])=>j===best)[1];
  const rest=p.map(x=>x[0]).filter(j=>j!==i), next=rest.filter(j=>compatible(H[i],H[j],L,B.map(q=>H[q])));
  if(p.filter(([i])=>regular[i]).reduce((a,[_,b])=>a+b,rc)<16)return false;
  const floor=Math.max(0,max-Math.floor((sum[best]-leftover[best])/v));
  for(let q=max;q>=floor;q--){
   for(const [j,v] of C[i])leftover[j]-=q*v;
   if(q){remain[i]-=q*W[i];for(const j of next)remain[j]-=q*E[i][j];for(const j of B)remain[j]-=q*E[i][j];}
   const ok=visit(q?next:rest,q?[...B,i]:B,rc+(regular[i]?q:0),rd+Number(regular[i]&&q>0),cm|((q&&charge[i]>=0)?1<<charge[i]:0));
   if(q){remain[i]+=q*W[i];for(const j of next)remain[j]+=q*E[i][j];for(const j of B)remain[j]+=q*E[i][j];}
   for(const [j,v] of C[i])leftover[j]+=q*v;
   if(ok)return true;
  }
  return false;
 }
 visit(H.map((_,i)=>i),[]);profiles+=nodes;
}
function addLow(low,groups,available,high,large){
  if(low.length===need){leaves++;if(leaves%50===0)console.error({leaves,profiles,survivors});fast([...high,...large.filter(x=>!high.includes(x))],low);return;}
  for(const x of available){
    if(groups.some(g=>{const no=g&~x,yes=g&x;return no&&yes>=2*(no&-no);}))continue;
    const trip=h=>low.every(r=>r&x&h);
    const nextHigh=high.filter(h=>size[x&h]===3&&trip(h));
    if(nextHigh.length<minR||(size[nextHigh.reduce((a,b)=>a|b,0)]<minColumns))continue;
    const d=low.length<singletonStart?0:deficit[low.length-singletonStart];
    const ample=large.filter(h=>size[x&h]>=3&&size[x&h]<=3+d&&trip(h));
    if(extra>0&&!ample.length)continue;
    const next=(low.length<singletonStart?available:six).filter(y=>(g.some(row=>row.some(Boolean))||low.length<singletonStart||y>x)&&[...low,x].every((z,i)=>size[y&z]===3+(i<singletonStart?0:(g[i-singletonStart][low.length+1-singletonStart]??0))&&[...low,x].slice(0,i).every(q=>q&y&z)));
    if(low.length<singletonStart-1&&next.length<singletonStart-1-low.length)continue;
    addLow([...low,x],groups.flatMap(g=>[g&x,g&~x].filter(Boolean)),next,nextHigh,ample);
  }
}
addLow([],[FULL],six,seven,larger);
return {surplus,leaves,candidates,coarse,profiles,survivors};
}


const twins=surplus;
const g=Array.from({length:8-surplus},()=>Array(8-surplus).fill(0));
console.log(check(surplus,g,twins));

}

/*
# High-corank low graph screens at 42 points

The notation is from (see accompanying argument). Corank u has c=u+η−5 zero-deficit bipartite components and at most 18−2u−η vertices after allotting two to each. At u=7, 8, or 9 this leaves at most four vertices, so non-twin components can be one four-vertex component, two four-vertex components, or one six-vertex component. The remainder has weighted degree at most three and contains no further zero-deficit bipartite components. The code enumerates these actual graphs up to isomorphism and then their weight-six low masks and compatible regular masks.

A same-support degree-seven class of size seven has no outgoing excess at k=22. Each other class must meet it in exactly three blocks and can have at most five points, by the capacity of those three blocks. Thus when more than one support class is required, the regular floor f needs at least ceil(f/6) classes. Every block needs a regular high when the floor is at least 21, since at most 21 outside points then remain.

The completed low screens show these profile counts, as (u, η, total low graphs, graphs with compatible low masks):
[[9,0,1,1],[8,2,1,1],[8,1,1,1],[8,0,4,4],[7,4,1,1],[7,3,1,1],[7,2,4,4],[7,1,8,7],[7,0,28,26]].
The exact stage checks capacities, triple intersections, larger/nonregular masks and low deficits.



Parent independent review: all ordinary runs for coranks 7–8 matched the retained profile counts and returned zero. For corank 9, η=0 and four low twins, all highs are regular. The direct capacity DFS below verifies 17 canonical low lists and 14,399,040 support-weight recursion nodes with zero survivors. It tightens only necessary pair-excess bounds: a regular mask with multiplicity g costs 4g against its adjusted budget 28; other support classes with intersection j charge g(j−3). Triples involving different support types still require nonempty intersections. It picks a column with few remaining types and keeps all occupancies bounded by capacity and pair excess.



*/

function highExact(console,wantedCorank,wantedSurplus){


const FULL = (1 << 13) - 1;
const size = Array.from({length: FULL + 1}, (_, mask) => {
  let count = 0;
  while (mask) {
    mask &= mask - 1;
    count++;
  }
  return count;
});
const masksOf = n => size.flatMap((weight, mask) => weight === n ? [mask] : []);
const six = masksOf(6), seven = masksOf(7), eight = masksOf(8);


function check(surplus,g,twins) {
const singletonStart = twins;
const need=twins+g.length, deficit=g.map(row=>3-row.reduce((a,b)=>a+b,0)), extra=deficit.reduce((a,b)=>a+b,surplus);
const floor=34-2*surplus-deficit.reduce((a,b)=>a+b,0), minR=(floor<=7?1:Math.ceil(floor/6));
const larger = [...(deficit.some(v=>v>0)?seven:[]),...Array.from({length:surplus},(_,i)=>masksOf(8+i)).flat()];
const columns = Array.from({length:13},(_,i)=>1<<i);
let leaves=0, candidates=0, coarse=0, profiles=0, survivors=0;
function compatible(a,b,low,chosen) {
  return size[a&b]>=3 && low.every(r=>r&a&b) && chosen.every(r=>r&a&b);
}
function fits(chosen,low,exceptional,g) {
  const left=columns.map(bit=>22-low.reduce((n,r,i)=>n+((r&bit)?(i>=singletonStart?1:2):0),0)-
    exceptional.filter(r=>r&bit).length);
  const coverage=chosen.map((_,i)=>columns.map(bit=>chosen.slice(i+1).filter(x=>x&bit).length));
  const singletons=low.slice(singletonStart);
  const budget=singletons.map((s,i)=>deficit[i]-exceptional.reduce((n,r)=>n+size[r&s]-3,0));
  function visit(i,balance) {
    if(balance.some(n=>n<0))return false;
    if(i===chosen.length)return balance.every(n=>n===0)&&left.every(x=>x===0);
    let lo=1,hi=7;
    for(let j=0;j<13;j++){
      const count=coverage[i][j];
      if(chosen[i]&columns[j]){
        lo=Math.max(lo,left[j]-7*count);
        hi=Math.min(hi,left[j]-count);
      }else if(left[j]<count||left[j]>7*count)return false;
    }
    for(let q=lo;q<=hi;q++){
      for(let j=0;j<13;j++)if(chosen[i]&columns[j])left[j]-=q;
      const ok=visit(i+1,balance.map((n,j)=>n-q*(size[chosen[i]&singletons[j]]-3)));
      for(let j=0;j<13;j++)if(chosen[i]&columns[j])left[j]+=q;
      if(ok)return true;
    }
    return false;
  }
  return visit(0,budget);
}
function completeHigh(chosen,low,available,larger){
  if(chosen.length+available.length<minR)return;
  if(chosen.length>=minR){
    candidates++;
    if(columns.every(bit=>low.reduce((n,r,i)=>n+((r&bit)?(i>=singletonStart?1:2):0),0)+
        7*chosen.filter(r=>r&bit).length+extra>=22)){
      coarse++;
      const singleton=low.slice(singletonStart);
      const pool=larger.filter(h=>(size[h]>7||singleton.some(r=>size[r&h]>3)));
      const hits=columns.map(b=>chosen.filter(r=>r&b).length);
      const room=columns.map(b=>22-low.reduce((n,r,i)=>n+((r&b)?(i<singletonStart?2:1):0),0));
      function run(selection,pool,remaining,budget,space) {
        if(space.some((v,j)=>v<hits[j]||v>7*hits[j]+remaining+budget.reduce((a,b)=>a+b,0)))return;
        if(remaining===0&&budget.every(x=>x===0)){
          profiles++;
          if(fits(chosen,low,selection,g)){survivors++;console.log({chosen,low,selection});}
          return;
        }
        for(let i=0;i<pool.length;i++){
          const a=pool[i], excess=size[a]-7, charge=singleton.map(r=>size[r&a]-3);
          if(excess>remaining||charge.some((c,j)=>c>budget[j]))continue;
          const next=pool.slice(i).filter(b=>compatible(a,b,low,[...chosen,...selection]));
          run([...selection,a],next,remaining-excess,budget.map((v,j)=>v-charge[j]),space.map((v,j)=>v-Number(Boolean(columns[j]&a))));
        }
      }
      run([],pool,surplus,deficit,room);
    }
  }
  for(let i=0;i<available.length;i++){
    const a=available[i];
    const next=available.slice(i+1).filter(b=>compatible(a,b,low,chosen));
    const ample=larger.filter(b=>compatible(a,b,low,chosen));
    if(extra>0&&!ample.length)continue;
    completeHigh([...chosen,a],low,next,ample);
  }
}
function addLow(low,groups,available,high,large){
  if(low.length===need){leaves++;completeHigh([],low,high,large);return;}
  for(const x of available){
    if(groups.some(g=>{const no=g&~x,yes=g&x;return no&&yes>=2*(no&-no);}))continue;
    const trip=h=>low.every(r=>r&x&h);
    const nextHigh=high.filter(h=>size[x&h]===3&&trip(h));
    if(nextHigh.length<minR||(floor>=21&&nextHigh.reduce((a,b)=>a|b,0)!==FULL))continue;
    const d=low.length<singletonStart?0:deficit[low.length-singletonStart];
    const ample=large.filter(h=>size[x&h]>=3&&size[x&h]<=3+d&&trip(h));
    if(extra>0&&!ample.length)continue;
    const next=(low.length<singletonStart?available:six).filter(y=>[...low,x].every((z,i)=>size[y&z]===3+(i<singletonStart?0:(g[i-singletonStart][low.length+1-singletonStart]??0))&&[...low,x].slice(0,i).every(q=>q&y&z)));
    if(low.length<singletonStart-1&&next.length<singletonStart-1-low.length)continue;
    addLow([...low,x],groups.flatMap(g=>[g&x,g&~x].filter(Boolean)),next,nextHigh,ample);
  }
}
addLow([],[FULL],six,seven,larger);
return {surplus,leaves,candidates,coarse,profiles,survivors};
}

const W=size;const four=[[0,0,1,2],[0,0,2,1],[1,2,0,0],[2,1,0,0]];
const orders=n=>n<=1?[[0].slice(0,n)]:orders(n-1).flatMap(x=>Array.from({length:n},(_,i)=>[...x.slice(0,i),n-1,...x.slice(i)]));
function canonical(a) {
  const perms=orders(a.length);return perms.map(p=>p.map(i=>p.map(j=>a[i][j]).join('')).join('')).sort()[0];
}
function lift(twins,parts) {
 let n=twins+parts.reduce((s,a)=>s+a.length,0), offset=twins;
 const a=Array.from({length:n},()=>Array(n).fill(0));
 for(const m of parts){m.forEach((row,i)=>row.forEach((x,j)=>a[i+offset][j+offset]=x));offset+=m.length;}
 return a;
}
function lowProfile(twins,parts,floor){
 const a=lift(twins,parts), need=a.length, minHigh=(floor<=7?1:Math.ceil(floor/6));
 let calls=0, first=null;
 function visit(rows, groups, available,high) {
  calls++;
  if(rows.length===need){first=rows;return true;}
  for(const x of available){
   if(groups.some(g=>{const no=g&~x,yes=g&x;return no&&yes>=2*(no&-no);}))continue;
   const hi=high.filter(h=>W[x&h]===3&&rows.every(y=>x&h&y));
   if(hi.length<minHigh||(floor>=21&&hi.reduce((s,h)=>s|h,0)!==8191))continue;
   const list=[...rows,x], next=list.length;
   if(next===need){first=list;return true;}
   const candidates=(rows.length<twins?available:six).filter(y=>list.every((z,j)=>
     W[z&y]===3+a[j][next]&&list.slice(0,j).every(h=>h&y&z)));
   if(rows.length<twins-1&&candidates.length<need-next)continue;
   if(visit(list,groups.flatMap(g=>[g&x,g&~x].filter(Boolean)),candidates,hi))return true;
  }
  return false;
 }
 const feasible=visit([],[8191],six,seven);
 return {twins,parts,minHigh,feasible,calls,first};
}
function sixComponents(){
 const found={}, rowTypes=[];
 for(let a=0;a<=2;a++)for(let b=0;b<=2;b++)for(let c=0;c<=2;c++)if(a+b+c===3)rowTypes.push([a,b,c]);
 const perms=orders(3);
 for(const a of rowTypes)for(const b of rowTypes)for(const c of rowTypes){
  const m=[a,b,c];
  if(a.some((_,i)=>a[i]+b[i]+c[i]!==3))continue;
  const key=perms.flatMap(p=>perms.map(q=>p.map(i=>q.map(j=>m[i][j]).join('')).join(''))).sort()[0];
  const n=Array.from({length:6},(_,i)=>Array.from({length:6},(_,j)=>
    i<3&&j>=3?m[i][j-3]:j<3&&i>=3?m[j][i-3]:0));
  if(!found[key])found[key]=n;
 }
 return Object.values(found);
}
function residualFour(){
 const out={}, pairs=[[0,1],[0,2],[0,3],[1,2],[1,3],[2,3]];
 function add(a,i,e){
  if(i===pairs.length){
   const deg=a.map(row=>row.reduce((s,w)=>s+w,0));
   // A four-point zero-deficit bipartite component would increase nullity.
   if(deg.every(d=>d===3)&&orders(4).some(p=>a[p[0]][p[1]]===0&&a[p[2]][p[3]]===0))return;
   const key=canonical(a);if(!out[key])out[key]={m:a.map(r=>[...r]),e};return;
  }
  const [j,k]=pairs[i];
  for(let n=0;n<=2;n++){
   if(a[j].reduce((s,w)=>s+w,0)+n>3||a[k].reduce((s,w)=>s+w,0)+n>3)continue;
   a[j][k]=a[k][j]=n;add(a,i+1,e+n);
   a[j][k]=a[k][j]=0;
  }
 }
 add(Array.from({length:4},()=>Array(4).fill(0)),0,0);
 return Object.values(out);
}

function residual(n){
 const out={},pairs=[];
 for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)pairs.push([i,j]);
 function visit(a,i,deg,e){
  if(i===pairs.length){
   const seen=new Set();
   for(let v=0;v<n;v++)if(!seen.has(v)){
    const queue=[v],color=new Map([[v,0]]);seen.add(v);let bip=true;
    for(let z=0;z<queue.length;z++){const x=queue[z];for(let y=0;y<n;y++)if(a[x][y]){
     if(!color.has(y)){color.set(y,1-color.get(x));seen.add(y);queue.push(y);}
     else if(color.get(y)===color.get(x))bip=false;
    }}
    if(bip&&queue.every(x=>deg[x]===3))return;
   }
   const key=canonical(a);if(!out[key])out[key]={m:a.map(r=>[...r]),e};return;
  }
  const [j,k]=pairs[i];for(let w=0;w<=Math.min(2,3-deg[j],3-deg[k]);w++){
   a[j][k]=a[k][j]=w;deg[j]+=w;deg[k]+=w;visit(a,i+1,deg,e+w);deg[j]-=w;deg[k]-=w;
  }
 }
 if(n===0)return [{m:[],e:0}];
 visit(Array.from({length:n},()=>Array(n).fill(0)),0,Array(n).fill(0),0);return Object.values(out);
}


function scan(u,eta){
 const c=u+eta-5, n=18-2*u-eta;
 let total=0;
 const candidates=[];
 const shapes=[[c,[],n],...(n>=2?[[c-1,[four],n-2]]:[]),
 ...(n>=4?[[c-2,[four,four],n-4],...sixComponents().map(a=>[c-1,[a],n-4])]:[])];
 for(const [twins,shape,rem] of shapes){
  for(const {m,e} of residual(rem)){
   const floor=34-2*eta-3*rem+2*e;
   const state=lowProfile(twins,[...shape,m],floor);total++;
   if(state.feasible)candidates.push({twins,shape,m,floor});
  }
 }
 return {total,candidates};
}


const exact=true;
for(const u of [9,8,7]){
 if(Number.isFinite(wantedCorank)&&u!==wantedCorank)continue;
 for(let eta=18-2*u;eta>=0;eta--){
  if(Number.isFinite(wantedSurplus)&&eta!==wantedSurplus)continue;
  const {total,candidates}=scan(u,eta);
  console.log({u,eta,total,profiles:candidates.length});
  if(!exact)continue;
  for(const x of candidates)console.log({u,eta,...x,...check(eta,lift(0,[...x.shape,x.m]),x.twins)});
 }
}

}

function high9(console){


const FULL = (1 << 13) - 1;
const size = Array.from({length: FULL + 1}, (_, mask) => {
  let count = 0;
  while (mask) {
    mask &= mask - 1;
    count++;
  }
  return count;
});
const masksOf = n => size.flatMap((weight, mask) => weight === n ? [mask] : []);
const six = masksOf(6), seven = masksOf(7), eight = masksOf(8);


function check(surplus,g,twins) {
const singletonStart = twins;
const need=twins+g.length, deficit=g.map(row=>3-row.reduce((a,b)=>a+b,0)), extra=deficit.reduce((a,b)=>a+b,surplus);
const floor=34-2*surplus-deficit.reduce((a,b)=>a+b,0), minR=(floor<=7?1:Math.ceil(floor/6));
const larger = [...(deficit.some(v=>v>0)?seven:[]),...Array.from({length:surplus},(_,i)=>masksOf(8+i)).flat()];
const columns = Array.from({length:13},(_,i)=>1<<i);
let leaves=0, candidates=0, coarse=0, profiles=0, survivors=0;
function compatible(a,b,low,chosen) {
  return size[a&b]>=3 && low.every(r=>r&a&b) && chosen.every(r=>r&a&b);
}
function fits(chosen,low,exceptional,g) {
  const left=columns.map(bit=>22-low.reduce((n,r,i)=>n+((r&bit)?(i>=singletonStart?1:2):0),0)-
    exceptional.filter(r=>r&bit).length);
  const coverage=chosen.map((_,i)=>columns.map(bit=>chosen.slice(i+1).filter(x=>x&bit).length));
  const singletons=low.slice(singletonStart);
  const budget=singletons.map((s,i)=>deficit[i]-exceptional.reduce((n,r)=>n+size[r&s]-3,0));
  function visit(i,balance) {
    if(balance.some(n=>n<0))return false;
    if(i===chosen.length)return balance.every(n=>n===0)&&left.every(x=>x===0);
    let lo=1,hi=7;
    for(let j=0;j<13;j++){
      const count=coverage[i][j];
      if(chosen[i]&columns[j]){
        lo=Math.max(lo,left[j]-7*count);
        hi=Math.min(hi,left[j]-count);
      }else if(left[j]<count||left[j]>7*count)return false;
    }
    for(let q=lo;q<=hi;q++){
      for(let j=0;j<13;j++)if(chosen[i]&columns[j])left[j]-=q;
      const ok=visit(i+1,balance.map((n,j)=>n-q*(size[chosen[i]&singletons[j]]-3)));
      for(let j=0;j<13;j++)if(chosen[i]&columns[j])left[j]+=q;
      if(ok)return true;
    }
    return false;
  }
  return visit(0,budget);
}
function completeHigh(chosen,low,available,larger){
  if(chosen.length+available.length<minR)return;
  if(chosen.length>=minR){
    candidates++;
    if(columns.every(bit=>low.reduce((n,r,i)=>n+((r&bit)?(i>=singletonStart?1:2):0),0)+
        7*chosen.filter(r=>r&bit).length+extra>=22)){
      coarse++;
      const singleton=low.slice(singletonStart);
      const pool=larger.filter(h=>(size[h]>7||singleton.some(r=>size[r&h]>3)));
      const hits=columns.map(b=>chosen.filter(r=>r&b).length);
      const room=columns.map(b=>22-low.reduce((n,r,i)=>n+((r&b)?(i<singletonStart?2:1):0),0));
      function run(selection,pool,remaining,budget,space) {
        if(space.some((v,j)=>v<hits[j]||v>7*hits[j]+remaining+budget.reduce((a,b)=>a+b,0)))return;
        if(remaining===0&&budget.every(x=>x===0)){
          profiles++;
          if(fits(chosen,low,selection,g)){survivors++;console.log({chosen,low,selection});}
          return;
        }
        for(let i=0;i<pool.length;i++){
          const a=pool[i], excess=size[a]-7, charge=singleton.map(r=>size[r&a]-3);
          if(excess>remaining||charge.some((c,j)=>c>budget[j]))continue;
          const next=pool.slice(i).filter(b=>compatible(a,b,low,[...chosen,...selection]));
          run([...selection,a],next,remaining-excess,budget.map((v,j)=>v-charge[j]),space.map((v,j)=>v-Number(Boolean(columns[j]&a))));
        }
      }
      run([],pool,surplus,deficit,room);
    }
  }
  for(let i=0;i<available.length;i++){
    const a=available[i];
    const next=available.slice(i+1).filter(b=>compatible(a,b,low,chosen));
    const ample=larger.filter(b=>compatible(a,b,low,chosen));
    if(extra>0&&!ample.length)continue;
    completeHigh([...chosen,a],low,next,ample);
  }
}
function fast(H,low){
 const left=columns.map(b=>22-low.reduce((s,r)=>s+2*Number(Boolean(r&b)),0));
 const masks=H, k=H.length, idx=H.map((_,i)=>i), counts=new Int8Array(k);
 const pc=H.map(a=>H.map(b=>size[a&b]-3));
 const remain=H.map(()=>28);
 const cols=H.map(h=>columns.flatMap((b,j)=>h&b?[j]:[]));
 let nodes=0;
 function visit(pool,chosen){
  nodes++;
  if(left.every(v=>v===0)){survivors++;console.log({low,H,counts:Array.from(counts)});return true;}
  const Q=[];
  for(const i of pool){
   let q=Math.min(7,remain[i]>>2,...cols[i].map(j=>left[j]));
   for(const j of chosen)if(pc[i][j]>0)q=Math.min(q,Math.floor(remain[j]/pc[i][j]));
   if(q>0)Q.push([i,q]);
  }
  let best=-1,n=1e9,s=1e9;
  for(let j=0;j<13;j++)if(left[j]>0){
    let total=0,ct=0;
    for(const [i,m] of Q)if(masks[i]&(1<<j)){total+=m;ct++;}
    if(total<left[j])return false;
    if(ct<n||ct===n&&total-left[j]<s){best=j;n=ct;s=total-left[j];}
  }
  const [i,max]=Q.filter(([a])=>masks[a]&(1<<best)).sort((a,b)=>b[1]-a[1])[0];
  const rest=Q.map(([j])=>j).filter(j=>j!==i), h=masks[i];
  for(let a=max;a>=Math.max(0,max-s);a--){
   counts[i]=a;for(const j of cols[i])left[j]-=a;
   if(a){remain[i]-=4*a;for(const j of rest)remain[j]-=a*pc[i][j];for(const j of chosen)remain[j]-=a*pc[i][j];}
   const P=a?rest.filter(j=>compatible(masks[j],h,low,chosen.map(k=>masks[k]))):rest;
   const ok=visit(P,a?[...chosen,i]:chosen);
   if(a){remain[i]+=4*a;for(const j of rest)remain[j]+=a*pc[i][j];for(const j of chosen)remain[j]+=a*pc[i][j];}
   for(const j of cols[i])left[j]+=a;counts[i]=0;
   if(ok)return true;
  }
  return false;
 }
 visit(idx,[]);profiles+=nodes;
}
function addLow(low,groups,available,high,large){
  if(low.length===need){leaves++;fast(high,low);return;}
  for(const x of available){
    if(groups.some(g=>{const no=g&~x,yes=g&x;return no&&yes>=2*(no&-no);}))continue;
    const trip=h=>low.every(r=>r&x&h);
    const nextHigh=high.filter(h=>size[x&h]===3&&trip(h));
    if(nextHigh.length<minR||(floor>=21&&nextHigh.reduce((a,b)=>a|b,0)!==FULL))continue;
    const d=low.length<singletonStart?0:deficit[low.length-singletonStart];
    const ample=large.filter(h=>size[x&h]>=3&&size[x&h]<=3+d&&trip(h));
    if(extra>0&&!ample.length)continue;
    const next=(low.length<singletonStart?available:six).filter(y=>[...low,x].every((z,i)=>size[y&z]===3+(i<singletonStart?0:(g[i-singletonStart][low.length+1-singletonStart]??0))&&[...low,x].slice(0,i).every(q=>q&y&z)));
    if(low.length<singletonStart-1&&next.length<singletonStart-1-low.length)continue;
    addLow([...low,x],groups.flatMap(g=>[g&x,g&~x].filter(Boolean)),next,nextHigh,ample);
  }
}
addLow([],[FULL],six,seven,larger);
return {surplus,leaves,candidates,coarse,profiles,survivors};
}

const W=size;const four=[[0,0,1,2],[0,0,2,1],[1,2,0,0],[2,1,0,0]];
const orders=n=>n<=1?[[0].slice(0,n)]:orders(n-1).flatMap(x=>Array.from({length:n},(_,i)=>[...x.slice(0,i),n-1,...x.slice(i)]));
function canonical(a) {
  const perms=orders(a.length);return perms.map(p=>p.map(i=>p.map(j=>a[i][j]).join('')).join('')).sort()[0];
}
function lift(twins,parts) {
 let n=twins+parts.reduce((s,a)=>s+a.length,0), offset=twins;
 const a=Array.from({length:n},()=>Array(n).fill(0));
 for(const m of parts){m.forEach((row,i)=>row.forEach((x,j)=>a[i+offset][j+offset]=x));offset+=m.length;}
 return a;
}
function lowProfile(twins,parts,floor){
 const a=lift(twins,parts), need=a.length, minHigh=(floor<=7?1:Math.ceil(floor/6));
 let calls=0, first=null;
 function visit(rows, groups, available,high) {
  calls++;
  if(rows.length===need){first=rows;return true;}
  for(const x of available){
   if(groups.some(g=>{const no=g&~x,yes=g&x;return no&&yes>=2*(no&-no);}))continue;
   const hi=high.filter(h=>W[x&h]===3&&rows.every(y=>x&h&y));
   if(hi.length<minHigh||(floor>=21&&hi.reduce((s,h)=>s|h,0)!==8191))continue;
   const list=[...rows,x], next=list.length;
   if(next===need){first=list;return true;}
   const candidates=(rows.length<twins?available:six).filter(y=>list.every((z,j)=>
     W[z&y]===3+a[j][next]&&list.slice(0,j).every(h=>h&y&z)));
   if(rows.length<twins-1&&candidates.length<need-next)continue;
   if(visit(list,groups.flatMap(g=>[g&x,g&~x].filter(Boolean)),candidates,hi))return true;
  }
  return false;
 }
 const feasible=visit([],[8191],six,seven);
 return {twins,parts,minHigh,feasible,calls,first};
}
function sixComponents(){
 const found={}, rowTypes=[];
 for(let a=0;a<=2;a++)for(let b=0;b<=2;b++)for(let c=0;c<=2;c++)if(a+b+c===3)rowTypes.push([a,b,c]);
 const perms=orders(3);
 for(const a of rowTypes)for(const b of rowTypes)for(const c of rowTypes){
  const m=[a,b,c];
  if(a.some((_,i)=>a[i]+b[i]+c[i]!==3))continue;
  const key=perms.flatMap(p=>perms.map(q=>p.map(i=>q.map(j=>m[i][j]).join('')).join(''))).sort()[0];
  const n=Array.from({length:6},(_,i)=>Array.from({length:6},(_,j)=>
    i<3&&j>=3?m[i][j-3]:j<3&&i>=3?m[j][i-3]:0));
  if(!found[key])found[key]=n;
 }
 return Object.values(found);
}
function residualFour(){
 const out={}, pairs=[[0,1],[0,2],[0,3],[1,2],[1,3],[2,3]];
 function add(a,i,e){
  if(i===pairs.length){
   const deg=a.map(row=>row.reduce((s,w)=>s+w,0));
   // A four-point zero-deficit bipartite component would increase nullity.
   if(deg.every(d=>d===3)&&orders(4).some(p=>a[p[0]][p[1]]===0&&a[p[2]][p[3]]===0))return;
   const key=canonical(a);if(!out[key])out[key]={m:a.map(r=>[...r]),e};return;
  }
  const [j,k]=pairs[i];
  for(let n=0;n<=2;n++){
   if(a[j].reduce((s,w)=>s+w,0)+n>3||a[k].reduce((s,w)=>s+w,0)+n>3)continue;
   a[j][k]=a[k][j]=n;add(a,i+1,e+n);
   a[j][k]=a[k][j]=0;
  }
 }
 add(Array.from({length:4},()=>Array(4).fill(0)),0,0);
 return Object.values(out);
}

function residual(n){
 const out={},pairs=[];
 for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)pairs.push([i,j]);
 function visit(a,i,deg,e){
  if(i===pairs.length){
   const seen=new Set();
   for(let v=0;v<n;v++)if(!seen.has(v)){
    const queue=[v],color=new Map([[v,0]]);seen.add(v);let bip=true;
    for(let z=0;z<queue.length;z++){const x=queue[z];for(let y=0;y<n;y++)if(a[x][y]){
     if(!color.has(y)){color.set(y,1-color.get(x));seen.add(y);queue.push(y);}
     else if(color.get(y)===color.get(x))bip=false;
    }}
    if(bip&&queue.every(x=>deg[x]===3))return;
   }
   const key=canonical(a);if(!out[key])out[key]={m:a.map(r=>[...r]),e};return;
  }
  const [j,k]=pairs[i];for(let w=0;w<=Math.min(2,3-deg[j],3-deg[k]);w++){
   a[j][k]=a[k][j]=w;deg[j]+=w;deg[k]+=w;visit(a,i+1,deg,e+w);deg[j]-=w;deg[k]-=w;
  }
 }
 if(n===0)return [{m:[],e:0}];
 visit(Array.from({length:n},()=>Array(n).fill(0)),0,Array(n).fill(0),0);return Object.values(out);
}



console.log(check(0,[],4));

}

function part(name){
 A(tasks.includes(name),'Unknown branch');
 const [kind,x,y,z]=name.split(':').map((s,i)=>i?Number(s):s);
 let data;
 if(kind==='trace'){
   const t=capture(trace,x,y,z)[0];A.equal(t.survivors,0);data=t;
 }else if(kind==='sat-one'){
   const t=capture(trace,4,4,0)[0];A.equal(t.profiles,1628622);A.equal(t.survivors,4);
   const remaining=[];
   for(const {d,H} of t.examples){
     A.equal(H,-1);
     A.equal(d.reduce((v,h,i)=>v+h*h+(i<8?h:0),0),43);
     const X=d.map((h,i)=>(i<8?10:11)-h),Y=d.map(h=>11+h);
     const unique=(loads,other)=>{
       const has=Array(11).fill(false);
       for(let m=0;m<2048;m++){
         const ids=loads.flatMap((_,i)=>(m&(1<<i))?[i]:[]);
         const sum=idx=>idx.reduce((a,i)=>a+other[i],0);
         const P=ids.filter(i=>i<4),Q=ids.filter(i=>i>=4&&i<8);
         if(ids.length<5||P.length<2||Q.length<2||sum(ids)!==60||sum(P)<20||sum(Q)<20)continue;
         ids.forEach(i=>{has[i]=true;});
       }
       return loads.every((n,i)=>n===0||has[i]);
     };
     if(unique(X,Y)&&unique(Y,X))remaining.push(d);
   }
   A.deepEqual(remaining,[[0,0,0,0,0,0,0,0,-3,-3,5]]);
   const n=capture(sat1)[0];A.equal(n.yes,false);A.equal(n.nodes,339);data={traceSurvivors:t.survivors,exact:n};
 }else if(kind==='sat-two'){
   A.deepEqual(capture(sat2Pre).map(r=>r.possible),[[8,9],[7,8,9]]);
   const r=capture(sat2Local).at(-1);
   A.equal(r.profiles,42);
   A.deepEqual(r.unresolved.map(q=>[q.e,q.a]),[7,8,9,10,11,12].map(a=>[[1,1,1,1],a]));
   data=capture(sat2);A.equal(data.length,6);
   A.equal(data.reduce((t,x)=>t+x.stats.cert,0),843);
   A(data.every(x=>x.status==='excluded'&&x.stats.open===0&&x.stats.uncert===0));
 }else if(kind==='sat-three'){
   const r=capture(sat3Inventory)[0];A.equal(r.leaves,556);A.equal(r.filtered,311);
   data=capture(sat3,r.cases)[0];A.equal(data.combos,89962);A.deepEqual(data.keep,[]);
 }else if(kind==='sat-four'){
   data=capture(sat4)[0];A.equal(data.balanced,210);A.deepEqual(data.noncomplementary,[]);
 }else if(kind==='sat-five'){
   data=capture(sat5)[0];A.equal(data.supportCases,0);A.equal(data.goodZero,6);
 }else if(kind==='mid'){
   const profiles={5:[118,38,14,6,5,2,2,1,1],6:[102,20,10,3,2,1,1]};
   const totals={5:[1288,496,194,62,28,8,4,1,1],6:[188,62,28,8,4,1,1]};
   const r=capture(midInventory,x,y);A.equal(r.at(-1).total,totals[x][y]);
   let keep=r.slice(0,-1);A.equal(keep.length,profiles[x][y]);
   if(x===5&&y<=1){
     const isolated=keep.shift();
     A.equal(isolated.twins,y);A.equal(isolated.shape.length,0);
     A(isolated.m.every(row=>row.every(c=>c===0)));
   }
   const done=capture(midExact,keep);
   A.equal(done.length,keep.length);A(done.every(t=>t.survivors===0));data={profiles:keep.length};
 }else if(kind==='iso'){
   const [sets,meta]=capture(isoLemma1);A.equal(sets.length,4);A.deepEqual(meta.possibleFive,[]);
   const d=capture(isoLemma2)[0];A.deepEqual(d.output,[]);
   data=capture(iso,x).at(-1);A.equal(data.leaves,2250);A.equal(data.survivors,0);
 }else if(kind==='high'){
   if(x===9){
     data=capture(high9).at(-1);A.equal(data.survivors,0);A.equal(data.leaves,17);
   } else {
     const expected={7:[26,7,4,1,1],8:[4,1,1]};
     const r=capture(highExact,x,y);A.equal(r[0].profiles,expected[x][y]);
     A.equal(r.length,1+r[0].profiles);A(r.slice(1).every(t=>t.survivors===0)); data=r[0];
   }
 }else if(kind==='low'){
   const t=capture(low0)[0],s=capture(low1)[0],k=capture(low2)[0],l=capture(low3)[0],m=capture(low4)[0];
   A.deepEqual(t.out.u1,[]);A.deepEqual(t.out.u2F,[]);A.equal(t.out.u2noF.length,1);
   A.deepEqual(s.zero,[[0,1,3,3,6,6],[0,2,3,3,6,6],[1,2,3,3,6,6]]);
   A.deepEqual(s.one,[]);A.deepEqual(s.two,[]);A.equal(s.selfPairs,0);
   const expect='[[4,5,5,[[6,6,5]]],[5,4,5,[[6,5,6]]],[5,5,4,[[5,6,6]]]]';
   A.deepEqual(k,[[expect],[expect]]);A.equal(l.tested,169);A.deepEqual(l.survive,[]);A.deepEqual(m,[]);
   data={coranks:[1,2,3,4]};
 }
 console.log(JSON.stringify({branch:name,verified:true,data}));
}
async function main(){
 const pos=process.argv.indexOf('--part');
 if(pos>=0){part(process.argv[pos+1]);return;}
 const n=process.argv.indexOf('--jobs');
 const jobs=n>=0?Number(process.argv[n+1]):1;
 A(Number.isInteger(jobs)&&jobs>0&&jobs<=32);
 let cursor=0;const {spawn}=require('node:child_process');
 const run=async()=>{while(cursor<tasks.length){
   const label=tasks[cursor++];
   await new Promise((res,rej)=>{
     const p=spawn(process.execPath,[__filename,'--part',label],{stdio:'inherit'});
     p.on('error',rej);p.on('exit',n=>n===0?res():rej(Error('Unverified branch: '+label)));
   });
 }};
 await Promise.all(Array.from({length:jobs},run));
 console.log('VERIFIED: C(42,22,3) = 14.');
}
main().catch(e=>{console.error(e);process.exitCode=1;});
