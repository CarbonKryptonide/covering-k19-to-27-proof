function main() {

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
 const examples=[], byH={}; let passP4=0,checkedLeaves=0; const projectionCache=new Map();
 const total=(m,T)=>T.reduce((n,x,j)=>n+((m&(1<<j))?x:0),0);
 function examine(H,slack){
  if(H<1||H>16)return;
  tally.profiles++;
  if(slack>12)return;
  tally.withLoss++;
  const hp=h.slice(0,4), key=hp.join(',');
  if(!projectionCache.has(key)){
   const [xp,yp,rev]=projectedP4(hp);
   projectionCache.set(key,xp.flatMap(x=>yp.filter(y=>!(x.sig&rev[y.sig])).map(y=>[x.edges.concat(x.high),y.edges.concat(y.high)])));
  }
  const projection=projectionCache.get(key);
  if(!projection.length)return;
  passP4++;
  const Y=h.map(x=>9+x),X=h.map((x,i)=>9-x+Number(i>=r));
  const A=[Y,X].map((opp,t)=>rows.flatMap(z=>{
   const extra=z.pos.reduce((a,j)=>a+opp[j],0)-51;
   return extra>=0&&extra<=slack&&total(z.m&P,opp)>=17&&total(z.m&Q,opp)>=17?[{...z,t,extra,opp}]:[];
  }));
  if(A.some(x=>x.length===0))return;
  tally.individual++;
  const t=A.flat(), quota=[H+1,Math.max(1,3-H)];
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
    const used=[Array(11).fill(0),Array(11).fill(0)];
    const types=P4edges.concat(P4high);
    for(const z of S)used[z.side][types.indexOf(t[z.i].m&P)]++;
    return projection.some(pair=>used.every((s,i)=>s.every((n,j)=>n<=pair[i][j])));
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
 for(const d of inventory){d.forEach((x,i)=>h[i]=x);examine(d.reduce((n,x)=>n+x,0),42-d.reduce((a,x,j)=>a+x*x-Number(j>=9)*x,0));}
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
  visit(V,0,42,rest=>{
   const lo=6-sum(ids[1],j=>tuple[j]), hi=sideB(f)-6-sum(ids[2],j=>tuple[j]);
   if(lo>hi)return;
   stat.unique++;
   visit(ids[3],0,rest,limit=>{
    const C=sum(ids[3],j=>tuple[j]);
    if(C<lo||C>hi)return;
    const X=j=>9-tuple[j]+Number(j>=9),Y=j=>9+tuple[j];
    if([0,1].some(g=>sum(A.filter(i=>groups[g].includes(i)),Y)<17||sum(B.filter(i=>groups[g].includes(i)),X)<17))return;
    if(sum(ids[3],X)<19||sum(ids[3],Y)<19)return;
    const extra=C-lo+hi-C;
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

const a=anchored(); return {stat:a.stat,n:a.inventory.length,...check(4,5,a.inventory)};
}
const r = main();
if (r.n !== 55813 || r.passP4 !== 8699 || r.tally.survivors !== 1 ||
    JSON.stringify(r.examples[0]) !== JSON.stringify({h:[-1,0,0,1,0,0,0,0,0,-4,5],H:1,slack:0})) {
  throw Error("Unexpected two-sided trace inventory");
}
const {h} = r.examples[0];
const Y = h.map(x => 9 + x);
const bothFree = (1 << 9) | (1 << 10);
let bothFreeMasksChecked=0;
for (let m = 0; m < 1 << 11; m++) {
  if ((m & bothFree) !== bothFree) continue;
  bothFreeMasksChecked++;
  if (Y.reduce((n, y, i) => n + ((m & (1 << i)) ? y : 0), 0) === 51) {
    throw Error("An X row could use both free columns");
  }
}
if(bothFreeMasksChecked!==512)throw Error("Incomplete both-free mask scan");
console.log({...r,bothFreeMasksChecked});
