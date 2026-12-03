const result=(()=>{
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

const graphs=growGraphs(8);
const det3=(a,b,c,x,y,z)=>a*b*c+2n*x*y*z-a*z*z-b*y*y-c*x*x;
const out={two:[],one:[],zero:[]};
function opts(a,b){return Array.from({length:Math.min(a.d,b.d)-2-Number(a.d===b.d)},(_,i)=>i+3);}
for(const [e,all] of graphs.entries())for(const g of all){
 if(g.length>10)continue;
 const model=gram(g,10);if(!model)continue;
 const {F,lowCost,norm,pair}=model, A=norm(F);
 // Two F supports.
 for(const x of lowCost){
  const B=norm(x);
  for(let q=3;q<=6;q++)for(const v of opts(F,x))for(const w of opts(F,x))if(v<=w&&
    det3(A,A,B,pair(F,F,q),pair(F,x,v),pair(F,x,w))===0n)
      out.two.push({e,g,i:x.i,d:x.d,q,v,w});
 }
 // One F support. g<=7 and eta>=4 imply at most three edge units.
 if(e<=6){
  for(let i=0;i<lowCost.length;i++)for(let j=i;j<lowCost.length;j++){
    const a=lowCost[i], b=lowCost[j], B=norm(a), C=norm(b);
    for(const v of opts(F,a))for(const w of opts(F,b))for(const q of opts(a,b)){
      if(det3(A,B,C,pair(F,a,v),pair(F,b,w),pair(a,b,q))===0n)
        out.one.push({e,g,i:a.i,j:b.i,d:[a.d,b.d],v,w,q});
    }
  }
 }
 // With no regular class, store necessary triples of distinct unit charges.
 if(e<=3){
   const units=lowCost.slice(0,10);
   for(let i=0;i<units.length;i++)for(let j=i+1;j<units.length;j++)for(let k=j+1;k<units.length;k++){
     const a=units[i],b=units[j],c=units[k];
     for(const q of opts(a,b))for(const r of opts(a,c))for(const s of opts(b,c))
       if(det3(norm(a),norm(b),norm(c),pair(a,b,q),pair(a,c,r),pair(b,c,s))===0n)
        out.zero.push({e,g,i,j,k,q,r,s});
   }
 }
}
const byOne=new Map(),byTwo=new Map();
for(const [list,map] of [[out.one,byOne],[out.two,byTwo]])for(const z of list){
 const key=JSON.stringify(z.g);
 if(!map.has(key))map.set(key,[]);
 map.get(key).push(z);
}
function capacity(types,need,regular,heavy,low,compatible){
 if(need<=0)return true;
 for(let j=0;j<types.length;j++){
  const t=types[j], unit=t.d===7, i=t.i;
  const max=Math.min(need,t.cap??Infinity,unit?low[i]:heavy,...t.cost.map((c,k)=>c===0?Infinity:Math.floor(regular[k]/c)));
  const next=types.slice(j+1).filter(r=>compatible(t,r));
  for(let n=1;n<=max;n++){
   if(unit)low[i]-=n;
   const yes=capacity(next,need-n,regular.map((r,k)=>r-n*t.cost[k]),heavy-(unit?0:n),low,compatible);
   if(unit)low[i]+=n;
   if(yes)return true;
  }
 }
 return false;
}
const one=[],two=[];
let selfPairs=0;
for(const shapes of byOne.values()){
 const {g,e}=shapes[0], edges=new Set(), types=new Map();
 for(const {d,i,j,v,w} of shapes){
  const key1=[d[0],i,v].join(","),key2=[d[1],j,w].join(",");
  if(key1===key2)selfPairs++;
  types.set(key1,{key:key1,d:d[0],i,cost:[v-3]});
  types.set(key2,{key:key2,d:d[1],i:j,cost:[w-3]});
  edges.add([key1,key2].sort().join("/"));
 }
 const low=Array.from({length:10},(_,i)=>3-(g[i]?.reduce((a,b)=>a+b,0)||0));
 for(let f=1;f<=6;f++){
  const eta=Math.min(14-g.length+Math.floor(e/3),10+f-2*e);
  if(eta>=2&&capacity([...types.values()],22-2*f+2*e,[26-4*f],eta,low,
    (a,b)=>edges.has([a.key,b.key].sort().join("/"))))one.push({g,e,f});
 }
}
for(const shapes of byTwo.values()){
 const {g,e}=shapes[0], low=Array.from({length:10},(_,i)=>3-(g[i]?.reduce((a,b)=>a+b,0)||0));
 for(let q=3;q<=6;q++){
  const model=gram(g,10),A=model.norm(model.F),B=model.pair(model.F,model.F,q), D=A*A-B*B;
  if(D<=0n)throw Error("Regular residuals do not span");
  const record=(d,i,v,w)=>{
    const t=model.lowCost.find(x=>x.d===d&&x.i===i);
    return {d,i,t,cost:[v-3,w-3],trace:[model.pair(model.F,t,v),model.pair(model.F,t,w)]};
  };
  function compatible(a,b){
    const [x,y]=a.trace,[z,w]=b.trace;
    const value=A*(x*z+y*w)-B*(x*w+y*z);
    return opts(a.t,b.t).some(m=>model.pair(a.t,b.t,m)*D===value);
  }
  const types=shapes.filter(x=>x.q===q).flatMap(({d,i,v,w})=>[
   record(d,i,v,w),...(v===w?[]:[record(d,i,w,v)])
  ]);
  for(let f=1;f<=6;f++)for(let b=f;b<=6;b++){
   const total=f+b, eta=Math.min(14-g.length+Math.floor(e/3),10+total-2*e);
   const caps=[26-4*f-b*(q-3),26-4*b-f*(q-3)];
   if(total>11||eta<4||caps.some(x=>x<0)||q*(20-total)<38-total)continue;
   const limit=types.map(t=>{
    const charges=t.cost[0]*f+t.cost[1]*b,d=t.d;
    const pairCap=t.cost.map((v,j)=>Math.floor((20*(v+3)-38)/(v+2))-(j===0?f:b));
    return {...t,cap:Math.min(...pairCap,Math.floor((d*19-111+d-3-charges)/(d-3)))};
   }).filter(t=>t.cap>0);
   if(capacity(limit,22-2*total+2*e,caps,eta,low,compatible))two.push({g,e,f,b,q,eta});
  }
 }
}
const noRegular=[];
for(let e=0;e<=3;e++)for(const g of graphs[e]){
 if(g.length>10||!gram(g,10))continue;
 const triples=new Set(out.zero.filter(x=>x.g===g).map(x=>[x.i,x.j,x.k].join(",")));
 const budget=Array.from({length:10},(_,i)=>3-(g[i]?.reduce((a,b)=>a+b,0)||0));
 function visit(I,pool,units){
  if(units>=12+4*e)return true;
  if(units+pool.reduce((a,j)=>a+budget[j],0)<12+4*e)return false;
  return pool.some((x,k)=>visit([...I,x],pool.slice(k+1).filter(y=>I.every(i=>triples.has([i,x,y].join(",")))),units+budget[x]));
 }
 if(visit([],budget.flatMap((b,i)=>b?[i]:[]),0))noRegular.push({g,e});
}
return {noRegular,onePatterns:out.one.length,twoPatterns:out.two.length,zero:out.zero,selfPairs,one,two};})();
console.log(JSON.stringify(result));
if(result.noRegular.length||result.one.length||result.two.length!==3)process.exitCode=1;

