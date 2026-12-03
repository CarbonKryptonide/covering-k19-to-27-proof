#!/usr/bin/env node
'use strict';
/*
覆盖数 C(48,25,3) 与 C(50,26,3) 的可复算记录，2026-11-30。
用 Node.js 运行：node verify_cover_48_50.js 。无需外部包。完整枚举可能耗时数分钟。
这是计算机辅助证明，不是 Lean 形式化，也不主张历史首证。

基础：R. Gardiner, Covering (2k-c,k,3), Propositions 10a and 11（13≤C≤14），
以及 §7 的低点 Gram 与支撑结构。冻结版本：
https://github.com/renidrag/covering/blob/d9886e4709b3987974e6920d98cb4df5345ef922/coverings/2k-minus-c-k-3/proof.md
此处排除 13 块；14 块的上界沿用上述构造，不重新枚举。
下面的 C(48,25,3) 所有分支保留必要条件即可；程序的零是“无候选”，
而不是将松弛可行候选视为覆盖。C(50,26,3) 单独保留原验证程序。

Notation for k=25. At a hypothetical 13-block cover on 48 points, d(x)≥6.
A pair multiplicity μ is at least 2. First exclude μ=2, then all μ≥3.
Let low = degree 6, ordinary high = degree 7, η = sum (d−7) over d>7,
u = 13 − rank of low incidence matrix, and p = number of low rows with
positive remaining low-to-high excess budget. Incidence counting gives 11+η lows.
For degree 6 the total excess Σ(μ−3) is 3. The excess matrix E on low vertices
has maximum row sum 3. A=3I+E is positive semidefinite; its kernel has exactly
one alternating vector per connected bipartite component of zero deficit.
Both sides have equal cardinality, so the kernel is orthogonal to 1 and
rank(A)=rank(low incidence). Each kernel component has at least two vertices.
Therefore 2((11+η)−(13−u))+p≤11+η, i.e. p+2u+η≤15, and 1≤u≤7.
For the centered incidence matrix T, TT^T=A+(3/13)J has the same kernel as A.
Thus rank(T)=rank(M). Since T·1=0, u≥1, and the dimension of F's fibre at fixed degree is u−1.
If F has common column j, the dimension drops one more: e_j is not in W=span(1, r_i)
for independent actual low rows r_i. Otherwise e_j=α1+Σc_i r_i.
Taking dot products with 1 and a regular support h with h_j=1 gives α=1,
Σc_i=−2. Dot products with the r_i give Ac=(r_ij), on the principal submatrix
of the selected rows. Evaluating coordinate j gives Σc_i r_ij=0, hence
c^T A c=0. The selected principal A is positive definite, contradiction.
Gardiner's affine lemma supplies a common column for u≤3 when F is nonempty.
At u=1, W is all of R^13, so F must be empty. The rank and |F| bound give η=1 or 2.
For η=1 there are 12 distinct lows, at least 35 ordinary highs, and deficit ≤36.
Positive mutual low excess reduces the deficit by at least two and is impossible.
For η=2 the sole kernel component must be a twin pair, since a larger component
leaves ≤27 deficit and there are at least 33 ordinary highs. The remaining 11
lows have budget 33, so mutual excess is zero and both surplus points have degree 8.
In either case retain 12 independent lows. With c=−3/13 and excess vector e≥0,
the low dot products of some ordinary high give y=c1+e with ||e||_1≤2.
Its squared projected norm is at most (12c²+4)/3, strictly less than the
required 42/13 of its centered support. The centered lows span 1-perp, contradiction.
F denotes ordinary high points meeting each low in exactly three blocks.
Each nonregular degree-seven point consumes at least one of the low deficits.
Thus |F|≥37−2η−3p≥6u−8+η. Each degree-seven support class has at most
floor((25+6)/4)=7 points, since d=7 has excess 27 and each duplicate costs 4.
*/
const assert=require('node:assert/strict');
function section(label, run) {
  console.log('\n'+label);
  run({log(...v){
    for(const item of v) {
      const x=typeof item==='string' && item[0]==='{'?JSON.parse(item):item;
      if(x && typeof x==='object'){
        for(const key of ['found','exactSurvivors','survive'])if(key in x)assert.equal(x[key],0,label);
        if('survivors' in x && !('exactSurvivors' in x))assert.equal(x.survivors,0,label);
      }
    }
    console.log(...v);
  }});
}

/*
# Saturated k=25 branch: one-sided reduction and exact test

Let a hypothetical 13-block cover on 48 points have a pair e of multiplicity two. Its two blocks split the residual points into sides X and Y, each of size 23. The other 11 blocks split into P, Q (one endpoint), N (neither). Write r=|P|+|Q|≥8 and s for the other multiplicity-two pairs that are cross-pairs relative to e. The sum of trace-product losses D is bounded by 129−12r+s because a P/Q block has maximum product 144, an N block 156, and 3·23²=1587. The ordinary supporting-block injection gives s≤30, thus D≤63. A second partner of an endpoint forces a P/Q block with product 23, losing 121. A pair in one side forces an N block with product 46, losing 110. Neither is possible, so all multiplicity-two pairs are a matching, all other pairs cross the split, and their support blocks are different P/Q blocks, one each. This gives s≤floor(r/2) and D≤37.

A degree-six residual point appears in five residual blocks, at least two each in P and Q, hence at most one N. From the viewpoint of that point, the opposite-side trace in each is 12+h, and the loss is h² in P/Q or h²−h in N, for any signed integer h. Demand is 69 opposite-side incidences for an unmatched point; the five h sum to at least nine. Using h²≥3h−2 and h²−h≥3h−4, the loss in those five blocks is at least 15. For a matched point demand is 68, and its two match-support trace deviations sum to zero because those traces sum to 24. The remaining three deviations add to at least eight, costing at least 16. There are at least 11 low points overall, so r≥10 is impossible since D≤14 for r=10 and ≤2 for r=11. By symmetry take |P|=4 and |Q|=4 or 5.

If there were low points in both sides, choose two that are not each other's match: there are at least nine residual lows, so such an opposite-side pair exists. These lows share at least three of their five residual blocks. Their deviation sums are at least eight apiece. In a shared P/Q block the two deviations cancel; in a shared N they sum to one, and at most one N is shared. Thus at most four nonshared blocks have deviations summing to at least 15. Each loss is at least h²−h if h≥0 and nonnegative otherwise. Taking positive parts and applying Cauchy–Schwarz, their loss is at least 15²/4−15=41.25 (the bound increases past 15), contradicting D≤37. Orient X as the low side.

For d_j=|B_j∩Y|−12, t=Σd_j≥6 because all 23 points of Y occur at least six times among residual blocks. The residual X trace sum is 143−r−t, so at least r+t−5 X points have degree six. Such masks have sum of d_j≥9 if unmatched, or ≥8 if matched, and use one support from each matched support pair other than both for its own pair. Low-point excess and low multiplicities apply as for k=26. Endpoint budgets are 4 and 4 (degree 6) or 28 (degree 7), accounting for the original multiplicity-two pair. A duplicate low mask requires an unmatched point with both endpoint excesses zero; residual intersection five gives excess three after the original shared X block. Joint residual blocks of two distinct low supports must supply at least 23 Y trace incidences by triple coverage. These are necessary conditions only: zero solutions suffices; survivors are not covers.

The following program exhausts trace profiles modulo permutations of the unpaired columns and of the paired P/Q columns together. No slot can have |d|>6 within D≤37; paired entries are a,−a, so |a|≤4. 

The case q=4, s=0 also uses a variance test. Choose exactly m=r+t−5 X lows, and write w_j for their column occupancies. Their P,Q,N totals are 2m+e_P, 2m+e_Q, m−e_P−e_Q, with 0≤e_P,e_Q≤4. Each low has excess budget three, and spending e_P+e_Q on the endpoints leaves the total ordered excess against selected lows at most 3m−e_P−e_Q. Therefore sum_j w_j²≤2m²+6m−e_P−e_Q, by counting shared residual blocks over pairs (each pair's baseline is two, and each low uses five blocks). Since sum_j d_j w_j≥9m, project both vectors onto their group means and apply Cauchy–Schwarz to the remaining within-group components. The code scales all resulting quantities by 12; it is a necessary condition for at least one of the 25 endpoint-excess assignments. In this case no trace profile passes even the variance test.


*/
section("k=25: saturated (a multiplicity-two pair)", console => {

const w=new Uint8Array(2048); for(let m=1;m<w.length;m++)w[m]=w[m>>1]+(m&1);
function check(q,s) {
 const p=4,r=p+q,n=11-r;
 const masks=[];
 for(let m=0;m<2048;m++){
   const pi=w[m&15],qi=w[(m>>4)&((1<<q)-1)];
   if(w[m]!==5||pi<2||qi<2)continue;
   const pairs=Array.from({length:s},(_,i)=>w[m&((1<<i)|(1<<(4+i)))]);
   if(pairs.includes(0)||pairs.filter(x=>x===2).length>1)continue;
   const mate=pairs.indexOf(2),pExtra=pi-2,qExtra=qi-2;
   const limit=3+Number(mate>=0)-pExtra-qExtra;
   masks.push({m,mate,pExtra,qExtra,limit,index:Array.from({length:11},(_,j)=>j).filter(j=>m&(1<<j))});
 }
 const groups=[Array.from({length:4-s},(_,i)=>s+i),Array.from({length:q-s},(_,i)=>4+s+i),
    Array.from({length:n},(_,i)=>r+i)];
 const d=Array(11).fill(0);
 let states=0,coarse=0,found=0;const examples=[];
 function test(total){
   if(total<6)return;
   states++;
   const min=r-5+total;
   if(q===4&&s===0){
     const totals=groups.map(g=>g.reduce((n,i)=>n+d[i],0));
     const spread=12*d.reduce((n,x)=>n+x*x,0)-3*totals[0]**2-3*totals[1]**2-4*totals[2]**2;
     let ok=false;
     for(let ep=0;ep<=4;ep++)for(let eq=0;eq<=4;eq++){
       const p=2*min+ep, q=2*min+eq, n=min-ep-eq;
       const variance=12*(2*min*min+6*min-ep-eq)-3*p*p-3*q*q-4*n*n;
       const gap=108*min-3*(p*totals[0]+q*totals[1])-4*n*totals[2];
       if(variance>=0&&(gap<=0||gap*gap<=variance*spread))ok=true;
     }
     if(!ok)return;
   }
   const possible=masks.filter(x=>x.index.reduce((sum,i)=>sum+d[i],0)>=(x.mate<0?9:8));
   function cap(list){return list.reduce((n,x)=>n+(x.mate<0&&x.limit===3?2:1),0);}
   if(cap(possible)<min)return;
   coarse++;
   const spots=d.map((v,i)=>(i<r?12:13)-v);
   const cache={};
   function sharedOK(a,b) {
     const both=a&b;
     if(cache[both]===undefined)cache[both]=d.reduce((sum,v,i)=>sum+((both&(1<<i))?12+v:0),0)>=23;
     return cache[both];
   }
   function choose(left,list,num,pBudget,qBudget){
     if(num>=min)return true;
     if(num+cap(left)<min)return false;
     for(let i=0;i<left.length;i++){
       const x=left[i];
       if(x.pExtra>pBudget||x.qExtra>qBudget)continue;
       const row=list.map(y=>w[y.m&x.m]-2);
       if(row.some((e,j)=>e<0||e>list[j].limit))continue;
       const cross=row.reduce((n,e,j)=>n+e*list[j].amount,0);
       if(cross>x.limit)continue;
       const next=left.slice(i+1).filter(y=>(x.mate<0||x.mate!==y.mate)&&w[x.m&y.m]>=2&&sharedOK(x.m,y.m));
       for(let m=1;m<=(x.mate<0&&x.limit===3?2:1);m++){
         if(x.index.some(j=>spots[j]<m)||(m-1)*3+cross>x.limit||
            row.some((e,j)=>e*m>list[j].limit))continue;
         x.index.forEach(j=>spots[j]-=m);
         const ok=choose(next,[...list.map((y,j)=>({...y,limit:y.limit-row[j]*m})),
           {...x,amount:m,limit:x.limit-cross-(m-1)*3}],num+m,pBudget-x.pExtra*m,qBudget-x.qExtra*m);
         x.index.forEach(j=>spots[j]+=m);
         if(ok)return true;
       }
     }
     return false;
   }
   if(choose(possible,[],0,4,q===4?4:28)){
      found++; if(examples.length<5)examples.push({d:[...d],min,lowMasks:possible.length});
   }
 }
 function unpaired(g,i,lo,budget,total){
   if(g===3){test(total);return;}
   if(i===groups[g].length){unpaired(g+1,0,-6,budget,total);return;}
   for(let a=lo;a<=6;a++){
     const cost=a*a-(g===2?a:0);
     if(cost>budget)continue;
     d[groups[g][i]]=a;unpaired(g,i+1,a,budget-cost,total+a);
   }
 }
 function paired(i,lo,budget){
   if(i===s){unpaired(0,0,-6,budget,0);return;}
   for(let a=lo;a<=4;a++){
     const cost=2*a*a;if(cost>budget)continue;
     d[i]=a;d[4+i]=-a;paired(i+1,a,budget-cost);
   }
 }
 paired(0,-4,129-12*r+s);
 return {q,s,states,coarse,found,examples};
}

for(const q of [4,5])for(let s=0;s<=4;s++)console.log(JSON.stringify(check(q,s)));


});

/*
# Projection checks for k=25, coranks two and three

For u=2, the common-column dimension forces only one regular support, of class
size g between 4+η and 7. There are η kernel components. If one has size ≥4,
p≤9−η and hence |F|≥10+η, impossible. Thus all are twins, giving 11−η
singletons. Their total mutual excess E satisfies 2E≤g−4−η≤3 by counting
ordinary nonregular highs against the total low-to-high deficit. At least one
ordinary high consumes exactly one unit: there are ≥37−2η−g nonregular
ordinary highs and deficit ≤33−3η−2E. For u=3 the same dimension bound gives
exactly two regular supports, because |F|≥10+η. They can hold at most 13 points
combined: two size-seven classes must share exactly three blocks by their
excess budgets, and those three blocks have union capacity 3·25−2·14=47,
short of 48 since every outside point must meet a triple involving the two
supports. Their mutual intersection q cannot exceed 5 by adding the pair-excess
budgets. A larger-than-twin kernel component would force p≤7−η and hence
|F|≥16+η. Thus there are 1+η twins and 9−η singletons, with 2E≤|F|−10−η≤3.
Of the nonregular ordinary highs at least 47−η−2|F|+2E≥18 consume exactly one
unit. The projection table allows only m1=m2=6 when q=4. This consumes three
units of a regular representative's pair excess against each such point.
The larger regular class has ≥5 members and budget at most 31−4·5=11, so can
accommodate at most three such points, a contradiction.

Select n=13−u independent low masks, with one per twin pair and all other low rows. Their centered Gram matrix is G=A+(3/13)J, with A=3I or A=3I plus a unit off-diagonal edge in two symmetric positions. For a weight-seven support the centered norm squared is N=42/13. Regular high rows project onto the low span with centered dot products y₀=c1 for c=−3/13. A high row with one excess projects from y₁=c1+eᵢ. Define a=y₀ᵀG⁻¹y₀, b=y₀ᵀG⁻¹y₁ and d=y₁ᵀG⁻¹y₁, and set H=49/13. The ordinary intersection of any two weight-seven support masks is H plus the dot product of their centered rows.

For u=2 the residual components lie in dimension one. If m is the intersection of a regular high with a unit-excess high, then (m−H−b)²=(N−a)(N−d). The left side uses m in {3,4,5,6}, because 7 would force the same support and no excess. The two constants on the right and inside the subtraction are below.

| Low excess and location of eᵢ | H+b | (N−a)(N−d) |
|---|---:|---:|
| No edge | 23/6 | 325/36 |
| At the edge | 361/94 | 78057/8836 |
| Away from the edge | 180/47 | 19992/2209 |

In each row even the larger squared difference for endpoints 3 and 6 is strictly less than the product, so no integer m can work.

For u=3 the two regular high residuals lie in dimension two. Both have squared norm L=N−a. Their inner product is C=q−H−a if their supports meet in q. For q in {3,4,5}, L>|C|, so these residuals span the plane. The residual of the unit-excess high has inner products X=m₁−H−b and Y=m₂−H−b against those two vectors, with each m in {3,4,5,6}. Inverting their two-by-two Gram gives the necessary equality L(X²+Y²)−2CXY=(L²−C²)(N−d).

The exact parameters below are scaled by the common denominator D of each row.

| Edge case | D | DL | D(H+a) | D(H+b) | D(N−d) |
|---|---:|---:|---:|---:|---:|
| No edge | 69 | 216 | 267 | 264 | 200 |
| At the edge | 30 | 94 | 116 | 115 | 85 |
| Away from the edge | 135 | 423 | 522 | 516 | 392 |

Substituting q in {3,4,5} and unordered m₁,m₂ in {3,4,5,6} gives only (q,m₁,m₂)=(4,6,6) for the first and third rows. It gives no triple for the middle row. This is too much pair excess for the largest regular class to coexist with the ≥18 necessary unit-excess degree-seven points.

The constants follow from the rank-one inverse G⁻¹=A⁻¹−[(3/13)/(1+(3/13)1ᵀA⁻¹1)]A⁻¹11ᵀA⁻¹. For no edge, 1ᵀA⁻¹1=n/3 and the unit-coordinate row sum and diagonal are 1/3. With one edge, the 2×2 inverse on that edge has row sum 1/4 and diagonal 3/8, and 1ᵀA⁻¹1=(n−2)/3+1/2. The other unit coordinates still give 1/3 and 1/3.


*/
section("k=25: low corank, residual Gram table", console => {
for (const [D,L,HplusA,HplusB,R] of [
  [69,216,267,264,200], [30,94,116,115,85], [135,423,522,516,392],
]) {
  const allowed = [];
  for (const q of [3,4,5]) for (let a=3;a<=6;a++) for (let b=a;b<=6;b++) {
    const C=D*q-HplusA, x=D*a-HplusB, y=D*b-HplusB;
    if (L*(x*x+y*y)-2*C*x*y===(L*L-C*C)*R) allowed.push([q,a,b]);
  }
  console.log(allowed);
}

});

/*
# Corank four at k=25

## A general analytic shortcut for 13 blocks

Assume all actual pairs have multiplicity at least three and take F to be the ordinary degree-seven points meeting every low degree-six point in exactly three. Select independent low rows of full rank, with A=3I+E positive definite as justified above. Their centered Gram is G=A+(3/13)J. Each F support has common centered projection p₀ on their span, with squared norm a=(9/169)·z/(1+(3/13)z) where z=1ᵀA⁻¹1. Thus a<3/13, and the affine fibre of F supports in the original coordinates has a closest point to the origin with squared norm 49/13+a<4. The fibre has dimension u−1, with u the low corank.

If u=4 and F has no common block, Gardiner's Lemma 10b forces four affinely independent supports and four distinct columns whose traces omit exactly one class each. Their affine hull fills the three-dimensional fibre. But an affine combination with coefficients λ₁…λ₄ summing to one has these four coordinates 1−λᵢ, with squares summing to 2+Σλᵢ²≥9/4. On the remaining nine coordinates the combination has coordinate sum four, since original row sums are seven. Their squares sum to at least 16/9. The full norm squared is at least 145/36>4, a contradiction. This shortcut also replaces earlier no-common trace searches at k=26–28.

## Remaining common-block case at k=25

There are at most four F support classes by the shared-block dimension drop. A size-seven class cannot coexist with another size-seven class because both lack the budget for pair multiplicity four and the three-block union holds at most 47. If there are four supports, they form a Boolean square. For its two axes let a,b be the multiplicities of each literal, with both signs of every axis equally frequent as all support weights are seven. The opposite supports share c=7−a−b constantly-one coordinates, so c≥3 and a+b≤4. Each class sees the other three via pair counts c,c+a,c+b. Summing their pair excess charges over all classes contributes (12−2(a+b))|F|≥4|F|. The four budgets 31−4g sum to 124−4|F|. This requires |F|≤15, contradicting the rank bound |F|≥16+η.

Thus there are exactly three F classes, with 16+η≤|F|≤19. A component larger than a twin pair would force p≤5−η and hence |F|≥22+η. Therefore there are 2+η twins and 7−η singleton lows. The total low–low excess E obeys 2E≤|F|−16−η≤3, so it is zero or one. There are at least 37−2η−|F| nonregular degree-seven points and at most 21−3η−2E total low–high excess units. At least 53−η−2|F|+2E of the former consume exactly one unit. All pair intersections among the three F classes are 3–5 because the sum of any two classes is at least nine and their combined pair excess cap excludes overlap six.

For the nine independent low rows, the rank-one inverse formula in the adjacent covering-48-low-corank note applies. The table below scales the residual common norm by L=D(N−a), the regular pair offset by H=D(49/13+a), the unit-point offset by K=D(49/13+b), and the unit residual norm by R=D(N−d). The three F residual vectors have the indicated positive definite 3×3 Gram. Their actual dimension is three, so the norm of a unit-excess residual is forced by the three integer block intersection counts. Enumerate those counts 3–6. Then use the residual per-class excess budgets to bound the number of such points. There are 75 profiles and none has enough capacity.


*/
section("k=25: corank 4, shared-block projection", console => {

const table=[
  [0,22,69,85,84,64], [1,172,540,664,658,489], [1,129,405,498,492,376],
];
function determinant(L,X,Y,Z) {
  return L**3+2*X*Y*Z-L*(X*X+Y*Y+Z*Z);
}
function unitPatterns(pairs,edge) {
  const patterns = new Set();
  for (const [hasEdge,D,L,H,K,R] of table) {
    if (hasEdge!==edge) continue;
    const [X,Y,Z]=pairs.map(q=>D*q-H);
    const d=determinant(L,X,Y,Z);
    if(d<=0) throw new Error("Residual Gram is not positive definite");
    for(let a=3;a<=6;a++)for(let b=3;b<=6;b++)for(let c=3;c<=6;c++){
      const [x,y,z]=[a,b,c].map(n=>D*n-K);
      const norm=(L*L-Z*Z)*x*x+(L*L-Y*Y)*y*y+(L*L-X*X)*z*z+
        2*(Y*Z-L*X)*x*y+2*(X*Z-L*Y)*x*z+2*(X*Y-L*Z)*y*z;
      if(norm===R*d) patterns.add([a-3,b-3,c-3].join(","));
    }
  }
  return Array.from(patterns,v=>v.split(",").map(Number));
}
function maxUnits(patterns,i,capacity) {
  if(i===patterns.length)return 0;
  const cost=patterns[i];
  if(cost.every(n=>n===0))return Infinity;
  let best=0;
  for(let n=0;cost.every((k,j)=>n*k<=capacity[j]);n++){
    best=Math.max(best,n+maxUnits(patterns,i+1,capacity.map((k,j)=>k-n*cost[j])));
  }
  return best;
}
let profiles=0,survivors=0;
for(let g=6;g<=7;g++)for(let h=1;h<=Math.min(g,6);h++)for(let j=1;j<=h;j++){
  const F=g+h+j;
  if(F<16)continue;
  for(let q=3;q<=5;q++)for(let r=3;r<=5;r++)for(let s=3;s<=5;s++){
    const p=[q,r,s], sum=[g+h,g+j,h+j];
    if(p.some((m,i)=>25*m-(m-1)*sum[i]<48))continue;
    const cap=[31-4*g-(q-3)*h-(r-3)*j,31-4*h-(q-3)*g-(s-3)*j,31-4*j-(r-3)*g-(s-3)*h];
    if(cap.some(m=>m<0))continue;
    for(let eta=0;eta<=F-16;eta++)for(let e=0;e<=1;e++){
      if(2*e>F-16-eta)continue;
      profiles++;
      const need=53-eta-2*F+2*e;
      if(maxUnits(unitPatterns(p,e),0,cap)>=need)survivors++;
    }
  }
}
console.log({profiles,survivors});

});

section("k=25: corank 5, exhaustive low graph screen", console => {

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
   if(hi.length<minHigh||(floor>=24&&hi.reduce((s,h)=>s|h,0)!==8191))continue;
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
for(let eta=5;eta>=0;eta--){
 const n=5-eta, c=3+eta; let total=0, yes=[];
 for(const [twins,shape,rem] of [[c,[],n],...(n>=2?[[c-1,[four],n-2]]:[]),...(n>=4?[[c-2,[four,four],n-4],...sixComponents().map(a=>[c-1,[a],n-4])]:[])]){
  for(const {m,e} of residual(rem)){
   const floor=37-2*eta-3*rem+2*e;const result=lowProfile(twins,[...shape,m],floor);total++;if(result.feasible)yes.push({twins,shape,m,floor,first:result.first});
  }
 }
 const expected=[4,3,2,1,1,1][eta];assert.equal(yes.length,expected);console.log({eta,total,allowed:yes.map(x=>[x.twins,x.shape.map(g=>g.length),x.m,x.floor])});
}
});

section("k=25: corank 5, all surviving graph profiles", console => {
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


function check(surplus,g,twins=3+surplus) {
const singletonStart = twins;
const need=twins+g.length, deficit=g.map(row=>3-row.reduce((a,b)=>a+b,0)), extra=deficit.reduce((a,b)=>a+b,surplus);
const floor=37-2*surplus-deficit.reduce((a,b)=>a+b,0), minR=Math.ceil(floor/7);
const larger = [...(deficit.some(v=>v>0)?seven:[]),...Array.from({length:surplus},(_,i)=>masksOf(8+i)).flat()];
const columns = Array.from({length:13},(_,i)=>1<<i);
let leaves=0, candidates=0, coarse=0, profiles=0, survivors=0;
function compatible(a,b,low,chosen) {
  return size[a&b]>=3 && low.every(r=>r&a&b) && chosen.every(r=>r&a&b);
}
function fits(chosen,low,exceptional,g) {
  const left=columns.map(bit=>25-low.reduce((n,r,i)=>n+((r&bit)?(i>=singletonStart?1:2):0),0)-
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
        7*chosen.filter(r=>r&bit).length+extra>=25)){
      coarse++;
      const singleton=low.slice(singletonStart);
      const pool=larger.filter(h=>(size[h]>7||singleton.some(r=>size[r&h]>3)));
      const hits=columns.map(b=>chosen.filter(r=>r&b).length);
      const room=columns.map(b=>25-low.reduce((n,r,i)=>n+((r&b)?(i<singletonStart?2:1):0),0));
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
    if(nextHigh.length<minR||(floor>=24&&nextHigh.reduce((a,b)=>a|b,0)!==FULL))continue;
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


const zero=n=>Array.from({length:n},()=>Array(n).fill(0));
for(let e=5;e>=0;e--)console.log(check(e,zero(5-e)));
for(let e=2;e>=0;e--){const g=zero(5-e), n=g.length;g[n-2][n-1]=g[n-1][n-2]=2;console.log(check(e,g));}
console.log(check(0,Array.from({length:5},(_,i)=>Array.from({length:5},(_,j)=>Number((i<3)!==(j<3))))));
const g6=Array.from({length:6},(_,i)=>Array.from({length:6},(_,j)=>Number((i<3)!==(j<3))));
for(const e of [1,0]){const g=g6.map(r=>e?r:[...r,0]);if(!e)g.push(Array(7).fill(0));console.log(check(e,g,2+e));}
});

section("k=25: corank 6, low graph screen", console => {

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
   if(hi.length<minHigh||(floor>=24&&hi.reduce((s,h)=>s|h,0)!==8191))continue;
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

const profiles=[];
for(const e of [0,1]){
 if(e===0)profiles.push([3,[four,[[0]]],34,false]);
 else profiles.push([4,[four],35,false]);
 for(const {m,e:w} of residual(3-e)){
  profiles.push([4+e,[m],28+e+2*w,true]);
 }
}
for(const [n,g,f,okToPass] of profiles){
 const result=lowProfile(n,g,Math.max(29,f));
 if(!okToPass&&result.feasible)throw Error('C6 non-twin screen survived');
 const w=g[0].flat().reduce((a,b)=>a+b,0)/2;
 const permitted=w===0||(g[0].length===2 ? w===2 : (w===2&&(g[0].flat().includes(2)||g[0].flat().filter(x=>x===1).length===4)));
 if(okToPass&&!permitted&&result.feasible)throw Error('C6 residual screen survived');
}
console.log({lowProfiles:profiles.length,survivors:0});
});

section("k=25: corank 6, surplus two or three", console => {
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


function check(surplus) {
const singletonStart = 4 + surplus;
const larger = Array.from({length:surplus},(_,i)=>masksOf(8+i)).flat();
const columns = Array.from({length:13},(_,i)=>1<<i);
let leaves=0, candidates=0, coarse=0, profiles=0, survivors=0;
function compatible(a,b,low,chosen) {
  return size[a&b]>=3 && low.every(r=>r&a&b) && chosen.every(r=>r&a&b);
}
function fits(chosen,low,exceptional) {
  const left=columns.map(bit=>25-low.reduce((n,r,i)=>n+((r&bit)?(i>=singletonStart?1:2):0),0)-
    exceptional.filter(r=>r&bit).length);
  const coverage=chosen.map((_,i)=>columns.map(bit=>chosen.slice(i+1).filter(x=>x&bit).length));
  const singletons=low.slice(singletonStart);
  const budget=singletons.map(s=>3-exceptional.reduce((n,r)=>n+size[r&s]-3,0));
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
  if(chosen.length+available.length<5||low.slice(singletonStart).some(s=>chosen.reduce((n,r)=>n+size[r&s]-3,0)>3))return;
  if(chosen.length>=5){
    candidates++;
    if(columns.every(bit=>low.reduce((n,r,i)=>n+((r&bit)?(i>=singletonStart?1:2):0),0)+
        7*chosen.filter(r=>r&bit).length+surplus>=25)){
      coarse++;
      function exceptions(selection,pool,remaining) {
        if(remaining===0){
          profiles++;
          if(fits(chosen,low,selection)){survivors++;console.log({chosen,low,selection});}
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
    if(!ample.length)continue;
    completeHigh([...chosen,a],low,next,ample);
  }
}
function addLow(low,groups,available,high,large){
  if(low.length===7){leaves++;completeHigh([],low,high,large);return;}
  for(const x of available){
    if(groups.some(g=>{const no=g&~x,yes=g&x;return no&&yes>=2*(no&-no);}))continue;
    const filter=h=>(low.length>=singletonStart?size[x&h]>=3:size[x&h]===3)&&low.every(r=>r&x&h);
    const nextHigh=high.filter(filter);
    if(nextHigh.length<5||nextHigh.reduce((a,b)=>a|b,0)!==FULL)continue;
    const ample=large.filter(filter);
    if(!ample.length)continue;
    const next=available.filter(y=>size[y&x]===3&&low.every(z=>z&x&y));
    if(next.length<6-low.length)continue;
    addLow([...low,x],groups.flatMap(g=>[g&x,g&~x].filter(Boolean)),next,nextHigh,ample);
  }
}
addLow([],[FULL],six,seven,larger);
return {surplus,leaves,candidates,coarse,profiles,survivors};
}
for (const surplus of [3,2]) console.log(check(surplus));




});

section("k=25: corank 6, nonzero residual edges", console => {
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

function verify(twins, graph, surplus) {
  const k = 25;
  const cap = Math.floor((k + 6) / 4);
  const minHigh = 4;
  const exceptionCap = 9;
  let leaves = 0, families = 0, survivors = 0;



  let exactProfiles=0, exactSurvivors=0;
  const deficits=graph.map(row=>3-row.reduce((a,b)=>a+b,0));
  const extraCap=deficits.reduce((a,b)=>a+b,0)+surplus;
  const cols=Array.from({length:13},(_,j)=>1<<j);
  function compatible(a,b,low,chosen){
    return size[a&b]>=3&&low.every(r=>r&a&b)&&chosen.every(r=>r&a&b);
  }
  function fits(chosen,remaining){
    const tail=chosen.map((_,i)=>cols.map(b=>chosen.slice(i+1).filter(h=>h&b).length));
    function sizeClass(i,usedEight) {
      if(i===chosen.length)return remaining.every(n=>n===0);
      let lo=1,hi=7;
      for(const [j,b] of cols.entries()){
        const count=tail[i][j];
        const max=7*count;
        if(chosen[i]&b){
          lo=Math.max(lo,remaining[j]-max);
          hi=Math.min(hi,remaining[j]-count);
        }else if(remaining[j]<count||remaining[j]>max)return false;
      }
      for(let q=lo;q<=hi;q++){
        for(const [j,b] of cols.entries())if(chosen[i]&b)remaining[j]-=q;
        const ok=sizeClass(i+1,usedEight||q===8);
        for(const [j,b] of cols.entries())if(chosen[i]&b)remaining[j]+=q;
        if(ok)return true;
      }
      return false;
    }
    return sizeClass(0,false);
  }
  function complete(chosen,low,available){
    if(chosen.length+available.length<5)return;
    if(chosen.length>=5){
      families++;
      const capacity=cols.map(b=>25-low.reduce((n,r,i)=>n+((r&b)?(i<twins?2:1):0),0));
      const highCap=cols.map(b=>{const hits=chosen.filter(h=>h&b).length;return 7*hits});
      if(capacity.every((n,j)=>n<=highCap[j]+extraCap)){
        survivors++;
        const singleton=low.slice(twins);
        const exceptional=seven.filter(h=>low.slice(0,twins).every(r=>size[r&h]===3)&&
          singleton.every(r=>size[r&h]>=3)&&singleton.some(r=>size[r&h]>3)&&
          low.every((r,i)=>low.slice(i+1).every(q=>r&q&h))&&
          chosen.every((a,i)=>compatible(a,h,low,chosen.slice(i+1))));
        function addEx(sel,pool,budget,need){
          if(budget.every(n=>n===0)){
            exactProfiles++;
            if(fits(chosen,[...need])){exactSurvivors++;console.log({chosen,low,sel});}
            return;
          }
          if(need.some((n,j)=>n>highCap[j]+budget.reduce((a,b)=>a+b,0)))return;
          for(let i=0;i<pool.length;i++){
            const h=pool[i],cost=singleton.map(r=>size[r&h]-3);
            if(cost.some((n,j)=>n>budget[j]))continue;
            const next=pool.slice(i+1).filter(q=>compatible(q,h,low,[...chosen,...sel]));
            for(let multiplicity=1;cost.every((n,j)=>n*multiplicity<=budget[j]);multiplicity++){
              addEx([...sel,h],next,budget.map((n,j)=>n-cost[j]*multiplicity),
                need.map((n,j)=>n-((h&cols[j])?multiplicity:0)));
            }
          }
        }
        
        if(surplus===0)addEx([],exceptional,deficits,capacity);
        else for (const h of eight) {
          if(!low.slice(0,twins).every(r=>size[r&h]===3)||
             singleton.some((r,j)=>size[r&h]<3||size[r&h]-3>deficits[j])||
             !low.every((r,i)=>low.slice(i+1).every(q=>r&q&h))||
             !chosen.every((a,i)=>compatible(a,h,low,chosen.slice(i+1))))continue;
          addEx([h],exceptional.filter(q=>compatible(h,q,low,chosen)),
            deficits.map((n,j)=>n+3-size[h&singleton[j]]),capacity.map((n,j)=>n-Number(Boolean(h&cols[j]))));
        }
      }
    }
    for(let i=0;i<available.length;i++){
      const h=available[i];
      complete([...chosen,h],low,available.slice(i+1).filter(q=>compatible(q,h,low,chosen)));
    }
  }
function addLow(low,groups,available,high,large){
  if(low.length===7){leaves++;complete([],low,high);return;}
  for(const x of available){
    if(groups.some(g=>{const no=g&~x,yes=g&x;return no&&yes>=2*(no&-no);}))continue;
    const filter=h=>size[x&h]===3&&low.every(r=>r&x&h);
    const nextHigh=high.filter(filter);
    if(nextHigh.length<5||nextHigh.reduce((a,b)=>a|b,0)!==FULL)continue;
    const selected=[...low,x],j=selected.length;
    const next=j===7?[]:(low.length<twins?available:six).filter(y=>
      selected.every((z,i)=>size[y&z]===3+(i<twins?0:graph[i-twins][j-twins])&&
         selected.slice(0,i).every(h=>h&y&z)));
    if(low.length<twins-1&&next.length<6-low.length)continue;
    addLow([...low,x],groups.flatMap(g=>[g&x,g&~x].filter(Boolean)),next,nextHigh,[]);
  }
}

  addLow([],[FULL],six,seven,[]);
  return {leaves,families,survivors,exactProfiles,exactSurvivors};
}
for(const [twins,graph,surplus] of [
[4,[[0,0,0],[0,0,2],[0,2,0]],0],[4,[[0,0,1],[0,0,1],[1,1,0]],0],[5,[[0,2],[2,0]],1]
]) console.log({twins,graph,surplus,...verify(twins,graph,surplus)});




});

section("k=25: corank 6, surplus zero with isolated singleton masks", console => {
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

function verify() {
  const k = 25;
  const cap = Math.floor((k + 6) / 4);
  const minHigh = 4;
  const exceptionCap = 9;
  let leaves = 0, families = 0, survivors = 0;



  let exactProfiles=0, exactSurvivors=0;
  const cols=Array.from({length:13},(_,j)=>1<<j);
  function compatible(a,b,low,chosen){
    return size[a&b]>=3&&low.every(r=>r&a&b)&&chosen.every(r=>r&a&b);
  }
  function fits(chosen,remaining){
    const tail=chosen.map((_,i)=>cols.map(b=>chosen.slice(i+1).filter(h=>h&b).length));
    function sizeClass(i,usedEight) {
      if(i===chosen.length)return remaining.every(n=>n===0);
      let lo=1,hi=7;
      for(const [j,b] of cols.entries()){
        const count=tail[i][j];
        const max=7*count;
        if(chosen[i]&b){
          lo=Math.max(lo,remaining[j]-max);
          hi=Math.min(hi,remaining[j]-count);
        }else if(remaining[j]<count||remaining[j]>max)return false;
      }
      for(let q=lo;q<=hi;q++){
        for(const [j,b] of cols.entries())if(chosen[i]&b)remaining[j]-=q;
        const ok=sizeClass(i+1,usedEight||q===8);
        for(const [j,b] of cols.entries())if(chosen[i]&b)remaining[j]+=q;
        if(ok)return true;
      }
      return false;
    }
    return sizeClass(0,false);
  }
  function complete(chosen,low,available){
    if(chosen.length+available.length<4)return;
    if(chosen.length>=4){
      families++;
      const capacity=cols.map(b=>25-low.reduce((n,r,i)=>n+((r&b)?(i<4?2:1):0),0));
      const highCap=cols.map(b=>{const hits=chosen.filter(h=>h&b).length;return 7*hits});
      if(capacity.every((n,j)=>n<=highCap[j]+9)){
        survivors++;
        const singleton=low.slice(4);
        const exceptional=seven.filter(h=>low.slice(0,4).every(r=>size[r&h]===3)&&
          singleton.every(r=>size[r&h]>=3)&&singleton.some(r=>size[r&h]>3)&&
          low.every((r,i)=>low.slice(i+1).every(q=>r&q&h))&&
          chosen.every((a,i)=>compatible(a,h,low,chosen.slice(i+1))));
        function addEx(sel,pool,budget,need){
          if(budget.every(n=>n===0)){
            exactProfiles++;
            if(fits(chosen,[...need])){exactSurvivors++;console.log({chosen,low,sel});}
            return;
          }
          if(need.some((n,j)=>n>highCap[j]+budget.reduce((a,b)=>a+b,0)))return;
          for(let i=0;i<pool.length;i++){
            const h=pool[i],cost=singleton.map(r=>size[r&h]-3);
            if(cost.some((n,j)=>n>budget[j]))continue;
            const next=pool.slice(i+1).filter(q=>compatible(q,h,low,[...chosen,...sel]));
            for(let multiplicity=1;cost.every((n,j)=>n*multiplicity<=budget[j]);multiplicity++){
              addEx([...sel,h],next,budget.map((n,j)=>n-cost[j]*multiplicity),
                need.map((n,j)=>n-((h&cols[j])?multiplicity:0)));
            }
          }
        }
        addEx([],exceptional,[3,3,3],capacity);
      }
    }
    for(let i=0;i<available.length;i++){
      const h=available[i];
      complete([...chosen,h],low,available.slice(i+1).filter(q=>compatible(q,h,low,chosen)));
    }
  }
function addLow(low,groups,available,high,large){
  if(low.length===7){leaves++;complete([],low,high);return;}
  for(const x of available){
    if(groups.some(g=>{const no=g&~x,yes=g&x;return no&&yes>=2*(no&-no);}))continue;
    const filter=h=>size[x&h]===3&&low.every(r=>r&x&h);
    const nextHigh=high.filter(filter);
    if(nextHigh.length<4||nextHigh.reduce((a,b)=>a|b,0)!==FULL)continue;
    const next=available.filter(y=>size[y&x]===3&&low.every(z=>z&x&y));
    if(next.length<6-low.length)continue;
    addLow([...low,x],groups.flatMap(g=>[g&x,g&~x].filter(Boolean)),next,nextHigh,[]);
  }
}

  addLow([],[FULL],six,seven,[]);
  return {leaves,families,survivors,exactProfiles,exactSurvivors};
}
console.log(verify());



});

section("k=25: corank 6, surplus one with isolated singleton masks", console => {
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

function verify() {
  const k = 25;
  const cap = Math.floor((k + 6) / 4);
  const minHigh = 4;
  const exceptionCap = 7;
  let leaves = 0, families = 0, survivors = 0;



  let exactProfiles=0, exactSurvivors=0;
  const cols=Array.from({length:13},(_,j)=>1<<j);
  function compatible(a,b,low,chosen){
    return size[a&b]>=3&&low.every(r=>r&a&b)&&chosen.every(r=>r&a&b);
  }
  function fits(chosen,remaining){
    const tail=chosen.map((_,i)=>cols.map(b=>chosen.slice(i+1).filter(h=>h&b).length));
    function sizeClass(i,usedEight) {
      if(i===chosen.length)return remaining.every(n=>n===0);
      let lo=1,hi=7;
      for(const [j,b] of cols.entries()){
        const count=tail[i][j];
        const max=7*count;
        if(chosen[i]&b){
          lo=Math.max(lo,remaining[j]-max);
          hi=Math.min(hi,remaining[j]-count);
        }else if(remaining[j]<count||remaining[j]>max)return false;
      }
      for(let q=lo;q<=hi;q++){
        for(const [j,b] of cols.entries())if(chosen[i]&b)remaining[j]-=q;
        const ok=sizeClass(i+1,usedEight||q===8);
        for(const [j,b] of cols.entries())if(chosen[i]&b)remaining[j]+=q;
        if(ok)return true;
      }
      return false;
    }
    return sizeClass(0,false);
  }
  function complete(chosen,low,available){
    if(chosen.length+available.length<5)return;
    if(chosen.length>=5){
      families++;
      const capacity=cols.map(b=>25-low.reduce((n,r,i)=>n+((r&b)?(i<5?2:1):0),0));
      const highCap=cols.map(b=>{const hits=chosen.filter(h=>h&b).length;return 7*hits});
      if(capacity.every((n,j)=>n<=highCap[j]+7)){
        survivors++;
        const singleton=low.slice(5);
        const exceptional=seven.filter(h=>low.slice(0,5).every(r=>size[r&h]===3)&&
          singleton.every(r=>size[r&h]>=3)&&singleton.some(r=>size[r&h]>3)&&
          low.every((r,i)=>low.slice(i+1).every(q=>r&q&h))&&
          chosen.every((a,i)=>compatible(a,h,low,chosen.slice(i+1))));
        function addEx(sel,pool,budget,need){
          if(budget.every(n=>n===0)){
            exactProfiles++;
            if(fits(chosen,[...need])){exactSurvivors++;console.log({chosen,low,sel});}
            return;
          }
          if(need.some((n,j)=>n>highCap[j]+budget.reduce((a,b)=>a+b,0)))return;
          for(let i=0;i<pool.length;i++){
            const h=pool[i],cost=singleton.map(r=>size[r&h]-3);
            if(cost.some((n,j)=>n>budget[j]))continue;
            const next=pool.slice(i+1).filter(q=>compatible(q,h,low,[...chosen,...sel]));
            for(let multiplicity=1;cost.every((n,j)=>n*multiplicity<=budget[j]);multiplicity++){
              addEx([...sel,h],next,budget.map((n,j)=>n-cost[j]*multiplicity),
                need.map((n,j)=>n-((h&cols[j])?multiplicity:0)));
            }
          }
        }

        const degreeEight=eight.filter(h=>low.slice(0,5).every(r=>size[r&h]===3)&&
          singleton.every(r=>size[r&h]>=3&&size[r&h]<=6)&&
          low.every((r,i)=>low.slice(i+1).every(q=>r&q&h))&&
          chosen.every((a,i)=>compatible(a,h,low,chosen.slice(i+1))));
        for(const h of degreeEight){
          const budget=singleton.map(r=>6-size[h&r]);
          const left=capacity.map((n,j)=>n-Number(Boolean(h&cols[j])));
          addEx([h],exceptional.filter((q)=>compatible(h,q,low,chosen)),budget,left);
        }
      }
    }
    for(let i=0;i<available.length;i++){
      const h=available[i];
      complete([...chosen,h],low,available.slice(i+1).filter(q=>compatible(q,h,low,chosen)));
    }
  }
function addLow(low,groups,available,high,large){
  if(low.length===7){leaves++;complete([],low,high);return;}
  for(const x of available){
    if(groups.some(g=>{const no=g&~x,yes=g&x;return no&&yes>=2*(no&-no);}))continue;
    const filter=h=>size[x&h]===3&&low.every(r=>r&x&h);
    const nextHigh=high.filter(filter);
    if(nextHigh.length<5||nextHigh.reduce((a,b)=>a|b,0)!==FULL)continue;
    const next=available.filter(y=>size[y&x]===3&&low.every(z=>z&x&y));
    if(next.length<6-low.length)continue;
    addLow([...low,x],groups.flatMap(g=>[g&x,g&~x].filter(Boolean)),next,nextHigh,[]);
  }
}

  addLow([],[FULL],six,seven,[]);
  return {leaves,families,survivors,exactProfiles,exactSurvivors};
}
console.log(verify());



});

section("k=25: corank 7", console => {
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
const singletonStart = 5 + surplus;
const larger = Array.from({length:surplus},(_,i)=>masksOf(8+i)).flat();
const columns = Array.from({length:13},(_,i)=>1<<i);
let leaves=0, candidates=0, coarse=0, profiles=0, survivors=0;
function compatible(a,b,low,chosen) {
  return size[a&b]>=3 && low.every(r=>r&a&b) && chosen.every(r=>r&a&b);
}
function fits(chosen,low,exceptional) {
  const left=columns.map(bit=>25-low.reduce((n,r,i)=>n+((r&bit)?(i>=singletonStart?1:2):0),0)-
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
  if(chosen.length+available.length<5||low.slice(singletonStart).some(s=>chosen.reduce((n,r)=>n+size[r&s]-3,0)>3-excess))return;
  if(chosen.length>=5){
    candidates++;
    if(columns.every(bit=>low.reduce((n,r,i)=>n+((r&bit)?(i>=singletonStart?1:2):0),0)+
        7*chosen.filter(r=>r&bit).length+surplus>=25)){
      coarse++;
      function exceptions(selection,pool,remaining) {
        if(remaining===0){
          profiles++;
          if(fits(chosen,low,selection)){survivors++;console.log({chosen,low,selection});}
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
  if(low.length===6){leaves++;completeHigh([],low,high,large);return;}
  for(const x of available){
    if(groups.some(g=>{const no=g&~x,yes=g&x;return no&&yes>=2*(no&-no);}))continue;
    const filter=h=>(low.length>=singletonStart?size[x&h]>=3:size[x&h]===3)&&low.every(r=>r&x&h);
    const nextHigh=high.filter(filter);
    if(nextHigh.length<5||nextHigh.reduce((a,b)=>a|b,0)!==FULL)continue;
    const ample=large.filter(filter);
    if(surplus>0&&!ample.length)continue;
    const next=available.filter(y=>size[y&x]===3+(low.length===5?excess:0)&&low.every(z=>z&x&y));
    if(next.length<5-low.length)continue;
    addLow([...low,x],groups.flatMap(g=>[g&x,g&~x].filter(Boolean)),next,nextHigh,ample);
  }
}
addLow([],[FULL],six,seven,larger);
return {surplus,excess,leaves,candidates,coarse,profiles,survivors};
}
for (const profile of [[1,0],[0,0]]) console.log(check(...profile));




});


// covering-50-multiplicity-two.js
{

const w=new Uint8Array(2048); for(let m=1;m<w.length;m++)w[m]=w[m>>1]+(m&1);
function check(q,s) {
 const p=4,r=p+q,n=11-r;
 const masks=[];
 for(let m=0;m<2048;m++){
   const pi=w[m&15],qi=w[(m>>4)&((1<<q)-1)];
   if(w[m]!==5||pi<2||qi<2)continue;
   const pairs=Array.from({length:s},(_,i)=>w[m&((1<<i)|(1<<(4+i)))]);
   if(pairs.includes(0)||pairs.filter(x=>x===2).length>1)continue;
   const mate=pairs.indexOf(2),pExtra=pi-2,qExtra=qi-2;
   const limit=3+Number(mate>=0)-pExtra-qExtra;
   masks.push({m,mate,pExtra,qExtra,limit,index:Array.from({length:11},(_,j)=>j).filter(j=>m&(1<<j))});
 }
 const groups=[Array.from({length:4-s},(_,i)=>s+i),Array.from({length:q-s},(_,i)=>4+s+i),
    Array.from({length:n},(_,i)=>r+i)];
 const d=Array(11).fill(0);
 let states=0,coarse=0,found=0;const examples=[];
 function test(total){
   if(total<1)return;
   states++;
   const min=r+1+total;
   const possible=masks.filter(x=>x.index.reduce((sum,i)=>sum+d[i],0)>=(x.mate<0?7:6));
   function cap(list){return list.reduce((n,x)=>n+(x.mate<0&&x.limit===3?2:1),0);}
   if(cap(possible)<min)return;
   coarse++;
   const spots=d.map((v,i)=>(i<r?12:13)-v);
   const cache={};
   function sharedOK(a,b) {
     const both=a&b;
     if(cache[both]===undefined)cache[both]=d.reduce((sum,v,i)=>sum+((both&(1<<i))?13+v:0),0)>=24;
     return cache[both];
   }
   function choose(left,list,num,pBudget,qBudget){
     if(num>=min)return true;
     if(num+cap(left)<min)return false;
     for(let i=0;i<left.length;i++){
       const x=left[i];
       if(x.pExtra>pBudget||x.qExtra>qBudget)continue;
       const row=list.map(y=>w[y.m&x.m]-2);
       if(row.some((e,j)=>e<0||e>list[j].limit))continue;
       const cross=row.reduce((n,e,j)=>n+e*list[j].amount,0);
       if(cross>x.limit)continue;
       const next=left.slice(i+1).filter(y=>(x.mate<0||x.mate!==y.mate)&&w[x.m&y.m]>=2&&sharedOK(x.m,y.m));
       for(let m=1;m<=(x.mate<0&&x.limit===3?2:1);m++){
         if(x.index.some(j=>spots[j]<m)||(m-1)*3+cross>x.limit||
            row.some((e,j)=>e*m>list[j].limit))continue;
         x.index.forEach(j=>spots[j]-=m);
         const ok=choose(next,[...list.map((y,j)=>({...y,limit:y.limit-row[j]*m})),
           {...x,amount:m,limit:x.limit-cross-(m-1)*3}],num+m,pBudget-x.pExtra*m,qBudget-x.qExtra*m);
         x.index.forEach(j=>spots[j]+=m);
         if(ok)return true;
       }
     }
     return false;
   }
   if(choose(possible,[],0,4,q===4?4:29)){
      found++; if(examples.length<5)examples.push({d:[...d],min,lowMasks:possible.length});
   }
 }
 function unpaired(g,i,lo,budget,total){
   if(g===3){test(total);return;}
   if(i===groups[g].length){unpaired(g+1,0,-6,budget,total);return;}
   for(let a=lo;a<=5;a++){
     const cost=a*a+(g<2?a:0);
     if(cost>budget)continue;
     d[groups[g][i]]=a;unpaired(g,i+1,a,budget-cost,total+a);
   }
 }
 function paired(i,lo,budget){
   if(i===s){unpaired(0,0,-6,budget,-s);return;}
   for(let a=lo;a<=4;a++){
     const cost=2*a*(a+1);if(cost>budget)continue;
     d[i]=a;d[4+i]=-1-a;paired(i+1,a,budget-cost);
   }
 }
 paired(0,-5,131-13*r+s);
 return {q,s,states,coarse,found,examples};
}

for(const q of [4,5])for(let s=0;s<=4;s++)console.log(check(q,s));

}

// covering-50-small-mask-corrected.js
{

const w = new Uint8Array(8192);
for (let i=1;i<w.length;i++) w[i]=w[i>>1]+(i&1);
const six = Array.from({length:8192},(_,i)=>i).filter(i=>w[i]===6);
const classBits=[1,2,4,8];
const core=[14,13,11,7];
const options=Array.from({length:15},(_,i)=>i).sort((a,b)=>w[b]-w[a]||a-b);
const pairs=classBits.flatMap((a,i)=>classBits.slice(i+1).map((b,j)=>[a,b,i,i+j+1]));
let distributions=0, families=0, survivors=0, lowProfiles=0, highProfiles=0;
const byEta=Array(7).fill(0), survivorsByEta=Array(7).fill(0), examples=[];
for(let a=6;a<=8;a++)for(let b=1;b<=Math.min(a, a===8?6:7);b++)
for(let c=1;c<=b;c++)for(let d=1;d<=c;d++){
  const sizes=[a,b,c,d], total=a+b+c+d;
  if(total!==26)continue;
  distributions++;
  const budgets=sizes.map(n=>32-4*n);
  const limit=pairs.map(([_,__,i,j])=>1+Math.min(Math.floor(budgets[i]/sizes[j]),Math.floor(budgets[j]/sizes[i])));
  const counts=[0,0,0,0,0,0], rowSums=[0,0,0,0];
  function emit(trace) {
    if(counts.some((n,i)=>n<1||(n===1&&sizes[pairs[i][2]]+sizes[pairs[i][3]]>14)))return;
    families++;
    const f=classBits.map(b=>trace.reduce((m,t,i)=>m|((t&b)?1<<i:0),0));
    const mixed=pairs.map(([_,__,i,j])=>f[i]&f[j]);
    const low=six.filter(x=>f.every(y=>w[x&y]===3)&&mixed.every(y=>x&y));
    if (low.length<3) return;
    const countsByMask=low.map(x=>mixed.map(y=>w[x&y]));

    const base=mixed.map((m,i)=>{
      const [,__,j,l]=pairs[i];
      return w[m]*26-(w[m]-1)*(sizes[j]+sizes[l])-50-f.reduce((sum,h,z)=>
        sum+((z===j||z===l)?0:sizes[z]*(w[m&h]-1)),0);
    });
    if(base.some(n=>n<0))return;
    const excess=[[0,0,1,2],[0,0,2,1],[1,2,0,0],[2,1,0,0]];
    const desired=(i,j)=>3+(i>=2&&i<6&&j>=2&&j<6?excess[i-2][j-2]:0);
    function choose(list,deficits){
      if(list.length===10){survivors++;return;}
      for(let i=0;i<low.length;i++){
        const x=low[i], j=list.length;
        if(list.some((y,k)=>w[x&y]!==desired(k,j)||
            f.some(h=>!(h&x&y))||list.slice(0,k).some(z=>!(x&y&z))))continue;
        const d=deficits.map((n,k)=>n-(j<2?2:1)*(countsByMask[i][k]-1));
        if(d.some(n=>n<0))continue;
        choose([...list,x],d);
      }
    }
    choose([],base);
  }
  function visit(trace,first){
    const left=13-trace.length;
    if(left===0){if(rowSums.every(n=>n===4))emit(trace);return;}
    for(let z=first;z<options.length;z++){
      const t=options[z];
      const tags=classBits.map(b=>Boolean(t&b));
      if(rowSums.some((n,i)=>n+Number(tags[i])>4||n+Number(tags[i])+left-1<4))continue;
      const p=pairs.map(([u,v])=>Boolean((t&u)&&(t&v)));
      if(counts.some((n,i)=>n+Number(p[i])>limit[i]||n+Number(p[i])+left-1<1))continue;
      const costs=pairs.reduce((cost,[_,__,i,j],k)=>{
        const extra=Math.max(0,counts[k]+Number(p[k])-1);
        cost[i]+=sizes[j]*extra;cost[j]+=sizes[i]*extra;return cost;
      },[0,0,0,0]);
      if(costs.some((n,i)=>n>budgets[i]))continue;
      tags.forEach((on,i)=>{if(on)rowSums[i]++});
      p.forEach((on,i)=>{if(on)counts[i]++});
      visit([...trace,t],z);
      tags.forEach((on,i)=>{if(on)rowSums[i]--});
      p.forEach((on,i)=>{if(on)counts[i]--});
    }
  }
  visit(core,0);
}
console.log({distributions,families,byEta,survivors,survivorsByEta,lowProfiles,highProfiles,examples});


}
{
const w=new Uint8Array(8192);
for(let i=1;i<w.length;i++)w[i]=w[i>>1]+(i&1);
function check(high, budget = [4,4], tightAC = false) {
  const pairs=high.flatMap((a,i)=>high.slice(i+1).map(b=>a&b));
  const low=Array.from({length:8192},(_,i)=>i).filter(x=>w[x]===6&&
    high.every(h=>w[x&h]===3)&&pairs.every(p=>x&p)&&w[x&pairs[0]]===1&&(!tightAC||w[x&pairs[1]]===1));
  let best=0;
  function visit(chosen,left,budget) {
    best=Math.max(best,chosen.length);
    for(let i=0;i<left.length&&chosen.length+left.length-i>best;i++){
      const x=left[i],next=budget.map((n,j)=>n-(w[x&pairs[j+1]]-1));
      if(next.some(n=>n<0))continue;
      visit([...chosen,x],left.slice(i+1).filter(y=>w[x&y]===3&&
        high.every(z=>z&x&y)&&chosen.every(z=>z&x&y)),next);
    }
  }
  visit([],low,high.length===3?budget:[]);
  return [low.length,best];
}
console.log(check([127,1927]),check([415,1639,6265]),check([799,1255,2297],[0,18],true));

}

// covering-50-corank-four-noncommon.js
{

const w = new Uint8Array(8192);
for (let i=1;i<w.length;i++) w[i]=w[i>>1]+(i&1);
const six = Array.from({length:8192},(_,i)=>i).filter(i=>w[i]===6);
const classBits=[1,2,4,8];
const core=[14,13,11,7];
const options=Array.from({length:15},(_,i)=>i).sort((a,b)=>w[b]-w[a]||a-b);
const pairs=classBits.flatMap((a,i)=>classBits.slice(i+1).map((b,j)=>[a,b,i,i+j+1]));
let distributions=0, families=0, survivors=0, lowProfiles=0, highProfiles=0;
const byEta=Array(7).fill(0), survivorsByEta=Array(7).fill(0), examples=[];
for(let a=5;a<=8;a++)for(let b=1;b<=Math.min(a, a===8?6:7);b++)
for(let c=1;c<=b;c++)for(let d=1;d<=c;d++){
  const sizes=[a,b,c,d], total=a+b+c+d;
  if(total<20)continue;
  distributions++;
  const budgets=sizes.map(n=>32-4*n);
  const limit=pairs.map(([_,__,i,j])=>1+Math.min(Math.floor(budgets[i]/sizes[j]),Math.floor(budgets[j]/sizes[i])));
  const counts=[0,0,0,0,0,0], rowSums=[0,0,0,0];
  function emit(trace) {
    if(counts.some((n,i)=>n<1||(n===1&&sizes[pairs[i][2]]+sizes[pairs[i][3]]>14)))return;
    families++;
    const f=classBits.map(b=>trace.reduce((m,t,i)=>m|((t&b)?1<<i:0),0));
    const mixed=pairs.map(([_,__,i,j])=>f[i]&f[j]);
    const low=six.filter(x=>f.every(y=>w[x&y]===3)&&mixed.every(y=>x&y));
    if (low.length<3) return;
    const countsByMask=low.map(x=>mixed.map(y=>w[x&y]));
    for(let eta=0;eta<=Math.min(6,total-20);eta++){
      byEta[eta]++;
      const twins=3+eta;
      const duplicateBudgets=mixed.map((m,i)=>{
        const [,__,j,l]=pairs[i];
        return w[m]*26-(w[m]-1)*(sizes[j]+sizes[l])-50;
      });
      const regularDuplicateCosts=mixed.map((m,i)=>f.reduce((sum,h,j)=>{
        return sum+((j===pairs[i][2]||j===pairs[i][3])?0:sizes[j]*(w[m&h]-1));
      },0));
      const remain=duplicateBudgets.map((n,i)=>n-regularDuplicateCosts[i]);
      if(remain.some(n=>n<0))continue;

      const remainingHigh = 50-12-eta-total;
      const fullHigh=Array.from({length:8192},(_,x)=>x).filter(x=>
        w[x]>=7&&w[x]<=7+eta&&f.every(y=>w[x&y]>=3)&&mixed.every(y=>x&y));
      function addSingletons(twinMasks, chosen, available, remaining, degrees) {
        if(chosen.length===6-eta){
          if(degrees.reduce((n,r)=>n+3-r,0)<remainingHigh-eta)return false;
          const known=[
            ...f.map((h,i)=>[h,sizes[i]]),
            ...twinMasks.map(h=>[h,2]),
            ...chosen.map(h=>[h,1]),
          ];
          const capacity=Array.from({length:13},(_,j)=>26-known.reduce(
            (n,[r,count])=>n+((r&(1<<j))?count:0),0));
          if(capacity.some(n=>n<0))return false;
          if(known.some(([a],i)=>known.slice(i).some(([b],j)=>{
            if(j===0&&known[i][1]===1)return false;
            return capacity.reduce((n,s,k)=>n+(((a&b)&(1<<k))?s:0),0)<remainingHigh;
          })))return false;
          lowProfiles++;
          const hi=fullHigh.filter(h=>twinMasks.every(x=>w[h&x]===3)&&
            chosen.every((x,i)=>w[h&x]>=3&&w[h&x]-3<=3-degrees[i])&&
            (w[h]>7||chosen.some(x=>w[h&x]>3))&&
            known.every(([a],i)=>known.slice(i+1).every(([b])=>h&a&b)));
          if(!hi.length||capacity.some((n,j)=>n>0&&hi.every(h=>!(h&(1<<j)))))return false;
          highProfiles++;
          return true;
        }
        for(let j=0;j<available.length&&chosen.length+available.length-j>=6-eta;j++){
          const i=available[j],x=low[i];
          const next=remaining.map((n,k)=>n-(countsByMask[i][k]-1));
          if(next.some(n=>n<0))continue;
          const excess=chosen.map(y=>w[x&y]-3), totalExcess=excess.reduce((a,b)=>a+b,0);
          if(totalExcess>3||degrees.some((d,k)=>d+excess[k]>3))continue;
          const pool=available.slice(j+1).filter(q=>w[low[q]&x]>=3&&
            f.every(y=>y&low[q]&x)&&[...twinMasks,...chosen].every(z=>z&low[q]&x));
          if(addSingletons(twinMasks,[...chosen,x],pool,next,[...degrees.map((d,k)=>d+excess[k]),totalExcess]))return true;
        }
        return false;
      }
      function visit(chosen,available,remaining) {
        if(chosen.length===twins) {
          const pool=low.flatMap((x,i)=>chosen.every(y=>w[x&y]===3&&f.every(z=>z&x&y))&&
            chosen.every((y,j)=>chosen.slice(j+1).every(z=>x&y&z))?[i]:[]);
          return addSingletons(chosen,[],pool,remaining,[]);
        }
        for(let j=0;j<available.length&&chosen.length+available.length-j>=twins;j++){
          const i=available[j], x=low[i];
          const next=remaining.map((n,k)=>n-2*(countsByMask[i][k]-1));
          if(next.some(n=>n<0))continue;
          const pool=available.slice(j+1).filter(q=>w[low[q]&x]===3&&
            f.every(y=>y&low[q]&x)&&chosen.every(z=>z&low[q]&x));
          if(visit([...chosen,x],pool,next))return true;
        }
        return false;
      }
      if(!visit([],low.map((_,i)=>i),remain))continue;
      survivors++;survivorsByEta[eta]++;
      if(examples.length<8)examples.push({sizes,eta,trace,low:low.length});
    }
  }
  function visit(trace,first){
    const left=13-trace.length;
    if(left===0){if(rowSums.every(n=>n===4))emit(trace);return;}
    for(let z=first;z<options.length;z++){
      const t=options[z];
      const tags=classBits.map(b=>Boolean(t&b));
      if(rowSums.some((n,i)=>n+Number(tags[i])>4||n+Number(tags[i])+left-1<4))continue;
      const p=pairs.map(([u,v])=>Boolean((t&u)&&(t&v)));
      if(counts.some((n,i)=>n+Number(p[i])>limit[i]||n+Number(p[i])+left-1<1))continue;
      const costs=pairs.reduce((cost,[_,__,i,j],k)=>{
        const extra=Math.max(0,counts[k]+Number(p[k])-1);
        cost[i]+=sizes[j]*extra;cost[j]+=sizes[i]*extra;return cost;
      },[0,0,0,0]);
      if(costs.some((n,i)=>n>budgets[i]))continue;
      tags.forEach((on,i)=>{if(on)rowSums[i]++});
      p.forEach((on,i)=>{if(on)counts[i]++});
      visit([...trace,t],z);
      tags.forEach((on,i)=>{if(on)rowSums[i]--});
      p.forEach((on,i)=>{if(on)counts[i]--});
    }
  }
  visit(core,0);
}
console.log({distributions,families,byEta,survivors,survivorsByEta,lowProfiles,highProfiles,examples});


}

// covering-50-corank-five-positive-surplus.js
{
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


function check(surplus) {
const singletonStart = 4 + surplus;
const larger = Array.from({length:surplus},(_,i)=>masksOf(8+i)).flat();
const columns = Array.from({length:13},(_,i)=>1<<i);
let leaves=0, candidates=0, coarse=0, profiles=0, survivors=0;
function compatible(a,b,low,chosen) {
  return size[a&b]>=3 && low.every(r=>r&a&b) && chosen.every(r=>r&a&b);
}
function fits(chosen,low,exceptional) {
  const left=columns.map(bit=>26-low.reduce((n,r,i)=>n+((r&bit)?(i>=singletonStart?1:2):0),0)-
    exceptional.filter(r=>r&bit).length);
  const coverage=chosen.map((_,i)=>columns.map(bit=>chosen.slice(i+1).filter(x=>x&bit).length));
  const singletons=low.slice(singletonStart);
  const budget=singletons.map(s=>3-exceptional.reduce((n,r)=>n+size[r&s]-3,0));
  function visit(i,balance) {
    if(balance.some(n=>n<0))return false;
    if(i===chosen.length)return balance.every(n=>n===0)&&left.every(x=>x===0);
    let lo=1,hi=8;
    for(let j=0;j<13;j++){
      const count=coverage[i][j];
      if(chosen[i]&columns[j]){
        lo=Math.max(lo,left[j]-8*count);
        hi=Math.min(hi,left[j]-count);
      }else if(left[j]<count||left[j]>8*count)return false;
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
  if(chosen.length+available.length<5||low.slice(singletonStart).some(s=>chosen.reduce((n,r)=>n+size[r&s]-3,0)>3))return;
  if(chosen.length>=5){
    candidates++;
    if(columns.every(bit=>low.reduce((n,r,i)=>n+((r&bit)?(i>=singletonStart?1:2):0),0)+
        8*chosen.filter(r=>r&bit).length+surplus>=26)){
      coarse++;
      function exceptions(selection,pool,remaining) {
        if(remaining===0){
          profiles++;
          if(fits(chosen,low,selection)){survivors++;console.log({chosen,low,selection});}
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
    if(!ample.length)continue;
    completeHigh([...chosen,a],low,next,ample);
  }
}
function addLow(low,groups,available,high,large){
  if(low.length===8){leaves++;completeHigh([],low,high,large);return;}
  for(const x of available){
    if(groups.some(g=>{const no=g&~x,yes=g&x;return no&&yes>=2*(no&-no);}))continue;
    const filter=h=>(low.length>=singletonStart?size[x&h]>=3:size[x&h]===3)&&low.every(r=>r&x&h);
    const nextHigh=high.filter(filter);
    if(nextHigh.length<5||nextHigh.reduce((a,b)=>a|b,0)!==FULL)continue;
    const ample=large.filter(filter);
    if(!ample.length)continue;
    const next=available.filter(y=>size[y&x]===3&&low.every(z=>z&x&y));
    if(next.length<7-low.length)continue;
    addLow([...low,x],groups.flatMap(g=>[g&x,g&~x].filter(Boolean)),next,nextHigh,ample);
  }
}
addLow([],[FULL],six,seven,larger);
return {surplus,leaves,candidates,coarse,profiles,survivors};
}
for (const surplus of [4,3,2]) console.log(check(surplus));



}

// covering-50-corank-five-exceptional.js
{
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

function verify() {
  const k = 26;
  const cap = Math.floor((k + 6) / 4);
  const minHigh = 4;
  const exceptionCap = 9;
  let leaves = 0, families = 0, survivors = 0;



  let exactProfiles=0, exactSurvivors=0;
  const cols=Array.from({length:13},(_,j)=>1<<j);
  function compatible(a,b,low,chosen){
    return size[a&b]>=3&&low.every(r=>r&a&b)&&chosen.every(r=>r&a&b);
  }
  function fits(chosen,remaining){
    const tail=chosen.map((_,i)=>cols.map(b=>chosen.slice(i+1).filter(h=>h&b).length));
    function sizeClass(i,usedEight) {
      if(i===chosen.length)return remaining.every(n=>n===0);
      let lo=1,hi=usedEight?7:8;
      for(const [j,b] of cols.entries()){
        const count=tail[i][j];
        const max=7*count+Number(count>0&&!usedEight);
        if(chosen[i]&b){
          lo=Math.max(lo,remaining[j]-max);
          hi=Math.min(hi,remaining[j]-count);
        }else if(remaining[j]<count||remaining[j]>max)return false;
      }
      for(let q=lo;q<=hi;q++){
        for(const [j,b] of cols.entries())if(chosen[i]&b)remaining[j]-=q;
        const ok=sizeClass(i+1,usedEight||q===8);
        for(const [j,b] of cols.entries())if(chosen[i]&b)remaining[j]+=q;
        if(ok)return true;
      }
      return false;
    }
    return sizeClass(0,false);
  }
  function complete(chosen,low,available){
    if(chosen.length+available.length<4)return;
    if(chosen.length>=4){
      families++;
      const capacity=cols.map(b=>26-low.reduce((n,r,i)=>n+((r&b)?(i<5?2:1):0),0));
      const highCap=cols.map(b=>{const hits=chosen.filter(h=>h&b).length;return 7*hits+Number(hits>0)});
      if(capacity.every((n,j)=>n<=highCap[j]+10)){
        survivors++;
        const singleton=low.slice(5);
        const exceptional=seven.filter(h=>low.slice(0,5).every(r=>size[r&h]===3)&&
          singleton.every(r=>size[r&h]>=3)&&singleton.some(r=>size[r&h]>3)&&
          low.every((r,i)=>low.slice(i+1).every(q=>r&q&h))&&
          chosen.every((a,i)=>compatible(a,h,low,chosen.slice(i+1))));
        function addEx(sel,pool,budget,need){
          if(budget.every(n=>n===0)){
            exactProfiles++;
            if(fits(chosen,[...need])){exactSurvivors++;console.log({chosen,low,sel});}
            return;
          }
          if(need.some((n,j)=>n>highCap[j]+budget.reduce((a,b)=>a+b,0)))return;
          for(let i=0;i<pool.length;i++){
            const h=pool[i],cost=singleton.map(r=>size[r&h]-3);
            if(cost.some((n,j)=>n>budget[j]))continue;
            const next=pool.slice(i+1).filter(q=>compatible(q,h,low,[...chosen,...sel]));
            for(let multiplicity=1;cost.every((n,j)=>n*multiplicity<=budget[j]);multiplicity++){
              addEx([...sel,h],next,budget.map((n,j)=>n-cost[j]*multiplicity),
                need.map((n,j)=>n-((h&cols[j])?multiplicity:0)));
            }
          }
        }

        const degreeEight=eight.filter(h=>low.slice(0,5).every(r=>size[r&h]===3)&&
          singleton.every(r=>size[r&h]>=3&&size[r&h]<=6)&&
          low.every((r,i)=>low.slice(i+1).every(q=>r&q&h))&&
          chosen.every((a,i)=>compatible(a,h,low,chosen.slice(i+1))));
        for(const h of degreeEight){
          const budget=singleton.map(r=>6-size[h&r]);
          const left=capacity.map((n,j)=>n-Number(Boolean(h&cols[j])));
          addEx([h],exceptional.filter((q)=>compatible(h,q,low,chosen)),budget,left);
        }
      }
    }
    for(let i=0;i<available.length;i++){
      const h=available[i];
      complete([...chosen,h],low,available.slice(i+1).filter(q=>compatible(q,h,low,chosen)));
    }
  }
function addLow(low,groups,available,high,large){
  if(low.length===8){leaves++;complete([],low,high);return;}
  for(const x of available){
    if(groups.some(g=>{const no=g&~x,yes=g&x;return no&&yes>=2*(no&-no);}))continue;
    const filter=h=>size[x&h]===3&&low.every(r=>r&x&h);
    const nextHigh=high.filter(filter);
    if(nextHigh.length<4||nextHigh.reduce((a,b)=>a|b,0)!==FULL)continue;
    const next=available.filter(y=>size[y&x]===3&&low.every(z=>z&x&y));
    if(next.length<7-low.length)continue;
    addLow([...low,x],groups.flatMap(g=>[g&x,g&~x].filter(Boolean)),next,nextHigh,[]);
  }
}

  addLow([],[FULL],six,seven,[]);
  return {leaves,families,survivors,exactProfiles,exactSurvivors};
}
console.log(verify());



}

// covering-50-corank-five-zero-surplus.js
{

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
function lowProfile(twins,parts,maxExceptions){
 const a=lift(twins,parts), need=a.length, minHigh=(38-maxExceptions>29?5:4);
 let calls=0, first=null;
 function visit(rows, groups, available,high) {
  calls++;
  if(rows.length===need){first=rows;return true;}
  for(const x of available){
   if(groups.some(g=>{const no=g&~x,yes=g&x;return no&&yes>=2*(no&-no);}))continue;
   const hi=high.filter(h=>W[x&h]===3&&rows.every(y=>x&h&y));
   if(hi.length<minHigh||hi.reduce((s,h)=>s|h,0)!==8191)continue;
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

const profiles = [[2,[four,four],0], ...sixComponents().map(m=>[3,[m],0]),
  ...[2,1,0].map(e=>[3,[four,[[0,e],[e,0]]],6-2*e]),
  ...residualFour().sort((a,b)=>b.e-a.e).map(v=>[4,[v.m],12-2*v.e])];
const all = profiles.map(profile=>lowProfile(...profile));
console.log(all.length, all.filter(p=>p.feasible));

}
{

const W=new Uint8Array(8192);for(let m=1;m<W.length;m++)W[m]=W[m>>1]+(m&1);
const six=[],seven=[];for(let m=0;m<W.length;m++){if(W[m]===6)six.push(m);if(W[m]===7)seven.push(m);}
const cols=Array.from({length:13},(_,i)=>1<<i);
let lowLeaves=0,highFamilies=0,coarse=0,survive=0;
function fit(chosen,low){
 const remaining=cols.map(b=>26-low.reduce((n,x,i)=>n+((x&b)?(i<3?2:1):0),0));
 const tail=chosen.map((_,i)=>cols.map(b=>chosen.slice(i+1).filter(h=>h&b).length));
 function visit(i){
  if(i===chosen.length)return remaining.every(n=>n===0);
  let l=1,u=8;
  for(let j=0;j<13;j++){
    const n=tail[i][j],r=remaining[j];
    if(chosen[i]&cols[j]){l=Math.max(l,r-8*n);u=Math.min(u,r-n);}
    else if(r<n||r>8*n)return false;
  }
  for(let q=l;q<=u;q++){
    for(let j=0;j<13;j++)if(chosen[i]&cols[j])remaining[j]-=q;
    const ok=visit(i+1);
    for(let j=0;j<13;j++)if(chosen[i]&cols[j])remaining[j]+=q;
    if(ok)return true;
  }
  return false;
 }
 return visit(0);
}
function high(chosen,low,available){
 if(chosen.length+available.length<5)return;
 if(chosen.length>=5){
   highFamilies++;
   if(cols.every(b=>8*chosen.filter(h=>h&b).length+
     low.reduce((n,x,i)=>n+((x&b)?(i<3?2:1):0),0)>=26)){
     coarse++;
     if(fit(chosen,low)){survive++;console.log({low,chosen});}
   }
 }
 for(let i=0;i<available.length;i++){
  const x=available[i];high([...chosen,x],low,available.slice(i+1).filter(y=>
    W[x&y]>=3&&low.every(z=>x&y&z)&&chosen.every(z=>x&y&z)));
 }
}
function low(rows,groups,available,regular){
 if(rows.length===9){lowLeaves++;high([],rows,regular);return;}
 for(const x of available){
  if(groups.some(g=>{const absent=g&~x,present=g&x;return absent&&present>=2*(absent&-absent)}))continue;
  const reg=regular.filter(h=>W[h&x]===3&&rows.every(y=>h&x&y));
  if(reg.length<5||reg.reduce((a,b)=>a|b,0)!==8191)continue;
  const next=[...rows,x];
  const pool=(rows.length<3?available:six).filter(y=>next.every((z,i)=>
    W[y&z]===3+Number(i>=3&&i<6&&next.length>=6)&&next.slice(0,i).every(q=>y&z&q)));
  if(rows.length<2&&pool.length<9-next.length)continue;
  low(next,groups.flatMap(g=>[g&x,g&~x].filter(Boolean)),pool,reg);
 }
}
low([],[8191],six,seven);
console.log({lowLeaves,highFamilies,coarse,survive});


}

// covering-50-corank-five-isolated.js
{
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

function verify() {
  const k = 26;
  const cap = Math.floor((k + 6) / 4);
  const minHigh = 4;
  const exceptionCap = 9;
  let leaves = 0, families = 0, survivors = 0;



  let exactProfiles=0, exactSurvivors=0;
  const cols=Array.from({length:13},(_,j)=>1<<j);
  function compatible(a,b,low,chosen){
    return size[a&b]>=3&&low.every(r=>r&a&b)&&chosen.every(r=>r&a&b);
  }
  function fits(chosen,remaining){
    const tail=chosen.map((_,i)=>cols.map(b=>chosen.slice(i+1).filter(h=>h&b).length));
    function sizeClass(i,usedEight) {
      if(i===chosen.length)return remaining.every(n=>n===0);
      let lo=1,hi=usedEight?7:8;
      for(const [j,b] of cols.entries()){
        const count=tail[i][j];
        const max=7*count+Number(count>0&&!usedEight);
        if(chosen[i]&b){
          lo=Math.max(lo,remaining[j]-max);
          hi=Math.min(hi,remaining[j]-count);
        }else if(remaining[j]<count||remaining[j]>max)return false;
      }
      for(let q=lo;q<=hi;q++){
        for(const [j,b] of cols.entries())if(chosen[i]&b)remaining[j]-=q;
        const ok=sizeClass(i+1,usedEight||q===8);
        for(const [j,b] of cols.entries())if(chosen[i]&b)remaining[j]+=q;
        if(ok)return true;
      }
      return false;
    }
    return sizeClass(0,false);
  }
  function complete(chosen,low,available){
    if(chosen.length+available.length<4)return;
    if(chosen.length>=4){
      families++;
      const capacity=cols.map(b=>26-low.reduce((n,r,i)=>n+((r&b)?(i<4?2:1):0),0));
      const highCap=cols.map(b=>{const hits=chosen.filter(h=>h&b).length;return 7*hits+Number(hits>0)});
      if(capacity.every((n,j)=>n<=highCap[j]+12)){
        survivors++;
        const singleton=low.slice(4);
        const exceptional=seven.filter(h=>low.slice(0,4).every(r=>size[r&h]===3)&&
          singleton.every(r=>size[r&h]>=3)&&singleton.some(r=>size[r&h]>3)&&
          low.every((r,i)=>low.slice(i+1).every(q=>r&q&h))&&
          chosen.every((a,i)=>compatible(a,h,low,chosen.slice(i+1))));
        function addEx(sel,pool,budget,need){
          if(budget.every(n=>n===0)){
            exactProfiles++;
            if(fits(chosen,[...need])){exactSurvivors++;console.log({chosen,low,sel});}
            return;
          }
          if(need.some((n,j)=>n>highCap[j]+budget.reduce((a,b)=>a+b,0)))return;
          for(let i=0;i<pool.length;i++){
            const h=pool[i],cost=singleton.map(r=>size[r&h]-3);
            if(cost.some((n,j)=>n>budget[j]))continue;
            const next=pool.slice(i+1).filter(q=>compatible(q,h,low,[...chosen,...sel]));
            for(let multiplicity=1;cost.every((n,j)=>n*multiplicity<=budget[j]);multiplicity++){
              addEx([...sel,h],next,budget.map((n,j)=>n-cost[j]*multiplicity),
                need.map((n,j)=>n-((h&cols[j])?multiplicity:0)));
            }
          }
        }
        addEx([],exceptional,[3,3,3,3],capacity);
      }
    }
    for(let i=0;i<available.length;i++){
      const h=available[i];
      complete([...chosen,h],low,available.slice(i+1).filter(q=>compatible(q,h,low,chosen)));
    }
  }
function addLow(low,groups,available,high,large){
  if(low.length===8){leaves++;complete([],low,high);return;}
  for(const x of available){
    if(groups.some(g=>{const no=g&~x,yes=g&x;return no&&yes>=2*(no&-no);}))continue;
    const filter=h=>size[x&h]===3&&low.every(r=>r&x&h);
    const nextHigh=high.filter(filter);
    if(nextHigh.length<4||nextHigh.reduce((a,b)=>a|b,0)!==FULL)continue;
    const next=available.filter(y=>size[y&x]===3&&low.every(z=>z&x&y));
    if(next.length<7-low.length)continue;
    addLow([...low,x],groups.flatMap(g=>[g&x,g&~x].filter(Boolean)),next,nextHigh,[]);
  }
}

  addLow([],[FULL],six,seven,[]);
  return {leaves,families,survivors,exactProfiles,exactSurvivors};
}
console.log(verify());



}

// covering-50-corank-six.js
{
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
const singletonStart = 5 + surplus;
const larger = Array.from({length:surplus},(_,i)=>masksOf(8+i)).flat();
const columns = Array.from({length:13},(_,i)=>1<<i);
let leaves=0, candidates=0, coarse=0, profiles=0, survivors=0;
function compatible(a,b,low,chosen) {
  return size[a&b]>=3 && low.every(r=>r&a&b) && chosen.every(r=>r&a&b);
}
function fits(chosen,low,exceptional) {
  const left=columns.map(bit=>26-low.reduce((n,r,i)=>n+((r&bit)?(i>=singletonStart?1:2):0),0)-
    exceptional.filter(r=>r&bit).length);
  const coverage=chosen.map((_,i)=>columns.map(bit=>chosen.slice(i+1).filter(x=>x&bit).length));
  const singletons=low.slice(singletonStart);
  const budget=singletons.map(s=>3-excess-exceptional.reduce((n,r)=>n+size[r&s]-3,0));
  function visit(i,balance) {
    if(balance.some(n=>n<0))return false;
    if(i===chosen.length)return balance.every(n=>n===0)&&left.every(x=>x===0);
    let lo=1,hi=8;
    for(let j=0;j<13;j++){
      const count=coverage[i][j];
      if(chosen[i]&columns[j]){
        lo=Math.max(lo,left[j]-8*count);
        hi=Math.min(hi,left[j]-count);
      }else if(left[j]<count||left[j]>8*count)return false;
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
  if(chosen.length+available.length<5||low.slice(singletonStart).some(s=>chosen.reduce((n,r)=>n+size[r&s]-3,0)>3-excess))return;
  if(chosen.length>=5){
    candidates++;
    if(columns.every(bit=>low.reduce((n,r,i)=>n+((r&bit)?(i>=singletonStart?1:2):0),0)+
        8*chosen.filter(r=>r&bit).length+surplus>=26)){
      coarse++;
      function exceptions(selection,pool,remaining) {
        if(remaining===0){
          profiles++;
          if(fits(chosen,low,selection)){survivors++;console.log({chosen,low,selection});}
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
  if(low.length===7){leaves++;completeHigh([],low,high,large);return;}
  for(const x of available){
    if(groups.some(g=>{const no=g&~x,yes=g&x;return no&&yes>=2*(no&-no);}))continue;
    const filter=h=>(low.length>=singletonStart?size[x&h]>=3:size[x&h]===3)&&low.every(r=>r&x&h);
    const nextHigh=high.filter(filter);
    if(nextHigh.length<5||nextHigh.reduce((a,b)=>a|b,0)!==FULL)continue;
    const ample=large.filter(filter);
    if(surplus>0&&!ample.length)continue;
    const next=available.filter(y=>size[y&x]===3+(low.length===5?excess:0)&&low.every(z=>z&x&y));
    if(next.length<6-low.length)continue;
    addLow([...low,x],groups.flatMap(g=>[g&x,g&~x].filter(Boolean)),next,nextHigh,ample);
  }
}
addLow([],[FULL],six,seven,larger);
return {surplus,excess,leaves,candidates,coarse,profiles,survivors};
}
for (const profile of [[2,0],[1,0],[0,2],[0,1],[0,0]]) console.log(check(...profile));


function countFourPoint() {
  const target = 8;
  const excess = [[0,0,1,2],[0,0,2,1],[1,2,0,0],[2,1,0,0]];
  let leaves = 0;
  function required(i,j) {
    return 3 + (i < 4 ? 0 : excess[i-4][j-4]);
  }
  function visit(low,groups,available,high) {
    if (low.length === target) {
      leaves++;
      return;
    }
    for (const x of available) {
      if (groups.some(g => {
        const absent = g & ~x, present = g & x;
        return absent && present >= 2 * (absent & -absent);
      })) continue;
      const nextHigh = high.filter(h => size[h&x] === 3 && low.every(y => h&x&y));
      if (nextHigh.length < 5 || nextHigh.reduce((a,b) => a | b,0) !== FULL) continue;
      const nextLow = [...low,x];
      const nextAvailable = (low.length < 4 ? available : six).filter(y =>
        nextLow.every((z,i) => size[z&y] === required(i,nextLow.length) &&
          nextLow.slice(0,i).every(q => q&z&y)));
      if (low.length < 3 && nextAvailable.length < target-nextLow.length) continue;
      const nextGroups = groups.flatMap(g => [g&x,g&~x].filter(Boolean));
      visit(nextLow,nextGroups,nextAvailable,nextHigh);
    }
  }
  visit([],[FULL],six,seven);
  return leaves;
}


console.log(countFourPoint());

}

// covering-50-corank-seven.js
{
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
const singletonStart = 6;
const larger = Array.from({length:surplus},(_,i)=>masksOf(8+i)).flat();
const columns = Array.from({length:13},(_,i)=>1<<i);
let leaves=0, candidates=0, coarse=0, profiles=0, survivors=0;
function compatible(a,b,low,chosen) {
  return size[a&b]>=3 && low.every(r=>r&a&b) && chosen.every(r=>r&a&b);
}
function fits(chosen,low,exceptional) {
  const left=columns.map(bit=>26-low.reduce((n,r,i)=>n+((r&bit)?(i>=singletonStart?1:2):0),0)-
    exceptional.filter(r=>r&bit).length);
  const coverage=chosen.map((_,i)=>columns.map(bit=>chosen.slice(i+1).filter(x=>x&bit).length));
  const singletons=low.slice(singletonStart);
  const budget=singletons.map(s=>3-excess-exceptional.reduce((n,r)=>n+size[r&s]-3,0));
  function visit(i,balance) {
    if(balance.some(n=>n<0))return false;
    if(i===chosen.length)return balance.every(n=>n===0)&&left.every(x=>x===0);
    let lo=1,hi=8;
    for(let j=0;j<13;j++){
      const count=coverage[i][j];
      if(chosen[i]&columns[j]){
        lo=Math.max(lo,left[j]-8*count);
        hi=Math.min(hi,left[j]-count);
      }else if(left[j]<count||left[j]>8*count)return false;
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
  if(chosen.length+available.length<5||low.slice(singletonStart).some(s=>chosen.reduce((n,r)=>n+size[r&s]-3,0)>3-excess))return;
  if(chosen.length>=5){
    candidates++;
    if(columns.every(bit=>low.reduce((n,r,i)=>n+((r&bit)?(i>=singletonStart?1:2):0),0)+
        8*chosen.filter(r=>r&bit).length+surplus>=26)){
      coarse++;
      function exceptions(selection,pool,remaining) {
        if(remaining===0){
          profiles++;
          if(fits(chosen,low,selection)){survivors++;console.log({chosen,low,selection});}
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
  if(low.length===6){leaves++;completeHigh([],low,high,large);return;}
  for(const x of available){
    if(groups.some(g=>{const no=g&~x,yes=g&x;return no&&yes>=2*(no&-no);}))continue;
    const filter=h=>(low.length>=singletonStart?size[x&h]>=3:size[x&h]===3)&&low.every(r=>r&x&h);
    const nextHigh=high.filter(filter);
    if(nextHigh.length<5||nextHigh.reduce((a,b)=>a|b,0)!==FULL)continue;
    const ample=large.filter(filter);
    if(surplus>0&&!ample.length)continue;
    const next=available.filter(y=>size[y&x]===3+(low.length===5?excess:0)&&low.every(z=>z&x&y));
    if(next.length<5-low.length)continue;
    addLow([...low,x],groups.flatMap(g=>[g&x,g&~x].filter(Boolean)),next,nextHigh,ample);
  }
}
addLow([],[FULL],six,seven,larger);
return {surplus,excess,leaves,candidates,coarse,profiles,survivors};
}
console.log(check(0,0));
}
{
console.log("B4d");
const size = Array.from({length:8192},(_,i)=>i.toString(2).replace(/0/g,"").length);
const six = size.flatMap((n,i)=>n===6?[i]:[]);
const seven = size.flatMap((n,i)=>n===7?[i]:[]);
function verify(n,ex,tag){
 let leaves=0;
 const hit=(a,b)=>size[a&b];
 function recur(L,G,A,H){
  if(L.length===n){leaves++;return;}
  for(const x of A){
   if(G.some(g=>{const a=g&~x,b=g&x;return a&&b>=2*(a&-a)}))continue;
   const h=H.filter(y=>hit(x,y)===3&&L.every(z=>z&x&y));
   if(h.length<5||h.reduce((a,b)=>a|b,0)!==8191)continue;
   const i=L.length,j=i+1;
   const a=six.filter(y=>hit(x,y)===3+ex(i,j)&&L.every((z,k)=>hit(y,z)===3+ex(k,j)&&z&x&y&&L.slice(k+1).every(w=>w&z&y)));
   recur([...L,x],G.flatMap(g=>[g&x,g&~x].filter(Boolean)),a,h);
  }
 }
 recur([],[8191],six,seven);
 console.log(tag,leaves);
 if(leaves!==0)throw Error("A surviving shape: "+tag);
}
verify(9,(i,j)=>i>=5&&i<=6&&j>=7&&j<=8?((i+j)%2?1:2):0,"four-cycle");
for(const e of [1,2]) verify(8,(i,j)=>i===6&&j===7?e:0,"eta1/e="+e);
for(let a=0;a<=2;a++)for(let b=a;b<=2;b++)for(let c=b;c<=2;c++){
 if(!c||b+c>3)continue;
 verify(8,(i,j)=>i===5&&j===6?a:i===5&&j===7?b:i===6&&j===7?c:0,"eta0 edges="+[a,b,c]);
}
}

