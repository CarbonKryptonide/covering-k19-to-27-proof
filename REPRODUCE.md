# Reproduce v1.1.0

Use **Python 3.10+** and **Node.js 20+** on PATH. The checks use the standard Python and Node.js libraries. **Lean 4.19.0** is optional and checks `tcb_audit/FarkasSoundness.lean` with Lean's bundled `Init`. The full parallel `k=20` coordinator uses Windows file locking.

## Quick verification

Extract the release ZIP into a new directory. From the directory containing `SHA256SUMS.txt`, run:

```text
python -B smoke_test.py
```

Expect `ALL 7/7 RELEASE SMOKE TESTS PASSED.` in about 20 seconds, depending on the machine. The test compares every payload file with the manifest and runs live checks, including all 43 shipped TCB certificates.

## Standalone TCB audit

Run the Lean check from the release root:

```text
lean tcb_audit/FarkasSoundness.lean
```

Expect exit 0 with no warnings and the line `'Farkas.infeasible' depends on axioms: [propext, Quot.sound]`.

In a separate extracted copy, run from `tcb_audit/`. The live scripts regenerate the audit JSON alongside the shipped results.

```bash
python -B tiny_farkas_verifier.py certificates/*.json
python -B tiny_farkas_verifier.py --partition partition_domains.json partition_manifest.json
python -B tiny_farkas_verifier.py --units replay_plan.json replay_receipts.json
python -B tiny_farkas_verifier.py --tree example_integer_tree.json
python -B cross_check.py
python -B check_pruning_bounds.py
python -B endpoint_orbits.py
```

In PowerShell, use `python -B tiny_farkas_verifier.py (Get-ChildItem certificates/*.json).FullName` for the first command.

| Check | Expected result |
| --- | --- |
| Standalone verifier | 43 accepted JSON lines, 17 domains covering 1,290 slices and 385,572 indices, 6,416 matched receipts, and 2 certified integer leaves |
| `cross_check.py` | 43 accepted certificates and 172 rejected mutations, exact $2^{90}$ cancellation checks, the split tree, the partition and receipt totals above (4,633 at $k=19$, 1,783 at $k=20$), four $k=19$ regression witnesses, upper witnesses covering 7,140 and 8,436 triples, and 5-pair sign counts $7{,}776, 248{,}832, 6{,}144, 0$ |
| `check_pruning_bounds.py` | 9 Gram determinant expansions, 129 square-root inputs, and retained-graph counts of 1,475 in 30 groups (`cover36`) and 1,175 in 29 groups (`cover38`), both at a maximum row width of 10 bits. The empty-inventory CLI check reports zero work and zero exclusions. |
| `endpoint_orbits.py` | Zero partition disagreements between packed keys and exact canonical orbits. For each of $v=36,38$, 23,832 three-pair configurations give 4,201 orbits and 180,378 four-pair configurations give 7,582 orbits (408,420 configurations total). |

## Full live computational replay

Use another fresh extraction. The coordinators write ledgers, summaries, and intermediate results. Move each of the three shipped `replay_ledger.jsonl` files aside in this copy before launching the corresponding coordinator. This starts each replay with fresh receipts.

Run each command from its indicated directory:

| Directory | Command | Pass criteria |
| --- | --- | --- |
| `cover36/` | `python -B run_full_k19.py --workers 24` | Exit 0. Four cache-regression witnesses pass before dispatch. `SUMMARY.md` reports 4,633 of 4,633 units, with zero failed units and no open exclusions. |
| `cover38/` (Windows) | `python -B run_full_k20.py --workers 12` | Exit 0. `SUMMARY.md` reports all 51 branches and all 1,783 units passed. |
| `cover40/` | `python -B run_full_k21.py --workers 12` | Exit 0. `SUMMARY.md` reports all 59 branches and all 980 units passed. |

From the release root, run all seven Node.js verifiers:

```text
node k22-to-30/verify_cover_42.js
node k22-to-30/verify_cover_44.js
node k22-to-30/verify_cover_46.js
node k22-to-30/verify_cover_48_50.js
node k22-to-30/verify_cover_52.js
node k22-to-30/verify_cover_54.js
node k22-to-30/verify_cover_56_58.js
```

Each command must exit 0 and complete its assertions. Compare the terminal counts with [the archived live replay counts](audit-reports/phase3-counts.md). The last two commands provide the secondary JavaScript checks for $k=28\ldots30$. Full replay can take hours depending on the hardware and worker counts.
