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
const group4cache=new Map();
function group4(d){
 const key=d.join(','); if(group4cache.has(key))return group4cache.get(key);
 const patterns=[[0,1],[0,2],[0,3],[1,2],[1,3],[2,3]];
 const f=(col)=>{
  const e=col.reduce((a,b)=>a+b,0)-38, results=new Map();
  if(e<0||e>4||col.some(x=>x<0||x>19))return results;
  for(let quad=0;2*quad<=e;quad++){
   const num=e-2*quad;
   for(let u0=0;u0<=num;u0++)for(let u1=0;u1+u0<=num;u1++)for(let u2=0;u2+u1+u0<=num;u2++){
    const t=[u0,u1,u2,num-u0-u1-u2];
    const y=col.map((x,j)=>x-quad-num+t[j]);
    if(y.some(x=>x<0))continue;
    const n=19-quad-num;
    for(let a=0;a<=Math.min(y[0],y[1]);a++)for(let b=0;b<=Math.min(y[0]-a,y[2]);b++){
     const c=y[0]-a-b, d=n-y[3]-a-b, f=y[1]-a-d, g=y[2]-b-d;
     if(Math.min(c,d,f,g)<0||c+f+g!==y[3])continue;
     const C=[a,b,c,d,f,g];
     const mask=C.reduce((x,s,j)=>x|(s>0?1<<j:0),0);
     let v=results.get(mask);if(!v){v=Array(16).fill(0);results.set(mask,v);}
     C.forEach((n,j)=>{const m=(1<<patterns[j][0])|(1<<patterns[j][1]);v[m]=Math.max(v[m],n);});
     t.forEach((n,j)=>{v[15^(1<<j)]=Math.max(v[15^(1<<j)],n);});
     v[15]=Math.max(v[15],quad);
    }
   }
  }
  return results;
 };
 const A=f(d.map(x=>10-x)), B=f(d.map(x=>10+x));
 const ca=Array(16).fill(0),cb=Array(16).fill(0);
 let ok=false;
 for(const [a,x] of A)for(const [b,y] of B){
  const bc=[0,1,2,3,4,5].reduce((n,j)=>n|((b&(1<<j))?1<<(5-j):0),0);
  if(a&bc)continue;
  ok=true;
  for(let j=0;j<16;j++){ca[j]=Math.max(ca[j],x[j]);cb[j]=Math.max(cb[j],y[j]);}
 }
 const z=ok?[ca,cb]:null;group4cache.set(key,z);return z;
}
const fs=require('node:fs');
const W=Array.from({length:2048},(_,i)=>i.toString(2).replace(/0/g,'').length);
const raw=JSON.parse(fs.readFileSync(process.argv[2],'utf8'));
const p=raw.p,q=raw.q,r=p+q,s=raw.s;
const from=Number(process.argv[3]??0),to=Math.min(raw.examples.length,Number(process.argv[4]??raw.examples.length));
const NMAX=Number(process.argv[5]??10000);
let report={done:0,nodes:0,cert:0,unfinished:0,found:0,excluded:0,badCert:0};
const pm=(1<<p)-1,qm=((1<<q)-1)<<p;
function search(z){
 const d=z.d, Y=d.map(x=>10+x), X=d.map((x,j)=>10-x+Number(j>=r));
 const slack=127-10*r+s-d.reduce((a,x,j)=>a+x*x-(j>=r?x:0),0);
 const group=[p===4?group4(d.slice(0,4)):null,q===4?group4(d.slice(p,r)):null];
 const caps=[19,19,...X,...Y,...Array(2*s).fill(1)];
 const data=[];
 for(let t=0;t<2;t++)for(let m=0;m<2048;m++){
  if(W[m]<5||W[m&pm]<2||W[m&qm]<2)continue;
  const share=Array.from({length:s},(_,i)=>W[m&((1<<i)|(1<<(p+i)))]);
  if(share.includes(0)||share.filter(x=>x===2).length>1)continue;
  const mate=share.indexOf(2),D=W[m]+1;
  const trace=t===0?Y:X;
  let x=0,a=0,b=0;
  for(let j=0;j<11;j++)if(m&(1<<j)){x+=trace[j];if(j<p)a+=trace[j];else if(j<r)b+=trace[j];}
  const goal=mate<0?57:56;
  if(a<19||b<19||x<goal||x>goal+slack)continue;
  const bound=Math.min(mate<0?1+Math.floor((20*D-117)/(D-3)):1,group[0]?group[0][t][m&pm]:100,group[1]?group[1][t][(m&qm)>>p]:100);
  if(bound<1)continue;
  data.push({m,t,mate,D,bound});
 }
 const link=(a,b)=>{
  const v=a.m&b.m;
  if(a.t===b.t)return W[v]>=2;
  if(!(v&pm)||!(v&qm))return false;
  if(a.mate>=0&&a.mate===b.mate)return W[v]===2;
  return W[v]>=3;
 };
 const trip=(a,b,c)=>a.t===b.t&&b.t===c.t||Boolean(a.m&b.m&c.m);
 const C=data.map(({t,m,mate})=>[Number(!t),t,...[0,1].flatMap(u=>d.map((_,j)=>Number(u===t&&Boolean(m&(1<<j))))),...[0,1].flatMap(u=>Array.from({length:s},(_,j)=>Number(u===t&&mate===j)))]);
 const pair=data.map(a=>data.map(b=>link(a,b)));
 const loNeeded=7-Number(p===4)-Number(q===4);
 let nodes=0;
 function dfs(P,B,U){
  report.nodes++;nodes++;if(nodes>NMAX)return null;
  const op=[...B.keys()];
  const b=caps.map((v,j)=>v-op.reduce((a,i)=>a+C[i][j]*B.get(i),0));
  if(b.some(n=>n<0))return false;
  const lows=op.reduce((a,i)=>a+(data[i].D===6?B.get(i):0),0);
  if(lows<loNeeded&&!P.some(i=>data[i].D===6))return false;
  if(P.length===0)return b.every(n=>n===0)?[...B]:false;
  const R=b.map((_,j)=>P.map(i=>C[i][j]));
  const A=[...R,...R.map(r=>r.map(x=>-x))], rhs=[...b,...b.map(x=>-x)];
  if(lows<loNeeded){A.push(P.map(i=>data[i].D===6?-1:0));rhs.push(lows-loNeeded);}
  for(const [i,u] of U){
   const j=P.indexOf(i);if(j<0)continue;
   A.push(P.map((_,k)=>Number(k===j)));rhs.push(u-(B.get(i)??0));
  }
  const t=maximize(A,rhs,P.map(i=>Number(data[i].D===6)));
  if(t.dual){
   for(let d=1;d<=20000;d++){
    const z=t.dual.map(x=>Math.round(x*d));
    if(z.some((v,j)=>v<0||!Number.isSafeInteger(v)))continue;
    const y=z.map(BigInt);
    if(y.reduce((a,x,j)=>a+x*BigInt(rhs[j]),0n)>=0n)continue;
    if(P.every((_,j)=>y.reduce((a,x,k)=>a+x*BigInt(A[k][j]),0n)>=0n)){report.cert++;return false;}
   }
   report.badCert++;return null;
  }
  if(!t.solution)return null;
  const T=new Map(B);t.solution.forEach((n,j)=>{const i=P[j];if(n>1e-7)T.set(i,n+(B.get(i)??0));});
  const ids=[...T.keys()];let next,score=-1;
  const focus=L=>{
   const o=L.filter(i=>!B.has(i)).sort((a,b)=>T.get(b)-T.get(a));if(!o.length)throw Error('mandatory conflict');
   const v=L.reduce((a,i)=>a+Math.min(6,T.get(i)),0)+4*(3-L.length)+3*(L.length-o.length);
   if(v>score){score=v;next=o[0];}
  };
  for(let a=0;a<ids.length;a++)for(let b=a+1;b<ids.length;b++){
   const i=ids[a],j=ids[b];if(!pair[i][j]){focus([i,j]);continue;}
   for(let c=b+1;c<ids.length;c++){const k=ids[c];if(!trip(data[i],data[j],data[k]))focus([i,j,k]);}
  }
  if(next!==undefined){
   const S=new Map(B);S.set(next,1);
   const include=dfs(P.filter(i=>pair[i][next]&&op.every(j=>trip(data[i],data[j],data[next]))&&(U.get(i)??data[i].bound)>(S.get(i)??0)),S,U);
   if(Array.isArray(include))return include;
   const omit=dfs(P.filter(i=>i!==next),B,U);
   if(Array.isArray(omit))return omit;
   return include===false&&omit===false?false:null;
  }
  for(const i of ids)if(T.get(i)>data[i].bound+1e-6){const u=new Map(U);u.set(i,data[i].bound);return dfs(P,B,u);}
  const frac=ids.find(i=>Math.abs(T.get(i)-Math.round(T.get(i)))>1e-6);
  if(frac!==undefined){
   const k=Math.floor(T.get(frac)),s=new Map(B),u=new Map(U);s.set(frac,k+1);u.set(frac,k);
   const a=dfs(P.filter(i=>i!==frac||(U.get(i)??data[i].bound)>k+1),s,U);if(Array.isArray(a))return a;
   const b=dfs(P.filter(i=>i!==frac||k>(B.get(i)??0)),B,u);if(Array.isArray(b))return b;
   return a===false&&b===false?false:null;
  }
  return [...T].map(([i,n])=>({...data[i],n}));
 }
 return dfs(data.map((_,i)=>i),new Map,new Map);
}
for(let i=from;i<to;i++){const out=search(raw.examples[i]);report.done++;if(out===null)report.unfinished++;else if(out===false)report.excluded++;else {report.found++;console.log(JSON.stringify({i,out}));}console.error({i,...report});}
console.log(JSON.stringify({from,to,...report}));
if(report.done!==to-from||report.excluded!==report.done||report.unfinished!==0||report.found!==0||report.badCert!==0)process.exitCode=1;
