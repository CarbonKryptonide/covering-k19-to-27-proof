const canon=(()=>{
function canon(low,twins){
 const columns=Array.from({length:13},(_,j)=>low.reduce((m,h,i)=>m|((h&(1<<j))?1<<i:0),0));
 let row=low.map((_,i)=>Number(i<twins)), col=columns.map(()=>2), colors=twins>0&&twins<low.length?3:2;
 for(let j=0;j<22;j++){
  const a=row.map((c,i)=>[c,...col.filter((_,k)=>columns[k]&(1<<i)).sort((a,b)=>a-b)].join(","));
  const b=col.map((c,k)=>[c,...row.filter((_,i)=>columns[k]&(1<<i)).sort((a,b)=>a-b)].join(","));
  const keys=[...new Set([...a,...b])].sort(), ids=new Map(keys.map((x,i)=>[x,i]));
  row=a.map(x=>ids.get(x));col=b.map(x=>ids.get(x));
  if(keys.length===colors)break;
  colors=keys.length;
 }
 const groups=[...new Set(row)].sort((a,b)=>a-b).map(c=>row.flatMap((v,i)=>v===c?[i]:[]));
 let best=null;
 function orient(group,remain,order){
  if(group===groups.length){
   const sig=columns.map(x=>String.fromCharCode(order.reduce((n,k,j)=>n|((x&(1<<k))?1<<j:0),0))).sort().join("");
   if(best===null||sig<best)best=sig;return;
  }
  if(!remain.length){orient(group+1,groups[group+1]||[],order);return;}
  for(let i=0;i<remain.length;i++)orient(group,remain.filter((_,j)=>i!==j),[...order,remain[i]]);
 }
 orient(0,groups[0],[]);
 return groups.map(g=>Number(g[0]<twins)).join("")+"/"+groups.map(g=>g.length).join(",")+"/"+best;
}
return canon;})();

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
const highBase=Array.from(w.keys()).filter(x=>w[x]>=7&&w[x]<=13);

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
function all(data,prefixTable=null,prefixWanted=null){
 const {G,mult:m,eta}=data;
 const n=m.length;
 const low=m.map((v,i)=>3-3*(v-1)-G[i].reduce((z,r,j)=>z+r*m[j],0));
 const floor=31-2*eta-low.reduce((a,b,i)=>a+b*m[i],0);
 const hi=highBase.filter(h=>w[h]<=7+eta);
 const same=G.map((r,i)=>G.map((s,j)=>j<i&&m[i]===m[j]&&r.every((a,k)=>k===i||k===j||a===s[k])));
 const out=[],lowKeys=new Set(),twins=m.filter(v=>v===2).length;let nodes=0;
 function visit(S,parts,level,H){
  nodes++;
  const i=S.length;
  if(i===3){
   const k=S.join(",");
   if(prefixTable){prefixTable.push(k);return;}
   if(prefixWanted!==null&&!prefixWanted.has(k))return;
  }
  if(i===n){
   const regular=H.filter(h=>w[h]===7&&S.every(l=>w[l&h]===3));
   const demand=B.map(b=>19-S.reduce((a,l,j)=>a+((b&l)?m[j]:0),0));
   if(regular.length<Math.ceil((floor-1)/5)||B.some((b,j)=>6*regular.filter(h=>h&b).length+31-eta-floor<demand[j]))return;
   const k=canon(S,twins);
   if(lowKeys.has(k))return;
   lowKeys.add(k);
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
function anchoredGeometryOrbits(lows, mult){
 const n=lows.length;
 const lowSignatures=Array.from({length:13},(_,j)=>lows.reduce((m,a,i)=>m|((a&(1<<j))?1<<i:0),0));
 const counts=Array(1<<n).fill(0);
 for(const s of lowSignatures)counts[s]++;
 const present=Array.from(counts.keys()).filter(i=>counts[i]);
 const id=new Map(present.map((s,i)=>[s,i]));
 const groupAt=lowSignatures.map(s=>id.get(s));
 const assigned=Array(n).fill(-1),overlap=lows.map(a=>lows.map(b=>w[a&b]));
 const rowColors=overlap.map((row,i)=>mult[i]+"|"+row.slice().sort((a,b)=>a-b).join(","));
 const order=Array.from(lows.keys()).sort((a,b)=>rowColors.filter(x=>x===rowColors[a]).length-rowColors.filter(x=>x===rowColors[b]).length);
 const mappings=[],seen=new Set();
 function visit(k,used){
  if(k===n){
   const map=present.map(s=>assigned.reduce((v,j,i)=>v|((s&(1<<i))?1<<j:0),0));
   if(map.some((v,i)=>counts[v]!==counts[present[i]]))return;
   const change=map.map(v=>id.get(v)),text=change.join(",");
   if(!seen.has(text)){seen.add(text);mappings.push(change);}
   return;
  }
  const i=order[k];
  for(let j=0;j<n;j++){
   if((used&(1<<j))||rowColors[i]!==rowColors[j]||order.slice(0,k).some(a=>overlap[i][a]!==overlap[j][assigned[a]]))continue;
   assigned[i]=j;visit(k+1,used|(1<<j));
  }
 }
 visit(0,0);
 if(!mappings.length)throw Error("Missing identity");
 function key(anchors){
  const factor=1<<anchors.length;
  const code=Array.from({length:13},(_,j)=>anchors.reduce((m,h,i)=>m|((h&(1<<j))?1<<i:0),0));
  let best=null;
  for(const map of mappings){
   const trial=groupAt.map((g,j)=>map[g]*factor+code[j]).sort((a,b)=>a-b);
   const i=best?trial.findIndex((v,j)=>v!==best[j]):0;
   if(!best||(i>=0&&trial[i]<best[i]))best=trial;
  }
  return best.join(",");
 }
 return {key,nMaps:mappings.length};
}

function anchors(data){
 const g=B.reduce((M,b)=>{const x=data.L.reduce((k,m,i)=>k|(m&b?1<<i:0),0);M.set(x,(M.get(x)??0)|b);return M;},new Map());
 const cols=[...g.values()].map(m=>m&-m).filter(b=>data.demand[B.indexOf(b)]>31-data.eta-data.floor);
 const canon=(x)=>[...g.values()].every(p=>{const no=p&~x,yes=p&x;return !no||yes<2*(no&-no);});
 const root=data.regular.filter(canon);
 const st=anchoredGeometryOrbits(data.L,data.m);
 function uniq(list){
  const seen=new Set();
  return list.filter(h=>{const k=st.key([h]);if(seen.has(k))return false;seen.add(k);return true;});
 }
 const choices=[];
 if(cols.length)choices.push(...cols.map(b=>root.filter(x=>x&b)));
 if(data.floor>0)choices.push(uniq(root));
 if(data.eta>0)choices.push(uniq(data.pool.filter(h=>w[h]>7&&canon(h))));
 return choices.length?choices.sort((a,b)=>a.length-b.length)[0]:[undefined];
}
function solve(lp,data,anchor,limit=80000){
 const {L,m,low,eta,floor,demand,regular}=data, set=new Set(regular);
 const choose=(a,b)=>w[a&b]>=3&&L.every(r=>r&a&b);
 const fixedMasks=Array.isArray(anchor)?anchor:(anchor===undefined?[]:[anchor]);
 const pool=data.pool.filter(h=>fixedMasks.every(a=>a===h||choose(h,a))&&
    fixedMasks.every((a,i)=>fixedMasks.slice(0,i).every(b=>(h&a&b)!==0)));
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
 const fixed=new Map(fixedMasks.map(h=>[pool.indexOf(h),1]));
 if(fixed.has(-1))throw Error("Fixed class omitted");
 walk(pool.map((_,i)=>i),fixed,new Map());
 return st;
}
function u7data(L){
 const low=L.map(()=>3), m=L.map(()=>1), eta=1,floor=11;
 const pool=highBase.filter(h=>w[h]<=8&&L.every((r,i)=>w[h&r]>=3&&w[h&r]<=6&&L.slice(0,i).every(q=>h&r&q)));
 const regular=pool.filter(h=>w[h]===7&&L.every(r=>w[h&r]===3));
 const demand=B.map(b=>19-L.filter(r=>b&r).length);
 return {L,low,m,eta,floor,regular,pool,demand};
}
function triples(data){
 const {regular,L}=data,st=anchoredGeometryOrbits(L,data.m),seen=new Set(),out=[];
 const ok=(a,b)=>w[a&b]>=3&&L.every(r=>r&a&b);
 for(let i=0;i<regular.length;i++)for(let j=i+1;j<regular.length;j++){
  const a=regular[i],b=regular[j];if(!ok(a,b))continue;
  for(const c of regular.slice(j+1)){
   if(!(a&b&c)||!ok(a,c)||!ok(b,c))continue;
   const t=[a,b,c],k=st.key(t);
   if(seen.has(k))continue;
   seen.add(k);out.push(t);
  }
 }
 return out;
}
return {all,anchors,solve,graphs,u7data,triples};})();

const fs=require("node:fs");
const v=JSON.parse(fs.readFileSync("inventories/u7-empty.json","utf8"));
if(v.geometries.length!==20||String(v.counts.map(x=>x.test))!=="1,1,3,7,14,20")throw Error("Wrong low inventory");
const i=Number(process.argv[2]),L=v.geometries[i]?.L;
if(!L)throw Error("Invalid low geometry");
const data=solver.u7data(L),all=solver.triples(data);
if(process.argv[3]==="inventory"){console.log(JSON.stringify({i,L,regular:data.regular.length,anchors:all}));process.exit(0);}
const lo=Number(process.argv[3]??0),hi=Number(process.argv[4]??all.length);
if(!Number.isInteger(lo)||!Number.isInteger(hi)||lo<0||hi<lo||hi>all.length)throw Error("Bad slice");
let nodes=0,cert=0,open=0;const exceptions=[];
for(let j=lo;j<hi;j++){
 const r=solver.solve(lp,data,all[j],50000);
 nodes+=r.nodes;cert+=r.cert;
 if(r.capped||r.uncertain||r.witness){open++;exceptions.push({j,anchor:all[j],r});}
}
console.log(JSON.stringify({i,lo,hi,L,anchors:all.length,nodes,cert,open,exceptions}));
if(open)process.exitCode=1;
