# Isolated corank six at 38 points is excluded

Use the same capacity model and exact canonicalization as covering-38-isolated-corank-five.md. At corank six there are seven retained low masks, with η−1 twins and 8−η singletons in an isolated graph. Hence 1≤η≤8. All seven masks have degree six and pair intersection three. The low-to-high excess count gives f≥8+η. The cost-one count is at least 40−2f. The unit upper bound 21 in the replay follows just from the number and deficits of singleton lows, so no corank-five Gram cut is used.

There are 22 unlabeled low shapes before assigning twin roles. All 103,491 exact regular-family capacity relaxations on the role-tagged shapes fail with BigInt-verified contradictions. Other corank-six profiles need their own checks.

| η | Low shapes | Verified certificates |
| --- | --- | --- |
| 1 | 22 | 2841 |
| 2 | 77 | 8012 |
| 3 | 195 | 19414 |
| 4 | 285 | 24663 |
| 5 | 285 | 24663 |
| 6 | 178 | 15245 |
| 7 | 70 | 6332 |
| 8 | 20 | 2321 |

[Executable listing supplied in `code/`.]

