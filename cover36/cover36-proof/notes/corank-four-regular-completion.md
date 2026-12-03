# Exact completion of the remaining corank-four profiles

Use the 160-profile JSON inventory from corank-four-regular-inventory.md. This stage enumerates all canonical retained low tuples. Their nine rows satisfy the exact weighted low graph, the low triple conditions, and all necessary regular-pair and block capacities.

The low graph has one deleted row for each alternating zero-deficit bipartite component. A missing low mask has six slots, and its excess against the retained lows sums to three. It has floor-three overlap with any other deleted low because they belong to different components. For each candidate erased row, follow the positive-excess edges into the retained graph. Every retained component it touches must receive enough new excess to reach degree three at each point. Extra erased rows cannot contribute to the same component. Bipartiteness is checked with the new row on one side of the coloring. The new mask also satisfies triple coverage with all retained lows and the fixed regulars. Enumerate sets of erased rows with disjoint touched components, and check new pair and triple requirements as each row is restored. At E=0 this procedure amounts to duplicating an arbitrary valid subset of isolated lows as twins.

The number of restored rows fixes η=4+count. The remaining high candidates have the correct degrees, pair floors, and triples with every two fixed distinct supports. Any degree-seven point with zero low excess would be an additional regular class, forbidden in a profile that already enumerates all such classes. Exact capacity equations include all block sizes, individual low excesses, high count and degree surplus, and outgoing excess remaining at each regular class. Candidate class size is bounded by its representative's remaining pair excess and by its shared-block outsider coverage with every fixed regular class. These necessary conditions establish the exclusion when an elementary bound or an integer-verified LP contradiction closes the system.

All seven nonzero-edge profiles are excluded. Among 304 anchored low tuples the verifier checked 22400 multiplicity systems, with 17361 elementary exclusions and 5039 exact BigInt certificates. The remaining 153 empty-graph profiles still require replay. Run `node complete36.js inventory.json FIRST LAST` over half-open profile intervals. The final optional argument `edges` selects only positive-edge profiles within that window, and `empty` selects only empty graphs. A case with any unresolved high system fails explicitly.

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

const anchors=(()=>{
const W=new Uint8Array(8192);for(let x=1;x<8192;x++)W[x]=1+W[x&(x-1)];
const B=Array.from({length:13},(_,i)=>1<<i);
const L=Array.from({length:8192},(_,i)=>i).filter(x=>W[x]===6);
function check(p){
 const {R,g}=p,E=p.shape??p.graph, n=9;
 const row=Array.from({length:n},(_,i)=>({i,d:E[i]?.reduce((s,x)=>s+x,0)??0})).sort((a,b)=>b.d-a.d);
 const pairs=R.flatMap((a,i)=>R.slice(i+1).map((b,j)=>{
  const k=i+j+1,v=a&b,S=g[i]+g[k],q=W[v];
  const cost=R.reduce((z,h,m)=>z+(m===i||m===k?0:g[m]*(W[h&v]-1)),0);
  return {v,room:q*(19-S)-(36-S)-cost};
 }));
 const caps=B.map(b=>19-R.reduce((z,h,j)=>z+((b&h)?g[j]:0),0));
 const U=L.filter(h=>R.every(r=>W[r&h]===3)&&pairs.every(({v})=>h&v)&&B.every((b,j)=>!(b&h)||caps[j]>0));
 const bound=pairs.map(x=>x.room);
 let nodes=0,examples=0;const tuples=[];
 const base=new Map();
 for(const b of B){
  const k=R.reduce((n,r,i)=>n|((r&b)?1<<i:0),0);base.set(k,(base.get(k)??0)|b);
 }
 function q(i,j){return 3+(E[row[i].i]?.[row[j].i]??0);}
 function visit(S,C,possible,left){
  nodes++;
  if(S.length===n){examples++;tuples.push(S);return;}
  const i=S.length, plain=row[i].d===0;
  for(const h of possible){
   if(C.some(p=>{const no=p&~h,yes=p&h;return no&&yes>=2*(no&-no);}))continue;
   const room=left.map((v,j)=>v-W[h&pairs[j].v]+1);
   if(room.some(x=>x<0)||B.some((b,j)=>(h&b)&&caps[j]===0))continue;
   const need=q(i,i+1 < n?i+1:i);
   const T=U.filter(k=>(!plain||k>h)&&W[h&k]===need&&R.every(r=>r&h&k)&&S.every((z,j)=>W[z&k]===q(j,i+1 < n?i+1:i)&&R.every(r=>r&z&k)&&(z&h&k)&&S.slice(0,j).every(a=>a&z&k)));
   for(const [j,b] of B.entries())if(h&b)caps[j]--;
   visit([...S,h],C.flatMap(z=>[z&h,z&~h].filter(Boolean)),T,room);
   for(const [j,b] of B.entries())if(h&b)caps[j]++;
  }
  return false;
 }
 visit([],Array.from(base.values()),U,bound);
 return {U:U.length,nodes,examples,tuples};
}
return check;})();

const W=new Uint8Array(8192);for(let i=1;i<8192;i++)W[i]=1+W[i&(i-1)];
const B=Array.from({length:13},(_,i)=>1<<i);
const six=Array.from(W.keys()).filter(h=>W[h]===6), high=Array.from(W.keys()).filter(h=>W[h]>=7);
function completion(p,retained){
 const {R,g,f,eta:maxEta}=p;
 const compare=(x,y)=>W[x&y]-3;
 const baseDegree=retained.map((l,i)=>retained.reduce((n,r,j)=>n+(i===j?0:compare(l,r)),0));
 const oldComponent=retained.map(()=>-1), members=[];
 for(let i=0;i<retained.length;i++)if(oldComponent[i]<0){
  const id=members.length, comp=[i];oldComponent[i]=id;
  for(const j of comp)for(let k=0;k<retained.length;k++)if(oldComponent[k]<0&&compare(retained[j],retained[k])>0){oldComponent[k]=id;comp.push(k);}
  members.push(comp);
 }
 const erase=six.flatMap(x=>{
  const q=retained.map(l=>compare(x,l));
  if(q.some((v,j)=>v<0||v+baseDegree[j]>3)||q.reduce((a,b)=>a+b,0)!==3)return [];
  if(R.some((r,i)=>W[x&r]!==3||R.slice(0,i).some(s=>!(x&r&s))||retained.some(l=>!(x&r&l))))return [];
  if(retained.some((r,i)=>retained.slice(0,i).some(l=>!(x&r&l))))return [];
  const used=new Set(q.flatMap((a,i)=>a>0?[oldComponent[i]]:[]));
  const touched=[...used].flatMap(i=>members[i]);
  if(touched.some(i=>q[i]+baseDegree[i]!==3))return [];
  // Bipartition the newly restored component with the erased row fixed positive.
  const color=new Map(), queue=[];
  for(const i of touched)if(q[i]>0){color.set(i,0);queue.push(i);}
  for(const v of queue)for(const j of touched)if(v!==j&&compare(retained[v],retained[j])>0){
   if(color.get(v)===color.get(j))return [];
   if(!color.has(j)){color.set(j,1-color.get(v));queue.push(j);}
  }
  return [{x,used}];
 });
 const remaining=R.map((r,i)=>25-4*g[i]-R.reduce((z,s,j)=>z+(i===j?0:g[j]*compare(r,s)),0));
 const afterRegular=B.map(b=>19-R.reduce((z,r,j)=>z+(r&b?g[j]:0),0));
 const report={tested:0,elementary:0,cert:0,open:0,sample:[]};
 const relevant=high.filter(h=>R.every((r,i)=>compare(h,r)>=0&&compare(h,r)<=remaining[i]&&R.slice(0,i).every(s=>h&r&s)&&retained.every(l=>h&r&l))&&retained.every((l,i)=>compare(h,l)>=0&&retained.slice(0,i).every(r=>h&r&l)));
 function exact(L,eta){
  report.tested++;
  const cap=B.map((b,i)=>afterRegular[i]-L.filter(l=>l&b).length);
  const charges=L.map((l,i)=>3-L.reduce((n,x,j)=>n+(i===j?0:compare(l,x)),0));
  const b=[...cap,...charges,31-eta-f,eta,...remaining];
  if(b.some(x=>x<0)){report.elementary++;return;}
  const pool=relevant.flatMap(h=>{
   const d=W[h], q=L.map(l=>compare(h,l)), e=R.map(r=>compare(h,r));
   if(d>7+eta||q.some((x,i)=>x<0||x>charges[i])||d===7&&q.every(v=>!v))return [];
   if(L.some((l,i)=>R.some(r=>!(h&l&r))||L.slice(0,i).some(x=>!(h&l&x))))return [];
   if(B.some((k,i)=>(h&k)&&!cap[i]))return [];
   const excess=18*d-105-q.reduce((a,b)=>a+b,0)-e.reduce((n,x,j)=>n+x*g[j],0);
   const upper=Math.min(1+Math.floor(excess/(d-3)),...e.map((x,j)=>Math.floor((19*(x+3)-36)/(x+2))-g[j]));
   if(upper<1)return [];
   return [{h,upper,row:[...B.map(k=>Number(Boolean(h&k))),...q,1,d-7,...e]}];
  });
  if(!pool.length||b.some((x,j)=>x>pool.reduce((n,z)=>n+z.upper*z.row[j],0))){report.elementary++;return;}
  const A=b.map((_,j)=>pool.map(z=>z.row[j])), rhs=[...b,...b.map(x=>-x)];
  A.push(...A.map(row=>row.map(x=>-x)));
  for(let i=0;i<pool.length;i++){A.push(pool.map((_,j)=>Number(i===j)));rhs.push(pool[i].upper);}
  const r=lp.maximize(A,rhs,pool.map(()=>0));
  if(r.dual&&lp.certificate(A,rhs,r.dual))report.cert++;
  else {report.open++;if(report.sample.length<4)report.sample.push({L,eta,types:pool.length});}
 }
 function walk(E,P){
  const L=[...retained,...E.map(z=>z.x)],eta=4+E.length;
  exact(L,eta);
  if(eta>=maxEta)return;
  for(const [i,a] of P.entries()){
   const child=P.slice(i+1).filter(x=>![...a.used].some(k=>x.used.has(k))&&W[x.x&a.x]===3&&L.every(l=>x.x&a.x&l)&&R.every(r=>x.x&a.x&r));
   walk([...E,a],child);
  }
 }
 walk([],erase);
 return report;
}
const fs=require("node:fs");
const inputs=JSON.parse(fs.readFileSync(process.argv[2],"utf8"));
if(inputs.length!==160)throw Error("Unexpected anchored inventory");
const from=Number(process.argv[3]??0),to=Number(process.argv[4]??inputs.length),kind=process.argv[5]??"all";
if(!Number.isInteger(from)||!Number.isInteger(to)||from<0||to<from||to>inputs.length||!["all","edges","empty"].includes(kind))throw Error("Invalid profile interval");
for(let i=from;i<to;i++){
 const p=inputs[i];
 if(kind==="edges"&&!p.E||kind==="empty"&&p.E)continue;
 const a=anchors(p);
 const r={i,edges:p.E,tuples:a.examples,checked:0,elementary:0,cert:0,open:0,samples:[]};
 for(const L of a.tuples){
  const x=completion(p,L);
  r.checked+=x.tested;r.elementary+=x.elementary;r.cert+=x.cert;r.open+=x.open;
  if(x.open&&r.samples.length<5)r.samples.push(x.sample[0]);
 }
 console.log(JSON.stringify(r));
 if(!r.tuples||r.open)throw Error("Open capacity system");
}
```

