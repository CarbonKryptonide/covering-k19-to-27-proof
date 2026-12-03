# A computer-assisted exclusion of 13 blocks on 40 points

Result: **C(40,21,3)=14**. This package contains the 13-block exclusion, not a Lean formalization or a historical priority claim. Proposition 10a in [Gardiner's fixed revision](https://github.com/renidrag/covering/blob/d9886e4709b3987974e6920d98cb4df5345ef922/coverings/2k-minus-c-k-3/proof.md#74-completing-the-two-boundary-cases) supplies the lower bound of thirteen and Proposition 11 supplies the fourteen-block construction. The computation rules out thirteen.

## Replay

Use Node.js 22 or newer. From this directory, run `node verify.js`. A complete replay is computationally intensive. To replay selected branches, pass their names as arguments, for example `node verify.js isolated5 isolated6 single` or `node verify.js non:5:1 non:6:0`. No network access or third-party packages are needed. The proof uses exact integer determinants and finite enumeration. When linear programming is used, numerical simplex only proposes multipliers; every contradiction used to discard possibilities is checked with exact integers. `results/` contains selected execution records and is not an input to the verifier.

For a checkpointed full replay from the parent directory, run
`python run_full_k21.py --workers 12` using Python 3.11 or newer. It verifies
the explicit upper witness and dispatches all finite lower-bound branches,
including the eight high-endpoint prerequisites and the corank-three
zero-regular check. It validates every exact range and appends its outcome to
`replay_ledger.jsonl`. Run the same command after interruption to resume from
the validated units. The branch table and outstanding work are in `SUMMARY.md`.

## Branches

A pair in exactly two blocks is called saturated. Those blocks exhaust the other 38 points: their two other-point portions are disjoint 19-sets. The degree floor is six. The matched-endpoint reduction, including disjoint supporting-block pairs and the limit of six, is detailed in the notes.

* One through three saturated pairs: fix one pair and split its sides. The two groups of other endpoint blocks have sizes p,q ≥ 4 and p+q ≤ 11. The integer s=0,1,2 counts the remaining pairs. The possible size groups are (4,4),(4,5),(4,6),(4,7),(5,5),(5,6). The one-sided replay handles s=0 and p+q=9 or 10. The other traces are passed through exact residual searches.
* Four, five and six saturated pairs: see the dedicated notes. The four-pair higher-endpoint replay excludes 180,378 cases; its all-degree-six subcase and the five- and six-pair exclusions use separate arguments.
* No saturated pair: use the degree-six incidence corank u and high-degree surplus η. The centered rows give u≥1 and p+2u+η≤19 (here p is the number of lows with positive excess against highs). The low-corank notes treat u=1,2,3,4. For u=5,…,9, the inventory ranges are max(0,6−u) ≤ η ≤ 19−2u. The profile inventories and exact support searches treat those ranges. The isolated rows are handled separately for (u,η)=(5,1),(6,0),(6,1).

For the higher-corank support screens: if the union of regular supports omits a block, filling that block requires at least f+η−12 low incidences, where f is the number of regular points. Any fixed regular support meets each low in exactly three blocks, so at most 3(7+η) low incidences can occur outside the union. For f≥20 no block can be omitted, since there are only 7+η lows. At f=19 an omitted block contains every low and every nonregular high, so there cannot be two distinct omitted blocks. This explains the corresponding union-width pruning rule.

The analytic reductions and the code are both part of the proof. In particular, a successful computer replay is not a replacement for checking the reductions in `notes/`.
