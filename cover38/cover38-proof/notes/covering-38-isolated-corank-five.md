# Isolated corank five at 38 points is excluded

In the nonsaturated corank-five case, assume the low-point graph consists entirely of zero-deficit twins and isolated singleton lows. There are 6+η lows and eight retained independent masks, so there are η−2 twin classes and 10−η singleton lows. Possible η is two through ten. All eight retained masks are weight six and have pair intersections exactly three.

The 42-point rank argument in covering-42-isolated-corank-five.md gives at most four singleton coordinates that receive a degree-seven unit charge. Its hypotheses are unchanged because the width, the low weights, and all retained pair intersections are unchanged. The number of unit points is at most min(12,3(10−η)), and the number of cost-one points is at least 34−2f. Since a degree-eight cost-one point consumes one unit of η, f≥ceil((34−η−min(12,3(10−η)))/2). The general corank-five count also gives f≥2+η.

The canonicalization, role assignment and exact regular-family capacity method are as at 40 points in covering-40-isolated-corank-five-certificates.md. Exclude two different regular classes of size six by the pair cover constraint when they intersect in three, and by the excess budget when they intersect in four or more. Hence f needs at least ceil((f−1)/5) classes, with a minimum of two. The admissible unlabeled low inventory again has 22 shapes. For each η consider every possible role assignment of η−2 twins, quotienting only by row and column relabelings preserving the roles.

The exact column loads are 20, the high count is 32−η, and each fixed regular class h has budget 4x_h+Σ_{r≠h}(|r∩h|−3)x_r≤26. For fixed regular classes of size total S and intersection q, their shared blocks must satisfy q(20−S)≥38−S. The LP also checks all singleton deficits and both cost-one conditions. Any actual multiplicity must satisfy this relaxation. Numerical coefficient proposals are accepted only after a direct BigInt verification.

| η | Low shapes | Verified certificates |
| --- | --- | --- |
| 2 | 22 | 567 |
| 3 | 78 | 1805 |
| 4 | 226 | 4995 |
| 5 | 424 | 9261 |
| 6 | 523 | 11448 |
| 7 | 424 | 9261 |
| 8 | 226 | 4995 |
| 9 | 78 | 1790 |
| 10 | 20 | 304 |

All 44,426 regular-family relaxations are infeasible. This closes all isolated corank-five cases.

[Executable listing supplied in `code/`.]

