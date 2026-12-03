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
const W=Array.from({length:8192},(_,i)=>i.toString(2).replace(/0/g,'').length);
const O=Array.from({length:16},(_,t)=>[0,1,2,3].reduce((p,j)=>p|(1<<(2*j+((t>>j)&1))),0));
const pc=m=>W[m];
const NMAX=200000;
let report={done:0,nodes:0,cert:0,unfinished:0,found:0,excluded:0,badCert:0,arcFiltered:0};
function search(z){
 const {E,L,masks}=z;
 let data=masks.flatMap((M,t)=>M.map(f=>({t,f,m:O[t]|(f<<8)})));
 const link=(a,b)=>W[a.m&b.m]>=3&&E.every((e,j)=>(a.m&b.m&(e|(L[j]<<8))));
 // One fixed ordinary point has sign 15. Any other choice must coexist with at least one such mask.
 const norm=data.filter(m=>m.t===15);
 data=data.filter(m=>norm.some(a=>link(m,a)));
 if(![0,1,2,3].every(j=>data.some(m=>!(m.t&(1<<j))))){report.arcFiltered++;return false;}
 const caps=[30,15,15,15,15,...[0,1,2,3,4].map(j=>20-L.filter(f=>f&(1<<j)).length)];
 const C=data.map(({t,f,m})=>[1,...[0,1,2,3].map(j=>(t>>j)&1),...[0,1,2,3,4].map(j=>(f>>j)&1)]);
 const compatible=data.map((a,i)=>data.map((b,j)=>link(a,b)));
 const upper=data.map(({m})=>1+Math.floor((19*W[m]-111)/(W[m]-3)));
 let nodes=0;
 function dfs(P,B,U){
  nodes++;report.nodes++;
  if(nodes>NMAX)return null;
  const members=[...B.keys()];
  const cap=caps.map((n,j)=>n-members.reduce((s,i)=>s+C[i][j]*B.get(i),0));
  if(cap.some(n=>n<0))return false;
  const plus=members.reduce((s,i)=>s+(data[i].t===15?B.get(i):0),0);
  if(!plus&&!P.some(i=>data[i].t===15))return false;
  if(P.length===0)return cap.every(n=>n===0)?[...B]:false;
  const rows=cap.map((_,j)=>P.map(i=>C[i][j]));
  const A=[...rows,...rows.map(row=>row.map(x=>-x))],b=[...cap,...cap.map(x=>-x)];
  if(!plus){A.push(P.map(i=>data[i].t===15?-1:0));b.push(-1);}
  for(const [i,u] of U){const k=P.indexOf(i); if(k>=0){const arr=P.map((_,j)=>Number(j===k));A.push(arr);b.push(u-(B.get(i)??0));}}
  const res=maximize(A,b,P.map(i=>data[i].t===15?1:0));
  if(res.dual){
   for(let d=1;d<=20000;d++){
    const vals=res.dual.map(v=>Math.round(v*d));
    if(vals.some((v,i)=>v<0||!Number.isSafeInteger(v)))continue;
    const y=vals.map(BigInt);
    if(y.reduce((s,v,i)=>s+v*BigInt(b[i]),0n)>=0n)continue;
    if(P.every((_,j)=>y.reduce((s,v,i)=>s+v*BigInt(A[i][j]),0n)>=0n)){report.cert++;return false;}
   }
   report.badCert++;return null;
  }
  if(!res.solution)return null;
  const T=new Map(B);res.solution.forEach((n,j)=>{if(n>1e-7)T.set(P[j],n+(B.get(P[j])??0));});
  const ids=[...T.keys()];let choice=null,score=-1;
  const trip=(i,j,k)=>Boolean(data[i].m&data[j].m&data[k].m);
  function focus(J){
   const J0=J.filter(i=>!B.has(i)).sort((i,j)=>T.get(j)-T.get(i));if(J0.length===0)throw Error('mandatory conflict');
   const v=J.reduce((a,i)=>a+Math.min(7,T.get(i)),0)+(3-J.length)*3+3*(J.length-J0.length);
   if(v>score){score=v;choice=J0[0];}
  }
  for(let i=0;i<ids.length;i++)for(let j=i+1;j<ids.length;j++){
   if(!compatible[ids[i]][ids[j]]){focus([ids[i],ids[j]]);continue;}
   for(let k=j+1;k<ids.length;k++)if(!trip(ids[i],ids[j],ids[k]))focus([ids[i],ids[j],ids[k]]);
  }
  if(choice!==null){
   const bb=new Map(B);bb.set(choice,1);
   const yes=P.filter(j=>compatible[choice][j]&&members.every(k=>trip(choice,j,k))&&(U.get(j)??upper[j])>(bb.get(j)??0));
   const no=P.filter(j=>j!==choice);
   const one=dfs(yes,bb,U);if(Array.isArray(one))return one;
   const zero=dfs(no,B,U);if(Array.isArray(zero))return zero;
   return one===false&&zero===false?false:null;
  }
  for(const i of ids)if(T.get(i)>upper[i]+1e-6){
   const u=new Map(U);u.set(i,upper[i]);return dfs(P,B,u);
  }
  const i=ids.find(i=>Math.abs(T.get(i)-Math.round(T.get(i)))>1e-6);
  if(i!==undefined){
   const lo=Math.floor(T.get(i)),bb=new Map(B),uu=new Map(U);bb.set(i,lo+1);uu.set(i,lo);
   const hi=dfs(P.filter(j=>j!==i||(U.get(i)??upper[i])>lo+1),bb,U);if(Array.isArray(hi))return hi;
   const dn=dfs(P.filter(j=>j!==i||lo>(B.get(i)??0)),B,uu);if(Array.isArray(dn))return dn;
   return hi===false&&dn===false?false:null;
  }
  return [...T];
 }
 return dfs(data.map((_,i)=>i),new Map(),new Map());
}

const perms=n=>n===1?[[0]]:perms(n-1).flatMap(x=>Array.from({length:n},(_,i)=>[...x.slice(0,i),n-1,...x.slice(i)]));
const permutations=perms(4), transforms=new Map();
function endpointKey({M,L}){
 const input=M.join(",");
 let Z=transforms.get(input);
 if(!Z){
  let best=Infinity, orders=[];
  for(const order of permutations){
   const rows=[], sig=[];
   for(let i=0;i<4;i++){
    const k=order[i], target=order[i===0?1:0];
    const oldPositive=Boolean(M[k]&(1<<target));
    rows.push(2*k+1-Number(oldPositive),2*k+Number(oldPositive));
    sig.push(order.reduce((n,j,l)=>l===i?n:n|((Number(Boolean(M[k]&(1<<j))===oldPositive))<<l),0));
   }
   const k=sig.reduce((n,m)=>16*n+m,0);
   if(k<best){best=k;orders=[];}
   if(k===best)orders.push(rows);
  }
  Z={best,orders};transforms.set(input,Z);
 }
 let min=Infinity;
 for(const row of Z.orders){
  const col=[0,0,0,0,0];
  for(let i=0;i<8;i++)for(let j=0;j<5;j++)if(L[row[i]]&(1<<j))col[j]|=1<<i;
  const k=col.sort((a,b)=>a-b).reduce((s,x)=>256*s+x,0);
  if(k<min)min=k;
 }
 return Z.best+"/"+min;
}
const fs=require("node:fs");
const canonical=new Set(), inputs=[], bad=[];
let solved=0;
function verify(z){
 const answer=search(z);solved++;report.done++;
 if(answer===false)report.excluded++;
 else if(answer===null)report.unfinished++;
 else {report.found++;if(bad.length<5)bad.push({z,answer});}
}
function handle(z){
 const k=endpointKey(z);
 if(canonical.has(k))return;
 canonical.add(k);
 inputs.push(z);
}
function generate(){
'use strict';
const W=Array.from({length:8192},(_,i)=>i.toString(2).replace(/0/g,'').length);
const op=Array.from({length:16},(_,t)=>[0,1,2,3].reduce((a,j)=>a|(1<<(2*j+Number(Boolean(t&(1<<j))))),0));
const bit=(x,j)=>(x>>j)&1;
const free=Array.from({length:32},(_,i)=>i);
let matrices=0,endpointCases=0,ordinaryCases=0,highs=Array(5).fill(0),localZero=0;const kept=[];
function matrix(M){
 matrices++;
 const E=Array.from({length:8},(_,i)=>{
  const k=i>>1,b=i&1;
  return [0,1,2,3].filter(j=>j!==k).reduce((a,j)=>a|(1<<(2*j+Number(bit(M[k],j)===b))),3<<(2*k));
 });
 const opp=(i,j)=>W[E[i]&E[j]];
 const N=E.map(e=>W[e&op[15]]);
 function select(L,G){
  const i=L.length;
  if(i===8){
   endpointCases++;
   if(!L.some(m=>W[m]===2)){localZero++;return;}
   const masks=op.map((o,t)=>free.filter(f=>W[f]>=2&&L.every((l,j)=>W[o&E[j]]+W[f&l]>=3&&L.slice(0,j).every((p,k)=>(o&E[j]&E[k])||(f&l&p)))));
   if(!masks[15].length||[0,1,2,3].some(j=>!masks.some((x,k)=>x.length&&!bit(k,j))))return;
   const comp=(a,f,b,g)=>W[op[a]&op[b]]+W[f&g]>=3&&L.every((l,j)=>(op[a]&op[b]&E[j])||(f&g&l));
   // The normalized plus choice must coexist with at least one choice of the other sign in each coordinate.
   const good=masks[15].some(f=>[0,1,2,3].every(j=>masks.some((x,t)=>!bit(t,j)&&x.some(g=>comp(15,f,t,g)))));
   if(!good)return;
   ordinaryCases++;
   highs[L.filter(m=>W[m]===2).length]++;
   handle({M,E,L,masks});
   return;
  }
  for(const f of free){
   if(W[f]<Math.max(1,3-N[i])||W[f]>2)continue;
   if(i&1){if((f&L[i-1])||W[f]+W[L[i-1]]>3)continue;}
   if(G.some(g=>{const a=g&~f,b=g&f;return a&&b>=2*(a&-a);}))continue;
   if(L.some((l,j)=>(((i>>1)!==(j>>1))&&opp(i,j)+W[f&l]<3)||L.slice(0,j).some((n,k)=>!(f&l&n)&&!(E[i]&E[j]&E[k]))))continue;
   select([...L,f],G.flatMap(g=>[g&f,g&~f].filter(Boolean)));
  }
 }
 select([], [31]);
}
const opts=Array.from({length:4},(_,j)=>{
 const I=[0,1,2,3].filter(i=>i!==j);
 return Array.from({length:16},(_,m)=>m).filter(m=>!bit(m,j)&&bit(m,I[0]));
});
function go(M){if(M.length===4){matrix(M);return;}for(const m of opts[M.length])go([...M,m]);}
go([]);
return {matrices,endpointCases,ordinaryCases,highs,localZero};
}

const mode=process.argv[2];
let inventory,cached;
if(mode==="exact"){
 ({inventory,inputs:cached}=JSON.parse(fs.readFileSync("four-inventory.json","utf8")));
} else {
 if(mode!==undefined&&mode!=="inventory")throw Error("Use inventory or exact from to");
 inventory=generate();
 cached=inputs;
}
if(inventory.ordinaryCases!==180378||cached.length!==7582)throw Error("Incomplete four-pair inventory");
if(mode==="inventory"){
 fs.writeFileSync("four-inventory.json.part",JSON.stringify({inventory,inputs:cached}));
 fs.renameSync("four-inventory.json.part","four-inventory.json");
 console.log(JSON.stringify({...inventory,unique:cached.length}));
} else {
 const from=Number(process.argv[3]??0),to=Number(process.argv[4]??cached.length);
 if(!Number.isInteger(from)||!Number.isInteger(to)||from<0||to<=from||to>cached.length)
  throw Error("Bad four-pair slice");
 for(let i=from;i<to;i++)verify(cached[i]);
 console.log(JSON.stringify({from,to,solved,...report,bad}));
 if(solved!==to-from||report.excluded!==solved||report.unfinished||report.found||report.badCert)
  throw Error("Incomplete four-pair exclusion");
}


