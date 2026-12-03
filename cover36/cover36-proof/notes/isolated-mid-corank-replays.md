# Isolated low graph replays for 36-point coranks five and six

The degree-seven class cap is six, with at most one size-six regular class. Each regular instance's outgoing excess constraint for whole class variables has right-hand side 25, which includes its own coefficient four. The actual pair excess is 21. The two-class outside-cover bound is q(19−S)≥36−S for overlap q and combined class size S. These are the 36-point counts.

At corank five there are eight retained low masks. For 3≤η≤11, there are η−3 twins and 11−η singletons. The bound f≥η−2 ensures a regular support. The residual Gram cut from covering-42-isolated-corank-five.md applies because the retained rows again have size six and pair intersection three. At most four singleton coordinates can be charged by degree-seven cost-one points. The general cost bound is 29−2f, so f≥ceil((29−η−min(12,3(11−η)))/2) as well. At corank six there are seven retained masks. For 2≤η≤9, there are η−2 twins and 9−η singletons, with f≥4+η and cost-one bound 35−2f. Each geometry has 22 unlabeled base low sets. The code then assigns twin roles, enumerates all regular support families and checks exact capacities and necessary costs using integer-verified certificates. At the lowest f, a family with a single regular class is permitted.

All nine isolated corank-five groups are excluded. In surplus order 3 through 11 their verified certificate counts are 567, 1,805, 6,248, 11,614, 14,354, 11,614, 4,995, 1,805, 567, for 53,569 total. Every case had an exact BigInt contradiction, with no unresolved system.

At isolated corank six, η=7, 8, and 9 are verified with 19,399, 6,332 and 2,324 exact certificates respectively. Other surplus groups remain in the running replay. The two programs accept an optional integer surplus that selects a disjoint group.

## Corank five

```js
"use strict";
const floor=eta=>Math.max(eta-2,Math.ceil((29-eta-Math.min(12,3*(11-eta)))/2));
const minTypes=eta=>Math.ceil((floor(eta)-1)/5);
const weights=new Uint8Array(8192);
for(let x=1;x<8192;x++)weights[x]=1+weights[x&(x-1)];
const inventory=(()=>{
const FULL=(1<<13)-1;
const weight=Array.from({length:FULL+1},()=>0);
for(let x=1;x<=FULL;x++)weight[x]=1+weight[x&(x-1)];
const pc=x=>weight[x];
const masks=d=>weight.flatMap((v,m)=>v===d?[m]:[]);
const six=masks(6), seven=masks(7);
function inventory(eta){
 const out=[];
 function visit(low,parts,pool,regular,all){
  if(low.length===8){out.push({low,high:regular,H:[...regular,...all.filter(h=>!regular.includes(h))]});return;}
  const twin=low.length<eta-3;
  const nextTwin=low.length+1<eta-3;
  for(const x of pool){
   if(parts.some(p=>{
    const no=p&~x, yes=p&x;
    return no!==0&&yes>=2*(no&-no);
   }))continue;
   const withLow=y=>low.every(z=>x&y&z);
   const F=regular.filter(y=>pc(x&y)===3&&withLow(y));
   if(F.length<1)continue;
   const H=all.filter(y=>pc(x&y)>=3&&pc(x&y)<=(twin?3:6)&&withLow(y));
   const next=(twin&&!nextTwin?six:pool).filter(y=>(twin&&!nextTwin||y>x)&&pc(x&y)===3&&withLow(y));
   visit([...low,x],parts.flatMap(p=>[p&x,p&~x].filter(Boolean)),next,F,H);
  }
 }
 visit([],[FULL],six,seven,[...seven,...Array.from({length:Math.min(6,eta)},(_,i)=>masks(8+i)).flat()]);
 return out;
}
return inventory;})();
const groups=(()=>{const pc=m=>weights[m];
function groups(eta,{low,high}){
 const out=[];
 const visit=(chosen,pool)=>{
  if(chosen.length>=minTypes(eta)){
   // Each degree-seven class contains at most six.
   // For any two classes with overlap above three, the pair-excess budgets bound each partner's multiplicity.
   const cap=chosen.map(h=>Math.min(6,Math.floor((25-chosen.reduce((a,j)=>a+(h===j?0:pc(h&j)-3),0))/4)));
   if(cap.every(x=>x>=1)&&cap.reduce((a,b)=>a+b,0)>=floor(eta))out.push(chosen);
  }
  if(chosen.length+pool.length<minTypes(eta))return;
  for(let i=0;i<pool.length;i++){
   const x=pool[i], next=pool.slice(i+1).filter(y=>pc(x&y)>=3&&low.every(z=>z&x&y)&&chosen.every(z=>z&x&y));
   visit([...chosen,x],next);
  }
 };
 visit([],high);return out;
}
return groups;})();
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
const pc=m=>weights[m];
function model(eta,{low,H}){
 const L=low.slice(eta-3), mode=H.map(m=>{
  const q=L.map(r=>pc(m&r)-3), d=pc(m), charge=q.reduce((a,b)=>a+b,0);
  return {m,q,d,regular:d===7&&charge===0,unit:d===7&&charge===1};
 });
 const eq=[], rhs=[];
 for(let j=0;j<13;j++){
  eq.push(H.map(m=>Number(Boolean(m&(1<<j)))));
  rhs.push(19-low.reduce((a,m,i)=>a+(m&(1<<j)?(i<eta-3?2:1):0),0));
 }
 for(let j=0;j<L.length;j++){eq.push(mode.map(h=>h.q[j]));rhs.push(3);}
 if(eta){eq.push(mode.map(h=>h.d-7));rhs.push(eta);}
 eq.push(H.map(()=>1));rhs.push(31-eta);
 const A=[...eq,...eq.map(row=>row.map(x=>-x)),mode.map(h=>-Number(h.regular)),mode.map(h=>Number(h.unit)),mode.map(h=>-2*Number(h.regular)-Number(h.unit)-Number(h.d===8&&h.q.every(x=>x===0)))];
 const b=[...rhs,...rhs.map(x=>-x),-floor(eta),12,-29];
 return {A,b,mode};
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
return {model,certificate,maximize};})();
const solve=(()=>{
const pc=m=>weights[m];
function solve(eta,input,groups,lp){
 const report={seen:0,bad:0,uncertain:0,live:[],error:[]};
 for(const z of input){
  for(const F of groups(eta,z)){
   report.seen++;
   const keep=new Set(F), reg=new Set(z.high);
   const H=z.H.filter(h=>keep.has(h)||(!reg.has(h)&&F.every((r,i)=>pc(h&r)>=3&&z.low.every(l=>h&r&l)&&F.slice(0,i).every(s=>h&r&s))));
   const {A,b,mode}=lp.model(eta,{low:z.low,H});
   const J=F.map(f=>H.indexOf(f));
   const rhs=b.map((x,i)=>J.reduce((t,j)=>t-A[i][j],x));
   for(const j of J){
    const h=H[j], cap=Math.min(6,Math.floor((25-F.reduce((a,r)=>a+(h===r?0:pc(h&r)-3),0))/4));
    A.push(H.map((_,k)=>Number(k===j)));rhs.push(cap-1);
    A.push(H.map((r,k)=>k===j?4:pc(h&r)-3));
    rhs.push(25-J.reduce((t,k)=>t+(k===j?4:pc(h&H[k])-3),0));
   }
   for(let i=0;i<J.length;i++)for(let j=i+1;j<J.length;j++){
    const q=pc(H[J[i]]&H[J[j]]);
    A.push(H.map((_,k)=>Number(k===J[i]||k===J[j])));
    rhs.push(Math.floor((19*q-36)/(q-1))-2);
   }
   try {
    const ans=lp.maximize(A,rhs,mode.map(()=>0));
    if(ans.dual){
     if(lp.certificate(A,rhs,ans.dual))report.bad++;
     else {report.uncertain++;report.error.push({low:z.low,F});}
    }else report.live.push({low:z.low,F,H,solution:ans.solution});
   }catch(e){report.uncertain++;report.error.push({low:z.low,F,msg:String(e)});}
  }
 }
 return report;
}
return solve;})();

const canon=(()=>{
function canon(low,twins){
 const columns=Array.from({length:13},(_,j)=>low.reduce((m,h,i)=>m|((h&(1<<j))?1<<i:0),0));
 let row=low.map((_,i)=>Number(i<twins)), col=columns.map(()=>2), colors=twins>0&&twins<8?3:2;
 for(let j=0;j<22;j++){
  const a=row.map((c,i)=>[c,...col.filter((_,k)=>columns[k]&(1<<i)).sort((a,b)=>a-b)].join(","));
  const b=col.map((c,k)=>[c,...row.filter((_,i)=>columns[k]&(1<<i)).sort((a,b)=>a-b)].join(","));
  const keys=[...new Set([...a,...b])].sort(), ids=new Map(keys.map((x,i)=>[x,i]));
  row=a.map(x=>ids.get(x));col=b.map(x=>ids.get(x));
  if(keys.length===colors)break;
  colors=keys.length;
 }
 const groups=[...new Set(row)].sort((a,b)=>a-b).map(c=>row.flatMap((v,i)=>v===c?[i]:[]));
 let best=null;
 function orient(group,remain,order){
  if(group===groups.length){
   const sig=columns.map(x=>String.fromCharCode(order.reduce((n,k,j)=>n|((x&(1<<k))?1<<j:0),0))).sort().join("");
   if(best===null||sig<best)best=sig;return;
  }
  if(!remain.length){orient(group+1,groups[group+1]||[],order);return;}
  for(let i=0;i<remain.length;i++)orient(group,remain.filter((_,j)=>i!==j),[...order,remain[i]]);
 }
 orient(0,groups[0],[]);
 return groups.map(g=>Number(g[0]<twins)).join("")+"/"+groups.map(g=>g.length).join(",")+"/"+best;
}
return canon;})();
const W=weights;

function withRoles(base,canon,eta){
 const out=new Map(), widths=Array.from({length:8192},(_,i)=>i).filter(h=>W[h]>=7&&W[h]<=7+eta);
 const t=eta-3;
 for(const {low,high} of base.values()){
  if(high.length<minTypes(eta))continue;
  const basePool=widths.filter(h=>low.every((l,i)=>W[h&l]>=3&&low.slice(0,i).every(r=>h&l&r)));
  for(let flag=0;flag<256;flag++)if(W[flag]===t){
   const twin=low.filter((l,i)=>flag&(1<<i)), single=low.filter((l,i)=>!(flag&(1<<i)));
   const roles=[...twin,...single], k=canon(roles,t);
   if(!out.has(k)){
    const rest=basePool.filter(h=>!high.includes(h)&&twin.every(l=>W[h&l]===3));
    out.set(k,{low:roles,high,H:[...high,...rest]});
   }
  }
 }
 return [...out.values()];
}

function baseShapes(){
 const base=new Map();
 for(const shape of inventory(11)){
  const key=canon(shape.low,0);
  if(!base.has(key))base.set(key,shape);
 }
 return base;
}


const base=baseShapes();
if(base.size!==22)throw Error("Unexpected base low inventory");
const sel=process.argv[2]===undefined?null:Number(process.argv[2]);
if(sel!==null&&(!Number.isInteger(sel)||sel<3||sel>11))throw Error("Invalid surplus");
for(let eta=3;eta<=11;eta++){
 if(sel!==null&&eta!==sel)continue;
 const z=withRoles(base,canon,eta),a=solve(eta,z,groups,lp);
 console.log({u:5,eta,lows:z.length,cases:a.seen,certificates:a.bad,remaining:a.live.length,uncertain:a.uncertain});
 if(a.seen!==a.bad||a.live.length||a.uncertain)throw Error("Open systems");
}
```

## Corank six

```js
"use strict";
const floor=eta=>4+eta;
const minTypes=eta=>Math.ceil((floor(eta)-1)/5);
const weights=new Uint8Array(8192);
for(let x=1;x<8192;x++)weights[x]=1+weights[x&(x-1)];
const inventory=(()=>{
const FULL=(1<<13)-1;
const weight=Array.from({length:FULL+1},()=>0);
for(let x=1;x<=FULL;x++)weight[x]=1+weight[x&(x-1)];
const pc=x=>weight[x];
const masks=d=>weight.flatMap((v,m)=>v===d?[m]:[]);
const six=masks(6), seven=masks(7);
function inventory(eta){
 const out=[];
 function visit(low,parts,pool,regular,all){
  if(low.length===7){out.push({low,high:regular,H:[...regular,...all.filter(h=>!regular.includes(h))]});return;}
  const twin=low.length<eta-2;
  const nextTwin=low.length+1<eta-2;
  for(const x of pool){
   if(parts.some(p=>{
    const no=p&~x, yes=p&x;
    return no!==0&&yes>=2*(no&-no);
   }))continue;
   const withLow=y=>low.every(z=>x&y&z);
   const F=regular.filter(y=>pc(x&y)===3&&withLow(y));
   if(F.length<1)continue;
   const H=all.filter(y=>pc(x&y)>=3&&pc(x&y)<=(twin?3:6)&&withLow(y));
   const next=(twin&&!nextTwin?six:pool).filter(y=>(twin&&!nextTwin||y>x)&&pc(x&y)===3&&withLow(y));
   visit([...low,x],parts.flatMap(p=>[p&x,p&~x].filter(Boolean)),next,F,H);
  }
 }
 visit([],[FULL],six,seven,[...seven,...Array.from({length:Math.min(6,eta)},(_,i)=>masks(8+i)).flat()]);
 return out;
}
return inventory;})();
const groups=(()=>{const pc=m=>weights[m];
function groups(eta,{low,high}){
 const out=[];
 const visit=(chosen,pool)=>{
  if(chosen.length>=minTypes(eta)){
   // Each degree-seven class contains at most six.
   // For any two classes with overlap above three, the pair-excess budgets bound each partner's multiplicity.
   const cap=chosen.map(h=>Math.min(6,Math.floor((25-chosen.reduce((a,j)=>a+(h===j?0:pc(h&j)-3),0))/4)));
   if(cap.every(x=>x>=1)&&cap.reduce((a,b)=>a+b,0)>=floor(eta))out.push(chosen);
  }
  if(chosen.length+pool.length<minTypes(eta))return;
  for(let i=0;i<pool.length;i++){
   const x=pool[i], next=pool.slice(i+1).filter(y=>pc(x&y)>=3&&low.every(z=>z&x&y)&&chosen.every(z=>z&x&y));
   visit([...chosen,x],next);
  }
 };
 visit([],high);return out;
}
return groups;})();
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
const pc=m=>weights[m];
function model(eta,{low,H}){
 const L=low.slice(eta-2), mode=H.map(m=>{
  const q=L.map(r=>pc(m&r)-3), d=pc(m), charge=q.reduce((a,b)=>a+b,0);
  return {m,q,d,regular:d===7&&charge===0,unit:d===7&&charge===1};
 });
 const eq=[], rhs=[];
 for(let j=0;j<13;j++){
  eq.push(H.map(m=>Number(Boolean(m&(1<<j)))));
  rhs.push(19-low.reduce((a,m,i)=>a+(m&(1<<j)?(i<eta-2?2:1):0),0));
 }
 for(let j=0;j<L.length;j++){eq.push(mode.map(h=>h.q[j]));rhs.push(3);}
 if(eta){eq.push(mode.map(h=>h.d-7));rhs.push(eta);}
 eq.push(H.map(()=>1));rhs.push(31-eta);
 const A=[...eq,...eq.map(row=>row.map(x=>-x)),mode.map(h=>-Number(h.regular)),mode.map(h=>Number(h.unit)),mode.map(h=>-2*Number(h.regular)-Number(h.unit)-Number(h.d===8&&h.q.every(x=>x===0)))];
 const b=[...rhs,...rhs.map(x=>-x),-floor(eta),21,-35];
 return {A,b,mode};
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
return {model,certificate,maximize};})();
const solve=(()=>{
const pc=m=>weights[m];
function solve(eta,input,groups,lp){
 const report={seen:0,bad:0,uncertain:0,live:[],error:[]};
 for(const z of input){
  for(const F of groups(eta,z)){
   report.seen++;
   const keep=new Set(F), reg=new Set(z.high);
   const H=z.H.filter(h=>keep.has(h)||(!reg.has(h)&&F.every((r,i)=>pc(h&r)>=3&&z.low.every(l=>h&r&l)&&F.slice(0,i).every(s=>h&r&s))));
   const {A,b,mode}=lp.model(eta,{low:z.low,H});
   const J=F.map(f=>H.indexOf(f));
   const rhs=b.map((x,i)=>J.reduce((t,j)=>t-A[i][j],x));
   for(const j of J){
    const h=H[j], cap=Math.min(6,Math.floor((25-F.reduce((a,r)=>a+(h===r?0:pc(h&r)-3),0))/4));
    A.push(H.map((_,k)=>Number(k===j)));rhs.push(cap-1);
    A.push(H.map((r,k)=>k===j?4:pc(h&r)-3));
    rhs.push(25-J.reduce((t,k)=>t+(k===j?4:pc(h&H[k])-3),0));
   }
   for(let i=0;i<J.length;i++)for(let j=i+1;j<J.length;j++){
    const q=pc(H[J[i]]&H[J[j]]);
    A.push(H.map((_,k)=>Number(k===J[i]||k===J[j])));
    rhs.push(Math.floor((19*q-36)/(q-1))-2);
   }
   try {
    const ans=lp.maximize(A,rhs,mode.map(()=>0));
    if(ans.dual){
     if(lp.certificate(A,rhs,ans.dual))report.bad++;
     else {report.uncertain++;report.error.push({low:z.low,F});}
    }else report.live.push({low:z.low,F,H,solution:ans.solution});
   }catch(e){report.uncertain++;report.error.push({low:z.low,F,msg:String(e)});}
  }
 }
 return report;
}
return solve;})();

const canon=(()=>{
function canon(low,twins){
 const columns=Array.from({length:13},(_,j)=>low.reduce((m,h,i)=>m|((h&(1<<j))?1<<i:0),0));
 let row=low.map((_,i)=>Number(i<twins)), col=columns.map(()=>2), colors=twins>0&&twins<7?3:2;
 for(let j=0;j<22;j++){
  const a=row.map((c,i)=>[c,...col.filter((_,k)=>columns[k]&(1<<i)).sort((a,b)=>a-b)].join(","));
  const b=col.map((c,k)=>[c,...row.filter((_,i)=>columns[k]&(1<<i)).sort((a,b)=>a-b)].join(","));
  const keys=[...new Set([...a,...b])].sort(), ids=new Map(keys.map((x,i)=>[x,i]));
  row=a.map(x=>ids.get(x));col=b.map(x=>ids.get(x));
  if(keys.length===colors)break;
  colors=keys.length;
 }
 const groups=[...new Set(row)].sort((a,b)=>a-b).map(c=>row.flatMap((v,i)=>v===c?[i]:[]));
 let best=null;
 function orient(group,remain,order){
  if(group===groups.length){
   const sig=columns.map(x=>String.fromCharCode(order.reduce((n,k,j)=>n|((x&(1<<k))?1<<j:0),0))).sort().join("");
   if(best===null||sig<best)best=sig;return;
  }
  if(!remain.length){orient(group+1,groups[group+1]||[],order);return;}
  for(let i=0;i<remain.length;i++)orient(group,remain.filter((_,j)=>i!==j),[...order,remain[i]]);
 }
 orient(0,groups[0],[]);
 return groups.map(g=>Number(g[0]<twins)).join("")+"/"+groups.map(g=>g.length).join(",")+"/"+best;
}
return canon;})();
const W=weights;

function withRoles(base,canon,eta){
 const out=new Map(), widths=Array.from({length:8192},(_,i)=>i).filter(h=>W[h]>=7&&W[h]<=7+eta);
 const t=eta-2;
 for(const {low,high} of base.values()){
  if(high.length<minTypes(eta))continue;
  const basePool=widths.filter(h=>low.every((l,i)=>W[h&l]>=3&&low.slice(0,i).every(r=>h&l&r)));
  for(let flag=0;flag<128;flag++)if(W[flag]===t){
   const twin=low.filter((l,i)=>flag&(1<<i)), single=low.filter((l,i)=>!(flag&(1<<i)));
   const roles=[...twin,...single], k=canon(roles,t);
   if(!out.has(k)){
    const rest=basePool.filter(h=>!high.includes(h)&&twin.every(l=>W[h&l]===3));
    out.set(k,{low:roles,high,H:[...high,...rest]});
   }
  }
 }
 return [...out.values()];
}

function baseShapes(){
 const base=new Map();
 for(const shape of inventory(9)){
  const key=canon(shape.low,0);
  if(!base.has(key))base.set(key,shape);
 }
 return base;
}


const base=baseShapes();
if(base.size!==22)throw Error("Unexpected base low inventory");
const sel=process.argv[2]===undefined?null:Number(process.argv[2]);
if(sel!==null&&(!Number.isInteger(sel)||sel<2||sel>9))throw Error("Invalid surplus");
for(let eta=2;eta<=9;eta++){
 if(sel!==null&&eta!==sel)continue;
 const z=withRoles(base,canon,eta),a=solve(eta,z,groups,lp);
 console.log({u:6,eta,lows:z.length,cases:a.seen,certificates:a.bad,remaining:a.live.length,uncertain:a.uncertain});
 if(a.seen!==a.bad||a.live.length||a.uncertain)throw Error("Open systems");
}
```
