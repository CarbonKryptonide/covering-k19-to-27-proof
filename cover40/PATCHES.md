# k=21 replay repairs and cache audit

The original archive is the `replay/cover40_verification.zip` member of the progress export. Its bytes match the extracted copy in `audit_work/replay/`. The local `source_sha256.txt` records the source archive digest. The audit used `REFEREE-REPORT.md`, `k20-21.md`, and `phase2-replay.md` for the known failure modes and the branch inventory. Replay inputs and terminal results are generated in `live/`.

## Repairs

- The active higher-corank generator and its historical sibling now skip negative twin counts before constructing the graph. For `non:7:0`, the live inventory must enumerate 61 patterns and retain 59.
- The default driver runs all eight high-endpoint prerequisites for four and five saturated pairs before the reduced endpoint searches. It requires their survivor lists to be empty. Running the remaining `trace:` tags sends every retained trace to an exact residual search.
- The low-corank scripts emit JSON and assert all their exclusion fields, including zero, one, and two regular classes for corank three. Corank four keeps its staged reduction. The two-class case at eta = 11 is closed analytically in `covering-40-corank-four-parent.md`. The two blocks outside both regular masks have 42 slots, while all lows and nonregular highs can supply at most 40. The three-/four-class survivors of the weaker capacity model go to the exact final check.
- The live path checks actual enumerated counts, profile identities and slice boundaries. Exact residual searches fail on surviving, unfinished, or uncertified leaves. The four-pair exact reader rejects malformed or incomplete mixed-endpoint data. Isolated searches require a positive inventory and zero uncertified families. The upper witness expands the 14 affine planes of F2^3 using eight fibres of size five, then pads each plane by one point and checks every triple.
- The replay schedules independent exact jobs over the live mixed endpoint ranges, trace ranges, and retained nonsaturated profile indices, with a hard cap of 12 Node.js workers. Its ledger records any failed unit separately and allows reuse of previously validated jobs from this replay.

## Cache audit

The k=19 defect requires an existential result to outlive a single search while the cache only records that the state was visited. The only recursive premarking sets here are the three corank-four copies of `canAllocate`. Each set is local to one top-level query, the key includes the remaining type index and all mutable budgets, and recursion strictly increases the index. Once any child succeeds, success propagates to the caller and that set is discarded. Later feasibility queries start with a fresh set. No k=19-style false-pruning cache was found.

| JavaScript file | Cache and state review |
|---|---|
| `corank4_cap9.js` | The local `canAllocate` set has the scope and termination behavior above. Graph and pattern maps store fully generated objects. The WeakMap caches exact adjugate products per Gram model and argument pair. |
| `replay_corank4_finalize.js` | Fresh coordinate budgets per profile and surplus. Backtracking restores each charge before examining siblings. |
| `replay_low_1.js` | Component traversal sets are local to each graph. The deduplication map is keyed by the canonical weighted graph. |
| `replay_low_2.js` | Canonical graph and support-profile maps retain their completed values. The per-model WeakMap stores computed determinant products. Capacity recursion restores coordinate budgets. |
| `sat4_low.js` | A set collects distinct roots after unioning the column classes. No feasibility cache. |
| `screen_cover_40_alt.js` | The support search restores multiplicity, capacity and excess state across branches. No feasibility cache. |
| `screen_cover_40_alt_isolated.js` | Same backtracking contract as the alternative support search. No feasibility cache. |
| `screen_cover_40_alt_strong.js` | Support DFS undoes capacity, assignment and excess mutations before returning. The LP can prune only after a BigInt certificate or an integral bound. No feasibility cache. |
| `screen_cover_40_corank4.js` | Same query-local `canAllocate` set and completed graph, pattern and determinant data as the active corank-four script. |
| `screen_cover_40_corank4_fast.js` | Same query-local `canAllocate` set and completed graph, pattern and determinant data as the active corank-four script. |
| `screen_cover_40_high.js` | Local component traversal and canonical residual deduplication at completed graphs. No shared search verdict. |
| `screen_cover_40_high_json.js` | Local component traversal and canonical residual deduplication at completed graphs. Exact support searches use independent profile state. |
| `screen_cover_40_isolated5_replay.js` | Canonical orbit maps store representative shapes. LP witness and exact certificate handling are per family. |
| `screen_cover_40_isolated6_replay.js` | Canonical orbit maps store representative shapes. LP witness and exact certificate handling are per family. |
| `screen_cover_40_mid.js` | Caches completed residual inventories by order and permutation lists by cell size. Edge-layer and component maps deduplicate canonical graphs or track one component. |
| `screen_cover_40_sat.js` | The grouped moment relaxation stores the minimum squared load at each fixed group total and dot product. This is the quantity the test minimizes. |
| `screen_cover_40_sat2.js` | Sign matrices and endpoint masks are enumerated without a feasibility cache. |
| `screen_cover_40_sat2_exact.js` | LP search maps hold variable bounds and assignments. Include/omit and integer splits copy maps where they mutate them. |
| `screen_cover_40_sat3.js` | Sign matrices and endpoint masks are enumerated without a feasibility cache. |
| `screen_cover_40_sat3_exact.js` | Bounds and assignments are branch state, with copies on mutation. |
| `screen_cover_40_sat3_low.js` | Pure endpoint and ordinary-point enumeration without a shared feasibility cache. |
| `screen_cover_40_sat4.js` | Pure endpoint enumeration without a shared feasibility cache. |
| `screen_cover_40_sat4_exact.js` | Bounds and assignments are branch state, with copies on mutation. Both child statuses propagate through exact splits. |
| `screen_cover_40_sat5.js` | Direct compatible-subset search over low masks without a shared feasibility cache. |
| `screen_cover_40_sat_capped.js` | Completed group-4 marginal bounds and moment minima. The historical cap returns a conservative positive result and this script is outside the live path. |
| `screen_cover_40_sat_group4.js` | Completed group-4 marginal bounds cached by trace vector. The grouped moments keep minimum squared loads. The feasibility search restores capacities and starts afresh per side of each trace. |
| `screen_cover_40_sat_group4_one_side.js` | Same completed marginal bounds and moment minima. Each side feasibility search starts afresh. |
| `screen_cover_40_sat_single_replay.js` | Completed group-4 and moment values. Exact search maps represent the current variable assignments and bounds. |
| `screen_cover_40_trace_exact.js` | Completed group-4 marginal bounds. Exact search maps represent the current variable assignments and bounds. |
| `screen_cover_40_trace_exact_oneside.js` | Completed group-4 marginal bounds. Exact search maps represent the current variable assignments and bounds. |
| `screen_cover_40_trace_exact_round.js` | Completed group-4 marginal bounds. Exact search maps represent the current variable assignments and bounds. A numeric LP result without an exact contradiction cannot close the leaf. |
| `types4two_eta.js` | The shared map stores fully built compatibility graphs keyed by intersection and low graph index. Per-query coordinate budgets are restored before backtracking. |
| `upper_witness.js` | Sets check distinct blocks and point membership. No feasibility cache. |

The drivers choose the round-checked trace residual search, `alt_strong` for generic nonsaturated profile ranges, and the original direct support enumeration for `non:7:3` through `non:7:5`. Historical alternatives in the table were inspected for the cache defect.

## Validation checks

- All 33 JavaScript files in `code/` passed Node syntax checks. The cache audit table lists each one.
- A standalone driver invocation accepted the upper witness, all eight required high-endpoint groups and the five-pair check.
- With a forced zero node budget on the first live `trace:4:4:0` candidate, the exact solver reported one unfinished case and exited with status 1. The full replay uses its normal positive node budget.
- A Windows sharing violation interrupted an early summary replacement. The revised coordinator retries the replacement and records a unit from its worker before updating the report. Completed results from the first invocation were checked against their live files and retained, including results from the outstanding workers as they finished.
