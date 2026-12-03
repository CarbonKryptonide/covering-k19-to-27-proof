# One low side in the (4,4,0) saturated trace at 36 points

Fix the only saturated pair. The endpoint groups have four columns each, and there are three free columns. Trace definitions and the exact four-column projections are as in covering-36-four-column-projection.md. The cross loss is Σh² minus the sum of the three free deviations and has budget 51. Orient by H=Σh≥2. The X and Y residual incidences are 102−H and 99+H respectively. If both sides contain degree-six points, there are at least H on X and max(1,3−H) on Y. Every such row has residual weight five, at least two entries per endpoint group, and at most one free entry.

An opposite-side low pair needs at least 51 opposite-side incidences for each row and has at least three common columns. Centering at 9 in endpoint columns and 9.5 in free columns, the signed deviations for both rows sum to at least 11. Common slots cancel, leaving at most four unshared slots. Their squared deviations have sum at least 121/4. The total centered norm is the loss plus 3/4, so the loss is at least 30. Thus slack is at most 21.

The first replay generates all 19,840 oriented traces whose two four-slot projections are individually feasible. It then applies the slack bound and tests the required low subsets against the trace, pair excesses, endpoint excesses, and compatible whole-side projection histograms in both groups. Only the following two profiles survive.

- P and Q both (-1,0,1,1), with free deviations (-5,1,4).
- P and Q both (-1,0,1,2), with free deviations (-5,0,3).

Both have H=2 and slack three. For the last two traces enumerate all choices of compatible P projection histograms and compatible Q projection histograms. For each choice, fill 17 rows independently on each side using the projection mask counts, all three free-column loads, and exact total cross excess three. A candidate residual row uses at least five slots and at least two in each endpoint group. Its available opposite traces must reach all 17 opposite points through each endpoint group. Its cross excess is its opposite trace sum minus 51. The integer filling recursion picks a required coordinate and tries every candidate row meeting it. This is complete because any remaining valid multiset must contain a row meeting the coordinate.

The first trace has 3,600 P/Q histogram choices, 1,156 fitting X marginally, and none fitting both sides. The second has 81, 36, and zero respectively. Hence any (4,4,0) cover has all low points on X, H≥3, and Y residual weight at least six. The result leaves the one-sided native capacity cases open.

```js
function lowProjection() {
const s=0;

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
 const groups=[Array.from({length:p},(_,i)=>i),Array.from({length:q},(_,i)=>p+i),[9,10]];
 const rows=Array.from(pop.keys()).filter(x=>pop[x]===5&&pop[x&P]>=2&&pop[x&Q]>=2).map(m=>({m,p:pop[m&P]-2,q:pop[m&Q]-2,pos:Array.from({length:11},(_,i)=>i).filter(i=>m&(1<<i))}));
 const h=Array(11).fill(0),tally={p,q,profiles:0,withLoss:0,individual:0,opposite:0,survivors:0};
 const examples=[],byH={}; const projectionCache=new Map(); let checkedLeaves=0;
 const total=(m,T)=>T.reduce((n,x,j)=>n+((m&(1<<j))?x:0),0);
 function examine(H,slack){
  if(H<2||H>17)return;
  tally.profiles++;
  if(slack>21)return;
  tally.withLoss++;
  function projection(hp){
   const key=hp.join(',');
   if(!projectionCache.has(key)){
    const [xp,yp,rev]=projectedP4(hp);
    projectionCache.set(key,xp.flatMap(x=>yp.filter(y=>!(x.sig&rev[y.sig])).map(y=>[x.edges.concat(x.high),y.edges.concat(y.high)])));
   }
   return projectionCache.get(key);
  }
  const pProj=projection(h.slice(0,4)),qProj=projection(h.slice(4,8));
  const Y=h.map(x=>9+x),X=h.map((x,i)=>9-x+Number(i>=r));
  const A=[Y,X].map((opp,t)=>rows.flatMap(z=>{
   const extra=z.pos.reduce((a,j)=>a+opp[j],0)-51;
   return extra>=0&&extra<=slack&&total(z.m&P,opp)>=17&&total(z.m&Q,opp)>=17?[{...z,t,extra,opp}]:[];
  }));
  if(A.some(x=>x.length===0))return;
  tally.individual++;
  const t=A.flat(), quota=[H,Math.max(1,3-H)];
  const pair=t.map(a=>t.map(b=>{
   const x=a.m&b.m,k=pop[x];
   if(a.t===b.t)return k>=2&&total(x,a.opp)>=17?k-2:-1;
   return k>=3&&(x&P)&&(x&Q)&&total(x,X)-k>=16&&total(x,Y)-k>=16?k-3:-1;
  }));
  if(!A[0].some((_,i)=>A[1].some((_,j)=>pair[i][A[0].length+j]>=0)))return;
  tally.opposite++;
  function choose(side,start,S,left,room,ex,capP,capQ){
   if(!left){
    if(side===0)return choose(1,A[0].length,S,quota[1],Y,ex,capP,capQ);
    checkedLeaves++;
    const types=P4edges.concat(P4high);
    function fits(proj,g,shift){
     const used=[Array(11).fill(0),Array(11).fill(0)];
     for(const z of S)used[z.side][types.indexOf((t[z.i].m&g)>>shift)]++;
     return proj.some(pair=>used.every((h,i)=>h.every((n,j)=>n<=pair[i][j])));
    }
    return fits(pProj,P,0)&&fits(qProj,Q,4);
   }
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
   tally.survivors++;byH[H]=(byH[H]||0)+1;
   if(examples.length<500)examples.push({h:h.slice(),H,slack});
  }
 }

 for(const d of inventory){d.forEach((x,i)=>h[i]=x);examine(d.reduce((n,x)=>n+x,0),51-d.reduce((n,x,i)=>n+x*x-Number(i>=8)*x,0));}
 return {tally,examples,byH,checkedLeaves};
}

const pass=[[-2,-1,0,1],[-2,0,0,1],[-1,-1,0,0],[-1,-1,0,1],[-1,0,0,0],[-1,0,0,1],[-1,0,0,2],[-1,0,1,1],[-1,0,1,2],[0,0,0,0],[0,0,0,1],[0,0,1,1]];
const marked=(h,at)=>[at,...h.filter((_,i)=>i!==h.indexOf(at))];
const pairs=[];
for(const a of pass)for(const b of pass){
 if(!s)pairs.push([...a,...b]);
 else for(const x of new Set(a))if(b.includes(-x))pairs.push([...marked(a,x),...marked(b,-x)]);
}
const inventory=[];
for(const h of pairs){
 const L=h.reduce((n,x)=>n+x*x,0);
 for(let a=-7;a<=8;a++)for(let b=a;b<=8;b++)for(let c=b;c<=8;c++){
  if(L+a*a-a+b*b-b+c*c-c>51+s)continue;
  const H=h.reduce((n,x)=>n+x,0)+a+b+c;
  if(H>=2&&H<=17)inventory.push([...h,a,b,c]);
 }
}
return {n:inventory.length,...check(4,4,inventory)};

}
function finishMarginals() {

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
const cases=[
 [-1,0,1,1,-1,0,1,1,-5,1,4],
 [-1,0,1,2,-1,0,1,2,-5,0,3]
];
const results=[];
for(const h of cases){
 const X=h.map((v,i)=>9-v+Number(i>=8)),Y=h.map(v=>9+v);
 const slack=51-h.reduce((n,v,i)=>n+v*v-Number(i>=8)*v,0);
 const groups=[h.slice(0,4),h.slice(4,8)].map(h=>{
   const [xs,ys,rev]=projectedP4(h);
   return xs.flatMap(x=>ys.filter(y=>!(x.sig&rev[y.sig])).map(y=>[x.edges.concat(x.high),y.edges.concat(y.high)]));
 });
 const types=P4edges.concat(P4high);
 const opts=[Y,X].map(opp=>pop.flatMap((count,m)=>{
   const p=types.indexOf(m&15),q=types.indexOf((m>>4)&15);
   if(count<5||p<0||q<0||!(m&15)||!(m&240))return [];
   if([15,240].some(g=>opp.reduce((n,v,i)=>n+((m&g)&(1<<i)?v:0),0)<17))return [];
   const ext=opp.reduce((n,v,i)=>n+((m&(1<<i))?v:0),0)-51;
   if(ext<0||ext>slack)return [];
   return [{m,dims:[p,11+q,...[8,9,10].flatMap((i,j)=>m&(1<<i)?[22+j]:[])],ext}];
 }));
 let nodes=0,total=0,Xpass=0,XYpass=0;
 const memo=[new Map(),new Map()], examples=[];
 function check(side,p,q){
   const key=p.join(",")+"|"+q.join(",");
   if(memo[side].has(key))return memo[side].get(key);
   const cap=[...p,...q,...[X,Y][side].slice(8)];
   const cache=new Set();
   function visit(rest,sl){
    nodes++;
    if(rest===0)return sl===0&&cap.every(x=>!x);
    if(cap.some(v=>v>rest||v<0))return false;
    const k=cap.join(",")+"|"+sl;
    if(cache.has(k))return false;
    cache.add(k);
    const valid=opts[side].filter(row=>row.ext<=sl&&row.dims.every(i=>cap[i]>0));
    if(!valid.length)return false;
    let min=Infinity,chosen;
    for(let j=0;j<25;j++)if(cap[j]){
     const options=valid.filter(row=>row.dims.includes(j));
     if(!options.length)return false;
     if(options.length<min){min=options.length;chosen=options;}
    }
    for(const row of chosen){
     for(const i of row.dims)cap[i]--;
     const good=visit(rest-1,sl-row.ext);
     for(const i of row.dims)cap[i]++;
     if(good)return true;
    }
    return false;
   }
   const r=visit(17,slack);memo[side].set(key,r);return r;
 }
 for(const p of groups[0])for(const q of groups[1]){
  total++;
  if(!check(0,p[0],q[0]))continue;
  Xpass++;
  if(!check(1,p[1],q[1]))continue;
  XYpass++;
  if(examples.length<10)examples.push([p,q]);
 }
 results.push({h,slack,groupCounts:groups.map(x=>x.length),total,Xpass,XYpass,nodes,examples});
}
return results;
}
const first = lowProjection(), last = finishMarginals();
if (first.n !== 19840 || first.tally.survivors !== 2 ||
    JSON.stringify(first.examples.map(x => x.h)) !== JSON.stringify(last.map(x => x.h)) ||
    last.some(x => x.XYpass !== 0)) throw Error("Unexpected projection result");
console.log({first,last});
```

