# Column orbits for the 374 empty-graph corank-four tuples

The fourteen profiles with R=(7736,8128) share the same low-tuple union. Treat columns as interchangeable when they have identical membership in each of the two regular supports. The four groups have sizes 3, 3, 3 and 4. Independently permuting those groups preserves the regular supports and the whole set of admissible regular class sizes. Sorting the nine low masks after a column permutation only relabels the retained low rows. All equations in covering-36-corank4-joint-roles.md are invariant under that relabeling, including the nine erased-twin variables.

Exhaust the 5,184 group-preserving permutations. Apply them to each representative, then restrict its orbit to the actual 374-tuple inventory. The resulting 50 classes account for all 374 tuples. Their representative indices in the original union order are [0,1,3,7,8,9,10,11,12,13,14,24,25,26,28,112,134,135,137,138,139,142,143,144,148,150,151,152,154,155,174,176,180,182,184,186,222,226,238,284,285,286,304,308,320,324,328,338,339,340]. The complete representative replay has started.

The following function can be added to the joint-role checker. Pass its existing tuples and profiles[0].R, then call jointRegularTwin on tuples[c.rep] for each returned class. Require zero open nodes over all 50 representatives.

```js
function columnOrbits(tuples, R) {
  function permutations(values) {
    if (values.length <= 1) return [values];
    return values.flatMap((value, i) =>
      permutations(values.filter((_, j) => j !== i)).map(tail => [value, ...tail]));
  }

  const groups = new Map();
  for (let j = 0; j < 13; j++) {
    const signature = R.map(mask => Number(Boolean(mask & (1 << j)))).join("");
    if (!groups.has(signature)) groups.set(signature, []);
    groups.get(signature).push(j);
  }
  const columns = [...groups.values()];
  const tables = columns.map(group => permutations(group).map(order =>
    Array.from({length: 1 << group.length}, (_, mask) =>
      order.reduce((out, column, j) => out | ((mask & (1 << j)) ? 1 << column : 0), 0))));
  const inventory = new Map(tuples.map((tuple, i) => [tuple.join(","), i]));
  const seen = new Set(), groupsOfTuples = [];
  for (let rep = 0; rep < tuples.length; rep++) {
    if (seen.has(rep)) continue;
    const pieces = tuples[rep].map(mask => columns.map(group =>
      group.reduce((out, column, j) => out | ((mask & (1 << column)) ? 1 << j : 0), 0)));
    const members = new Set(), match = [];
    function visit(j) {
      if (j < tables.length) {
        for (const permutation of tables[j]) {
          match[j] = permutation;
          visit(j + 1);
        }
        return;
      }
      const key = pieces.map(row => row.reduce((mask, part, i) => mask | match[i][part], 0))
        .sort((a, b) => a - b).join(",");
      if (inventory.has(key)) members.add(inventory.get(key));
    }
    visit(0);
    if (!members.has(rep) || [...members].some(k => seen.has(k))) {
      throw Error("A retained-tuple orbit is incomplete or overlaps");
    }
    for (const k of members) seen.add(k);
    groupsOfTuples.push({rep, members: [...members].sort((a,b) => a-b)});
  }
  if (seen.size !== 374 || groupsOfTuples.length !== 50) throw Error("Unexpected orbit inventory");
  return groupsOfTuples;
}
```

## Complete exact representative replay

All 50 representative tuples were independently replayed. Every case gives one root Farkas certificate verified in integer arithmetic. There are no branches and no open nodes. The verified orbits exhaust 374 tuples across all fourteen empty-graph regular-size profiles. This closes those fourteen corank-four profiles. To reproduce, include the function above in the joint-role program and replace its final range loop with the following. The original 160-profile inventory input remains unchanged.

```js
const classes=columnOrbits(tuples,profiles[0].R);
const results=classes.map(({rep,members})=>({rep,covered:members.length,...jointRegularTwin(profiles,tuples[rep])}));
if(results.length!==50||results.reduce((n,x)=>n+x.covered,0)!==374||
    results.some(x=>x.open||x.nodes!==1||x.cert!==1))throw Error("Corank-four orbit proof incomplete");
console.log(JSON.stringify(results));
```

