# Independent capacity exclusion for two saturated pairs with (p,q)=(4,4)

The separate two-sided proof establishes H≥3, the minimum X low quota H, and Y residual weight at least six for this group. The raw trace generator requires the two four-column projections and standard centered trace bounds. It has 34,382 eligible trace profiles.

The joint checker uses exact side marginals and the lexicographic low-prefix symmetry. See covering-36-joint-marginal-finish.md and covering-36-trace-column-symmetry.md. The first pass checks all 34,382 profiles. A finite 300,000-node limit defers nine profiles explicitly. It excludes all other profiles and finds no witness. The second pass checks precisely those nine with Y marginals first. It uses the minimum H X low masks in sorted order, so a later low X mask must be at least the largest selected one. Choosing these smallest H masks is always possible. The column normalization remains valid by choosing the lexicographically least such prefix over the trace-preserving permutations.

The second pass visited all nine profiles and no profile reached the limit, survived the exact joint check, or furnished a witness. It had 981 low-prefix visits, 342,977 Y-filling visits, 744,439 X-filling visits, and 3,495 X join visits. Thus the complete (4,4,1) branch is excluded independently of the native cached inventory. This is one saturation branch of the 36-point proof.

Run the two blocks as separate Node.js files. The second includes the literal nine-vector inventory and verifies its own visited count.

```js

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

const pCount=Array.from({length:2048},(_,m)=>m.toString(2).replaceAll("0","").length);
const pos=Array.from({length:2048},(_,m)=>Array.from({length:11},(_,i)=>i).filter(i=>m&(1<<i)));
const dot=(mask,loads)=>pos[mask].reduce((a,i)=>a+loads[i],0);
function traceInventory(p,q,s,visit,bothSides=false){
 const r=p+q,f=11-r,budget=123-9*r+s, h=Array(11).fill(0);
 const p4=[[-2,-1,0,1],[-2,0,0,1],[-1,-1,0,0],[-1,-1,0,1],[-1,0,0,0],[-1,0,0,1],[-1,0,0,2],[-1,0,1,1],[-1,0,1,2],[0,0,0,0],[0,0,0,1],[0,0,1,1]];
 function walk(n,bound,location,free,fn){
  function recurse(i,start,remaining,H){
   if(i===n){fn(remaining,H);return;}
   for(let v=start;v<=8;v++){
    const loss=v*v-(free?v:0);
    if(loss<=remaining){h[location+i]=v;recurse(i+1,v,remaining-loss,H+v);}
   }
  }
  recurse(0,free?-7:-8,bound,0);
 }
 function group(n,position,mark,remaining,fn){
  if(n!==4)return walk(n-s,remaining,position+s,false,fn);
  for(const g of p4){
   if(s&&!g.includes(mark))continue;
   const a=s?[mark,...g.filter((v,j)=>j!==g.indexOf(mark))]:g;
   const extra=g.reduce((n,v)=>n+v*v,0)-mark*mark;
   if(extra<=remaining){a.forEach((v,i)=>h[position+i]=v);fn(remaining-extra,g.reduce((n,v)=>n+v,0)-mark);}
  }
 }
 const maxMark=s?Math.floor(Math.sqrt(budget/2)):0;
 for(let d=-maxMark;d<=maxMark;d++){
  if(s){h[0]=d;h[p]=-d;}
  group(p,0,d,budget-2*d*d,(rem,P)=>{
   group(q,p,-d,rem,(rem,Q)=>{
    if(Math.abs(Q-d)>9*q-34||Math.abs(P+d)>9*p-34)return;
    walk(f,rem,r,true,(remaining,F)=>{
     const H=P+Q+F;
     if(H>25-r||H<(bothSides?Math.ceil(f/2):3))return;
     visit(h,H,remaining);
    });
   });
  });
 }
}
function maskInventory(p,q,s){
 const P=(1<<p)-1,Q=((1<<q)-1)<<p,sat=s?1|(1<<p):0;
 const masks=pos.flatMap((at,m)=>{
  if(at.length<5||pCount[m&P]<2||pCount[m&Q]<2||(s&&!(m&sat)))return [];
  return [{m,at,weight:at.length,mate:s!==0&&(m&sat)===sat,ep:pCount[m&P]-2,eq:pCount[m&Q]-2}];
 });
 return {P,Q,sat,lows:masks.filter(x=>x.weight===5),highs:masks.filter(x=>x.weight>=6)};
}
function search(p,q,s,partStart=0,partEnd=1e9,limit=300000,emit=()=>{}){
 const types=P4edges.concat(P4high), mask=maskInventory(p,q,s), {P,Q}=mask, r=p+q;
 const tally={n:0,seen:0,individual:0,rootY:0,projection:0,lowMatch:0,withPossibleY:0,nodes:0,leaves:0,yNodes:0,possibleYLeaves:0,xNodes:0,xPassingLeaves:0,joinX:0,joinY:0,jointLeaves:0,witness:null};
 const projectionCache=new Map(), survivors=[], deferred=[];
 function projection(h){
  const key=h.join(",");
  if(!projectionCache.has(key)){
   const [x,y,rev]=projectedP4(h);
   projectionCache.set(key,x.flatMap(a=>y.filter(b=>!(a.sig&rev[b.sig])).map(b=>[a.edges.concat(a.high),b.edges.concat(b.high)])));
  }
  return projectionCache.get(key);
 }
 traceInventory(p,q,s,(h,H,slack)=>{
  const at=tally.n++;
  if(tally.witness||at<partStart||at>=partEnd)return;
  if(tally.seen&&tally.seen%5000===0)emit({tally:{...tally},open:survivors.length,deferred:deferred.length});
  tally.seen++;
  const units=()=>tally.nodes+tally.xNodes+tally.yNodes+tally.joinX+tally.joinY;
  const begin=units();
  let stopped=false;
  function exhausted(){if(units()-begin>limit)stopped=true;return stopped;}
  const lowQuota=H+r-8, highExcess=H-3;
  const X=h.map((v,i)=>9-v+Number(i>=r)), Y=h.map(v=>9+v);
  const lows=mask.lows.flatMap(l=>{
   const cross=dot(l.m,Y)-(l.mate?50:51);
   const room=3+Number(l.mate)-l.ep-l.eq-cross;
   if(cross<0||cross>slack||room<0||dot(l.m&P,Y)<17||dot(l.m&Q,Y)<17)return [];
   return [{...l,cross,room,types:[p===4?types.indexOf(l.m&P):0,q===4?types.indexOf((l.m&Q)>>p):-1]}];
  });
  if(!lows.length)return;
  tally.individual++;
  const highs=mask.highs.flatMap(y=>{
   const cross=dot(y.m,X)-(y.mate?50:51);
   if(y.weight-6>highExcess||cross<0||cross>slack||dot(y.m&P,X)<17||dot(y.m&Q,X)<17)return [];
   return [{...y,cross}];
  });
  if(!highs.length)return;
  let union=0, intersection=2047;
  for(const y of highs){union|=y.m;intersection&=y.m;}
  if(union!==2047||(intersection&Y.reduce((m,v,j)=>m|(v<17?1<<j:0),0)))return;
  if(s&&(!highs.some(x=>x.mate)||!highs.some(x=>!x.mate)))return;
  tally.rootY++;
  const pProj=p===4?projection(h.slice(0,p)):[[Array.from({length:11},(_,i)=>i?0:17),Array.from({length:11},(_,i)=>i?0:17)]],qProj=q===4?projection(h.slice(p,r)):null;
  if(pProj&&!pProj.length||qProj&&!qProj.length)return;
  tally.projection++;
  const pair=lows.map(x=>lows.map(y=>{
    const shared=x.m&y.m,k=pCount[shared];
    return k<2||dot(shared,Y)<17?-1:k-2;
  }));
  const YnotFull=Y.reduce((m,v,j)=>m|(v<17?1<<j:0),0);
  const usedP=new Int16Array(11), usedQ=new Int16Array(11), cap=X.slice(), selected=[], room=[], yPool=highs.map((_,i)=>i), yCharges=new Int16Array(highs.length);
  const mixed=lows.map(x=>Int8Array.from(highs.map(y=>{
   const shared=x.m&y.m,k=pCount[shared],d=k-(x.mate&&y.mate?2:3);
   if(x.mate&&y.mate&&d!==0||d<0||d>x.cross||d>y.cross||!(shared&P)||!(shared&Q))return -1;
   if(dot(shared,Y)-k<16||dot(shared,X)-k<16)return -1;
   return d;
  })));
  const epP=18*(p+2)-104, epQ=18*(q+2)-104;
  function checkY(pool){
   let union=0, intersect=2047; let l=0,u=0;
   const min=new Int16Array(23).fill(100),max=new Int16Array(23).fill(-1);
   for(const j of pool){const y=highs[j];
    union|=y.m;intersect&=y.m;
    if(y.mate)l++;else u++;
    for(let i=0;i<11;i++){
     const c=2*i+Number(Boolean(y.m&(1<<i)));
     min[c]=Math.min(min[c],y.weight-6);max[c]=Math.max(max[c],y.weight-6);
    }
   }
   if(union!==2047||(intersect&Y.reduce((m,v,j)=>m|(v<17?1<<j:0),0))||s&&(!l||!u))return false;
   for(let i=0;i<11;i++){
    const y=Y[i], low=y*min[2*i+1]+(17-y)*min[2*i],high=y*max[2*i+1]+(17-y)*max[2*i];
    if(highExcess<low||highExcess>high)return false;
   }
   return true;
  }

  function fillY(pool, pKeep, sl) {
   const cut=p===4?p:0,nOther=11-cut, markAt=11+nOther, nDims=markAt+Number(s!==0);
   const yRows=pool.map(j=>{
    const row=highs[j];
    return {
     dims:[(cut?types.indexOf(row.m&P):0),...row.at.filter(i=>i>=cut).map(i=>11+i-cut),...(row.mate?[markAt]:[])],
     excess:row.weight-6, cross:row.cross-yCharges[j]
    };
   });
   const n=yRows.length;
   if(n===0)return false;
   const all=(1n<<BigInt(n))-1n;
   const bits=yRows.map((_,i)=>1n<<BigInt(i));
   const masks=(k,allowed)=>Array.from({length:k},(_,i)=>yRows.reduce((acc,row,j)=>acc|(allowed(row,i)?bits[j]:0n),0n));
   const dim=masks(nDims,(r,i)=>r.dims.includes(i));
   const costs=masks(sl+1,(r,i)=>r.cross<=i);
   const degrees=masks(highExcess+1,(r,i)=>r.excess<=i);
   const posCost=yRows.reduce((acc,row,j)=>acc|(row.cross?bits[j]:0n),0n);
   const posDegree=yRows.reduce((acc,row,j)=>acc|(row.excess?bits[j]:0n),0n);
   const rowByBit=new Map(bits.map((v,j)=>[v,yRows[j]]));
   const tried=new Set(),memo=new Set();
   for(const [,py] of pKeep){
    if(stopped)return false;
    const pk=py.join(",");
    if(tried.has(pk))continue;
    tried.add(pk);
    const cap=[...py,...Y.slice(cut),...(s?[1]:[])];
    function dfs(rest,ex,deg){
     tally.yNodes++;
     if(exhausted())return false;
     if(rest===0)return ex===0&&deg===0&&cap.every(v=>v===0);
     if(cap.some(v=>v<0||v>rest))return false;
     const key=cap.join(",")+"|"+ex+"|"+deg;
     if(memo.has(key))return false;
     memo.add(key);
     let allowed=all&costs[ex]&degrees[deg];
     for(let j=0;j<nDims;j++)if(!cap[j])allowed&=~dim[j];
     if(!allowed)return false;
     let bestCount=Infinity,pick=0n;
     for(let j=-2;j<nDims;j++){
      if(j===-2?ex===0:j===-1?deg===0:cap[j]===0)continue;
      const active=allowed&(j===-2?posCost:j===-1?posDegree:dim[j]);
      if(!active)return false;
      let count=0;
      for(let v=active;v&&count<bestCount;v&=v-1n)count++;
      if(count<bestCount){bestCount=count;pick=active;}
     }
     for(let v=pick;v;v&=v-1n){
      const row=rowByBit.get(v&(-v));
      for(const j of row.dims)cap[j]--;
      const good=dfs(rest-1,ex-row.cross,deg-row.excess);
      for(const j of row.dims)cap[j]++;
      if(good)return true;
     }
     return false;
    }
    if(dfs(17,sl,highExcess))return true;
   }
   return false;
  }


  function filterX(pKeep, sl, hasMate){
   const cut=p===4?p:0,rest=17-selected.length, markAt=11+(11-cut), nDims=markAt+Number(s!==0);
   let remainingExcess=cap.reduce((a,b)=>a+b,0)-5*rest;
   if(remainingExcess<0)return [];
   const rows=mask.lows.concat(mask.highs).flatMap(z=>{
    if(z.weight-5>remainingExcess||z.mate&&hasMate||z.at.some(i=>cap[i]===0))return [];
    const ex=dot(z.m,Y)-(z.mate?50:51);
    if(ex<0||ex>sl||dot(z.m&P,Y)<17||dot(z.m&Q,Y)<17||dot(z.m,X)-z.weight<32)return [];
    for(let j=0;j<selected.length;j++){
     const common=z.m&lows[selected[j]].m, k=pCount[common];
     if(k<2||k-2>room[j]||dot(common,Y)<17)return [];
    }
    return [{
     dims:[(cut?types.indexOf(z.m&P):0),...z.at.filter(i=>i>=cut).map(i=>11+i-cut),...(z.mate?[markAt]:[])],
     excess:z.weight-5,cross:ex
    }];
   });
   const n=rows.length, all=(1n<<BigInt(n))-1n;
   const bits=rows.map((_,i)=>1n<<BigInt(i));
   const masks=(k,allowed)=>Array.from({length:k},(_,i)=>rows.reduce((acc,row,j)=>acc|(allowed(row,i)?bits[j]:0n),0n));
   const dim=masks(nDims,(r,i)=>r.dims.includes(i));
   const costs=masks(sl+1,(r,i)=>r.cross<=i);
   const degrees=masks(remainingExcess+1,(r,i)=>r.excess<=i);
   const posCost=rows.reduce((a,r,j)=>a|(r.cross?bits[j]:0n),0n);
   const posDegree=rows.reduce((a,r,j)=>a|(r.excess?bits[j]:0n),0n);
   const rowByBit=new Map(bits.map((v,j)=>[v,rows[j]]));
   const tried=new Map(),memo=new Set();
   return pKeep.filter(([px])=>{
    if(stopped)return false;
    const pk=px.join(",");
    if(tried.has(pk))return tried.get(pk);
    const want=[...px.map((n,j)=>n-usedP[j]),...cap.slice(cut),...(s?[Number(!hasMate)]:[])];
    function dfs(left,ex,deg){
     tally.xNodes++;
     if(exhausted())return false;
     if(left===0)return ex===0&&deg===0&&want.every(v=>v===0);
     if(want.some(v=>v<0||v>left))return false;
     const key=want.join(",")+"|"+ex+"|"+deg;
     if(memo.has(key))return false;
     memo.add(key);
     let allowed=all&costs[ex]&degrees[deg];
     for(let j=0;j<nDims;j++)if(!want[j])allowed&=~dim[j];
     if(!allowed)return false;
     let bestCount=Infinity,pick=0n;
     for(let j=-2;j<nDims;j++){
      if(j===-2?ex===0:j===-1?deg===0:want[j]===0)continue;
      const active=allowed&(j===-2?posCost:j===-1?posDegree:dim[j]);
      if(!active)return false;
      let count=0;
      for(let v=active;v&&count<bestCount;v&=v-1n)count++;
      if(count<bestCount){bestCount=count;pick=active;}
     }
     for(let v=pick;v;v&=v-1n){
      const row=rowByBit.get(v&(-v));
      for(const j of row.dims)want[j]--;
      const good=dfs(left-1,ex-row.cross,deg-row.excess);
      for(const j of row.dims)want[j]++;
      if(good)return true;
     }
     return false;
    }
    const ok=dfs(rest,sl,remainingExcess);
    tried.set(pk,ok);
    return ok;
   });
  }


  function exactJoin(pool, choices, sl, usedMate){
   const split=p===4?p:0, markAt=11+(11-split), nDims=markAt+Number(s!==0);
   const dimList=(m,at,mate)=>[
    split?types.indexOf(m&P):0,
    ...at.filter(i=>i>=split).map(i=>11+i-split),
    ...(mate?[markAt]:[])
   ];
   const Xrows=mask.lows.concat(mask.highs).flatMap(row=>{
    if(row.at.some(i=>cap[i]===0)||usedMate&&row.mate)return [];
    const cross=dot(row.m,Y)-(row.mate?50:51), same=dot(row.m,X)-row.weight-32;
    if(cross<0||cross>sl||same<0||dot(row.m&P,Y)<17||dot(row.m&Q,Y)<17)return [];
    return [{...row,cross,same,dims:dimList(row.m,row.at,row.mate)}];
   });
   const Yrows=highs.map(y=>({...y,dims:dimList(y.m,y.at,y.mate),same:dot(y.m,Y)-y.weight-32}));
   const xAll=selected.map(i=>lows[i]), xBudget=room.slice(), yAll=[], yBudget=[];
   const nLeft=17-xAll.length;
   const rowFits=(row,counts)=>row.dims.every(i=>counts[i]>0);
   function pivot(candidates,counts){
    let pick=null;
    for(let j=0;j<nDims;j++)if(counts[j]){
     const hits=candidates.filter(row=>row.dims.includes(j));
     if(!hits.length)return [];
     if(pick===null||hits.length<pick.length)pick=hits;
    }
    return pick??[];
   }
   function availableRow(row,known,budgets,opposite){
    const ds=[];let remaining=row.same;
    for(let j=0;j<known.length;j++){
     const shared=row.m&known[j].m,k=pCount[shared],extra=k-2;
     if(k<2||extra>remaining||extra>budgets[j]||dot(shared,opposite)<17)return null;
     remaining-=extra;ds.push(extra);
    }
    return {ds,remaining};
   }
   function addRow(row,known,budgets,delta,counts){
    for(let j=0;j<delta.ds.length;j++)budgets[j]-=delta.ds[j];
    for(const j of row.dims)counts[j]--;
    known.push(row);budgets.push(delta.remaining);
   }
   function removeRow(row,known,budgets,delta,counts){
    known.pop();budgets.pop();
    for(const j of row.dims)counts[j]++;
    for(let j=0;j<delta.ds.length;j++)budgets[j]+=delta.ds[j];
   }
   function yFill(indices,py){
    const want=[...py,...Y.slice(split),...(s?[1]:[])];
    const rows=indices.filter(j=>yCharges[j]===Yrows[j].cross&&Yrows[j].same>=0).map(j=>Yrows[j]);
    const memo=new Set();
    function dfs(rest){
     tally.joinY++;
     if(exhausted())return false;
     if(rest===0)return want.every(v=>v===0);
     if(want.some(v=>v<0||v>rest))return false;
     const key=yAll.map(z=>z.m).sort((a,b)=>a-b).join(",");
     if(memo.has(key))return false;
     memo.add(key);
     const viable=[];
     for(const row of rows)if(rowFits(row,want)){
      const d=availableRow(row,yAll,yBudget,X);
      if(!d)continue;
      if(yAll.some(y=>xAll.some(x=>!(x.m&row.m&y.m))))continue;
      viable.push({...row,d});
     }
     for(const row of pivot(viable,want)){
      addRow(row,yAll,yBudget,row.d,want);
      if(dfs(rest-1))return true;
      removeRow(row,yAll,yBudget,row.d,want);
     }
     return false;
    }
    return dfs(17);
   }
   function verify(){
    const aa=0,bb=1;
    const blocks=[
     [aa,bb,...Array.from({length:17},(_,j)=>2+j)],
     [aa,bb,...Array.from({length:17},(_,j)=>19+j)]
    ];
    for(let j=0;j<11;j++){
     const block=j<p?[aa]:j<r?[bb]:[];
     for(let k=0;k<17;k++){
      if(xAll[k].m&(1<<j))block.push(2+k);
      if(yAll[k].m&(1<<j))block.push(19+k);
     }
     blocks.push(block);
    }
    if(blocks.some(b=>b.length!==19)||new Set(blocks.map(b=>[...b].sort((a,b)=>a-b).join(","))).size!==13)throw Error("Bad witness sizes");
    const sets=blocks.map(b=>new Set(b));
    for(let a=0;a<36;a++)for(let b=a+1;b<36;b++)for(let c=b+1;c<36;c++)if(!sets.some(S=>S.has(a)&&S.has(b)&&S.has(c)))throw Error("Uncovered triple");
    return blocks.map(b=>[...b].sort((a,b)=>a-b));
   }
   const pPairs=new Set();
   for(const [px,py] of choices){
    if(stopped)return false;
    const pKey=px.join(",")+"|"+py.join(",");
    if(pPairs.has(pKey))continue;
    pPairs.add(pKey);
    const counts=[...px.map((n,j)=>n-usedP[j]),...cap.slice(split),...(s?[Number(!usedMate)]:[])];
    const memo=new Set();
    function bfs(rest,ex,availableY){
     tally.joinX++;
     if(exhausted())return false;
     if(rest===0){
      if(ex||counts.some(v=>v!==0)||!yFill(availableY,py))return false;
      tally.witness=verify();
      return true;
     }
     if(counts.some(v=>v<0||v>rest))return false;
     const key=xAll.slice(selected.length).map(z=>z.m).sort((a,b)=>a-b).join(",");
     if(memo.has(key))return false;
     memo.add(key);
     const viable=[];
     for(const row of Xrows)if(row.cross<=ex&&rowFits(row,counts)){
      const d=availableRow(row,xAll,xBudget,Y);
      if(d)viable.push({...row,d});
     }
     for(const row of pivot(viable,counts)){
      const next=[],weights=[];
      let union=0,common=2047;
      for(const j of availableY){
       const y=Yrows[j], shared=row.m&y.m, k=pCount[shared], d=k-(row.mate&&y.mate?2:3);
       if(row.mate&&y.mate&&d!==0||d<0||!(shared&P)||!(shared&Q)||d+yCharges[j]>y.cross)continue;
       if(dot(shared,Y)-k<16||dot(shared,X)-k<16||xAll.some(x=>!(x.m&row.m&y.m)))continue;
       yCharges[j]+=d;next.push(j);weights.push(d);union|=y.m;common&=y.m;
      }
      if(union===2047&&(common&YnotFull)===0){
       addRow(row,xAll,xBudget,row.d,counts);
       if(bfs(rest-1,ex-row.cross,next))return true;
       removeRow(row,xAll,xBudget,row.d,counts);
      }
      for(let j=0;j<next.length;j++)yCharges[next[j]]-=weights[j];
     }
     return false;
    }
    if(bfs(nLeft,sl,pool))return true;
   }
   return false;
  }

  const equivalent=new Map();
  for(let j=0;j<11;j++){
   const key=[j<p?0:j<r?1:2,h[j],Number(Boolean(mask.sat&(1<<j)))].join(",");
   if(!equivalent.has(key))equivalent.set(key,[]);
   equivalent.get(key).push(j);
  }
  const rootClasses=[...equivalent.values()].filter(x=>x.length>1);
  function canonical(m,classes){
   for(const group of classes){
    let omitted=false;
    for(const j of group){
     if(!(m&(1<<j)))omitted=true;
     else if(omitted)return false;
    }
   }
   return true;
  }
  function refine(m,classes){
   return classes.flatMap(group=>[
    group.filter(j=>m&(1<<j)),
    group.filter(j=>!(m&(1<<j)))
   ]).filter(g=>g.length>1);
  }


  let atLeastLowFit=false;
  function visit(available,remaining,sl,leftP,leftQ,hasMate,pKeep,qKeep,pool,classes){
   tally.nodes++;
   if(exhausted())return false;
   if(!remaining){
    tally.leaves++;atLeastLowFit=true;
    if(!checkY(pool))return false;
    tally.possibleYLeaves++;
    const xFit=filterX(pKeep,sl,hasMate);
    if(!xFit.length)return false;
    tally.xPassingLeaves++;
    if(!fillY(pool,xFit,sl))return false;
    tally.jointLeaves++;
    return exactJoin(pool,xFit,sl,hasMate);
   }
   for(let at=0;at<available.length&&!stopped;at++){
    const i=available[at],x=lows[i];if(!canonical(x.m,classes)||x.cross>sl||x.ep>leftP||x.eq>leftQ||(x.mate&&hasMate)||x.at.some(j=>cap[j]<=0))continue;
    let cost=x.room, ok=true;
    const hits=[];
    for(let j=0;j<selected.length;j++){
      const e=pair[i][selected[j]];if(e<0||e>room[j]||e>cost){ok=false;break;}hits.push(e);cost-=e;
    }
    if(!ok)continue;
    const [a,b]=x.types;
    if(a>=0)usedP[a]++;
    if(b>=0)usedQ[b]++;
    const nP=pKeep?pKeep.filter(y=>y[0][a]>=usedP[a]):null;
    const nQ=qKeep?qKeep.filter(y=>y[0][b]>=usedQ[b]):null;
    if(!(nP&&!nP.length||nQ&&!nQ.length)){
     const next=[];let union=0,common=2047,needMate=false,hasUnmatched=false;
     for(const j of pool){
       const e=mixed[i][j], y=highs[j];
       if(e<0||e+yCharges[j]>y.cross)continue;
       if(selected.some(k=>!(x.m&lows[k].m&y.m)))continue;
       next.push(j);yCharges[j]+=e;union|=y.m;common&=y.m;needMate||=y.mate;hasUnmatched||=!y.mate;
      }
     if(union===2047&&(common&YnotFull)===0&&(!s||needMate&&hasUnmatched)){
      for(const j of x.at)cap[j]--;
      for(let j=0;j<hits.length;j++)room[j]-=hits[j];
      selected.push(i);room.push(cost);
      let tail=[];
      if(remaining>1)tail=available.slice(at).filter(j=>{
       const y=lows[j],e=pair[i][j];
       return e>=0&&e<=cost&&e<=y.room&&y.cross<=sl-x.cross&&y.ep<=leftP-x.ep&&y.eq<=leftQ-x.eq&&!(y.mate&&(hasMate||x.mate));
      });
      const canFill=remaining===1||tail.reduce((n,j)=>n+1+Number(!lows[j].mate&&lows[j].room>=3),0)>=remaining-1;
      const good=canFill&&visit(tail,remaining-1,sl-x.cross,leftP-x.ep,leftQ-x.eq,hasMate||x.mate,nP,nQ,next,refine(x.m,classes));
      selected.pop();room.pop();
      for(let j=0;j<hits.length;j++)room[j]+=hits[j];
      for(const j of x.at)cap[j]++;
      if(good)return true;
     }
     for(const j of next)yCharges[j]-=mixed[i][j];
    }
    if(a>=0)usedP[a]--;
    if(b>=0)usedQ[b]--;
   }
   return false;
  }
  const good=visit(lows.map((_,i)=>i),lowQuota,slack,epP,epQ,false,pProj,qProj,yPool,rootClasses);
  if(atLeastLowFit)tally.lowMatch++;
  if(stopped)deferred.push({at,h:h.slice()});
  else if(good){tally.withPossibleY++;survivors.push(h.slice());}
 });
 return {p,q,s,tally,survivors,deferred};
}

const out=search(4,4,1,0,1e9,300000);
if(out.tally.seen!==34382||out.survivors.length!==0||out.deferred.length!==9)throw Error("Unexpected first-pass result");
console.log(JSON.stringify(out.deferred.map(x=>x.h)));
```

```js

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

const pCount=Array.from({length:2048},(_,m)=>m.toString(2).replaceAll("0","").length);
const pos=Array.from({length:2048},(_,m)=>Array.from({length:11},(_,i)=>i).filter(i=>m&(1<<i)));
const dot=(mask,loads)=>pos[mask].reduce((a,i)=>a+loads[i],0);
function traceInventory(p,q,s,visit,bothSides=false){
 const r=p+q,f=11-r,budget=123-9*r+s, h=Array(11).fill(0);
 const p4=[[-2,-1,0,1],[-2,0,0,1],[-1,-1,0,0],[-1,-1,0,1],[-1,0,0,0],[-1,0,0,1],[-1,0,0,2],[-1,0,1,1],[-1,0,1,2],[0,0,0,0],[0,0,0,1],[0,0,1,1]];
 function walk(n,bound,location,free,fn){
  function recurse(i,start,remaining,H){
   if(i===n){fn(remaining,H);return;}
   for(let v=start;v<=8;v++){
    const loss=v*v-(free?v:0);
    if(loss<=remaining){h[location+i]=v;recurse(i+1,v,remaining-loss,H+v);}
   }
  }
  recurse(0,free?-7:-8,bound,0);
 }
 function group(n,position,mark,remaining,fn){
  if(n!==4)return walk(n-s,remaining,position+s,false,fn);
  for(const g of p4){
   if(s&&!g.includes(mark))continue;
   const a=s?[mark,...g.filter((v,j)=>j!==g.indexOf(mark))]:g;
   const extra=g.reduce((n,v)=>n+v*v,0)-mark*mark;
   if(extra<=remaining){a.forEach((v,i)=>h[position+i]=v);fn(remaining-extra,g.reduce((n,v)=>n+v,0)-mark);}
  }
 }
 const maxMark=s?Math.floor(Math.sqrt(budget/2)):0;
 for(let d=-maxMark;d<=maxMark;d++){
  if(s){h[0]=d;h[p]=-d;}
  group(p,0,d,budget-2*d*d,(rem,P)=>{
   group(q,p,-d,rem,(rem,Q)=>{
    if(Math.abs(Q-d)>9*q-34||Math.abs(P+d)>9*p-34)return;
    walk(f,rem,r,true,(remaining,F)=>{
     const H=P+Q+F;
     if(H>25-r||H<(bothSides?Math.ceil(f/2):3))return;
     visit(h,H,remaining);
    });
   });
  });
 }
}
function maskInventory(p,q,s){
 const P=(1<<p)-1,Q=((1<<q)-1)<<p,sat=s?1|(1<<p):0;
 const masks=pos.flatMap((at,m)=>{
  if(at.length<5||pCount[m&P]<2||pCount[m&Q]<2||(s&&!(m&sat)))return [];
  return [{m,at,weight:at.length,mate:s!==0&&(m&sat)===sat,ep:pCount[m&P]-2,eq:pCount[m&Q]-2}];
 });
 return {P,Q,sat,lows:masks.filter(x=>x.weight===5),highs:masks.filter(x=>x.weight>=6)};
}
function search(p,q,s,partStart=0,partEnd=1e9,limit=300000,emit=()=>{},target=null){
 const types=P4edges.concat(P4high), mask=maskInventory(p,q,s), {P,Q}=mask, r=p+q;
 const tally={n:0,seen:0,individual:0,rootY:0,projection:0,lowMatch:0,withPossibleY:0,nodes:0,leaves:0,yNodes:0,possibleYLeaves:0,xNodes:0,xPassingLeaves:0,joinX:0,joinY:0,jointLeaves:0,witness:null};
 const projectionCache=new Map(), survivors=[], deferred=[];
 function projection(h){
  const key=h.join(",");
  if(!projectionCache.has(key)){
   const [x,y,rev]=projectedP4(h);
   projectionCache.set(key,x.flatMap(a=>y.filter(b=>!(a.sig&rev[b.sig])).map(b=>[a.edges.concat(a.high),b.edges.concat(b.high)])));
  }
  return projectionCache.get(key);
 }
 traceInventory(p,q,s,(h,H,slack)=>{
  const at=tally.n++;
  if(tally.witness||at<partStart||at>=partEnd||target&&!target.has(h.join(',')))return;
  if(tally.seen&&tally.seen%5000===0)emit({tally:{...tally},open:survivors.length,deferred:deferred.length});
  tally.seen++;
  const units=()=>tally.nodes+tally.xNodes+tally.yNodes+tally.joinX+tally.joinY;
  const begin=units();
  let stopped=false;
  function exhausted(){if(units()-begin>limit)stopped=true;return stopped;}
  const lowQuota=H+r-8, highExcess=H-3;
  const X=h.map((v,i)=>9-v+Number(i>=r)), Y=h.map(v=>9+v);
  const lows=mask.lows.flatMap(l=>{
   const cross=dot(l.m,Y)-(l.mate?50:51);
   const room=3+Number(l.mate)-l.ep-l.eq-cross;
   if(cross<0||cross>slack||room<0||dot(l.m&P,Y)<17||dot(l.m&Q,Y)<17)return [];
   return [{...l,cross,room,types:[p===4?types.indexOf(l.m&P):0,q===4?types.indexOf((l.m&Q)>>p):-1]}];
  });
  if(!lows.length)return;
  tally.individual++;
  const highs=mask.highs.flatMap(y=>{
   const cross=dot(y.m,X)-(y.mate?50:51);
   if(y.weight-6>highExcess||cross<0||cross>slack||dot(y.m&P,X)<17||dot(y.m&Q,X)<17)return [];
   return [{...y,cross}];
  });
  if(!highs.length)return;
  let union=0, intersection=2047;
  for(const y of highs){union|=y.m;intersection&=y.m;}
  if(union!==2047||(intersection&Y.reduce((m,v,j)=>m|(v<17?1<<j:0),0)))return;
  if(s&&(!highs.some(x=>x.mate)||!highs.some(x=>!x.mate)))return;
  tally.rootY++;
  const pProj=p===4?projection(h.slice(0,p)):[[Array.from({length:11},(_,i)=>i?0:17),Array.from({length:11},(_,i)=>i?0:17)]],qProj=q===4?projection(h.slice(p,r)):null;
  if(pProj&&!pProj.length||qProj&&!qProj.length)return;
  tally.projection++;
  const pair=lows.map(x=>lows.map(y=>{
    const shared=x.m&y.m,k=pCount[shared];
    return k<2||dot(shared,Y)<17?-1:k-2;
  }));
  const YnotFull=Y.reduce((m,v,j)=>m|(v<17?1<<j:0),0);
  const usedP=new Int16Array(11), usedQ=new Int16Array(11), cap=X.slice(), selected=[], room=[], yPool=highs.map((_,i)=>i), yCharges=new Int16Array(highs.length);
  const mixed=lows.map(x=>Int8Array.from(highs.map(y=>{
   const shared=x.m&y.m,k=pCount[shared],d=k-(x.mate&&y.mate?2:3);
   if(x.mate&&y.mate&&d!==0||d<0||d>x.cross||d>y.cross||!(shared&P)||!(shared&Q))return -1;
   if(dot(shared,Y)-k<16||dot(shared,X)-k<16)return -1;
   return d;
  })));
  const epP=18*(p+2)-104, epQ=18*(q+2)-104;
  function checkY(pool){
   let union=0, intersect=2047; let l=0,u=0;
   const min=new Int16Array(23).fill(100),max=new Int16Array(23).fill(-1);
   for(const j of pool){const y=highs[j];
    union|=y.m;intersect&=y.m;
    if(y.mate)l++;else u++;
    for(let i=0;i<11;i++){
     const c=2*i+Number(Boolean(y.m&(1<<i)));
     min[c]=Math.min(min[c],y.weight-6);max[c]=Math.max(max[c],y.weight-6);
    }
   }
   if(union!==2047||(intersect&Y.reduce((m,v,j)=>m|(v<17?1<<j:0),0))||s&&(!l||!u))return false;
   for(let i=0;i<11;i++){
    const y=Y[i], low=y*min[2*i+1]+(17-y)*min[2*i],high=y*max[2*i+1]+(17-y)*max[2*i];
    if(highExcess<low||highExcess>high)return false;
   }
   return true;
  }

  function filterY(pool, pKeep, sl) {
   const cut=p===4?p:0,nOther=11-cut, markAt=11+nOther, nDims=markAt+Number(s!==0);
   const yRows=pool.map(j=>{
    const row=highs[j];
    return {
     dims:[(cut?types.indexOf(row.m&P):0),...row.at.filter(i=>i>=cut).map(i=>11+i-cut),...(row.mate?[markAt]:[])],
     excess:row.weight-6, cross:row.cross-yCharges[j]
    };
   });
   const n=yRows.length;
   if(n===0)return [];
   const all=(1n<<BigInt(n))-1n;
   const bits=yRows.map((_,i)=>1n<<BigInt(i));
   const masks=(k,allowed)=>Array.from({length:k},(_,i)=>yRows.reduce((acc,row,j)=>acc|(allowed(row,i)?bits[j]:0n),0n));
   const dim=masks(nDims,(r,i)=>r.dims.includes(i));
   const costs=masks(sl+1,(r,i)=>r.cross<=i);
   const degrees=masks(highExcess+1,(r,i)=>r.excess<=i);
   const posCost=yRows.reduce((acc,row,j)=>acc|(row.cross?bits[j]:0n),0n);
   const posDegree=yRows.reduce((acc,row,j)=>acc|(row.excess?bits[j]:0n),0n);
   const rowByBit=new Map(bits.map((v,j)=>[v,yRows[j]]));
   const tried=new Map(),memo=new Set();
   return pKeep.filter(([,py])=>{
    if(stopped)return false;
    const pk=py.join(",");
    if(tried.has(pk))return tried.get(pk);
    const cap=[...py,...Y.slice(cut),...(s?[1]:[])];
    function dfs(rest,ex,deg){
     tally.yNodes++;
     if(exhausted())return false;
     if(rest===0)return ex===0&&deg===0&&cap.every(v=>v===0);
     if(cap.some(v=>v<0||v>rest))return false;
     const key=cap.join(",")+"|"+ex+"|"+deg;
     if(memo.has(key))return false;
     memo.add(key);
     let allowed=all&costs[ex]&degrees[deg];
     for(let j=0;j<nDims;j++)if(!cap[j])allowed&=~dim[j];
     if(!allowed)return false;
     let bestCount=Infinity,pick=0n;
     for(let j=-2;j<nDims;j++){
      if(j===-2?ex===0:j===-1?deg===0:cap[j]===0)continue;
      const active=allowed&(j===-2?posCost:j===-1?posDegree:dim[j]);
      if(!active)return false;
      let count=0;
      for(let v=active;v&&count<bestCount;v&=v-1n)count++;
      if(count<bestCount){bestCount=count;pick=active;}
     }
     for(let v=pick;v;v&=v-1n){
      const row=rowByBit.get(v&(-v));
      for(const j of row.dims)cap[j]--;
      const good=dfs(rest-1,ex-row.cross,deg-row.excess);
      for(const j of row.dims)cap[j]++;
      if(good)return true;
     }
     return false;
    }
    const good=dfs(17,sl,highExcess);tried.set(pk,good);
    return good;
   });
  }


  function filterX(pKeep, sl, hasMate){
   const cut=p===4?p:0,rest=17-selected.length, markAt=11+(11-cut), nDims=markAt+Number(s!==0);
   let remainingExcess=cap.reduce((a,b)=>a+b,0)-5*rest;
   if(remainingExcess<0)return [];
   const lastLow=lows[selected[selected.length-1]].m;
   const rows=mask.lows.concat(mask.highs).flatMap(z=>{
    if(z.weight===5&&z.m<lastLow)return [];
    if(z.weight-5>remainingExcess||z.mate&&hasMate||z.at.some(i=>cap[i]===0))return [];
    const ex=dot(z.m,Y)-(z.mate?50:51);
    if(ex<0||ex>sl||dot(z.m&P,Y)<17||dot(z.m&Q,Y)<17||dot(z.m,X)-z.weight<32)return [];
    for(let j=0;j<selected.length;j++){
     const common=z.m&lows[selected[j]].m, k=pCount[common];
     if(k<2||k-2>room[j]||dot(common,Y)<17)return [];
    }
    return [{
     dims:[(cut?types.indexOf(z.m&P):0),...z.at.filter(i=>i>=cut).map(i=>11+i-cut),...(z.mate?[markAt]:[])],
     excess:z.weight-5,cross:ex
    }];
   });
   const n=rows.length, all=(1n<<BigInt(n))-1n;
   const bits=rows.map((_,i)=>1n<<BigInt(i));
   const masks=(k,allowed)=>Array.from({length:k},(_,i)=>rows.reduce((acc,row,j)=>acc|(allowed(row,i)?bits[j]:0n),0n));
   const dim=masks(nDims,(r,i)=>r.dims.includes(i));
   const costs=masks(sl+1,(r,i)=>r.cross<=i);
   const degrees=masks(remainingExcess+1,(r,i)=>r.excess<=i);
   const posCost=rows.reduce((a,r,j)=>a|(r.cross?bits[j]:0n),0n);
   const posDegree=rows.reduce((a,r,j)=>a|(r.excess?bits[j]:0n),0n);
   const rowByBit=new Map(bits.map((v,j)=>[v,rows[j]]));
   const tried=new Map(),memo=new Set();
   return pKeep.filter(([px])=>{
    if(stopped)return false;
    const pk=px.join(",");
    if(tried.has(pk))return tried.get(pk);
    const want=[...px.map((n,j)=>n-usedP[j]),...cap.slice(cut),...(s?[Number(!hasMate)]:[])];
    function dfs(left,ex,deg){
     tally.xNodes++;
     if(exhausted())return false;
     if(left===0)return ex===0&&deg===0&&want.every(v=>v===0);
     if(want.some(v=>v<0||v>left))return false;
     const key=want.join(",")+"|"+ex+"|"+deg;
     if(memo.has(key))return false;
     memo.add(key);
     let allowed=all&costs[ex]&degrees[deg];
     for(let j=0;j<nDims;j++)if(!want[j])allowed&=~dim[j];
     if(!allowed)return false;
     let bestCount=Infinity,pick=0n;
     for(let j=-2;j<nDims;j++){
      if(j===-2?ex===0:j===-1?deg===0:want[j]===0)continue;
      const active=allowed&(j===-2?posCost:j===-1?posDegree:dim[j]);
      if(!active)return false;
      let count=0;
      for(let v=active;v&&count<bestCount;v&=v-1n)count++;
      if(count<bestCount){bestCount=count;pick=active;}
     }
     for(let v=pick;v;v&=v-1n){
      const row=rowByBit.get(v&(-v));
      for(const j of row.dims)want[j]--;
      const good=dfs(left-1,ex-row.cross,deg-row.excess);
      for(const j of row.dims)want[j]++;
      if(good)return true;
     }
     return false;
    }
    const ok=dfs(rest,sl,remainingExcess);
    tried.set(pk,ok);
    return ok;
   });
  }


  function exactJoin(pool, choices, sl, usedMate){
   const split=p===4?p:0, markAt=11+(11-split), nDims=markAt+Number(s!==0);
   const dimList=(m,at,mate)=>[
    split?types.indexOf(m&P):0,
    ...at.filter(i=>i>=split).map(i=>11+i-split),
    ...(mate?[markAt]:[])
   ];
   const lastLow=lows[selected[selected.length-1]].m;
   const Xrows=mask.lows.concat(mask.highs).flatMap(row=>{
    if(row.weight===5&&row.m<lastLow)return [];
    if(row.at.some(i=>cap[i]===0)||usedMate&&row.mate)return [];
    const cross=dot(row.m,Y)-(row.mate?50:51), same=dot(row.m,X)-row.weight-32;
    if(cross<0||cross>sl||same<0||dot(row.m&P,Y)<17||dot(row.m&Q,Y)<17)return [];
    return [{...row,cross,same,dims:dimList(row.m,row.at,row.mate)}];
   });
   const Yrows=highs.map(y=>({...y,dims:dimList(y.m,y.at,y.mate),same:dot(y.m,Y)-y.weight-32}));
   const xAll=selected.map(i=>lows[i]), xBudget=room.slice(), yAll=[], yBudget=[];
   const nLeft=17-xAll.length;
   const rowFits=(row,counts)=>row.dims.every(i=>counts[i]>0);
   function pivot(candidates,counts){
    let pick=null;
    for(let j=0;j<nDims;j++)if(counts[j]){
     const hits=candidates.filter(row=>row.dims.includes(j));
     if(!hits.length)return [];
     if(pick===null||hits.length<pick.length)pick=hits;
    }
    return pick??[];
   }
   function availableRow(row,known,budgets,opposite){
    const ds=[];let remaining=row.same;
    for(let j=0;j<known.length;j++){
     const shared=row.m&known[j].m,k=pCount[shared],extra=k-2;
     if(k<2||extra>remaining||extra>budgets[j]||dot(shared,opposite)<17)return null;
     remaining-=extra;ds.push(extra);
    }
    return {ds,remaining};
   }
   function addRow(row,known,budgets,delta,counts){
    for(let j=0;j<delta.ds.length;j++)budgets[j]-=delta.ds[j];
    for(const j of row.dims)counts[j]--;
    known.push(row);budgets.push(delta.remaining);
   }
   function removeRow(row,known,budgets,delta,counts){
    known.pop();budgets.pop();
    for(const j of row.dims)counts[j]++;
    for(let j=0;j<delta.ds.length;j++)budgets[j]+=delta.ds[j];
   }
   function yFill(indices,py){
    const want=[...py,...Y.slice(split),...(s?[1]:[])];
    const rows=indices.filter(j=>yCharges[j]===Yrows[j].cross&&Yrows[j].same>=0).map(j=>Yrows[j]);
    const memo=new Set();
    function dfs(rest){
     tally.joinY++;
     if(exhausted())return false;
     if(rest===0)return want.every(v=>v===0);
     if(want.some(v=>v<0||v>rest))return false;
     const key=yAll.map(z=>z.m).sort((a,b)=>a-b).join(",");
     if(memo.has(key))return false;
     memo.add(key);
     const viable=[];
     for(const row of rows)if(rowFits(row,want)){
      const d=availableRow(row,yAll,yBudget,X);
      if(!d)continue;
      if(yAll.some(y=>xAll.some(x=>!(x.m&row.m&y.m))))continue;
      viable.push({...row,d});
     }
     for(const row of pivot(viable,want)){
      addRow(row,yAll,yBudget,row.d,want);
      if(dfs(rest-1))return true;
      removeRow(row,yAll,yBudget,row.d,want);
     }
     return false;
    }
    return dfs(17);
   }
   function verify(){
    const aa=0,bb=1;
    const blocks=[
     [aa,bb,...Array.from({length:17},(_,j)=>2+j)],
     [aa,bb,...Array.from({length:17},(_,j)=>19+j)]
    ];
    for(let j=0;j<11;j++){
     const block=j<p?[aa]:j<r?[bb]:[];
     for(let k=0;k<17;k++){
      if(xAll[k].m&(1<<j))block.push(2+k);
      if(yAll[k].m&(1<<j))block.push(19+k);
     }
     blocks.push(block);
    }
    if(blocks.some(b=>b.length!==19)||new Set(blocks.map(b=>[...b].sort((a,b)=>a-b).join(","))).size!==13)throw Error("Bad witness sizes");
    const sets=blocks.map(b=>new Set(b));
    for(let a=0;a<36;a++)for(let b=a+1;b<36;b++)for(let c=b+1;c<36;c++)if(!sets.some(S=>S.has(a)&&S.has(b)&&S.has(c)))throw Error("Uncovered triple");
    return blocks.map(b=>[...b].sort((a,b)=>a-b));
   }
   const pPairs=new Set();
   for(const [px,py] of choices){
    if(stopped)return false;
    const pKey=px.join(",")+"|"+py.join(",");
    if(pPairs.has(pKey))continue;
    pPairs.add(pKey);
    const counts=[...px.map((n,j)=>n-usedP[j]),...cap.slice(split),...(s?[Number(!usedMate)]:[])];
    const memo=new Set();
    function bfs(rest,ex,availableY){
     tally.joinX++;
     if(exhausted())return false;
     if(rest===0){
      if(ex||counts.some(v=>v!==0)||!yFill(availableY,py))return false;
      tally.witness=verify();
      return true;
     }
     if(counts.some(v=>v<0||v>rest))return false;
     const key=xAll.slice(selected.length).map(z=>z.m).sort((a,b)=>a-b).join(",");
     if(memo.has(key))return false;
     memo.add(key);
     const viable=[];
     for(const row of Xrows)if(row.cross<=ex&&rowFits(row,counts)){
      const d=availableRow(row,xAll,xBudget,Y);
      if(d)viable.push({...row,d});
     }
     for(const row of pivot(viable,counts)){
      const next=[],weights=[];
      let union=0,common=2047;
      for(const j of availableY){
       const y=Yrows[j], shared=row.m&y.m, k=pCount[shared], d=k-(row.mate&&y.mate?2:3);
       if(row.mate&&y.mate&&d!==0||d<0||!(shared&P)||!(shared&Q)||d+yCharges[j]>y.cross)continue;
       if(dot(shared,Y)-k<16||dot(shared,X)-k<16||xAll.some(x=>!(x.m&row.m&y.m)))continue;
       yCharges[j]+=d;next.push(j);weights.push(d);union|=y.m;common&=y.m;
      }
      if(union===2047&&(common&YnotFull)===0){
       addRow(row,xAll,xBudget,row.d,counts);
       if(bfs(rest-1,ex-row.cross,next))return true;
       removeRow(row,xAll,xBudget,row.d,counts);
      }
      for(let j=0;j<next.length;j++)yCharges[next[j]]-=weights[j];
     }
     return false;
    }
    if(bfs(nLeft,sl,pool))return true;
   }
   return false;
  }

  const equivalent=new Map();
  for(let j=0;j<11;j++){
   const key=[j<p?0:j<r?1:2,h[j],Number(Boolean(mask.sat&(1<<j)))].join(",");
   if(!equivalent.has(key))equivalent.set(key,[]);
   equivalent.get(key).push(j);
  }
  const rootClasses=[...equivalent.values()].filter(x=>x.length>1);
  function canonical(m,classes){
   for(const group of classes){
    let omitted=false;
    for(const j of group){
     if(!(m&(1<<j)))omitted=true;
     else if(omitted)return false;
    }
   }
   return true;
  }
  function refine(m,classes){
   return classes.flatMap(group=>[
    group.filter(j=>m&(1<<j)),
    group.filter(j=>!(m&(1<<j)))
   ]).filter(g=>g.length>1);
  }


  let atLeastLowFit=false;
  function visit(available,remaining,sl,leftP,leftQ,hasMate,pKeep,qKeep,pool,classes){
   tally.nodes++;
   if(exhausted())return false;
   if(!remaining){
    tally.leaves++;atLeastLowFit=true;
    if(!checkY(pool))return false;
    tally.possibleYLeaves++;
    const xFirst=q!==4;
    const first=xFirst?filterX(pKeep,sl,hasMate):filterY(pool,pKeep,sl);
    if(!first.length)return false;
    if(xFirst)tally.xPassingLeaves++;
    const both=xFirst?filterY(pool,first,sl):filterX(first,sl,hasMate);
    if(!both.length)return false;
    if(!xFirst)tally.xPassingLeaves++;
    tally.jointLeaves++;
    return exactJoin(pool,both,sl,hasMate);
   }
   for(let at=0;at<available.length&&!stopped;at++){
    const i=available[at],x=lows[i];if(!canonical(x.m,classes)||x.cross>sl||x.ep>leftP||x.eq>leftQ||(x.mate&&hasMate)||x.at.some(j=>cap[j]<=0))continue;
    let cost=x.room, ok=true;
    const hits=[];
    for(let j=0;j<selected.length;j++){
      const e=pair[i][selected[j]];if(e<0||e>room[j]||e>cost){ok=false;break;}hits.push(e);cost-=e;
    }
    if(!ok)continue;
    const [a,b]=x.types;
    if(a>=0)usedP[a]++;
    if(b>=0)usedQ[b]++;
    const nP=pKeep?pKeep.filter(y=>y[0][a]>=usedP[a]):null;
    const nQ=qKeep?qKeep.filter(y=>y[0][b]>=usedQ[b]):null;
    if(!(nP&&!nP.length||nQ&&!nQ.length)){
     const next=[];let union=0,common=2047,needMate=false,hasUnmatched=false;
     for(const j of pool){
       const e=mixed[i][j], y=highs[j];
       if(e<0||e+yCharges[j]>y.cross)continue;
       if(selected.some(k=>!(x.m&lows[k].m&y.m)))continue;
       next.push(j);yCharges[j]+=e;union|=y.m;common&=y.m;needMate||=y.mate;hasUnmatched||=!y.mate;
      }
     if(union===2047&&(common&YnotFull)===0&&(!s||needMate&&hasUnmatched)){
      for(const j of x.at)cap[j]--;
      for(let j=0;j<hits.length;j++)room[j]-=hits[j];
      selected.push(i);room.push(cost);
      let tail=[];
      if(remaining>1)tail=available.slice(at).filter(j=>{
       const y=lows[j],e=pair[i][j];
       return e>=0&&e<=cost&&e<=y.room&&y.cross<=sl-x.cross&&y.ep<=leftP-x.ep&&y.eq<=leftQ-x.eq&&!(y.mate&&(hasMate||x.mate));
      });
      const canFill=remaining===1||tail.reduce((n,j)=>n+1+Number(!lows[j].mate&&lows[j].room>=3),0)>=remaining-1;
      const good=canFill&&visit(tail,remaining-1,sl-x.cross,leftP-x.ep,leftQ-x.eq,hasMate||x.mate,nP,nQ,next,refine(x.m,classes));
      selected.pop();room.pop();
      for(let j=0;j<hits.length;j++)room[j]+=hits[j];
      for(const j of x.at)cap[j]++;
      if(good)return true;
     }
     for(const j of next)yCharges[j]-=mixed[i][j];
    }
    if(a>=0)usedP[a]--;
    if(b>=0)usedQ[b]--;
   }
   return false;
  }
  const good=visit(lows.map((_,i)=>i),lowQuota,slack,epP,epQ,false,pProj,qProj,yPool,rootClasses);
  if(atLeastLowFit)tally.lowMatch++;
  if(stopped)deferred.push({at,h:h.slice()});
  else if(good){tally.withPossibleY++;survivors.push(h.slice());}
 });
 return {p,q,s,tally,survivors,deferred};
}

const targets=new Set(["0,-1,0,0,0,-1,0,1,-2,0,6","0,-1,0,0,0,-1,0,1,-1,-1,6","0,-1,0,0,0,0,1,1,-2,-1,5","0,-1,0,1,0,0,0,1,-2,-1,5","0,0,0,0,0,0,0,0,-3,0,6","0,0,0,0,0,0,0,0,-2,-1,6","0,0,0,1,0,-1,0,1,-2,-1,5","0,0,0,1,0,0,0,1,-3,-1,5","0,0,0,1,0,0,0,1,-2,-2,5"]);
const out=search(4,4,1,0,1e9,3000000,()=>{},targets);
if(out.tally.seen!==9||out.survivors.length||out.deferred.length)throw Error("Open trace");
console.log(JSON.stringify(out.tally));
```

## The one-saturated-pair (4,4,0) branch also closes independently

Run the same code with s=0. Its separate one-sided prerequisite is covering-36-one-sided-single-pair-r8.md. The first pass visits 17,480 traces and defers 99, with zero other survivors. Feed the first pass's 99 printed vectors to the second pass with s=0, replacing its hard-coded target set and expected visited count. All 99 finish with neither deferrals nor survivors. The second pass made 510,411 X joint visits across 215 low prefixes passing both marginals. This is an independent complete exclusion of (4,4,0) in addition to (4,4,1).

