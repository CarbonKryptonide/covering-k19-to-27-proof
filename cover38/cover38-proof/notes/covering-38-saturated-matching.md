# Saturated matchings at 38 points have at most four pairs

Assume 13 blocks of size 20 cover the triples of 38 points. A saturated pair lies in exactly two blocks which partition the other 36 points into sides of size 18. The remaining blocks have p and q slots through the respective endpoints and n through neither, with p,q≥4, r=p+q≤11, and n=11−r. Cross saturated pairs are injected into pairs of P/Q blocks. Each P/Q block contributes at most 90 cross incidences and each N at most 100. The total trace loss is at most 128−10r+s≤128−10r+pq≤64.

An initial endpoint with a second saturated partner would force a P or Q block containing one point of one side and all eighteen of the other. Its loss 72 is too large. Thus no original endpoint has any second partner. A same-side pair would force an N block with cross traces two and eighteen and loss 64. That uses the entire budget and requires p=q=4, s=16. Every one of the sixteen P/Q block pairs would then have intersection exactly two. In any P block, each of its 19 residue points must occur in at least two Q blocks, since it shares one initial block with the Q endpoint and cannot be its saturated partner. The sum of intersections with the four Q blocks is thus at least 38, contradicting the value eight. Hence saturated pairs are a matching and their supporting blocks are distinct.

There are at most six pairs. Six are impossible because every low point must be ordinary and occurs in exactly six supporting blocks, each containing seven endpoints. The 42 incidences with the twelve endpoints consume at least six units more than the pair floor, but a low has only 6·19−3·37=3 total units. The global degree count requires at least six lows.

For exactly five pairs, fix one pair and s=4. The trace screen and exact capacity certificates below exclude r≥10. Therefore every saturated pair has at least one degree-six endpoint. Each such endpoint occurs in six supporting blocks containing six endpoints per block. Its 114 incidences with other points split as 30 with matched endpoints and 84 with the 28 ordinary points. All 28 pairs have multiplicity at least three, hence exactly three. The complementary endpoint selection then gives each ordinary point exactly three supported incidences with both endpoints of every pair.

The sign enumeration from covering-40-five-saturated-pairs.md now applies without change. Orient the five support pairs so one ordinary row takes all positive signs, and label endpoints so the first off-diagonal sign in every column is positive. The supporting incidence patterns and coverage constraints are identical. The only capacity condition used is that both signs must occur in each coordinate. Each supporting block needs 14 ordinary points here, so this condition holds. The replay excludes all 243 matrices and 7,776 low-endpoint choices. This leaves only one through four saturated pairs.

## Exact r≥10 trace checks when s=4

Set h_j=Y_j−10, so X_j=10−h_j−1 in P/Q and 10−h_j in N. The losses are h²+h in P/Q and h² in N. The two columns of each satellite matched pair have h values summing to −1. Side swap sends H to −r−H, so use 2H≥−r. The minimum low counts are max(0,r+H−2) on X and max(0,−2−H) on Y. A degree-six residual mask uses five columns, needs opposite trace at least 54 or 53 depending on whether it is unmatched or matched, and needs trace at least eighteen in each P/Q subgroup. The local mask and exact LP models are the 40-point calculations with these new size constants. Same-side residual pairs require their common slots to cover all eighteen opposite points. Cross pairs require both side trace sums on shared slots, each less one per slot for the fixed point, to reach seventeen.

The (4,7), (5,6), (4,6), and (5,5) trace groups enumerate 1,499, 3,494, 9,795 and 17,437 profiles and leave zero, zero, seven and 26 candidates. All 33 candidates have an exact integer-verified capacity contradiction at the relaxation root.

[Executable listing supplied in `code/`.]

[Executable listing supplied in `code/`.]

