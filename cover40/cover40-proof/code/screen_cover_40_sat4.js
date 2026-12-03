'use strict';
const W=Array.from({length:8192},(_,i)=>i.toString(2).replace(/0/g,'').length);
const op=Array.from({length:16},(_,t)=>[0,1,2,3].reduce((a,j)=>a|(1<<(2*j+Number(Boolean(t&(1<<j))))),0));
const bit=(x,j)=>(x>>j)&1;
const free=Array.from({length:32},(_,i)=>i);
let matrices=0,endpointCases=0,ordinaryCases=0,highs=Array(5).fill(0),localZero=0;const kept=[];
function matrix(M){
 matrices++;
 const E=Array.from({length:8},(_,i)=>{
  const k=i>>1,b=i&1;
  return [0,1,2,3].filter(j=>j!==k).reduce((a,j)=>a|(1<<(2*j+Number(bit(M[k],j)===b))),3<<(2*k));
 });
 const opp=(i,j)=>W[E[i]&E[j]];
 const N=E.map(e=>W[e&op[15]]);
 function select(L,G){
  const i=L.length;
  if(i===8){
   endpointCases++;
   if(!L.some(m=>W[m]===2)){localZero++;return;}
   const masks=op.map((o,t)=>free.filter(f=>W[f]>=2&&L.every((l,j)=>W[o&E[j]]+W[f&l]>=3&&L.slice(0,j).every((p,k)=>(o&E[j]&E[k])||(f&l&p)))));
   if(!masks[15].length||[0,1,2,3].some(j=>!masks.some((x,k)=>x.length&&!bit(k,j))))return;
   const comp=(a,f,b,g)=>W[op[a]&op[b]]+W[f&g]>=3&&L.every((l,j)=>(op[a]&op[b]&E[j])||(f&g&l));
   // The normalized plus choice must coexist with at least one choice of the other sign in each coordinate.
   const good=masks[15].some(f=>[0,1,2,3].every(j=>masks.some((x,t)=>!bit(t,j)&&x.some(g=>comp(15,f,t,g)))));
   if(!good)return;
   ordinaryCases++;
   highs[L.filter(m=>W[m]===2).length]++;
   if(process.env.WRITE==='1')console.log(JSON.stringify({M,E,L,masks}));
   return;
  }
  for(const f of free){
   if(W[f]<Math.max(1,3-N[i])||W[f]>2)continue;
   if(i&1){if((f&L[i-1])||W[f]+W[L[i-1]]>3)continue;}
   if(G.some(g=>{const a=g&~f,b=g&f;return a&&b>=2*(a&-a);}))continue;
   if(L.some((l,j)=>(((i>>1)!==(j>>1))&&opp(i,j)+W[f&l]<3)||L.slice(0,j).some((n,k)=>!(f&l&n)&&!(E[i]&E[j]&E[k]))))continue;
   select([...L,f],G.flatMap(g=>[g&f,g&~f].filter(Boolean)));
  }
 }
 select([], [31]);
}
const opts=Array.from({length:4},(_,j)=>{
 const I=[0,1,2,3].filter(i=>i!==j);
 return Array.from({length:16},(_,m)=>m).filter(m=>!bit(m,j)&&bit(m,I[0]));
});
function go(M){if(M.length===4){matrix(M);return;}for(const m of opts[M.length])go([...M,m]);}
go([]);
console.log(JSON.stringify({matrices,endpointCases,ordinaryCases,highs,localZero}));
