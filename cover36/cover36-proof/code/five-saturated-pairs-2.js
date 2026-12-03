console.log((()=>{
const n=5,full=(1<<n)-1;
const w=new Uint8Array(1<<10);
for(let i=1;i<w.length;i++)w[i]=w[i&(i-1)]+1;
const rows=Array.from({length:n},(_,i)=>Array.from({length:n},(_,j)=>j).filter(j=>j!==i));
const choices=rows.map(idx=>Array.from({length:1<<n},(_,m)=>m).filter(m=>w[m]===2&&!(m&(1<<(10-idx.reduce((a,b)=>a+b,0))))&&Boolean(m&(1<<idx[0]))));
const ordinary=Array.from({length:1<<n},(_,m)=>Array.from({length:n},(_,i)=>1<<(2*i+Number(Boolean(m&(1<<i))))).reduce((a,b)=>a|b));
let matrices=0,configs=0,endpointOK=0,anchorOK=0,balanced=0;
const examples=[];
function search(M){
 matrices++;
 const endpoints=Array.from({length:2*n},(_,j)=>{
  const group=j>>1;let mask=3<<(2*group);
  for(const i of rows[group])mask|=1<<(2*i+Number(Boolean(M[group]&(1<<i))===Boolean(j&1)));
  return mask;
 });
 const perfect=ordinary.flatMap((m,i)=>M.every((z,j)=>w[(i^z)&(full^(1<<j))]===2)?[i]:[]);
 for(let flags=0;flags<=full;flags++){
  configs++;
  const low=Array.from({length:n},(_,i)=>2*i+Number(Boolean(flags&(1<<i))));
  const L=new Set(low);
  if(low.some(i=>endpoints.some((e,j)=>(i>>1)!==(j>>1)&&w[e&endpoints[i]]<3)))continue;
  endpointOK++;
  const good=perfect.filter(m=>low.every(i=>endpoints.every((e,j)=>i===j||(e&endpoints[i]&ordinary[m]))));
  if(!good.includes(full))continue;
  anchorOK++;
  const compatible=(a,b)=>low.every(i=>endpoints[i]&ordinary[a]&ordinary[b]);
  function test(and,pool){
   if(and===0)return true;
   if(pool.reduce((z,m)=>z&m,and)!==0)return false;
   for(let j=0;j<pool.length;j++){
    const x=pool[j];
    if(test(and&x,pool.slice(j+1).filter(m=>compatible(m,x))))return true;
   }
   return false;
  }
  if(test(full,good.filter(m=>m!==full&&compatible(m,full)))){
   balanced++;
   if(examples.length<12)examples.push({M:[...M],flags,good});
  }
 }
}
function visit(M){if(M.length===n){search(M);return;}for(const x of choices[M.length])visit([...M,x]);}
visit([]);
if(matrices!==243||configs!==7776||anchorOK!==192||balanced||examples.length)
 throw Error("Incomplete five-pair sign exclusion");
return {matrices,configs,endpointOK,anchorOK,balanced,examples};
})());
