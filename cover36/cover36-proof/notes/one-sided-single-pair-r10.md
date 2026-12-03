# One low side in the (4,6,0) and (5,5,0) traces at 36 points

In a hypothetical 13-block covering, fix the only saturated pair and suppose its endpoint column groups P and Q have p+q=10. The two sides X and Y each have 17 points. The one free column has no original endpoint. Write Y=9+h in every residual column. Then X=9−h in P and Q, and X=10−h in the free column. Cross loss is h² in P and Q and h²−h in the free column. The total budget is 33. Swap sides so H=Σh≥1. The side degree counts force at least 2+H degree-six residues on X and max(0,3−H) on Y. See saturated-matching.md.

Suppose both sides have lows. An opposite low pair uses two five-slot masks, sharing at least three slots because these points do not form a saturated pair. Each row has at least two slots in P and at least two in Q. It needs at least 51 opposite incidences. Center each selected trace against 9 in P and Q and 9.5 in the free column. Signed deviations from shared slots cancel when adding the two rows, and there are at most four unshared slots. If both use the free column, it is shared, and the integer signed endpoint deviations sum to at least 11. Four integer squares with that sum total at least 31. If exactly one row uses it, the sum is at least 11.5, and Cauchy gives loss at least (11.5)²/4−1/4, which rounds up to 33. If neither uses it, the loss is at least 12²/4=36. Thus both sides can have lows only when the trace slack is at most two.

The exact replay sorts interchangeable columns and checks every trace satisfying that necessary bound. A low meets each endpoint group in at least two columns that collectively reach all 17 opposite points. Same-side lows share at least two residual slots and need opposite trace at least 17 in those slots. Across-side lows need at least three shared slots, a shared slot in each endpoint group, and trace sums for at least the other 16 points each way. Select at least 2+H lows on X and max(1,3−H) on Y. Enforce column capacities, the point excess budget of three per low, and the endpoint excess budgets. Subtract once every selected across-side pair's excess counted twice in the sum of cross excess. This sum is a necessary lower bound on the residual cross slack. Identical low masks can be chosen if their budgets allow.

For (4,6,0), 219,864 canonical traces meet the orientation and H range. Of these, 73,031 meet the loss minimum, 20,841 admit individual lows on both sides and 50 admit a compatible opposite low pair. No trace accommodates the required sets. The corresponding (5,5,0) counts are 238,963, 79,838, 25,062 and 56, again with zero traces meeting all requirements. Therefore all lows are on X, H≥3, and every Y residue has at least six residual incidences. This permits the one-side quota test in the exact capacity script. This reduction leaves one-sided candidate profiles to exclude.

## Centered variance cut for the one-sided case

Take exactly m=2+H of the X lows and let zⱼ be their incidence count in column j. They require Σhⱼzⱼ≥6m. Their group totals are 2m+eP, 2m+eQ and m−eP−eQ, where the excess incidences eP,eQ are nonnegative. For same-side low pairs, the residual pair floor is two. The norm satisfies Σzⱼ²≤2m²+6m−eP−eQ by their pair excess budgets. Each group has the upper total X load and the lower total X load minus its size times 17−m. The 36-point endpoint excess bound applies to eP and eQ as well.

Subtract the mean of h and of z separately in each group and apply Cauchy to the dot product. The supplied integer replay multiplies by pq and checks every admissible choice of group totals. In the canonical orientation with H≥3, (4,6,0) has 165,126 trace profiles, cut to 68,036. For (5,5,0) the counts are 179,292 and 95,203. This filter can be applied on top of an existing exact trace inventory and may overlap existing local cuts.

## Exact two-sided exclusion

```js

const pop=new Uint8Array(2048);for(let x=1;x<2048;x++)pop[x]=1+pop[x&(x-1)];
function check(p,q){
 const r=p+q, P=(1<<p)-1, Q=((1<<q)-1)<<p;
 const groups=[Array.from({length:p},(_,i)=>i),Array.from({length:q},(_,i)=>p+i),[10]];
 const rows=Array.from(pop.keys()).filter(x=>pop[x]===5&&pop[x&P]>=2&&pop[x&Q]>=2).map(m=>({m,p:pop[m&P]-2,q:pop[m&Q]-2,pos:Array.from({length:11},(_,i)=>i).filter(i=>m&(1<<i))}));
 const h=Array(11).fill(0),tally={p,q,profiles:0,withLoss:0,individual:0,opposite:0,survivors:0};
 const examples=[];
 const total=(m,T)=>T.reduce((n,x,j)=>n+((m&(1<<j))?x:0),0);
 function examine(H,slack){
  if(H<1||H>15)return;
  tally.profiles++;
  if(slack>2)return;
  tally.withLoss++;
  const Y=h.map(x=>9+x),X=h.map((x,i)=>9-x+Number(i===10));
  const A=[Y,X].map((opp,t)=>rows.flatMap(z=>{
   const extra=z.pos.reduce((a,j)=>a+opp[j],0)-51;
   return extra>=0&&extra<=slack&&total(z.m&P,opp)>=17&&total(z.m&Q,opp)>=17?[{...z,t,extra,opp}]:[];
  }));
  if(A.some(x=>x.length===0))return;
  tally.individual++;
  const t=A.flat(), quota=[H+2,Math.max(1,3-H)];
  const pair=t.map(a=>t.map(b=>{
   const x=a.m&b.m,k=pop[x];
   if(a.t===b.t)return k>=2&&total(x,a.opp)>=17?k-2:-1;
   return k>=3&&(x&P)&&(x&Q)&&total(x,X)-k>=16&&total(x,Y)-k>=16?k-3:-1;
  }));
  if(!A[0].some((_,i)=>A[1].some((_,j)=>pair[i][A[0].length+j]>=0)))return;
  tally.opposite++;
  function choose(side,start,S,left,room,ex,capP,capQ){
   if(!left)return side===1||choose(1,A[0].length,S,quota[1],Y,ex,capP,capQ);
   for(let i=start;i<(side===0?A[0].length:t.length);i++){
    const row=t[i];
    if(row.p>capP||row.q>capQ||row.pos.some(j=>room[j]<=0))continue;
    const hits=S.map(y=>pair[i][y.i]);
    if(hits.some((d,j)=>d<0||d>S[j].room))continue;
    const budget=3-row.p-row.q-hits.reduce((a,b)=>a+b,0);
    if(budget<0)continue;
    const cross=ex+row.extra-hits.reduce((n,x,j)=>n+(S[j].side===side?0:x),0);
    if(cross>slack)continue;
    if(choose(side,i,[...S.map((z,j)=>({...z,room:z.room-hits[j]})),{i,side,room:budget}],left-1,room.map((x,j)=>x-Number(Boolean(row.m&(1<<j)))),cross,capP-row.p,capQ-row.q))return true;
   }
   return false;
  }
  if(choose(0,0,[],quota[0],X,0,18*(p+2)-104,18*(q+2)-104)){
   tally.survivors++;
   if(examples.length<10)examples.push({h:h.slice(),H,slack});
  }
 }
 function walk(g,i,lo,H,slack){
  if(g===3){examine(H,slack);return;}
  if(i===groups[g].length){walk(g+1,0,g===1?-7:-8,H,slack);return;}
  for(let a=lo;a<=8;a++){
   const cost=g===2?a*a-a:a*a;
   if(cost>slack)continue;
   h[groups[g][i]]=a;walk(g,i+1,a,H+a,slack-cost);
  }
 }
 walk(0,0,-8,0,33);
 return {tally,examples};
}

const expected=[[4,6,219864,50],[5,5,238963,56]];
for(const [p,q,n,k] of expected){
 const z=check(p,q);
 if(z.tally.profiles!==n||z.tally.opposite!==k||z.tally.survivors)throw Error("Open two-sided trace");
 console.log(z.tally);
}
```

## Variance replay

```js

function scan(p,q){
 const h=Array(11).fill(0), n=[p,q,1],groups=[Array.from({length:p},(_,i)=>i),Array.from({length:q},(_,i)=>p+i),[10]], den=p*q;
 const tally={p,q,total:0,feasible:0,stratified:0},hist={};
 function test(H){
  if(H<3||H>15)return;
  tally.total++;const m=2+H, Hs=groups.map(g=>g.reduce((a,j)=>a+h[j],0));
  const X=groups.map((g,i)=>9*g.length-Hs[i]+Number(i===2)), K=den*h.reduce((a,x)=>a+x*x,0)-Hs.reduce((a,x,i)=>a+(den/n[i])*x*x,0);
  let admissible=false,accepted=false;
  for(let eP=0;eP<=Math.min(m,18*(p+2)-104);eP++)for(let eQ=0;eQ<=Math.min(m-eP,18*(q+2)-104);eQ++){
   const Z=[2*m+eP,2*m+eQ,m-eP-eQ];
   if(Z.some((z,i)=>z>X[i]||z<X[i]-n[i]*(17-m)))continue;
   admissible=true;
   const variance=den*(2*m*m+6*m-eP-eQ)-Z.reduce((a,z,i)=>a+(den/n[i])*z*z,0);
   const dot=den*6*m-Z.reduce((a,z,i)=>a+(den/n[i])*z*Hs[i],0);
   if(variance>=0&&(dot<=0||dot*dot<=K*variance)){accepted=true;break;}
  }
  if(admissible)tally.feasible++;
  if(accepted){tally.stratified++;hist[H]=(hist[H]??0)+1;}
 }
 function walk(g,k,min,H,slack){
  if(g===3){test(H);return;}
  if(k===groups[g].length){walk(g+1,0,g===1?-7:-8,H,slack);return;}
  for(let a=min;a<=8;a++){
   const cost=a*a-(g===2?a:0);
   if(cost<=slack){h[groups[g][k]]=a;walk(g,k+1,a,H+a,slack-cost);}
  }
 }
 walk(0,0,-8,0,33);
 return {tally,hist};
}

for(const [p,q,n] of [[4,6,68036],[5,5,95203]]){
 const z=scan(p,q);
 if(z.tally.stratified!==n)throw Error("Unexpected variance count");
 console.log(z);
}
```

