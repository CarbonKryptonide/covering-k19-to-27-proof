# Corank four at 36 points with up to one regular support class is excluded

At corank four the lower bound on the number of cost-one high points is 23−2f+2E. The surplus satisfies η≥4 and η≤8+f−2E. A regular degree-seven class has at most six points. At most 13−η original low vertices are spare beyond two per alternating kernel component. If t retained lows are nonisolated, t≤13−η+⌊E/3⌋ because a nontwin balanced component contributes at least three retained edge units and at most one additional nonisolated retained vertex beyond its spare allocation. See low-coranks.md for the general Gram and cost identities.

If f=0, E≤2 and there are at least 15+4E charged degree-seven cost-one points after subtracting at most η uncharged degree-eight points. Each charged low allows at most its full low deficit, and every four different low-charge coordinates require a vanishing four-row residual determinant in dimension three. The replay tests 219 quadruples while searching the weighted feasible sets, and no set supplies enough charge.

With one regular class, E≤5. Project away from the regular residual to get a dimension-two space, and refine a cost-one type by its low charge or lack thereof, its degree, and its integer overlap with the regular support. Pair tests use the possible integer overlaps after projection, and triple tests require a vanishing determinant. The class size bound comes from the exact outgoing excess and the shared-block outside-cover inequality with the fixed regular class. When a refined type is allotted more than one class could hold, test the necessary determinants with repeated types representing different support masks. Retain the total regular outgoing budget, each low deficit and the total high surplus. This gives exactly two potential cases, both with empty retained low graph and f equal to four or five.

To eliminate those, fix the first nonzero vector among the projected cost-one masks. If its type has a low charge, normalize that coordinate to zero, since the empty retained graph treats the coordinates identically. If every vector is zero, each refined type has a unique candidate and the program checks mutual zero scalar products. Otherwise let A be the squared norm of the fixed vector, x the inner product with it of any candidate, and N the squared norm of that candidate, all after applying the same positive scaling. Denote K=AN−x². Its possible actual signed perpendicular components are given by the two signs of √K. The two components together determine a unique support, because the part in the low span, the component along the regular residual and the row weight are already fixed.

If another vector has parameters y,L, an allowed integer support intersection must give projected scalar product z such that (Az−xy)²=KL, with the sign of Az−xy the product of the perpendicular signs when KL is positive. The program uses this exact integer test without approximate square roots. It then packs actual candidate slots, requiring an instance of the chosen first candidate. It applies the individual class caps, pair excess and shared-block caps for all selected supports, the regular class excess budget, the low deficits and total available degree-eight surplus. These are necessary conditions even after disregarding other high points. All 18 anchor types and the zero-vector option fail in 38,322 search nodes.

This closes corank four with zero or one regular support class. The cases with two, three or four regular supports still require verification.

```js
const orders=n=>n<=1?[[0].slice(0,n)]:orders(n-1).flatMap(x=>Array.from({length:n},(_,i)=>[...x.slice(0,i),n-1,...x.slice(i)]));
function canonical(a){
 const n=a.length;
 if(n<=1)return n?"0":"";
 let colors=Array(n).fill(0),k=1;
 for(let t=0;t<n;t++){
  const labels=a.map((row,i)=>[colors[i],...row.flatMap((w,j)=>w?[[w,colors[j]].join(":")]:[]).sort()].join(","));
  const order=[...new Set(labels)].sort(),ids=new Map(order.map((s,j)=>[s,j]));
  colors=labels.map(x=>ids.get(x));
  if(k===order.length)break;
  k=order.length;
 }
 const groups=[...new Set(colors)].sort((a,b)=>a-b).map(c=>colors.flatMap((x,i)=>x===c?[i]:[]));
 let code=null;
 function visit(g,prefix){
  if(g===groups.length){
   const s=prefix.map(i=>prefix.map(j=>a[i][j]).join("")).join("");
   if(code===null||s<code)code=s;return;
  }
  for(const p of orders(groups[g].length))visit(g+1,[...prefix,...p.map(i=>groups[g][i])]);
 }
 visit(0,[]);
 return code;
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




function noRegular(){
function det4([a,b,c,d],x,y,z,h,j,k){
 return a*b*c*d-a*b*k*k-a*c*j*j-a*d*h*h-b*c*z*z-b*d*y*y-c*d*x*x
    +x*x*k*k+y*y*j*j+z*z*h*h
    +2n*(a*h*j*k+b*y*z*k+c*x*z*j+d*x*y*h-x*h*k*z-x*j*k*y-y*h*j*z);
}
const G=growGraphs(2),open=[];let tests=0,quadruples=0;
for(const [e,list] of G.entries())for(const g of list){
 const m=gram(g,9);if(!m)continue;
 const {units,norm,pair}=m;
 const D=units.map(norm);
 const P=units.map((a,i)=>units.map((b,j)=>[3,4,5,6].map(q=>pair(a,b,q)).filter(x=>x*x<=D[i]*D[j])));
 const cap=units.map((_,i)=>3-(g[i]?.reduce((a,b)=>a+b,0)??0)), memo=new Map();
 const subset=(i,j,k,l)=>{
  const key=[i,j,k,l].join(",");
  if(!memo.has(key)){
   tests++;
   const gaps=[[i,j],[i,k],[i,l],[j,k],[j,l],[k,l]], d=[D[i],D[j],D[k],D[l]];
   const opts=gaps.map(([a,b])=>P[a][b]);
   function visit(x){
    if(x.length===6)return det4(d,...x)===0n;
    return opts[x.length].some(y=>visit([...x,y]));
   }
   const ok=visit([]);if(ok)quadruples++;memo.set(key,ok);
  }
  return memo.get(key);
 };
 const need=15+4*e;
 function visit(I,pool,n){
  if(n>=need)return I;
  if(n+pool.reduce((n,i)=>n+cap[i],0)<need)return null;
  for(const [k,i] of pool.entries()){
   if(I.some((j,a)=>I.slice(0,a).some((l,b)=>I.slice(0,b).some(z=>!subset(z,l,j,i)))))continue;
   const r=visit([...I,i],pool.slice(k+1),n+cap[i]);if(r)return r;
  }
  return null;
 }
 const r=visit([],cap.flatMap((n,i)=>n&&D[i]>=0n?[i]:[]),0);
 if(r)open.push({e,g,r});
}
return {open,tests,quadruples};

}
function firstOneRegular(){
const graphs=growGraphs(5),open=[];
const opts=(a,b)=>Array.from({length:Math.min(a.d,b.d)-2-Number(a.d===b.d)},(_,i)=>i+3);
const det3=(a,b,c,x,y,z)=>a*b*c+2n*x*y*z-a*z*z-b*y*y-c*x*x;
for(const [e,list] of graphs.entries())for(const g of list){
 const model=gram(g,9);if(!model)continue;
 const {F,lowCost,norm,pair}=model,A=norm(F);
 if(A<=0n)continue;
 const low=Array.from({length:9},(_,i)=>3-(g[i]?.reduce((x,y)=>x+y,0)??0));
 const types=lowCost.flatMap(h=>{
  if(h.i>=0&&!low[h.i])return [];
  return opts(F,h).flatMap(q=>{
   const v=pair(F,h,q),n=A*norm(h)-v*v;
   return n>=0n?[{h,n,q,v}]:[];
  });
 });
 const options=types.map((a,i)=>types.map((b,j)=>opts(a.h,b.h).map(m=>A*pair(a.h,b.h,m)-a.v*b.v).filter(x=>x*x<=a.n*b.n)));
 const tripleMemo=new Map;
 function triple(i,j,k){
  const key=[i,j,k].sort((a,b)=>a-b).join(",");
  if(!tripleMemo.has(key)){
   const [a,b,c]=[types[i].n,types[j].n,types[k].n];
   tripleMemo.set(key,options[i][j].some(x=>options[i][k].some(y=>options[j][k].some(z=>det3(a,b,c,x,y,z)===0n))));
  }
  return tripleMemo.get(key);
 }
 for(let f=1;f<=6;f++){
  const eta=Math.min(8+f-2*e,13-g.length+Math.floor(e/3)),need=23-2*f+2*e;
  if(eta<4)continue;
  const single=types.map(({h,q})=>{
   const wear=q-3,excess=18*h.d-105-Number(h.i>=0)-f*wear;
   return Math.max(0,Math.min(1+Math.floor(excess/(h.d-3)),Math.floor((19*q-36)/(q-1))-f));
  });
  const upper=single.map((cap,i)=>cap&&options[i][i].length?26:cap);
  function visit(pool,value,credit,surplus,choice){
   if(value<=0)return choice;
   const cap=i=>{
    const {h,q}=types[i];
    return Math.min(upper[i],h.i<0?surplus:low[h.i],q===3?Infinity:Math.floor(credit/(q-3)));
   };
   if(pool.reduce((a,i)=>a+cap(i),0)<value)return null;
   for(const [j,i] of pool.entries()){
    const {h,q}=types[i],max=Math.min(value,cap(i));
    const next=pool.slice(j+1).filter(k=>options[i][k].length&&choice.every(([a])=>triple(a,i,k)));
    for(let n=1;n<=max;n++){
     const copies=Math.ceil(n/single[i]);
     if(copies>=3&&!triple(i,i,i)||choice.some(([j,,,,,used])=>copies>=2&&!triple(j,i,i)||used>=2&&!triple(j,j,i)))continue;
     if(h.i>=0)low[h.i]-=n;
     const hit=visit(next,value-n,credit-n*(q-3),surplus-(h.i<0?n:0),[...choice,[i,h.d,h.i,q,n,copies]]);
     if(h.i>=0)low[h.i]+=n;
     if(hit)return hit;
    }
   }
   return null;
  }
  const z=visit(types.map((_,i)=>i).filter(i=>upper[i]),need,25-4*f,eta,[]);
  if(z)open.push({e,f,eta,g,z});
 }
}
return {open,counts:graphs.map(x=>x.length)};

}
function exactOneRegular(){
const model=gram([],9),{F,lowCost,norm,pair}=model,A=norm(F);
const opts=(a,b)=>Array.from({length:Math.min(a.d,b.d)-2-Number(a.d===b.d)},(_,i)=>i+3);
const types=lowCost.flatMap(h=>opts(F,h).flatMap(q=>{
 const v=pair(F,h,q),n=A*norm(h)-v*v;
 return n>=0n?[{h,n,q,v}]:[];
}));
const dot=(a,b,m)=>A*pair(a.h,b.h,m)-a.v*b.v;
const adj=(a,b)=>opts(a.h,b.h).map(m=>[m,dot(a,b,m)]);
const nonnegative=Array.from({length:9},()=>3);
const result=[];
let nodes=0,anchors=0;
for(const f of [4,5]){
 const eta=8+f,need=23-2*f,credit=25-4*f;
 const maxClass=t=>{
  const e=t.q-3,x=18*t.h.d-105-Number(t.h.i>=0)-f*e;
  return Math.max(0,Math.min(1+Math.floor(x/(t.h.d-3)),Math.floor((19*t.q-36)/(t.q-1))-f,e?Math.floor(credit/e):Infinity,t.h.i>=0?3:eta));
 };
 function verify(anchor,V,compat){
  const mat=V.map((a,i)=>V.map((b,j)=>i===j?null:compat(a,b)));
  const pointExcess=v=>18*v.t.h.d-105-Number(v.t.h.i>=0)-f*(v.t.q-3);
  let witness=null;
  function visit(P,S,N,E,U){
   nodes++;
   if(N===0){witness=S;return true;}
   const bound=(a,i)=>{
    const q=a.t.q-3, c=a.t.h.i;
    const pairMax=S.map(([j,z])=>Math.floor((19*mat[i][j]-36)/(mat[i][j]-1))-z);
    const cost=S.reduce((z,[j,n])=>z+n*(mat[i][j]-3),0);
    return Math.min(a.cap,...pairMax,1+Math.floor((pointExcess(a)-cost)/(a.t.h.d-3)),q?Math.floor(E/q):Infinity,c<0?U:nonnegative[c]);
   };
   if(P.reduce((z,i)=>z+Math.max(0,bound(V[i],i)),0)<N)return false;
   for(const [k,i] of P.entries()){
    const a=V[i],q=a.t.q-3,c=a.t.h.i;
    const child=P.slice(k+1).filter(j=>mat[i][j]!==null);
    for(let n=1;n<=Math.min(N,bound(a,i));n++){
     if(S.some(([j,z])=>pointExcess(V[j])<(V[j].t.h.d-3)*(z-1)+S.reduce((x,[l,w])=>x+(j===l?0:w*(mat[j][l]-3)),0)+n*(mat[j][i]-3)))continue;
     if(c>=0)nonnegative[c]-=n;
     const yes=visit(child,[...S,[i,n]],N-n,E-n*q,U-(c<0?n:0));
     if(c>=0)nonnegative[c]+=n;
     if(yes)return true;
    }
    if(anchor&&S.length===0)break;
   }
   return false;
  }
  const ok=visit(V.map((_,i)=>i),[],need,credit,eta);
  if(ok)result.push({f,n:V.length,anchor:anchor?{d:anchor.h.d,i:anchor.h.i,q:anchor.q}:null,witness:witness.map(([i,n])=>[V[i].t.h.d,V[i].t.h.i,V[i].t.q,n])});
 }
 const zero=types.filter(t=>!t.n&&maxClass(t)>0).map(t=>({t,cap:maxClass(t)}));
 verify(null,zero,(a,b)=>adj(a.t,b.t).find(([m,x])=>x===0n)?.[0]??null);
 for(const a of types){
  if(a.n<=0n||a.h.i>0||!maxClass(a))continue;
  anchors++;
  const V=[{t:a,x:a.n,K:0n,sign:0n,cap:maxClass(a)}];
  for(const t of types){
   const cap=maxClass(t);if(!cap)continue;
   for(const [m,x] of adj(a,t)){
    const K=a.n*t.n-x*x;
    if(K<0n)continue;
    for(const sign of K===0n?[0n]:[1n,-1n])V.push({t,x,K,sign,cap});
   }
  }
  const comp=(x,y)=>adj(x.t,y.t).find(([m,k])=>{
   const z=a.n*k-x.x*y.x, p=x.K*y.K;
   return z*z===p&&(p===0n||(z>0n?1n:-1n)===x.sign*y.sign);
  })?.[0]??null;
  verify(a,V,comp);
 }
}
return {result,nodes,anchors};

}
const n=noRegular(), p=firstOneRegular(), r=exactOneRegular();
if(n.open.length||n.tests!==219||p.open.length!==2||p.open.some(x=>x.e!==0||![4,5].includes(x.f))||r.result.length||r.nodes!==38322||r.anchors!==18)throw Error("Open corank-four branch");
console.log({noRegularChecks:n.tests,oneRegularCases:p.open.length,coordinateNodes:r.nodes,coordinateAnchors:r.anchors});
```

