"use strict";
const fs=require("node:fs");
const W=new Uint8Array(8192);for(let i=1;i<8192;i++)W[i]=W[i&(i-1)]+1;
const six=Array.from({length:8192},(_,i)=>i).filter(i=>W[i]===6);
const two=JSON.parse(fs.readFileSync("corank4-two.log","utf8")).survive.map(z=>({...z,g:z.g,graph:z.shape}));
const three=JSON.parse(fs.readFileSync("corank4-threeplus.log","utf8"));
const input=[...two,...three];
function solve(z){
 const {R,g,f,E,graph,eta}=z;
 const total={roles:0,elementary:0,cert:0,unresolved:0};
 const D=Array.from({length:9},(_,i)=>Array.from({length:9},(_,j)=>graph[i]?.[j]||0));
 const cs=Array.from({length:13},(_,i)=>20-R.reduce((z,h,j)=>z+Number(Boolean(h&(1<<i)))*g[j],0));
 const pairs=R.flatMap((h,i)=>R.slice(0,i).map((j,k)=>{
  const shared=h&j, m=W[shared], n=g[i]+g[k];
  const extra=R.reduce((z,t,r)=>z+((r===i||r===k)?0:g[r]*(W[t&shared]-1)),0);
  return [shared,m*(20-n)-(38-n)-extra];
 }));
 const order=[];
 while(order.length<9)order.push(D.map((r,j)=>({j,score:50*order.reduce((s,i)=>s+r[i],0)+r.reduce((s,x)=>s+x,0)})).filter(z=>!order.includes(z.j)).sort((a,b)=>b.score-a.score)[0].j);
 const graph2=order.map(i=>order.map(j=>D[i][j]));
 const same=(i,j)=>graph2[i]&&graph2[j]&&graph2[i].every((v,k)=>k===i||k===j||v===graph2[j][k]);
 const base=six.filter(x=>R.every(y=>W[x&y]===3)&&pairs.every(([m,z])=>W[x&m]>=1&&W[x&m]-1<=z));
 const parts=R.reduce((p,x)=>p.flatMap(g=>[g&x,g&~x].filter(Boolean)),[8191]);
 let nodes=0,complete=0,deferred=false;const samples=[];
 function visit(rows,groups,avail,remaining){
  if(++nodes>150000){deferred=true;return}
  const i=rows.length,j=i+1;
  if(i===9){complete++;const a=exactLow(z,rows);for(const k of Object.keys(total))total[k]+=a[k];if(a.unresolved&&samples.length<2)samples.push(rows);return;}
  for(const x of avail){
   if(groups.some(g=>{const no=g&~x,yes=g&x;return no&&yes>=2*(no&-no);}))continue;
   if(cs.some((c,k)=>c<=0&&(x&(1<<k))))continue;
   const rem=remaining.map((z,k)=>z-W[pairs[k][0]&x]+1);
   if(rem.some(z=>z<0))continue;
   const a=[...rows,x];
   const next=base.filter(y=>(!same(i,j)||y>x)&&W[x&y]===3+(graph2[i]?.[j]||0)&&R.every(h=>h&x&y)&&rows.every((h,k)=>W[h&y]===3+(graph2[k]?.[j]||0)&&(h&x&y)));
   for(let k=0;k<13;k++)if(x&(1<<k))cs[k]--;
   visit(a,groups.flatMap(g=>[g&x,g&~x].filter(Boolean)),next,rem);
   for(let k=0;k<13;k++)if(x&(1<<k))cs[k]++;
   if(deferred)return;
  }
 }
 visit([],parts,base,pairs.map(x=>x[1]));
 return {nodes,complete,deferred,samples,...total};
}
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
const pc=m=>weights[m];
function certificate(A,b,y){
 const n=A[0].length;
 for(let d=1;d<=4000;d++){
  const p=y.map(x=>Math.round(d*x));if(p.some((v,i)=>!Number.isSafeInteger(v)||v<0))continue;
  const q=p.map(BigInt);
  if(q.reduce((a,x,i)=>a+x*BigInt(b[i]),0n)>=0n)continue;
  let ok=true;
  for(let j=0;j<n;j++)if(q.reduce((a,x,i)=>a+x*BigInt(A[i][j]),0n)<0n){ok=false;break;}
  if(ok)return p;
 }
 return null;
}

function exactLow({R,g,f,eta:etaMax,E},low){
 if(E!==0)throw Error("Expected empty retained low graph");
 const H=Array.from({length:8192},(_,m)=>m).flatMap(m=>{
  const d=W[m];if(d<7||d>7+etaMax||R.includes(m))return[];
  const excess=low.map(l=>W[l&m]-3), hit=R.map(r=>W[r&m]-3);
  if(excess.some(n=>n<0)||hit.some(n=>n<0))return[];
  if(d===7&&excess.every(x=>x===0))return[];
  if(!low.every((l,i)=>R.every(a=>a&l&m)&&low.slice(0,i).every(b=>b&l&m)))return[];
  if(!R.every((a,i)=>R.slice(0,i).every(b=>a&b&m)))return[];
  const er=hit.reduce((n,v,j)=>n+v*g[j],0);
  if(er+excess.reduce((n,x)=>n+x,0)>20*d-114)return[];
  const cap=Math.min(...R.map((_,j)=>Math.floor((20*(hit[j]+3)-38)/(hit[j]+2))-g[j]),1+Math.floor((20*d-114-er-excess.reduce((n,x)=>n+x,0))/(d-3)));
  return cap>0?[{m,d,excess,hit,cap,mask:excess.reduce((n,x,j)=>x?n|(1<<j):n,0)}]:[];
 });
 const budget=R.map((r,k)=>26-4*g[k]-R.reduce((s,j,i)=>s+(i===k?0:g[i]*(W[r&j]-3)),0));
 const residual=Array.from({length:13},(_,i)=>20-R.reduce((z,r,k)=>z+Number(Boolean(r&(1<<i)))*g[k],0)-low.reduce((z,h)=>z+Number(Boolean(h&(1<<i))),0));
 const stats={roles:0,elementary:0,cert:0,unresolved:0};
 for(let t=0;t<512;t++){
  const eta=W[t]+3;if(eta>etaMax)continue;
  stats.roles++;
  const room=residual.map((v,k)=>v-low.reduce((z,h,j)=>z+Number(Boolean(t&(1<<j))&&Boolean(h&(1<<k))),0));
  if(room.some(n=>n<0)){stats.elementary++;continue;}
  const hs=H.filter(h=>!(h.mask&t)&&h.d<=7+eta&&h.hit.every((w,j)=>w<=budget[j])&&room.every((x,j)=>x||!(h.m&(1<<j))));
  const loadCap=(fun)=>hs.reduce((z,h)=>z+h.cap*fun(h),0);
  const need=32-eta-f;
  if(loadCap(()=>1)<need||room.some((r,j)=>loadCap(h=>Number(Boolean(h.m&(1<<j))))<r)||loadCap(h=>h.d-7)<eta||low.some((_l,j)=>!(t&(1<<j))&&loadCap(h=>h.excess[j])<3)){stats.elementary++;continue;}
  const row=[...room.map((_,j)=>h=>Number(Boolean(h.m&(1<<j)))),h=>h.d-7,()=>1,...low.flatMap((l,j)=>t&(1<<j)?[]:[h=>h.excess[j]])];
  const b=[...room,eta,need,...low.flatMap((l,j)=>t&(1<<j)?[]:[3])];
  const eq=row.map(fn=>hs.map(fn)), A=[...eq,...eq.map(r=>r.map(x=>-x))], rhs=[...b,...b.map(x=>-x)];
  for(let j=0;j<R.length;j++){A.push(hs.map(h=>h.hit[j]));rhs.push(budget[j]);}
  for(let j=0;j<hs.length;j++){A.push(hs.map((_,k)=>Number(j===k)));rhs.push(hs[j].cap);}
  try{
    const ans=maximize(A,rhs,hs.map(()=>0));
    if(ans.dual&&certificate(A,rhs,ans.dual))stats.cert++;
    else stats.unresolved++;
  }catch{stats.unresolved++;}
 }
 return stats;
}
const from=Number(process.argv[2]??0), to=Number(process.argv[3]??input.length);
if(two.length!==23||three.length!==360||!Number.isInteger(from)||!Number.isInteger(to)||
   from<0||to<=from||to>input.length)throw Error("Bad corank-four slice");
for(let i=from;i<to;i++){
 const result=solve(input[i]);
 console.log(JSON.stringify({i,...input[i],...result}));
 if(result.deferred||result.unresolved!==0||result.roles!==result.elementary+result.cert||
    (result.complete&&input[i].E!==0))throw Error("Incomplete corank-four exclusion at "+i);
}
