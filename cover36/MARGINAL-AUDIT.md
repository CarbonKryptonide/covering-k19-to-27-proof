# Marginal and joint search audit

Ten shipped files contain the family of marginal DFS predicates. The table uses one-based line numbers. Columns X and Y show the original insertion on entry followed by the repaired insertion after all children fail. Both marginal functions also cache immediate failures when a necessary dimension has no available row. J gives the original/repaired insertion in each exact joint search, Y then X. The terminal column points into the repaired command line interface.

| File in `cover36-proof/code` | Y old to repaired | X old to repaired | J old to repaired | Terminal lines | Command contract |
|---|---:|---:|---|---:|---|
| independent-raw45.js | 200 to 219 | 267 to 286 | 352 to 364, 407 to 428 | 530-554 | Compare the two raw orders, or close a capped suffix slice with zero deferrals and witnesses. |
| joint-marginal-cached-sym.js | 194 to 213 | 259 to 278 | 343 to 355, 396 to 417 | 522-528 | Reject a joint witness or missed input. |
| joint-marginal-finish-sym.js | 193 to 212 | 258 to 277 | 342 to 354, 395 to 416 | 518-526 | Reject a joint witness or missed input. |
| joint-marginal-finish.js | 193 to 212 | 258 to 277 | 342 to 354, 395 to 416 | 490-498 | Reject a joint witness or missed input. |
| residual-marginals-cached-sym.js | 193 to 212 | 258 to 277 | none | 375-380 | Reject a surviving histogram pair or missed input. |
| residual-marginals-cached.js | 193 to 212 | 258 to 277 | none | 347-352 | Reject a surviving histogram pair or missed input. |
| residual-marginals-sym.js | 192 to 211 | 257 to 276 | none | 370-375 | Reject a surviving histogram pair or missed input. |
| residual-marginals.js | 192 to 211 | 257 to 276 | none | 342-350 | Reject a surviving histogram pair or missed input. |
| two-pair-44-finish.js | 199 to 219 | 268 to 288 | 355 to 368, 410 to 432 | 535-546 | Match each newly deferred index and vector, close every second-pass target, reject further deferral. |
| two-pair-44-initial.js | 200 to 219 | 267 to 286 | 352 to 364, 407 to 428 | 536-542 | Return exact data to the second pass. Direct invocation exits 1 on any handoff. |

## Keys, scope and terminal behavior

- **X marginal.** `filterX` returns every compatible P histogram for later pairing with its Y partners. Each row consumes exactly one of the first eleven histogram coordinates, so their sum gives the remaining row count. The rest of the key contains the non-P column capacities, mate demand if applicable, cross excess, and degree excess. The row universe is fixed within one call. An earlier successful suffix could be needed by a different histogram. Repaired search writes the shared set only for a direct contradiction or after every child fails. The per-histogram Map stores the actual Boolean answer and keeps all pairs with that histogram.
- **Y marginal.** In nine files `fillY` exits the entire predicate on its first solution. The Boolean result serves as a necessary condition. In `two-pair-44-finish.js`, `filterY` instead retains *every* successful Y histogram for the joint search, exactly like X. The old pessimistic on-entry memo is unsound there, too. The repaired suffix set in all ten files contains only proven failures. A complete input Y histogram is the key of the separate `tried` Set/Map within the fixed low prefix. Each candidate row consumes one unit of that histogram.
- **Caps.** The three capped solvers maintain a per-raw-trace stop flag. A cutoff propagates to a deferred trace. Neither an interrupted DFS result nor an interrupted histogram result is stored as a mathematical failure. The Y `tried` Set for existence-only queries is local and discarded on exit, including cap exhaustion. Loops that deduplicate joint projection pairs also stop on cap exhaustion.
- **Exact joint search.** The Y multiset of selected row masks is sorted before keying. The cache is local to a single fixed Y histogram, allowed row set and complete X configuration. Remaining demands and same-side charges are determined by that multiset. At X, the sorted multiset of additional masks is keyed separately for each fixed pair of histograms and fixed low prefix. Exit conditions, Y eligibility, residual demands, and per-row charges are invariant under reordering those selected masks. Every step adds a row. Both searches terminate globally on a successful filling, keeping their witness stacks for exact validation. They now memoize only completed failures.
- **Other keys.** `projectionCache` stores the complete list of feasible (X,Y) histogram pairs for the exact ordered four-column deviation vector in one search. `rowByBit` maps distinct single-bit identifiers to rows. `equivalent` groups columns by endpoint group, deviation and marked status; its refinement preserves the chosen masks. `pPairs` deduplicates literal (X,Y) histograms within a fixed join. The block sets used in direct witness verification, input target sets and raw-inventory vector sets are ordinary exact membership indexes. None interprets a surviving suffix as infeasible.
- **Two-pass handoff.** The repaired first pass still limits each trace to 300,000 node visits. The combined command regenerates its deferred list and looks up each exact index and eleven-entry vector in the second pass. The second pass allows 3,000,000 node visits per target and fails on a further deferral. For example, initial [13282,13283) returned one deferred trace and exited 1. The combined command reissued that trace, observed secondPassSeen=1 and exited 0. The [1304,1305) check exercised the empty-handoff path.
- **Raw interval boundary.** `compare45` invoked both production generators, compared all 177,726 vectors in order and checked distinctness. It checked the native H sums, the 96,768 native input rows, 60,688 with H >= 3 and all 504 missing H >= 3 rows against the analytical group or H bounds. The raw prefix and suffix use the same indexing.

## Mandatory four-witness regression

`python -B verify_cache_fixes.py` ran each genuine marginal search twice, against the original zipped source and the repaired production source. Instrumentation checks the specific trace, ordered low prefix and histogram. It records the result at the DFS and at the caller that consumes the filtered list. Every supplied mask must be in the production row universe. Row counts must exhaust every required dimension, total weight excess and cross excess. Python also checks all eleven column loads, P-pattern counts and both excess sums directly from the bitmasks.

| Group | Source | Raw index | Exact remaining X rows | Original DFS / retained | Repaired DFS / retained |
|---|---|---:|---:|---|---|
| (4,5,1) | residual-marginals.js | 18,798 | 13 | false / false | true / true |
| (4,5,1) | independent-raw45.js | 77,508 | 13 | false / false | true / true |
| (4,4,1) | two-pair-44-initial.js | 1,304 | 14 | false / false | true / true |
| (4,4,0) | joint-marginal-finish-sym.js | 12,913 | 14 | false / false | true / true |

All four exact fixtures passed, with zero repaired false rejections. Each witness certifies the local X marginal query. Later tests decide whether it extends to a full design.
