# Nonsaturated coranks zero, one and two are excluded at 36 points

The 36-point setup and low excess rank proof are in high-coranks.md. Write u for the corank of the low incidence rows and η for total high degree over seven. Remove one low row from each zero-deficit bipartite component. The retained low rows have a weighted excess graph of maximum weighted degree three with weights at most two. For its total edge weight E, the low-to-high excess is D=63−6u−3η−2E. This follows from the 5+η lows, each with three excess units, and from each of the u+η−8 row deletions removing three edge units. Each removed low has zero excess against highs.

The centered Gram of the retained lows is 3I+E′+(3/13)J, where E′ is the symmetric excess matrix. The 3I+E′ term is positive definite after breaking every alternating kernel component. The centered rows are independent in a dimension-12 space, so u≥1. A regular high row has size seven and overlap three with every low. Its projection into the centered low row span has squared norm strictly below 3/13 by the rank-one inverse identity applied to 3I+E′+(3/13)J and the constant dot vector −3/13. Adding its constant-vector contribution gives a closest affine point of squared norm below four. The affine fibre dimension is u−1. At u=1 it contains no regular binary mask. At u=2 it contains at most one such mask since the midpoint of two distinct valid regular masks would have squared norm at least five and is the closest point on their line. The sole support contains at most six points because its own representative has 21 excess units and each additional copy costs four.

If f counts regular points, every nonregular high costs at least one unit, using cost equal to degree surplus plus excess against the lows. The total cost is D+η. There are at least −1+6u−2f+2E points of cost one, and 2E≤32−6u−η+f. A cost-one point has degree seven and charges one retained low once, or degree eight and charges no lows. Its centered dot products with the low rows are fixed by its type.

At u=1, η≥7 and E≤9. There must be at least 5+2E cost-one points. The residual space orthogonal to the centered lows is zero, so a candidate cost-one row must have residual norm zero. The exact determinant replay finds none among 2359 positive-definite low graph profiles.

At u=2, η≥6 and E≤10. If one regular type is present, f≤6. The cost-one lower bound 11−2f+2E is positive except when f=6 and E=0. Every candidate cost-one support must have a vanishing two-by-two residual Gram determinant with the regular row for an integer overlap of at least three. The replay finds none among 2219 positive-definite low graph profiles.

If F is empty at u=2, at least 11+2E points have cost one. Bounding this count by the high population gives η≤20−2E. Bounding it by total actual cost D+η and using η≥6 gives E≤7. A low-coordinate charge type can supply at most the deficit on its low row. The uncharged degree-eight type is limited by η, and by the one-class bound of eight when two distinct masks of that type cannot have zero residual determinant. The replay exhausts all compatible weighted sets of types and never reaches 11+2E. A pair of distinct types must admit at least one integer overlap that gives zero residual determinant. The replay uses only exact BigInt determinants.

```js
console.log((()=>{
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
 const cache=new WeakMap();
 const adj=(a,b)=>{
  let row=cache.get(a);if(!row){row=new WeakMap();cache.set(a,row);}
  if(!row.has(b))row.set(b,-determinant([...G.map((r,i)=>[...r,b.y[i]]),[...a.y,0]]));
  return row.get(b);
 };
 const norm=a=>BigInt(a.d*(13-a.d))*D-adj(a,a);
 const pair=(a,b,m)=>BigInt(13*m-a.d*b.d)*D-adj(a,b);
 return {F,heavy,units,lowCost,norm,pair};
}

const graphs=growGraphs(10), bad1=[],bad2F=[],bad2none=[],count=[];
for(const [e,group] of graphs.entries()){
 let n1=0,n2=0;
 for(const graph of group){
  if(e<=9&&graph.length<=12){
   const m=gram(graph,12);
   if(m){
    n1++;
    if(m.lowCost.some(h=>m.norm(h)===0n))bad1.push(graph);
   }
  }
  if(graph.length>11)continue;
  const model=gram(graph,11);
  if(!model)continue;
  n2++;
  const {F,lowCost,norm,pair}=model;
  const left=Array.from({length:11},(_,i)=>3-(graph[i]?.reduce((x,y)=>x+y,0)||0));
  const items=lowCost.filter(h=>h.i<0||left[h.i]>0).map(h=>({...h,n:norm(h)}));
  function possible(a,b){
   if(a.n<0n||b.n<0n)return false;
   const target=a.n*b.n, max=Math.min(a.d,b.d)-Number(a.d===b.d);
   for(let m=3;m<=max;m++)if(pair(a,b,m)**2n===target)return true;
   return false;
  }
  const Fa={...F,n:norm(F)};
  if(items.some(h=>possible(Fa,h)))bad2F.push({e,graph});
  if(e<=7){
   const etaMax=20-2*e, need=11+2*e;
   const cap=h=>h.d===8?(possible(h,h)?etaMax:Math.min(etaMax,8)):left[h.i];
   function holds(pool,sum){
    if(sum>=need)return true;
    if(pool.reduce((a,h)=>a+cap(h),sum)<need)return false;
    return pool.some((h,i)=>holds(pool.slice(i+1).filter(x=>possible(h,x)),sum+cap(h)));
   }
   if(holds(items,0))bad2none.push({e,graph});
  }
 }
 count.push([e,n1,n2]);
}
const model=gram([],11),F=model.F,A=model.norm(F);
const charge=[
 [7,[2]],[7,[1,1]],[8,[1]],[9,[]]
].map(([d,x])=>({d,x,y:Array.from({length:11},(_,j)=>39-6*d+13*(x[j]??0))}));
const boundary=charge.map(h=>{
 const B=model.norm(h);
 return {d:h.d,x:h.x,allowed:[3,4].filter(m=>B>=0n&&model.pair(F,h,m)**2n===A*B)};
});

if(boundary.some(x=>x.allowed.length))throw Error('Open size-six regular boundary');

if(bad1.length||bad2F.length||bad2none.length)throw Error('Open determinant case');
return {count,boundary,bad1,bad2F,bad2none};
})());
```

