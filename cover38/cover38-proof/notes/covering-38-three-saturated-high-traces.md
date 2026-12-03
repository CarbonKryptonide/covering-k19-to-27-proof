# High endpoint traces for three saturated pairs at 38 points

Use the exact trace constraints in covering-38-saturated-matching.md with s=2. At r≥10 the four groups (4,7), (5,6), (4,6), and (5,5) examine 16,424, 21,475, 191,112, and 227,473 canonical traces. The low selection screen defers rather than rejects after 1,200 branches. The first two groups have zero survivors. The latter groups leave 1,313 and 2,075. The exact residual search excludes all 3,388, with 3,402 branch nodes and 3,394 integer-verified capacity contradictions. There are no uncertain or incomplete solves.

Thus if there are exactly three saturated pairs, each pair has a degree-six endpoint and no endpoint has degree above seven. The single-side free masks of the six endpoints have sizes two or three. Endpoints of one pair use disjoint free masks and cannot both have free size three. This is the premise for the separate endpoint-first exact replay, which covers r=8,9 without enumerating all their traces.

[Executable listing supplied in `code/`.]

