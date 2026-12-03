const canon=(()=>{
function canon(low,twins){
 const columns=Array.from({length:13},(_,j)=>low.reduce((m,h,i)=>m|((h&(1<<j))?1<<i:0),0));
 let row=low.map((_,i)=>Number(i<twins)), col=columns.map(()=>2), colors=twins>0&&twins<low.length?3:2;
 for(let j=0;j<22;j++){
  const a=row.map((c,i)=>[c,...col.filter((_,k)=>columns[k]&(1<<i)).sort((a,b)=>a-b)].join(","));
  const b=col.map((c,k)=>[c,...row.filter((_,i)=>columns[k]&(1<<i)).sort((a,b)=>a-b)].join(","));
  const keys=[...new Set([...a,...b])].sort(), ids=new Map(keys.map((x,i)=>[x,i]));
  row=a.map(x=>ids.get(x));col=b.map(x=>ids.get(x));
  if(keys.length===colors)break;
  colors=keys.length;
 }
 const groups=[...new Set(row)].sort((a,b)=>a-b).map(c=>row.flatMap((v,i)=>v===c?[i]:[]));
 let best=null;
 function orient(group,remain,order){
  if(group===groups.length){
   const sig=columns.map(x=>String.fromCharCode(order.reduce((n,k,j)=>n|((x&(1<<k))?1<<j:0),0))).sort().join("");
   if(best===null||sig<best)best=sig;return;
  }
  if(!remain.length){orient(group+1,groups[group+1]||[],order);return;}
  for(let i=0;i<remain.length;i++)orient(group,remain.filter((_,j)=>i!==j),[...order,remain[i]]);
 }
 orient(0,groups[0],[]);
 return groups.map(g=>Number(g[0]<twins)).join("")+"/"+groups.map(g=>g.length).join(",")+"/"+best;
}
return canon;})();

function alt(console,surplus,g,twins){
function maximize(A,b,c){
 const eps=1e-8,m=b.length,n=c.length;
 const T=Array.from({length:m+2},()=>new Float64Array(n+2)), B=Array(m), N=Array(n+1);
 for(let i=0;i<m;i++){
  for(let j=0;j<n;j++)T[i][j]=A[i][j];
  B[i]=n+i;T[i][n]=-1;T[i][n+1]=b[i];
 }
 for(let j=0;j<n;j++){N[j]=j;T[m][j]=-c[j];}
 N[n]=-1;T[m+1][n]=1;
 function pivot(r,s){
  const inv=1/T[r][s];
  for(let i=0;i<m+2;i++)if(i!==r&&Math.abs(T[i][s])>eps){
   const a=T[i][s]*inv;
   for(let j=0;j<n+2;j++)if(j!==s)T[i][j]-=T[r][j]*a;
   T[i][s]=-a;
  }
  for(let j=0;j<n+2;j++)if(j!==s)T[r][j]*=inv;
  T[r][s]=inv;
  [B[r],N[s]]=[N[s],B[r]];
 }
 function run(phase){
  const x=phase===1?m+1:m;
  for(let z=0;z<1200;z++){
   let s=-1,r=-1;
   for(let j=0;j<=n;j++)if((phase===1||N[j]>=0)&&
    (s<0||T[x][j]<T[x][s]-eps||Math.abs(T[x][j]-T[x][s])<=eps&&N[j]<N[s]))s=j;
   if(T[x][s]>=-eps)return 1;
   for(let i=0;i<m;i++)if(T[i][s]>eps){
    if(r<0)r=i;else{
     const a=T[i][n+1]/T[i][s],b=T[r][n+1]/T[r][s];
     if(a<b-eps||Math.abs(a-b)<=eps&&B[i]<B[r])r=i;
    }
   }
   if(r<0)return 0;
   pivot(r,s);
  }
  throw Error("iteration cap");
 }
 let r=0;for(let i=1;i<m;i++)if(T[i][n+1]<T[r][n+1])r=i;
 if(T[r][n+1]<-eps){
  pivot(r,n);
  if(!run(1)||Math.abs(T[m+1][n+1])>eps){
   const dual=Array.from({length:m},()=>0);
   for(let j=0;j<=n;j++)if(N[j]>=n)dual[N[j]-n]=T[m+1][j];
   return {dual,art:T[m+1][n+1]};
  }
  const idx=B.indexOf(-1);
  if(idx>=0){
   let j=0;for(let k=1;k<=n;k++)if(T[idx][k]<T[idx][j]-eps)j=k;
   if(Math.abs(T[idx][j])>eps)pivot(idx,j);
  }
 }
 if(!run(2))return Infinity;
 const solution=Array(n).fill(0);
 for(let i=0;i<m;i++)if(B[i]<n)solution[B[i]]=T[i][n+1];
 return {value:T[m][n+1],solution};
}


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
const isolated=false;
const floor=Math.max(32-2*surplus-deficit.reduce((a,b)=>a+b,0),isolated?Math.ceil((39-surplus-12)/2):0), minR=Math.max(1,Math.ceil((floor-1)/5));
const larger = [...(deficit.some(v=>v>0)?seven:[]),...Array.from({length:surplus},(_,i)=>masksOf(8+i)).flat()];
const denom=floor+surplus-12;
const minColumns=denom<=0?0:Math.max(0,13-(floor>=19?0:floor===18?1:Math.floor(3*(6+surplus)/denom)));
const columns = Array.from({length:13},(_,i)=>1<<i);
const equivalent=(a,b)=>g[a]&&g[b]&&g[a].every((x,i)=>i===a||i===b||x===g[b][i]);
let leaves=0, candidates=0, coarse=0, profiles=0, survivors=0;
const lowKeys=new Set();
function compatible(a,b,low,chosen) {
  return size[a&b]>=3 && low.every(r=>r&a&b) && chosen.every(r=>r&a&b);
}
function fast(H,L){
 const cap=columns.map(b=>20-L.reduce((s,r,i)=>s+(r&b?(i<twins?2:1):0),0));
 const regular=H.map(h=>size[h]===7&&L.every(r=>size[r&h]===3));
 if(regular.filter(Boolean).length<minR)return;
 const charge=H.map((h,i)=>{if(regular[i]||size[h]!==7)return -1;const hit=L.slice(twins).map(r=>size[h&r]-3);return hit.reduce((a,b)=>a+b,0)===1?hit.indexOf(1):-1;});
 const leftover=[...cap,...deficit,surplus,32-surplus];
 const C=H.map(h=>[...columns.flatMap((b,j)=>h&b?[[j,1]]:[]),...L.slice(twins).flatMap((r,i)=>size[h&r]>3?[[13+i,size[h&r]-3]]:[]),...(size[h]>7?[[13+deficit.length,size[h]-7]]:[]),[14+deficit.length,1]]);
 const W=H.map(h=>size[h]-3);
 const remain=H.map(h=>20*size[h]-114-L.reduce((q,l,j)=>q+(size[h&l]-3)*(j<twins?2:1),0));
 const E=H.map(a=>H.map(b=>size[a&b]-3));
 const U=H.map((_,i)=>H.map((_,j)=>Math.floor((20*(E[i][j]+3)-38)/(E[i][j]+2))));
 const assigned=H.map(()=>0);
 let nodes=0;
 const coeff=leftover.map((_,j)=>H.map((h,i)=>C[i].find(([k])=>k===j)?.[1]??0));
 const objective=H.map(()=>0);
 function contradiction(p,B,rc){
    const cols=p.map(x=>x[0]);
    const A=[],b=[];
    for(let k=0;k<leftover.length;k++){
      const row=cols.map(i=>coeff[k][i]);
      A.push(row,row.map(x=>-x));b.push(leftover[k],-leftover[k]);
    }
    A.push(cols.map(i=>regular[i]?-1:0));b.push(rc-floor);
    for(const j of B){A.push(cols.map(i=>E[i][j]));b.push(remain[j]);}
    for(let k=0;k<cols.length;k++){const row=cols.map((_,u)=>Number(k===u));A.push(row);b.push(p[k][1]);}
    const r=maximize(A,b,cols.map(i=>objective[i]));
    if(!r.dual)return false;
    for(let d=1;d<=500;d++){
      const z=r.dual.map(x=>Math.round(x*d));
      if(z.some((v,j)=>v<0||!Number.isSafeInteger(v)||Math.abs(v-r.dual[j]*d)>1e-5))continue;
      const y=z.map(BigInt);
      if(y.reduce((n,v,j)=>n+v*BigInt(b[j]),0n)>=0n)continue;
      if(cols.every((_,k)=>y.reduce((n,v,j)=>n+v*BigInt(A[j][k]),0n)>=0n))return true;
    }
    return false;
 }
 function visit(A,B,rc=0,rd=0,cm=0){
  nodes++;
  if(isolated&&size[cm]>4)return false;
  if(rc+leftover.at(-1)<floor||rd+A.filter(i=>regular[i]).length<minR)return false;
  if(leftover.every(x=>x===0)){survivors++;console.log({L,B,H});return true;}
  const p=[];const sum=leftover.map(()=>0), sizeK=leftover.map(()=>0);
  for(const i of A){
   if(isolated&&charge[i]>=0&&size[cm]===4&&!(cm&(1<<charge[i])))continue;
   let b=Math.floor(remain[i]/W[i]);
   for(const [j,v] of C[i])b=Math.min(b,Math.floor(leftover[j]/v));
   for(const j of B){b=Math.min(b,U[i][j]-assigned[j]);if(E[i][j]>0)b=Math.min(b,Math.floor(remain[j]/E[i][j]));}
   if(b<=0)continue;
   p.push([i,b]);for(const [j,v] of C[i]){sum[j]+=b*v;sizeK[j]++;}
  }
  let best=-1;
  for(let j=0;j<leftover.length;j++)if(leftover[j]>0){
   if(sum[j]<leftover[j])return false;
   if(best<0||sizeK[j]<sizeK[best]||sizeK[j]===sizeK[best]&&sum[j]-leftover[j]<sum[best]-leftover[best])best=j;
  }
  if(nodes%1===0&&contradiction(p,B,rc))return false;
  const pool=p.filter(([i])=>C[i].some(([j])=>j===best));
  const [i,max]=pool.sort((a,b)=>b[1]-a[1])[0], v=C[i].find(([j])=>j===best)[1];
  const rest=p.map(x=>x[0]).filter(j=>j!==i), next=rest.filter(j=>compatible(H[i],H[j],L,B.map(q=>H[q])));
  if(p.filter(([i])=>regular[i]).reduce((a,[_,b])=>a+b,rc)<floor)return false;
  const minQ=Math.max(0,max-Math.floor((sum[best]-leftover[best])/v));
  for(let q=max;q>=minQ;q--){
   for(const [j,v] of C[i])leftover[j]-=q*v;
   if(q){remain[i]-=q*W[i];for(const j of next)remain[j]-=q*E[i][j];for(const j of B)remain[j]-=q*E[i][j];}
   assigned[i]=q;
   const ok=visit(q?next:rest,q?[...B,i]:B,rc+(regular[i]?q:0),rd+Number(regular[i]&&q>0),cm|((q&&charge[i]>=0)?1<<charge[i]:0));
   if(q){remain[i]+=q*W[i];for(const j of next)remain[j]+=q*E[i][j];for(const j of B)remain[j]+=q*E[i][j];}
   for(const [j,v] of C[i])leftover[j]+=q*v;
   assigned[i]=0;
   if(ok)return true;
  }
  return false;
 }
 visit(H.map((_,i)=>i),[]);profiles+=nodes;
}
function addLow(low,groups,available,high,large){
  if(low.length===need){leaves++;const key=canon(low,twins);if(lowKeys.has(key))return;lowKeys.add(key);if(lowKeys.size%250===0)console.error({leaves,canonical:lowKeys.size,profiles,survivors});fast([...high,...large.filter(x=>!high.includes(x))],low);return;}
  for(const x of available){
    if(groups.some(g=>{const no=g&~x,yes=g&x;return no&&yes>=2*(no&-no);}))continue;
    const trip=h=>low.every(r=>r&x&h);
    const nextHigh=high.filter(h=>size[x&h]===3&&trip(h));
    if(nextHigh.length<minR||(size[nextHigh.reduce((a,b)=>a|b,0)]<minColumns))continue;
    const d=low.length<singletonStart?0:deficit[low.length-singletonStart];
    const ample=large.filter(h=>size[x&h]>=3&&size[x&h]<=3+d&&trip(h));
    if(extra>0&&!ample.length)continue;
    const next=(low.length<singletonStart?available:six).filter(y=>(low.length<singletonStart||!equivalent(low.length-singletonStart,low.length+1-singletonStart)||y>x)&&[...low,x].every((z,i)=>size[y&z]===3+(i<singletonStart?0:(g[i-singletonStart][low.length+1-singletonStart]??0))&&[...low,x].slice(0,i).every(q=>q&y&z)));
    if(low.length<singletonStart-1&&next.length<singletonStart-1-low.length)continue;
    addLow([...low,x],groups.flatMap(g=>[g&x,g&~x].filter(Boolean)),next,nextHigh,ample);
  }
}
addLow([],[FULL],six,seven,larger);
return {surplus,leaves,canonical:lowKeys.size,candidates,coarse,profiles,survivors};
}



console.log(check(surplus,g,twins));
}
const source=require('node:fs').readFileSync(process.argv[2],'utf8').trim().split('\n').map(JSON.parse);
const profiles=source.filter(z=>z.first);
const lo=Number(process.argv[3]??0),hi=Number(process.argv[4]??profiles.length);
if(!Number.isInteger(lo)||!Number.isInteger(hi)||lo<0||hi<=lo||hi>profiles.length||
   source[0].retained!==profiles.length)throw Error("Bad middle-corank slice");
let count=0;
for(const x of profiles.slice(lo,hi)){
 const m=[...x.shape,x.m],size=m.reduce((a,b)=>a+b.length,0),g=Array.from({length:size},()=>Array(size).fill(0));
 let off=0;for(const block of m){block.forEach((row,i)=>row.forEach((v,j)=>{g[off+i][off+j]=v;}));off+=block.length;}
 alt({log(r){if(r.survivors===undefined)throw Error("Missing exclusion result");
    console.log(JSON.stringify({index:lo+count++,x,...r}));
    if(r.survivors!==0)throw Error("Middle-corank survivor");
 },error(...args){console.error(...args);}},x.eta,g,x.twins);
}
if(count!==hi-lo)throw Error("Incomplete middle-corank slice");
