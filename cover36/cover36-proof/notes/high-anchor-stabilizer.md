# Stabilizer of a complete low geometry for the high-anchor replay

The generic solver deduplicates complete low geometries. There is a second independent reduction for enumerating regular or exceptional high anchors within each fixed complete low geometry. Besides permuting columns with identical low incidence, permit any low-label permutation that preserves the histogram of the 13 low-only column signatures. Every such permutation extends to an actual column permutation of the binary low incidence matrix. Within each histogram class, the anchored column signatures then identify the remaining freedom. Sort the full incidence signatures and minimize over these induced class maps. Equal keys give an explicit incidence-preserving relabeling. Pair excess, capacities, all triple requirements, and fixed high roles are invariant. Pass fixed high roles in the same order. If the native graph distinguishes any extra low roles, require those in the row colors. When a job mandates an anchor contain a named column, either use only the subgroup fixing that column or deduplicate after expressing the named-column condition as an equivalent invariant anchor requirement. In the remaining generic jobs where there is no named column and a regular point exists, the full group is available.

On one six-low workload the regular options go from 15 raw to 10 after identical-column reduction to 4 with this stabilizer. For the degree-eight options the counts are 672, 462, and 59. For a seven-low workload they are 12, 8, and 4 regular, and 526, 382, and 114 degree-nine. For an eight-low workload they are 9, 6, and 2 regular, and 258, 203, and 29 degree-ten. The test used representative prefixes from the verified corank-four tuple inventory. It does not close a residual generic profile.

Here `W` is the table of population counts for the 8192 column masks. In each call use a fresh `Set` of keys for logically disjoint candidate requirements. Start with the list already reduced by identical-column symmetry, then replay one anchor per distinct key.

```js

function anchoredGeometryOrbits(lows){
 const n=lows.length;
 const lowSignatures=Array.from({length:13},(_,j)=>lows.reduce((m,a,i)=>m|((a&(1<<j))?1<<i:0),0));
 const counts=Array(1<<n).fill(0);
 for(const s of lowSignatures)counts[s]++;
 const present=Array.from(counts.keys()).filter(i=>counts[i]);
 const id=new Map(present.map((s,i)=>[s,i]));
 const groupAt=lowSignatures.map(s=>id.get(s));
 const assigned=Array(n).fill(-1),overlap=lows.map(a=>lows.map(b=>W[a&b]));
 const rowColors=overlap.map(row=>row.slice().sort((a,b)=>a-b).join(","));
 const order=Array.from(lows.keys()).sort((a,b)=>rowColors.filter(x=>x===rowColors[a]).length-rowColors.filter(x=>x===rowColors[b]).length);
 const mappings=[],seen=new Set();
 function visit(k,used){
  if(k===n){
   const map=present.map(s=>assigned.reduce((v,j,i)=>v|((s&(1<<i))?1<<j:0),0));
   if(map.some((v,i)=>counts[v]!==counts[present[i]]))return;
   const change=map.map(v=>id.get(v)),text=change.join(",");
   if(!seen.has(text)){seen.add(text);mappings.push(change);}
   return;
  }
  const i=order[k];
  for(let j=0;j<n;j++){
   if((used&(1<<j))||rowColors[i]!==rowColors[j]||order.slice(0,k).some(a=>overlap[i][a]!==overlap[j][assigned[a]]))continue;
   assigned[i]=j;visit(k+1,used|(1<<j));
  }
 }
 visit(0,0);
 if(!mappings.length)throw Error("Missing identity");
 function key(anchors){
  const factor=1<<anchors.length;
  const code=Array.from({length:13},(_,j)=>anchors.reduce((m,h,i)=>m|((h&(1<<j))?1<<i:0),0));
  let best=null;
  for(const map of mappings){
   const trial=groupAt.map((g,j)=>map[g]*factor+code[j]).sort((a,b)=>a-b);
   const i=best?trial.findIndex((v,j)=>v!==best[j]):0;
   if(!best||(i>=0&&trial[i]<best[i]))best=trial;
  }
  return best.join(",");
 }
 return {key,nMaps:mappings.length};
}

```

