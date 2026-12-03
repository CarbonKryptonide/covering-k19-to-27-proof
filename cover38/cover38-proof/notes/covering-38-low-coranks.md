# Coranks one through three are excluded at 38 points

Assume a nonsaturated 13-block triple covering at 38 points with block size 20. Every point pair meets at least three blocks and the point degree floor is six. Write η for total high degree surplus over seven. There are 6+η lows and 32−η highs. Low, degree-seven and degree-eight points have total pair excess 3, 22 and 41 respectively. The class caps for degree seven and eight are at most six and nine. There cannot be two size-six degree-seven classes. At intersection three the shared blocks provide 3·(20−12)=24 outside incidences for 26 outside points. At intersection at least four a size-six regular class has only two outgoing units left after its own copies, too few for the other class's six points.

The details of the general rank and low-cost calculation are in covering-40-low-coranks.md. At 38 points, corank u has u+η−7 zero-deficit bipartite low components. After one row deletion per component the retained excess edge count E gives high-to-low excess D=60−6u−3η−2E. There are at least 4+6u−2f+2E high points of cost one, where f counts degree-seven points meeting all lows in exactly three. Also 2E≤28−6u−η+f. A cost-one point is degree seven with one low charge or degree eight with no low charge. The canonical weighted graph growth below refines color groups by weighted neighbor signatures, and exhausts permutations within each final group. Equal keys imply an actual isomorphism. This makes the larger eight-edge inventories tractable.

At corank one, f=0, η≥6, and E≤8. The centered low rows span the full sum-zero space, but no permitted cost-one row has zero residual norm. At corank two, η≥5 and there is at most one regular class. If present, E≤8 and no cost-one row has a vanishing two-row Gram determinant with its representative. If absent, η≤16−2E and E≤5. Count cost-one points over a compatible set of charge types. A low coordinate supplies at most its remaining excess and a degree-eight type uses one unit of surplus per point. When two distinct degree-eight supports of the same type cannot coexist, cap that type at nine. In every case the capacity is below the required 16+2E.

At corank three there are at most two regular classes by the low-affine-dimension argument. Here η≥4 and E≤8. With no regular class, at least 12+4E unit points are needed and E≤3. A set of sufficiently many charged coordinates would have to pass a determinant check on every triple in residual dimension two. The replay checks weighted coordinate capacity and finds none. With one regular class, any actual cost-one set needs at least ten points. Since any one support holds at most nine, every used type occurs in at least one tested pair of distinct support masks, allowing the weighted clique check to reject all allocations.

With two regular classes, test potential cost-one types against both regular rows, whose projected Gram spans the residual plane. Their actual type fixes the projection and low inner products and hence fixes the actual mask. Impose pair compatibility, excess, class capacity and the regular pair's outside cover bound. To apply the surplus cap, if t is the number of nonisolated retained vertices, then η≤14−t+⌊E/3⌋. A nontwin kernel component costs one fewer spare vertex than it contributes retained nonisolated vertices, but also has at least three retained edge units. The cost-only screen leaves exactly three cases. They all have regular pair intersection three, with class totals 10 or 11, and the retained low graph either empty or two disjoint unit edges. The total-eleven empty-graph case needs zero cost-one points and is included regardless of whether such a type is available.

For the last three cases, anchor the two regular masks as T+A and T+B with group sizes 3,4,4 and complement D of size two. Every low occurs in at least one of the three common slots T because all triples with the regular pair must be covered. If it occurs in j common slots, it has 3−j slots in each of A and B, and j in D. Thus j is one or two. At total eleven, the shared blocks have exactly 27 outside incidences for 27 outsiders, so every low has j=1. At total ten, they have 30 incidences for 28 outsiders, so at most two retained lows have j=2, even ignoring twin multiplicity. The graph has ten retained lows and at most four nonisolated lows. In either case there is an isolated j=1 low that can be fixed by symmetry within the groups. The last checker searches for ten low rows with exactly the required pair intersections and triple coverage with the regular masks and one another. All three cases fail. Its three replays visit 1,363, 1,695 and 3,952 nodes with no complete low tuple.

## Coranks one and two

[Executable listing supplied in `code/`.]

## Corank three cost screens

[Executable listing supplied in `code/`.]

## Corank three anchored low checks

[Executable listing supplied in `code/`.]


The corank-three two-class replay uses the full surplus ceiling η≤14−t+⌊E/3⌋. Compared with the earlier archived corank-three run, the three candidate upper surplus limits increase by one; the three anchored cases and their exclusions are unchanged.
