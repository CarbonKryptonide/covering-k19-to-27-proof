'use strict';
const W=Array.from({length:1024},(_,i)=>i.toString(2).replace(/0/g,'').length);
const bit=(m,j)=>Number(Boolean(m&(1<<j))),sgn=(m,i)=>2*bit(m,i)-1;
const cols=Array.from({length:5},(_,j)=>[0,1,2,3,4].filter(i=>i!==j));
const opts=cols.map((I,j)=>Array.from({length:32},(_,m)=>m).filter(m=>!bit(m,j)&&bit(m,I[0])&&I.reduce((a,i)=>a+sgn(m,i),0)===0));
const choices=Array.from({length:32},(_,m)=>[0,1,2,3,4].reduce((a,i)=>a|(1<<(2*i+bit(m,i))),0));
let signed=0,status=0,endpointPass=0,lowCompatibility=0;const examples=[];
function visit(M){
 if(M.length<5){for(const m of opts[M.length])visit([...M,m]);return;}
 signed++;
 const endpoints=Array.from({length:10},(_,j)=>{
  const k=j>>1,z=2*(j&1)-1;
  return cols[k].reduce((a,i)=>a|(1<<(2*i+Number(sgn(M[k],i)===z))),3<<(2*k));
 });
 const avail=choices.flatMap((c,m)=>cols.every((I,j)=>I.reduce((z,i)=>z+sgn(M[j],i)*sgn(m,i),0)===0)?[m]:[]);
 for(let h=0;h<32;h++){
  status++;
  const high=j=>bit(h,j>>1)===(j&1);
  let ok=true;
  for(let i=0;i<10;i++)for(let j=i+1;j<10;j++){
   if((i>>1)!==(j>>1)&&W[endpoints[i]&endpoints[j]]+Number(high(i)&&high(j))<3)ok=false;
   for(let k=j+1;k<10;k++)if(!(endpoints[i]&endpoints[j]&endpoints[k])&&!(high(i)&&high(j)&&high(k)))ok=false;
  }
  if(!ok)continue;
  endpointPass++;
  const can=avail.filter(m=>endpoints.every((a,i)=>endpoints.slice(i+1).every((b,j)=>(a&b&choices[m])||high(i)&&high(i+j+1))));
  if(!can.includes(31))continue;
  const good=(a,b)=>endpoints.every((e,j)=>high(j)||(e&choices[a]&choices[b]));
  function pick(used,more){
   if(used.reduce((a,b)=>a&b,31)===0){lowCompatibility++;if(examples.length<10)examples.push({M,h,used});return;}
   if([...used,...more].reduce((a,b)=>a&b,31)!==0)return;
   for(let i=0;i<more.length;i++)pick([...used,more[i]],more.slice(i+1).filter(m=>good(m,more[i])));
  }
  pick([31],can.filter(m=>m!==31&&good(31,m)));
 }
}
visit([]);
console.log(JSON.stringify({signed,status,endpointPass,lowCompatibility,examples}));
if(lowCompatibility!==0||examples.length!==0)throw Error('Unexcluded five-pair case');
