
const orders=n=>n<=1?[[0].slice(0,n)]:orders(n-1).flatMap(x=>Array.from({length:n},(_,i)=>[...x.slice(0,i),n-1,...x.slice(i)]));
function canonical(a){
 const n=a.length;
 if(n<=1)return n?"0":"";
 let colors=Array(n).fill(0),k=1;
 for(let t=0;t<n;t++){
  const labels=a.map((row,i)=>[colors[i],...row.flatMap((w,j)=>w?[[w,colors[j]].join(":")]:[]).sort()].join(","));
  const order=[...new Set(labels)].sort(),ids=new Map(order.map((s,j)=>[s,j]));
  colors=labels.map(x=>ids.get(x));
  if(k===order.length)break;
  k=order.length;
 }
 const groups=[...new Set(colors)].sort((a,b)=>a-b).map(c=>colors.flatMap((x,i)=>x===c?[i]:[]));
 let code=null;
 function visit(g,prefix){
  if(g===groups.length){
   const s=prefix.map(i=>prefix.map(j=>a[i][j]).join("")).join("");
   if(code===null||s<code)code=s;return;
  }
  for(const p of orders(groups[g].length))visit(g+1,[...prefix,...p.map(i=>groups[g][i])]);
 }
 visit(0,[]);
 return code;
}

function growGraphs(limit){
 const groups=[[[]]];
 function edgeKey(a){
  const used=new Set(), parts=[];
  for(let i=0;i<a.length;i++)if(!used.has(i)){
   const part=[i];used.add(i);
   for(const u of part)for(let v=0;v<a.length;v++)if(a[u][v]>0&&!used.has(v)){used.add(v);part.push(v);}
   parts.push(canonical(part.map(u=>part.map(v=>a[u][v]))));
  }
  return parts.sort().join("/");
 }
 for(let e=1;e<=limit;e++){
  const candidates=new Map;
  for(const prev of groups[e-1]){
   const n=prev.length;
   for(let i=0;i<=n;i++)for(let j=i+1;j<=Math.min(n+1,i===n?n+1:n);j++){
    const len=Math.max(n,j+1);
    const a=Array.from({length:len},(_,u)=>Array.from({length:len},(_,v)=>prev[u]?.[v]||0));
    if(a[i][j]===2||a[i].reduce((u,v)=>u+v,0)>=3||a[j].reduce((u,v)=>u+v,0)>=3)continue;
    a[i][j]++;a[j][i]++;
    candidates.set(edgeKey(a),a);
   }
  }
  groups.push([...candidates.values()]);
 }
 return groups;
}
function determinant(rows){
 const a=rows.map(row=>row.map(BigInt));
 let divisor=1n, sign=1n;
 for(let k=0;k<a.length-1;k++){
  const pivotRow=a.findIndex((row,i)=>i>=k&&row[k]!==0n);
  if(pivotRow===-1)return 0n;
  if(pivotRow!==k){[a[k],a[pivotRow]]=[a[pivotRow],a[k]];sign=-sign;}
  const p=a[k][k];
  for(let i=k+1;i<a.length;i++){
   for(let j=k+1;j<a.length;j++)a[i][j]=(p*a[i][j]-a[i][k]*a[k][j])/divisor;
   a[i][k]=0n;
  }
  divisor=p;
 }
 return sign*a.at(-1).at(-1);
}

function gram(graph,n){
 const G=Array.from({length:n},(_,i)=>Array.from({length:n},(_,j)=>i===j?42:3+13*(graph[i]?.[j]||0)));
 const D=determinant(G);
 if(D<=0n)return null;
 const type=(d,i=-1)=>({d,i,y:Array.from({length:n},(_,j)=>39-6*d+13*Number(i===j))});
 const F=type(7), heavy=type(8), units=Array.from({length:n},(_,i)=>type(7,i)), lowCost=[...units,heavy];
 const adj=new WeakMap();
 const product=(a,b)=>{
   if(!adj.has(a))adj.set(a,new WeakMap());
   const row=adj.get(a);
   if(!row.has(b))row.set(b,-determinant([...G.map((r,i)=>[...r,b.y[i]]),[...a.y,0]]));
   return row.get(b);
 };
 const norm=a=>BigInt(a.d*(13-a.d))*D-product(a,a);
 const pair=(a,b,m)=>BigInt(13*m-a.d*b.d)*D-product(a,b);
 return {F,heavy,units,lowCost,norm,pair};
}

const det4=([a,b,c,d],x,y,z,h,j,k)=>a*b*c*d-a*b*k*k-a*c*j*j-a*d*h*h-b*c*z*z-b*d*y*y-c*d*x*x+x*x*k*k+y*y*j*j+z*z*h*h+2n*(a*h*j*k+b*y*z*k+c*x*z*j+d*x*y*h-x*h*k*z-x*j*k*y-y*h*j*z);
const opts=(a,b)=>Array.from({length:Math.min(a.d,b.d)-2-Number(a.d===b.d)},(_,i)=>i+3);
let tested=0, surviving=[];
for(const [E,L] of growGraphs(3).entries())for(const g of L){
 const M=gram(g,9);if(!M)continue;
 const {F,heavy,units,norm,pair}=M, A=norm(F);
 const types=[...units,heavy].map(h=>opts(F,h).flatMap(q=>{
  const x=pair(F,h,q), n=norm(h);
  if(A*n<x*x)return[];
  return [{h,q,x,n}];
 }));
 let ids=0;for(const group of types)for(const t of group)t.id=ids++;
 const cache=new Map();
 const pOpts=(a,b)=>opts(a.h,b.h).flatMap(q=>{const z=pair(a.h,b.h,q);
  if(A*a.n*b.n+2n*a.x*b.x*z-A*z*z-a.n*b.x*b.x-b.n*a.x*a.x<0n)return[];
  if(a.n*b.n<z*z)return[];
  return [z];});
 const pCache=new Map();
 const pc=(a,b)=>{const k=Math.min(a.id,b.id)*ids+Math.max(a.id,b.id);if(!pCache.has(k))pCache.set(k,pOpts(a,b));return pCache.get(k);};
 function triple(a,b,c){
  const I=[a.id,b.id,c.id].sort((a,b)=>a-b), key=(I[0]*ids+I[1])*ids+I[2];
  if(!cache.has(key))cache.set(key,pc(a,b).some(h=>pc(a,c).some(j=>pc(b,c).some(k=>det4([A,a.n,b.n,c.n],a.x,b.x,c.x,h,j,k)===0n))));
  return cache.get(key);
 }
 const local=Array.from({length:9},(_,i)=>3-(g[i]?.reduce((a,b)=>a+b,0)??0));
 for(let f=1;f<=6;f++)for(let eta=3;eta<=Math.min(f+4-2*E,12-g.length+Math.floor(E/3));eta++){
  tested++;
  const need=28-2*f+2*E, cap=[...local,eta];
  // At least eta-3 low representatives are twins or belong to nontrivial kernel components.
  // Leaving all capacities intact is a safe relaxation.
  function search(i,chosen,left,budget,sol){
   if(left<=0)return sol;
   if(budget<0||i===types.length||cap.slice(i).reduce((a,b)=>a+b,0)<left)return null;
   for(const t of types[i]){
    if(!chosen.every(a=>pc(a,t).length&&chosen.every(b=>b===a||triple(a,b,t))))continue;
    const max=Math.min(cap[i],t.q===3?Infinity:Math.floor(budget/(t.q-3)));
    for(let n=max;n>=1;n--){const r=search(i+1,[...chosen,t],left-n,budget-(t.q-3)*n,[...sol,[i,t.q,n]]);if(r)return r;}
   }
   return search(i+1,chosen,left,budget,sol);
  }
  const z=search(0,[],need,26-4*f,[]);
  if(z)surviving.push({f,eta,E,g,z});
 }
}
console.log(JSON.stringify({tested,surviving}));
if(tested!==105||surviving.length)process.exitCode=1;
