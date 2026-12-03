# Endpoint-first replay for the remaining three-saturated-pair cases at 38 points

This replay uses the previous closure of all r≥10 traces when s=2, in covering-38-three-saturated-high-traces.md. Thus each matched pair has at least one degree-six endpoint, and no endpoint degree exceeds seven.

The six support blocks for the three pairs are distinct. Each endpoint occupies four supported slots, so its mask on the seven free columns has size two or three. The two free masks of a matched pair are disjoint and cannot both have size three. Every ordinary point takes one supported slot per pair and at least three free slots. Each support block contains four endpoints and 16 of the 32 ordinary points. Orient the support pairs so one ordinary point is all-positive, then normalize each pair's endpoint labels using its first off-diagonal sign.

The search tries the eight normalized sign matrices and all endpoint free masks up to column symmetry. It checks endpoint pairs and triples. For an endpoint of degree d, the sum of excesses with all nonmates is 19d−110, because its mate has multiplicity two and the other pairs have floor three. Deduct the fixed nonmate endpoint excess. Each eligible ordinary mask charges that remainder by intersection minus three, requiring an exact sum per endpoint. It must also cover all triples with two endpoints. Every coordinate needs both signs. One all-positive candidate must have a compatible ordinary candidate of the opposite sign in each coordinate. The local count is 23,832. Permuting the three support groups, renormalizing endpoint labels and sorting the seven free-column signatures gives 4,201 cases up to relabeling.

The exact capacity replay checks the 32 ordinary points, the three positive counts of 16, all seven free capacities, the six endpoint excess totals, any required ordinary degree-six count, and a positive all-plus multiplicity. It uses integer branches on missing pair and triple compatibility and on fractional multiplicities. For an ordinary mask of degree d, the excess bound including its own copies is 20d−114 before subtracting its endpoint excess. For each selected type, impose the exact excess equation with its own coefficient d−3. Pair capacity bounds two chosen types by q(20−S)≥38−S. Every LP contradiction used is checked with BigInt.

All 4,201 canonical configurations completed with no unresolved system (109,597 nodes and 56,405 exact certificates). Run the full branch as `node verify.js sat3`. It regenerates the inventory and replays disjoint half-open intervals. Caps or uncertain leaves are reported as open, never as exclusions.

[Executable listing supplied in `code/`.]

