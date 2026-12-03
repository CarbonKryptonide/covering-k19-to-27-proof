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
