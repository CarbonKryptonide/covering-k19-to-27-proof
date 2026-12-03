# Corrected high-corank replay at 36 points

Consider a 13-block triple covering of 36 points by 19-sets with every pair in at least three blocks. Let η be the total degree above seven among points of degree at least seven. The degree floor of six follows from saturated-matching.md. The degree sum gives 5+η degree-six points and 31−η other points. The degree-six points each have total pair excess 3. Connect the degree-six points by weighted edges whose weights are pair excess, and let M be their binary incidence matrix.

If E is the symmetric excess matrix with zero diagonal, MMᵀ equals 3J+3I+E. The quadratic form of 3I+E is the sum of edge terms Eᵢⱼ(xᵢ+xⱼ)² and terms (3−ΣⱼEᵢⱼ)xᵢ². Its kernel consists of alternating vectors on connected bipartite components all of whose vertices have weighted degree three. These components have balanced parts by their weighted-degree sums, so J annihilates the kernel. If c counts them and u=13−rank(M), then c=u+η−8. They require two vertices each, leaving at most 21−2u−η further vertices. In particular u≤10. A weight-three edge forces an isolated twin pair with identical supports. A four-vertex zero-deficit bipartite component has two points in each part, and must have alternating weights one and two. Any larger balanced component would use at least four spare vertices. At u=9 or 10 the spare count is at most three, so the supplied graph generator enumerates all possibilities: twins, optionally one four-vertex component, and up to three residual vertices of weighted degree at most three and weights at most two.

The generator enumerates the degree-six supports with these exact overlaps and checks all low triples. Identical columns of earlier rows allow the selected bits in each part to be taken before unselected bits. Swapping two low labels with equal multiplicity and identical edges to all other labels preserves the graph. Within such a role the numerical mask order can also be imposed. Both rules hold in a lexicographically least representative. Twin copies do not require separate mask positions.

A regular point is a degree-seven point whose overlap is three with every low. If D is the total excess from the low set to the high set, at least 31−2η−D high points are regular. At u=9, D≤3(3−η), and at u=10, D≤3(1−η), since balanced components use all their low excess internally. Thus f≥22+η or f≥28+η, and every block contains a regular point because it has 19 points. A regular degree-seven point has total pair excess 18·7−3·35=21 and charges four for every other copy of its support, so a class can have at most six points. At most one such class can have size six. If two did, intersection three would bound their combined class size by ten from 3(19−S)≥36−S. Intersection four or more would spend at least six extra units at each support when only one remains after its five own copies. These bounds screen low profiles by class count and column capacities. For each retained profile, use the column-incidence stabilizer to enumerate representatives of all possible regular anchor masks in a chosen column. The column with the fewest choices suffices.

After requiring one copy of an anchor, the linear system retains the exact block loads, the exact high count and degree surplus, all low excess totals, the lower bound on regular count, and the anchor's exact pair excess contribution after subtracting the lows. Any other used support intersects the anchor in at least three slots and shares a slot with the anchor and each low. A class of degree d spends d−3 units of pair excess on each other member, giving the total class bound 1+floor((18d−105−low contributions)/(d−3)). The full outgoing equality with self coefficient d−3 uses 19d−108 before subtracting the low contributions because the class sum includes the representative. With one anchor copy reserved, the remaining variables use the true outgoing allowance 18d−105 minus its low contributions. For a pair of different used supports with q common blocks and total class size S, the q shared blocks cover all 36−S outsiders in at most q(19−S) incidences. This bounds any other class in the presence of the anchor. The numeric optimizer searches for a certificate. Every rejection is independently verified in BigInt using y≥0, yᵀA≥0 and yᵀb<0 for the inequalities Ax≤b, x≥0.

The replay uses Node.js with no dependencies. An optional group index 0 through 15 selects one of its disjoint graph groups, followed by optional half-open anchor indices within that group. For example, run node high36.js 3 0 40. The intended inventory has 146 low profiles and 765 anchor cases at corank nine and four low profiles and 16 anchors at corank ten. Corrected corank ten with η=1 has finished its eight anchors, in 19,602 branch nodes and 9,793 exact certificates. Other groups still require verification.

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

const solver=(()=>{
const w=new Uint8Array(8192);for(let x=1;x<8192;x++)w[x]=1+w[x&(x-1)];
const B=Array.from({length:13},(_,i)=>1<<i);
const six=Array.from(w.keys()).filter(x=>w[x]===6);
const highBase=Array.from(w.keys()).filter(x=>w[x]>=7&&w[x]<=11);

function permutations(n){
 const ans=[];
 function walk(p,left){if(!left.length){ans.push(p);return;} for(const x of left)walk([...p,x],left.filter(y=>y!==x));}
 walk([],Array.from({length:n},(_,i)=>i));return ans;
}
function graphs(){
 const sq=[[1,2],[2,1]];
 function bip(a){const n=a.length;return Array.from({length:2*n},(_,i)=>Array.from({length:2*n},(_,j)=>i<n&&j>=n?a[i][j-n]:j<n&&i>=n?a[j][i-n]:0));}
 const out=[];
 for(const [corank,eta] of [[10,1],[10,0],[9,3],[9,2],[9,1],[9,0]]){
  const c=corank+eta-8, left=21-2*corank-eta;
  const parts=[];
  const r=Array.from({length:left},()=>Array(left).fill(0)), p=permutations(left);
  const edges=[];for(let i=0;i<left;i++)for(let j=i+1;j<left;j++)edges.push([i,j]);
  function walk(k){
   if(k===edges.length){
    const key=r.flat().join("");
    if(p.some(q=>q.flatMap(i=>q.map(j=>r[i][j])).join("")<key))return;
    parts.push({nt:c,R:r.map(x=>x.slice()),square:false});return;
   }
   const [i,j]=edges[k];
   for(let w=0;w<=2;w++){
    r[i][j]=r[j][i]=w;
    if(r[i].reduce((a,b)=>a+b,0)<=3&&r[j].reduce((a,b)=>a+b,0)<=3)walk(k+1);
   }
   r[i][j]=r[j][i]=0;
  }
  walk(0);
  if(left>=2)parts.push({nt:c-1,R:[...bip(sq).map(x=>left===2?x:[...x,0]),...(left===3?[[0,0,0,0,0]]:[])],square:true});
  for(const {nt,R,square} of parts){
   const mult=[...Array(nt).fill(2),...R.map(()=>1)], n=mult.length;
   const G=Array.from({length:n},(_,i)=>Array.from({length:n},(_,j)=>i<nt||j<nt?0:R[i-nt][j-nt]));
   out.push({corank,eta,G,mult,nt,square});
  }
 }
 return out;
}
function all(data){
 const {G,mult:m,eta}=data;
 const n=m.length;
 const low=m.map((v,i)=>3-3*(v-1)-G[i].reduce((z,r,j)=>z+r*m[j],0));
 const floor=31-2*eta-low.reduce((a,b,i)=>a+b*m[i],0);
 const hi=highBase.filter(h=>w[h]<=7+eta);
 const same=G.map((r,i)=>G.map((s,j)=>j<i&&m[i]===m[j]&&r.every((a,k)=>k===i||k===j||a===s[k])));
 const out=[];let nodes=0;
 function visit(S,parts,level,H){
  nodes++;
  const i=S.length;
  if(i===n){
   const regular=H.filter(h=>w[h]===7&&S.every(l=>w[l&h]===3));
   const demand=B.map(b=>19-S.reduce((a,l,j)=>a+((b&l)?m[j]:0),0));
   if(regular.length<Math.ceil((floor-1)/5)||B.some((b,j)=>6*regular.filter(h=>h&b).length+31-eta-floor<demand[j]))return;
   out.push({L:S,m,low,eta,pool:H,regular,floor,demand});return;
  }
  for(const x of level){
   if(S.some((y,j)=>same[i][j]&&y>=x))continue;
   if(parts.some(p=>{const no=p&~x,yes=p&x;return no&&yes>=2*(no&-no);}))continue;
   const HH=H.filter(h=>w[x&h]>=3&&w[x&h]-3<=low[i]&&S.every(r=>r&x&h));
   if(!HH.some(h=>w[h]===7&&w[x&h]===3&&S.every(r=>w[r&h]===3)))continue;
   const Q=i+1===n?[]:six.filter(y=>w[x&y]===3+G[i][i+1]&&(!same[i+1][i]||y>x)&&S.every((r,j)=>w[y&r]===3+G[j][i+1]&&(r&x&y)&&S.slice(0,j).every(t=>r&t&y)));
   visit([...S,x],parts.flatMap(p=>[p&x,p&~x].filter(Boolean)),Q,HH);
  }
 }
 visit([],[8191],six,hi);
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
 const R=[...demand,...low,31-eta,eta];
 const max=pool.map((h,i)=>Math.floor((19*d[i]-108-L.reduce((z,r,j)=>z+m[j]*(w[h&r]-3),0))/(d[i]-3)));
 const Q=pool.map((h,i)=>pool.map((l,j)=>i===j?d[i]-3:w[h&l]-3));
 const target=pool.map((h,i)=>19*d[i]-108-L.reduce((z,r,j)=>z+m[j]*(w[r&h]-3),0));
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
    cap=Math.min(cap,Math.floor((19*q-36)/(q-1))-lower.get(j));
   }
   return Math.max(0,cap)-(lower.get(i)??0);
  });
  if(rel.some(r=>r<0))return;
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
return {all,anchors,solve,graphs};})();

const pick=process.argv[2]===undefined?null:Number(process.argv[2]);
if(pick!==null&&(!Number.isInteger(pick)||pick<0||pick>15))throw Error("Use a group from 0 to 15");
for(const [i,data] of solver.graphs().entries()){
 if(pick!==null&&i!==pick)continue;
 const inv=solver.all(data), jobs=inv.out.flatMap(z=>solver.anchors(z).map(a=>[z,a]));
 const start=Number(process.argv[3]??0),end=Number(process.argv[4]??jobs.length);
 if(!Number.isInteger(start)||!Number.isInteger(end)||start<0||end<start||end>jobs.length)throw Error("Invalid anchor range");
 let anchors=0,nodes=0,cert=0,open=0;
 for(const [z,a] of jobs.slice(start,end)){
  const r=solver.solve(lp,z,a,12000);
  anchors++;nodes+=r.nodes;cert+=r.cert;
  if(r.capped||r.uncertain||r.witness){open++;console.log({i,anchor:a,state:r});}
 }
 console.log({i,corank:data.corank,eta:data.eta,profiles:inv.out.length,inventory:jobs.length,start,end,anchors,nodes,cert,open});
 if(open||anchors!==end-start)throw Error("Incomplete exact check");
}
```

