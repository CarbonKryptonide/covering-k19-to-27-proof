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

const solver=(()=>{
const w=new Uint8Array(8192);for(let x=1;x<8192;x++)w[x]=1+w[x&(x-1)];
const B=Array.from({length:13},(_,i)=>1<<i);
const six=Array.from(w.keys()).filter(x=>w[x]===6);
const high=Array.from(w.keys()).filter(x=>w[x]>=7&&w[x]<=9);
function all(eta,e,cycle){
 const twins=cycle?1:eta+2,n=cycle?5:4, loCount=6+eta;
 const edge=(i,j)=>{
  if(!cycle)return i>=twins&&j>=twins?e:0;
  if(i===0||j===0)return 0;
  const a=Math.min(i,j),b=Math.max(i,j);
  if(a===1&&b===2||a===3&&b===4)return 1;
  if(a===2&&b===3||a===1&&b===4)return 2;
  return 0;
 };
 const out=[];let nodes=0;
 function check(L,H){
  const m=L.map((_,i)=>i<twins?2:1);
  const low=L.map((l,i)=>3-L.reduce((z,r,j)=>z+(w[l&r]-3)*(m[j]-Number(i===j)),0));
  const pool=H.filter(h=>L.every((l,i)=>w[l&h]-3<=low[i]));
  const regular=pool.filter(h=>w[h]===7&&L.every(l=>w[l&h]===3));
  const floor=32-2*eta-low.reduce((a,b,i)=>a+b*m[i],0);
  const demand=B.map(b=>20-L.reduce((a,l,i)=>a+((b&l)?m[i]:0),0));
  if(regular.length<Math.ceil((floor-1)/5)||B.some((b,i)=>6*regular.filter(h=>h&b).length+32-eta-floor<demand[i]))return;
  out.push({L,m,low,eta,pool,regular,floor,demand});
 }
 function visit(S,parts,level,H){
  nodes++;
  if(S.length===n){check(S,H);return;}
  const i=S.length;
  for(const x of level){
   if(parts.some(p=>{const no=p&~x,yes=p&x;return no&&yes>=2*(no&-no);}))continue;
   const Q=six.filter(y=>((!cycle&&i!==twins-1)?y>x:true)&&w[x&y]===3+edge(i,i+1)&&S.every((r,j)=>w[y&r]===3+edge(j,i+1)&&(r&x&y)&&S.slice(0,j).every(t=>r&t&y)));
   const HH=H.filter(h=>w[x&h]>=3&&(i>=twins||w[x&h]===3)&&S.every(r=>r&x&h));
   visit([...S,x],parts.flatMap(p=>[p&x,p&~x].filter(Boolean)),Q,HH);
  }
 }
 visit([],[8191],six,high.filter(h=>w[h]<=7+eta));
 return {nodes,out};
}

function anchors(data){
 const g=B.reduce((M,b)=>{const x=data.L.reduce((k,m,i)=>k|(m&b?1<<i:0),0);M.set(x,(M.get(x)??0)|b);return M;},new Map());
 const cols=[...g.values()].map(m=>m&-m);
 const canon=(x)=>[...g.values()].every(p=>{const no=p&~x,yes=p&x;return !no||yes<2*(no&-no);});
 const root=data.regular.filter(canon);
 return cols.map(b=>root.filter(x=>x&b)).sort((a,b)=>a.length-b.length)[0];
}
function solve(lp,data,anchor,limit=80000){
 const {L,m,low,eta,floor,demand,regular}=data, set=new Set(regular);
 const choose=(a,b)=>w[a&b]>=3&&L.every(r=>r&a&b);
 const pool=data.pool.filter(h=>anchor===undefined||h===anchor||choose(h,anchor));
 const d=pool.map(h=>w[h]);
 const cols=pool.map((h,i)=>[...B.map(b=>Number(Boolean(h&b))),...L.map(l=>w[h&l]-3),1,d[i]-7]);
 const R=[...demand,...low,32-eta,eta];
 const max=pool.map((h,i)=>Math.floor((20*d[i]-114-L.reduce((z,r,j)=>z+m[j]*(w[h&r]-3),0))/(d[i]-3)));
 const Q=pool.map((h,i)=>pool.map((l,j)=>i===j?d[i]-3:w[h&l]-3));
 const target=pool.map((h,i)=>20*d[i]-114-L.reduce((z,r,j)=>z+m[j]*(w[r&h]-3),0));
 const pair=pool.map((h,i)=>pool.map((l,j)=>i===j||choose(h,l)));
 const st={nodes:0,cert:0,uncertain:0,capped:0,witness:null};
 function walk(P,lower,upper){
  if(st.witness)return;
  if(++st.nodes>limit){st.capped++;return;}
  const F=[...lower.keys()];
  const indices=P.filter(i=>(upper.get(i)??max[i])>(lower.get(i)??0));
  const b=R.map((v,j)=>v-F.reduce((n,i)=>n+cols[i][j]*lower.get(i),0));
  if(b.some(x=>x<0))return;
  const rel=indices.map(i=>{
   let cap=upper.get(i)??max[i];
   for(const j of F)if(i!==j){
    const q=Q[i][j]+3;
    cap=Math.min(cap,Math.floor((20*q-38)/(q-1))-lower.get(j));
   }
   return cap-(lower.get(i)??0);
  });
  if(rel.some(r=>r<0))throw Error("negative upper");
  if(b.some((x,j)=>x>indices.reduce((n,i,k)=>n+cols[i][j]*rel[k],0)))return;
  const minimum=floor-F.reduce((x,i)=>x+(set.has(pool[i])?lower.get(i):0),0);
  if(minimum>indices.reduce((x,i,k)=>x+(set.has(pool[i])?rel[k]:0),0))return;
  if(!indices.length){if(b.every(x=>x===0)&&minimum<=0)st.witness=F.map(i=>[pool[i],lower.get(i)]);return;}
  const M=b.map((_,j)=>indices.map(i=>cols[i][j]));
  const A=[...M,...M.map(r=>r.map(x=>-x))], rhs=[...b,...b.map(x=>-x)];
  if(minimum>0){A.push(indices.map(i=>-Number(set.has(pool[i]))));rhs.push(-minimum);}
  for(const i of F){
   const a=indices.map(j=>Q[i][j]), rem=target[i]-F.reduce((z,j)=>z+Q[i][j]*lower.get(j),0);
   if(rem<0)return;
   A.push(a,a.map(x=>-x));rhs.push(rem,-rem);
  }
  for(let j=0;j<indices.length;j++){A.push(indices.map((_,i)=>Number(i===j)));rhs.push(rel[j]);}
  const res=lp.maximize(A,rhs,indices.map(()=>0));
  if(res.dual){if(lp.certificate(A,rhs,res.dual))st.cert++;else st.uncertain++;return;}
  if(!res.solution){st.uncertain++;return;}
  const values=new Map(lower);res.solution.forEach((x,i)=>{const j=indices[i];if(x>1e-7)values.set(j,x+(lower.get(j)??0));});
  const ids=[...values.keys()];
  let branch=-1,score=-Infinity;
  function focus(B){
   const v=B.filter(i=>!lower.has(i)).sort((i,j)=>values.get(j)-values.get(i));
   if(!v.length){st.uncertain++;return;}
   const s=4*(3-B.length)+5*(B.length-v.length)+B.reduce((z,i)=>z+values.get(i),0);
   if(s>score){score=s;branch=v[0];}
  }
  for(let i=0;i<ids.length;i++)for(let j=i+1;j<ids.length;j++){
   const a=ids[i],b=ids[j];
   if(!pair[a][b]){focus([a,b]);continue;}
   for(const c of ids.slice(j+1))if(!(pool[a]&pool[b]&pool[c]))focus([a,b,c]);
  }
  const restrict=i=>P.filter(j=>pair[i][j]&&F.every(k=>pool[i]&pool[j]&pool[k]));
  if(branch!==-1){
   const plus=new Map(lower);plus.set(branch,1);
   walk(restrict(branch),plus,upper);
   if(st.capped)return;
   walk(P.filter(i=>i!==branch),lower,upper);
   return;
  }
  const i=indices.find(j=>Math.abs((values.get(j)??0)-Math.round(values.get(j)??0))>1e-7);
  if(i===undefined){st.witness=ids.map(j=>[pool[j],values.get(j)]);return;}
  const n=Math.floor(values.get(i)),a=new Map(lower),bnd=new Map(upper);
  a.set(i,n+1);bnd.set(i,n);
  walk(P,lower,bnd);
  if(st.capped)return;
  walk(lower.has(i)?P:restrict(i),a,upper);
 }
 const fixed=anchor===undefined?new Map():new Map([[pool.indexOf(anchor),1]]);
 walk(pool.map((_,i)=>i),fixed,new Map());
 return st;
}
return {all,anchors,solve};})();
const known=[[[0,0,0],14,101,12551,6314],[[0,1,0],14,64,1826,945],[[0,2,0],8,25,543,283],[[0,0,1],4,16,500,239],[[1,0,0],17,122,12038,6077],[[2,0,0],14,101,6689,3395]];
const selected=process.argv[2]===undefined?null:Number(process.argv[2]);
if(selected!==null&&(!Number.isInteger(selected)||selected<0||selected>=known.length))throw Error("Use a profile group from 0 to 5");
for(const [i,[p,L,A,N,C]] of known.entries()){
 if(selected!==null&&i!==selected)continue;
 const inv=solver.all(...p).out;
 let anchors=0,nodes=0,cert=0;
 for(const z of inv)for(const a of solver.anchors(z)){
  anchors++;
  const r=solver.solve(lp,z,a,12000);
  if(r.uncertain||r.capped||r.witness)throw Error("Unresolved case");
  nodes+=r.nodes;cert+=r.cert;
 }
 console.log({i,p,lowProfiles:inv.length,anchors,nodes,cert});
 if(inv.length!==L||anchors!==A||nodes!==N||cert!==C)throw Error("Unexpected replay count");
}

