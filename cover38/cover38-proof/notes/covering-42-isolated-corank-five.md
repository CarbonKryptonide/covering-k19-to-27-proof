# Regular supports in the isolated corank-five cases at 42 points

This note applies to the last two isolated profiles in ./covering-42-middle-parent.md. At η=0 all eight degree-six supports are independent and every pair meets in three. At η=1 there is one twin component and seven isolated lows. After keeping one twin representative there are again eight independent lows with mutual intersections three. The retained excess graph has E=0 in both.

Use the cost calculation in ./covering-42-low-coranks.md. At least 44−2f high points outside the regular set F have cost one, where f=|F|. At most η of these are degree-eight zero-excess points. Therefore at least 44−2f−η degree-seven points have exactly one low excess unit. For this note, call such a point a unit point. Its charged coordinate cannot be a twin row. Each isolated low supplies at most three unit points.

The exact residual Gram matrix can be scaled to small integers. For a regular representative the squared residual norm is 198, and for a unit point it is 184. The off-diagonal entry for actual intersection m between regulars is 63m−243. Between a regular and a unit it is 63m−240. Between two units it is 63m−236 if they charge different low rows and 63m−257 if they charge the same row. These follow from projection using 39I+3J on the eight selected lows and scaling the centered Gram by 63/13 after its initial factor of 13.

## At most four charged low coordinates

Take one unit representative per charged low coordinate and fix any regular support. The Gram of the regular and four distinct charge representatives has rank at most four, so its determinant is zero. Enumerating all integer intersections in 3–6 gives only the multisets (3,3,3,4), (3,3,4,6), (4,4,5,5), and (4,6,6,6) for the four intersections against that regular support. No five-element multiset in 3–6 has all its four-element submultisets in the list. Thus only four low coordinates can be charged. At most twelve unit points exist, so 44−2f−η≤12 forces f≥16 for η=0 or 1.

## At least four regular support classes

One or two regular support classes cannot have 16 points, since each class has size at most seven. Assume exactly three classes. Each pair of regular classes with combined size S and intersection q uses q blocks to cover all outside points. It must satisfy q(22−S)≥42−S. Each class has remaining excess budget 28−4g_i−Σ_{j≠i}g_j(q_ij−3). These screens leave 28 possible choices of class sizes and pair intersections after relabeling.

The three regular residual vectors are independent. Three distinct binary rows are affinely independent and form a non-obtuse triangle. If their residual affine plane contained zero, the point of the full support fibre nearest to zero would lie in that original affine plane, contradicting the triangle's norm lower bound 13/3. This proves independence. The complementary residual line after projecting onto the three regulars gives a two-row Gram equality for any two unit supports. Enumerate their individual intersections with regulars and their mutual intersection q in 3–6 using the three-by-three adjugate formula. A type records its three intersections and its charged coordinate. If two types coexist, their compatibility must pass that line Gram test. A type may occur up to the three-unit budget of its charge coordinate, thereby also allowing multiple actual masks of that type. Enforce the three regular class budgets and the count of 44−2f−η necessary unit points. Every one of the 28 class profiles fails for both η values.

These cuts reduce the remaining capacity search to f≥16, at least four distinct regular masks, and at most four charged low coordinates. They do not themselves exclude the remaining isolated profiles.

## Replays in Node.js


```js
const quadruples=(()=>{
const nums=[3,4,5,6], out=[];
const perms=(a)=>a.length===0?[[]]:a.flatMap((x,i)=>perms(a.slice(0,i).concat(a.slice(i+1))).map(v=>[x,...v]));
const detTerms=perms([0,1,2,3,4]).map(p=>[p,p.reduce((z,x,i)=>z+p.slice(i+1).filter(y=>y<x).length,0)%2?-1:1]);
function zero(a){
 let sum=0;
 for(const [[v,w,x,y,z],sgn] of detTerms)sum+=sgn*a[0][v]*a[1][w]*a[2][x]*a[3][y]*a[4][z];
 return sum===0;
}
const edges=[[1,2],[1,3],[1,4],[2,3],[2,4],[3,4]];
for(const a of nums)for(const b of nums)for(const c of nums)for(const d of nums){
 if(a>b||b>c||c>d)continue;
 const f=[a,b,c,d], M=Array.from({length:5},(_,i)=>Array.from({length:5},(_,j)=>i===j?(i===0?198:184):0));
 for(let i=1;i<=4;i++)M[0][i]=M[i][0]=63*f[i-1]-240;
 let total=0,example=null;
 function visit(i,p){
  if(i===6){if(zero(M)){total++;if(!example)example=p;}return;}
  const [x,y]=edges[i];
  for(const m of nums){M[x][y]=M[y][x]=63*m-236;visit(i+1,[...p,m]);}
 }
 visit(0,[]);
 if(total)out.push({f,total,example});
}
return out;
})();
console.log(quadruples);
const allowed=new Set(quadruples.map(o=>o.f.join(",")));
let possible=[[]];
for(let k=1;k<=5;k++){
 possible=possible.flatMap(L=>[3,4,5,6].filter(m=>!L.length||m>=L.at(-1)).map(m=>[...L,m]));
 possible=possible.filter(L=>{for(let a=0;a<k;a++)for(let b=a+1;b<k;b++)for(let c=b+1;c<k;c++)for(let d=c+1;d<k;d++)if(!allowed.has([L[a],L[b],L[c],L[d]].join(",")))return false;return true;});
}
console.log({possibleFive:possible});
```

```js
console.log((()=>{
const profiles=[];
for(let a=1;a<=7;a++)for(let b=1;b<=7;b++)for(let c=1;c<=7;c++){
 const g=[a,b,c],f=a+b+c;if(f<16)continue;
 for(let p=3;p<=6;p++)for(let q=p;q<=6;q++)for(let r=q;r<=6;r++){
  const A=[[7,p,q],[p,7,r],[q,r,7]];
  if(g.some((x,i)=>g.some((y,j)=>i<j&&A[i][j]*(22-x-y)<42-x-y)))continue;
  const cap=g.map((x,i)=>28-4*x-g.reduce((a,y,j)=>a+(i===j?0:y*(A[i][j]-3)),0));
  if(cap.some(x=>x<0))continue;
  profiles.push({g,f,q:[p,q,r],cap});
 }
}
const V=[3,4,5,6], output=[];
function algebra(q){
 const a=198,[b,c,d]=q.map(i=>63*i-243),D=a**3+2*b*c*d-a*(b*b+c*c+d*d);
 if(D<=0)throw Error("nonpositive principal determinant");
 const M=[[a*a-d*d,c*d-a*b,b*d-a*c],[c*d-a*b,a*a-c*c,b*c-a*d],[b*d-a*c,b*c-a*d,a*a-b*b]];
 const mv=x=>M.map(row=>row.reduce((a,v,i)=>a+v*x[i],0));
 const dot=(a,b)=>a.reduce((x,v,i)=>x+v*b[i],0);
 const types=[];
 for(const q of V)for(const r of V)for(const s of V){
  const v=[q,r,s].map(m=>63*m-240), test=184*D-dot(v,mv(v));
  if(test>=0)types.push({m:[q,r,s],v,adj:mv(v),test});
 }
 const compat=types.map((x)=>types.map(y=>[false,true].map(eq=>V.some(m=>{
  const value=(63*m-(eq?257:236))*D-dot(x.v,y.adj);
  return BigInt(value)**2n===BigInt(x.test)*BigInt(y.test);
 }))));
 return {types,compat};
}
const qs=new Map();
for(const z of profiles){
 const t=z.q.join(",");
 if(!qs.has(t))qs.set(t,algebra(z.q));
 const {types,compat}=qs.get(t);
 for(const eta of [0,1]){
  const need=44-2*z.f-eta;
  if(need<1)continue;
  const valid=types.flatMap(({m},id)=>m.every((v,i)=>v-3<=z.cap[i])?[id]:[]);
  const coord=Array(4).fill(3), masks=coord.flatMap((_,i)=> valid.map(id=>({i,id,c:types[id].m.map(m=>m-3)})));
  function search(A,need,B){
   if(need<=0)return true;
   const offsets=new Set(A.map(a=>a.i));if([...offsets].reduce((a,i)=>a+coord[i],0)<need)return false;
   for(let j=0;j<A.length;j++){
    const x=A[j], hi=Math.min(need,coord[x.i],...x.c.map((v,i)=>v?Math.floor(B[i]/v):Infinity));
    const sub=A.slice(j+1).filter(y=>compat[x.id][y.id][Number(x.i===y.i)]);
    for(let n=1;n<=hi;n++){
     coord[x.i]-=n;
     const ok=search(sub,need-n,B.map((b,i)=>b-n*x.c[i]));
     coord[x.i]+=n;
     if(ok)return true;
    }
   }
   return false;
  }
  if(search(masks,need,z.cap))output.push({...z,eta,need,valid});
 }
}
return {output,table:[...qs].map(([q,{types,compat}])=>[q,types.length,compat.flat(1).filter(a=>a[0]).length,compat.flat(1).filter(a=>a[1]).length])};
})());
```

