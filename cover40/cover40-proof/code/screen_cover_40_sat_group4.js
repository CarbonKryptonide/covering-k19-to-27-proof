const group4cache=new Map();
function group4(d){
 const key=d.join(','); if(group4cache.has(key))return group4cache.get(key);
 const patterns=[[0,1],[0,2],[0,3],[1,2],[1,3],[2,3]];
 const f=(col)=>{
  const e=col.reduce((a,b)=>a+b,0)-38, results=new Map();
  if(e<0||e>4||col.some(x=>x<0||x>19))return results;
  for(let quad=0;2*quad<=e;quad++){
   const num=e-2*quad;
   for(let u0=0;u0<=num;u0++)for(let u1=0;u1+u0<=num;u1++)for(let u2=0;u2+u1+u0<=num;u2++){
    const t=[u0,u1,u2,num-u0-u1-u2];
    const y=col.map((x,j)=>x-quad-num+t[j]);
    if(y.some(x=>x<0))continue;
    const n=19-quad-num;
    for(let a=0;a<=Math.min(y[0],y[1]);a++)for(let b=0;b<=Math.min(y[0]-a,y[2]);b++){
     const c=y[0]-a-b, d=n-y[3]-a-b, f=y[1]-a-d, g=y[2]-b-d;
     if(Math.min(c,d,f,g)<0||c+f+g!==y[3])continue;
     const C=[a,b,c,d,f,g];
     const mask=C.reduce((x,s,j)=>x|(s>0?1<<j:0),0);
     let v=results.get(mask);if(!v){v=Array(16).fill(0);results.set(mask,v);}
     C.forEach((n,j)=>{const m=(1<<patterns[j][0])|(1<<patterns[j][1]);v[m]=Math.max(v[m],n);});
     t.forEach((n,j)=>{v[15^(1<<j)]=Math.max(v[15^(1<<j)],n);});
     v[15]=Math.max(v[15],quad);
    }
   }
  }
  return results;
 };
 const A=f(d.map(x=>10-x)), B=f(d.map(x=>10+x));
 const ca=Array(16).fill(0),cb=Array(16).fill(0);
 let ok=false;
 for(const [a,x] of A)for(const [b,y] of B){
  const bc=[0,1,2,3,4,5].reduce((n,j)=>n|((b&(1<<j))?1<<(5-j):0),0);
  if(a&bc)continue;
  ok=true;
  for(let j=0;j<16;j++){ca[j]=Math.max(ca[j],x[j]);cb[j]=Math.max(cb[j],y[j]);}
 }
 const z=ok?[ca,cb]:null;group4cache.set(key,z);return z;
}
function trace(console,p,q,s){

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
 const examples=[];let marginal=0;
 
 function feasible(netSide,minimum,pool,slack){
   if(minimum<=0)return true;
   const traces=d.map((h,i)=>netSide?10+h:10-h+Number(i>=r));
   const capacities=traces.map((a,i)=>(i<r?20:21)-a);
   const unmatched=Math.max(0,minimum-s);
   const extraP=Math.max(0,capacities.slice(0,p).reduce((a,b)=>a+b,0)-p*(19-unmatched)-2*unmatched);
   const extraQ=Math.max(0,capacities.slice(p,r).reduce((a,b)=>a+b,0)-q*(19-unmatched)-2*unmatched);
   if(unmatched+Math.ceil((extraP+extraQ)/3)>22)return false;
   const groupSizes=[p,q,n], groupTotals=[0,0,0];
   for(let j=0;j<11;j++)groupTotals[j<p?0:j<r?1:2]+=traces[j]-10;
   const scale=p*q*n, budgetP=20*(p+2)-116, budgetQ=20*(q+2)-116;
   const spread=scale*traces.reduce((a,v)=>a+(v-10)**2,0)
     -groupTotals.reduce((a,v,g)=>a+scale/groupSizes[g]*v*v,0);
   const mates=Math.min(minimum,s,pool.filter(z=>z.matched>=0).length);
   let spreadOK=false;
   for(let ep=0;ep<=Math.min(budgetP,minimum);ep++)for(let eq=0;eq<=Math.min(budgetQ,minimum-ep);eq++){
     const cols=[2*minimum+ep,2*minimum+eq,minimum-ep-eq];
     const norm=scale*(2*minimum*minimum+6*minimum-ep-eq+mates)
       -cols.reduce((a,v,g)=>a+scale/groupSizes[g]*v*v,0);
     const gap=scale*(7*minimum-mates)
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
         const j=group[i], lo=Math.max(0,capacities[j]-19+minimum), hi=Math.min(minimum,capacities[j]);
         for(let a=lo;a<=hi;a++)visit(i+1,sum+a,dot+(traces[j]-10)*a,sq+a*a);
       };
       visit(0,0,0,0);
     }
     let loadOK=false;
     for(let ep=0;ep<=Math.min(budgetP,minimum)&&!loadOK;ep++)for(let eq=0;eq<=Math.min(budgetQ,minimum-ep)&&!loadOK;eq++){
       const lists=[dyn[0].get(2*minimum+ep),dyn[1].get(2*minimum+eq),dyn[2].get(minimum-ep-eq)];
       if(lists.some(x=>!x))continue;
       const cap=2*minimum*minimum+6*minimum-ep-eq+mates, demand=7*minimum-mates;
       for(const [a,A] of lists[0])for(const [b,B] of lists[1])for(const [c,C] of lists[2])
         if(a+b+c>=demand&&A+B+C<=cap)loadOK=true;
     }
     if(!loadOK)return false;
   }}
   const exhaust=(candidates,used,left,pBudget,qBudget,mateMask,crossLeft)=>{
     if(left<=0)return capacities.every(v=>v<=19-minimum);
     if(capacities.some(v=>v>left+19-minimum))return false;
     for(let j=0;j<11;j++)if(capacities[j]>19-minimum+candidates.reduce((n,z)=>n+((z.m&(1<<j))?z.cap:0),0))return false;
     if(candidates.reduce((a,z)=>a+z.cap,0)<left)return false;
     for(let i=0;i<candidates.length;i++){
       const z=candidates[i], extraP=w[z.m&P]-2, extraQ=w[z.m&Q]-2;
       const bit=z.matched<0?0:1<<z.matched;
       const cross=z.counts.reduce((a,j)=>a+traces[j],0)-(bit?56:57);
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
         return hits>=19;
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
   return exhaust(pool,[],minimum,p===4?4:20*(p+2)-116,q===4?4:20*(q+2)-116,0,slack);
 }

 function test(H,slack){
   if(2*H<n)return;
   profiles++;
   const C=p===4?group4(d.slice(0,4)):true,D=q===4?group4(d.slice(p,r)):true;
   if(!C||!D)return; marginal++;
   let a=0,b=0, ax=0,by=0; const poolA=[],poolB=[];
   for(const z of masks){
     const c=z.counts;
     const net=d[c[0]]+d[c[1]]+d[c[2]]+d[c[3]]+d[c[4]];
     const left=-net+5-z.pq;
     const goal=z.matched===-1?7:6; const Popp=c.reduce((n,j)=>n+((P&(1<<j))?10+d[j]:0),0),Qopp=c.reduce((n,j)=>n+((Q&(1<<j))?10+d[j]:0),0); const Pback=20*w[z.m&P]-Popp,Qback=20*w[z.m&Q]-Qopp;
     const limX=Math.min(z.cap, C===true?z.cap:C[0][z.m&15],D===true?z.cap:D[0][(z.m>>p)&15]);
     const limY=Math.min(z.cap, C===true?z.cap:C[1][z.m&15],D===true?z.cap:D[1][(z.m>>p)&15]);
     if(limX&&net>=goal&&net-goal<=slack&&Popp>=19&&Qopp>=19){poolA.push({...z,cap:limX});if(z.matched<0)a+=limX;else ax|=1<<z.matched;}
     if(limY&&left>=goal&&left-goal<=slack&&Pback>=19&&Qback>=19){poolB.push({...z,cap:limY});if(z.matched<0)b+=limY;else by|=1<<z.matched;}
   }
   a+=w[ax]; b+=w[by];
   if(a<r+H-7||b<4-H) return;
   max=Math.max(max,a+b);
   if(a+b>=7-Number(p===4)-Number(q===4)){
     if(!feasible(true,r+H-7,poolA,slack)||!feasible(false,4-H,poolB,slack))return;
     survivors++;
     if(examples.length<20000) examples.push({a,b,H,d:[...d]});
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
 paired(0,-8,127-10*r+s,0);
 return {p,q,s,profiles,marginal,survivors,max,examples};
}


const result=screen(p,q,s);
console.log(JSON.stringify(result));
if(s>=3&&result.survivors!==0)throw Error("Unexcluded high-endpoint prerequisite");
}


trace(console,...process.argv.slice(2).map(Number));
