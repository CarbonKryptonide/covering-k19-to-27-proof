# One-sided low-point cut for high endpoint sums at 38 points

For a chosen saturated pair use sides X and Y, 18 points each, with p and q endpoint columns and n=11−p−q free columns. Write h_j=Y_j−10. In endpoint columns the centered trace deviations are h_j+1/2 and −h_j−1/2, and in a free column they are ±h_j. The loss is the sum of squares of these centered deviations, less one quarter per endpoint column.

Suppose there is a low on each side which are not each other's saturated partner. Their residual masks each use five columns, at least two in each endpoint group, and share at least three columns. Each uses at most one free column. An unmatched low requires opposite incidence at least 54 and a matched low requires at least 53. Relative to baseline 50 and after centering, the deviations add to at least 12 if both are unmatched and 11 if one is unmatched. Shared columns cancel from the sum, with at most four unshared slots. Cauchy–Schwarz bounds the loss below by 12²/4−1=35 or 11²/4−1=29.25 respectively.

At r≥10 and s=0 the maximum loss is 28, so all lows are on one side. At r≥10 and s=1 the bound is at most 29, and there is at least one unmatched residue low because at least five lows lie outside the chosen pair and only two are matched. If both sides had lows, choose that unmatched low and one on the opposite side. Thus the same one-sided cut applies. Turn that side to X. It gives H=Σh≥−2 and demands residual degree at least six for every Y point.

For s=0, a tested one-sided X low subset of size m can be taken of size max(r+H−2,6−1[p=4]−1[q=4]). Let z_j count its incidence in column j, and let e_P and e_Q be its total incidence beyond 2m in P and Q respectively. Then h·z≥4m. Because same-side low masks overlap in at least two residual slots and each has at most three excess units after subtracting its endpoint contributions, ||z||²≤2m²+6m−e_P−e_Q. The three group totals are z_P=2m+e_P, z_Q=2m+e_Q, and z_N=m−e_P−e_Q. Subtract each group's mean from h and z. A necessary bound for every tested choice of the group totals is
[
(4m-sum_g h_g z_g/|g|)_+^2
 le (sum_j h_j^2-sum_g h_g^2/|g|)
 (2m^2+6m-e_P-e_Q-sum_g z_g^2/|g|),
]
where h_g is the sum within the group. Also z_g cannot exceed X's total group occupancy, or be less than that occupancy minus |g|(18−m). All the quantities can be compared exactly after multiplying by the product of the nonzero group sizes. This filter leaves the original exact residual verification to finish.

