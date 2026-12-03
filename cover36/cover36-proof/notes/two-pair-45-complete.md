# Complete independent capacity exclusion for (4,5,1)

The previously verified two-sided exclusion proves H≥3, X low quota H+1, and Y residual weight at least six for two saturated pairs whose fixed pair has endpoint groups (4,5). See covering-36-conditional-two-pair-r9.md.

The one-sided raw trace inventory consists of all marked traces of centered loss at most 43, with the group moment and exact four-column projection requirements. Columns are sorted within the unmarked portions of P and Q and the two free slots. The marked P and Q deviations sum to zero. There are exactly 177,726 necessary trace vectors in this order. This is a raw inventory independent of the native cached ordering.

- Indices 0 through 34,999 all fail the exact independent marginal checker. The completed prefix had 35,000 inspected traces, 8,795 complete low prefixes passing the weaker Y row screen, and 92 low prefixes passing X marginals. None passed both sides. To replay this prefix, use `node trace-marginals.js 4 5 1 0 35000` from covering-36-residual-marginals.md.
- Indices 35,000 through 177,725 all fail the exact joint checker with column symmetry. This is 142,726 inspected traces, 19,429 low prefixes passing the weaker Y row screen, 103 passing X marginals, and twelve passing both independent side marginals. The joint finisher excluded all twelve with 261 X join visits. The 300,000-node safeguard did not defer any profile in this interval. Use the first executable block in covering-36-two-pair-44-complete.md, replacing its final call and assertions with the snippet below.

```js
const out=search(4,5,1,35000,1e9,300000);
if(out.tally.n!==177726||out.tally.seen!==142726||
    out.deferred.length||out.survivors.length||out.tally.witness)throw Error("Open (4,5,1) trace");
console.log(JSON.stringify(out.tally));
```

These two verified intervals exhaust all 177,726 profiles. Hence the (4,5,1) two-saturated-pair branch is closed independently of the native ledger. Together with the other already excluded two-pair endpoint groups this rules out a 36-point cover with exactly two saturated pairs. The nonsaturated proof and remaining exactly-one-pair cases require their own coverage.

