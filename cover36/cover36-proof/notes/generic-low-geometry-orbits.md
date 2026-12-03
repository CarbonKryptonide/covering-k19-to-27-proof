# Exact low-geometry deduplication for the remaining generic profiles

In a fixed weighted low-excess graph, its automorphisms can permute the fully selected low-point labels. A column is completely identified by its membership vector across those labels, and by its membership in any already anchored high supports. For a fixed low label order, sort the 13 full column signatures. This removes all column permutations. Repeat over the weighted graph automorphisms and choose the lexicographically least sorted signature. Equality of these keys gives a column bijection and a low-label automorphism carrying one full low geometry to the other. All overlap, triple, rank, capacity, and high-multiplicity conditions are preserved. It is therefore enough to run the costly high-role solver on one complete low geometry per key. Keep keys separate by surplus and graph profile. If an enumeration labels low roles beyond the graph, add those role labels to the initial colors so the automorphisms fix them.

I tested this on actual retained low tuples from the corank-four inventory, taking their first six or seven masks and using the corresponding empty excess graph as a generic workload sample. Among 374 six-low inputs, sorting columns alone leaves 266 keys, and sorting under all 720 graph automorphisms leaves 16. Among 374 seven-low inputs, sorting columns alone leaves 330 keys, and adding their graph automorphisms leaves 21. These are speed tests and do not state the coverage of any open generic profile.

If an existing support job has a fixed regular anchor set already, pass those bitmasks as anchors in the same order. The key then also retains their full incidence pattern. A tested example preserved the key under simultaneous column reversal and a valid low-label graph transposition.

```js

function lowGraphAutomorphisms(graph) {
  const n = graph.length;
  const colors = graph.map(row => row.slice().sort((a,b) => a-b).join(","));
  const order = Array.from({length:n},(_,i)=>i).sort((i,j)=>
    colors.filter(c=>c===colors[i]).length-colors.filter(c=>c===colors[j]).length);
  const assigned = Array(n).fill(-1), used = new Set(), permutations = [];
  function visit(k) {
    if (k===n) { permutations.push(assigned.slice()); return; }
    const i = order[k];
    for (let j=0; j<n; j++) {
      if (used.has(j) || colors[i]!==colors[j]) continue;
      if (order.slice(0,k).some(u=>graph[i][u]!==graph[j][assigned[u]])) continue;
      assigned[i]=j;
      used.add(j);
      visit(k+1);
      used.delete(j);
      assigned[i]=-1;
    }
  }
  visit(0);
  return permutations;
}

function lowGeometryKey(lows, permutations, anchors=[]) {
  const n=lows.length;
  const columns=Array.from({length:13},(_,j)=>{
    const bit=1<<j;
    const low=lows.reduce((m,a,i)=>m|((a&bit)?1<<i:0),0);
    const anchor=anchors.reduce((m,a,i)=>m|((a&bit)?1<<i:0),0);
    return {low,anchor};
  });
  let best=null;
  for(const permutation of permutations){
    const candidate=columns.map(({low,anchor})=>{
      const mapped=permutation.reduce((m,j,i)=>m|((low&(1<<i))?1<<j:0),0);
      return (anchor<<n)|mapped;
    }).sort((a,b)=>a-b);
    const first=best===null?0:candidate.findIndex((v,j)=>v!==best[j]);
    if(best===null||(first>=0&&candidate[first]<best[first]))best=candidate;
  }
  if(best===null)throw Error("Missing graph identity");
  return best.join(",");
}

```

