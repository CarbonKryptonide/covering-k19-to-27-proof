# Four saturated pairs at 38 points are excluded

The starting saturation reductions are in covering-38-saturated-matching.md. In a four-pair matching take s=3 in the 38-point trace screen. The local screen may defer a profile after 1,200 low branches. The (4,7),(5,6),(4,6),(5,5) profiles respectively leave zero, zero, 225 and 416 candidates. All 641 candidates have exact capacity contradictions at the root. Thus every saturated pair has at least one degree-six endpoint, and any higher endpoint has degree seven. Each endpoint occurs in five supporting blocks plus one or two of the five free columns.

The supporting incidence and ordinary compatibility replay from covering-40-four-saturated-parent.md applies with the 38-point counts. There are 30 ordinary points, with 15 of each sign in each supporting pair. Each free block holds 20 minus its endpoint count ordinary points. A degree-d ordinary mask has cap 1+⌊(19d−111)/(d−3)⌋. All its pairs have multiplicity at least three. Each ordinary point has degree at least six, so with four supported slots it must use at least two free columns. As before, orient the support groups using one all-positive ordinary point and normalize endpoint labels by the first off-diagonal sign.

The all-low endpoint classification is independent of the absolute counts. Its 210 arrangements leave four allowed ordinary signs in two antipodal pairs. These two directions are linearly independent, so balance forces any occupied sign and its opposite to have equal counts. For any such complementary ordinary pair, a triple with a low endpoint uses its sole free block, because the two ordinary points have disjoint supported slots. Fix a low endpoint. Every ordinary point must therefore use that free block, requiring size 30 where the capacity is 20.

For higher-endpoint arrangements, the local screen generates 180,378 candidate patterns. Permuting the four support groups preserves the normalized ordinary anchor and the set of constraints. For each permutation normalize each pair's endpoint labels again and reorder the five free columns by their incidence signatures. Choose the lexicographically smallest signed-matrix and free-column key. Equal keys give an actual relabeling, so it suffices to run one representative per key. The inventory becomes 7,582 endpoint patterns. The exact search uses positive/zero and integer floor/ceiling partitions, plus BigInt verification of proposed linear contradictions. It excludes all 7,582, with 14,810 branch nodes and 11,196 verified capacity certificates.

## Trace exclusion for s=3 and r≥10

[Executable listing supplied in `code/`.]

## All-low endpoint classification

[Executable listing supplied in `code/`.]

## Exact mixed-endpoint replay

[Executable listing supplied in `code/`.]

