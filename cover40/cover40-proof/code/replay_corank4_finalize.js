const fs=require('node:fs');
const sets=JSON.parse(fs.readFileSync(process.argv[2],'utf8'));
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
if(left.length!==0)throw Error('Unexcluded four-class case');


