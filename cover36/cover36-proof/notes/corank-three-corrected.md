# Nonsaturated corank three is excluded at 36 points

Use the centered Gram and cost formulas from low-coranks.md, so there are ten independent retained low rows, η≥5, and at least 17−2f+2E cost-one high points. The regular high affine fibre has dimension two and closest squared norm below four. Three noncollinear degree-seven binary supports would form a non-obtuse triangle, so the point of their affine plane nearest zero is their circumcenter and lies in their convex hull. Every convex combination with coefficients λᵢ of such supports has squared norm at least 3+4Σλᵢ²≥13/3, because all pair intersections are at least three. There are therefore at most two regular classes. Each has at most six points. The two-class total is at most ten. If one class has size six and the intersection is three, the shared-block bound gives total at most ten. If their intersection is larger, its one remaining excess unit permits at most one point in the other class. The number t of nonisolated retained low vertices is at most 15−η+⌊E/3⌋. There are 15−η full low vertices beyond two for each alternating kernel component. Each nontwin component can contribute one more nonisolated retained vertex than this surplus allocation, but also contributes at least three retained edge units.

With no regular class, E≤4 and η≤14−2E. A degenerate residual Gram determinant is necessary for each three distinct high supports. For each used low-charge coordinate, select one representative and relax that type's capacity to its entire low deficit. For the uncharged degree-eight type, at most eight points fit per support, and the total is at most η≤14. Test zero, one and two representative masks of this type, with total capacity min(η,8h) when using h representatives. With all required two- and three-row residual checks, the 29 graph profiles yield no sufficient collection.

With one regular class of size f, E≤7. A cost-one type is refined by its overlap q with the regular support. This fixes both its residual norm and its dot product with the regular residual in the residual plane. Hence each refined type has at most two possible masks, and at most one when there is no allowable pair of distinct masks giving a zero three-row determinant with the regular support. The individual class size is bounded by its own outgoing pair excess and the shared-block inequality q(19−S)≥36−S for both class sizes totaling S. Packing all types also consumes the regular support's outgoing budget 25−4f, the low deficits, and the high surplus. The exact screen excludes every graph.

For two regular support classes, their equal-length residual vectors are independent. If collinear, either they coincide and the masks are equal or they are negatives and the midpoint has squared norm below four, again impossible. Test every regular overlap q from three through six and every class size from one through six. The two residual dot products fix a candidate cost-one support, and determine its dot product with any other refined type. The capacity relaxation, with these pair checks, leaves 21 cases on seven pairs of graph and overlap.

Normalize the regular supports to T∪A and T∪B, where T has q bits and A and B each have 7−q. A low meets both in three slots, and it must use j≥1 shared slots to cover its triple with the two regular representatives. It uses 3−j slots in each of A,B and j outside their union. The q shared blocks of the two regular classes must cover 36−S outsiders in q(19−S) slots, so the sum of j−1 over retained lows is at most q(19−S)−(36−S). Check the largest allowable slack for each graph and overlap. If this slack is below the number of isolated retained vertices, choose an isolated row of j=1 as the first row by relabeling. Normalize the column permutations within each common earlier-incidence class, and sort other interchangeable low roles. The search enforces low pair intersections and every triple of low rows or two low rows with a regular representative. It leaves two canonical low tuples, both with E=0, q=4 and total regular class size nine or ten.

When E=0, every kernel component is a twin pair. Each of the ten retained masks can be doubled or left alone. For each of the two low tuples and the two class-size possibilities, enumerate the 1,024 choices and enforce the low charges, the exact outgoing budgets of the two regular masks, the remaining high count and surplus, and all 13 block loads. Every other degree-seven type must have some low charge, since three different regular masks are impossible. Each candidate high type must cover triples with each pair of known masks, and its capacity is bounded by its own excess and its shared-block bound with each regular class. The rooted constraints reject 4,074 choices by integer capacity and all remaining 22 by exact BigInt Farkas certificates. This closes corank three.

The single Node.js replay below exercises all stages. It verifies the 21 finite cost cases, seven anchored graph families, 17647 anchored nodes, two low tuples, and 4,096 twin and class-size combinations.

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
const graphs=growGraphs(4), open=[];
const opts=(a,b)=>Array.from({length:Math.min(a.d,b.d)-2-Number(a.d===b.d)},(_,i)=>i+3);
const det3=(a,b,c,x,y,z)=>a*b*c+2n*x*y*z-a*z*z-b*y*y-c*x*x;
for(const [e,list] of graphs.entries())for(const g of list){
 const model=gram(g,10);if(!model)continue;
 const {lowCost,norm,pair}=model;
 const charges=Array.from({length:10},(_,i)=>3-(g[i]?.reduce((x,y)=>x+y,0)??0));
 const eta=Math.min(14-2*e,15-g.length+Math.floor(e/3)), need=17+2*e;
 if(eta<5)continue;
 const norms=lowCost.map(norm);
 const pairPool=lowCost.map((a,i)=>lowCost.map((b,j)=>opts(a,b).map(k=>pair(a,b,k)).filter(v=>v*v<=norms[i]*norms[j])));
 const triangleMemo=new Map;
 const triangle=(i,j,k)=>{
  const key=[i,j,k].sort((a,b)=>a-b).join(",");
  if(!triangleMemo.has(key)){
   triangleMemo.set(key,pairPool[i][j].some(x=>pairPool[i][k].some(y=>pairPool[j][k].some(z=>det3(norms[i],norms[j],norms[k],x,y,z)===0n))));
  }
  return triangleMemo.get(key);
 };
 function accept(I,j){return I.every((i,u)=>pairPool[i][j].length&&I.slice(0,u).every(k=>triangle(k,i,j)));}
 function visit(I,P,value){
  if(value>=need)return I;
  if(value+P.reduce((x,j)=>x+charges[j],0)<need)return null;
  for(const [k,j] of P.entries()){
   if(!accept(I,j))continue;
   const good=visit([...I,j],P.slice(k+1),value+charges[j]);
   if(good)return good;
  }
  return null;
 }
 const allowed=charges.flatMap((x,i)=>x>0&&norms[i]>=0n?[i]:[]);
 for(let count=0;count<=2;count++){
  if(count>0&&norms[10]<0n||count===2&&!pairPool[10][10].length)continue;
  const I=Array(count).fill(10), x=visit(I,allowed,Math.min(eta,8*count));
  if(x)open.push({e,g,count,choices:x,eta});
 }
}
return {open,graphs:graphs.map(g=>g.length)};

}
function oneRegular(){
const graphs=growGraphs(7),open=[];
const opts=(a,b)=>Array.from({length:Math.min(a.d,b.d)-2-Number(a.d===b.d)},(_,i)=>i+3);
const det3=(a,b,c,x,y,z)=>a*b*c+2n*x*y*z-a*z*z-b*y*y-c*x*x;
for(const [e,list] of graphs.entries())for(const g of list){
 if(g.length>10)continue;
 const model=gram(g,10);if(!model)continue;
 const {F,lowCost,norm,pair}=model,A=norm(F);
 if(A<=0n)continue;
 const low=Array.from({length:10},(_,i)=>3-(g[i]?.reduce((x,y)=>x+y,0)??0));
 const types=lowCost.flatMap((h,i)=>{
  const n=norm(h);
  if(n<0n||h.i>=0&&!low[h.i])return [];
  return opts(F,h).flatMap(q=>{
   const v=pair(F,h,q);
   return v*v<=A*n?[{h,n,q,v,i}]:[];
  });
 });
 const edges=types.map((t,i)=>types.map((s,j)=>{
  if(j<i)return false;
  return opts(t.h,s.h).some(q=>{const p=pair(t.h,s.h,q);return p*p<=t.n*s.n&&det3(A,t.n,s.n,t.v,s.v,p)===0n;});
 }));
 for(let f=1;f<=6;f++){
  const eta=Math.min(14+f-2*e,15-g.length+Math.floor(e/3)),need=17-2*f+2*e;
  if(eta<5)continue;
  const upper=types.map(({h,q},i)=>{
   const wear=q-3,excess=18*h.d-105-Number(h.i>=0)-f*wear;
   const cap=Math.max(0,Math.min(1+Math.floor(excess/(h.d-3)),Math.floor((19*q-36)/(q-1))-f));
   return (edges[i][i]?2:1)*cap;
  });
  function visit(pool,value,credit,surplus,choices){
   if(value<=0)return choices;
   const cap=i=>{
    const {h,q}=types[i];
    return Math.min(upper[i],h.i<0?surplus:low[h.i],q===3?Infinity:Math.floor(credit/(q-3)));
   };
   if(pool.reduce((a,i)=>a+cap(i),0)<value)return null;
   for(const [j,i] of pool.entries()){
    const {h,q}=types[i],max=Math.min(value,cap(i)),next=pool.slice(j+1).filter(k=>edges[i][k]);
    for(let n=1;n<=max;n++){
     if(h.i>=0)low[h.i]-=n;
     const hit=visit(next,value-n,credit-n*(q-3),surplus-(h.i<0?n:0),[...choices,[h.d,h.i,q,n]]);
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
function twoRegular(){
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

const graphs=growGraphs(9),open=[];
const opts=(a,b)=>Array.from({length:Math.min(a.d,b.d)-2-Number(a.d===b.d)},(_,i)=>i+3);
for(const [e,list] of graphs.entries())for(const g of list){
 if(g.length>10)continue;
 const model=gram(g,10);if(!model)continue;
 const {F,lowCost,norm,pair}=model,A=norm(F);
 const low=Array.from({length:10},(_,i)=>3-(g[i]?.reduce((x,y)=>x+y,0)??0));
 for(let q=3;q<=6;q++){
  const B=pair(F,F,q),D=A*A-B*B;
  if(D<=0n)continue;
  const type=[];
  for(const t of lowCost){
   if(t.i>=0&&!low[t.i])continue;
   const n=norm(t);
   if(n<0n)continue;
   const choices=opts(F,t).map(m=>[m,pair(F,t,m)]);
   for(const [v,x] of choices)for(const [w,y] of choices)
    if(n*D===A*(x*x+y*y)-2n*B*x*y)
     type.push({d:t.d,i:t.i,t,cost:[v-3,w-3],trace:[x,y]});
  }
  function compatible(a,b){
   const [x,y]=a.trace,[z,w]=b.trace;
   const value=A*(x*z+y*w)-B*(x*w+y*z);
   return opts(a.t,b.t).some(m=>pair(a.t,b.t,m)*D===value);
  }
  for(let f=1;f<=5;f++)for(let b=f;b<=6;b++){
   const total=f+b,eta=Math.min(15-g.length+Math.floor(e/3),14+total-2*e);
   const caps=[25-4*f-b*(q-3),25-4*b-f*(q-3)];
   if(eta<5||caps.some(x=>x<0)||q*(19-total)<36-total)continue;
   const limit=type.map(t=>{
    const d=t.d,charges=t.cost[0]*f+t.cost[1]*b+Number(t.i>=0);
    const pairCap=t.cost.map((v,j)=>Math.floor((19*(v+3)-36)/(v+2))-(j===0?f:b));
    return {...t,cap:Math.min(...pairCap,1+Math.floor((d*18-105-charges)/(d-3)))};
   }).filter(t=>t.cap>0);
   if(capacity(limit,17-2*total+2*e,caps,eta,low,compatible))open.push({g,e,f,b,q,eta});
  }
 }
}
return {open,counts:graphs.map(x=>x.length)};

}
function makeAnchor(){

const W=new Uint8Array(8192);for(let i=1;i<8192;i++)W[i]=1+W[i&(i-1)];
const M=8191;
function replay({q,g,f,b}){
 const total=f+b,slack=q*(19-total)-(36-total), n=10;
 const t=(1<<q)-1,a=((1<<(7-q))-1)<<q,bm=a<<(7-q),d=M^(t|a|bm), A=t|a,B=t|bm;
 const eligible=Array.from(W.keys()).filter(x=>W[x]===6&&W[x&A]===3&&W[x&B]===3&&W[x&t]>=1);
 const edge=(i,j)=>g[i]?.[j]??0, role=Array.from({length:n},(_,i)=>Array.from({length:n},(_,j)=>j<i&&Array.from({length:n},(_,k)=>k).every(k=>k===i||k===j||edge(i,k)===edge(j,k))));
 const order=[n-1,...Array.from({length:n-1},(_,i)=>i)];
 const edges=order.map(i=>order.map(j=>edge(i,j)));
 const forceFirst=slack<n-g.length;
 const same=order.map((i,u)=>order.map((j,v)=>v<u&&(!forceFirst||v>0)&&(role[i][j]||role[j][i])));
 let nodes=0,leaves=0;const samples=[];
 function visit(S,parts,pool,left){
  nodes++;
  const i=S.length;
  if(i===n){leaves++;if(samples.length<5)samples.push(S);return;}
  for(const x of pool){
   const cost=W[x&t]-1;if(cost>left||S.some((y,j)=>same[i][j]&&x<=y))continue;
   if(parts.some(p=>{const no=p&~x,yes=p&x;return no&&yes>=2*(no&-no);}))continue;
   const choices=i+1===n?[]:eligible.filter(y=>W[x&y]===3+edges[i][i+1]&&(x&y&A)&&(x&y&B)&&(!same[i+1][i]||y>x)&&S.every((r,j)=>W[r&y]===3+edges[j][i+1]&&(r&y&A)&&(r&y&B)&&(r&x&y)&&S.slice(0,j).every(s=>s&r&y)));
   visit([...S,x],parts.flatMap(xp=>[xp&x,xp&~x].filter(Boolean)),choices,left-cost);
  }
 }
 visit([],[t,a,bm,d],eligible.filter(x=>forceFirst?W[x&t]===1:true),slack);
 return {q,g,f,b,slack,nodes,leaves,samples};
}

return replay;
}
function makeCompletion(){
const lp=(()=>{function maximize(A,b,c){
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
function certificate(A,b,y){
 const n=A[0].length;
 for(let d=1;d<=4000;d++){
  const p=y.map(x=>Math.round(d*x));if(p.some((v,i)=>!Number.isSafeInteger(v)||v<0))continue;
  const q=p.map(BigInt);
  if(q.reduce((a,x,i)=>a+x*BigInt(b[i]),0n)>=0n)continue;
  let ok=true;
  for(let j=0;j<n;j++)if(q.reduce((a,x,i)=>a+x*BigInt(A[i][j]),0n)<0n){ok=false;break;}
  if(ok)return p;
 }
 return null;
}
return {certificate,maximize};})();


const W=new Uint8Array(8192);for(let i=1;i<8192;i++)W[i]=1+W[i&(i-1)];
const B=Array.from({length:13},(_,i)=>1<<i);
const high=Array.from(W.keys()).filter(h=>W[h]>=7);
const t=15,a=t|112,b=t|896;
function replay(L,f,g){
 const total=f+g,slack=4*(19-total)-(36-total),ex=[25-4*f-g,25-4*g-f];
 let masks=0,elementary=0,cert=0;const open=[];
 const pool=high.filter(h=>{
  if(h===a||h===b||!(h&t)||W[h&a]<3||W[h&b]<3||W[h&a]-3>ex[0]||W[h&b]-3>ex[1])return false;
  if(W[h]===7&&L.every(l=>W[l&h]===3))return false;
  return L.every((l,i)=>W[l&h]>=3&&(l&h&a)&&(l&h&b)&&L.slice(0,i).every(k=>k&l&h));
 }).map(h=>({h,w:W[h],e:[W[h&a]-3,W[h&b]-3],q:L.map(l=>W[h&l]-3)}));
 for(let S=0;S<1024;S++){
  masks++;
  const mult=L.map((l,i)=>1+Number(Boolean(S&(1<<i)))),eta=5+W[S];
  if(L.reduce((z,l,i)=>z+mult[i]*(W[l&t]-1),0)>slack){elementary++;continue;}
  const R=[...B.map(k=>19-f*Number(Boolean(k&a))-g*Number(Boolean(k&b))-L.reduce((z,l,i)=>z+mult[i]*Number(Boolean(k&l)),0)),...mult.map(x=>x===1?3:0),31-eta-total,eta,...ex];
  const available=pool.flatMap(z=>{
   if(z.w-7>eta||z.q.some((v,i)=>v>R[13+i]))return [];
   const budget=18*z.w-105-z.q.reduce((x,q,i)=>x+q*mult[i],0)-f*z.e[0]-g*z.e[1];
   const cap=Math.min(1+Math.floor(budget/(z.w-3)),...z.e.map((e,j)=>Math.floor((19*(e+3)-36)/(e+2))-(j===0?f:g)));
   return cap>0?[{...z,cap}]:[];
  });
  if(!available.length||R.some(x=>x<0)){elementary++;continue;}
  const C=available.map(z=>[...B.map(k=>Number(Boolean(z.h&k))),...z.q,1,z.w-7,...z.e]);
  if(R.some((x,j)=>C.reduce((n,col,i)=>n+available[i].cap*col[j],0)<x)){elementary++;continue;}
  const A=R.map((_,j)=>C.map(col=>col[j]));
  const rhs=[...R,...R.map(x=>-x)];
  A.push(...A.map(row=>row.map(x=>-x)));
  for(let i=0;i<C.length;i++){A.push(C.map((_,j)=>Number(i===j)));rhs.push(available[i].cap);}
  const out=lp.maximize(A,rhs,C.map(()=>0));
  if(out.dual&&lp.certificate(A,rhs,out.dual))cert++;
  else open.push({S,types:available.length});
 }
 return {L,f,g,pool:pool.length,masks,elementary,cert,open};
}

return replay;
}

const n=noRegular(), o=oneRegular(), t=twoRegular();
if(n.open.length||o.open.length||t.open.length!==21)throw Error("Unexpected cost screen cases");
const groups=new Map();
for(const x of t.open){
 const k=JSON.stringify([x.q,x.g]);
 if(!groups.has(k)||groups.get(k).f+groups.get(k).b>x.f+x.b)groups.set(k,x);
}
if(groups.size!==7)throw Error("Unexpected anchored groups");
const anchor=makeAnchor(), check=makeCompletion();
let leaves=0, certificates=0, elementary=0, nodes=0;
for(const [k,x] of groups){
 const s=anchor(x);nodes+=s.nodes;leaves+=s.leaves;
 if(!s.leaves)continue;
 if(x.q!==4||x.e!==0||s.samples.length!==s.leaves)throw Error("Unresolved low masks");
 for(const L of s.samples)for(const z of t.open.filter(z=>JSON.stringify([z.q,z.g])===k)){
  const r=check(L,z.f,z.b);
  if(r.open.length)throw Error("Unresolved high capacities");
  certificates+=r.cert;elementary+=r.elementary;
 }
}
if(leaves!==2||certificates!==22||elementary!==4074||nodes!==17647)throw Error("Unexpected replay counts");
console.log({costScreenCases:t.open.length,anchoredGroups:groups.size,nodes,leaves,elementary,certificates});
```

