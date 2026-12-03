# Endpoint replay for three saturated pairs at 36 points

This replay handles the part of exactly three saturated pairs in which every pair has a degree-six endpoint and its partner has degree six or seven. The implication from the high-endpoint traces requires all s=2, r≥10 groups, which are tracked in high-saturated-trace-replay.md and parent-ledger.md.

The three support pairs provide six distinct blocks. Every endpoint belongs to four of them, and to two or three free columns. A matched pair's free masks are disjoint and cannot both have size three. Each support block contains four endpoints and 15 ordinary points. Every ordinary point chooses one supporting block of each pair and at least three of the seven free columns. Orient the supporting groups by one all-positive ordinary point and normalize endpoint labels by the first off-diagonal sign.

For an endpoint of degree d, the total excess against its nonmates is 18d−104, since its single mate has multiplicity two. Deduct the known excess against the other endpoints. Enforce the remaining totals exactly against the ordinary masks, along with all block loads, the 30 ordinary points, 15 positive points in each sign coordinate, and the minimum total of five degree-six points. A type of degree d has an all-ordinary excess equality including itself of 19d−108 before subtracting its excess against endpoints. This incorporates its own coefficient d−3 once, so the other-copy budget is the true 18d−105. Enforce triple compatibility and integer counts, with BigInt proof for every LP infeasibility used as an exclusion.

The case inventory is the same 4,201 canonical patterns as at 38 points. The first 40 cases finish in 796 nodes and 417 exact certificates with no open case. The full search must finish before claiming the endpoint exclusion. Run `node three36.js FROM TO` over disjoint half-open slices. Without bounds it runs the entire inventory. An optional third argument replaces the branch cap, and a capped system remains open.

```js
const lp=(()=>{function maximize(A,b,c){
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
return {certificate,maximize};})();

const inventory=(()=>{
const w=new Uint8Array(8192);for(let i=1;i<w.length;i++)w[i]=w[i&(i-1)]+1;
const corner=Array.from({length:8},(_,m)=>[0,1,2].reduce((a,i)=>a|(1<<(2*i+Number(Boolean(m&(1<<i))))),0));
const free=Array.from({length:128},(_,i)=>i), F=free.filter(x=>w[x]>=2&&w[x]<=3), O=free.filter(x=>w[x]>=3);
const cols=Array.from({length:3},(_,i)=>[0,1,2].filter(j=>j!==i));
const signs=cols.map((a,i)=>[1<<a[0],(1<<a[0])|(1<<a[1])]);
const perms=[[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]];
const configs=new Set(),stats={matrices:0,ends:0,validEndBudget:0,local:0,unique:0,profileRows:0};
function init(M){
 let best=Infinity,orders=[];
 for(const order of perms){
  const rows=[],sig=[];
  for(let i=0;i<3;i++){
   const k=order[i], target=order[i===0?1:0], old=Number(Boolean(M[k]&(1<<target)));
   rows.push(2*k+1-old,2*k+old);
   sig.push(order.reduce((n,j,l)=>l===i?n:n|((Number(Boolean(M[k]&(1<<j))===Boolean(old)))<<l),0));
  }
  const k=sig.reduce((n,m)=>8*n+m,0);
  if(k<best){best=k;orders=[];}
  if(k===best)orders.push(rows);
 }
 return {best,orders};
}
function visitMatrix(M,handle){
 stats.matrices++;
 const E=Array.from({length:6},(_,i)=>{
  const g=i>>1,b=i&1;return cols[g].reduce((a,j)=>a|(1<<(2*j+Number(Boolean(M[g]&(1<<j))===Boolean(b)))),3<<(2*g));
 });
 const norm=init(M);
 function finish(L){
  stats.ends++;
  const caps=L.map((f,i)=>18*(4+w[f])-104-E.reduce((z,e,j)=>z+(j>>1==i>>1?0:w[E[i]&e]+w[f&L[j]]-3),0));
  if(caps.some(x=>x<0))return;
  stats.validEndBudget++;
  const prep=corner.map((p,t)=>O.filter(f=>L.every((q,i)=>{
   const h=w[p&E[i]]+w[f&q]-3;
   return h>=0&&h<=caps[i]&&L.slice(0,i).every((r,j)=>(p&E[i]&E[j])||(f&q&r));
  })));
  if(!prep[7].length||[0,1,2].some(i=>!prep.some((a,t)=>!(t&(1<<i))&&a.length)))return;
  const link=(a,f,b,g)=>w[corner[a]&corner[b]]+w[f&g]>=3&&L.every((u,j)=>(corner[a]&corner[b]&E[j])||(u&f&g));
  if(!prep[7].some(f=>[0,1,2].every(i=>prep.some((a,t)=>!(t&(1<<i))&&a.some(g=>link(7,f,t,g))))))return;
  stats.local++;
  let k=Infinity;
  for(const rows of norm.orders){
   const d=Array(7).fill(0);
   for(let i=0;i<6;i++)for(let j=0;j<7;j++)if(L[rows[i]]&(1<<j))d[j]|=1<<i;
   k=Math.min(k,d.sort((a,b)=>a-b).reduce((n,x)=>64*n+x,0));
  }
  const key=norm.best+"|"+k;
  if(configs.has(key))return;
  configs.add(key);stats.unique++;stats.profileRows+=prep.reduce((a,x)=>a+x.length,0);
  handle({E,L,prep,caps});
 }
 function walk(L,K){
  const i=L.length;
  if(i===6){finish(L);return;}
  for(const f of F){
   if((i&1)&&((f&L[i-1])||w[f]+w[L[i-1]]>5))continue;
   if(K.some(p=>{const no=p&~f,yes=p&f;return no&&yes>=2*(no&-no);}))continue;
   if(L.some((q,j)=>((i>>1)!==(j>>1)&&w[E[i]&E[j]]+w[f&q]<3)||L.slice(0,j).some((r,k)=>!(E[i]&E[j]&E[k])&&!(f&q&r))))continue;
   walk([...L,f],K.flatMap(g=>[g&f,g&~f].filter(Boolean)));
  }
 }
 walk([],[127]);
}
function run(handle){
 function go(M){if(M.length===3){visitMatrix(M,handle);return;}for(const x of signs[M.length])go([...M,x]);}
 go([]);return stats;
}
return {run,corner,w};})();
const check=(()=>{
function check(lp,w,corner,shape,limit=15000){
 const {E,L,prep,caps}=shape, endpoint=E.map((a,i)=>a|(L[i]<<6));
 const X=prep.flatMap((a,s)=>a.map(f=>({x:corner[s]|(f<<6),s,f})));
 const select=(a,b)=>w[a.x&b.x]>=3&&endpoint.every(h=>h&a.x&b.x);
 const A0=X.filter(z=>z.s===7);
 const H=X.filter(z=>A0.some(a=>select(a,z)));
 const state={nodes:0,cert:0,uncertain:0,capped:0,witness:null};
 const d=H.map(h=>w[h.x]), cost=H.map(h=>endpoint.map(e=>w[e&h.x]-3));
 const rem=H.map((h,i)=>19*d[i]-108-cost[i].reduce((a,b)=>a+b,0));
 const max=H.map((_,i)=>Math.floor(rem[i]/(d[i]-3)));
 const Q=H.map((a,i)=>H.map((b,j)=>w[a.x&b.x]-3));
 const pairs=H.map((a,i)=>H.map((b,j)=>i===j||select(a,b)));
 const row=H.map((h,i)=>[1,...[0,1,2].map(j=>Number(Boolean(h.s&(1<<j)))),...Array.from({length:7},(_,j)=>Number(Boolean(h.f&(1<<j)))),...cost[i]]);
 const b=[30,15,15,15,...Array.from({length:7},(_,j)=>19-L.filter(m=>m&(1<<j)).length),...caps];
 const low=Math.max(0,5-L.filter(m=>w[m]===2).length);
 function walk(P,S,upper){
  if(state.witness)return;
  if(++state.nodes>limit){state.capped++;return;}
  const fixed=[...S.keys()];
  for(const j of fixed)if(fixed.some(i=>i!==j&&(Q[i][j]+3)*(19-S.get(i)-S.get(j))<36-S.get(i)-S.get(j)))return;
  const rest=b.map((x,j)=>x-fixed.reduce((z,i)=>z+row[i][j]*S.get(i),0));
  if(rest.some(n=>n<0))return;
  const active=P.flatMap(i=>{
   let h=upper.get(i)??max[i], lo=S.get(i)??0;
   for(const j of fixed)if(i!==j){
    const p=Q[i][j]+3;
    h=Math.min(h,Math.floor((19*p-36)/(p-1))-S.get(j));
   }
   for(let j=0;j<rest.length;j++)if(row[i][j]>0)h=Math.min(h,lo+Math.floor(rest[j]/row[i][j]));
   return h>lo?[[i,h-lo]]:[];
  });
  if(rest.some((n,j)=>n>active.reduce((z,[i,c])=>z+c*row[i][j],0)))return;
  const lowRest=low-fixed.reduce((z,i)=>z+Number(d[i]===6)*S.get(i),0);
  if(lowRest>active.reduce((z,[i,c])=>z+c*Number(d[i]===6),0))return;
  const anchorRest=!fixed.some(i=>H[i].s===7);
  if(anchorRest&&!active.some(([i])=>H[i].s===7))return;
  if(!active.length){if(rest.every(x=>x===0))state.witness=fixed.map(i=>[H[i].x,S.get(i)]);return;}
  const P2=active.map(x=>x[0]), rect=rest.map((_,j)=>P2.map(i=>row[i][j]));
  const A=[...rect,...rect.map(r=>r.map(x=>-x))], rhs=[...rest,...rest.map(x=>-x)];
  if(lowRest>0){A.push(P2.map(i=>-Number(d[i]===6)));rhs.push(-lowRest);}
  if(anchorRest){A.push(P2.map(i=>-Number(H[i].s===7)));rhs.push(-1);}
  for(const i of fixed){
   const d=rem[i]-fixed.reduce((z,j)=>z+Q[i][j]*S.get(j),0);
   if(d<0)return;
   const a=P2.map(j=>Q[i][j]);
   A.push(a,a.map(x=>-x));rhs.push(d,-d);
  }
  for(let j=0;j<active.length;j++){A.push(P2.map((_,i)=>Number(i===j)));rhs.push(active[j][1]);}
  const r=lp.maximize(A,rhs,P2.map(()=>0));
  if(r.dual){if(lp.certificate(A,rhs,r.dual))state.cert++;else state.uncertain++;return;}
  if(!r.solution){state.uncertain++;return;}
  const value=new Map(S);
  r.solution.forEach((z,j)=>{if(z>1e-7)value.set(P2[j],z+(S.get(P2[j])??0));});
  const I=[...value.keys()];let k=-1,score=-Infinity;
  function focus(ids){
   const opt=ids.filter(i=>!S.has(i)).sort((a,b)=>value.get(b)-value.get(a));
   if(!opt.length){state.uncertain++;return;}
   const s=ids.reduce((z,i)=>z+value.get(i),0)+4*(3-ids.length)+4*(ids.length-opt.length);
   if(s>score){score=s;k=opt[0];}
  }
  for(let i=0;i<I.length;i++)for(let j=i+1;j<I.length;j++){
   const a=I[i],b=I[j];
   if(!pairs[a][b]){focus([a,b]);continue;}
   for(const c of I.slice(j+1))if(!(H[a].x&H[b].x&H[c].x))focus([a,b,c]);
  }
  const perm=i=>P2.filter(j=>pairs[i][j]&&fixed.every(k=>H[i].x&H[j].x&H[k].x)).concat(fixed.filter(j=>!P2.includes(j)&&pairs[i][j]&&fixed.every(k=>H[i].x&H[j].x&H[k].x)));
  if(k>=0){
   const yes=new Map(S);yes.set(k,1);
   walk(perm(k),yes,upper);
   if(!state.capped)walk(P.filter(i=>i!==k),S,upper);
   return;
  }
  const j=P2.find(i=>Math.abs((value.get(i)??0)-Math.round(value.get(i)??0))>1e-7);
  if(j===undefined){state.witness=I.map(i=>[H[i].x,value.get(i)]);return;}
  const n=Math.floor(value.get(j)), up=new Map(S),down=new Map(upper);
  up.set(j,n+1);down.set(j,n);
  walk(P,S,down);
  if(!state.capped)walk(S.has(j)?P:perm(j),up,upper);
 }
 walk(H.map((_,i)=>i),new Map(),new Map());
 return {...state,types:H.length};
}
return check;})();
const inputs=[];
const report=inventory.run(z=>inputs.push(z));
if(report.local!==23832||inputs.length!==4201)throw Error('Unexpected endpoint inventory');

const from=Number(process.argv[2]??0),to=Number(process.argv[3]??inputs.length);
const limit=Number(process.argv[4]??15000);
if(!Number.isInteger(from)||!Number.isInteger(to)||from<0||to<from||to>inputs.length)throw Error("Bad slice");
const result={from,to,nodes:0,cert:0,excluded:0,open:[]};
for(let i=from;i<to;i++){
 const r=check(lp,inventory.w,inventory.corner,inputs[i],limit);
 result.nodes+=r.nodes;result.cert+=r.cert;
 if(r.capped||r.uncertain||r.witness)result.open.push({i,...r});
 else result.excluded++;
}
console.log(JSON.stringify({inventory:report,...result}));
if(result.open.length)process.exitCode=1;

```

