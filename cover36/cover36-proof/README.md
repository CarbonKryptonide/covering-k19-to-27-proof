# Exact computer-assisted covering threshold at k=19

**C(36,19,3)=14.** Combined with C(34,18,3)=13 and the previously checked k≥20 range, the least integer K for which C(2k−2,k,3)=14 for every k≥K is 19. This is a computer-assisted proof, not a Lean formalization or a claim of historical priority.

## Witness and proof framework

Run `node code/upper-witness-1.js` (Node.js 22 or later). The explicit affine-plane witness contains 14 distinct 19-sets and covers all 7,140 triples. A 14-block upper bound was previously recorded by Michael Dambmann in La Jolla in January 2009; that database record does not assert exactness.

A covering with fewer than thirteen blocks can be augmented to exactly thirteen distinct blocks. Branch on whether there is any pair in precisely two blocks. Point degree is at least six ([Gardiner's point/pair degree floors](https://github.com/renidrag/covering/blob/d9886e4709b3987974e6920d98cb4df5345ef922/coverings/2k-minus-c-k-3/proof.md#lemma-2-point-and-pair-degree-floors)). The accompanying structural notes also give a direct argument. With such a pair, the saturated pairs form a matching of size at most five and have disjoint supporting block pairs. Without one, the low excess Gram nullity gives the stated corank/surplus inventory. Numerical simplex only proposes infeasibility certificates. Every accepted one is checked with integer arithmetic.

### Nonsaturated cases

- Coranks 1 and 2: `node code/low-coranks-corrected-1.js`; check all three bad lists are empty and the size-six boundary has no allowed mask. Corank zero is impossible by centering.
- Corank 3: `node code/corank-three-corrected-1.js`; the two final low tuples generate 4,096 closed multiplicity systems.
- Corank 4: `node code/corank-four-zero-one-corrected-1.js` handles zero or one regular support class. For two through four, `node code/corank-four-regular-inventory-1.js` regenerates 160 profiles. `corank-four-regular-completion-1.js INVENTORY FROM TO all` replays any slice. `node code/corank4-column-orbits.js inventories/corank4-regular.json` independently covers all fourteen hard empty-graph class-size profiles in 50 exact root certificates.
- Coranks 5–8: `nonsat36-inventory.js U ETA` regenerates a weighted graph inventory; `nonsat36-support.js INVENTORY FROM TO` and `nonsat36-anchor-prefix.js` are exact alternatives. Special isolated checks are `isolated-mid-corank-replays-1.js` and `-2.js`. See notes on the final six-low inventory and three-regular-support anchor strategy. In the archived record the last native graph is closed by three canonical prefix keys, covering both complete ranges with no survivor.
- Coranks 9 and 10: `high-coranks-corrected-1.js GROUP FROM TO` regenerates and replays the 781 anchors in 16 graph groups. The attached logs use the corrected degree-seven class cap of six and the 21-unit outgoing excess budget.

### Saturated cases

- The analytic matching reduction is in `notes/saturated-matching.md`. Five-pair exclusion: `five-saturated-pairs-1.js` and `five-saturated-pairs-2.js`. Four-pair exclusion: `high-saturated-trace-replay-1.js 3 P Q` for the four high-endpoint groups, plus `four-pairs-low-endpoints-1.js` and `four-pairs-low-endpoints-2.js`.
- Three pairs: the four high-endpoint group runs with s=2, then the 4,201 endpoint patterns of `three-pairs-low-endpoint-replay-1.js FROM TO`.
- One or two pairs: `trace36-all.js S P Q FROM TO CACHE` and `trace36-four-group-cut.js` populate the original native index spaces. The one-sided arguments and alternative exact capacity replays are in the notes. From this directory `python3 audit.py` checks the attached native result intervals and no-survivor counts. In (5,5,0) it also counts by a fixed-side exchange of the two equal-sized endpoint groups. The s=2 lower-endpoint native rows are unnecessary once the globally applicable three-pair endpoint replay closes.
- The only exception to the native audit's zero-gap requirement is (4,5,1), which has a separate exact raw enumeration, in a different order. Its two-sided prerequisite is `node code/conditional-two-pair-r9.js`. Then `node code/residual-marginals.js 4 5 1 0 35000` excludes the first 35,000 raw indices and `node code/independent-raw45.js solve45 35000 177726` excludes the remaining 142,726. The independent run totals and exact assertions are listed in `notes/two-pair-45-complete.md`. `node code/independent-raw45.js compare45` independently checks the raw/native relationship: every native H≥3 vector absent from raw enumeration is already impossible by the group load bound or the bound H≤16. Do not interpret gaps in this superseded native branch as gaps in the independent raw proof.

The archive contains the structural arguments, programs, input inventories and local replay ledger. Some optional alternative solvers overlap and need not be run. Audit validates existing exclusion records; it is not itself a replacement for inspecting the mathematical premises or regenerating certificates with the source. In particular, aggregate report files are not independent certificates.
