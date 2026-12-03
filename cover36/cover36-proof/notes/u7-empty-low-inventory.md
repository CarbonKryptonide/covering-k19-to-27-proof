# Complete low-incidence orbit inventory for the empty (u,η)=(7,1) graph

For a nonsaturated 13-block covering with η=1 and the six low points of degree six having pair overlaps exactly three, all six low roles are interchangeable. The high population is 29 points of degree seven and one point of degree eight. The six low outgoing allowances sum to 18, so at least 11 of the degree-seven points each meet every low in exactly three columns.

The search adds a size-six mask meeting every previously chosen mask in exactly three columns and having a common column with every earlier low pair. Columns with identical earlier memberships are interchangeable. Within each prefix this reduces the possible new mask to the representative taking the first bits in every earlier membership class. Independently deduplicate partial low sets at each depth, allowing all low-label permutations. The incident triple-intersection histogram is an invariant color for each low label. Sorting the colors and taking the least sorted column signature over the group determines an exact orbit key. Equal keys give coincident column signatures under an explicit row and column permutation. Label permutations are allowed at each step, and there is no further orientation restriction on later low masks. Thus retaining just one representative of each partial orbit preserves at least one completion from every full orbit. Excluding a partial low tuple with fewer than two possible regular supports is safe because there are at least 11 regular points and each possible support holds at most six. No partial tuple is excluded by this last condition in this run.

There are 1, 1, 3, 7, 14 and 20 unordered low orbits at depths one through six. The three third-row geometries correspond to triple overlap one, two and three. The 20 complete orbits, with their counts of possible degree-seven regular masks, are listed below. This is an independent low inventory. It does not yet exclude all high completions.

```text
0 63,455,729,874,948,1260 15
1 63,455,729,874,1260,1393 15
2 63,455,729,874,1260,1699 15
3 63,455,729,874,1260,2290 10
4 63,455,729,874,1260,2396 10
5 63,455,729,874,1260,2661 10
6 63,455,729,874,1260,3147 10
7 63,455,729,1258,1803,2394 12
8 63,455,729,1258,1803,6219 12
9 63,455,729,1258,2394,3219 10
10 63,455,729,1258,2394,4457 4
11 63,455,729,1258,2394,4686 6
12 63,455,729,1258,2394,5203 4
13 63,455,729,1385,1699,1813 15
14 63,455,729,1385,1699,2481 10
15 63,455,729,1385,2659,3157 10
16 63,455,729,1385,2659,3211 11
17 63,455,729,1385,2659,4875 3
18 63,455,729,1385,2659,5203 5
19 63,455,1611,2707,4899,7175 12
```

```js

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

console.log(JSON.stringify(enumerate(6)));
```

