const W=new Uint8Array(8192);for(let m=1;m<8192;m++)W[m]=1+W[m&(m-1)];
const B=Array.from({length:13},(_,i)=>1<<i),U=[...W.keys()].filter(h=>W[h]===6);
const Reg=[...W.keys()].filter(h=>W[h]===7);
function emptyLowGeometryKey(L){
 const n=L.length;
 const C=L.map(a=>L.map(b=>L.map(h=>W[a&b&h])));
 const hist=(i,j)=>{
  const bins=new Uint8Array(4);for(let k=0;k<n;k++)if(k!==i&&k!==j)bins[C[i][j][k]]++;
  return bins.join("");
 };
 const colors=L.map((_,i)=>L.flatMap((_,j)=>i===j?[]:[hist(i,j)]).sort().join("/"));
 const target=colors.slice().sort(), groups=new Map();
 for(let j=0;j<n;j++){const t=target[j];if(!groups.has(t))groups.set(t,[]);groups.get(t).push(j);}
 const mappings=colors.map(c=>groups.get(c));
 const order=Array.from(L.keys()).sort((i,j)=>mappings[i].length-mappings[j].length||i-j);
 const col=B.map(b=>L.reduce((p,h,i)=>p|((b&h)?1<<i:0),0));
 const assign=Array(n).fill(0);
 let best=null;
 function walk(i,used){
  if(i===n){
   const v=col.map(s=>assign.reduce((p,b,k)=>p|((s&(1<<k))?b:0),0)).sort((a,b)=>a-b);
   const at=best?v.findIndex((x,j)=>x!==best[j]):0;
   if(!best||(at>=0&&v[at]<best[at]))best=v;
   return;
  }
  const k=order[i];
  for(const j of mappings[k]){
   const b=1<<j;if(used&b)continue;assign[k]=b;walk(i+1,used|b);
  }
 }
 walk(0,0);
 return best.join(",");
}
function enumerate(n=6){
 let current=[{L:[],Lpool:U,Rpool:Reg}], counts=[];
 for(let j=0;j<n;j++){
  const seen=new Set(), next=[];
  let cross=0, elementary=0, test=0;
  for(const {L,Lpool,Rpool} of current){
   const group=new Map();
   for(const b of B){const k=L.reduce((s,h,i)=>s|((h&b)?1<<i:0),0);group.set(k,(group.get(k)??0)|b);}
   for(const h of Lpool){
    if([...group.values()].some(g=>{const yes=h&g,no=g&~h;return no&&yes>=2*(no&-no);}))continue;
    cross++;
    const newR=Rpool.filter(r=>W[r&h]===3&&L.every(g=>g&r&h));
    if(newR.length<2){elementary++;continue;}
    const newL=[...L,h];
    const key=emptyLowGeometryKey(newL);if(seen.has(key))continue;seen.add(key);
    test++;
    const newD=Lpool.filter(g=>W[g&h]===3&&L.every(a=>a&g&h));
    next.push({L:newL,Rpool:newR,Lpool:j+1===n?null:newD});
   }
  }
  counts.push({k:j+1,cross,elementary,test,rStats:next.reduce((m,{Rpool})=>(m[Rpool.length]=(m[Rpool.length]??0)+1,m),{})});
  current=next;
 }
 return {counts,geometries:current};
}

const inventory=enumerate(6);
if(inventory.geometries.length!==20||String(inventory.counts.map(x=>x.test))!=="1,1,3,7,14,20")throw Error("Wrong low inventory");
console.log(JSON.stringify(inventory));
