# Conditional one-sided reduction for (4,5,1) at 36 points

Fix a saturated pair, with endpoint groups P and Q of four and five columns and two free columns. The other saturated pair marks a P/Q edge. The marked deviations are negatives. Each ordinary residual row uses exactly one marked column and the unique mate endpoint on each side uses both. Orient by H≥1. If both sides have degree-six points, their forced counts are H+1 on X and max(1,3−H) on Y.

There is always an unmatched degree-six point on X since H+1≥2 and at most one point on X is matched. Anchor that point and any degree-six point on Y. They are not mates, so their two weight-five masks share at least three columns including one in P and one in Q. Their cross trace sums are at least 51 and 50 respectively. Center endpoint loads at nine and free loads at 9.5. Their signed deviations sum to at least ten. If they shared at least four columns, at most two unmatched columns account for the sum, whose squared norm is then at least 50. This exceeds the full centered norm budget 43.5. Hence their overlap is exactly three. Even with four unmatched columns the loss is at least 25, so slack is at most 18.

The anchored inventory checks both row coverage thresholds, the common intersection coverage, and a conservative cross-excess bound. For X with exclusive trace sum u and Y with exclusive trace sum v, the sum in the common columns must lie between 6−u and the number of Y-mask free slots minus 5−v. When the Y row is unmatched, the true upper limit is one smaller. Regardless of its status, the sum of the cross excesses is at least the difference of the broad upper and lower limits minus one, or zero when that expression is negative. Sorting groups and marking possible opposite deviations yields 442,720 distinct traces from 311,574 unmarked candidate traces.

The exact low subset replay also requires each selected multiset to fit compatible whole-side P projections, with actual multiplicities. Some 56,144 traces pass P projection. Exactly 172 pass the low subset check. All have H≤2, with 25 at H=1 and 147 at H=2. Therefore all H≥3 traces are one-sided, with all degree-six points on X and every Y residual row of weight at least six. Every H≤2 trace outside the exact 172-profile list is impossible, since its side totals force lows on both sides. The list uses marked P and Q columns first and the other columns sorted within each group. The 172 profiles are necessary candidates and need further exclusions.

```js
function findTwoSidedProfiles() {

const P4edges=[3,5,9,6,10,12], P4high=[7,11,13,14,15];
function projectedP4(h){
 const Y=h.map(v=>9+v), X=h.map(v=>9-v);
 const dot=(m,z)=>z.reduce((n,x,j)=>n+((m&(1<<j))?x:0),0);
 function side(own,opp){
  const extra=own.reduce((a,b)=>a+b,0)-34, cap=own.slice(), masks=[], high=Array(5).fill(0);
  if(extra<0||extra>4)return masks;
  function powers(i,remain){
   if(i===P4high.length){
    if(remain)return;
    const [a,b,c,d]=cap;
    for(let ab=0;ab<=Math.min(a,b);ab++)for(let ac=0;ac<=Math.min(a-ab,c);ac++){
     const ad=a-ab-ac;
     if(ad>d)continue;
     const rb=b-ab,rc=c-ac,rd=d-ad;
     const bc=(rb+rc-rd)/2,bd=rb-bc,cd=rc-bc;
     if(!Number.isInteger(bc)||Math.min(bc,bd,cd)<0)continue;
     const edges=[ab,ac,ad,bc,bd,cd];
     if(edges.some((n,j)=>n>0&&dot(P4edges[j],opp)<17))continue;
     masks.push({edges,high:high.slice(), sig:edges.reduce((s,n,j)=>s|(Number(n>0)<<j),0)});
    }
    return;
   }
   const m=P4high[i],w=i===4?2:1;
   for(let k=0;k*w<=remain;k++){
    if(k>0&&(cap.some((v,j)=>v<0&&(m&(1<<j)))||dot(m,opp)<17))break;
    high[i]=k;powers(i+1,remain-k*w);
    for(let j=0;j<4;j++)if(m&(1<<j))cap[j]--;
   }
   for(let j=0;j<4;j++)if(m&(1<<j))cap[j]=own[j]-P4high.slice(0,i).reduce((n,mask,t)=>n+((mask&(1<<j))?high[t]:0),0);
  }
  powers(0,extra);
  return masks;
 }
 const xs=side(X,Y),ys=side(Y,X),rev=Array(64).fill(0);
 for(let m=0;m<64;m++)for(let j=0;j<6;j++)if((m>>j)&1)rev[m]|=1<<(5-j);
 // In this ordering the complementary edges have indices adding to 5.
 return [xs,ys,rev];
}

const pop=new Uint8Array(2048);for(let x=1;x<2048;x++)pop[x]=1+pop[x&(x-1)];
function check(p,q,inventory){
 const r=p+q, P=(1<<p)-1, Q=((1<<q)-1)<<p;
 const sat=1|(1<<p);
 const groups=[Array.from({length:p-1},(_,i)=>i+1),Array.from({length:q-1},(_,i)=>p+i+1),[10]];
 const rows=Array.from(pop.keys()).filter(x=>pop[x]===5&&pop[x&P]>=2&&pop[x&Q]>=2&&(x&sat)).map(m=>({m,mate:(m&sat)===sat,p:pop[m&P]-2,q:pop[m&Q]-2,pos:Array.from({length:11},(_,i)=>i).filter(i=>m&(1<<i))}));
 const h=Array(11).fill(0),tally={p,q,profiles:0,withLoss:0,individual:0,opposite:0,survivors:0};
 const examples=[],byH={}; const projectionCache=new Map(); let passP4=0,checkedLeaves=0;
 const total=(m,T)=>T.reduce((n,x,j)=>n+((m&(1<<j))?x:0),0);
 function examine(H,slack){
  if(H<1||H>16)return;
  tally.profiles++;
  if(slack>18)return;
  tally.withLoss++;
  const hp=h.slice(0,4), key=hp.join(',');
  if(!projectionCache.has(key)){
   const [xp,yp,rev]=projectedP4(hp);
   projectionCache.set(key,xp.flatMap(x=>yp.filter(y=>!(x.sig&rev[y.sig])).map(y=>[x.edges.concat(x.high),y.edges.concat(y.high)])));
  }
  const projection=projectionCache.get(key);
  if(!projection.length)return;
  passP4++;
  const Y=h.map(x=>9+x),X=h.map((x,i)=>9-x+Number(i>=9));
  const A=[Y,X].map((opp,t)=>rows.flatMap(z=>{
   const extra=z.pos.reduce((a,j)=>a+opp[j],0)-(z.mate?50:51);
   return extra>=0&&extra<=slack&&total(z.m&P,opp)>=17&&total(z.m&Q,opp)>=17?[{...z,t,extra,opp}]:[];
  }));
  if(A.some(x=>x.length===0))return;
  tally.individual++;
  const t=A.flat(), quota=[H+1,Math.max(1,3-H)];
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
   if(!left){
    if(side===0)return choose(1,A[0].length,S,quota[1],Y,ex,capP,capQ);
    checkedLeaves++;
    const used=[Array(11).fill(0),Array(11).fill(0)];
    const types=P4edges.concat(P4high);
    for(const z of S)used[z.side][types.indexOf(t[z.i].m&P)]++;
    return projection.some(pair=>used.every((s,i)=>s.every((n,j)=>n<=pair[i][j])));
   }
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
   tally.survivors++;byH[H]=(byH[H]||0)+1;
   if(examples.length<1000)examples.push({h:h.slice(),H,slack});
  }
 }

 for(const d of inventory){d.forEach((x,i)=>h[i]=x);examine(d.reduce((n,x)=>n+x,0),43-d.reduce((n,x,i)=>n+x*x-Number(i>=9)*x,0));}
 return {tally,examples,byH,passP4,checkedLeaves};
}
function anchored(){
 const z=[4,5,2], groups=[[0,1,2,3],[4,5,6,7,8],[9,10]], tuple=Array(11).fill(0), out=new Map();
 const stat={shapes:0,unique:0,shared:0,traceVisits:0};
 function parts(n){const out=[];for(let a=0;a<=n;a++)for(let b=0;b<=n-a;b++)for(let c=0;c<=n-a-b;c++)out.push([a,b,c,n-a-b-c]);return out;}
 const patterns=z.map(parts);
 const sideA=l=>l[1]+l[3], sideB=l=>l[2]+l[3];
 for(const a of patterns[0])if(sideA(a)>=2&&sideB(a)>=2&&a[3])for(const b of patterns[1])if(sideA(b)>=2&&sideB(b)>=2&&b[3])for(const f of patterns[2]){
  const states=[a,b,f], all=state=>states.reduce((n,h)=>n+h[state],0);
  if(sideA(f)>1||sideB(f)>1||all(3)!==3||all(1)!==2||all(2)!==2)continue;
  stat.shapes++;
  const mask=states.flatMap(p=>p.flatMap((n,i)=>Array(n).fill(i)));
  const ids=[0,1,2,3].map(x=>mask.flatMap((y,j)=>y===x?[j]:[]));
  const A=mask.flatMap((x,j)=>x&1?[j]:[]), B=mask.flatMap((x,j)=>x&2?[j]:[]);
  const V=[...ids[1],...ids[2]], bucket=Array.from({length:11},(_,j)=>(j<4?0:j<9?1:2)*4+mask[j]);
  const sum=(G,fn)=>G.reduce((a,j)=>a+fn(j),0);
  function visit(P,i,slack,finish){
   if(i===P.length){finish(slack);return;}
   const k=P[i], previous=i&&bucket[k]===bucket[P[i-1]]?tuple[P[i-1]]:k<9?-8:-7;
   for(let h=previous;h<=8;h++){
    const cost=h*h-Number(k>=9)*h;
    if(cost<=slack){tuple[k]=h;visit(P,i+1,slack-cost,finish);}
   }
  }
  visit(V,0,43,rest=>{
   const lo=6-sum(ids[1],j=>tuple[j]), hi=sideB(f)-5-sum(ids[2],j=>tuple[j]);
   if(lo>hi)return;
   stat.unique++;
   visit(ids[3],0,rest,limit=>{
    const C=sum(ids[3],j=>tuple[j]);
    if(C<lo||C>hi)return;
    const X=j=>9-tuple[j]+Number(j>=9),Y=j=>9+tuple[j];
    if([0,1].some(g=>sum(A.filter(i=>groups[g].includes(i)),Y)<17||sum(B.filter(i=>groups[g].includes(i)),X)<17))return;
    if(sum(ids[3],X)<19||sum(ids[3],Y)<19)return;
    const extra=Math.max(0,hi-lo-1);
    if(extra>limit)return;
    stat.shared++;
    visit(ids[0],0,limit-extra,()=>{
     stat.traceVisits++;
     const H=tuple.reduce((a,b)=>a+b,0);
     if(H<1||H>16)return;
     const q=groups.flatMap(g=>g.map(j=>tuple[j]).sort((a,b)=>a-b));
     const key=q.join(",");
     if(!out.has(key))out.set(key,q);
    });
   });
  });
 }
 return {stat,inventory:[...out.values()]};
}

 const {stat,inventory}=anchored(), marked=[];
 for(const h of inventory)for(let i=0;i<4;i++){
   if(i&&h[i]===h[i-1])continue;
   const j=h.findIndex((v,index)=>index>=4&&index<9&&v===-h[i]);
   if(j<0)continue;
   marked.push([h[i],...h.slice(0,4).filter((_,index)=>index!==i),h[j],...h.slice(4,9).filter((_,index)=>index+4!==j),...h.slice(9)]);
 }
 return {stat,raw:inventory.length,numMarked:marked.length,...check(4,5,marked)};

}
const r = findTwoSidedProfiles();
if (r.numMarked !== 442720 || r.passP4 !== 56144 || r.examples.length !== 172 ||
    r.byH[1] !== 25 || r.byH[2] !== 147) throw Error("Unexpected two-sided inventory");
console.log(JSON.stringify(r.examples.map(x => x.h)));
```

## Complete marginal exclusion of all 172 profiles

For each remaining marked trace enumerate compatible pairs of whole-side P projection histograms. For each pair test both side marginals. A residual row needs at least two slots in each endpoint group, at least five slots in total, and enough opposite trace in each endpoint group to reach all 17 opposite points. It uses at least one marked slot. Exactly one row on each side uses both marked slots. Row cross excess is the opposite trace sum minus 50 for that row, and minus 51 for all other rows. On each side the 17 rows must match every projected P mask count, the seven individual Q/free loads, the single marked endpoint, the forced low-row count, and the exact total cross slack. The integer recursion picks any unsatisfied coordinate and tries every admissible row meeting it. Every completion has such a row, so the recursion loses no completions. Failed states are keyed by all remaining loads, the remaining cross slack, and the remaining low quota. The remaining row count is determined by the remaining P mask counts.

Across the 172 traces the replay checks 19,328 compatible P-histogram pairs. Of these 70 permit X marginally, and none permit both sides. There were 25,273,797 recursion visits. This completes the two-sided exclusion. Every (4,5,1) capacity case can now require H≥3, at least H+1 X lows, and Y residual weight at least six. The one-sided exact capacity checks still remain.

Run the following after the first code block, omitting its console output if desired, so that `r.examples` supplies the 172 exact profiles.

```js
function finishTwoSidedProfiles(examples) {

const P4edges=[3,5,9,6,10,12], P4high=[7,11,13,14,15];
function projectedP4(h){
 const Y=h.map(v=>9+v), X=h.map(v=>9-v);
 const dot=(m,z)=>z.reduce((n,x,j)=>n+((m&(1<<j))?x:0),0);
 function side(own,opp){
  const extra=own.reduce((a,b)=>a+b,0)-34, cap=own.slice(), masks=[], high=Array(5).fill(0);
  if(extra<0||extra>4)return masks;
  function powers(i,remain){
   if(i===P4high.length){
    if(remain)return;
    const [a,b,c,d]=cap;
    for(let ab=0;ab<=Math.min(a,b);ab++)for(let ac=0;ac<=Math.min(a-ab,c);ac++){
     const ad=a-ab-ac;
     if(ad>d)continue;
     const rb=b-ab,rc=c-ac,rd=d-ad;
     const bc=(rb+rc-rd)/2,bd=rb-bc,cd=rc-bc;
     if(!Number.isInteger(bc)||Math.min(bc,bd,cd)<0)continue;
     const edges=[ab,ac,ad,bc,bd,cd];
     if(edges.some((n,j)=>n>0&&dot(P4edges[j],opp)<17))continue;
     masks.push({edges,high:high.slice(), sig:edges.reduce((s,n,j)=>s|(Number(n>0)<<j),0)});
    }
    return;
   }
   const m=P4high[i],w=i===4?2:1;
   for(let k=0;k*w<=remain;k++){
    if(k>0&&(cap.some((v,j)=>v<0&&(m&(1<<j)))||dot(m,opp)<17))break;
    high[i]=k;powers(i+1,remain-k*w);
    for(let j=0;j<4;j++)if(m&(1<<j))cap[j]--;
   }
   for(let j=0;j<4;j++)if(m&(1<<j))cap[j]=own[j]-P4high.slice(0,i).reduce((n,mask,t)=>n+((mask&(1<<j))?high[t]:0),0);
  }
  powers(0,extra);
  return masks;
 }
 const xs=side(X,Y),ys=side(Y,X),rev=Array(64).fill(0);
 for(let m=0;m<64;m++)for(let j=0;j<6;j++)if((m>>j)&1)rev[m]|=1<<(5-j);
 // In this ordering the complementary edges have indices adding to 5.
 return [xs,ys,rev];
}

const pop=Array.from({length:2048},(_,m)=>m.toString(2).replaceAll("0","").length);
const groups=[15,496],sat=17,ntypes=11, typeMasks=P4edges.concat(P4high);
const nrows=19, markDim=nrows-1;
const dot=(m,hs)=>hs.reduce((n,h,i)=>n+((m&(1<<i))?h:0),0);
const columns=Array.from({length:7},(_,i)=>4+i);
const projectionCache=new Map();
function marginals(h){
 const H=h.reduce((n,v)=>n+v,0),quota=[H+1,Math.max(1,3-H)];
 const X=h.map((v,i)=>9-v+Number(i>=9)),Y=h.map(v=>9+v);
 const slack=43-h.reduce((n,v,i)=>n+v*v-Number(i>=9)*v,0);
 const hp=h.slice(0,4), projectionKey=hp.join(",");
 if(!projectionCache.has(projectionKey)){
   const [xs,ys,rev]=projectedP4(hp);
   projectionCache.set(projectionKey,xs.flatMap(x=>ys.filter(y=>!(x.sig&rev[y.sig])).map(y=>[x.edges.concat(x.high),y.edges.concat(y.high)])));
 }
 const choices=projectionCache.get(projectionKey);
 const opts=[Y,X].map(opp=>pop.flatMap((count,m)=>{
   const p=typeMasks.indexOf(m&15);
   if(count<5||p<0||pop[m&496]<2||!(m&sat)||groups.some(g=>dot(m&g,opp)<17))return [];
   const mate=(m&sat)===sat,ext=dot(m,opp)-(mate?50:51);
   if(ext<0||ext>slack)return [];
   return [{m,low:count===5,dims:[p,...columns.flatMap((i,j)=>m&(1<<i)?[ntypes+j]:[]),...(mate?[markDim]:[])],ext}];
 }));
 const dimensions=opts.map(rows=>Array.from({length:nrows},(_,j)=>rows.reduce((bits,r,i)=>bits|(r.dims.includes(j)?1n<<BigInt(i):0n),0n)));
 const lowBits=opts.map(rows=>rows.reduce((bits,r,i)=>bits|(r.low?1n<<BigInt(i):0n),0n));
 const extBits=opts.map(rows=>Array.from({length:slack+1},(_,j)=>rows.reduce((bits,r,i)=>bits|(r.ext<=j?1n<<BigInt(i):0n),0n)));
 const rowBits=opts.map(rows=>new Map(rows.map((r,i)=>[1n<<BigInt(i),r])));
 let nodes=0,total=0,Xpass=0,XYpass=0;
 const memo=[new Map(),new Map()], examples=[];
 function check(side,p){
   const key=p.join(",");
   if(memo[side].has(key))return memo[side].get(key);
   const cap=[...p,...[X,Y][side].slice(4),1], seen=new Set();
   function visit(rest,sl,need){
    nodes++;
    if(rest===0)return sl===0&&need===0&&cap.every(x=>!x);
    if(need>rest||cap.some(v=>v>rest||v<0))return false;
    const k=cap.join(",")+"|"+sl+"|"+need;
    if(seen.has(k))return false;
    seen.add(k);
    let active=extBits[side][sl];
    for(let j=0;j<nrows;j++)if(!cap[j])active&=~dimensions[side][j];
    if(need===rest)active&=lowBits[side];
    if(!active)return false;
    let min=Infinity,chosen=0n;
    for(let j=-1;j<nrows;j++)if(j<0?need>0:cap[j]){
     const options=active&(j<0?lowBits[side]:dimensions[side][j]);
     if(!options)return false;
     let n=0;
     for(let test=options;test&&n<min;test&=test-1n)n++;
     if(n<min){min=n;chosen=options;}
    }
    for(let option=chosen;option;option&=option-1n){
     const row=rowBits[side].get(option&-option);
     for(const i of row.dims)cap[i]--;
     const good=visit(rest-1,sl-row.ext,Math.max(0,need-Number(row.low)));
     for(const i of row.dims)cap[i]++;
     if(good)return true;
    }
    return false;
   }
   const r=visit(17,slack,quota[side]);memo[side].set(key,r);return r;
 }
 for(const p of choices){
   total++;
   if(!check(0,p[0]))continue;
   Xpass++;
   if(!check(1,p[1]))continue;
   XYpass++;
   if(examples.length<10)examples.push(p);
 }
 return {h,slack,total,Xpass,XYpass,nodes,examples};
}

return examples.map(e => marginals(e.h));
}
const results = finishTwoSidedProfiles(r.examples);
if (results.length !== 172 || results.some(result => result.XYpass)) {
  throw Error("A two-sided profile remains");
}
console.log({checked: results.length, nodes: results.reduce((n, x) => n + x.nodes, 0)});
```

