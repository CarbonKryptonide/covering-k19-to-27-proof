# Joint relaxation for empty-graph corank-four profiles

The native corank-four inventory contains fourteen empty-graph profiles with the same two regular supports R=(7736,8128), using its bit numbering. They differ in regular class sizes and maximum degree surplus. Their union has 374 canonical retained low tuples. This is the group containing the expensive two-regular-class profiles around indices 13–24. The JSON input comes from covering-36-corank-four-regular-inventory.md.

For a fixed retained tuple L of nine degree-six supports, the erased rows in an empty retained excess graph are twins. Indeed every balanced component has exactly one erased row. All retained vertices in its component have zero excess to other retained vertices, so each needs edge weight three to that erased row. The erased row's total budget is three, leaving exactly one neighbor. Thus an erased component is a single twin pair. Let τ_i be 0 or 1 according to whether L_i has an erased twin. Then η=4+Στ_i. The outgoing low excess equations are

```text
3 τ_i + Σ_h (|L_i ∩ h|−3) n_h = 3.
```

Use one mandatory representative of each regular support. Its additional copies are two variables z_1,z_2. Include their actual support incidences and their actual regular pair excess in the same system as all nonregular high rows. For the regular support R_i the sum over the variable rows, counting R_i copies with coefficient four, is 21−(|R_1∩R_2|−3), after the two fixed representatives. The block sizes are exact. The high-row count equation is Σ_h n_h+Σ_i τ_i=25, where n_h includes the two regular increment variables and excludes the two mandatory representatives. The surplus equation is Σ_h (|h|−7)n_h−Σ_i τ_i=4. Attach the convex hull of the fourteen allowable (1+z_1,1+z_2) vectors and the conservative maximum η bound. This relaxes any conditional size restrictions and is safe for exclusion.

All nonregular supports satisfy every necessary overlap and triple with the retained lows and the two regulars. Their multiplicity caps use only those fixed representatives and the 36-point pair budget. The program first tests the linear relaxation with all variables. A numerical solver may propose an exclusion, but it counts only after its certificate verifies in integer arithmetic. If the relaxation is feasible at a fractional multiplicity, branch at the adjacent integers. Every actual cover has integer multiplicities, so both cases are exhaustive. A node with an unverified certificate or an integer relaxed solution remains open. No full-group assertion follows until all 374 retained tuples are checked with no open node.

Initial replay of ten tuples returned ten root certificates and no open nodes. This consolidates up to fourteen regular class profiles and all admissible twin subsets per low tuple. The full independent run is in progress. Use `node joint-corank4.js inventory.json FROM TO` for half-open indices in the 374-case union, or no interval for all.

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
   const empty=!p.E;
   const T=i+1===n?[]:empty?possible.filter(k=>k>h&&W[h&k]===3&&R.every(r=>r&h&k)&&S.every(z=>z&h&k)):U.filter(k=>(!plain||k>h)&&W[h&k]===need&&R.every(r=>r&h&k)&&S.every((z,j)=>W[z&k]===q(j,i+1 < n?i+1:i)&&R.every(r=>r&z&k)&&(z&h&k)&&S.slice(0,j).every(a=>a&z&k)));
   if(empty&&T.length<n-i-1)continue;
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
function allowedHull(rows){
 const walls=new Map();
 for(const a of rows)for(const b of rows){
  if(a[0]===b[0]&&a[1]===b[1])continue;
  const x=b[1]-a[1],y=a[0]-b[0],k=x*a[0]+y*a[1];
  if(rows.every(g=>x*g[0]+y*g[1]<=k))walls.set([x,y,k].join(","),[x,y,k]);
 }
 return [...walls.values()];
}
function jointRegularTwin(profiles,L,maxNodes=1000){
 const {R}=profiles[0],compare=(a,b)=>W[a&b]-3;
 const e12=compare(R[0],R[1]), rem=21-e12;
 const cap=B.map(b=>19-R.filter(r=>r&b).length-L.filter(h=>h&b).length);
 const wanted=[...cap,...L.map(()=>3),25,4,rem,rem], stats={nodes:0,cert:0,open:0,maxDepth:0,examples:[]};
 if(cap.some(v=>v<0)){stats.cert++;return stats;}
 const zeroCols=cap.reduce((m,n,j)=>m|(n===0?1<<j:0),0);
 const pool=high.flatMap(h=>{
  if(h&zeroCols)return [];
  const d=W[h],q=L.map(l=>compare(l,h)),e=R.map(r=>compare(r,h));
  if(q.some(x=>x<0)||e.some(x=>x<0||x>rem)||d===7&&q.every(x=>!x))return [];
  if(!(R[0]&R[1]&h)||L.some((l,i)=>R.some(r=>!(r&l&h))||L.slice(0,i).some(k=>!(l&k&h))))return [];
  const outgoing=18*d-105-q.reduce((a,b)=>a+b,0)-e.reduce((a,b)=>a+b,0);
  const upper=Math.min(1+Math.floor(outgoing/(d-3)),...e.map(x=>Math.floor((19*(x+3)-36)/(x+2))-1),
       ...q.flatMap(x=>x?[Math.floor(3/x)]:[]),...B.flatMap((b,j)=>b&h?[cap[j]]:[]));
  if(upper<1)return [];
  return [{label:h,upper,row:[...B.map(b=>Number(Boolean(b&h))),...q,1,d-7,...e]}];
 });
 const baseRegular=pool.length;
 const allowed=profiles.map(p=>p.g);
 for(const [i,h] of R.entries()){
  const top=Math.min(Math.max(...allowed.map(g=>g[i]))-1,...B.flatMap((b,j)=>b&h?[cap[j]]:[]));
  pool.push({label:h,upper:top,row:[...B.map(b=>Number(Boolean(b&h))),...L.map(()=>0),1,0,...R.map(r=>compare(r,h))]});
 }
 const baseTwin=pool.length;
 for(const [i,h] of L.entries())pool.push({label:h,upper:h&zeroCols?0:1,row:[...B.map(b=>Number(Boolean(b&h))),...L.map((_,j)=>i===j?3:0),1,-1,0,0]});
 const A=wanted.map((_,j)=>pool.map(z=>z.row[j])),rhs=[...wanted,...wanted.map(v=>-v)];
 A.push(...A.map(row=>row.map(v=>-v)));
 function addRow(terms,v){const row=pool.map(()=>0);for(const [i,c] of terms)row[i]=c;A.push(row);rhs.push(v);}
 for(let i=0;i<pool.length;i++)addRow([[i,1]],pool[i].upper);
 for(const j of [0,1])addRow([[baseRegular+j,-1]],1-Math.min(...allowed.map(g=>g[j])));
 for(const [x,y,z] of allowedHull(allowed))addRow([[baseRegular,x],[baseRegular+1,y]],z-x-y);
 const maxEta=Math.max(...profiles.map(p=>p.eta));
 addRow(L.map((_,j)=>[baseTwin+j,1]),maxEta-4);
 const cost=pool.map(()=>0);
 function examine(depth){
  stats.nodes++;stats.maxDepth=Math.max(stats.maxDepth,depth);
  if(stats.nodes>maxNodes){stats.open++;return;}
  const prob=lp.maximize(A,rhs,cost);
  if(prob.dual&&lp.certificate(A,rhs,prob.dual)){stats.cert++;return;}
  if(!prob.solution){stats.open++;return;}
  let j=-1,frac=0;
  for(let i=0;i<prob.solution.length;i++){
   const value=prob.solution[i],f=Math.abs(value-Math.round(value));
   if(f>1e-7&&(j<0||f>frac)){j=i;frac=f;}
  }
  if(j<0){
   stats.open++;
   if(stats.examples.length<6)stats.examples.push(prob.solution.map(Math.round));
   return;
  }
  const v=prob.solution[j];
  addRow([[j,1]],Math.floor(v));examine(depth+1);A.pop();rhs.pop();
  addRow([[j,-1]],-Math.ceil(v));examine(depth+1);A.pop();rhs.pop();
 }
 examine(0);return stats;
}

const fs=require("node:fs");
const inputs=JSON.parse(fs.readFileSync(process.argv[2],"utf8"));
if(inputs.length!==160)throw Error("Invalid corank-four inventory");
const profiles=inputs.filter(x=>!x.E&&x.R[0]===7736&&x.R[1]===8128);
const unique=new Map();
for(const p of profiles)for(const L of anchors(p).tuples)unique.set(L.join(","),L);
const tuples=[...unique.values()];
if(profiles.length!==14||tuples.length!==374)throw Error("Invalid retained-tuple union");
const from=Number(process.argv[3]??0),to=Number(process.argv[4]??374);
if(!Number.isInteger(from)||!Number.isInteger(to)||from<0||to<from||to>374)throw Error("Invalid interval");
const results=[];
for(let i=from;i<to;i++)results.push({i,...jointRegularTwin(profiles,tuples[i])});
console.log(JSON.stringify(results));
if(results.some(r=>r.open))throw Error("Open corank-four tuples");
```

