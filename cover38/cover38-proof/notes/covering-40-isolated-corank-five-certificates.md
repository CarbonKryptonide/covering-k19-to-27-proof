# Exact exclusion of all isolated corank-five cases at 40 points

This proof covers nonsaturated 13-block candidates whose corank-five low graph consists entirely of twins and isolated singleton lows. The corank and cost setup is in ./covering-40-low-coranks.md. There are 7+η low points, corank five gives rank eight, and there are η−1 twin classes and 9−η singleton classes. Thus η is from one to nine. After retaining one representative of each twin, there are eight distinct weight-six masks with every pair meeting in exactly three.

Let f be the number of regular high points. In this profile E=0, so f≥6+η and the number of cost-one high points is at least 39−2f. The two cost-one types are a degree-seven point with one low excess unit and a degree-eight point with no low excess at all. The 42-point rank argument in ./covering-42-isolated-corank-five.md depends only on the eight weight-six low masks, their pair intersections, and the width thirteen. It gives at most four low coordinates with a degree-seven unit charge. Therefore there are at most min(12,3(9−η)) unit points and f≥ceil((39−η−min(12,3(9−η)))/2). The minimum of the resulting bounds is eleven, so at least two regular classes of distinct masks are required.

A degree-seven class has size at most six. There cannot be two size-six classes. With intersection three, the three shared blocks have room for only 27 outside incidences although 28 outside points need coverage with the fixed pair. With intersection at least four, either class uses at least six outgoing excess units against the other class after spending 20 on its own copies. Its total allowance is 23. It follows that at least ceil((f−1)/5) distinct regular masks are needed.

## Compact enumeration

First enumerate all possible unlabeled sets of eight low masks by sorting the masks and assigning the lowest available block labels within each previously equal incidence part. This contains a representative of each equivalence class. In each block orbit, choose the lexicographically least sorted low sequence. If a row skips a lower block label in its current part, exchanging that label with an included higher label leaves the earlier rows unchanged, lowers the current row, and cannot raise the resorted suffix. For this enumeration keep sets admitting at least two potential regular masks, including when the two masks might only supply eleven points. The proof avoids needing any separate three-class Gram screen.

To remove duplicate low sets, regard each column as its eight-bit incidence signature across the lows. Refine color classes of rows and columns by their vectors of neighbor colors, with a distinct initial row color for the twin role when roles are assigned. Compare the sorted column signatures over all row permutations that preserve the final color groups. The minimum, including the row group sizes and twin roles, is used as a key. Equal keys give an actual row and column relabeling with identical roles. The unlabeled step leaves 22 low shapes. For each η, all subsets of η−1 lows are tried as twins and the role-aware key reduces duplicates. Degree-seven or larger candidate high masks meet all lows in at least three and all twins in exactly three, and meet the triple condition with each pair of distinct low masks.

Enumerate the exact sets of regular support masks subject to the pair and triple checks with one another and all lows. Reject a family only if the sum of separate class capacity bounds is below f's lower bound. Its positive regular multiplicities are shifted by one. All remaining nonregular masks must be pair and triple compatible with each fixed regular mask and every low. Impose the thirteen exact block sizes, total high count, high degree surplus, exact singleton low deficits, the cost-one lower bound and unit upper bound. For each regular class, the excess inequality is 4x_h+Σ_{r≠h} (|r∩h|−3)x_r≤27. For any two fixed regular classes of total size S and intersection q, require q(21−S)≥40−S. The relaxation leaves checks involving only nonregular masks free. Floating point proposes coefficients only. BigInt verifies each Farkas certificate and any unverified system causes the script to fail.

| Degree surplus η | Low shapes with twin roles | Verified certificates |
| --- | --- | --- |
| 1 | 20 | 304 |
| 2 | 69 | 914 |
| 3 | 199 | 2457 |
| 4 | 373 | 4506 |
| 5 | 523 | 11448 |
| 6 | 373 | 4506 |
| 7 | 199 | 2457 |
| 8 | 69 | 914 |
| 9 | 20 | 304 |

All 27,810 systems are infeasible. This closes the isolated cases only, including the isolated member of each of the slow (u,η)=(5,1),(5,2) inventories.

## Standalone Node.js replay

```js
"use strict";
const floor=eta=>Math.max(6+eta,Math.ceil((39-eta-Math.min(12,3*(9-eta)))/2));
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
  const twin=low.length<eta-1;
  const nextTwin=low.length+1<eta-1;
  for(const x of pool){
   if(parts.some(p=>{
    const no=p&~x, yes=p&x;
    return no!==0&&yes>=2*(no&-no);
   }))continue;
   const withLow=y=>low.every(z=>x&y&z);
   const F=regular.filter(y=>pc(x&y)===3&&withLow(y));
   if(F.length<2)continue;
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
   const cap=chosen.map(h=>Math.min(6,Math.floor((27-chosen.reduce((a,j)=>a+(h===j?0:pc(h&j)-3),0))/4)));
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
 const L=low.slice(eta-1), mode=H.map(m=>{
  const q=L.map(r=>pc(m&r)-3), d=pc(m), charge=q.reduce((a,b)=>a+b,0);
  return {m,q,d,regular:d===7&&charge===0,unit:d===7&&charge===1};
 });
 const eq=[], rhs=[];
 for(let j=0;j<13;j++){
  eq.push(H.map(m=>Number(Boolean(m&(1<<j)))));
  rhs.push(21-low.reduce((a,m,i)=>a+(m&(1<<j)?(i<eta-1?2:1):0),0));
 }
 for(let j=0;j<L.length;j++){eq.push(mode.map(h=>h.q[j]));rhs.push(3);}
 if(eta){eq.push(mode.map(h=>h.d-7));rhs.push(eta);}
 eq.push(H.map(()=>1));rhs.push(33-eta);
 const A=[...eq,...eq.map(row=>row.map(x=>-x)),mode.map(h=>-Number(h.regular)),mode.map(h=>Number(h.unit)),mode.map(h=>-2*Number(h.regular)-Number(h.unit)-Number(h.d===8&&h.q.every(x=>x===0)))];
 const b=[...rhs,...rhs.map(x=>-x),-floor(eta),12,-39];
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
    const h=H[j], cap=Math.min(6,Math.floor((27-F.reduce((a,r)=>a+(h===r?0:pc(h&r)-3),0))/4));
    A.push(H.map((_,k)=>Number(k===j)));rhs.push(cap-1);
    A.push(H.map((r,k)=>k===j?4:pc(h&r)-3));
    rhs.push(27-J.reduce((t,k)=>t+(k===j?4:pc(h&H[k])-3),0));
   }
   for(let i=0;i<J.length;i++)for(let j=i+1;j<J.length;j++){
    const q=pc(H[J[i]]&H[J[j]]);
    A.push(H.map((_,k)=>Number(k===J[i]||k===J[j])));
    rhs.push(Math.floor((21*q-40)/(q-1))-2);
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
 const t=eta-1;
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
 for(const shape of inventory(9)){
  const key=canon(shape.low,0);
  if(!base.has(key))base.set(key,shape);
 }
 return base;
}

const expected=[[20,304],[69,914],[199,2457],[373,4506],[523,11448],[373,4506],[199,2457],[69,914],[20,304]];
const base=baseShapes();
if(base.size!==22)throw Error("Unexpected low incidence inventory");
const one=Number(process.argv[2]??0);
if(!Number.isInteger(one)||one<0||one>9)throw Error("Use 1 through 9, or omit to run all");
const active=one?[one]:[1,2,3,4,5,6,7,8,9];
for(const eta of active){
 const shapes=withRoles(base,canon,eta);
 const r=solve(eta,shapes,groups,lp);
 const [lowCount,families]=expected[eta-1];
 console.log({eta,lowShapes:shapes.length,families:r.seen,certificates:r.bad,uncertain:r.uncertain,remaining:r.live.length});
 if(shapes.length!==lowCount||r.seen!==families||r.bad!==families||r.uncertain||r.live.length)throw Error("Incomplete proof");
}
```

