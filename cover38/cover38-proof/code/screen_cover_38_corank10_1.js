const weights=new Uint8Array(8192);for(let i=1;i<8192;i++)weights[i]=1+weights[i&(i-1)];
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
const pc=m=>weights[m];
function model(eta,{low,H}){
 const L=low.slice(eta-1), mode=H.map(m=>{
  const q=L.map(r=>pc(m&r)-3), d=pc(m), charge=q.reduce((a,b)=>a+b,0);
  return {m,q,d,regular:d===7&&charge===0,unit:d===7&&charge===1};
 });
 const eq=[], rhs=[];
 for(let j=0;j<13;j++){
  eq.push(H.map(m=>Number(Boolean(m&(1<<j)))));
  rhs.push(20-low.reduce((a,m,i)=>a+(m&(1<<j)?(i<eta-1?2:1):0),0));
 }
 for(let j=0;j<L.length;j++){eq.push(mode.map(h=>h.q[j]));rhs.push(3);}
 if(eta){eq.push(mode.map(h=>h.d-7));rhs.push(eta);}
 eq.push(H.map(()=>1));rhs.push(32-eta);
 const A=[...eq,...eq.map(row=>row.map(x=>-x)),mode.map(h=>-Number(h.regular)),mode.map(h=>Number(h.unit)),mode.map(h=>-2*Number(h.regular)-Number(h.unit)-Number(h.d===8&&h.q.every(x=>x===0)))];
 const b=[...rhs,...rhs.map(x=>-x),-floor(eta),21,-40];
 return {A,b,mode};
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
return {model,certificate,maximize};})();
const w=weights, B=Array.from({length:13},(_,j)=>1<<j);
function base(t){
 const n=[4-t,t,t,3-t,t,3-t,3-t,t], L=[0,0,0], parts=[];
 let j=0;
 for(let i=0;i<8;i++){
  let m=0;for(let k=0;k<n[i];k++,j++){m|=1<<j;for(let z=0;z<3;z++)if(i&(1<<z))L[z]|=1<<j;}
  parts.push(m);
 }
 const H=Array.from(w.keys()).filter(h=>w[h]===7&&L.every((l,i)=>w[h&l]===3&&L.slice(0,i).every(r=>h&l&r)));
 const anchors=H.filter(h=>h&1&&parts.every(p=>{const a=p&~h,b=p&h;return !a||b<2*(a&-a);}));
 return {L,H,anchors};
}
function check(t,anchor){
 const {L,H}=base(t);
 const select=(a,b)=>w[a&b]>=3&&L.every(r=>r&a&b);
 const U=H.filter(h=>h===anchor||select(h,anchor));
 const touch=U.map(a=>U.map(b=>w[a&b]-3));
 const pair=U.map((a,i)=>U.map((b,j)=>i===j||select(a,b)));
 const C=U.map(h=>B.map(b=>Number(Boolean(h&b))).concat(1));
 const load=B.map(b=>20-2*L.filter(l=>l&b).length).concat(32);
 const result={nodes:0,cert:0,capped:0,uncertain:0,solutions:[]};
 function solve(P,first,upper){
  result.nodes++;
  if(result.nodes>350000){result.capped++;return;}
  const fixed=[...first.keys()];
  const cols=P.filter(i=>(upper.get(i)??6)>(first.get(i)??0));
  const rhs=load.map((x,j)=>x-fixed.reduce((a,i)=>a+first.get(i)*C[i][j],0));
  if(rhs.some(x=>x<0))return;
  const caps=new Map();
  for(const i of cols){
   let h=upper.get(i)??6;
   for(const j of fixed){
    if(i===j)continue;
    const q=touch[i][j]+3;
    h=Math.min(h,Math.floor((20*q-38)/(q-1))-first.get(j));
   }
   if(h<(first.get(i)??0))return;
   caps.set(i,h-(first.get(i)??0));
  }
  if(rhs.some((v,j)=>v>cols.reduce((n,i)=>n+caps.get(i)*C[i][j],0)))return;
  if(!cols.length){if(rhs.every(x=>x===0))result.solutions.push(fixed.map(i=>[U[i],first.get(i)]));return;}
  const M=rhs.map((_,j)=>cols.map(i=>C[i][j]));
  const A=[...M,...M.map(r=>r.map(v=>-v))], b=[...rhs,...rhs.map(x=>-x)];
  for(const i of fixed){
   const eq=cols.map(j=>touch[i][j]);
   const exact=26-fixed.reduce((n,j)=>n+touch[i][j]*first.get(j),0);
   A.push(eq,eq.map(x=>-x));b.push(exact,-exact);
  }
  for(let k=0;k<cols.length;k++){
   A.push(cols.map((_,i)=>Number(i===k)));b.push(caps.get(cols[k]));
  }
  const ans=lp.maximize(A,b,cols.map(()=>0));
  if(ans.dual){if(lp.certificate(A,b,ans.dual))result.cert++;else result.uncertain++;return;}
  if(!ans.solution){result.uncertain++;return;}
  const v=new Map(first);for(let j=0;j<cols.length;j++)if(ans.solution[j]>1e-7)v.set(cols[j],ans.solution[j]+(first.get(cols[j])??0));
  const used=[...v.keys()];
  let choice=null,score=-Infinity;
  function focus(g){
   const ids=g.filter(i=>!first.has(i)).sort((a,b)=>v.get(b)-v.get(a));
   if(!ids.length){result.uncertain++;return;}
   const value=g.reduce((x,i)=>x+v.get(i),0)+4*(3-g.length)+6*(g.length-ids.length);
   if(value>score){choice=ids[0];score=value;}
  }
  for(let i=0;i<used.length;i++)for(let j=i+1;j<used.length;j++){
   const x=used[i],y=used[j];
   if(!pair[x][y]){focus([x,y]);continue;}
   for(const z of used.slice(j+1))if(!(U[x]&U[y]&U[z]))focus([x,y,z]);
  }
  if(choice!==null){
   const patch=new Map(first);patch.set(choice,1);
   solve(P.filter(j=>pair[choice][j]&&fixed.every(i=>(U[i]&U[j]&U[choice]))),patch,upper);
   solve(P.filter(j=>j!==choice),first,upper);
   return;
  }
  const i=cols.find(j=>Math.abs((v.get(j)??0)-Math.round(v.get(j)??0))>1e-7);
  if(i===undefined){result.solutions.push(used.map(i=>[U[i],v.get(i)]));return;}
  const n=Math.floor(v.get(i)), high=new Map(first), down=new Map(upper);
  high.set(i,n+1);down.set(i,n);
  solve(P,first,down);
  if(first.has(i))solve(P,high,upper);
  else solve(P.filter(j=>pair[i][j]&&fixed.every(k=>U[i]&U[j]&U[k])),high,upper);
 }
 const fixed=new Map([[U.indexOf(anchor),1]]);
 solve(U.map((_,i)=>i),fixed,new Map());
 return result;
}

const expected=[{"t":1,"counts":[[1465,3051,1505],[1507,2095,1041],[1843,2469,1223],[3371,2335,1161],[4531,1635,810],[5291,2787,1388],[5403,2899,1443],[5415,139,70]]},{"t":2,"counts":[[1749,1885,927],[2517,2297,1134],[2741,2567,1270],[2771,611,304],[3229,2335,1154],[3271,677,335],[3607,769,381],[6295,245,122]]},{"t":3,"counts":[]}];
for(const {t,counts} of expected){
 const {anchors}=base(t);
 if(anchors.length!==counts.length)throw Error("Unexpected anchor inventory");
 let nodes=0,cert=0;
 for(const [anchor,n,c] of counts){
  if(!anchors.includes(anchor))throw Error("Anchor missing");
  const r=check(t,anchor);
  if(r.nodes!==n||r.cert!==c||r.capped||r.uncertain||r.solutions.length)throw Error("Incomplete exclusion");
  nodes+=r.nodes;cert+=r.cert;
 }
 console.log({t,anchors:anchors.length,nodes,cert});
}

