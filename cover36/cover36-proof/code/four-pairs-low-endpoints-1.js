function sat4(console){
console.log((()=>{
const n=4, full=15, end=8;
const s=(mask,i)=>mask&(1<<i)?1:-1;
const bits=m=>m.toString(2).replace(/0/g,"").length;
const indices=Array.from({length:4},(_,j)=>Array.from({length:4},(_,i)=>i).filter(i=>i!==j));
const values=indices.map((ix,j)=>Array.from({length:16},(_,m)=>m)
 .filter(m=>!(m&(1<<j))&&s(m,ix[0])===1&&Math.abs(ix.reduce((a,i)=>a+s(m,i),0))===1));
const ordinary=Array.from({length:16},(_,m)=>indices.reduce((v,_,i)=>v|(1<<(2*i+Number(s(m,i)>0))),0));
let matrices=0, endpointCompatible=0, partitions=0, balanced=0;
const state=[];
function inspect(M){
 matrices++;
 const masks=Array.from({length:end},(_,i)=>{
   const a=i>>1, sign=2*(i%2)-1;let mask=3<<(2*a);
   for(let b=0;b<n;b++)if(a!==b)mask|=1<<(2*b+Number(s(M[a],b)===sign));
   return mask;
 });
 const root=Array.from({length:end},(_,i)=>i);
 const find=x=>root[x]===x?x:find(root[x]);
 const join=(a,b)=>{root[find(a)]=find(b);};
 for(let a=0;a<end;a++)for(let b=a+1;b<end;b++){
  const q=masks[a]&masks[b];
  if((a>>1)!==(b>>1)&&bits(q)===2)join(a,b);
  if(!(q&ordinary[full]))join(a,b);
  for(let c=b+1;c<end;c++)if(!(q&masks[c])){join(a,b);join(b,c);}
 }
 if(masks.some((_,i)=>i%2===0&&find(i)===find(i+1)))return;
 endpointCompatible++;
 const classes=[...new Set(root.map((_,i)=>find(i)))];
 const assign=Array(classes.length).fill(0);
 function finish(){
  partitions++;
  const free=root.map((_,i)=>assign[classes.indexOf(find(i))]);
  const types=ordinary.flatMap((m,choice)=>{
    let need=0;
    for(let j=0;j<end;j++){
      if(bits(m&masks[j])<2)return[];
      if(bits(m&masks[j])===2)need|=1<<free[j];
    }
    for(let a=0;a<end;a++)for(let b=a+1;b<end;b++)if(!(m&masks[a]&masks[b])){
      if(free[a]!==free[b])return[];
      need|=1<<free[a];
    }
    return [{choice,need}];
  });
  if(!types.some(t=>t.choice===full)||indices.some((_,j)=>!types.some(t=>s(t.choice,j)<0)))return;
  balanced++;state.push({M,free,types,masks});
 }
 function allocate(ii,next){
  if(ii===classes.length){finish();return;}
  for(let f=0;f<=Math.min(next,4);f++){
    if(root.some((_,j)=>find(j)===classes[ii]&&classes.indexOf(find(j^1))<ii&&assign[classes.indexOf(find(j^1))]===f))continue;
    assign[ii]=f;allocate(ii+1,Math.max(next,f+1));
  }
 }
 allocate(0,0);
}
function visit(M){
 if(M.length===4){inspect(M);return;}
 for(const m of values[M.length])visit([...M,m]);
}
visit([]);
const noncomplementary=state.filter(z=>z.types.length!==4||!z.types.every(a=>z.types.some(b=>b.choice===15-a.choice)));
if(balanced!==210||noncomplementary.length)
 throw Error("Incomplete four-pair complement check");
return {matrices,endpointCompatible,partitions,balanced,noncomplementary};
})());

}

sat4(console);

