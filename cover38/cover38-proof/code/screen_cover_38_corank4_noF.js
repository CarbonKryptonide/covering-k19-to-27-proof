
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

const {F,heavy,units,norm,pair}=gram([],9);
const a=units.slice(0,4);
const edges=[[0,1],[0,2],[0,3],[1,2],[1,3],[2,3]];
const M=a.map((x,i)=>a.map((y,j)=>i===j?norm(x):0n));
function extend(i,sel,save){
 if(i===edges.length){
  if(determinant(M)===0n)save.push(sel);return;
 }
 const [j,k]=edges[i];
 for(let m=3;m<=6;m++){M[j][k]=M[k][j]=pair(a[j],a[k],m);extend(i+1,[...sel,m],save);}
}
const out=[];extend(0,[],out);
console.log(JSON.stringify({unitZero:out.length,examples:out.slice(0,20)}));
if(out.length)process.exitCode=1;
