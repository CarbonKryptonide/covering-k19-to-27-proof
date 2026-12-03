# Five saturated pairs are excluded at 36 points

The starting matching lemma is in saturated-matching.md. For a fixed pair in a five-pair matching set s=4, and let p,q be the numbers of other blocks through the two endpoints. It suffices to exclude p+q≥10. Then every pair has a degree-six endpoint, allowing the sign check below to exhaust all remaining cases together.

## Trace screen

The sides X,Y each contain 17 points. Use Y loads 9+h. The losses from trace maxima are h² in P/Q and h²−h in N, with total at most 123−9r+s for r=p+q. The Y loads of the two supporting columns for a satellite match sum to 18, so their h values negate. Side exchange takes H=Σh to |N|−H. The minimum low counts on X and Y are max(0,r+H−8) and max(0,3−H). Each original endpoint has degree six precisely when its residual group size is four. Together there are at least five degree-six points.

A residual low has five slots with at least two in each of P and Q, and its two endpoint subgroups each cover all 17 opposite points. It meets at least one support of each satellite pair, and at most one pair of supports in both columns. The latter identifies its unique mate. The total opposite trace must reach 51 if unmatched and 50 if matched. Any further occurrence uses the cross slack. The local checker enforces excess and block capacities for the selected low points. A same-side low pair needs at least two common residual slots and must cover all 17 opposite points there. A low unmatched point has three units of excess over the pair floor of three. A matched low has four such units against all nonmates. Copies of an unmatched low mask consume three excess units each. The rank cut uses the Gram 3I+E+2J of the selected unmatched residual lows and at most 11 residual columns. If z unmatched rows have b positive row deficits in 3I+E, the alternating zero-deficit component decomposition implies z+b≤22. The mandatory total external excess against the two original endpoints bounds b below.

For each surviving trace, a linear relaxation enforces both side sizes, column loads on each side, one member of each satellite pair on each side, and the minimum low count. The mask eligibility uses the endpoint triple tests above for all degrees. The four-column subgroup screen enumerates local partitions into 2-, 3-, or 4-slot rows, discarding a pair of across-side partitions when two of their occurring 2-slot sets are complementary and hence cannot form a triple with the original endpoint. The remaining mask class bounds and compatibility checks are necessary relaxations. All 898 retained profiles have a BigInt Farkas certificate at the root. Group counts follow.

(4,7): 2265 profiles, 4 certificates. (5,6): 5321 profiles, 16 certificates. (4,6): 11178 profiles, 307 certificates. (5,5): 20087 profiles, 571 certificates.

## Sign check

Once r≥10 is excluded for every pair, select a degree-six endpoint in each pair. Each supporting block has six endpoints, and each endpoint occurs in six supporting blocks. A selected low endpoint's 108 incidences with all other points include 30 with other endpoints. The remaining 78 incidences with 26 ordinary points force exactly three per ordinary point. Each ordinary point therefore agrees with the low endpoint in precisely two of the other four supporting choices for every pair, in addition to the shared slot in the low endpoint's own pair. Complementarity gives the same supported balance against the other endpoint. Both signs must occur in each coordinate because a supporting block needs 13 ordinary points, out of 26.

Orient all support groups by one all-positive ordinary point and label endpoints using the first off-diagonal sign. The established sign check from covering-40-five-saturated-pairs.md depends only on these sign and triple constraints. It checks all 243 sign matrices and 7776 selections of lows, finding 192 cases through the endpoint and anchor screens and 0 compatible balanced ordinary patterns. A triple using a selected low uses a support block, because that endpoint has no free slots. This completes the five-pair exclusion.

## Trace replay

```js
"use strict";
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
   const traces=d.map((h,i)=>netSide?9+h:9-h+Number(i>=r));
   const capacities=traces.map((a,i)=>(i<r?18:19)-a);
   const unmatched=Math.max(0,minimum-s);
   const extraP=Math.max(0,capacities.slice(0,p).reduce((a,b)=>a+b,0)-p*(17-unmatched)-2*unmatched);
   const extraQ=Math.max(0,capacities.slice(p,r).reduce((a,b)=>a+b,0)-q*(17-unmatched)-2*unmatched);
   if(unmatched+Math.ceil((extraP+extraQ)/3)>22)return false;
   const exhaust=(candidates,used,left,pBudget,qBudget,mateMask,crossLeft)=>{
     if(left<=0)return capacities.every(v=>v<=17-minimum);
     if(capacities.some(v=>v>left+17-minimum))return false;
     for(let j=0;j<11;j++)if(capacities[j]>17-minimum+candidates.reduce((n,z)=>n+((z.m&(1<<j))?z.cap:0),0))return false;
     if(candidates.reduce((a,z)=>a+z.cap,0)<left)return false;
     for(let i=0;i<candidates.length;i++){
       const z=candidates[i], extraP=w[z.m&P]-2, extraQ=w[z.m&Q]-2;
       const bit=z.matched<0?0:1<<z.matched;
       const cross=z.counts.reduce((a,j)=>a+traces[j],0)-(bit?50:51);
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
         return hits>=17;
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
   return exhaust(pool,[],minimum,p===4?4:18*(p+2)-104,q===4?4:18*(q+2)-104,0,slack);
 }

 function test(H,slack){
   if(2*H<n)return;
   profiles++;
   let a=0,b=0, ax=0,by=0; const poolA=[],poolB=[];
   for(const z of masks){
     const c=z.counts;
     const net=d[c[0]]+d[c[1]]+d[c[2]]+d[c[3]]+d[c[4]];
     const left=-net+5-z.pq;
     const goal=z.matched===-1?6:5; const Popp=c.reduce((n,j)=>n+((P&(1<<j))?9+d[j]:0),0),Qopp=c.reduce((n,j)=>n+((Q&(1<<j))?9+d[j]:0),0); const Pback=18*w[z.m&P]-Popp,Qback=18*w[z.m&Q]-Qopp;
     if(net>=goal&&net-goal<=slack&&Popp >=17&&Qopp >=17){poolA.push(z);if(z.matched<0)a+=z.cap;else ax|=1<<z.matched;}
     if(left>=goal&&left-goal<=slack&&Pback >=17&&Qback >=17){poolB.push(z);if(z.matched<0)b+=z.cap;else by|=1<<z.matched;}
   }
   a+=w[ax]; b+=w[by];
   if(a<r+H-8||b<3-H) return;
   max=Math.max(max,a+b);
   if(a+b>=5-Number(p===4)-Number(q===4)){
     if(!feasible(true,r+H-8,poolA,slack)||!feasible(false,3-H,poolB,slack))return;
     survivors++;
     if(examples.length<100000) examples.push({a,b,H,d:[...d]});
   }
 }
 function unpaired(g,i,lo,budget,H){
   if(g===3){test(H,budget);return;}
   if(i===groups[g].length){unpaired(g+1,0,-8,budget,H);return;}
   for(let a=lo;a<=8;a++){
     if(g===2&&a< -7)continue;
     const cost=a*a-(g===2?a:0);
     if(cost>budget)continue;
     d[groups[g][i]]=a;unpaired(g,i+1,a,budget-cost,H+a);
   }
 }
 function paired(i,lo,budget,H){
   if(i===s){unpaired(0,0,-8,budget,H);return;}
   for(let a=lo;a<=8;a++){
     const b=-a,cost=a*a+b*b;
     if(cost>budget)continue;
     d[i]=a;d[p+i]=b;paired(i+1,a,budget-cost,H);
   }
 }
 paired(0,-8,123-9*r+s,0);
 return {p,q,s,profiles,survivors,max,examples};
}

function exact(raw){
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
const group4cache=new Map();
function group4(d){
 const key=d.join(','); if(group4cache.has(key))return group4cache.get(key);
 const patterns=[[0,1],[0,2],[0,3],[1,2],[1,3],[2,3]];
 const f=(col)=>{
  const e=col.reduce((a,b)=>a+b,0)-34, results=new Map();
  if(e<0||e>4||col.some(x=>x<0||x>17))return results;
  for(let quad=0;2*quad<=e;quad++){
   const num=e-2*quad;
   for(let u0=0;u0<=num;u0++)for(let u1=0;u1+u0<=num;u1++)for(let u2=0;u2+u1+u0<=num;u2++){
    const t=[u0,u1,u2,num-u0-u1-u2];
    const y=col.map((x,j)=>x-quad-num+t[j]);
    if(y.some(x=>x<0))continue;
    const n=17-quad-num;
    for(let a=0;a<=Math.min(y[0],y[1]);a++)for(let b=0;b<=Math.min(y[0]-a,y[2]);b++){
     const c=y[0]-a-b, d=n-y[3]-a-b, f=y[1]-a-d, g=y[2]-b-d;
     if(Math.min(c,d,f,g)<0||c+f+g!==y[3])continue;
     const C=[a,b,c,d,f,g];
     const mask=C.reduce((x,s,j)=>x|(s>0?1<<j:0),0);
     let v=results.get(mask);if(!v){v=Array(16).fill(0);results.set(mask,v);}
     C.forEach((n,j)=>{const m=(1<<patterns[j][0])|(1<<patterns[j][1]);v[m]=Math.max(v[m],n);});
     t.forEach((n,j)=>{v[15^(1<<j)]=Math.max(v[15^(1<<j)],n);});
     v[15]=Math.max(v[15],quad);
    }
   }
  }
  return results;
 };
 const A=f(d.map(x=>9-x)), B=f(d.map(x=>9+x));
 const ca=Array(16).fill(0),cb=Array(16).fill(0);
 let ok=false;
 for(const [a,x] of A)for(const [b,y] of B){
  const bc=[0,1,2,3,4,5].reduce((n,j)=>n|((b&(1<<j))?1<<(5-j):0),0);
  if(a&bc)continue;
  ok=true;
  for(let j=0;j<16;j++){ca[j]=Math.max(ca[j],x[j]);cb[j]=Math.max(cb[j],y[j]);}
 }
 const z=ok?[ca,cb]:null;group4cache.set(key,z);return z;
}
const W=Array.from({length:2048},(_,i)=>i.toString(2).replace(/0/g,'').length);
const p=raw.p,q=raw.q,r=p+q,s=raw.s;
const from=0,to=raw.examples.length;
const NMAX=50000;
let report={done:0,nodes:0,cert:0,unfinished:0,found:0,excluded:0,badCert:0};
const pm=(1<<p)-1,qm=((1<<q)-1)<<p;
function search(z){
 const d=z.d, Y=d.map(x=>9+x), X=d.map((x,j)=>9-x+Number(j>=r));
 const slack=123-9*r+s-d.reduce((a,x,j)=>a+x*x-(j>=r?x:0),0);
 const group=[p===4?group4(d.slice(0,4)):null,q===4?group4(d.slice(p,r)):null];
 const caps=[17,17,...X,...Y,...Array(2*s).fill(1)];
 const data=[];
 for(let t=0;t<2;t++)for(let m=0;m<2048;m++){
  if(W[m]<5||W[m&pm]<2||W[m&qm]<2)continue;
  const share=Array.from({length:s},(_,i)=>W[m&((1<<i)|(1<<(p+i)))]);
  if(share.includes(0)||share.filter(x=>x===2).length>1)continue;
  const mate=share.indexOf(2),D=W[m]+1;
  const trace=t===0?Y:X;
  let x=0,a=0,b=0;
  for(let j=0;j<11;j++)if(m&(1<<j)){x+=trace[j];if(j<p)a+=trace[j];else if(j<r)b+=trace[j];}
  const goal=mate<0?51:50;
  if(a<17||b<17||x<goal||x>goal+slack)continue;
  const bound=Math.min(mate<0?1+Math.floor((18*D-105)/(D-3)):1,group[0]?group[0][t][m&pm]:100,group[1]?group[1][t][(m&qm)>>p]:100);
  if(bound<1)continue;
  data.push({m,t,mate,D,bound});
 }
 const link=(a,b)=>{
  const v=a.m&b.m;
  const weighted=trace=>trace.reduce((z,t,j)=>z+(v&(1<<j)?t:0),0);
  if(a.t===b.t)return W[v]>=2&&weighted(a.t===0?Y:X)>=17;
  if(!(v&pm)||!(v&qm))return false;
  if(weighted(X)-W[v]<16||weighted(Y)-W[v]<16)return false;
  if(a.mate>=0&&a.mate===b.mate)return W[v]===2;
  return W[v]>=3;
 };
 const trip=(a,b,c)=>a.t===b.t&&b.t===c.t||Boolean(a.m&b.m&c.m);
 const C=data.map(({t,m,mate})=>[Number(!t),t,...[0,1].flatMap(u=>d.map((_,j)=>Number(u===t&&Boolean(m&(1<<j))))),...[0,1].flatMap(u=>Array.from({length:s},(_,j)=>Number(u===t&&mate===j)))]);
 const pair=data.map(a=>data.map(b=>link(a,b)));
 const loNeeded=5-Number(p===4)-Number(q===4);
 let nodes=0;
 function dfs(P,B,U){
  report.nodes++;nodes++;if(nodes>NMAX)return null;
  const op=[...B.keys()];
  const b=caps.map((v,j)=>v-op.reduce((a,i)=>a+C[i][j]*B.get(i),0));
  if(b.some(n=>n<0))return false;
  const lows=op.reduce((a,i)=>a+(data[i].D===6?B.get(i):0),0);
  if(lows<loNeeded&&!P.some(i=>data[i].D===6))return false;
  if(P.length===0)return b.every(n=>n===0)?[...B]:false;
  const R=b.map((_,j)=>P.map(i=>C[i][j]));
  const A=[...R,...R.map(r=>r.map(x=>-x))], rhs=[...b,...b.map(x=>-x)];
  if(lows<loNeeded){A.push(P.map(i=>data[i].D===6?-1:0));rhs.push(lows-loNeeded);}
  for(const [i,u] of U){
   const j=P.indexOf(i);if(j<0)continue;
   A.push(P.map((_,k)=>Number(k===j)));rhs.push(u-(B.get(i)??0));
  }
  const t=maximize(A,rhs,P.map(i=>Number(data[i].D===6)));
  if(t.dual){
   for(let d=1;d<=20000;d++){
    const z=t.dual.map(x=>Math.round(x*d));
    if(z.some((v,j)=>v<0||!Number.isSafeInteger(v)))continue;
    const y=z.map(BigInt);
    if(y.reduce((a,x,j)=>a+x*BigInt(rhs[j]),0n)>=0n)continue;
    if(P.every((_,j)=>y.reduce((a,x,k)=>a+x*BigInt(A[k][j]),0n)>=0n)){report.cert++;return false;}
   }
   report.badCert++;return null;
  }
  if(!t.solution)return null;
  const T=new Map(B);t.solution.forEach((n,j)=>{const i=P[j];if(n>1e-7)T.set(i,n+(B.get(i)??0));});
  const ids=[...T.keys()];let next,score=-1;
  const focus=L=>{
   const o=L.filter(i=>!B.has(i)).sort((a,b)=>T.get(b)-T.get(a));if(!o.length)throw Error('mandatory conflict');
   const v=L.reduce((a,i)=>a+Math.min(6,T.get(i)),0)+4*(3-L.length)+3*(L.length-o.length);
   if(v>score){score=v;next=o[0];}
  };
  for(let a=0;a<ids.length;a++)for(let b=a+1;b<ids.length;b++){
   const i=ids[a],j=ids[b];if(!pair[i][j]){focus([i,j]);continue;}
   for(let c=b+1;c<ids.length;c++){const k=ids[c];if(!trip(data[i],data[j],data[k]))focus([i,j,k]);}
  }
  if(next!==undefined){
   const S=new Map(B);S.set(next,1);
   const include=dfs(P.filter(i=>pair[i][next]&&op.every(j=>trip(data[i],data[j],data[next]))&&(U.get(i)??data[i].bound)>(S.get(i)??0)),S,U);
   if(Array.isArray(include))return include;
   const omit=dfs(P.filter(i=>i!==next),B,U);
   if(Array.isArray(omit))return omit;
   return include===false&&omit===false?false:null;
  }
  for(const i of ids)if(T.get(i)>data[i].bound+1e-6){const u=new Map(U);u.set(i,data[i].bound);return dfs(P,B,u);}
  const frac=ids.find(i=>Math.abs(T.get(i)-Math.round(T.get(i)))>1e-6);
  if(frac!==undefined){
   const k=Math.floor(T.get(frac)),s=new Map(B),u=new Map(U);s.set(frac,k+1);u.set(frac,k);
   const a=dfs(P.filter(i=>i!==frac||(U.get(i)??data[i].bound)>k+1),s,U);if(Array.isArray(a))return a;
   const b=dfs(P.filter(i=>i!==frac||k>(B.get(i)??0)),B,u);if(Array.isArray(b))return b;
   return a===false&&b===false?false:null;
  }
  return [...T].map(([i,n])=>({...data[i],n}));
 }
 return dfs(data.map((_,i)=>i),new Map,new Map);
}
for(let i=from;i<to;i++){const out=search(raw.examples[i]);report.done++;if(out===null)report.unfinished++;else if(out===false)report.excluded++;else {report.found++;console.log({i,witness:out});}}
return {from,to,...report};

}
const expected=[[4,7,2265,4],[5,6,5321,16],[4,6,11178,307],[5,5,20087,571]];
for(const [p,q,profiles,cert] of expected){
 const raw=screen(p,q,4),r=exact(raw);
 if(raw.profiles!==profiles||raw.survivors!==cert||r.excluded!==cert||r.cert!==cert||r.nodes!==cert||r.found||r.unfinished||r.badCert)throw Error("Incomplete trace proof");
 console.log({p,q,profiles,...r});
}
```

## Sign replay

```js
console.log((()=>{
const n=5,full=(1<<n)-1;
const w=new Uint8Array(1<<10);
for(let i=1;i<w.length;i++)w[i]=w[i&(i-1)]+1;
const rows=Array.from({length:n},(_,i)=>Array.from({length:n},(_,j)=>j).filter(j=>j!==i));
const choices=rows.map(idx=>Array.from({length:1<<n},(_,m)=>m).filter(m=>w[m]===2&&!(m&(1<<(10-idx.reduce((a,b)=>a+b,0))))&&Boolean(m&(1<<idx[0]))));
const ordinary=Array.from({length:1<<n},(_,m)=>Array.from({length:n},(_,i)=>1<<(2*i+Number(Boolean(m&(1<<i))))).reduce((a,b)=>a|b));
let matrices=0,configs=0,endpointOK=0,anchorOK=0,balanced=0;
const examples=[];
function search(M){
 matrices++;
 const endpoints=Array.from({length:2*n},(_,j)=>{
  const group=j>>1;let mask=3<<(2*group);
  for(const i of rows[group])mask|=1<<(2*i+Number(Boolean(M[group]&(1<<i))===Boolean(j&1)));
  return mask;
 });
 const perfect=ordinary.flatMap((m,i)=>M.every((z,j)=>w[(i^z)&(full^(1<<j))]===2)?[i]:[]);
 for(let flags=0;flags<=full;flags++){
  configs++;
  const low=Array.from({length:n},(_,i)=>2*i+Number(Boolean(flags&(1<<i))));
  const L=new Set(low);
  if(low.some(i=>endpoints.some((e,j)=>(i>>1)!==(j>>1)&&w[e&endpoints[i]]<3)))continue;
  endpointOK++;
  const good=perfect.filter(m=>low.every(i=>endpoints.every((e,j)=>i===j||(e&endpoints[i]&ordinary[m]))));
  if(!good.includes(full))continue;
  anchorOK++;
  const compatible=(a,b)=>low.every(i=>endpoints[i]&ordinary[a]&ordinary[b]);
  function test(and,pool){
   if(and===0)return true;
   if(pool.reduce((z,m)=>z&m,and)!==0)return false;
   for(let j=0;j<pool.length;j++){
    const x=pool[j];
    if(test(and&x,pool.slice(j+1).filter(m=>compatible(m,x))))return true;
   }
   return false;
  }
  if(test(full,good.filter(m=>m!==full&&compatible(m,full)))){
   balanced++;
   if(examples.length<12)examples.push({M:[...M],flags,good});
  }
 }
}
function visit(M){if(M.length===n){search(M);return;}for(const x of choices[M.length])visit([...M,x]);}
visit([]);return {matrices,configs,endpointOK,anchorOK,balanced,examples};
})());
```

