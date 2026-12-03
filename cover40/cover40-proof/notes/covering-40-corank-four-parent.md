# 40-point corank four exclusion

Use the same nonsaturated surplus/rank notation as the low-corank note. At u=4 there are nine retained low rows. The regular set size f≥η≥2, cost-one count is at least 33−2f+2E, and η+2E≤f. The rank-one projection norm argument for 42 points is unchanged: regular masks lie in a 3-dimensional affine fibre with distance squared to zero strictly below 4. Gardiner Lemma 10b forces a common block (the four omitted-one columns give squared norm ≥145/36 otherwise). A fixed common coordinate drops the affine dimension to at most two by Cauchy–Schwarz, yielding one through four regular masks; four form a Boolean square. The adjusted degree-seven outgoing excess budget for a class of size g is 27−4g, with g≤6. A pair of class masks with multiplicities summing to S and intersection q requires q(21−S)≥40−S.

One class: E≤2 and η≤6−2E. At least 19+4E cost-one points are degree-seven units, so their distinct charged coordinates number at least ceil((19+4E)/3). At most 2E coordinates are nonisolated in the retained low excess graph, leaving at least five isolated charged coordinates for E=0,1,2. For all five graph patterns the residual Gram determinant with any three isolated charged unit masks and the regular mask forces their intersection multiplicities with the regular mask to be (4,5,5) up to permutation. Already four coordinates cannot have that multiset on every triple. The first code branch independently replays this table.

Two classes: if q=3 then f≤11 by pair capacity; otherwise f≤10 by summing outgoing budgets. E≤4; the code permits E≤5. The exact determinant and weighted capacity test over 420 cases leaves only (g1,g2)=(6,5), q=3, E=0. For E=0 all kernel components were twins (removing one row from any larger component leaves a positive edge), and of the nine retained rows exactly η−2 are twin representatives. Their charge budgets are zero; when E=0 those indices are interchangeable, so take the first 11−η indices as possible unit charges. The focused replay for η=2,…,11 leaves only η=11. This makes 18 lows all twins and 11 highs outside the two regular masks. The common three blocks of the regular masks have 30 slots outside the regular classes for 29 points, so every outside point hits them exactly once except one hits twice, and a twin cannot be the exception. Each low must meet each regular mask in exactly three, so it uses two blocks from each of their disjoint four-column differences and hence exactly one of the two blocks outside both masks (degree six). On those final two blocks, the total capacity is 42, the 18 lows contribute only 18, and the 11 other highs at most 22; there are no regulars. Contradiction.

Three or four classes: three binary representatives have independent residuals (otherwise the affine triangle would contain the fibre's minimum of squared norm <4 despite its own minimum ≥13/3). Their intersections with a fixed cost-one type determine at most one binary support when the charge/degree and low rows are fixed. The exact Gram test and regular budgets leave 72 profiles, all with E=0. The replay includes all admissible retained excess graphs: by f≤18 for three classes, or (1+c)f≤54 with c≥3 for four square classes, there are at most eight weighted edges, on at most nine retained vertices. Its canonical keys use equitable partition refinement then permutations within color cells; this is an exact weighted graph isomorphism key. After iterating actual η and removing twin charges, each degree-eight type has multiplicity at most nine by pair-excess budget. If its intersection with regular class j of size g_j is q, its own size is at most floor((21q−40)/(q−1))−g_j by pair coverage. The final weighted budget replay with both caps excludes every remaining pattern. Thus corank four is closed.

## Replays

First script below takes argument 2 (one class), 3 (two classes), or 4 (three and four), and emits JSON. Save the result for argument 4 as corank4.json. The second script is the focused two-class check, and the third validates the remaining three/four-class profiles from corank4.json.

```js
function low2(console){
const results=(()=>{
const orders=n=>n<=1?[[0].slice(0,n)]:orders(n-1).flatMap(x=>Array.from({length:n},(_,i)=>[...x.slice(0,i),n-1,...x.slice(i)]));
function canonical(a) {
 let c=a.map(()=>0);
 function get(x){const u=[...new Set(x)].sort();return x.map(v=>u.indexOf(v));}
 while(true){
  const n=get(a.map((r,i)=>c[i]+':'+r.flatMap((w,j)=>w?[w+':'+c[j]]:[]).sort().join(',')));
  if(new Set(n).size===new Set(c).size){c=n;break;} c=n;
 }
 const cells=[...new Set(c)].sort((i,j)=>i-j).map(k=>c.flatMap((v,i)=>k===v?[i]:[]));
 let best=null;
 function gen(v,p){
  if(v===cells.length){const key=p.map(i=>p.map(j=>a[i][j]).join('')).join('');if(best===null||best>key)best=key;return;}
  const x=cells[v];for(const t of orders(x.length))gen(v+1,[...p,...t.map(i=>x[i])]);
 }
 gen(0,[]);return best;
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
    const len=Math.max(n,j+1);if(len>9)continue;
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

function det4([a,b,c,d], x,y,z,h,j,k){
 // Diagonal entries and the six upper-triangular entries in row order.
 return a*b*c*d-a*b*k*k-a*c*j*j-a*d*h*h-b*c*z*z-b*d*y*y-c*d*x*x
       +x*x*k*k+y*y*j*j+z*z*h*h
       +2n*(a*h*j*k+b*y*z*k+c*x*z*j+d*x*y*h-x*h*k*z-x*j*k*y-y*h*j*z);
}


const options=[3,4,5,6], result=[];
for(const [e,graph] of growGraphs(2).flat().entries()){
 const {F,units,norm,pair}=gram(graph,9), A=norm(F);
 const triples=[];
 for(let i=0;i<9;i++)for(let j=i+1;j<9;j++)for(let k=j+1;k<9;k++){
  const u=units[i],v=units[j],t=units[k], ds=[A,norm(u),norm(v),norm(t)];
  const P=[options.map(m=>pair(F,u,m)),options.map(m=>pair(F,v,m)),options.map(m=>pair(F,t,m))];
  const Q=[options.map(m=>pair(u,v,m)),options.map(m=>pair(u,t,m)),options.map(m=>pair(v,t,m))];
  const allowed=[];
  for(let a=0;a<4;a++)for(let b=0;b<4;b++)for(let c=0;c<4;c++){
    const cert=[];
    for(let d=0;d<4;d++)for(let f=0;f<4;f++)for(let g=0;g<4;g++)
      if(det4(ds,P[0][a],P[1][b],P[2][c],Q[0][d],Q[1][f],Q[2][g])===0n)cert.push([d+3,f+3,g+3]);
    if(cert.length)allowed.push([a+3,b+3,c+3,cert]);
  }
  triples.push({i,j,k,allowed});
 }
 result.push({e,graph,triples});
}
return result;})();
console.log(results.map(({e, graph, triples}) => [...new Set(triples.filter(({i,j,k})=>[i,j,k].every(v=>v>=graph.length)).map(x=>JSON.stringify(x.allowed)))]));

}

function low3(console){
console.log((()=>{
const orders=n=>n<=1?[[0].slice(0,n)]:orders(n-1).flatMap(x=>Array.from({length:n},(_,i)=>[...x.slice(0,i),n-1,...x.slice(i)]));
function canonical(a) {
 let c=a.map(()=>0);
 function get(x){const u=[...new Set(x)].sort();return x.map(v=>u.indexOf(v));}
 while(true){
  const n=get(a.map((r,i)=>c[i]+':'+r.flatMap((w,j)=>w?[w+':'+c[j]]:[]).sort().join(',')));
  if(new Set(n).size===new Set(c).size){c=n;break;} c=n;
 }
 const cells=[...new Set(c)].sort((i,j)=>i-j).map(k=>c.flatMap((v,i)=>k===v?[i]:[]));
 let best=null;
 function gen(v,p){
  if(v===cells.length){const key=p.map(i=>p.map(j=>a[i][j]).join('')).join('');if(best===null||best>key)best=key;return;}
  const x=cells[v];for(const t of orders(x.length))gen(v+1,[...p,...t.map(i=>x[i])]);
 }
 gen(0,[]);return best;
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
    const len=Math.max(n,j+1);if(len>9)continue;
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

const w=new Uint8Array(8192);for(let m=1;m<8192;m++)w[m]=w[m>>1]+(m&1);
function masks(counts,n){const R=Array(n).fill(0);let j=0;for(let p=0;p<counts.length;p++)for(let k=0;k<counts[p];k++,j++)for(let i=0;i<n;i++)if(p&(1<<i))R[i]|=1<<j;return R;}
function sizes(n,fn,v=[]){if(v.length===n){fn(v);return;}for(let x=1;x<=6;x++)sizes(n,fn,[...v,x]);}
function iterate(R,filter){
 sizes(R.length,g=>{
  if(!filter(g))return;
  const sum=g.reduce((a,b)=>a+b,0);
  if(sum<2)return;
  for(let i=0;i<R.length;i++){
   if(R.reduce((z,h,j)=>z+(i===j?0:g[j]*(w[h&R[i]]-3)),0)>27-4*g[i])return;
   for(let j=i+1;j<R.length;j++){
    const v=R[i]&R[j],S=g[i]+g[j];
    if(w[v]<3||!R.every(h=>h&v))return;
    const extra=R.reduce((t,h,k)=>t+((k===i||k===j)?0:(w[h&v]-1)*g[k]),0);
    if(w[v]*(21-S)-(40-S)-extra<0)return;
   }
  }
  const caps=Array.from({length:13},(_,i)=>21-R.reduce((s,h,j)=>s+((h&(1<<i))?g[j]:0),0));
  if(caps.some(x=>x<0))return;
  out.push({R,g,sum});
 });
}
const out=[];
for(let q=3;q<=6;q++)iterate(masks([q-1,7-q,7-q,q],2),g=>g[0]>=g[1]);
for(let q=3;q<=6;q++)for(let r=q;r<=6;r++)for(let s=r;s<=6;s++)for(let c=1;c<=q;c++){
 const Q=[13-(21-q-r-s+c),7-q-r+c,7-q-s+c,q-c,7-r-s+c,r-c,s-c,c]; if(Q.every(x=>x>=0))iterate(masks(Q,3),g=>q===r&&r===s?g[0]>=g[1]&&g[1]>=g[2]:true);
}
for(let a=1;a<=4;a++)for(let b=a;b<=4;b++){
 const c=7-a-b;if(c<3)continue;const Q=Array(16).fill(0);Q[0]=13-c-2*a-2*b;Q[15]=c;Q[3]=Q[12]=a;Q[5]=Q[10]=b; if(Q[0]>=0)iterate(masks(Q,4),g=>g[0]===Math.max(...g));
}

function det4([a,b,c,d], x,y,z,h,j,k){
 // Diagonal entries and the six upper-triangular entries in row order.
 return a*b*c*d-a*b*k*k-a*c*j*j-a*d*h*h-b*c*z*z-b*d*y*y-c*d*x*x
       +x*x*k*k+y*y*j*j+z*z*h*h
       +2n*(a*h*j*k+b*y*z*k+c*x*z*j+d*x*y*h-x*h*k*z-x*j*k*y-y*h*j*z);
}

const graphCases=growGraphs(5).flat().flatMap(g=>{
 const model=gram(g,9);return model?[{g,model,E:g.flat().reduce((a,b)=>a+b,0)/2}]:[];
});
const opinions=new Map();
const opts=(a,b)=>Array.from({length:Math.min(a.d,b.d)-2-Number(a.d===b.d)},(_,i)=>i+3);
function graph(model,q){
 const {F,lowCost,norm,pair}=model,A=norm(F),x=pair(F,F,q), types=[];
 for(const h of lowCost){
  const B=norm(h);
  for(const v of opts(F,h))for(const z of opts(F,h)){
   const a=pair(F,h,v), b=pair(F,h,z);
   if(A*A*B+2n*x*a*b-A*(a*a+b*b)-B*x*x>=0n)types.push({h,d:h.d,i:h.i,cost:[v-3,z-3],a,b,B});
  }
 }
 const edges=types.map(()=>[]);
 for(let i=0;i<types.length;i++)for(let j=i+1;j<types.length;j++){
  const a=types[i], b=types[j];
  if(opts(a.h,b.h).some(m=>det4([A,A,a.B,b.B],x,a.a,b.a,a.b,b.b,pair(a.h,b.h,m))===0n))
   edges[i].push(j);
 }
 return {types,edges};
}
let tested=0;const survive=[];
for(const {R,g,sum:f} of out.filter(x=>x.R.length===2)){
 const q=w[R[0]&R[1]], B=[27-4*g[0]-g[1]*(q-3),27-4*g[1]-g[0]*(q-3)];
 for(const [j,{g:shape,E,model}] of graphCases.entries()){
  const eta=Math.min(11,f-2*E), need=33-2*f+2*E;
  if(eta<2)continue;
  const key=q+"/"+j;
  if(!opinions.has(key))opinions.set(key,graph(model,q));
  const {types,edges}=opinions.get(key);
  const coord=Array.from({length:9},(_,i)=>3-(shape[i]?.reduce((a,b)=>a+b,0)||0));
  function search(indices,need,B,surplus){
   if(need<=0)return true;
   if(indices.length===0)return false;
   const avail=new Set(indices.filter(i=>types[i].d===7).map(i=>types[i].i));
   if([...avail].reduce((a,i)=>a+coord[i],0)+(indices.some(i=>types[i].d===8)?surplus:0)<need)return false;
   for(let j=0;j<indices.length;j++){
    const id=indices[j], z=types[id], unit=z.d===7;
    const child=indices.slice(j+1).filter(i=>edges[id].includes(i));
    const max=Math.min(need,unit?coord[z.i]:surplus,...z.cost.map((c,i)=>c?Math.floor(B[i]/c):Infinity));
    for(let n=1;n<=max;n++){
     if(unit)coord[z.i]-=n;
     const yes=search(child,need-n,B.map((v,i)=>v-n*z.cost[i]),surplus-(unit?0:n));
     if(unit)coord[z.i]+=n;
     if(yes)return true;
    }
   }
   return false;
  }
  tested++;
  if(search(types.map((_,j)=>j).filter(j=>types[j].cost.every((v,i)=>v<=B[i])),need,B,eta))survive.push({R,g,f,q,E,shape,eta});
 }
}
return {tested,survive};})());

}

function low4(console){
console.log((()=>{
const orders=n=>n<=1?[[0].slice(0,n)]:orders(n-1).flatMap(x=>Array.from({length:n},(_,i)=>[...x.slice(0,i),n-1,...x.slice(i)]));
function canonical(a) {
 let c=a.map(()=>0);
 function get(x){const u=[...new Set(x)].sort();return x.map(v=>u.indexOf(v));}
 while(true){
  const n=get(a.map((r,i)=>c[i]+':'+r.flatMap((w,j)=>w?[w+':'+c[j]]:[]).sort().join(',')));
  if(new Set(n).size===new Set(c).size){c=n;break;} c=n;
 }
 const cells=[...new Set(c)].sort((i,j)=>i-j).map(k=>c.flatMap((v,i)=>k===v?[i]:[]));
 let best=null;
 function gen(v,p){
  if(v===cells.length){const key=p.map(i=>p.map(j=>a[i][j]).join('')).join('');if(best===null||best>key)best=key;return;}
  const x=cells[v];for(const t of orders(x.length))gen(v+1,[...p,...t.map(i=>x[i])]);
 }
 gen(0,[]);return best;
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
    const len=Math.max(n,j+1);if(len>9)continue;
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

const w=new Uint8Array(8192);for(let m=1;m<8192;m++)w[m]=w[m>>1]+(m&1);
function masks(counts,n){const R=Array(n).fill(0);let j=0;for(let p=0;p<counts.length;p++)for(let k=0;k<counts[p];k++,j++)for(let i=0;i<n;i++)if(p&(1<<i))R[i]|=1<<j;return R;}
function sizes(n,fn,v=[]){if(v.length===n){fn(v);return;}for(let x=1;x<=6;x++)sizes(n,fn,[...v,x]);}
function iterate(R,filter){
 sizes(R.length,g=>{
  if(!filter(g))return;
  const sum=g.reduce((a,b)=>a+b,0);
  if(sum<2)return;
  for(let i=0;i<R.length;i++){
   if(R.reduce((z,h,j)=>z+(i===j?0:g[j]*(w[h&R[i]]-3)),0)>27-4*g[i])return;
   for(let j=i+1;j<R.length;j++){
    const v=R[i]&R[j],S=g[i]+g[j];
    if(w[v]<3||!R.every(h=>h&v))return;
    const extra=R.reduce((t,h,k)=>t+((k===i||k===j)?0:(w[h&v]-1)*g[k]),0);
    if(w[v]*(21-S)-(40-S)-extra<0)return;
   }
  }
  const caps=Array.from({length:13},(_,i)=>21-R.reduce((s,h,j)=>s+((h&(1<<i))?g[j]:0),0));
  if(caps.some(x=>x<0))return;
  out.push({R,g,sum});
 });
}
const out=[];
for(let q=3;q<=6;q++)iterate(masks([q-1,7-q,7-q,q],2),g=>g[0]>=g[1]);
for(let q=3;q<=6;q++)for(let r=q;r<=6;r++)for(let s=r;s<=6;s++)for(let c=1;c<=q;c++){
 const Q=[13-(21-q-r-s+c),7-q-r+c,7-q-s+c,q-c,7-r-s+c,r-c,s-c,c]; if(Q.every(x=>x>=0))iterate(masks(Q,3),g=>q===r&&r===s?g[0]>=g[1]&&g[1]>=g[2]:true);
}
for(let a=1;a<=4;a++)for(let b=a;b<=4;b++){
 const c=7-a-b;if(c<3)continue;const Q=Array(16).fill(0);Q[0]=13-c-2*a-2*b;Q[15]=c;Q[3]=Q[12]=a;Q[5]=Q[10]=b; if(Q[0]>=0)iterate(masks(Q,4),g=>g[0]===Math.max(...g));
}


const graphCases=growGraphs(8).flat().filter(g=>g.length<=9).flatMap(graph=>{
 const model=gram(graph,9);
 return model?[{graph,model,E:graph.flat().reduce((a,b)=>a+b,0)/2}]:[];
});
function patterns(model,qs){
 const {F,lowCost,norm,pair}=model,A=norm(F);
 const [B,C,D]=qs.map(q=>pair(F,F,q));
 const det=A**3n+2n*B*C*D-A*(B*B+C*C+D*D);
 if(det<=0n)return null;
 const M=[A*A-D*D,A*A-C*C,A*A-B*B,C*D-A*B,B*D-A*C,B*C-A*D];
 const result=[];
 for(const h of lowCost){
  const options=Array.from({length:h.d===7?4:5},(_,j)=>j+3);
  const V=options.map(m=>pair(F,h,m)), target=norm(h)*det;
  for(let i=0;i<V.length;i++)for(let j=0;j<V.length;j++)for(let k=0;k<V.length;k++){
   const [x,y,z]=[V[i],V[j],V[k]];
   if(M[0]*x*x+M[1]*y*y+M[2]*z*z+2n*(M[3]*x*y+M[4]*x*z+M[5]*y*z)===target)
     result.push({d:h.d,i:h.i,trace:[i+3,j+3,k+3]});
  }
 }
 return result;
}
const cache=new Map(), survivors=[];
function canAllocate(types,need,B,extra,low){
 if(need<=0)return true;
 const available=new Set(types.filter(t=>t.d===7).map(t=>t.i));
 if([...available].reduce((a,j)=>a+low[j],0)+(types.some(t=>t.d===8)?extra:0)<need)return false;
 for(let k=0;k<B.length;k++){
  const canSkip=new Set(types.filter(t=>t.d===7&&t.cost[k]===0).map(t=>t.i));
  const cap=[...canSkip].reduce((a,j)=>a+low[j],B[k])+(types.some(t=>t.d===8&&t.cost[k]===0)?extra:0);
  if(cap<need)return false;
 }
 const seen=new Set;
 function rec(index,need,B,extra,low){
  if(need<=0)return true;
  if(index===types.length)return false;
  const key=[index,need,extra,...B,...low].join(",");
  if(seen.has(key))return false;seen.add(key);
  const t=types[index], unit=t.d===7;
  const max=Math.min(need,unit?low[t.i]:extra,...t.cost.map((c,j)=>c?Math.floor(B[j]/c):Infinity));
  for(let n=max;n>=0;n--){
   if(unit)low[t.i]-=n;
   const ok=rec(index+1,need-n,B.map((v,k)=>v-n*t.cost[k]),extra-(unit?0:n),low);
   if(unit)low[t.i]+=n;
   if(ok)return true;
  }
  return false;
 }
 return rec(0,need,B,extra,low);
}
for(const {R,g,sum:f} of out.filter(z=>z.R.length>=3)){
 const B=R.map((r,i)=>27-4*g[i]-R.reduce((n,t,j)=>n+(i===j?0:g[j]*(w[t&r]-3)),0));
 if(R.length===4&&(w[R.reduce((a,b)=>a&b,8191)]+1)*f>54)continue;
 const qs=[w[R[0]&R[1]],w[R[0]&R[2]],w[R[1]&R[2]]], key=qs.join(",");
 if(!cache.has(key))cache.set(key,graphCases.map(({model,graph,E})=>({graph,E,types:patterns(model,qs)})));
 const relation=R.length===4?[[0,1,2,3],[0,2,1,3],[0,3,1,2]].find(([a,b,c,d])=>
  (R[a]&R[b])===(R[c]&R[d])&&(R[a]|R[b])===(R[c]|R[d])):null;
 for(const {graph,E,types} of cache.get(key)){
  const eta=Math.min(11,f-2*E), need=33-2*f+2*E;
  if(eta<2||types===null)continue;
  const allowed=types.flatMap(t=>{
   const m=t.trace;
   const candidates=R.length===3?[m]:Array.from({length:t.d===7?4:5},(_,j)=>[...m,j+3]).filter(p=>{
    const [a,b,c,d]=relation;return p[a]+p[b]===p[c]+p[d];
   });
   return candidates.map(p=>({...t,cost:p.map(x=>x-3)})).filter(p=>p.cost.every((x,j)=>x<=B[j]));
  });
  const low=Array.from({length:9},(_,i)=>3-(graph[i]?.reduce((a,b)=>a+b,0)||0));
  if(canAllocate(allowed,need,B,eta,low))survivors.push({R,g,f,E,graph,eta,need,B,allowed});
 }
}
return survivors;})());

}


[low2,low3,low4][Number(process.argv[2])-2]({log(x){console.log(JSON.stringify(x));}});

```

```js
function low2(console){
const results=(()=>{
const orders=n=>n<=1?[[0].slice(0,n)]:orders(n-1).flatMap(x=>Array.from({length:n},(_,i)=>[...x.slice(0,i),n-1,...x.slice(i)]));
function canonical(a) {
  const perms=orders(a.length);return perms.map(p=>p.map(i=>p.map(j=>a[i][j]).join('')).join('')).sort()[0];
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
    const len=Math.max(n,j+1);if(len>9)continue;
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

function det4([a,b,c,d], x,y,z,h,j,k){
 // Diagonal entries and the six upper-triangular entries in row order.
 return a*b*c*d-a*b*k*k-a*c*j*j-a*d*h*h-b*c*z*z-b*d*y*y-c*d*x*x
       +x*x*k*k+y*y*j*j+z*z*h*h
       +2n*(a*h*j*k+b*y*z*k+c*x*z*j+d*x*y*h-x*h*k*z-x*j*k*y-y*h*j*z);
}


const options=[3,4,5,6], result=[];
for(const [e,graph] of growGraphs(2).flat().entries()){
 const {F,units,norm,pair}=gram(graph,9), A=norm(F);
 const triples=[];
 for(let i=0;i<9;i++)for(let j=i+1;j<9;j++)for(let k=j+1;k<9;k++){
  const u=units[i],v=units[j],t=units[k], ds=[A,norm(u),norm(v),norm(t)];
  const P=[options.map(m=>pair(F,u,m)),options.map(m=>pair(F,v,m)),options.map(m=>pair(F,t,m))];
  const Q=[options.map(m=>pair(u,v,m)),options.map(m=>pair(u,t,m)),options.map(m=>pair(v,t,m))];
  const allowed=[];
  for(let a=0;a<4;a++)for(let b=0;b<4;b++)for(let c=0;c<4;c++){
    const cert=[];
    for(let d=0;d<4;d++)for(let f=0;f<4;f++)for(let g=0;g<4;g++)
      if(det4(ds,P[0][a],P[1][b],P[2][c],Q[0][d],Q[1][f],Q[2][g])===0n)cert.push([d+3,f+3,g+3]);
    if(cert.length)allowed.push([a+3,b+3,c+3,cert]);
  }
  triples.push({i,j,k,allowed});
 }
 result.push({e,graph,triples});
}
return result;})();
console.log(results.map(({e, graph, triples}) => [...new Set(triples.filter(({i,j,k})=>[i,j,k].every(v=>v>=graph.length)).map(x=>JSON.stringify(x.allowed)))]));

}

function low3(console){
console.log((()=>{
const orders=n=>n<=1?[[0].slice(0,n)]:orders(n-1).flatMap(x=>Array.from({length:n},(_,i)=>[...x.slice(0,i),n-1,...x.slice(i)]));
function canonical(a) {
  const perms=orders(a.length);return perms.map(p=>p.map(i=>p.map(j=>a[i][j]).join('')).join('')).sort()[0];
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
    const len=Math.max(n,j+1);if(len>9)continue;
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

const w=new Uint8Array(8192);for(let m=1;m<8192;m++)w[m]=w[m>>1]+(m&1);
function masks(counts,n){const R=Array(n).fill(0);let j=0;for(let p=0;p<counts.length;p++)for(let k=0;k<counts[p];k++,j++)for(let i=0;i<n;i++)if(p&(1<<i))R[i]|=1<<j;return R;}
function sizes(n,fn,v=[]){if(v.length===n){fn(v);return;}for(let x=1;x<=6;x++)sizes(n,fn,[...v,x]);}
function iterate(R,filter){
 sizes(R.length,g=>{
  if(!filter(g))return;
  const sum=g.reduce((a,b)=>a+b,0);
  if(sum<2)return;
  for(let i=0;i<R.length;i++){
   if(R.reduce((z,h,j)=>z+(i===j?0:g[j]*(w[h&R[i]]-3)),0)>27-4*g[i])return;
   for(let j=i+1;j<R.length;j++){
    const v=R[i]&R[j],S=g[i]+g[j];
    if(w[v]<3||!R.every(h=>h&v))return;
    const extra=R.reduce((t,h,k)=>t+((k===i||k===j)?0:(w[h&v]-1)*g[k]),0);
    if(w[v]*(21-S)-(40-S)-extra<0)return;
   }
  }
  const caps=Array.from({length:13},(_,i)=>21-R.reduce((s,h,j)=>s+((h&(1<<i))?g[j]:0),0));
  if(caps.some(x=>x<0))return;
  out.push({R,g,sum});
 });
}
const out=[];
for(let q=3;q<=6;q++)iterate(masks([q-1,7-q,7-q,q],2),g=>g[0]>=g[1]);
for(let q=3;q<=6;q++)for(let r=q;r<=6;r++)for(let s=r;s<=6;s++)for(let c=1;c<=q;c++){
 const Q=[13-(21-q-r-s+c),7-q-r+c,7-q-s+c,q-c,7-r-s+c,r-c,s-c,c]; if(Q.every(x=>x>=0))iterate(masks(Q,3),g=>q===r&&r===s?g[0]>=g[1]&&g[1]>=g[2]:true);
}
for(let a=1;a<=4;a++)for(let b=a;b<=4;b++){
 const c=7-a-b;if(c<3)continue;const Q=Array(16).fill(0);Q[0]=13-c-2*a-2*b;Q[15]=c;Q[3]=Q[12]=a;Q[5]=Q[10]=b; if(Q[0]>=0)iterate(masks(Q,4),g=>g[0]===Math.max(...g));
}

function det4([a,b,c,d], x,y,z,h,j,k){
 // Diagonal entries and the six upper-triangular entries in row order.
 return a*b*c*d-a*b*k*k-a*c*j*j-a*d*h*h-b*c*z*z-b*d*y*y-c*d*x*x
       +x*x*k*k+y*y*j*j+z*z*h*h
       +2n*(a*h*j*k+b*y*z*k+c*x*z*j+d*x*y*h-x*h*k*z-x*j*k*y-y*h*j*z);
}

const graphCases=growGraphs(0).flat().flatMap(g=>{
 const model=gram(g,9);return model?[{g,model,E:g.flat().reduce((a,b)=>a+b,0)/2}]:[];
});
const opinions=new Map();
const opts=(a,b)=>Array.from({length:Math.min(a.d,b.d)-2-Number(a.d===b.d)},(_,i)=>i+3);
function graph(model,q){
 const {F,lowCost,norm,pair}=model,A=norm(F),x=pair(F,F,q), types=[];
 for(const h of lowCost){
  const B=norm(h);
  for(const v of opts(F,h))for(const z of opts(F,h)){
   const a=pair(F,h,v), b=pair(F,h,z);
   if(A*A*B+2n*x*a*b-A*(a*a+b*b)-B*x*x>=0n)types.push({h,d:h.d,i:h.i,cost:[v-3,z-3],a,b,B});
  }
 }
 const edges=types.map(()=>[]);
 for(let i=0;i<types.length;i++)for(let j=i+1;j<types.length;j++){
  const a=types[i], b=types[j];
  if(opts(a.h,b.h).some(m=>det4([A,A,a.B,b.B],x,a.a,b.a,a.b,b.b,pair(a.h,b.h,m))===0n))
   edges[i].push(j);
 }
 return {types,edges};
}
let tested=0;const survive=[];
for(const {R,g,sum:f} of out.filter(x=>x.R.length===2&&x.sum===11&&w[x.R[0]&x.R[1]]===3)){
 const q=w[R[0]&R[1]], B=[27-4*g[0]-g[1]*(q-3),27-4*g[1]-g[0]*(q-3)];
 for(const [j,{g:shape,E,model}] of graphCases.entries()){
  for(let eta=2;eta<=11;eta++) { const need=33-2*f+2*E;
  if(eta<2)continue;
  const key=q+"/"+j;
  if(!opinions.has(key))opinions.set(key,graph(model,q));
  const {types,edges}=opinions.get(key);
  const coord=Array.from({length:9},(_,i)=>i>=11-eta?0:3-(shape[i]?.reduce((a,b)=>a+b,0)||0));
  function search(indices,need,B,surplus,sol=[]){
   if(need<=0){console.log(JSON.stringify({eta,sol,B}));return true;}
   if(indices.length===0)return false;
   const avail=new Set(indices.filter(i=>types[i].d===7).map(i=>types[i].i));
   if([...avail].reduce((a,i)=>a+coord[i],0)+(indices.some(i=>types[i].d===8)?surplus:0)<need)return false;
   for(let j=0;j<indices.length;j++){
    const id=indices[j], z=types[id], unit=z.d===7;
    const child=indices.slice(j+1).filter(i=>edges[id].includes(i));
    const max=Math.min(need,unit?coord[z.i]:surplus,...z.cost.map((c,i)=>c?Math.floor(B[i]/c):Infinity));
    for(let n=1;n<=max;n++){
     if(unit)coord[z.i]-=n;
     const yes=search(child,need-n,B.map((v,i)=>v-n*z.cost[i]),surplus-(unit?0:n),[...sol,{d:z.d,i:z.i,n,c:z.cost}]);
     if(unit)coord[z.i]+=n;
     if(yes)return true;
    }
   }
   return false;
  }
  tested++;
  if(search(types.map((_,j)=>j).filter(j=>types[j].cost.every((v,i)=>v<=B[i])),need,B,eta))survive.push({R,g,f,q,E,shape,eta}); }
 }
}
return {tested,survive};})());

}

low3(console);

```

```js
const fs=require('node:fs');
const sets=JSON.parse(fs.readFileSync('corank4.json','utf8'));
const left=[];
for(const p of sets)for(let eta=2;eta<=11;eta++){
 const types=p.allowed.filter(t=>t.d===8||t.i<11-eta);
 const coord=Array.from({length:9},(_,i)=>i>=11-eta?0:3);
 function go(i,need,B,eta,U){
  if(!need)return U;
  if(i===types.length)return false;
  const t=types[i],unit=t.d===7;
  const cap=Math.min(need,unit?coord[t.i]:Math.min(9,eta,...t.cost.map((q,k)=>Math.floor((21*(q+3)-40)/(q+2))-p.g[k])),...t.cost.map((v,k)=>v?Math.floor(B[k]/v):Infinity));
  for(let n=cap;n>=0;n--){
   if(unit)coord[t.i]-=n;
   const x=go(i+1,need-n,B.map((b,k)=>b-n*t.cost[k]),eta-(unit?0:n),n?[...U,{t,n}]:U);
   if(unit)coord[t.i]+=n;
   if(x)return x;
  }
  return false;
 }
 const possible=go(0,p.need,p.B,eta,[]);
 if(possible)left.push({...p,eta,possible});
}
console.log(JSON.stringify(left));

```

