#!/usr/bin/env node
'use strict';
/*
C(44,23,3) = 14. Independent computer-assisted exclusion of 13 blocks.
Run: node verify_cover_44.js
Optional parallelism: node verify_cover_44.js --jobs 4
A single branch can be rerun using, e.g., node verify_cover_44.js --part five:0 .
No external packages. Complete replay can take several minutes.
The proof uses exact integer arithmetic and is not a Lean formalization.
Gardiner, Propositions 10a and 11, gives 13≤C≤14 and the upper construction:
https://github.com/renidrag/covering/blob/d9886e4709b3987974e6920d98cb4df5345ef922/coverings/2k-minus-c-k-3/proof.md
This file excludes the remaining possibility, thirteen blocks, without
asserting historical priority.
*/
const assert=require('node:assert/strict');
const {spawn}=require('node:child_process');
const jobs=['sat','low','four','high:8:0','high:8:1'];
for(let u=6;u<=7;u++)for(let e=0;e<=17-2*u;e++)jobs.push('high:'+u+':'+e);
for(let e=0;e<=7;e++)jobs.push('five:'+e);
function report(fn,verify){
 const logs=[];
 fn({log(...a){logs.push(a);for(let t of a){
    if(typeof t==='string'&&t.startsWith('{'))t=JSON.parse(t);
    if(t&&Object.hasOwn(t,'survivors'))assert.equal(t.survivors,0);
 }console.log(...a);}});
 if(verify)verify(logs);
}
function part(chosen) {
 assert(jobs.includes(chosen),'Unknown verification part');
 console.log('Branch '+chosen);
 const [kind,uArg,eArg]=chosen.split(':').map((x,i)=>i?Number(x):x);
/*
# C(44,23,3) saturated matching and trace screens

Suppose there are 13 actual blocks with a pair of multiplicity two. As in the 46-point proof, its supports split the other points into two 21-point sides. In the 11 residual columns, let P and Q have the respective endpoints only, and N contain neither. Write p, q and r=p+q for the sizes, 4≤p≤q and r≤11, and s for the different saturated pairs crossing the sides. The maximum cross quotas are 121 per P/Q column and 132 per N column, while at least 3·21²−s incidences are required. Thus the loss D is at most 129−11r+s. The ordinary injection gives s≤pq≤30, so D≤71 initially. A second partner of an endpoint loses 100, and a saturated pair within a side loses 90, by the forced complementary support arguments. Consequently all saturated pairs form a matching, the other pairs cross the sides, and any distinct such pair uses a different P support and a different Q support. This tightens s≤p and D≤45.

Set h=|B∩Y|−11. The loss is h² for P/Q columns and h²−h in N. The two supports for a matched cross pair have Y traces summing to 22 and h deviations summing to zero. On the X side the opposite deviation relative to 11 is h, and on Y it is −h in P/Q and 1−h in N. If H=Σh, the two sides have at least max(0,r+H−6) and max(0,5−H) degree-six points respectively, by the total incidences and the residual degree floor. Overall there are at least nine degree-six points, of which exactly one endpoint for each of p=4 or q=4 is counted.

A residual low point uses five residual columns, at least two of P and two of Q. Its local opposite deviation sum is at least eight if unmatched and seven if matched, because there are at least 63 or 62 cross incidences. Its local excess budget is three if unmatched and four if matched. A same-side low pair must share at least two residual columns and those columns' opposite trace sizes must sum to at least 21. All other low-point, endpoint, and grouped variance conditions are derived exactly as in the 46-point proof, with these changed constants. The verified baseline check excludes all groups with r≥10 and the four r=9 groups with s=1,2,3,4. It uses no assumption that the residual lows are on one side.

An optional stronger screen below uses two further deductions. If both sides contain low points, there exists a nonsaturated pair of opposite low points because there are at least seven residual lows. Their residual supports share at least three columns. At most four nonshared columns remain, and at most two are N columns. Summing their two local opposite deviation requirements across the nonshared columns gives at least 14 if both lows are matched, or 15 if one is unmatched, unless an N column is shared. If one is shared subtract one from the required sum and there are no N columns among the nonshared columns, because each low can use at most one N column. With no shared N, completing squares gives D≥(S−1)^2/4−1/2 for required sum S on at most four columns, since at most two receive the half-unit shift. With a shared N, the lower bound is (S−1)^2/4 with S denoting the sum of the two unsplit requirements. For r≥9 both bounds exceed the budget even for two matched points. For r=8 and s≤3 there is at least one unmatched residual low, so an opposite pair including it can be chosen and both bounds again exceed the budget. Thus all residual lows are on one side in those cases. After swapping sides if necessary, they are on X, implying H≥5. At r=8, s=4 the screen permits both sides. It uses only the side-swap symmetry H→|N|−H.

The second deduction is the unused cross-pair slack. For any low point its cross incidence sum above 63 or 62 uses that much of the total slack. For a selected low subset in one side the summed cost cannot exceed the remaining D budget. Also the exact occupancy of any column on the selected side exceeds the selected low occupancy by at most the number of unselected points in that side. The optional group load condition checks this with integer loads before choosing supports. These are necessary conditions. The strengthened check was then run to completion on r=8, with profile counts 1,049,119, 1,229,374, 573,290, 105,471 and 8,271 as s runs from zero to four. Every final count was zero. At r=9, s=0 it screened 159,373 profiles and returned zero after the group load conditions, before support search. These are all the groups left after the verified baseline check. Thus the saturated case is fully excluded.

## Replay in Node.js

The included runner uses the verified schedule of baseline and stronger screens.


*/
if(kind==="sat"){
report(console=>{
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
   const traces=d.map((h,i)=>netSide?11+h:11-h+Number(i>=r));
   const capacities=traces.map((a,i)=>(i<r?22:23)-a);
   const groupSizes=[p,q,n], groupTotals=[0,0,0];
   for(let j=0;j<11;j++)groupTotals[j<p?0:j<r?1:2]+=traces[j]-11;
   const scale=p*q*n, budgetP=22*(p+2)-128, budgetQ=22*(q+2)-128;
   const spread=scale*traces.reduce((a,v)=>a+(v-11)**2,0)
     -groupTotals.reduce((a,v,g)=>a+scale/groupSizes[g]*v*v,0);
   const mates=Math.min(minimum,s,pool.filter(z=>z.matched>=0).length);
   let spreadOK=false;
   for(let ep=0;ep<=Math.min(budgetP,minimum);ep++)for(let eq=0;eq<=Math.min(budgetQ,minimum-ep);eq++){
     const cols=[2*minimum+ep,2*minimum+eq,minimum-ep-eq];
     const norm=scale*(2*minimum*minimum+6*minimum-ep-eq+mates)
       -cols.reduce((a,v,g)=>a+scale/groupSizes[g]*v*v,0);
     const gap=scale*(8*minimum-mates)
       -cols.reduce((a,v,g)=>a+scale/groupSizes[g]*v*groupTotals[g],0);
     if(norm>=0&&(gap<=0||gap*gap<=norm*spread)){spreadOK=true;break;}
   }
   if(n>0&&!spreadOK)return false;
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
         return hits>=21;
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
   return exhaust(pool,[],minimum,p===4?4:22*(p+2)-128,q===4?4:22*(q+2)-128,0);
 }

 function test(H){
   profiles++;
   let a=0,b=0, ax=0,by=0; const poolA=[],poolB=[];
   for(const z of masks){
     const c=z.counts;
     const net=d[c[0]]+d[c[1]]+d[c[2]]+d[c[3]]+d[c[4]];
     const left=-net+5-z.pq;
     const goal=z.matched===-1?8:7;
     if(net>=goal){poolA.push(z);if(z.matched<0)a+=z.cap;else ax|=1<<z.matched;}
     if(left>=goal){poolB.push(z);if(z.matched<0)b+=z.cap;else by|=1<<z.matched;}
   }
   a+=w[ax]; b+=w[by];
   if(a<r+H-6||b<5-H) return;
   max=Math.max(max,a+b);
   if(a+b>=9-Number(p===4)-Number(q===4)){
     if(!feasible(true,r+H-6,poolA)||!feasible(false,5-H,poolB))return;
     survivors++;
     if(examples.length<2) examples.push({a,b,H,d:[...d]});
   }
 }
 function unpaired(g,i,lo,budget,H){
   if(g===3){test(H);return;}
   if(i===groups[g].length){unpaired(g+1,0,-8,budget,H);return;}
   for(let a=lo;a<=8;a++){
     const cost=a*a-(g===2?a:0);
     if(cost>budget)continue;
     d[groups[g][i]]=a;unpaired(g,i+1,a,budget-cost,H+a);
   }
 }
 function paired(i,lo,budget,H){
   if(i===s){unpaired(0,0,-8,budget,H);return;}
   for(let a=lo;a<=8;a++){
     const b=-a,cost=a*a+b*b;
     if(cost>budget)continue;
     d[i]=a;d[p+i]=b;paired(i+1,a,budget-cost,H);
   }
 }
 paired(0,-8,129-11*r+s,0);
 return {p,q,s,profiles,survivors,max,examples};
}

function fastScreen(p,q,s){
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
 
 function feasible(netSide,minimum,pool,slack){
   if(minimum<=0)return true;
   const traces=d.map((h,i)=>netSide?11+h:11-h+Number(i>=r));
   const capacities=traces.map((a,i)=>(i<r?22:23)-a);
   const groupSizes=[p,q,n], groupTotals=[0,0,0];
   for(let j=0;j<11;j++)groupTotals[j<p?0:j<r?1:2]+=traces[j]-11;
   const scale=p*q*n, budgetP=22*(p+2)-128, budgetQ=22*(q+2)-128;
   const spread=scale*traces.reduce((a,v)=>a+(v-11)**2,0)
     -groupTotals.reduce((a,v,g)=>a+scale/groupSizes[g]*v*v,0);
   const mates=Math.min(minimum,s,pool.filter(z=>z.matched>=0).length);
   let spreadOK=false;
   for(let ep=0;ep<=Math.min(budgetP,minimum);ep++)for(let eq=0;eq<=Math.min(budgetQ,minimum-ep);eq++){
     const cols=[2*minimum+ep,2*minimum+eq,minimum-ep-eq];
     const norm=scale*(2*minimum*minimum+6*minimum-ep-eq+mates)
       -cols.reduce((a,v,g)=>a+scale/groupSizes[g]*v*v,0);
     const gap=scale*(8*minimum-mates)
       -cols.reduce((a,v,g)=>a+scale/groupSizes[g]*v*groupTotals[g],0);
     if(norm>=0&&(gap<=0||gap*gap<=norm*spread)){spreadOK=true;break;}
   }
   if(n>0&&!spreadOK)return false;
   if(n>0){if(minimum>=12){
     const dyn=[new Map(),new Map(),new Map()];
     for(let g=0;g<3;g++){
       const group=Array.from({length:11},(_,i)=>i).filter(j=>(j<p?0:j<r?1:2)===g);
       const visit=(i,sum,dot,sq)=>{
         if(i===group.length){
           const D=dyn[g].get(sum)||new Map(), old=D.get(dot)??Infinity;
           if(sq<old)D.set(dot,sq);
           dyn[g].set(sum,D);return;
         }
         const j=group[i], lo=Math.max(0,capacities[j]-21+minimum), hi=Math.min(minimum,capacities[j]);
         for(let a=lo;a<=hi;a++)visit(i+1,sum+a,dot+(traces[j]-11)*a,sq+a*a);
       };
       visit(0,0,0,0);
     }
     let loadOK=false;
     for(let ep=0;ep<=Math.min(budgetP,minimum)&&!loadOK;ep++)for(let eq=0;eq<=Math.min(budgetQ,minimum-ep)&&!loadOK;eq++){
       const lists=[dyn[0].get(2*minimum+ep),dyn[1].get(2*minimum+eq),dyn[2].get(minimum-ep-eq)];
       if(lists.some(x=>!x))continue;
       const cap=2*minimum*minimum+6*minimum-ep-eq+mates, demand=8*minimum-mates;
       for(const [a,A] of lists[0])for(const [b,B] of lists[1])for(const [c,C] of lists[2])
         if(a+b+c>=demand&&A+B+C<=cap)loadOK=true;
     }
     if(!loadOK)return false;
   }}
   const exhaust=(candidates,used,left,pBudget,qBudget,mateMask,crossLeft)=>{
     if(left<=0)return capacities.every(v=>v<=21-minimum);
     if(capacities.some(v=>v>left+21-minimum))return false;
     for(let j=0;j<11;j++)if(capacities[j]>21-minimum+candidates.reduce((n,z)=>n+((z.m&(1<<j))?z.cap:0),0))return false;
     if(candidates.reduce((a,z)=>a+z.cap,0)<left)return false;
     for(let i=0;i<candidates.length;i++){
       const z=candidates[i], extraP=w[z.m&P]-2, extraQ=w[z.m&Q]-2;
       const bit=z.matched<0?0:1<<z.matched;
       const cross=z.counts.reduce((a,j)=>a+traces[j],0)-(bit?62:63);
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
         return hits>=21;
       });
       for(let copies=1;copies<=Math.min(z.cap,left);copies++){
         if(copies*cross>crossLeft||cost+3*(copies-1)>budget||copies*extraP>pBudget||copies*extraQ>qBudget||
           z.counts.some(j=>capacities[j]<copies)||ex.some((e,j)=>e*copies>used[j].left))continue;
         for(const j of z.counts)capacities[j]-=copies;
         const ok=exhaust(remaining,[...used.map((v,j)=>({...v,left:v.left-copies*ex[j]})),
           {row:z,copies,left:budget-cost-3*(copies-1)}],left-copies,pBudget-copies*extraP,qBudget-copies*extraQ,mateMask|bit,crossLeft-copies*cross);
         for(const j of z.counts)capacities[j]+=copies;
         if(ok)return true;
       }
     }
     return false;
   };
   return exhaust(pool,[],minimum,p===4?4:22*(p+2)-128,q===4?4:22*(q+2)-128,0,slack);
 }

 function test(H,slack){
   if(2*H<n||((r>=9||s<=3)&&H<5))return;
   profiles++;
   let a=0,b=0, ax=0,by=0; const poolA=[],poolB=[];
   for(const z of masks){
     const c=z.counts;
     const net=d[c[0]]+d[c[1]]+d[c[2]]+d[c[3]]+d[c[4]];
     const left=-net+5-z.pq;
     const goal=z.matched===-1?8:7;
     if(net>=goal&&net-goal<=slack){poolA.push(z);if(z.matched<0)a+=z.cap;else ax|=1<<z.matched;}
     if(left>=goal&&left-goal<=slack){poolB.push(z);if(z.matched<0)b+=z.cap;else by|=1<<z.matched;}
   }
   a+=w[ax]; b+=w[by];
   if(a<r+H-6||b<5-H) return;
   max=Math.max(max,a+b);
   if(a+b>=9-Number(p===4)-Number(q===4)){
     if(!feasible(true,r+H-6,poolA,slack)||!feasible(false,5-H,poolB,slack))return;
     survivors++;
     if(examples.length<2) examples.push({a,b,H,d:[...d]});
   }
 }
 function unpaired(g,i,lo,budget,H){
   if(g===3){test(H,budget);return;}
   if(i===groups[g].length){unpaired(g+1,0,-8,budget,H);return;}
   for(let a=lo;a<=8;a++){
     const cost=a*a-(g===2?a:0);
     if(cost>budget)continue;
     d[groups[g][i]]=a;unpaired(g,i+1,a,budget-cost,H+a);
   }
 }
 function paired(i,lo,budget,H){
   if(i===s){unpaired(0,0,-8,budget,H);return;}
   for(let a=lo;a<=8;a++){
     const b=-a,cost=a*a+b*b;
     if(cost>budget)continue;
     d[i]=a;d[p+i]=b;paired(i+1,a,budget-cost,H);
   }
 }
 paired(0,-8,129-11*r+s,0);
 return {p,q,s,profiles,survivors,max,examples};
}

const fast=false;
for(const [p,q] of [[4,7],[5,6],[4,6],[5,5],[4,5],[4,4]])for(let s=p;s>=0;s--)
 console.log(JSON.stringify((fast||p+q===8||p+q===9&&s===0?fastScreen:screen)(p,q,s)));

},logs=>{assert.equal(logs.length,32);assert.equal(logs.reduce((n,x)=>n+JSON.parse(x[0]).profiles,0),5228863);});return;
}
/*
# C(44,23,3) with pair multiplicity at least three: low coranks

Suppose that 13 actual 23-point blocks cover every triple of a 44-point set and every point pair occurs at least three times. Let η be the sum of high degrees above seven, ℓ=9+η the number of degree-six points, u the corank of the low incidence matrix with 13 columns, and p the number of low points with positive total excess against high points. The degree floors and Gardiner's rank bound give p+2u+η≤17. There are at least 35−2η points of degree seven. Let F be those meeting each low point in precisely three blocks, and write g=|F|. Then g≥6u−16+η. A single degree-seven support class has size at most seven. Its outgoing pair-excess budget is 29−4g_i, with g_i the size of its class.

Remove one low row from each of the κ=ℓ−(13−u)=u+η−4 zero-deficit connected bipartite components. This leaves 13−u linearly independent low rows. The kernel relation on each such component is unique and alternates signs, so any one removal suffices. Every removed row has weighted low degree three, and the removed rows lie in disjoint components. Consequently the original unordered low-low excess is E+3κ, where E is the unordered excess among the retained rows. Since each of the at least 35−2η−g nonregular degree-seven points consumes one or more excess units, 2E≤16+g−6u−η. The retained excess graph has maximum weighted degree three and no edge of weight three, since such an edge would make a twin component and one copy was removed. Any high point with exactly one excess unit against the full low set has it against a retained row. The omitted low rows have zero excess against highs.

There are at least U=70−4η−2g−3p≥19+6u−η−2g unit-excess degree-seven points. This follows because all other nonregular degree-seven points consume at least two units and the total low-to-high excess is at most 3p.

The regular affine fibre has dimension u−1, and its closest point to zero has squared norm below four, by the projection calculation in the corresponding proof section Thus F is empty at corank one, has at most one support class at corank two, and at most two at corank three. The last assertion uses the non-obtuse binary triangle argument from that note. The previous norm argument for a corank-four fibre without a common block still applies, including at k=23.

## Corank one

Rank twelve gives η≥3, and F is empty. Each nonregular degree-seven point consumes at least one unit, so 35−2η≤3p≤45−3η and η≤10. Hence U≥25−η≥15. The edge bound gives E≤3. The centered low rows span the full sum-zero hyperplane. A unit-excess row of weight seven must have centered squared norm 42/13 already in that span. The replay tests every weighted graph on at most six nonisolated rows, with at most three edge units, and all unit-excess positions. No such row satisfies the exact norm.

## Corank two

Rank eleven gives η≥2. If F is empty, η≤4 because g≥η−4, and E≤1. There must be at least 31−η≥27 unit-excess points. Two distinct support classes among them are needed, but the replay finds no possible pair with collinear residuals and actual intersection in 3–6. If F is nonempty, its one support class has g≤7, η≤g+4≤11, and E≤4. There must be at least 31−η−2g≥6 unit-excess points. The replay finds no unit-excess support and regular support with collinear residuals. Both cases contradict the multiplicity budget.

## Corank three

Rank ten gives η≥1. There are one or two regular classes, with g≥2+η. For one class, g≤7, η≤5 and E≤2. At least 37−η−2g≥18 unit-excess points are needed. The only compatible pairs of distinct unit-excess supports in the exact residual Gram calculation occur when the retained excess graph consists of one edge of weight two. The two unit-excess coordinates must be its different endpoints and the two high supports meet in six blocks. A third distinct support is impossible, because its coordinate would coincide with one of the first two. Two support classes of size at most seven cannot hold the required 18 points.

For two regular classes with mutual intersection q, q=3 gives 3·23−2g≥44 because those three blocks must cover all points, so g≤12. For q≥4 the sum of outgoing class budgets requires (q+1)g≤58, so g≤11. Hence E≤4 in all cases. The exact Gram calculation for the two regular rows and a unit-excess row allows only q=4 and a six-block intersection with each of them. Then η≤g−2, g≤11, and at least 39−3g unit-excess points are necessary. Their cost of three each against the larger regular class exceeds its remaining budget 29−4g_max−g_min, because the difference is 88−8g+3g_max>0. This excludes corank three.

The replay scales the centered Gram and dot products by 13, uses the determinant of a bordered matrix for each projection inner product, and scales all residual Gram entries by the low Gram determinant. In corank one it tests a zero one-by-one residual. At coranks two and three it tests the appropriate Gram minors. Isomorphism classes of the retained low excess graph are built one edge unit at a time. Every connected component is canonically relabeled before sorting the component keys. Retaining one graph per key is exhaustive because any graph can be constructed by such edge additions without violating the final degree and multiplicity bounds.

[Gardiner's non-saturated rank and support bounds](https://github.com/renidrag/covering/blob/main/coverings/2k-minus-c-k-3/proof.md#76-the-nonsaturated-thirteen-block-case)

## Replay in Node.js


*/
if(kind==="low"){
report(console=>{

console.log((() => {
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
 if(D<=0n)throw new Error("low Gram must be positive definite");
 const zero=Array(n).fill(-3);
 const unit=Array.from({length:n},(_,i)=>zero.map((v,j)=>v+13*Number(i===j)));
 const adj=(a,b)=>-determinant([...G.map((r,i)=>[...r,b[i]]),[...a,0]]);
 const norm=a=>42n*D-adj(a,a);
 const pair=(a,b,m)=>BigInt(13*m-49)*D-adj(a,b);
 return {zero,unit,norm,pair,D};
}

const a=growGraphs(4);
const ans={u1:[],u2zero:[],u2F:[]};
for(let w=0;w<=4;w++)for(const g of a[w]){
 if(w<=3){
   const {zero,unit,norm}=gram(g,12);
   if(unit.some(x=>norm(x)===0n))ans.u1.push({w,g});
 }
 const {zero,unit,norm,pair}=gram(g,11);
 for(let i=0;i<unit.length;i++){
  const x=unit[i], hx=norm(x);
  for(let m=3;m<=6;m++){
   if(pair(zero,x,m)**2n===norm(zero)*hx)ans.u2F.push({w,g,i,m});
   if(w<=1)for(let j=i;j<unit.length;j++){
    const y=unit[j];
    if(pair(x,y,m)**2n===hx*norm(y))ans.u2zero.push({w,g,i,j,m});
   }
  }
 }
}
return ans;
})());
console.log((() => {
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
 if(D<=0n)throw new Error("low Gram must be positive definite");
 const zero=Array(n).fill(-3);
 const unit=Array.from({length:n},(_,i)=>zero.map((v,j)=>v+13*Number(i===j)));
 const adj=(a,b)=>-determinant([...G.map((r,i)=>[...r,b[i]]),[...a,0]]);
 const norm=a=>42n*D-adj(a,a);
 const pair=(a,b,m)=>BigInt(13*m-49)*D-adj(a,b);
 return {zero,unit,norm,pair,D};
}

const ans={u3one:[],u3two:[]};
const det3=(a,b,c,x,y,z)=>a*b*c+2n*x*y*z-a*z*z-b*y*y-c*x*x;
const options=[3,4,5,6];
const a=growGraphs(4);
for(let w=0;w<=4;w++)for(const g of a[w]){
 const {zero,unit,norm,pair}=gram(g,10);
 const F=norm(zero);
 for(let i=0;i<unit.length;i++){
  const x=unit[i], h=norm(x);
  for(const q of options)for(const m1 of options)for(const m2 of options){
   if(m1>m2)continue;
   if(det3(F,F,h,pair(zero,zero,q),pair(zero,x,m1),pair(zero,x,m2))===0n)
      ans.u3two.push([w,q,m1,m2]);
  }
  if(w<=2)for(let j=i;j<unit.length;j++){
   const y=unit[j], h2=norm(y);
   for(const m1 of options)for(const m2 of options)for(const q of options){
    if(det3(F,h,h2,pair(zero,x,m1),pair(zero,y,m2),pair(x,y,q))===0n)
       ans.u3one.push([w,i,j,m1,m2,q]);
   }
  }
 }
}
return Object.fromEntries(Object.entries(ans).map(([k,v])=>[k,[...new Set(v.map(x=>JSON.stringify(x)))].map(x=>JSON.parse(x))]));

})());

},logs=>{assert.deepEqual(logs[0][0],{u1:[],u2zero:[],u2F:[]});const {u3one,u3two}=logs[1][0];assert.equal(u3one.length,4);assert(u3one.every(r=>r[0]===2&&r[1]===0&&r[2]===1&&r[5]===6));assert.equal(u3two.length,5);assert(u3two.every(r=>r.slice(1).join(',')==='4,6,6'));});return;
}
/*
# The 44-point covering problem: corank four

Use the notation and independent retained rows in the corresponding proof section At corank four g=|F|≥8+η, E is the retained low-pair excess, 2E≤g−8−η, and η≤9. Since the exact low-to-high deficit is 27−3η−2E, at least 43−η−2g+2E high degree-seven points have precisely one low excess. Each retained low coordinate can be used by at most three minus its retained excess degree of these points.

The four-column norm argument from the 48-point proof makes a block common to F. This common coordinate cannot be identically one on the full affine fibre. With that coordinate one and row sum seven, Cauchy–Schwarz gives squared norm at least 1+36/12=4, but the closest point of the full fibre has squared norm below four. Thus the common block reduces the dimension to two, giving at most four regular support classes and at least two from the class cap of seven. Four support classes form a Boolean square. Its axes occur with their complements equally often and it has c common-one and c−1 all-zero columns. Each low point has equal common and zero hits because its mean incidence with the four regular supports is exactly three. For an outside high of degree d this comparison permits at most d−6 more zero hits than common hits. The non-F high total allows at most 35−g such extra hits. Column capacity requires cg−23, giving (c+1)g≤58.

The replay builds the 29 two-class, 2,792 three-class and 253 four-class support-size profiles up to column permutation, retaining the square budget for the projection stage. For a regular pair meeting in q blocks with class sizes totaling S, those blocks cover every outside point at least once. Their capacity permits q(23−S)−(44−S) additional outside incidences. Every other regular class must meet the pair and consume its own share of that extra capacity. The outgoing pair-excess budget of each regular class after all regular interactions is 29−4g_i−Σ_{j≠i}g_j(μ_ij−3).

With two regular classes the orthogonal residuals of the two regular rows and any two distinct unit-excess rows have Gram rank at most three. Each unit type is its charged low coordinate and its two intersections with regular representatives. The replay keeps types with a nonnegative three-by-three principal determinant. It joins two types only when the determinant for their four rows can vanish at an integer actual intersection in 3–6. Distinct types require distinct support masks, so this is a necessary compatibility. A repeated type, potentially containing several masks, consumes at most the remaining excess budget of its low coordinate. A weighted clique check then applies these coordinate budgets and both regular outgoing budgets to the required number of unit points. All 29 profiles fail.

With at least three regular classes, three distinct regular support vectors are affinely independent. Their residuals span the three-dimensional orthogonal complement. Indeed, if their residual affine plane passed through zero, their original affine plane would contain the point of the full fibre nearest to zero. That contradicts the non-obtuse triangle bound in the preceding note. Three regular rows therefore determine the unit row residual norm from its three intersections. The replay uses a three-by-three adjugate identity and, in a square, requires the fourth intersection dictated by the parallelogram relation. It bounds available unit points by coordinate and class excess. All squares fail. Six triangle profiles remain. Every one has E=0 and f=17 or 18.

For the six boundary profiles E=0 forces every zero-deficit component to be a twin. A larger component would still retain positive excess after one row was removed. The unit-point shortage forces η=9 at f=17, or η=7, 8, or 9 at f=18. For these eight parameter profiles the last search selects nine distinct low rows, first η twin representatives and then the other lows. Pairwise low intersections equal three. Each row must meet each regular support in exactly three, and triple coverage requires intersections with every regular pair and every two earlier low rows. The search applies exact remaining column capacity upper bounds and the three regular pair extra-incidence budgets above. It uses permutations within columns indistinguishable by previously fixed rows and regular supports. There are zero complete low lists before any exceptional high needs to be enumerated. This excludes corank four.

## Replay in Node.js


*/
if(kind==="four"){
report(console=>{
console.log(JSON.stringify((()=>{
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
 if(D<=0n)throw new Error("low Gram must be positive definite");
 const zero=Array(n).fill(-3);
 const unit=Array.from({length:n},(_,i)=>zero.map((v,j)=>v+13*Number(i===j)));
 const cache=new Map(), indices=new Map([zero,...unit].map((x,i)=>[x,i]));
 const adj=(a,b)=>{
  const i=indices.get(a),j=indices.get(b),key=Math.min(i,j)*100+Math.max(i,j);
  if(!cache.has(key))cache.set(key,-determinant([...G.map((r,i)=>[...r,b[i]]),[...a,0]]));
  return cache.get(key);
 };
 const norm=a=>42n*D-adj(a,a);
 const pair=(a,b,m)=>BigInt(13*m-49)*D-adj(a,b);
 return {zero,unit,norm,pair,D};
}

const w=new Uint8Array(8192);for(let m=1;m<8192;m++)w[m]=w[m>>1]+(m&1);
function masks(counts,n){const R=Array(n).fill(0);let j=0;for(let p=0;p<counts.length;p++)for(let k=0;k<counts[p];k++,j++)for(let i=0;i<n;i++)if(p&(1<<i))R[i]|=1<<j;return R;}
function sizes(n,fn,v=[]){if(v.length===n){fn(v);return;}for(let x=1;x<=7;x++)sizes(n,fn,[...v,x]);}
function iterate(R,filter){
 sizes(R.length,g=>{
  if(!filter(g))return;
  const sum=g.reduce((a,b)=>a+b,0);
  if(sum<8)return;
  for(let i=0;i<R.length;i++){
   if(R.reduce((z,h,j)=>z+(i===j?0:g[j]*(w[h&R[i]]-3)),0)>29-4*g[i])return;
   for(let j=i+1;j<R.length;j++){
    const v=R[i]&R[j],S=g[i]+g[j];
    if(w[v]<3||!R.every(h=>h&v))return;
    const extra=R.reduce((t,h,k)=>t+((k===i||k===j)?0:(w[h&v]-1)*g[k]),0);
    if(w[v]*(23-S)-(44-S)-extra<0)return;
   }
  }
  const caps=Array.from({length:13},(_,i)=>23-R.reduce((s,h,j)=>s+((h&(1<<i))?g[j]:0),0));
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

function gramPatterns(edges,G,qs){
 const {zero,unit,norm,pair}=G, A=norm(zero), [q,r,s]=qs;
 const B=pair(zero,zero,q),C=pair(zero,zero,r),D=pair(zero,zero,s);
 const det=A**3n+2n*B*C*D-A*(B*B+C*C+D*D);
 if(det<=0n)return null;
 const M=[A*A-D*D,A*A-C*C,A*A-B*B,C*D-A*B,B*D-A*C,B*C-A*D];
 const picks=[3,4,5,6], ans=[];
 for(let i=0;i<unit.length;i++){
  const h=unit[i], target=norm(h)*det;
  const dot=picks.map(m=>pair(zero,h,m));
  const positions=[];
  for(let j=0;j<4;j++)for(let k=0;k<4;k++)for(let l=0;l<4;l++){
   const x=dot[j],y=dot[k],z=dot[l];
   if(M[0]*x*x+M[1]*y*y+M[2]*z*z+2n*(M[3]*x*y+M[4]*x*z+M[5]*y*z)===target)
     positions.push([3+j,3+k,3+l]);
  }
  if(positions.length)ans.push({i,positions});
 }
 return ans;
}
function det4([a,b,c,d], x,y,z,h,j,k){
 // Diagonal entries and the six upper-triangular entries in row order.
 return a*b*c*d-a*b*k*k-a*c*j*j-a*d*h*h-b*c*z*z-b*d*y*y-c*d*x*x
       +x*x*k*k+y*y*j*j+z*z*h*h
       +2n*(a*h*j*k+b*y*z*k+c*x*z*j+d*x*y*h-x*h*k*z-x*j*k*y-y*h*j*z);
}
const W=Array(8192).fill(0);for(let m=1;m<8192;m++)W[m]=W[m>>1]+(m&1);
const cols=Array.from({length:13},(_,i)=>1<<i);
function solve(R,fSizes,eta){
 const f=fSizes.reduce((a,b)=>a+b,0), rest=35-eta-f, singletons=9-eta;
 const pair=[];
 for(let i=0;i<3;i++)for(let j=i+1;j<3;j++){
  const x=R[i]&R[j], q=W[x], S=fSizes[i]+fSizes[j];
  const residual=q*(23-S)-(44-S)-R.reduce((t,r,k)=>t+(k===i||k===j?0:(W[r&x]-1)*fSizes[k]),0);
  pair.push([x,residual]);
 }
 const groups=Array(8).fill(0);
 const room=cols.map(b=>{
  const bits=R.reduce((v,r,i)=>v+((r&b)?1<<i:0),0);groups[bits]|=b;
  return 23-fSizes.reduce((s,n,i)=>s+((R[i]&b)?n:0),0);
 });
 const available=W.flatMap((w,m)=>w===6&&R.every(r=>W[r&m]===3)&&pair.every(([x,c])=>W[x&m]>=1&&W[x&m]-1<=c)?[m]:[]);
 let lowLeaves=0, capacityLeaves=0;let witness;
 function low(rows, A, sym, space, dup){
  if(rows.length===9){return true;}
  if(A.length<9-rows.length)return false;
  const weight=rows.length<eta?2:1;
  for(const x of A){
   if(sym.some(g=>{const a=g&~x,b=g&x;return a&&b>=2*(a&-a);}))continue;
   const nextRoom=space.map((v,j)=>v-((cols[j]&x)?weight:0));
   if(nextRoom.some(v=>v<0||v>(rows.length<eta?2*(eta-rows.length-1)+singletons:8-rows.length)+rest))continue;
   const nextDup=dup.map((v,j)=>v-weight*(W[x&pair[j][0]]-1));
   if(nextDup.some(x=>x<0))continue;
   const next=A.filter(y=>W[x&y]===3&&[...R,...rows].every(r=>r&x&y));
   if(low([...rows,x],next,sym.flatMap(g=>[g&x,g&~x].filter(Boolean)),nextRoom,nextDup))return true;
  }
  return false;
 }
 return low([],available,groups.filter(Boolean),room,pair.map(z=>z[1]));
}
const options=[3,4,5,6], gramCache=new Map(), pairCache=new Map();
const graphs=growGraphs(5).flat().filter(g=>g.length<=9).map(graph=>({
 graph,E:graph.flat().reduce((a,b)=>a+b,0)/2, G:gram(graph,9)
}));

function outgoing(R,g){
 return R.map((r,i)=>29-4*g[i]-R.reduce((n,t,j)=>n+(i===j?0:g[j]*(w[r&t]-3)),0));
}
function maxUnitRequirement(f,E){
 return 43-Math.min(9,f-8-2*E)-2*f+2*E;
}
function rankTwoOptions(proj,q){
 const {zero,unit,norm,pair}=proj, F=norm(zero), a=pair(zero,zero,q);
 const types=[];
 for(let i=0;i<9;i++)for(const v of options)for(const w of options){
  const b=pair(zero,unit[i],v), e=pair(zero,unit[i],w), d=norm(unit[i]);
  if(F*F*d+2n*a*b*e-F*(b*b+e*e)-d*a*a>=0n)types.push({i,v,w,b,e,d});
 }
 const adj=types.map(()=>[]);
 for(let i=0;i<types.length;i++)for(let j=i+1;j<types.length;j++){
  const x=types[i], y=types[j];
  if(options.some(m=>det4([F,F,x.d,y.d],a,x.b,y.b,x.e,y.e,pair(unit[x.i],unit[y.i],m))===0n))adj[i].push(j);
 }
 return {adj,types};
}
function twoPass({R,g,sum:f}){
 const q=w[R[0]&R[1]], B=outgoing(R,g);
 for(const [j,{graph,E,G}] of graphs.entries()){
  if(2*E>f-8)continue;
  const key=q+","+j;
  if(!pairCache.has(key))pairCache.set(key,rankTwoOptions(G,q));
  const {types,adj}=pairCache.get(key);
  const available=Array.from({length:9},(_,i)=>3-(graph[i]?.reduce((a,b)=>a+b,0)||0));
  function pick(A,need,x,y){
   if(need<=0)return true;
   if(A.length*3<need)return false;
   const position=new Set(A.map(j=>types[j].i));
   if([...position].reduce((n,i)=>n+available[i],0)<need)return false;
   for(let ai=0;ai<A.length;ai++){
    const k=A[ai], {i,v,w}=types[k], child=A.slice(ai+1).filter(j=>adj[k].includes(j));
    const hi=Math.min(available[i],v===3?3:Math.floor(x/(v-3)),w===3?3:Math.floor(y/(w-3)));
    for(let n=1;n<=hi;n++){
     available[i]-=n;
     const ok=pick(child,need-n,x-(v-3)*n,y-(w-3)*n);
     available[i]+=n;
     if(ok)return true;
    }
   }
   return false;
  }
  if(pick(types.map((_,i)=>i),maxUnitRequirement(f,E),...B))return true;
 }
 return false;
}
function otherPass({R,g,sum:f}){
 const q=[w[R[0]&R[1]],w[R[0]&R[2]],w[R[1]&R[2]]], B=outgoing(R,g);
 const c0=w[R.reduce((a,b)=>a&b,8191)];
 if(R.length===4&&(c0+1)*f>58)return [];
 const relation=R.length===4?[[0,1,2,3],[0,2,1,3],[0,3,1,2]].find(([a,b,c,d])=>
  (R[a]&R[b])===(R[c]&R[d])&&(R[a]|R[b])===(R[c]|R[d])):null;
 const remain=[];
 for(const [j,{graph,E,G}] of graphs.entries()){
  if(2*E>f-8)continue;
  const key=q.join(",")+"/"+j;
  if(!gramCache.has(key))gramCache.set(key,gramPatterns(graph,G,q));
  const positions=gramCache.get(key), need=maxUnitRequirement(f,E);
  if(positions===null)continue;
  const allowed=positions.map(({i,positions})=>({i,patterns:positions.flatMap(m=>{
    const full=R.length===3?[m]:options.map(v=>[...m,v]).filter(p=>{
     const [a,b,c,d]=relation;return p[a]+p[b]===p[c]+p[d];
    });
    return full.map(p=>p.map(x=>x-3)).filter(p=>p.every((x,j)=>x<=B[j]));
   }),room:3-(graph[i]?.reduce((a,b)=>a+b,0)||0)})).filter(t=>t.patterns.length&&t.room>0);
  if(allowed.reduce((a,z)=>a+z.room,0)<need)continue;
  if(B.some((v,j)=>allowed.reduce((a,z)=>a+(z.patterns.some(p=>p[j]===0)?z.room:0),v)<need))continue;
  remain.push({E,need,minimumEta:Math.max(0,43-2*f+2*E-allowed.reduce((a,z)=>a+z.room,0))});
 }
 return remain;
}
const two=out.filter(z=>z.R.length===2&&twoPass(z));
const others=out.filter(z=>z.R.length>=3).map(z=>({...z,remain:otherPass(z)})).filter(z=>z.remain.length);
const unresolved=[];
for(const z of others)for(const {E,minimumEta} of z.remain){
 if(E!==0)throw Error("unexpected nonzero-edge residual family");
 for(let eta=minimumEta;eta<=Math.min(9,z.sum-8);eta++){
  if(solve(z.R,z.g,eta))unresolved.push({R:z.R,g:z.g,eta});
 }
}
return {profiles:[2,3,4].map(n=>out.filter(z=>z.R.length===n).length),two,others,unresolved};
})()));

},logs=>{const r=JSON.parse(logs[0][0]);assert.deepEqual(r.profiles,[29,2792,253]);assert.deepEqual(r.two,[]);assert.equal(r.others.length,6);assert.deepEqual(r.unresolved,[]);});return;
}
/*
# Low graph screens at coranks six through eight for C(44,23,3)

This carries forward the 46-point low graph and capacity verifier. The low count here is 9+η. At corank u, there are c=u+η−4 zero-deficit connected bipartite components and at most 17−2u−η residual vertices after allocating two to each. For u≥6 that number is at most five. Hence the non-twin components can be at most one four-vertex component, two four-vertex components, or one six-vertex component. The code enumerates possible internal excess matrices and every residual weighted graph with maximum weighted degree three and no extra zero-deficit bipartite component. A retained regular high meets every selected low in three. At least 35−2η−D highs are regular, where D is the sum of the low-to-high deficits. If this floor is at least 22, each block must meet a regular high because the remaining number of points is at most 22 and the block size is 23.

The regular support-class cap is seven. A size-seven class has just one unit of outgoing pair excess, so each other class meeting it four or more times contains at most one point. Any other class meeting it three times has size at most five, because the three blocks of the pair must cover all 44 points. Thus two or more support classes can hold at most six points per class on average, and a regular floor f>7 requires ceil(f/6) classes. This cuts the high support-family search.

Replayed low graph profile counts, as (corank, η, graphs tested, graphs with low masks):
[[8,1,1,1],[8,0,1,1],[7,3,1,1],[7,2,1,1],[7,1,4,4],[7,0,8,7],[6,5,1,1],[6,4,1,1],[6,3,4,2],[6,2,8,3],[6,1,28,8],[6,0,62,18]].
The retained profiles are checked exactly below. The code prints each low screen and runs the exact stage when invoked with the optional `exact` flag. A further pair of arguments can select one corank and one surplus, for example `node check.js exact 8 1`. The exact stage is a safe relaxation: it checks actual coverage of triples of distinct support types, pair floors, low deficits and exact block-size capacities, while permitting some unnecessary high-to-high excess.


*/
if(kind==="high"){
report(console=>{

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
const floor=35-2*surplus-deficit.reduce((a,b)=>a+b,0), minR=(floor<=7?1:Math.ceil(floor/6));
const larger = [...(deficit.some(v=>v>0)?seven:[]),...Array.from({length:surplus},(_,i)=>masksOf(8+i)).flat()];
const columns = Array.from({length:13},(_,i)=>1<<i);
let leaves=0, candidates=0, coarse=0, profiles=0, survivors=0;
function compatible(a,b,low,chosen) {
  return size[a&b]>=3 && low.every(r=>r&a&b) && chosen.every(r=>r&a&b);
}
function fits(chosen,low,exceptional,g) {
  const left=columns.map(bit=>23-low.reduce((n,r,i)=>n+((r&bit)?(i>=singletonStart?1:2):0),0)-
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
        7*chosen.filter(r=>r&bit).length+extra>=23)){
      coarse++;
      const singleton=low.slice(singletonStart);
      const pool=larger.filter(h=>(size[h]>7||singleton.some(r=>size[r&h]>3)));
      const hits=columns.map(b=>chosen.filter(r=>r&b).length);
      const room=columns.map(b=>23-low.reduce((n,r,i)=>n+((r&b)?(i<singletonStart?2:1):0),0));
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
    if(nextHigh.length<minR||(floor>=22&&nextHigh.reduce((a,b)=>a|b,0)!==FULL))continue;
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
 const a=lift(twins,parts), need=a.length, minHigh=(floor<=7?1:Math.ceil(floor/6));
 let calls=0, first=null;
 function visit(rows, groups, available,high) {
  calls++;
  if(rows.length===need){first=rows;return true;}
  for(const x of available){
   if(groups.some(g=>{const no=g&~x,yes=g&x;return no&&yes>=2*(no&-no);}))continue;
   const hi=high.filter(h=>W[x&h]===3&&rows.every(y=>x&h&y));
   if(hi.length<minHigh||(floor>=22&&hi.reduce((s,h)=>s|h,0)!==8191))continue;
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


function scan(u,eta){
 const c=u+eta-4, n=17-2*u-eta;
 let total=0;
 const candidates=[];
 const shapes=[[c,[],n],...(n>=2?[[c-1,[four],n-2]]:[]),
 ...(n>=4?[[c-2,[four,four],n-4],...sixComponents().map(a=>[c-1,[a],n-4])]:[])];
 for(const [twins,shape,rem] of shapes){
  for(const {m,e} of residual(rem)){
   const floor=35-2*eta-3*rem+2*e;
   const state=lowProfile(twins,[...shape,m],floor);total++;
   if(state.feasible)candidates.push({twins,shape,m,floor});
  }
 }
 return {total,candidates};
}

const exact=true;
const wantedCorank=uArg,wantedSurplus=eArg;
for(const u of [8,7,6]){
 if(Number.isFinite(wantedCorank)&&u!==wantedCorank)continue;
 for(let eta=17-2*u;eta>=0;eta--){
  if(Number.isFinite(wantedSurplus)&&eta!==wantedSurplus)continue;
  const {total,candidates}=scan(u,eta);
  console.log({u,eta,total,profiles:candidates.length});
  if(!exact)continue;
  for(const x of candidates)console.log({u,eta,...x,...check(eta,lift(0,[...x.shape,x.m]),x.twins)});
 }
}

},logs=>{const e={6:[18,8,3,2,1,1],7:[7,4,1,1],8:[1,1]}[uArg][eArg];assert.equal(logs[0][0].profiles,e);assert.equal(logs.length,e+1);});return;
}
/*
# C(44,23,3), nonsaturated corank five

Set u=5. The 9+η low rows have rank eight and 1+η zero-deficit bipartite components. Allocate two low points per component. There are 7−η further points. Non-twin components are thus four, six, or eight points; two four-point components can coexist when there are at least two kernel components, as can one four and one six. Three four-point components would require 7−η≥6 and 1+η≥3, impossible. Their full internal cross excess matrices are enumerated up to relabeling. Every residual graph has nonnegative edge weights at most two, weighted degree no more than three, and no extra zero-deficit bipartite component. The canonical generator adds one edge unit at a time. A full-degree bipartite component cannot subsequently be modified or joined to another component, so such prefixes may be dropped. Vertex-color refinement and exact permutations within color classes give a safe canonical key.

There are 496,194,62,28,8,4,1,1 low graph shapes for η=0 through 7. The necessary regular-support screen retains 32,11,4,3,2,2,1,1. The regular point floor f=35−2η−D is at least 14, with D the total low-to-high deficit. If f≥22 every block must contain a regular point; if f=21 at most one block misses regular points, since its required size is the whole complement and the blocks are distinct. If f≤20, a 23-point block without a regular point contains at least f+η−12 lows: the complement of F has at most 44−f points and has 9+η lows. Each low takes at most three columns without F, because it meets any single support of F in three of six columns. Therefore at most floor(3(9+η)/(f+η−12)) columns miss all F points. The conditions are necessary (using the lower bound for f throughout). Exact support code uses these union bounds and the degree-seven class capacity argument in the note for coranks six through eight.

The included runner checks each surplus independently.


*/
if(kind==="five"){
report(console=>{
const pending=[];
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


function check(surplus,g,twins) {
const singletonStart = twins;
const need=twins+g.length, deficit=g.map(row=>3-row.reduce((a,b)=>a+b,0)), extra=deficit.reduce((a,b)=>a+b,surplus);
const floor=35-2*surplus-deficit.reduce((a,b)=>a+b,0), minR=(floor<=7?1:Math.ceil(floor/6));
const larger = [...(deficit.some(v=>v>0)?seven:[]),...Array.from({length:surplus},(_,i)=>masksOf(8+i)).flat()];
const columns = Array.from({length:13},(_,i)=>1<<i);
let leaves=0, candidates=0, coarse=0, profiles=0, survivors=0;
function compatible(a,b,low,chosen) {
  return size[a&b]>=3 && low.every(r=>r&a&b) && chosen.every(r=>r&a&b);
}
function fits(chosen,low,exceptional,g) {
  const left=columns.map(bit=>23-low.reduce((n,r,i)=>n+((r&bit)?(i>=singletonStart?1:2):0),0)-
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
        7*chosen.filter(r=>r&bit).length+extra>=23)){
      coarse++;
      const singleton=low.slice(singletonStart);
      const pool=larger.filter(h=>(size[h]>7||singleton.some(r=>size[r&h]>3)));
      const hits=columns.map(b=>chosen.filter(r=>r&b).length);
      const room=columns.map(b=>23-low.reduce((n,r,i)=>n+((r&b)?(i<singletonStart?2:1):0),0));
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
    if(nextHigh.length<minR||(floor>=22&&nextHigh.reduce((a,b)=>a|b,0)!==FULL))continue;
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
 const a=lift(twins,parts), need=a.length, minHigh=(floor<=7?1:Math.ceil(floor/6));
 let calls=0, first=null;
 function visit(rows, groups, available,high) {
  calls++;
  if(rows.length===need){first=rows;return true;}
  for(const x of available){
   if(groups.some(g=>{const no=g&~x,yes=g&x;return no&&yes>=2*(no&-no);}))continue;
   const hi=high.filter(h=>W[x&h]===3&&rows.every(y=>x&h&y));
   if(hi.length<minHigh||(floor>=22&&hi.reduce((s,h)=>s|h,0)!==8191))continue;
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
function key(a){
 const deg=a.map(r=>r.reduce((a,b)=>a+b,0));
 let colors=deg;
 for(let i=0;i<a.length;i++){
  const labels=a.map((r,j)=>colors[j]+':'+r.flatMap((v,k)=>v?[v+':'+colors[k]]:[]).sort().join(','));
  const order=[...new Set(labels)].sort();
  const next=labels.map(l=>order.indexOf(l));
  if(next.every((v,j)=>v===colors[j]))break;
  colors=next;
 }
 const groups=Array.from({length:Math.max(...colors)+1},(_,v)=>a.map((_,i)=>i).filter(i=>colors[i]===v)).filter(g=>g.length);
 let best;
 function go(k,p){
  if(k===groups.length){
   let s='';
   for(let i=0;i<p.length;i++)for(let j=i+1;j<p.length;j++)s+=a[p[i]][p[j]];
   if(best===undefined||s<best)best=s;
   return;
  }
  const g=groups[k];
  for(const idx of (perm.get(g.length)??perm.set(g.length,orders(g.length)).get(g.length)))go(k+1,[...p,...idx.map(i=>g[i])]);
 }
 go(0,[]);
 return groups.map(g=>g.length).join(',')+'|'+best;
}
const perm=new Map();
function canonicalResidual(n){
 const root=Array.from({length:n},()=>Array(n).fill(0));
 let layer=[root],result=[];
 for(let e=0;layer.length;e++){
  const next=new Map();
  for(const a of layer){
   const degree=a.map(r=>r.reduce((s,x)=>s+x,0));
   const seen=new Set();let bad=false;
   for(let v=0;v<n;v++)if(!seen.has(v)){
    const q=[v],c=new Map([[v,0]]);seen.add(v);let bip=true;
    for(let i=0;i<q.length;i++)for(let j=0;j<n;j++)if(a[q[i]][j]){
     if(!seen.has(j)){q.push(j);seen.add(j);c.set(j,1-c.get(q[i]));}
     else if(c.get(j)===c.get(q[i]))bip=false;
    }
    if(bip&&q.every(v=>degree[v]===3))bad=true;
   }
   if(bad)continue;
   result.push({m:a,e});
   for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)if(degree[i]<3&&degree[j]<3&&a[i][j]<2){
    const b=a.map(r=>[...r]);b[i][j]++;b[j][i]++;
    const k=key(b);if(!next.has(k))next.set(k,b);
   }
  }
  layer=[...next.values()];
 }
 return result;
}
function scan(eta){
 const c=1+eta, n=7-eta;let total=0;
 const shapes=[[c,[],n],...(n>=2?[[c-1,[four],n-2]]:[]),...(n>=4?[...sixComponents().map(a=>[c-1,[a],n-4]),...(c>=2?[[c-2,[four,four],n-4]]:[])]:[]),...(n>=6?[...eightComp().map(a=>[c-1,[a],n-6]),...(c>=2?sixComponents().map(a=>[c-2,[a,four],n-6]):[])]:[])];
 const memo=new Map();
 for(const [twins,shape,rem] of shapes){
  if(!memo.has(rem))memo.set(rem,canonicalResidual(rem));
  for(const {m,e} of memo.get(rem)){
   const f=35-2*eta-3*rem+2*e;const state=lowProfile(twins,[...shape,m],f);total++;
   if(state.feasible)pending.push({eta,twins,shape,m,f,first:state.first});
  }
 }
 console.log(JSON.stringify({eta,total}));
}
scan(uArg);

}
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


function check(surplus,g,twins) {
const singletonStart = twins;
const need=twins+g.length, deficit=g.map(row=>3-row.reduce((a,b)=>a+b,0)), extra=deficit.reduce((a,b)=>a+b,surplus);
const floor=35-2*surplus-deficit.reduce((a,b)=>a+b,0), minR=(floor<=7?1:Math.ceil(floor/6));
const larger = [...(deficit.some(v=>v>0)?seven:[]),...Array.from({length:surplus},(_,i)=>masksOf(8+i)).flat()];
const minColumns=13-(floor>=22?0:floor===21?1:Math.floor(3*(9+surplus)/(floor+surplus-12)));
const columns = Array.from({length:13},(_,i)=>1<<i);
let leaves=0, candidates=0, coarse=0, profiles=0, survivors=0;
function compatible(a,b,low,chosen) {
  return size[a&b]>=3 && low.every(r=>r&a&b) && chosen.every(r=>r&a&b);
}
function fits(chosen,low,exceptional,g) {
  const left=columns.map(bit=>23-low.reduce((n,r,i)=>n+((r&bit)?(i>=singletonStart?1:2):0),0)-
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
        7*chosen.filter(r=>r&bit).length+extra>=23)){
      coarse++;
      const singleton=low.slice(singletonStart);
      const pool=larger.filter(h=>(size[h]>7||singleton.some(r=>size[r&h]>3)));
      const hits=columns.map(b=>chosen.filter(r=>r&b).length);
      const room=columns.map(b=>23-low.reduce((n,r,i)=>n+((r&b)?(i<singletonStart?2:1):0),0));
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
    const next=(low.length<singletonStart?available:six).filter(y=>(g.some(row=>row.some(Boolean))||low.length<singletonStart||y>x)&&[...low,x].every((z,i)=>size[y&z]===3+(i<singletonStart?0:(g[i-singletonStart][low.length+1-singletonStart]??0))&&[...low,x].slice(0,i).every(q=>q&y&z)));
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
 const a=lift(twins,parts), need=a.length, minHigh=(floor<=7?1:Math.ceil(floor/6));
 let calls=0, first=null;
 function visit(rows, groups, available,high) {
  calls++;
  if(rows.length===need){first=rows;return true;}
  for(const x of available){
   if(groups.some(g=>{const no=g&~x,yes=g&x;return no&&yes>=2*(no&-no);}))continue;
   const hi=high.filter(h=>W[x&h]===3&&rows.every(y=>x&h&y));
   if(hi.length<minHigh||(floor>=22&&hi.reduce((s,h)=>s|h,0)!==8191))continue;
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



for(const x of pending){if(!x.first)continue;console.log(JSON.stringify({...x,...check(x.eta,lift(0,[...x.shape,x.m]),x.twins)}));}
}
},logs=>{assert.equal(JSON.parse(logs[0][0]).total,[496,194,62,28,8,4,1,1][uArg]);assert.equal(logs.length-1,[32,11,4,3,2,2,1,1][uArg]);});return;
}
}

async function main(){
 const args=process.argv.slice(2);
 if(args[0]==='--part'){part(args[1]);return;}
 const concurrency=args[0]==='--jobs'?Number(args[1]):1;
 assert(Number.isInteger(concurrency)&&concurrency>=1&&concurrency<=jobs.length,'Invalid concurrency');
 if(concurrency===1){
   for(const name of jobs)part(name);
 }else{
   let cursor=0;
   await Promise.all(Array.from({length:concurrency},async()=>{
     while(cursor<jobs.length){
       const name=jobs[cursor++];
       await new Promise((ok,fail)=>{
         const child=spawn(process.execPath,[__filename,'--part',name],{stdio:'inherit'});
         child.on('error',fail);
         child.on('exit',(code,signal)=>code===0?ok():fail(new Error(name+' failed '+(signal??code))));
       });
     }
   }));
 }
 console.log('All saturation and corank branches checked; no 13-block cover.');
}
main().catch(err=>{console.error(err);process.exitCode=1;});

