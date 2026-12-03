function sat3Inventory(console){
const size=Array.from({length:8192},(_,m)=>m.toString(2).replace(/0/g,'').length);
const fullFree=127;
const two=[...Array(128).keys()].filter(x=>size[x]===2);
const r=(x)=>Array.from({length:7},(_,i)=>i).filter(i=>x&(1<<i));
let leaves=0, filtered=0, first=0;const cases=[];
function checkMasks(M){
 const n=3,N=6;
 const own=Array.from({length:N},(_,i)=>{
  const a=i>>1,s=i&1;let m=3<<(2*a);
  for(let j=0;j<n;j++)if(j!==a)m|=1<<(2*j+Number(((M[j]>>a)&1)===s));
  return m;});
 const P=Array.from({length:8},(_,a)=>[0,1,2].reduce((m,i)=>m|1<<(2*i+((a>>i)&1)),0));
 const sets=[];
 function add(L,G){
  const i=L.length;
  if(i===6){leaves++;
   const types=P.map((m,a)=>[...Array(128).keys()].filter(x=>size[x]>=3&&L.every((f,j)=>size[m&own[j]]+size[x&f]>=3&&L.slice(0,j).every((g,k)=>(m&own[j]&own[k])||(x&f&g)))));
   if(!types[7].length||P.some((_,bit)=>bit<3&&(!types.some((x,a)=>x.length&&a&(1<<bit))||!types.some((x,a)=>x.length&&!(a&(1<<bit))))))return;
   filtered++;
   cases.push({M,L,own,types});return;
  }
  for(const m of two){
   if(G.some(g=>{const a=g&~m,b=g&m;return a&&b>=2*(a&-a);}))continue;
   if(i%2===1&&(m&L[i-1]))continue;
   if(L.some((h,j)=>((i>>1)!==(j>>1)&&size[own[i]&own[j]]+size[m&h]<3)
      ||L.slice(0,j).some((c,k)=>!(m&h&c)&&!(own[i]&own[j]&own[k]))))continue;
   add([...L,m],G.flatMap(g=>[g&m,g&~m].filter(Boolean)));
  }
 }
 add([], [fullFree]);
}
for(let x=0;x<8;x++){
 const M=Array(3).fill(0);
 for(let j=0;j<3;j++){const [a,b]=[0,1,2].filter(i=>i!==j);M[a]|=1<<j;if(x&(1<<j))M[b]|=1<<j;}
 checkMasks(M);
}
console.log(JSON.stringify({leaves,filtered,cases}));

}

function sat3(console,C){
const W=Array.from({length:128},(_,m)=>m.toString(2).replace(/0/g,'').length);
const P=Array.from({length:8},(_,a)=>[0,1,2].reduce((m,i)=>m|1<<(2*i+((a>>i)&1)),0));
const parity=[0,3,5,6], complements=parity.map(v=>7-v);
let full=0, combos=0;const keep=[];
for(const z of C){
 const {types,L,own}=z, free=Array.from({length:7},(_,j)=>21-L.filter(m=>m&(1<<j)).length);
 const masks=types.flatMap((lst,t)=>lst.map(m=>({t,m,E:own.map((x,j)=>W[x&P[t]]+W[m&L[j]]-3)})));
 const budget=own.map((x,j)=>4-own.reduce((s,a,i)=>s+(i===j||(i>>1)===(j>>1)?0:W[a&x]+W[L[j]&L[i]]-3),0));
 const compatible=(a,b)=>W[P[a.t]&P[b.t]]+W[a.m&b.m]>=3 &&
    own.every((e,i)=>(e&P[a.t]&P[b.t])||(a.m&b.m&L[i]));
 const eq=(x,b)=>x[0]===b[0]&&x[1]===b[1]&&x[2]===b[2];
 for(let S=128;S<256;S++){
  const I=[...Array(8).keys()].filter(i=>S&(1<<i));
  if(I.some(i=>!types[i].length))continue;
  let T=I.map(i=>masks.filter(x=>x.t===i)), prev;
  do {prev=T.map(x=>x.length).join(',');T=T.map(g=>g.filter(x=>T.every(h=>h.some(y=>compatible(x,y)))));}
  while(T.every(g=>g.length)&&prev!==T.map(x=>x.length).join(','));
  if(T.some(g=>!g.length))continue;
  const costs=T.map(g=>[...budget.map((_,j)=>Math.min(...g.map(x=>x.E[j]))),
    ...free.map((_,b)=>Math.min(...g.map(x=>Number(Boolean(x.m&(1<<b)))))), 
    ...free.map((_,b)=>-Math.max(...g.map(x=>Number(Boolean(x.m&(1<<b))))))]);
  const limits=[...budget,...free,...free.map(x=>-x)];
  function valid(count){
   if(I.some(i=>count[i]===0)||count.some((n,i)=>n>0&&!(S&(1<<i))))return false;
   combos++;
   for(const i of parity){
    const j=7-i,a=count[i],b=count[j];
    if(!a||!b)continue;
    for(let k=0;k<own.length;k++){
     const x=W[own[k]&P[i]],y=W[own[k]&P[j]];
     if((x===3&&a>budget[k])||(y===3&&b>budget[k]))return false;
     if(x===2&&y===2&&a>budget[k]&&b>budget[k]&&a+b>Math.max(...free.filter((_,z)=>L[k]&(1<<z))))return false;
    }
   }
   if(limits.some((b,j)=>I.reduce((s,i,k)=>s+count[i]*costs[k][j],0)>b))return false;
   return true;
  }
  let found;
  for(let t=-9;t<=9&&!found;t++){
   const paired=17-2*Math.abs(t);if(paired<0)continue;
   for(let a=0;a<=paired&&!found;a++)for(let b=0;b<=paired-a&&!found;b++)for(let c=0;c<=paired-a-b&&!found;c++){
    const q=[a,b,c,paired-a-b-c], count=Array(8).fill(0);
    for(let j=0;j<4;j++){count[parity[j]]=q[j]+Math.max(0,t);count[complements[j]]=q[j]+Math.max(0,-t);}
    if(valid(count))found=count;
   }
  }
  if(found){full++;keep.push({M:z.M,L,S,count:found,sizes:T.map(x=>x.length)});}
 }
}
console.log(JSON.stringify({full,combos,keep}));

}


let t;
sat3Inventory({log(x){t=JSON.parse(x); console.log({leaves:t.leaves,kept:t.filtered});}});
sat3(console,t.cases);
