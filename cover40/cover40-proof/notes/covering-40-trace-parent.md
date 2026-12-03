# Endpoint-group traces and exact residual search for C(40,21,3)

The baseline trace screen adapts 42-point constants to sides of size 19, P/Q loads 20 and N loads 21. It uses loss D=Σ h² over P/Q plus Σ(h²−h) over N, budget 127−10r+s, and paired P/Q deviations summing zero. H transforms to n−H under side swap (n=11−r), so set 2H≥n. Necessary minimum side lows are r+H−7 and 4−H (truncate at 0). A low uses five residual blocks, at least two in both P/Q, meeting each opposite endpoint group in at least 19 incidences and all opposite points in at least 57 incidences (56 if marked as a satellite saturated endpoint). Grouped variance and exact small low-support selection are the same as in the prior verificaton, with new sizes and budgets. For s=0,r≥9, both sides cannot have lows: choose opposite lows, with at least three shared residual blocks and at most one N apiece. Their total local deviation demand is 14. A shared N supplies 1 and leaves at most four unshared P/Q slots, giving D≥13²/4. If none is shared, at most two unshared N slots get a half-unit shift, giving D≥13²/4−1/2. Both exceed 37 or 27. Thus turn the low side X and impose H≥4.

Independent added size-four group marginal: each ordinary point uses at least two group slots; total occupancies 80 imply exactly four extra memberships over 2×38. For each side enumerate the size-three and size-four marginal multiplicities, then solve the four vertex degrees of the remaining 2-subsets by taking the multiplicities for 01 and 02 as two free coordinates. For any cross pair of 2-subsets, complementary supports are forbidden because each such pair has to cover a triple with the relevant fixed saturated endpoint in the group. For each compatible pair of types gather maximum multiplicity per group mask. These are necessary bounds for each full residual row, and a missing combination rejects the trace. Cross compatibility here is independent between P and Q, which is a safe relaxation. Replay gives for (p,q,s)=(4,4,0),(4,4,1),(4,4,2),(4,5,1),(4,5,2) respectively 36, 58, 54, 363, 135 surviving relaxed traces. The one-sided certificate replay handles the remaining single-pair profiles. Do not infer any actual cover from a surviving relaxed trace.

Exact solver for a fixed trace uses incidence-mask multiplicities for both ordinary sides. Each candidate has residual degree at least five, group supports at least two, individual cross incidence within [pair-floor sum, pair-floor sum + global slack], and correct partition of every satellite's two supporting columns. Equality constraints enforce both side counts, both side traces, and exactly one point on each side using both supports of any satellite match. At least seven total low points is necessary. Pair checks force proper same-side intersections, proper across-side P/Q intersections (for both endpoint triples), and exactly two for a satellite matched pair; mixed ordinary triples must meet in a residual block. The per-mask class cap comes from pair excess or the group marginal computed above. Branching is exhaustive, and any numerical linear contradiction must be verified by integer nonnegative multipliers before exclusion. Rounding proposed coefficients without a proximity test is safe because all signs and the exact inequality are checked afterward; this fixes nine otherwise uncertified leaves in an earlier strict implementation. Individual uncertainty, if reported, does not imply a covering.

Replay first script by p q s, save JSON, then replay second script with that filename and optional start/end/node-limit. The example cap 20,000 must not truncate the cases (all known stronger marginal survivors fit).

```js
const group4cache=new Map();
function group4(d){
 const key=d.join(','); if(group4cache.has(key))return group4cache.get(key);
 const patterns=[[0,1],[0,2],[0,3],[1,2],[1,3],[2,3]];
 const f=(col)=>{
  const e=col.reduce((a,b)=>a+b,0)-38, results=new Map();
  if(e<0||e>4||col.some(x=>x<0||x>19))return results;
  for(let quad=0;2*quad<=e;quad++){
   const num=e-2*quad;
   for(let u0=0;u0<=num;u0++)for(let u1=0;u1+u0<=num;u1++)for(let u2=0;u2+u1+u0<=num;u2++){
    const t=[u0,u1,u2,num-u0-u1-u2];
    const y=col.map((x,j)=>x-quad-num+t[j]);
    if(y.some(x=>x<0))continue;
    const n=19-quad-num;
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
 const A=f(d.map(x=>10-x)), B=f(d.map(x=>10+x));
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
 const examples=[];let marginal=0;
 
 function feasible(netSide,minimum,pool,slack){
   if(minimum<=0)return true;
   const traces=d.map((h,i)=>netSide?10+h:10-h+Number(i>=r));
   const capacities=traces.map((a,i)=>(i<r?20:21)-a);
   const unmatched=Math.max(0,minimum-s);
   const extraP=Math.max(0,capacities.slice(0,p).reduce((a,b)=>a+b,0)-p*(19-unmatched)-2*unmatched);
   const extraQ=Math.max(0,capacities.slice(p,r).reduce((a,b)=>a+b,0)-q*(19-unmatched)-2*unmatched);
   if(unmatched+Math.ceil((extraP+extraQ)/3)>22)return false;
   const groupSizes=[p,q,n], groupTotals=[0,0,0];
   for(let j=0;j<11;j++)groupTotals[j<p?0:j<r?1:2]+=traces[j]-10;
   const scale=p*q*n, budgetP=20*(p+2)-116, budgetQ=20*(q+2)-116;
   const spread=scale*traces.reduce((a,v)=>a+(v-10)**2,0)
     -groupTotals.reduce((a,v,g)=>a+scale/groupSizes[g]*v*v,0);
   const mates=Math.min(minimum,s,pool.filter(z=>z.matched>=0).length);
   let spreadOK=false;
   for(let ep=0;ep<=Math.min(budgetP,minimum);ep++)for(let eq=0;eq<=Math.min(budgetQ,minimum-ep);eq++){
     const cols=[2*minimum+ep,2*minimum+eq,minimum-ep-eq];
     const norm=scale*(2*minimum*minimum+6*minimum-ep-eq+mates)
       -cols.reduce((a,v,g)=>a+scale/groupSizes[g]*v*v,0);
     const gap=scale*(7*minimum-mates)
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
         const j=group[i], lo=Math.max(0,capacities[j]-19+minimum), hi=Math.min(minimum,capacities[j]);
         for(let a=lo;a<=hi;a++)visit(i+1,sum+a,dot+(traces[j]-10)*a,sq+a*a);
       };
       visit(0,0,0,0);
     }
     let loadOK=false;
     for(let ep=0;ep<=Math.min(budgetP,minimum)&&!loadOK;ep++)for(let eq=0;eq<=Math.min(budgetQ,minimum-ep)&&!loadOK;eq++){
       const lists=[dyn[0].get(2*minimum+ep),dyn[1].get(2*minimum+eq),dyn[2].get(minimum-ep-eq)];
       if(lists.some(x=>!x))continue;
       const cap=2*minimum*minimum+6*minimum-ep-eq+mates, demand=7*minimum-mates;
       for(const [a,A] of lists[0])for(const [b,B] of lists[1])for(const [c,C] of lists[2])
         if(a+b+c>=demand&&A+B+C<=cap)loadOK=true;
     }
     if(!loadOK)return false;
   }}
   const exhaust=(candidates,used,left,pBudget,qBudget,mateMask,crossLeft)=>{
     if(left<=0)return capacities.every(v=>v<=19-minimum);
     if(capacities.some(v=>v>left+19-minimum))return false;
     for(let j=0;j<11;j++)if(capacities[j]>19-minimum+candidates.reduce((n,z)=>n+((z.m&(1<<j))?z.cap:0),0))return false;
     if(candidates.reduce((a,z)=>a+z.cap,0)<left)return false;
     for(let i=0;i<candidates.length;i++){
       const z=candidates[i], extraP=w[z.m&P]-2, extraQ=w[z.m&Q]-2;
       const bit=z.matched<0?0:1<<z.matched;
       const cross=z.counts.reduce((a,j)=>a+traces[j],0)-(bit?56:57);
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
         return hits>=19;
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
   return exhaust(pool,[],minimum,p===4?4:20*(p+2)-116,q===4?4:20*(q+2)-116,0,slack);
 }

 function test(H,slack){
   if(2*H<n||(s===0&&r>=9&&H<4))return;
   profiles++;
   const C=p===4?group4(d.slice(0,4)):true,D=q===4?group4(d.slice(p,r)):true;
   if(!C||!D)return; marginal++;
   let a=0,b=0, ax=0,by=0; const poolA=[],poolB=[];
   for(const z of masks){
     const c=z.counts;
     const net=d[c[0]]+d[c[1]]+d[c[2]]+d[c[3]]+d[c[4]];
     const left=-net+5-z.pq;
     const goal=z.matched===-1?7:6; const Popp=c.reduce((n,j)=>n+((P&(1<<j))?10+d[j]:0),0),Qopp=c.reduce((n,j)=>n+((Q&(1<<j))?10+d[j]:0),0); const Pback=20*w[z.m&P]-Popp,Qback=20*w[z.m&Q]-Qopp;
     const limX=Math.min(z.cap, C===true?z.cap:C[0][z.m&15],D===true?z.cap:D[0][(z.m>>p)&15]);
     const limY=Math.min(z.cap, C===true?z.cap:C[1][z.m&15],D===true?z.cap:D[1][(z.m>>p)&15]);
     if(limX&&net>=goal&&net-goal<=slack&&Popp>=19&&Qopp>=19){poolA.push({...z,cap:limX});if(z.matched<0)a+=limX;else ax|=1<<z.matched;}
     if(limY&&left>=goal&&left-goal<=slack&&Pback>=19&&Qback>=19){poolB.push({...z,cap:limY});if(z.matched<0)b+=limY;else by|=1<<z.matched;}
   }
   a+=w[ax]; b+=w[by];
   if(a<r+H-7||b<4-H) return;
   max=Math.max(max,a+b);
   if(a+b>=7-Number(p===4)-Number(q===4)){
     if(!feasible(true,r+H-7,poolA,slack)||!feasible(false,4-H,poolB,slack))return;
     survivors++;
     if(examples.length<20000) examples.push({a,b,H,d:[...d]});
   }
 }
 function unpaired(g,i,lo,budget,H){
   if(g===3){test(H,budget);return;}
   if(i===groups[g].length){unpaired(g+1,0,-8,budget,H);return;}
   for(let a=lo;a<=8;a++){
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
 paired(0,-8,127-10*r+s,0);
 return {p,q,s,profiles,marginal,survivors,max,examples};
}


console.log(JSON.stringify(screen(p,q,s)));
}


trace(console,...process.argv.slice(2).map(Number));
```

```js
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
  const e=col.reduce((a,b)=>a+b,0)-38, results=new Map();
  if(e<0||e>4||col.some(x=>x<0||x>19))return results;
  for(let quad=0;2*quad<=e;quad++){
   const num=e-2*quad;
   for(let u0=0;u0<=num;u0++)for(let u1=0;u1+u0<=num;u1++)for(let u2=0;u2+u1+u0<=num;u2++){
    const t=[u0,u1,u2,num-u0-u1-u2];
    const y=col.map((x,j)=>x-quad-num+t[j]);
    if(y.some(x=>x<0))continue;
    const n=19-quad-num;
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
 const A=f(d.map(x=>10-x)), B=f(d.map(x=>10+x));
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
const fs=require('node:fs');
const W=Array.from({length:2048},(_,i)=>i.toString(2).replace(/0/g,'').length);
const raw=JSON.parse(fs.readFileSync(process.argv[2],'utf8'));
const p=raw.p,q=raw.q,r=p+q,s=raw.s;
const from=Number(process.argv[3]??0),to=Math.min(raw.examples.length,Number(process.argv[4]??raw.examples.length));
const NMAX=Number(process.argv[5]??10000);
let report={done:0,nodes:0,cert:0,unfinished:0,found:0,excluded:0,badCert:0};
const pm=(1<<p)-1,qm=((1<<q)-1)<<p;
function search(z){
 const d=z.d, Y=d.map(x=>10+x), X=d.map((x,j)=>10-x+Number(j>=r));
 const slack=127-10*r+s-d.reduce((a,x,j)=>a+x*x-(j>=r?x:0),0);
 const group=[p===4?group4(d.slice(0,4)):null,q===4?group4(d.slice(p,r)):null];
 const caps=[19,19,...X,...Y,...Array(2*s).fill(1)];
 const data=[];
 for(let t=0;t<2;t++)for(let m=0;m<2048;m++){
  if(W[m]<5||W[m&pm]<2||W[m&qm]<2)continue;
  const share=Array.from({length:s},(_,i)=>W[m&((1<<i)|(1<<(p+i)))]);
  if(share.includes(0)||share.filter(x=>x===2).length>1)continue;
  const mate=share.indexOf(2),D=W[m]+1;
  const trace=t===0?Y:X;
  let x=0,a=0,b=0;
  for(let j=0;j<11;j++)if(m&(1<<j)){x+=trace[j];if(j<p)a+=trace[j];else if(j<r)b+=trace[j];}
  const goal=mate<0?57:56;
  if(a<19||b<19||x<goal||x>goal+slack)continue;
  const bound=Math.min(mate<0?1+Math.floor((20*D-117)/(D-3)):1,group[0]?group[0][t][m&pm]:100,group[1]?group[1][t][(m&qm)>>p]:100);
  if(bound<1)continue;
  data.push({m,t,mate,D,bound});
 }
 const link=(a,b)=>{
  const v=a.m&b.m;
  if(a.t===b.t)return W[v]>=2;
  if(!(v&pm)||!(v&qm))return false;
  if(a.mate>=0&&a.mate===b.mate)return W[v]===2;
  return W[v]>=3;
 };
 const trip=(a,b,c)=>a.t===b.t&&b.t===c.t||Boolean(a.m&b.m&c.m);
 const C=data.map(({t,m,mate})=>[Number(!t),t,...[0,1].flatMap(u=>d.map((_,j)=>Number(u===t&&Boolean(m&(1<<j))))),...[0,1].flatMap(u=>Array.from({length:s},(_,j)=>Number(u===t&&mate===j)))]);
 const pair=data.map(a=>data.map(b=>link(a,b)));
 const loNeeded=7-Number(p===4)-Number(q===4);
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
for(let i=from;i<to;i++){const out=search(raw.examples[i]);report.done++;if(out===null)report.unfinished++;else if(out===false)report.excluded++;else {report.found++;console.log(JSON.stringify({i,out}));}console.error({i,...report});}
console.log(JSON.stringify({from,to,...report}));
```

## Complete saturated closure at 02:42 UTC

Both remaining s=0 one-sided trace groups are excluded. In the first replay script you may skip the per-group exact load DP (only a necessary filter) and cap the support DFS at 1,000 calls per profile, returning true upon exceeding the cap so that it goes to exact residual validation rather than being excluded. The result has 1,132 surviving or deferred traces for (p,q)=(4,5), and 470 for (5,5). In the second replay, s=0 and r≥9 allows one extra proved filter: the Y side has no low points, so require residual width ≥6 on that side instead of ≥5. Each of those 1,602 traces was rejected at its first linear system by nonnegative integer multipliers checked with BigInt. No undecided leaf. For r=8,s=1 all 58 traces fail; the three initially uncertified indices 15, 21, 38 were resolved by using the relaxed propose-then-exact-round approach. Thus, with the other matched groups recorded above and the matching size four and five results, the entire saturated case is now closed. The workspace paths screen_cover_40_sat_capped.js and screen_cover_40_trace_exact_oneside.js contain the direct capped and exact replays. Note the capped version's trace data completeness is checked: survivors equals examples.length in both cases.
