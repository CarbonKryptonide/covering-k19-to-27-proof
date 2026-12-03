# One low side in the (4,6,1) and (5,5,1) traces at 36 points

Suppose the saturated matching has size two. Fix one pair with p+q=10, using the trace conventions in covering-36-one-sided-single-pair-r10.md. There is one paired P/Q support edge for the satellite pair. Its two Y loads sum to 18, so the deviations h are negatives. The loss budget is 34, and the canonical orientation has H=Σh≥1. The forced counts of degree-six residue points are at least 2+H on X and max(0,3−H) on Y.

If both sides have lows, choose exactly the required numbers by using max(1,3−H) on Y. Their sum is at least five, and only the two satellite endpoints can be matched. Thus there is an unmatched low on one side and a low on the other. Their masks share at least three residual slots because they are not mates. The unmatched row must reach at least 51 opposite co-incidences. The other must reach at least 50. Center the signed opposite traces at nine in P/Q and 9.5 in the single free column. Their sums of deviations add to at least 5.5+4.5=10. Common slots cancel and at most four unshared slots contribute. Cauchy and the possible free-column correction give loss at least 10²/4−1/4, which rounds up to 25. A trace with slack greater than nine cannot support this two-sided assignment.

In the exact replay, a low mask hits at least one satellite support and hits both precisely when it is its side's unique satellite endpoint. A matched low has four pair-excess units over the nonsaturated pair floor because its unique mate occurs twice. Every other low has three. For a selected opposite pair of mates, their residual overlap is exactly two, and its excess count is measured over two. Other opposite pairs need at least three, with a slot in each endpoint group and enough opposite trace in their common slots to cover the other 16 points on each side. Subtract duplicate selected-pair charges from the total cross slack. The remaining row, pair, column and endpoint checks are as in the single-pair replay.

In (4,6,1), the 344,473 oriented traces include 262,565 meeting the loss bound, 93,878 with individual low masks on both sides, and 61,802 with an opposite compatible pair. No candidate yields the required low subsets. For (5,5,1), the numbers are 387,556, 296,537, 113,862 and 76,178, again with zero complete low subsets.

Thus every degree-six residue is on X, H≥3, and every Y residue has weight at least six. This is a reduction for the exact capacity jobs. The remaining one-sided cases are outside this replay.

```js

const pop=new Uint8Array(2048);for(let x=1;x<2048;x++)pop[x]=1+pop[x&(x-1)];
function check(p,q){
 const r=p+q, P=(1<<p)-1, Q=((1<<q)-1)<<p;
 const sat=1|(1<<p);
 const groups=[Array.from({length:p-1},(_,i)=>i+1),Array.from({length:q-1},(_,i)=>p+i+1),[10]];
 const rows=Array.from(pop.keys()).filter(x=>pop[x]===5&&pop[x&P]>=2&&pop[x&Q]>=2&&(x&sat)).map(m=>({m,mate:(m&sat)===sat,p:pop[m&P]-2,q:pop[m&Q]-2,pos:Array.from({length:11},(_,i)=>i).filter(i=>m&(1<<i))}));
 const h=Array(11).fill(0),tally={p,q,profiles:0,withLoss:0,individual:0,opposite:0,survivors:0};
 const examples=[];
 const total=(m,T)=>T.reduce((n,x,j)=>n+((m&(1<<j))?x:0),0);
 function examine(H,slack){
  if(H<1||H>15)return;
  tally.profiles++;
  if(slack>9)return;
  tally.withLoss++;
  const Y=h.map(x=>9+x),X=h.map((x,i)=>9-x+Number(i===10));
  const A=[Y,X].map((opp,t)=>rows.flatMap(z=>{
   const extra=z.pos.reduce((a,j)=>a+opp[j],0)-(z.mate?50:51);
   return extra>=0&&extra<=slack&&total(z.m&P,opp)>=17&&total(z.m&Q,opp)>=17?[{...z,t,extra,opp}]:[];
  }));
  if(A.some(x=>x.length===0))return;
  tally.individual++;
  const t=A.flat(), quota=[H+2,Math.max(1,3-H)];
  const pair=t.map(a=>t.map(b=>{
   const x=a.m&b.m,k=pop[x];
   if(a.t===b.t)return k>=2&&total(x,a.opp)>=17?k-2:-1;
   const base=a.mate&&b.mate?2:3;
   if(base===2&&k!==2)return -1;
   return k>=base&&(x&P)&&(x&Q)&&total(x,X)-k>=16&&total(x,Y)-k>=16?k-base:-1;
  }));
  if(!A[0].some((_,i)=>A[1].some((_,j)=>pair[i][A[0].length+j]>=0)))return;
  tally.opposite++;
  function choose(side,start,S,left,room,ex,capP,capQ){
   if(!left)return side===1||choose(1,A[0].length,S,quota[1],Y,ex,capP,capQ);
   for(let i=start;i<(side===0?A[0].length:t.length);i++){
    const row=t[i];
    if(row.mate&&S.some(z=>z.side===side&&t[z.i].mate)||row.p>capP||row.q>capQ||row.pos.some(j=>room[j]<=0))continue;
    const hits=S.map(y=>pair[i][y.i]);
    if(hits.some((d,j)=>d<0||d>S[j].room))continue;
    const budget=3+Number(row.mate)-row.p-row.q-hits.reduce((a,b)=>a+b,0);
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
 for(let d=-4;d<=4;d++){h[0]=d;h[p]=-d;walk(0,0,-8,0,34-2*d*d);}
 return {tally,examples};
}
const expected=[[4,6,344473,61802],[5,5,387556,76178]];
for(const [p,q,n,k] of expected){
 const z=check(p,q);
 if(z.tally.profiles!==n||z.tally.opposite!==k||z.tally.survivors)throw Error("Open two-sided trace");
 console.log(z.tally);
}
```

