# Five saturated pairs cannot occur in C(40,21,3)

Assume thirteen 21-point blocks and exactly five saturated pairs. The matching theorem ensures ten distinct supporting blocks. The trace screen excludes every r≥10 group (for any fixed pair), hence each pair has at least one endpoint of degree six; the other could have degree six or seven. Every endpoint occupies six supporting blocks (two for its own pair and one for each other pair). Select one endpoint per pair to be marked potential-high, selecting the actual degree-seven endpoint if any; its partner is confirmed degree six and lies in no free block. Relax the potential-high endpoint to have at most one free coordinate. There are 30 ordinary points and each supporting block has six endpoints, leaving exactly 15 ordinary points. Each ordinary choice coordinate is balanced 15 and 15.

For any endpoint its supporting multiplicity with an ordinary point is one from its own pair plus the number of its other four choices that agree with that endpoint. By coordinate balance its average over all ordinary points is exactly three. For the confirmed degree-six endpoint every multiplicity must be at least three, since it has no free slot. Hence every one is exactly three. Summing the supporting multiplicity over both endpoints of one pair yields six for every ordinary point, so the same applies to the other endpoint. Normalize an arbitrary ordinary point all-positive by orienting the supports; flip labels inside endpoint pairs to make the first sign of each off-diagonal matrix column positive. Each signed column therefore has two plus and two minus off its diagonal and three possibilities. Use all 32 potential-high status patterns, so relabeling does not restrict which endpoint is actually high.

The replay only requires necessary constraints. Pairs of different-match endpoints must already share three supports unless both are potential-high, in which case two are allowed, since each has at most one free membership. A triple with two endpoints and an ordinary point, or three endpoints, must meet a supporting block unless all its endpoints are potential-high. A triple with two ordinary points and a confirmed low endpoint must meet a supporting block. After collecting allowable ordinary types, keep only sets that contain the normalized all-positive type and include at least one minus in each coordinate (necessary for balance). 243 signed matrices × 32 status patterns give 192 configurations passing the endpoint-only conditions and none with balanced-sign feasibility. This excludes five pairs independently of the surviving trace relaxation at r=8,9.

```js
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
console.log({signed,status,endpointPass,lowCompatibility,examples});
```

