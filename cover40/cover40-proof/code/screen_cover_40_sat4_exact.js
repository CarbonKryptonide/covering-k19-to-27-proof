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
const fs=require('node:fs');
const W=Array.from({length:8192},(_,i)=>i.toString(2).replace(/0/g,'').length);
const O=Array.from({length:16},(_,t)=>[0,1,2,3].reduce((p,j)=>p|(1<<(2*j+((t>>j)&1))),0));
const pc=m=>W[m];
const satCases=fs.readFileSync(process.argv[2],'utf8').trim().split('\n').map(JSON.parse);
const stats=satCases.pop();
if(stats.ordinaryCases!==satCases.length||satCases.some(x=>!Array.isArray(x.masks)))throw Error('Incomplete mixed endpoint inventory');
const from=Number(process.argv[3]??0),to=Math.min(satCases.length,Number(process.argv[4]??satCases.length)), NMAX=Number(process.argv[5]??99999);
let report={done:0,nodes:0,cert:0,unfinished:0,found:0,excluded:0,badCert:0,arcFiltered:0};
function search(z){
 const {E,L,masks}=z;
 let data=masks.flatMap((M,t)=>M.map(f=>({t,f,m:O[t]|(f<<8)})));
 const link=(a,b)=>W[a.m&b.m]>=3&&E.every((e,j)=>(a.m&b.m&(e|(L[j]<<8))));
 // One fixed ordinary point has sign 15. Any other choice must coexist with at least one such mask.
 const norm=data.filter(m=>m.t===15);
 data=data.filter(m=>norm.some(a=>link(m,a)));
 if(![0,1,2,3].every(j=>data.some(m=>!(m.t&(1<<j))))){report.arcFiltered++;return false;}
 const caps=[32,16,16,16,16,...[0,1,2,3,4].map(j=>21-L.filter(f=>f&(1<<j)).length)];
 const C=data.map(({t,f,m})=>[1,...[0,1,2,3].map(j=>(t>>j)&1),...[0,1,2,3,4].map(j=>(f>>j)&1)]);
 const compatible=data.map((a,i)=>data.map((b,j)=>link(a,b)));
 const upper=data.map(({m})=>1+Math.floor((20*W[m]-117)/(W[m]-3)));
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
   for(let d=1;d<=1000;d++){
    const vals=res.dual.map(v=>Math.round(v*d));
    if(vals.some((v,i)=>v<0||!Number.isSafeInteger(v)||Math.abs(v-res.dual[i]*d)>1e-6))continue;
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
for(let i=from;i<to;i++){
 const r=search(satCases[i]);report.done++;
 if(r===null)report.unfinished++;
 else if(r===false)report.excluded++;
 else{report.found++;console.log(JSON.stringify({i,r}));}
 if(report.done%1000===0)console.error(report);
}
console.log(JSON.stringify({from,to,...report}));
if(report.done!==to-from||report.excluded!==report.done||report.unfinished!==0||report.found!==0||report.badCert!==0)process.exitCode=1;
