#!/usr/bin/env node
'use strict';
/*
C(46,24,3) = 14: a computer-assisted exclusion of 13 blocks.
Run with Node.js: node verify_cover_46.js. No external packages.
Exact enumerations may take several minutes. Arithmetic uses exact integers
(including BigInt for the Gram determinant tests). Not a Lean proof.
Gardiner's Propositions 10a and 11 provide the preliminary bounds 13≤C≤14:
https://github.com/renidrag/covering/blob/d9886e4709b3987974e6920d98cb4df5345ef922/coverings/2k-minus-c-k-3/proof.md
The 14-block construction is reused from there; this file excludes 13 blocks.
The result does not settle bibliographic priority.
*/
const assert=require('node:assert/strict');
function section(label, action, check){
 console.log('\n'+label);
 const logs=[];
 action({log(...args){
   logs.push(args);
   for(let x of args){
    if(typeof x==='string'&&x.startsWith('{'))x=JSON.parse(x);
    for(const k of ['survivors','exactSurvivors']) if(x&&k in Object(x)) assert.equal(x[k],0,label);
   }
   console.log(...args);
 }});
 if(check)check(logs);
}
/*
# Saturated 13-block case for C(46,24,3)

## Counting reduction

Assume 13 actual 24-point blocks, covering all triples of 46 points. Gardiner's point-link argument gives every point degree at least six. Fix a saturated pair e={x,y}, meaning exactly two blocks contain it. These two blocks must cover all points, so they meet in exactly e and have complementary 22-point sides X and Y. Among the 11 residual blocks, P has x only, Q has y only, and N has neither. Write p=|P|, q=|Q|, r=p+q, and s for the other saturated pairs crossing X and Y. We can exchange x,y so 4≤p≤q and r≤11.

Each cross saturated pair has one support in P and one in Q because the two supports cover the ground set and meet exactly in that pair. Their intersection identifies the pair, so s≤pq≤30. A P or Q block covers at most 132 cross pairs and an N block at most 144. Write D for the total loss from those maxima. Since cross pairs require at least 3·22²−s total incidences, D≤132−12r+s≤66. If one of x,y had another saturated partner, its residual supporting block would cover 22 cross pairs, losing 110. A saturated pair within one side would force an N block containing the pair and all 22 opposite points, covering 44 cross pairs and losing 100. Thus saturation is a matching and every other saturated pair crosses the split. No two of these other pairs share a supporting block, since with respect to either fixed pair the other pair crosses its two sides. Hence s≤p. For each supported cross pair, the two support blocks have Y traces summing to 23, because their union contains all 22 Y-points and they share exactly one Y-point.

## Trace profiles and low points

Set h_j=|B_j∩Y|−12 on the residual blocks. Then D sums h²+h on P and Q and h² on N. For the two supports of another saturated pair the deviations sum to −1. Permute paired P/Q labels together and unpaired labels within each group. The enumeration sorts within each of these sets. Every h_j lies in [−8,8] because the maximum budget 132−12r+s is at most 40. Write H=Σh_j. The total Y incidence over the residual blocks equals 132+H, and the X total equals 132−r−H. Each 22-point side consists of points of residual degree at least five, with precisely the original degree-six points having five. Thus X has at least max(0,r+H) low points, and Y has at least max(0,−H). Overall there are at least ten low points by counting the total 13·24 incidences. Exactly the endpoints with p=4 and q=4 are low.

A residual low support has five columns including at least two of each of P and Q, since neither original endpoint has another saturated partner. For each of the s paired columns it uses at least one. Use of both marks its own pair and occurs at most once per side. On X, summing h over the support gives at least six for an unmatched point and five for a matched point, because the relevant sum of opposite-side incidences is at least 66 or 65. For Y apply the same inequalities to opposite deviations −1−h in P and Q, and −h in N. A repeated support is possible at most twice and only if unmatched with no endpoint excess. Two copies already cost three pair excess, the entire budget for an unmatched low, because both occur in the same original block and the same five residual blocks.

The coarse screen checks whether enough support copies remain to supply the two side minima. When needed for r≤9, the variance test and support selection apply independently to each side. For a selected set of m low points there are P/Q excess totals e_P,e_Q, with e_P+e_Q≤m. The column loads w have group totals (2m+e_P,2m+e_Q,m−e_P−e_Q). If at most z=min(m,s,number of candidate matched supports) selected points are matched, then ||w||²≤2m²+6m−e_P−e_Q+z, because distinct selected points have residual pair multiplicity at least two and ordered excess at most 3m+z−e_P−e_Q. The sum of opposite deviations weighted by w must be at least 6m−z. Cauchy–Schwarz after subtracting group means tests these two bounds with integer arithmetic. Both sides must pass. The remaining search enforces the per-point and endpoint excess budgets, residual capacities, uniqueness for matched points on one side, and enough shared traces on the opposite side for each low pair. That opposite-side threshold is 22, since their original support block contains no opposite-side points. The search only uses necessary conditions.

## Output

All 7,583,875 trace profiles fail, counting symmetries as described. Profile totals for (p,q)=(4,4),(4,5),(4,6),(5,5),(4,7),(5,6) were 6,211,695, 1,189,670, 83,714, 97,434, 568 and 794. All profiles with r≥10 and the (4,5,s=4) group fail the coarse count alone. The other groups also give zero after the variance and support checks. This rules out a 13-block cover with any saturated pair. The nonsaturated branch requires independent exclusions.

[Gardiner's full proof, including the point-link floor and supporting-block setup](https://github.com/renidrag/covering/blob/main/coverings/2k-minus-c-k-3/proof.md)

## Replay in Node.js


*/

section("Saturated trace exclusion", console=>{
function screen(p,q,s){
 const r=p+q, n=11-r, d=Array(11).fill(0), all=(1<<11)-1;
 const P=(1<<p)-1,Q=((1<<q)-1)<<p;
 const w=new Uint8Array(2048); for(let m=1;m<=all;m++)w[m]=w[m>>1]+(m&1);
 const slots=Array.from({length:s},(_,i)=>(1<<i)|(1<<(p+i)));
 const masks=[];
 for(let m=1;m<=all;m++){
   if(w[m]!==5 || w[m&P]<2 || w[m&Q]<2) continue;
   const intersections=slots.map(x=>w[m&x]);
   if(intersections.includes(0)||intersections.filter(x=>x===2).length>1)continue;
   const matched=intersections.indexOf(2);
   const cap=matched===-1 ? 2-(w[m&P]-2)-(w[m&Q]-2) : 1;
   masks.push({m,matched,counts:Array.from({length:11},(_,j)=>j).filter(j=>m&(1<<j)), cap, pq:w[m&(P|Q)]});
 }
 const groups=[Array.from({length:p-s},(_,i)=>s+i),Array.from({length:q-s},(_,i)=>p+s+i),Array.from({length:n},(_,i)=>r+i)];
 let profiles=0,survivors=0,max=0;
 const examples=[];
 
 function feasible(netSide,minimum,pool){
   if(minimum<=0)return true;
   const traces=d.map((h,i)=>netSide?12+h:12-h-Number(i<r));
   const capacities=traces.map((a,i)=>(i<r?23:24)-a);
   const groupSizes=[p,q,n], groupTotals=[0,0,0];
   for(let j=0;j<11;j++)groupTotals[j<p?0:j<r?1:2]+=traces[j]-12;
   const scale=p*q*n, budgetP=23*(p+2)-134, budgetQ=23*(q+2)-134;
   const spread=scale*traces.reduce((a,v)=>a+(v-12)**2,0)
     -groupTotals.reduce((a,v,g)=>a+scale/groupSizes[g]*v*v,0);
   const mates=Math.min(minimum,s,pool.filter(z=>z.matched>=0).length);
   let spreadOK=false;
   for(let ep=0;ep<=Math.min(budgetP,minimum);ep++)for(let eq=0;eq<=Math.min(budgetQ,minimum-ep);eq++){
     const cols=[2*minimum+ep,2*minimum+eq,minimum-ep-eq];
     const norm=scale*(2*minimum*minimum+6*minimum-ep-eq+mates)
       -cols.reduce((a,v,g)=>a+scale/groupSizes[g]*v*v,0);
     const gap=scale*(6*minimum-mates)
       -cols.reduce((a,v,g)=>a+scale/groupSizes[g]*v*groupTotals[g],0);
     if(norm>=0&&(gap<=0||gap*gap<=norm*spread)){spreadOK=true;break;}
   }
   if(!spreadOK)return false;
   const exhaust=(candidates,used,left,pBudget,qBudget,mateMask)=>{
     if(left<=0)return true;
     if(candidates.reduce((a,z)=>a+z.cap,0)<left)return false;
     for(let i=0;i<candidates.length;i++){
       const z=candidates[i], extraP=w[z.m&P]-2, extraQ=w[z.m&Q]-2;
       const bit=z.matched<0?0:1<<z.matched;
       if(extraP>pBudget||extraQ>qBudget||(bit&mateMask))continue;
       const ex=used.map(v=>w[v.row.m&z.m]-2);
       const cost=ex.reduce((a,e,j)=>a+e*used[j].copies,0);
       const budget=3+Number(bit!==0)-extraP-extraQ;
       if(cost>budget)continue;
       const remaining=candidates.slice(i+1).filter(v=>{
         const both=v.m&z.m;
         if(w[both]<2||v.matched===z.matched&&v.matched!==-1)return false;
         let hits=0;
         for(const j of z.counts)if((1<<j)&both)hits+=traces[j];
         return hits>=22;
       });
       for(let copies=1;copies<=z.cap;copies++){
         if(cost+3*(copies-1)>budget||copies*extraP>pBudget||copies*extraQ>qBudget||
           z.counts.some(j=>capacities[j]<copies)||ex.some((e,j)=>e*copies>used[j].left))continue;
         for(const j of z.counts)capacities[j]-=copies;
         const ok=exhaust(remaining,[...used.map((v,j)=>({...v,left:v.left-copies*ex[j]})),
           {row:z,copies,left:budget-cost-3*(copies-1)}],left-copies,pBudget-copies*extraP,qBudget-copies*extraQ,mateMask|bit);
         for(const j of z.counts)capacities[j]+=copies;
         if(ok)return true;
       }
     }
     return false;
   };
   return exhaust(pool,[],minimum,p===4?4:23*(p+2)-134,q===4?4:23*(q+2)-134,0);
 }

 function test(H){
   profiles++;
   let a=0,b=0, ax=0,by=0; const poolA=[],poolB=[];
   for(const z of masks){
     const c=z.counts;
     const net=d[c[0]]+d[c[1]]+d[c[2]]+d[c[3]]+d[c[4]];
     const left=-net-z.pq;
     const goal=z.matched===-1?6:5;
     if(net>=goal){poolA.push(z);if(z.matched<0)a+=z.cap;else ax|=1<<z.matched;}
     if(left>=goal){poolB.push(z);if(z.matched<0)b+=z.cap;else by|=1<<z.matched;}
   }
   a+=w[ax]; b+=w[by];
   if(a<r+H||b<-H) return;
   max=Math.max(max,a+b);
   if(a+b>=10-Number(p===4)-Number(q===4)){
     if(!feasible(true,r+H,poolA)||!feasible(false,-H,poolB))return;
     survivors++;
     if(examples.length<2) examples.push({a,b,H,d:[...d]});
   }
 }
 function unpaired(g,i,lo,budget,H){
   if(g===3){test(H);return;}
   if(i===groups[g].length){unpaired(g+1,0,-8,budget,H);return;}
   for(let a=lo;a<=8;a++){
     const cost=a*a+(g===2?0:a);
     if(cost>budget)continue;
     d[groups[g][i]]=a;unpaired(g,i+1,a,budget-cost,H+a);
   }
 }
 function paired(i,lo,budget,H){
   if(i===s){unpaired(0,0,-8,budget,H);return;}
   for(let a=lo;a<=8;a++){
     const b=-1-a,cost=a*a+a+b*b+b;
     if(cost>budget)continue;
     d[i]=a;d[p+i]=b;paired(i+1,a,budget-cost,H-1);
   }
 }
 paired(0,-8,132-12*r+s,0);
 return {p,q,s,profiles,survivors,max,examples};
}
for(const [p,q] of [[4,4],[4,5],[4,6],[5,5],[4,7],[5,6]]){
 for(let s=0;s<=p;s++) console.log(JSON.stringify(screen(p,q,s)));
}

},logs=>assert.equal(logs.reduce((n,r)=>n+JSON.parse(r[0]).profiles,0),7583875));
/*
# Nonsaturated 13-block case for C(46,24,3)

These arguments exclude low coranks one, two, three and eight. At corank four the regular high points must have a common block. The rest of the file excludes coranks four with a common block and five through seven.

## Setup and the geometry of regular high supports

Assume 13 actual 24-point blocks cover all triples of 46 points and every pair occurs at least three times. Write ℓ=10+η for the degree-six points and η for total high degree above seven. Let u be 13 minus the rank of the low incidence matrix. Let p count low points with positive excess against the high points. Gardiner's centered Gram calculation gives p+2u+η≤16, u≥1, and |F|≥6u−12+η for the set F of degree-seven points meeting every low point exactly three times. The high degree-seven count is at least 36−2η. A degree-seven support class has at most seven points, since a representative has total pair excess 26, and each other copy costs four.

Write E for the weighted low-low excess graph with zero diagonal. The centered Gram of the low rows is 3I+E+(3/13)J. The signless kernel identity from Gardiner counts exactly ℓ−(13−u) zero-deficit connected bipartite components, each with equal numbers of vertices in its two parts and every vertex weighted degree three. A two-point component is a twin pair. Selecting one representative of every twin removes one duplicate row. In any larger component, remove one row to obtain independent rows since its unique relation has coefficient +1 or −1 at every vertex. Independent selected rows have an uncentered-excess matrix A=3I+E' positive definite. If y₀ is the vector with every entry −3/13, a regular high row has projection squared norm y₀ᵀ(A+(3/13)J)⁻¹y₀<3/13 by the rank-one inverse formula. The affine fibre of its actual degree-seven supports has dimension u−1 and closest point to the origin of squared norm strictly below 4, adding the constant-vector contribution 49/13.

Two distinct degree-seven binary supports meeting in at least three have midpoint norm squared at least five. The midpoint is closest to zero in their affine line because the supports have equal norm. This gives at most one support at u=2. At u=3, three affinely independent binary rows form a non-obtuse triangle, because the coordinate contributions to each vertex's angle dot product are nonnegative. Their circumcenter lies in their convex hull and is the closest point to zero in their affine plane. For convex coefficients λ_i its squared norm is at least 3+4Σλ_i²≥13/3, so three independent regular high rows are impossible. A line in the binary cube has at most two members, hence F has at most two support classes. At u=4 the earlier four-column norm argument in the corresponding earlier argument remains valid and forces a common block.

## Corank one

The regular high fibre is a point of squared norm below four, whereas a degree-seven binary support has norm squared seven. Hence F is empty. Rank twelve forces η≥2. Every degree-seven high then costs at least one unit of low-to-high excess, so 36−2η≤3p≤42−3η and η≤6. The ordered low-low excess is at most 5η−6. The η−2 zero-deficit components contribute at least 6(η−2) to this ordered total. Therefore all are twins, since a larger component adds at least six whereas the slack is 6−η≤4. After taking one representative per twin, the remaining low excess graph has at most two weighted edges in total. Hence A≥I by diagonal dominance. Any degree-seven point with precisely one excess unit against lows has centered dot vector y=y₀+e_i, and yᵀ(A+(3/13)J)⁻¹y≤||y||²=12·9/169−6/13+1<42/13. The centered low rows span the sum-zero hyperplane, so its true centered norm is 42/13. No such unit-excess point exists. The high points would consequently require at least 2(36−2η)>42−3η excess units for 2≤η≤6, a contradiction.

## Corank two

Rank eleven forces η≥1. There is one regular support with g between η and seven. The ordered low-low excess is at most 5η−6+g. The η−1 kernel components contribute at least 6(η−1). The resulting slack g−η is at most six. Equality at six requires η=1 and hence there are no components. All kernel components are therefore twins. After removing a copy of each twin, the graph among the eleven selected rows has at most three weighted excess units, with no weight-three edge since that would be a twin pair. Up to relabeling there are twelve profiles, listed in the replay. A unit-excess high has at most one excess with the selected rows and in fact exactly one, since a twin pair cannot carry a single unit in the full low set. Two high rows have collinear orthogonal residuals in the sum-zero space. Their two-by-two Gram determinant must vanish. The replay finds no integer pair intersection in 3–6 between the regular row and a unit-excess row. But at least 2(36−2η−g)−3p≥36−η−2g≥15 such points are required. Contradiction.

## Corank three

There are one or two regular support classes, with total g≥6+η. Two size-seven classes would have to intersect in exactly three blocks because each copy has only two units of outgoing excess. Their union across those three blocks would then have size at most 72−2·14=44, although the blocks must cover all 46 points by triple coverage of the fixed pair. Thus g≤13 and η≤7. The ordered low-low excess is at most 5η−6+g. The η kernel components consume at least 6η, leaving slack g−6−η≤7. With one regular support, g≤7, so the slack is at most one, all components are twins, and the selected low rows have no nonzero excess edges. With two supports, if all components are twins the selected graph has at most three weighted edges. A larger component could occur only at η=1, g=13. In that boundary case it has four vertices, consumes the full slack of six, and has alternating edge weights one and two on its cycle. Removing one row leaves two adjacent edges of weights one and two, already one of the profiles in the replay. In any case at least 2(36−2η−g)−3p≥42−η−2g≥9 unit-excess degree-seven points are necessary.

The residual orthogonal space has dimension two. With one regular support the three-by-three residual Gram of that row and any two distinct unit-excess supports must have determinant zero. The replay finds no such triple, even allowing both unit supports to use the same excess coordinate. A single degree-seven support class cannot contain more than seven points. With two regular supports, the same determinant for both regular rows and a unit-excess row allows only intersections (4,6,6). Each unit-excess point would then cost three excess units against any regular point. Nine such points exceed the total budget 26 of any regular point. This excludes both cases.

## Corank eight

The rank bound gives η=p=0, ℓ=10, and rank five, so the five zero-deficit components are all twins. Each has a degree-six support meeting the other four in precisely three. All 36 high points are regular with degree seven, hence at least six distinct supports and at least one high in every block. The adapted high-mask enumeration chooses the five low supports up to permutations of labels not already distinguished by the previous support choices. It then enumerates all distinct compatible high supports and positive class multiplicities of at most seven. It checks each block's exact capacity after the ten lows. The replay reports 239 low leaves, 6,201,695 high families, 525,033 exact capacity checks and no survivors.

[Gardiner's rank and support bounds](https://github.com/renidrag/covering/blob/main/coverings/2k-minus-c-k-3/proof.md#76-the-nonsaturated-thirteen-block-case)

## Replays in Node.js

Each of these independent scripts prints its output. The projection scripts work with the Gram and dot products multiplied by 13. With D=det(G), the determinant of the bordered matrix is −D times the relevant inner product under G⁻¹. Multiplying each residual Gram entry by D gives integer arithmetic.

### Corank two


*/

section("Rank 11: regular and unit-excess projection", console=>{
console.log((() => {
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
const profiles=[
 [], [[0,1,1]], [[0,1,2]], [[0,1,1],[2,3,1]], [[0,1,1],[1,2,1]],
 [[0,1,2],[2,3,1]], [[0,1,2],[1,2,1]], [[0,1,1],[2,3,1],[4,5,1]],
 [[0,1,1],[1,2,1],[3,4,1]], [[0,1,1],[1,2,1],[0,2,1]],
 [[0,1,1],[0,2,1],[0,3,1]], [[0,1,1],[1,2,1],[2,3,1]],
];
const result=[];
for(const edges of profiles){
 const G=Array.from({length:11},(_,i)=>Array.from({length:11},(_,j)=>i===j?42:3));
 for(const [i,j,w] of edges){G[i][j]+=13*w;G[j][i]+=13*w;}
 const D=determinant(G);
 if(D<=0n)throw new Error("low Gram must be positive definite");
 const A=Array(11).fill(-3);
 const adj=(a,b)=>-determinant([...G.map((r,i)=>[...r,b[i]]),[...a,0]]);
 const R=42n*D-adj(A,A);
 const have=[];
 for(let i=0;i<11;i++){
   const B=[...A];B[i]+=13;
   const offset=49n*D+adj(A,B);
   const rhs=R*(42n*D-adj(B,B));
   for(let m=3;m<=6;m++)if((BigInt(m*13)*D-offset)**2n===rhs)have.push([i,m]);
 }
 result.push({edges,have});
}
return result;
})());

});

section("Rank 10: one regular support", console=>{
console.log((() => {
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

const G=Array.from({length:10},(_,i)=>Array.from({length:10},(_,j)=>i===j?42:3));
const D=determinant(G), A=Array(10).fill(-3), B=[...A], C=[...A];
B[0]+=13;C[1]+=13;
const adj=(a,b)=>-determinant([...G.map((r,i)=>[...r,b[i]]),[...a,0]]);
const a=42n*D-adj(A,A), b=42n*D-adj(B,B), b0=49n*D+adj(A,B);
const out=[];
for(const same of [true,false]){
const c0=49n*D+adj(B,same?B:C);
 for(let m1=3;m1<=6;m1++)for(let m2=m1;m2<=6;m2++)for(let overlap=3;overlap<=6;overlap++){
  const x=BigInt(13*m1)*D-b0,y=BigInt(13*m2)*D-b0,z=BigInt(13*overlap)*D-c0;
  if(a*b*b+2n*x*y*z-a*z*z-b*x*x-b*y*y===0n)out.push({same,m1,m2,overlap});
 }
}
return out;
})());

});

section("Rank 10: two regular supports", console=>{
console.log((() => {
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
const profiles=[
 [], [[0,1,1]], [[0,1,2]], [[0,1,1],[2,3,1]], [[0,1,1],[1,2,1]],
 [[0,1,2],[2,3,1]], [[0,1,2],[1,2,1]], [[0,1,1],[2,3,1],[4,5,1]],
 [[0,1,1],[1,2,1],[3,4,1]], [[0,1,1],[1,2,1],[0,2,1]],
 [[0,1,1],[0,2,1],[0,3,1]], [[0,1,1],[1,2,1],[2,3,1]],
];

const result=[];
for(const edges of profiles){
 const G=Array.from({length:10},(_,i)=>Array.from({length:10},(_,j)=>i===j?42:3));
 for(const [i,j,w] of edges){G[i][j]+=13*w;G[j][i]+=13*w;}
 const D=determinant(G);
 if(D<=0n)throw new Error("low Gram must be positive definite");
 const A=Array(10).fill(-3);
 const adj=(a,b)=>-determinant([...G.map((r,i)=>[...r,b[i]]),[...a,0]]);
 const aa=adj(A,A), R=42n*D-aa;
 const have=new Map();
 for(let i=0;i<10;i++){
   const B=[...A];B[i]+=13;
   const ab=adj(A,B), S=42n*D-adj(B,B);
   for(let q=3;q<=6;q++)for(let m1=3;m1<=6;m1++)for(let m2=m1;m2<=6;m2++){
     const x=BigInt(13*q-49)*D-aa;
     const y=BigInt(13*m1-49)*D-ab;
     const z=BigInt(13*m2-49)*D-ab;
     if(R*R*S+2n*x*y*z-R*(z*z+y*y)-S*x*x===0n){
        const key=[q,m1,m2].join(",");if(!have.has(key))have.set(key,[]);have.get(key).push(i);
     }
   }
 }
 result.push({edges,have:[...have]});
}
return result;
})());

});

section("Rank 5: exact support capacities", console=>{
console.log((() => {

const FULL = (1 << 13) - 1;
const size = Array.from({length: FULL + 1}, (_, mask) => {
  let count = 0;
  while (mask) {
    mask &= mask - 1;
    count++;
  }
  return count;
});
const masksOf = n => size.flatMap((weight, mask) => weight === n ? [mask] : []);
const six = masksOf(6), seven = masksOf(7), eight = masksOf(8);


function check(surplus,excess) {
const singletonStart = 5;
const larger = Array.from({length:surplus},(_,i)=>masksOf(8+i)).flat();
const columns = Array.from({length:13},(_,i)=>1<<i);
let leaves=0, candidates=0, coarse=0, profiles=0, survivors=0;
function compatible(a,b,low,chosen) {
  return size[a&b]>=3 && low.every(r=>r&a&b) && chosen.every(r=>r&a&b);
}
function fits(chosen,low,exceptional) {
  const left=columns.map(bit=>24-low.reduce((n,r,i)=>n+((r&bit)?(i>=singletonStart?1:2):0),0)-
    exceptional.filter(r=>r&bit).length);
  const coverage=chosen.map((_,i)=>columns.map(bit=>chosen.slice(i+1).filter(x=>x&bit).length));
  const singletons=low.slice(singletonStart);
  const budget=singletons.map(s=>3-excess-exceptional.reduce((n,r)=>n+size[r&s]-3,0));
  function visit(i,balance) {
    if(balance.some(n=>n<0))return false;
    if(i===chosen.length)return balance.every(n=>n===0)&&left.every(x=>x===0);
    let lo=1,hi=7;
    for(let j=0;j<13;j++){
      const count=coverage[i][j];
      if(chosen[i]&columns[j]){
        lo=Math.max(lo,left[j]-7*count);
        hi=Math.min(hi,left[j]-count);
      }else if(left[j]<count||left[j]>7*count)return false;
    }
    for(let q=lo;q<=hi;q++){
      for(let j=0;j<13;j++)if(chosen[i]&columns[j])left[j]-=q;
      const ok=visit(i+1,balance.map((n,j)=>n-q*(size[chosen[i]&singletons[j]]-3)));
      for(let j=0;j<13;j++)if(chosen[i]&columns[j])left[j]+=q;
      if(ok)return true;
    }
    return false;
  }
  return visit(0,budget);
}
function completeHigh(chosen,low,available,larger){
  if(chosen.length+available.length<6||low.slice(singletonStart).some(s=>chosen.reduce((n,r)=>n+size[r&s]-3,0)>3-excess))return;
  if(chosen.length>=6){
    candidates++;
    if(columns.every(bit=>low.reduce((n,r,i)=>n+((r&bit)?(i>=singletonStart?1:2):0),0)+
        7*chosen.filter(r=>r&bit).length+surplus>=24)){
      coarse++;
      function exceptions(selection,pool,remaining) {
        if(remaining===0){
          profiles++;
          if(fits(chosen,low,selection)){survivors++; if(survivors===1) console.log({chosen,low,selection});}
          return;
        }
        for(let i=0;i<pool.length;i++){
          const a=pool[i], excess=size[a]-7;
          if(excess>remaining)continue;
          const next=pool.slice(i).filter(b=>compatible(a,b,low,[...chosen,...selection]));
          exceptions([...selection,a],next,remaining-excess);
        }
      }
      exceptions([],larger,surplus);
    }
  }
  for(let i=0;i<available.length;i++){
    const a=available[i];
    const next=available.slice(i+1).filter(b=>compatible(a,b,low,chosen));
    const ample=larger.filter(b=>compatible(a,b,low,chosen));
    if(surplus>0&&!ample.length)continue;
    completeHigh([...chosen,a],low,next,ample);
  }
}
function addLow(low,groups,available,high,large){
  if(low.length===5){leaves++;completeHigh([],low,high,large);return;}
  for(const x of available){
    if(groups.some(g=>{const no=g&~x,yes=g&x;return no&&yes>=2*(no&-no);}))continue;
    const filter=h=>(low.length>=singletonStart?size[x&h]>=3:size[x&h]===3)&&low.every(r=>r&x&h);
    const nextHigh=high.filter(filter);
    if(nextHigh.length<6||nextHigh.reduce((a,b)=>a|b,0)!==FULL)continue;
    const ample=large.filter(filter);
    if(surplus>0&&!ample.length)continue;
    const next=available.filter(y=>size[y&x]===3+(low.length===5?excess:0)&&low.every(z=>z&x&y));
    if(next.length<4-low.length)continue;
    addLow([...low,x],groups.flatMap(g=>[g&x,g&~x].filter(Boolean)),next,nextHigh,ample);
  }
}
addLow([],[FULL],six,seven,larger);
return {surplus,excess,leaves,candidates,coarse,profiles,survivors};
}
return check(0,0);




})());

});
/*
# Nonsaturated C(46,24,3), corank four with shared block

Use the rank notation in the general setup and notation above. Let f=|F|≥12+η. At corank four the norm argument excludes no shared block. One common column cuts the regular-support affine dimension to at most two by the independent-column argument from the 48-point verifier. Thus there are from two to four support classes (a degree-seven class cap is 7). In the case of four supports, injectively project onto two coordinates separating the rows. All four Boolean combinations occur; every other column is an affine binary function on them, hence constant, axis, or complement. Equal degree-seven weights imply equal multiplicities a,b for each coordinate and its complement. The common count c=7−a−b is at least three by the smallest pair multiplicity, and the all-zero count is c−1. A low row meets each regular support in three, so its mean intersection is (6+C−Z)/2=3, where C,Z count its common and all-zero incidences. Thus C=Z for each low. A degree-d nonregular high meets each regular support in at least three, so Z−C≤d−6. Summing over nonregular highs permits at most (36−η−f)+η=36−f excess zero incidences. Exact column capacity requires Z−C = 24(c−1)−(24−f)c=cf−24. Therefore (c+1)f≤60. This gives a safe prune used in the square profiles.

For two or three supports enumerate appropriate Venn counts using pair intersections q,r,s (sort the pair intersections in the triangle by relabeling the classes) and triple intersection c≥1. The code includes all positive class multiplicities at most seven. Four supports use the square counts at all a≤b with a,b≥1 and c≥3, and interchange signs so class zero has maximum size. All masks and capacities are invariant under simultaneous permuting columns. Profiles check every pair's multiplicity >=3, coverage of every other F class by its common blocks, and size bounds. Each regular point in class i has outgoing excess at most B_i=30−4g_i−Σ_{j≠i} g_j(μ_ij−3), after spending its within-F excess. A pair of distinct F classes with total size S and common mask I needs each other point to occur at least once on I. Summing block capacities gives the bound |I|(24−S)−(46−S) on total extra multiplicity beyond one; subtract what other F classes already use.

The low set has L=10+η, rank 9, hence η+1 kernel components. Remove one row from each component, leaving nine independent distinct degree-six masks. Each removal removes exactly three units of unordered low edge excess, because they lie in disjoint components and have weighted degree three. If E is the unordered excess among the nine selected rows then the aggregate low-to-high deficit is exactly 3L−2(E+3(η+1))=24−3η−2E. Since at least 36−2η−f ordinary highs are nonregular, E≤floor((f−12−η)/2)≤floor((f−12)/2). At least 2(36−2η−f)−(24−3η−2E)=48−η−2f+2E ordinary highs have precisely one low excess. This requires at least 48−(f−12)−2f+2E since η≤f−12. A unit-excess high's exceptional low cannot belong to a zero-deficit component, so is among the nine retained masks, and exactly one of their intersections is four, the rest three. At most three copies can realize any such mask, by the budget of its charged low. It must also meet each F support in at least three and meet every pair of F supports in a shared coordinate; its multiplicity is further capped by each B_i if its excess with F_i is positive. Test the unit allowance after each low prefix and at completion by per-low budget (remaining excess bounded by 3 minus incident excess among retained rows) and by the individual class budgets. Lower bounds and all omissions are relaxations.
 
The code below inventories 4 two-class, 927 three-class and 85 four-class profiles passing the first relaxed checks, then examines every vector list up to column permutations preserving all already known supports. It remains valid when no exact full incidence family ever appears because only an upper bound on how many unit highs can coexist is used. All 1,016 profiles were excluded.
 

*/

section("Rank 9: regular classes with shared block", console=>{
const w=new Uint8Array(8192);for(let m=1;m<8192;m++)w[m]=w[m>>1]+(m&1);
function masks(counts,n){const R=Array(n).fill(0);let j=0;for(let p=0;p<counts.length;p++)for(let k=0;k<counts[p];k++,j++)for(let i=0;i<n;i++)if(p&(1<<i))R[i]|=1<<j;return R;}
function sizes(n,fn,v=[]){if(v.length===n){fn(v);return;}for(let x=1;x<=7;x++)sizes(n,fn,[...v,x]);}
function iterate(R,filter){
 sizes(R.length,g=>{
  if(!filter(g))return;
  const sum=g.reduce((a,b)=>a+b,0);
  if(sum<12)return;
  for(let i=0;i<R.length;i++){
   if(R.reduce((z,h,j)=>z+(i===j?0:g[j]*(w[h&R[i]]-3)),0)>30-4*g[i])return;
   for(let j=i+1;j<R.length;j++){
    const v=R[i]&R[j],S=g[i]+g[j];
    if(w[v]<3||!R.every(h=>h&v))return;
    const extra=R.reduce((t,h,k)=>t+((k===i||k===j)?0:(w[h&v]-1)*g[k]),0);
    if(w[v]*(24-S)-(46-S)-extra<0)return;
   }
  }
  const caps=Array.from({length:13},(_,i)=>24-R.reduce((s,h,j)=>s+((h&(1<<i))?g[j]:0),0));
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

const six=[];for(let m=0;m<8192;m++)if(w[m]===6)six.push(m);
const cols=Array.from({length:13},(_,i)=>1<<i);
function screen({R,g,sum}){
 const zero=cols.filter(b=>R.every(h=>!(h&b))).reduce((a,b)=>a|b,0), common=R.reduce((a,b)=>a&b,8191);
 if(R.length===4&&(w[common]+1)*sum>60)return false;
 const pair=[];
 for(let i=0;i<R.length;i++)for(let j=i+1;j<R.length;j++){
  const v=R[i]&R[j],S=g[i]+g[j];
  const residual=w[v]*(24-S)-(46-S)-R.reduce((t,h,k)=>t+((k===i||k===j)?0:(w[h&v]-1)*g[k]),0);
  pair.push([v,residual]);
 }
 const grouped=Array.from({length:1<<R.length},()=>0);
 for(const b of cols){const v=R.reduce((s,h,i)=>s+((h&b)?1<<i:0),0);grouped[v]|=b;}
 const allowed=six.filter(m=>R.every(h=>w[m&h]===3)&&pair.every(([b,c])=>w[m&b]>=1&&w[m&b]<=c+1));
 const outgoing=R.map((r,i)=>30-4*g[i]-R.reduce((s,h,j)=>s+(i===j?0:g[j]*(w[h&r]-3)),0));
 const cost=h=>R.map(r=>w[h&r]-3);
 const hc=Array.from({length:8192},(_,h)=>w[h]===7&&!R.includes(h)&&pair.every(([v])=>h&v)
  ? Math.max(0,Math.min(3,...cost(h).map((d,i)=>d<0?0:d===0?3:Math.floor(outgoing[i]/d)))):0);
 const high=hc.flatMap((x,h)=>x?[h]:[]), req=48-(sum-12)-2*sum;
 const hBound=H=>H.reduce((s,h)=>s+hc[h],0);
 const budget=Math.floor((sum-12)/2);
 const loc=new Uint8Array(8192);for(const m of allowed)loc[m]=1;
 let calls=0;
 function pick(L,A,G,remaining,dup,H){
  if(hBound(H)<req)return null;
  if(L.length===9){
   const byLow=L.map(()=>0);
   H=H.filter(h=>L.reduce((a,r)=>a+w[r&h]-3,0)===1);
   for(const h of H){const i=L.findIndex(r=>w[r&h]===4);byLow[i]+=hc[h];}
   const min=48-(sum-12)-2*sum+2*(budget-remaining);
   if(byLow.reduce((s,v,i)=>s+Math.min(v,3-L.reduce((n,r,j)=>n+(j===i?0:w[r&L[i]]-3),0)),0)<min)return null;
   for(let i=0;i<R.length;i++){
    if(hBound(H.filter(h=>w[h&R[i]]===3))+outgoing[i]<min)return null;
   }
   return L;
  }
  if(A.length<9-L.length)return null;
  calls++;
  for(let i=0;i<A.length;i++){
   const m=A[i];
   if(G.some(g=>{const a=g&~m,b=g&m;return a&&b>=2*(a&-a);}))continue;
   const t=remaining-L.reduce((s,h)=>s+w[h&m]-3,0);
   if(t<0)continue;
   const x=dup.map((v,j)=>v-(w[m&pair[j][0]]-1));if(x.some(v=>v<0))continue;
   // Rows are unordered. Recheck all other supports, rather than imposing an order that can conflict with column symmetries.
   const pool=A.filter(h=>h!==m&&w[h&m]>=3&&w[h&m]-3<=t&&R.every(r=>r&h&m)&&L.every(r=>r&h&m)&&x.every((v,j)=>w[h&pair[j][0]]-1<=v));
   const V=H.filter(h=>w[h&m]>=3&&w[h&m]<=4&&w[h&m]-3+L.reduce((z,r)=>z+w[r&h]-3,0)<=1&&L.every(r=>r&h&m)&&R.every(r=>r&h&m));
   const result=pick([...L,m],pool,G.flatMap(g=>[g&m,g&~m].filter(Boolean)),t,x,V);
   if(result)return result;
  }
  return null;
 }
 return pick([],allowed,grouped.filter(Boolean),budget,pair.map(x=>x[1]),high);
}
for(let i=0;i<out.length;i++){if(i%50===0)console.log("progress",i); const R=out[i];const low=screen(R);if(low)console.log(JSON.stringify({...R,low}));}

},logs=>assert(logs.every(a=>a[0]==='progress')));
/*
# Nonsaturated C(46,24,3), corank five

Rank eight and low count 10+η give 2+η zero-deficit bipartite components. Removing the minimum two vertices per component leaves 6−η residual vertices, with 0≤η≤6. Thus non-twin larger components may be one or two 4s, one 6, one 6 and one 4, or one 8; three 4s would require η=0, with only two components. For a 2a-point component generate every a×a cross matrix with row/column sum 3, entries 0–2, connected bipartite support, up to row/column permutations and optional transpose. Residual vertices are enumerated in graphs with weighted degree ≤3, edge weights 0–2 and no further connected zero-deficit bipartite components. Culling by the permitted regular high supports gives 1,1,4,8,28,62,194 low graph profiles for η=6 down to 0 and 1,1,2,2,3,4,10 surviving profiles, respectively.

The exact support test extends the corank-six tests. If the lower bound f for |F| is ≥23, every block has an F point, because fewer than 24 outside points exist. If f=22, there is at most one block with no F point (it must be the entire complement, and actual blocks are distinct). If f≤21, a block with no F point includes at least f+η−12 lows. Every low is in at most three such columns because it meets each individual F support in three of its six blocks. So there are at most floor(3(10+η)/(f+η−12)) columns omitting F. These conditions permit all actual covers and prune both the low prefix and full regular-support family.

Run first code as screen.js with Node (optional command line arguments select η values), saving lines to screen.log, then run the second code as exact.js with path screen.log. Positive-surplus logs (η, twins, low lists, regular families, coarse, integer exceptional profiles, survivors) are
[[1,3,223440,2525040,293640,302400,0],[1,3,1260,1260,60,0,0],[1,3,1332,0,0,0,0],[1,2,1332,0,0,0,0],[2,4,223440,2525040,87456,564480,0],[2,4,1260,1260,12,0,0],[2,3,1332,0,0,0,0],[3,5,223440,2525040,43800,574560,0],[3,5,1260,1260,0,0,0],[4,6,215040,302400,43680,356160,0],[4,6,1260,1260,0,0,0],[5,7,215040,63840,3360,191520,0],[6,8,10080,63840,3360,94080,0]]
The verifier prints the zero-surplus replay below.


*/
const screened=[];

section("Rank 8: screen low graph profiles", console=>{

const W=new Uint8Array(8192);for(let m=1;m<W.length;m++)W[m]=W[m>>1]+(m&1);
const six=[],seven=[];for(let m=0;m<W.length;m++){if(W[m]===6)six.push(m);if(W[m]===7)seven.push(m);}
const four=[[0,0,1,2],[0,0,2,1],[1,2,0,0],[2,1,0,0]];
const orders=n=>n<=1?[[0].slice(0,n)]:orders(n-1).flatMap(x=>Array.from({length:n},(_,i)=>[...x.slice(0,i),n-1,...x.slice(i)]));
function canonical(a) {
  const perms=orders(a.length);return perms.map(p=>p.map(i=>p.map(j=>a[i][j]).join('')).join('')).sort()[0];
}
function lift(twins,parts) {
 let n=twins+parts.reduce((s,a)=>s+a.length,0), offset=twins;
 const a=Array.from({length:n},()=>Array(n).fill(0));
 for(const m of parts){m.forEach((row,i)=>row.forEach((x,j)=>a[i+offset][j+offset]=x));offset+=m.length;}
 return a;
}
function lowProfile(twins,parts,floor){
 const a=lift(twins,parts), need=a.length, minHigh=Math.ceil(floor/7);
 let calls=0, first=null;
 function visit(rows, groups, available,high) {
  calls++;
  if(rows.length===need){first=rows;return true;}
  for(const x of available){
   if(groups.some(g=>{const no=g&~x,yes=g&x;return no&&yes>=2*(no&-no);}))continue;
   const hi=high.filter(h=>W[x&h]===3&&rows.every(y=>x&h&y));
   if(hi.length<minHigh||(floor>=23&&hi.reduce((s,h)=>s|h,0)!==8191))continue;
   const list=[...rows,x], next=list.length;
   if(next===need){first=list;return true;}
   const candidates=(rows.length<twins?available:six).filter(y=>list.every((z,j)=>
     W[z&y]===3+a[j][next]&&list.slice(0,j).every(h=>h&y&z)));
   if(rows.length<twins-1&&candidates.length<need-next)continue;
   if(visit(list,groups.flatMap(g=>[g&x,g&~x].filter(Boolean)),candidates,hi))return true;
  }
  return false;
 }
 const feasible=visit([],[8191],six,seven);
 return {twins,parts,minHigh,feasible,calls,first};
}
function sixComponents(){
 const found={}, rowTypes=[];
 for(let a=0;a<=2;a++)for(let b=0;b<=2;b++)for(let c=0;c<=2;c++)if(a+b+c===3)rowTypes.push([a,b,c]);
 const perms=orders(3);
 for(const a of rowTypes)for(const b of rowTypes)for(const c of rowTypes){
  const m=[a,b,c];
  if(a.some((_,i)=>a[i]+b[i]+c[i]!==3))continue;
  const key=perms.flatMap(p=>perms.map(q=>p.map(i=>q.map(j=>m[i][j]).join('')).join(''))).sort()[0];
  const n=Array.from({length:6},(_,i)=>Array.from({length:6},(_,j)=>
    i<3&&j>=3?m[i][j-3]:j<3&&i>=3?m[j][i-3]:0));
  if(!found[key])found[key]=n;
 }
 return Object.values(found);
}
function residualFour(){
 const out={}, pairs=[[0,1],[0,2],[0,3],[1,2],[1,3],[2,3]];
 function add(a,i,e){
  if(i===pairs.length){
   const deg=a.map(row=>row.reduce((s,w)=>s+w,0));
   // A four-point zero-deficit bipartite component would increase nullity.
   if(deg.every(d=>d===3)&&orders(4).some(p=>a[p[0]][p[1]]===0&&a[p[2]][p[3]]===0))return;
   const key=canonical(a);if(!out[key])out[key]={m:a.map(r=>[...r]),e};return;
  }
  const [j,k]=pairs[i];
  for(let n=0;n<=2;n++){
   if(a[j].reduce((s,w)=>s+w,0)+n>3||a[k].reduce((s,w)=>s+w,0)+n>3)continue;
   a[j][k]=a[k][j]=n;add(a,i+1,e+n);
   a[j][k]=a[k][j]=0;
  }
 }
 add(Array.from({length:4},()=>Array(4).fill(0)),0,0);
 return Object.values(out);
}

function residual(n){
 const out={},pairs=[];
 for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)pairs.push([i,j]);
 function visit(a,i,deg,e){
  if(i===pairs.length){
   const seen=new Set();
   for(let v=0;v<n;v++)if(!seen.has(v)){
    const queue=[v],color=new Map([[v,0]]);seen.add(v);let bip=true;
    for(let z=0;z<queue.length;z++){const x=queue[z];for(let y=0;y<n;y++)if(a[x][y]){
     if(!color.has(y)){color.set(y,1-color.get(x));seen.add(y);queue.push(y);}
     else if(color.get(y)===color.get(x))bip=false;
    }}
    if(bip&&queue.every(x=>deg[x]===3))return;
   }
   const key=canonical(a);if(!out[key])out[key]={m:a.map(r=>[...r]),e};return;
  }
  const [j,k]=pairs[i];for(let w=0;w<=Math.min(2,3-deg[j],3-deg[k]);w++){
   a[j][k]=a[k][j]=w;deg[j]+=w;deg[k]+=w;visit(a,i+1,deg,e+w);deg[j]-=w;deg[k]-=w;
  }
 }
 if(n===0)return [{m:[],e:0}];
 visit(Array.from({length:n},()=>Array(n).fill(0)),0,Array(n).fill(0),0);return Object.values(out);
}


function eightComp(){
 const perms=orders(4), rt=[], found={};
 for(let a=0;a<=2;a++)for(let b=0;b<=2;b++)for(let c=0;c<=2;c++){const d=3-a-b-c;if(d>=0&&d<=2)rt.push([a,b,c,d]);}
 function go(rows,sum,from){
  if(rows.length===4){
   if(sum.some(x=>x!==3))return;
   const seen=new Set([0]), todo=[0];
   while(todo.length){const x=todo.pop();for(let y=0;y<8;y++)if(!seen.has(y)&&((x<4&&y>=4&&rows[x][y-4])||(y<4&&x>=4&&rows[y][x-4]))){seen.add(y);todo.push(y);}}
   if(seen.size!==8)return;
   const transpose=rows.map((_,i)=>rows.map(row=>row[i]));
   const key=[rows,transpose].flatMap(m=>perms.map(p=>m.map(row=>p.map(i=>row[i]).join('')).sort().join(''))).sort()[0];
   if(!found[key])found[key]=Array.from({length:8},(_,i)=>Array.from({length:8},(_,j)=>i<4&&j>=4?rows[i][j-4]:j<4&&i>=4?rows[j][i-4]:0));
   return;
  }
  for(let i=from;i<rt.length;i++){const v=rt[i],n=sum.map((x,j)=>x+v[j]);if(n.every(x=>x<=3))go([...rows,v],n,i);}
 }go([], [0,0,0,0],0);return Object.values(found);
}
for(let eta=6;eta>=0;eta--){
 const n=6-eta, c=2+eta; let total=0;
 const shapes=[[c,[],n],...(n>=2?[[c-1,[four],n-2]]:[]),...(n>=4?[[c-2,[four,four],n-4],...sixComponents().map(a=>[c-1,[a],n-4])]:[]),...(n>=6?[...sixComponents().map(a=>[c-2,[a,four],n-6]),...eightComp().map(a=>[c-1,[a],n-6])]:[])];
 for(const [twins,shape,rem] of shapes)for(const {m,e} of residual(rem)){
   const floor=36-2*eta-3*rem+2*e;const result=lowProfile(twins,[...shape,m],floor);total++;if(result.feasible)screened.push({eta,twins,shape,m,floor,first:result.first});
 }
 console.log({eta,lowProfiles:total});
}

},logs=>{assert.deepEqual(logs.map(a=>a[0].lowProfiles),[1,1,4,8,28,62,194]); assert.equal(screened.length,23);});

section("Rank 8: exact support capacities for retained profiles", console=>{
const FULL = (1 << 13) - 1;
const size = Array.from({length: FULL + 1}, (_, mask) => {
  let count = 0;
  while (mask) {
    mask &= mask - 1;
    count++;
  }
  return count;
});
const masksOf = n => size.flatMap((weight, mask) => weight === n ? [mask] : []);
const six = masksOf(6), seven = masksOf(7), eight = masksOf(8);


function check(surplus,g,twins) {
const singletonStart = twins;
const need=twins+g.length, deficit=g.map(row=>3-row.reduce((a,b)=>a+b,0)), extra=deficit.reduce((a,b)=>a+b,surplus);
const floor=36-2*surplus-deficit.reduce((a,b)=>a+b,0), minR=Math.ceil(floor/7);
const larger = [...(deficit.some(v=>v>0)?seven:[]),...Array.from({length:surplus},(_,i)=>masksOf(8+i)).flat()];
const noRegular=46-floor<24?0:46-floor===24?1:Math.floor(3*(10+surplus)/(floor+surplus-12));
const minColumns=13-noRegular;
const columns = Array.from({length:13},(_,i)=>1<<i);
let leaves=0, candidates=0, coarse=0, profiles=0, survivors=0;
function compatible(a,b,low,chosen) {
  return size[a&b]>=3 && low.every(r=>r&a&b) && chosen.every(r=>r&a&b);
}
function fits(chosen,low,exceptional,g) {
  const left=columns.map(bit=>24-low.reduce((n,r,i)=>n+((r&bit)?(i>=singletonStart?1:2):0),0)-
    exceptional.filter(r=>r&bit).length);
  const coverage=chosen.map((_,i)=>columns.map(bit=>chosen.slice(i+1).filter(x=>x&bit).length));
  const singletons=low.slice(singletonStart);
  const budget=singletons.map((s,i)=>deficit[i]-exceptional.reduce((n,r)=>n+size[r&s]-3,0));
  function visit(i,balance) {
    if(balance.some(n=>n<0))return false;
    if(i===chosen.length)return balance.every(n=>n===0)&&left.every(x=>x===0);
    let lo=1,hi=7;
    for(let j=0;j<13;j++){
      const count=coverage[i][j];
      if(chosen[i]&columns[j]){
        lo=Math.max(lo,left[j]-7*count);
        hi=Math.min(hi,left[j]-count);
      }else if(left[j]<count||left[j]>7*count)return false;
    }
    for(let q=lo;q<=hi;q++){
      for(let j=0;j<13;j++)if(chosen[i]&columns[j])left[j]-=q;
      const ok=visit(i+1,balance.map((n,j)=>n-q*(size[chosen[i]&singletons[j]]-3)));
      for(let j=0;j<13;j++)if(chosen[i]&columns[j])left[j]+=q;
      if(ok)return true;
    }
    return false;
  }
  return visit(0,budget);
}
function completeHigh(chosen,low,available,larger){
  if(chosen.length+available.length<minR)return;
  if(chosen.length>=minR&&size[chosen.reduce((a,b)=>a|b,0)]>=minColumns){
    candidates++;
    if(columns.every(bit=>low.reduce((n,r,i)=>n+((r&bit)?(i>=singletonStart?1:2):0),0)+
        7*chosen.filter(r=>r&bit).length+extra>=24)){
      coarse++;
      const singleton=low.slice(singletonStart);
      const pool=larger.filter(h=>(size[h]>7||singleton.some(r=>size[r&h]>3)));
      const hits=columns.map(b=>chosen.filter(r=>r&b).length);
      const room=columns.map(b=>24-low.reduce((n,r,i)=>n+((r&b)?(i<singletonStart?2:1):0),0));
      function run(selection,pool,remaining,budget,space) {
        if(space.some((v,j)=>v<hits[j]||v>7*hits[j]+remaining+budget.reduce((a,b)=>a+b,0)))return;
        if(remaining===0&&budget.every(x=>x===0)){
          profiles++;
          if(fits(chosen,low,selection,g)){survivors++;console.log({chosen,low,selection});}
          return;
        }
        for(let i=0;i<pool.length;i++){
          const a=pool[i], excess=size[a]-7, charge=singleton.map(r=>size[r&a]-3);
          if(excess>remaining||charge.some((c,j)=>c>budget[j]))continue;
          const next=pool.slice(i).filter(b=>compatible(a,b,low,[...chosen,...selection]));
          run([...selection,a],next,remaining-excess,budget.map((v,j)=>v-charge[j]),space.map((v,j)=>v-Number(Boolean(columns[j]&a))));
        }
      }
      run([],pool,surplus,deficit,room);
    }
  }
  for(let i=0;i<available.length;i++){
    const a=available[i];
    const next=available.slice(i+1).filter(b=>compatible(a,b,low,chosen));
    const ample=larger.filter(b=>compatible(a,b,low,chosen));
    if(extra>0&&!ample.length)continue;
    completeHigh([...chosen,a],low,next,ample);
  }
}
function addLow(low,groups,available,high,large){
  if(low.length===need){leaves++;completeHigh([],low,high,large);return;}
  for(const x of available){
    if(groups.some(g=>{const no=g&~x,yes=g&x;return no&&yes>=2*(no&-no);}))continue;
    const trip=h=>low.every(r=>r&x&h);
    const nextHigh=high.filter(h=>size[x&h]===3&&trip(h));
    if(nextHigh.length<minR||(size[nextHigh.reduce((a,b)=>a|b,0)]<minColumns))continue;
    const d=low.length<singletonStart?0:deficit[low.length-singletonStart];
    const ample=large.filter(h=>size[x&h]>=3&&size[x&h]<=3+d&&trip(h));
    if(extra>0&&!ample.length)continue;
    const next=(low.length<singletonStart?available:six).filter(y=>[...low,x].every((z,i)=>size[y&z]===3+(i<singletonStart?0:(g[i-singletonStart][low.length+1-singletonStart]??0))&&[...low,x].slice(0,i).every(q=>q&y&z)));
    if(low.length<singletonStart-1&&next.length<singletonStart-1-low.length)continue;
    addLow([...low,x],groups.flatMap(g=>[g&x,g&~x].filter(Boolean)),next,nextHigh,ample);
  }
}
addLow([],[FULL],six,seven,larger);
return {surplus,leaves,candidates,coarse,profiles,survivors};
}

const W=size;const four=[[0,0,1,2],[0,0,2,1],[1,2,0,0],[2,1,0,0]];
const orders=n=>n<=1?[[0].slice(0,n)]:orders(n-1).flatMap(x=>Array.from({length:n},(_,i)=>[...x.slice(0,i),n-1,...x.slice(i)]));
function canonical(a) {
  const perms=orders(a.length);return perms.map(p=>p.map(i=>p.map(j=>a[i][j]).join('')).join('')).sort()[0];
}
function lift(twins,parts) {
 let n=twins+parts.reduce((s,a)=>s+a.length,0), offset=twins;
 const a=Array.from({length:n},()=>Array(n).fill(0));
 for(const m of parts){m.forEach((row,i)=>row.forEach((x,j)=>a[i+offset][j+offset]=x));offset+=m.length;}
 return a;
}
function lowProfile(twins,parts,floor){
 const a=lift(twins,parts), need=a.length, minHigh=Math.ceil(floor/7);
 let calls=0, first=null;
 function visit(rows, groups, available,high) {
  calls++;
  if(rows.length===need){first=rows;return true;}
  for(const x of available){
   if(groups.some(g=>{const no=g&~x,yes=g&x;return no&&yes>=2*(no&-no);}))continue;
   const hi=high.filter(h=>W[x&h]===3&&rows.every(y=>x&h&y));
   if(hi.length<minHigh||(floor>=23&&hi.reduce((s,h)=>s|h,0)!==8191))continue;
   const list=[...rows,x], next=list.length;
   if(next===need){first=list;return true;}
   const candidates=(rows.length<twins?available:six).filter(y=>list.every((z,j)=>
     W[z&y]===3+a[j][next]&&list.slice(0,j).every(h=>h&y&z)));
   if(rows.length<twins-1&&candidates.length<need-next)continue;
   if(visit(list,groups.flatMap(g=>[g&x,g&~x].filter(Boolean)),candidates,hi))return true;
  }
  return false;
 }
 const feasible=visit([],[8191],six,seven);
 return {twins,parts,minHigh,feasible,calls,first};
}
function sixComponents(){
 const found={}, rowTypes=[];
 for(let a=0;a<=2;a++)for(let b=0;b<=2;b++)for(let c=0;c<=2;c++)if(a+b+c===3)rowTypes.push([a,b,c]);
 const perms=orders(3);
 for(const a of rowTypes)for(const b of rowTypes)for(const c of rowTypes){
  const m=[a,b,c];
  if(a.some((_,i)=>a[i]+b[i]+c[i]!==3))continue;
  const key=perms.flatMap(p=>perms.map(q=>p.map(i=>q.map(j=>m[i][j]).join('')).join(''))).sort()[0];
  const n=Array.from({length:6},(_,i)=>Array.from({length:6},(_,j)=>
    i<3&&j>=3?m[i][j-3]:j<3&&i>=3?m[j][i-3]:0));
  if(!found[key])found[key]=n;
 }
 return Object.values(found);
}
function residualFour(){
 const out={}, pairs=[[0,1],[0,2],[0,3],[1,2],[1,3],[2,3]];
 function add(a,i,e){
  if(i===pairs.length){
   const deg=a.map(row=>row.reduce((s,w)=>s+w,0));
   // A four-point zero-deficit bipartite component would increase nullity.
   if(deg.every(d=>d===3)&&orders(4).some(p=>a[p[0]][p[1]]===0&&a[p[2]][p[3]]===0))return;
   const key=canonical(a);if(!out[key])out[key]={m:a.map(r=>[...r]),e};return;
  }
  const [j,k]=pairs[i];
  for(let n=0;n<=2;n++){
   if(a[j].reduce((s,w)=>s+w,0)+n>3||a[k].reduce((s,w)=>s+w,0)+n>3)continue;
   a[j][k]=a[k][j]=n;add(a,i+1,e+n);
   a[j][k]=a[k][j]=0;
  }
 }
 add(Array.from({length:4},()=>Array(4).fill(0)),0,0);
 return Object.values(out);
}

function residual(n){
 const out={},pairs=[];
 for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)pairs.push([i,j]);
 function visit(a,i,deg,e){
  if(i===pairs.length){
   const seen=new Set();
   for(let v=0;v<n;v++)if(!seen.has(v)){
    const queue=[v],color=new Map([[v,0]]);seen.add(v);let bip=true;
    for(let z=0;z<queue.length;z++){const x=queue[z];for(let y=0;y<n;y++)if(a[x][y]){
     if(!color.has(y)){color.set(y,1-color.get(x));seen.add(y);queue.push(y);}
     else if(color.get(y)===color.get(x))bip=false;
    }}
    if(bip&&queue.every(x=>deg[x]===3))return;
   }
   const key=canonical(a);if(!out[key])out[key]={m:a.map(r=>[...r]),e};return;
  }
  const [j,k]=pairs[i];for(let w=0;w<=Math.min(2,3-deg[j],3-deg[k]);w++){
   a[j][k]=a[k][j]=w;deg[j]+=w;deg[k]+=w;visit(a,i+1,deg,e+w);deg[j]-=w;deg[k]-=w;
  }
 }
 if(n===0)return [{m:[],e:0}];
 visit(Array.from({length:n},()=>Array(n).fill(0)),0,Array(n).fill(0),0);return Object.values(out);
}


for(const a of screened){
 const {eta,twins,shape,m}=a;
 const out=check(eta,lift(0,[...shape,m]),twins);
 console.log(JSON.stringify({eta,twins,shape,m,...out}));
}

});
/*
# Nonsaturated C(46,24,3): exact exclusions of low coranks six and seven

Use the rank and excess notation in the general setup and notation above. At corank six, rank seven and low count 10+η give 3+η zero-deficit bipartite components. Minimum size two per component leaves 4−η residual vertices, η=0,…,4. Non-twin component options are one four-point component, two four-point components or one six-point component. The four-point graph has cross entries alternating one and two, because each row/column sums to three and a weight-three edge would be its own twin component. All six-point options are obtained from the 3×3 nonnegative cross matrices with entries at most two and row and column sums three. A disconnected one would have an isolated weight-three component and is impossible. Remaining vertices have max weighted degree three with edges ≤2 and no further zero-deficit connected bipartite component. Zero-deficit component rows may be linearly dependent but all actual distinct masks are enumerated; each single twin representative is counted twice.

If D is the total remaining low excess, then at least 36−2η−D highs are regular. The regular count floor is always ≥24 at corank six and ≥30 at corank seven, so every 24-point block must contain a regular point. Each regular class is capped at seven. First screen the low graph profiles (η=4 down to 0: 1, 1, 4, 8, 28 possibilities). The exact verifier then searches compatible regular supports, larger/nonregular support multisets, and exact column capacities and singleton deficits. It deliberately ignores excess budgets between high points and only requires actual pair floor and nonempty triple intersections between their distinct masks. Any true design is retained by these relaxations. Each selected exceptional mask uses positive remaining surplus or a positive low deficit. Binary column permutations inside cells not distinguished by earlier low rows give an exhaustive canonical order. Outputs for the exact stage are (η, twins, low leaves, compatible regular families, coarse capacity survivors, exact profiles, feasible weights):

[[0,3,26880,1427160,304872,67200,0],[0,3,432,2592,12,0,0],[0,3,168,24,0,0,0],[0,3,762,24,0,0,0],[0,3,1140,768,0,0,0],[0,1,21,78,0,0,0],[0,2,960,11700,12,12,0],[0,2,12,0,0,0,0],[1,4,26880,1427160,165504,220080,0],[1,4,432,432,0,0,0],[1,4,24,0,0,0,0],[2,5,26880,1427160,35100,396900,0],[2,5,432,432,0,0,0],[3,6,26880,1427160,19740,529200,0],[4,7,3360,1035720,18060,401100,0]]


*/

section("Rank 7: low graph profiles and exact support capacity", console=>{
const FULL = (1 << 13) - 1;
const size = Array.from({length: FULL + 1}, (_, mask) => {
  let count = 0;
  while (mask) {
    mask &= mask - 1;
    count++;
  }
  return count;
});
const masksOf = n => size.flatMap((weight, mask) => weight === n ? [mask] : []);
const six = masksOf(6), seven = masksOf(7), eight = masksOf(8);


function check(surplus,g,twins) {
const singletonStart = twins;
const need=twins+g.length, deficit=g.map(row=>3-row.reduce((a,b)=>a+b,0)), extra=deficit.reduce((a,b)=>a+b,surplus);
const floor=36-2*surplus-deficit.reduce((a,b)=>a+b,0), minR=Math.ceil(floor/7);
const larger = [...(deficit.some(v=>v>0)?seven:[]),...Array.from({length:surplus},(_,i)=>masksOf(8+i)).flat()];
const columns = Array.from({length:13},(_,i)=>1<<i);
let leaves=0, candidates=0, coarse=0, profiles=0, survivors=0;
function compatible(a,b,low,chosen) {
  return size[a&b]>=3 && low.every(r=>r&a&b) && chosen.every(r=>r&a&b);
}
function fits(chosen,low,exceptional,g) {
  const left=columns.map(bit=>24-low.reduce((n,r,i)=>n+((r&bit)?(i>=singletonStart?1:2):0),0)-
    exceptional.filter(r=>r&bit).length);
  const coverage=chosen.map((_,i)=>columns.map(bit=>chosen.slice(i+1).filter(x=>x&bit).length));
  const singletons=low.slice(singletonStart);
  const budget=singletons.map((s,i)=>deficit[i]-exceptional.reduce((n,r)=>n+size[r&s]-3,0));
  function visit(i,balance) {
    if(balance.some(n=>n<0))return false;
    if(i===chosen.length)return balance.every(n=>n===0)&&left.every(x=>x===0);
    let lo=1,hi=7;
    for(let j=0;j<13;j++){
      const count=coverage[i][j];
      if(chosen[i]&columns[j]){
        lo=Math.max(lo,left[j]-7*count);
        hi=Math.min(hi,left[j]-count);
      }else if(left[j]<count||left[j]>7*count)return false;
    }
    for(let q=lo;q<=hi;q++){
      for(let j=0;j<13;j++)if(chosen[i]&columns[j])left[j]-=q;
      const ok=visit(i+1,balance.map((n,j)=>n-q*(size[chosen[i]&singletons[j]]-3)));
      for(let j=0;j<13;j++)if(chosen[i]&columns[j])left[j]+=q;
      if(ok)return true;
    }
    return false;
  }
  return visit(0,budget);
}
function completeHigh(chosen,low,available,larger){
  if(chosen.length+available.length<minR)return;
  if(chosen.length>=minR){
    candidates++;
    if(columns.every(bit=>low.reduce((n,r,i)=>n+((r&bit)?(i>=singletonStart?1:2):0),0)+
        7*chosen.filter(r=>r&bit).length+extra>=24)){
      coarse++;
      const singleton=low.slice(singletonStart);
      const pool=larger.filter(h=>(size[h]>7||singleton.some(r=>size[r&h]>3)));
      const hits=columns.map(b=>chosen.filter(r=>r&b).length);
      const room=columns.map(b=>24-low.reduce((n,r,i)=>n+((r&b)?(i<singletonStart?2:1):0),0));
      function run(selection,pool,remaining,budget,space) {
        if(space.some((v,j)=>v<hits[j]||v>7*hits[j]+remaining+budget.reduce((a,b)=>a+b,0)))return;
        if(remaining===0&&budget.every(x=>x===0)){
          profiles++;
          if(fits(chosen,low,selection,g)){survivors++;console.log({chosen,low,selection});}
          return;
        }
        for(let i=0;i<pool.length;i++){
          const a=pool[i], excess=size[a]-7, charge=singleton.map(r=>size[r&a]-3);
          if(excess>remaining||charge.some((c,j)=>c>budget[j]))continue;
          const next=pool.slice(i).filter(b=>compatible(a,b,low,[...chosen,...selection]));
          run([...selection,a],next,remaining-excess,budget.map((v,j)=>v-charge[j]),space.map((v,j)=>v-Number(Boolean(columns[j]&a))));
        }
      }
      run([],pool,surplus,deficit,room);
    }
  }
  for(let i=0;i<available.length;i++){
    const a=available[i];
    const next=available.slice(i+1).filter(b=>compatible(a,b,low,chosen));
    const ample=larger.filter(b=>compatible(a,b,low,chosen));
    if(extra>0&&!ample.length)continue;
    completeHigh([...chosen,a],low,next,ample);
  }
}
function addLow(low,groups,available,high,large){
  if(low.length===need){leaves++;completeHigh([],low,high,large);return;}
  for(const x of available){
    if(groups.some(g=>{const no=g&~x,yes=g&x;return no&&yes>=2*(no&-no);}))continue;
    const trip=h=>low.every(r=>r&x&h);
    const nextHigh=high.filter(h=>size[x&h]===3&&trip(h));
    if(nextHigh.length<minR||(floor>=23&&nextHigh.reduce((a,b)=>a|b,0)!==FULL))continue;
    const d=low.length<singletonStart?0:deficit[low.length-singletonStart];
    const ample=large.filter(h=>size[x&h]>=3&&size[x&h]<=3+d&&trip(h));
    if(extra>0&&!ample.length)continue;
    const next=(low.length<singletonStart?available:six).filter(y=>[...low,x].every((z,i)=>size[y&z]===3+(i<singletonStart?0:(g[i-singletonStart][low.length+1-singletonStart]??0))&&[...low,x].slice(0,i).every(q=>q&y&z)));
    if(low.length<singletonStart-1&&next.length<singletonStart-1-low.length)continue;
    addLow([...low,x],groups.flatMap(g=>[g&x,g&~x].filter(Boolean)),next,nextHigh,ample);
  }
}
addLow([],[FULL],six,seven,larger);
return {surplus,leaves,candidates,coarse,profiles,survivors};
}

const W=size;const four=[[0,0,1,2],[0,0,2,1],[1,2,0,0],[2,1,0,0]];
const orders=n=>n<=1?[[0].slice(0,n)]:orders(n-1).flatMap(x=>Array.from({length:n},(_,i)=>[...x.slice(0,i),n-1,...x.slice(i)]));
function canonical(a) {
  const perms=orders(a.length);return perms.map(p=>p.map(i=>p.map(j=>a[i][j]).join('')).join('')).sort()[0];
}
function lift(twins,parts) {
 let n=twins+parts.reduce((s,a)=>s+a.length,0), offset=twins;
 const a=Array.from({length:n},()=>Array(n).fill(0));
 for(const m of parts){m.forEach((row,i)=>row.forEach((x,j)=>a[i+offset][j+offset]=x));offset+=m.length;}
 return a;
}
function lowProfile(twins,parts,floor){
 const a=lift(twins,parts), need=a.length, minHigh=Math.ceil(floor/7);
 let calls=0, first=null;
 function visit(rows, groups, available,high) {
  calls++;
  if(rows.length===need){first=rows;return true;}
  for(const x of available){
   if(groups.some(g=>{const no=g&~x,yes=g&x;return no&&yes>=2*(no&-no);}))continue;
   const hi=high.filter(h=>W[x&h]===3&&rows.every(y=>x&h&y));
   if(hi.length<minHigh||(floor>=23&&hi.reduce((s,h)=>s|h,0)!==8191))continue;
   const list=[...rows,x], next=list.length;
   if(next===need){first=list;return true;}
   const candidates=(rows.length<twins?available:six).filter(y=>list.every((z,j)=>
     W[z&y]===3+a[j][next]&&list.slice(0,j).every(h=>h&y&z)));
   if(rows.length<twins-1&&candidates.length<need-next)continue;
   if(visit(list,groups.flatMap(g=>[g&x,g&~x].filter(Boolean)),candidates,hi))return true;
  }
  return false;
 }
 const feasible=visit([],[8191],six,seven);
 return {twins,parts,minHigh,feasible,calls,first};
}
function sixComponents(){
 const found={}, rowTypes=[];
 for(let a=0;a<=2;a++)for(let b=0;b<=2;b++)for(let c=0;c<=2;c++)if(a+b+c===3)rowTypes.push([a,b,c]);
 const perms=orders(3);
 for(const a of rowTypes)for(const b of rowTypes)for(const c of rowTypes){
  const m=[a,b,c];
  if(a.some((_,i)=>a[i]+b[i]+c[i]!==3))continue;
  const key=perms.flatMap(p=>perms.map(q=>p.map(i=>q.map(j=>m[i][j]).join('')).join(''))).sort()[0];
  const n=Array.from({length:6},(_,i)=>Array.from({length:6},(_,j)=>
    i<3&&j>=3?m[i][j-3]:j<3&&i>=3?m[j][i-3]:0));
  if(!found[key])found[key]=n;
 }
 return Object.values(found);
}
function residualFour(){
 const out={}, pairs=[[0,1],[0,2],[0,3],[1,2],[1,3],[2,3]];
 function add(a,i,e){
  if(i===pairs.length){
   const deg=a.map(row=>row.reduce((s,w)=>s+w,0));
   // A four-point zero-deficit bipartite component would increase nullity.
   if(deg.every(d=>d===3)&&orders(4).some(p=>a[p[0]][p[1]]===0&&a[p[2]][p[3]]===0))return;
   const key=canonical(a);if(!out[key])out[key]={m:a.map(r=>[...r]),e};return;
  }
  const [j,k]=pairs[i];
  for(let n=0;n<=2;n++){
   if(a[j].reduce((s,w)=>s+w,0)+n>3||a[k].reduce((s,w)=>s+w,0)+n>3)continue;
   a[j][k]=a[k][j]=n;add(a,i+1,e+n);
   a[j][k]=a[k][j]=0;
  }
 }
 add(Array.from({length:4},()=>Array(4).fill(0)),0,0);
 return Object.values(out);
}

function residual(n){
 const out={},pairs=[];
 for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)pairs.push([i,j]);
 function visit(a,i,deg,e){
  if(i===pairs.length){
   const seen=new Set();
   for(let v=0;v<n;v++)if(!seen.has(v)){
    const queue=[v],color=new Map([[v,0]]);seen.add(v);let bip=true;
    for(let z=0;z<queue.length;z++){const x=queue[z];for(let y=0;y<n;y++)if(a[x][y]){
     if(!color.has(y)){color.set(y,1-color.get(x));seen.add(y);queue.push(y);}
     else if(color.get(y)===color.get(x))bip=false;
    }}
    if(bip&&queue.every(x=>deg[x]===3))return;
   }
   const key=canonical(a);if(!out[key])out[key]={m:a.map(r=>[...r]),e};return;
  }
  const [j,k]=pairs[i];for(let w=0;w<=Math.min(2,3-deg[j],3-deg[k]);w++){
   a[j][k]=a[k][j]=w;deg[j]+=w;deg[k]+=w;visit(a,i+1,deg,e+w);deg[j]-=w;deg[k]-=w;
  }
 }
 if(n===0)return [{m:[],e:0}];
 visit(Array.from({length:n},()=>Array(n).fill(0)),0,Array(n).fill(0),0);return Object.values(out);
}

for(let eta=4;eta>=0;eta--){
 const n=4-eta, c=3+eta; let total=0, yes=[];
 for(const [twins,shape,rem] of [[c,[],n],...(n>=2?[[c-1,[four],n-2]]:[]),...(n>=4?[[c-2,[four,four],n-4],...sixComponents().map(a=>[c-1,[a],n-4])]:[])]){
  for(const {m,e} of residual(rem)){
   const floor=36-2*eta-3*rem+2*e;const result=lowProfile(twins,[...shape,m],floor);total++;if(result.feasible)yes.push({twins,shape,m,floor,first:result.first});
  }
 }
 for(const item of yes){
 const g=lift(0,[...item.shape,item.m]); if(true)
 console.log(JSON.stringify({eta,...item,...check(eta,g,item.twins)}));
 }
}

});

section("Rank 6: exact support capacity", console=>{
const FULL = (1 << 13) - 1;
const size = Array.from({length: FULL + 1}, (_, mask) => {
  let count = 0;
  while (mask) {
    mask &= mask - 1;
    count++;
  }
  return count;
});
const masksOf = n => size.flatMap((weight, mask) => weight === n ? [mask] : []);
const six = masksOf(6), seven = masksOf(7), eight = masksOf(8);


function check(surplus,g,twins) {
const singletonStart = twins;
const need=twins+g.length, deficit=g.map(row=>3-row.reduce((a,b)=>a+b,0)), extra=deficit.reduce((a,b)=>a+b,surplus);
const floor=36-2*surplus-deficit.reduce((a,b)=>a+b,0), minR=Math.ceil(floor/7);
const larger = [...(deficit.some(v=>v>0)?seven:[]),...Array.from({length:surplus},(_,i)=>masksOf(8+i)).flat()];
const columns = Array.from({length:13},(_,i)=>1<<i);
let leaves=0, candidates=0, coarse=0, profiles=0, survivors=0;
function compatible(a,b,low,chosen) {
  return size[a&b]>=3 && low.every(r=>r&a&b) && chosen.every(r=>r&a&b);
}
function fits(chosen,low,exceptional,g) {
  const left=columns.map(bit=>24-low.reduce((n,r,i)=>n+((r&bit)?(i>=singletonStart?1:2):0),0)-
    exceptional.filter(r=>r&bit).length);
  const coverage=chosen.map((_,i)=>columns.map(bit=>chosen.slice(i+1).filter(x=>x&bit).length));
  const singletons=low.slice(singletonStart);
  const budget=singletons.map((s,i)=>deficit[i]-exceptional.reduce((n,r)=>n+size[r&s]-3,0));
  function visit(i,balance) {
    if(balance.some(n=>n<0))return false;
    if(i===chosen.length)return balance.every(n=>n===0)&&left.every(x=>x===0);
    let lo=1,hi=7;
    for(let j=0;j<13;j++){
      const count=coverage[i][j];
      if(chosen[i]&columns[j]){
        lo=Math.max(lo,left[j]-7*count);
        hi=Math.min(hi,left[j]-count);
      }else if(left[j]<count||left[j]>7*count)return false;
    }
    for(let q=lo;q<=hi;q++){
      for(let j=0;j<13;j++)if(chosen[i]&columns[j])left[j]-=q;
      const ok=visit(i+1,balance.map((n,j)=>n-q*(size[chosen[i]&singletons[j]]-3)));
      for(let j=0;j<13;j++)if(chosen[i]&columns[j])left[j]+=q;
      if(ok)return true;
    }
    return false;
  }
  return visit(0,budget);
}
function completeHigh(chosen,low,available,larger){
  if(chosen.length+available.length<minR)return;
  if(chosen.length>=minR){
    candidates++;
    if(columns.every(bit=>low.reduce((n,r,i)=>n+((r&bit)?(i>=singletonStart?1:2):0),0)+
        7*chosen.filter(r=>r&bit).length+extra>=24)){
      coarse++;
      const singleton=low.slice(singletonStart);
      const pool=larger.filter(h=>(size[h]>7||singleton.some(r=>size[r&h]>3)));
      const hits=columns.map(b=>chosen.filter(r=>r&b).length);
      const room=columns.map(b=>24-low.reduce((n,r,i)=>n+((r&b)?(i<singletonStart?2:1):0),0));
      function run(selection,pool,remaining,budget,space) {
        if(space.some((v,j)=>v<hits[j]||v>7*hits[j]+remaining+budget.reduce((a,b)=>a+b,0)))return;
        if(remaining===0&&budget.every(x=>x===0)){
          profiles++;
          if(fits(chosen,low,selection,g)){survivors++;console.log({chosen,low,selection});}
          return;
        }
        for(let i=0;i<pool.length;i++){
          const a=pool[i], excess=size[a]-7, charge=singleton.map(r=>size[r&a]-3);
          if(excess>remaining||charge.some((c,j)=>c>budget[j]))continue;
          const next=pool.slice(i).filter(b=>compatible(a,b,low,[...chosen,...selection]));
          run([...selection,a],next,remaining-excess,budget.map((v,j)=>v-charge[j]),space.map((v,j)=>v-Number(Boolean(columns[j]&a))));
        }
      }
      run([],pool,surplus,deficit,room);
    }
  }
  for(let i=0;i<available.length;i++){
    const a=available[i];
    const next=available.slice(i+1).filter(b=>compatible(a,b,low,chosen));
    const ample=larger.filter(b=>compatible(a,b,low,chosen));
    if(extra>0&&!ample.length)continue;
    completeHigh([...chosen,a],low,next,ample);
  }
}
function addLow(low,groups,available,high,large){
  if(low.length===need){leaves++;completeHigh([],low,high,large);return;}
  for(const x of available){
    if(groups.some(g=>{const no=g&~x,yes=g&x;return no&&yes>=2*(no&-no);}))continue;
    const trip=h=>low.every(r=>r&x&h);
    const nextHigh=high.filter(h=>size[x&h]===3&&trip(h));
    if(nextHigh.length<minR||(floor>=23&&nextHigh.reduce((a,b)=>a|b,0)!==FULL))continue;
    const d=low.length<singletonStart?0:deficit[low.length-singletonStart];
    const ample=large.filter(h=>size[x&h]>=3&&size[x&h]<=3+d&&trip(h));
    if(extra>0&&!ample.length)continue;
    const next=(low.length<singletonStart?available:six).filter(y=>[...low,x].every((z,i)=>size[y&z]===3+(i<singletonStart?0:(g[i-singletonStart][low.length+1-singletonStart]??0))&&[...low,x].slice(0,i).every(q=>q&y&z)));
    if(low.length<singletonStart-1&&next.length<singletonStart-1-low.length)continue;
    addLow([...low,x],groups.flatMap(g=>[g&x,g&~x].filter(Boolean)),next,nextHigh,ample);
  }
}
addLow([],[FULL],six,seven,larger);
return {surplus,leaves,candidates,coarse,profiles,survivors};
}

const profiles=[
 [2,[],6],[1,[[0]],5],
 ...[0,1,2].map(e=>[0,[[0,e],[e,0]],4]),
 [0,[[0,0,1,2],[0,0,2,1],[1,2,0,0],[2,1,0,0]],3]];
for(const [e,g,t] of profiles)console.log({twins:t,graph:g,...check(e,g,t)});


});

console.log('All saturation and corank branches checked; no 13-block cover.');

