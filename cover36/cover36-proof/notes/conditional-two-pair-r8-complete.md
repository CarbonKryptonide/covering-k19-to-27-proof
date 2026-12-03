# Conditional one-sided reduction for (4,4,1) at 36 points

The saturated matching has size two, and the fixed pair defines two four-block endpoint groups and three free columns. The other saturated pair marks a P/Q edge. The marked deviations are negatives. A residual point uses at least one marked column and it uses both exactly when it is one of the two satellite endpoints. There is one such point per side. The side orientation has H≥2, and the two-sided low quotas are H on X and max(1,3−H) on Y, as in the single-pair r=8 note.

An opposite low pair can be chosen with the X point unmatched because H≥2. The unmatched row requires 51 opposite co-incidences. The other requires at least 50. Their common slots cancel when summing the two centered deviations, and at most four other slots account for signed sum at least ten. The total centered norm is the loss plus 3/4, so the loss is at least 25 against budget 52. It follows that slack is at most 27.

The complete replay uses both endpoint projections and the exact low multiset necessary conditions, with each matched row given one extra pair-excess unit and the selected mate pair charged over floor two. Each chosen low multiset must fit compatible whole-side projection histograms in both groups. Of 39,011 raw oriented traces passing both projection profile tests, only 213 pass this two-sided low check. Exactly 206 have H=2 and seven have H=3. These traces remain for the further marginal check. Every other trace is one-sided, hence requires H≥3 and no residual weight-five Y row. Leave the marked P and Q slots first in their respective groups, and sort the other slots and the free group.

```js
function findTwoSidedProfiles() {
const s=1;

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
 const examples=[],byH={}; const projectionCache=new Map(); let checkedLeaves=0;
 const total=(m,T)=>T.reduce((n,x,j)=>n+((m&(1<<j))?x:0),0);
 function examine(H,slack){
  if(H<2||H>17)return;
  tally.profiles++;
  if(slack>27)return;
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
  const Y=h.map(x=>9+x),X=h.map((x,i)=>9-x+Number(i>=8));
  const A=[Y,X].map((opp,t)=>rows.flatMap(z=>{
   const extra=z.pos.reduce((a,j)=>a+opp[j],0)-(z.mate?50:51);
   return extra>=0&&extra<=slack&&total(z.m&P,opp)>=17&&total(z.m&Q,opp)>=17?[{...z,t,extra,opp}]:[];
  }));
  if(A.some(x=>x.length===0))return;
  tally.individual++;
  const t=A.flat(), quota=[H,Math.max(1,3-H)];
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
   if(examples.length<500)examples.push({h:h.slice(),H,slack});
  }
 }

 for(const d of inventory){d.forEach((x,i)=>h[i]=x);examine(d.reduce((n,x)=>n+x,0),52-d.reduce((n,x,i)=>n+x*x-Number(i>=8)*x,0));}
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
const r = findTwoSidedProfiles();
if (r.n !== 39011 || r.tally.survivors !== 213 || r.examples.length !== 213 ||
    r.byH[2] !== 206 || r.byH[3] !== 7) throw Error("Unexpected trace counts");
console.log(JSON.stringify(r.examples.map(x => x.h)));
```

## Complete marginal exclusion of the remaining 213 profiles

For each profile and each pair of compatible P and Q whole-side histograms, fill 17 rows on each side independently. A residual row takes at least two columns in each endpoint group and at least five columns in total. Its opposite traces in each endpoint group must reach all 17 opposite points. It uses at least one marked column. Exactly one row on each side takes both marked columns. That row's cross excess is its opposite trace sum minus 50; every other row has cross excess equal to its opposite trace sum minus 51. The filling must meet both group histograms, all three free-column loads, the one marked mate per side, and the exact cross slack. The integer recursion selects a remaining positive coordinate and tries every row that meets it, so any completion remains represented. The remaining P histogram fixes the number of rows. Failed states are keyed by all remaining demands and remaining slack. The bitsets only track permissible row choices.

The replay checked 6,698,826 compatible P/Q histogram choices across the 213 profiles. Of those, 70,021 admit X alone, and zero admit both sides. The recursion made 80,002,678 visits. Therefore every (4,4,1) profile is one-sided, with H≥3, at least H X lows and Y residual weight at least six. The one-sided native capacity checks remain.

Run the following after the first code block, with `r.examples` supplying its exact inventory.

```js
function finishMarginals(profiles) {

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
const cases=profiles.map(e=>e.h);
const results=[];
for(const h of cases){
 const X=h.map((v,i)=>9-v+Number(i>=8)),Y=h.map(v=>9+v);
 const slack=52-h.reduce((n,v,i)=>n+v*v-Number(i>=8)*v,0);
 const groups=[h.slice(0,4),h.slice(4,8)].map(h=>{
   const [xs,ys,rev]=projectedP4(h);
   return xs.flatMap(x=>ys.filter(y=>!(x.sig&rev[y.sig])).map(y=>[x.edges.concat(x.high),y.edges.concat(y.high)]));
 });
 const types=P4edges.concat(P4high);
 const opts=[Y,X].map(opp=>pop.flatMap((count,m)=>{
   const p=types.indexOf(m&15),q=types.indexOf((m>>4)&15);
   if(count<5||p<0||q<0||!(m&15)||!(m&240))return [];
   if([15,240].some(g=>opp.reduce((n,v,i)=>n+((m&g)&(1<<i)?v:0),0)<17))return [];
   const sat=17, marked=(m&sat)===sat;
   if(!(m&sat))return [];
   const ext=opp.reduce((n,v,i)=>n+((m&(1<<i))?v:0),0)-(marked?50:51);
   if(ext<0||ext>slack)return [];
   return [{m,dims:[p,11+q,...[8,9,10].flatMap((i,j)=>m&(1<<i)?[22+j]:[]),...(marked?[25]:[])],ext}];
 }));
 const dimBits=opts.map(rows=>Array.from({length:26},(_,j)=>rows.reduce((bits,r,i)=>bits|(r.dims.includes(j)?1n<<BigInt(i):0n),0n)));
 const extBits=opts.map(rows=>Array.from({length:slack+1},(_,j)=>rows.reduce((bits,r,i)=>bits|(r.ext<=j?1n<<BigInt(i):0n),0n)));
 const rowBits=opts.map(rows=>new Map(rows.map((r,i)=>[1n<<BigInt(i),r])));
 let nodes=0,total=0,Xpass=0,XYpass=0;
 const memo=[new Map(),new Map()], examples=[];
 function check(side,p,q){
   const key=p.join(",")+"|"+q.join(",");
   if(memo[side].has(key))return memo[side].get(key);
   const cap=[...p,...q,...[X,Y][side].slice(8),1];
   const cache=new Set();
   function visit(rest,sl){
    nodes++;
    if(rest===0)return sl===0&&cap.every(x=>!x);
    if(cap.some(v=>v>rest||v<0))return false;
    const k=cap.join(",")+"|"+sl;
    if(cache.has(k))return false;
    cache.add(k);
    let active=extBits[side][sl];
    for(let j=0;j<26;j++)if(!cap[j])active&=~dimBits[side][j];
    if(!active)return false;
    let min=Infinity,chosen=0n;
    for(let j=0;j<26;j++)if(cap[j]){
     const options=active&dimBits[side][j];
     if(!options)return false;
     let n=0;
     for(let test=options;test&&n<min;test&=test-1n)n++;
     if(n<min){min=n;chosen=options;}
    }
    for(let option=chosen;option;option&=option-1n){
     const row=rowBits[side].get(option&-option);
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
const results = finishMarginals(r.examples);
if (results.length !== 213 || results.some(x => x.XYpass)) throw Error("A two-sided trace remains");
console.log({checked: results.length, nodes: results.reduce((n, x) => n + x.nodes, 0)});
```

