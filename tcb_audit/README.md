# Trusted Computing Base (TCB) Audit Suite (`tcb_audit/`)

Independent verification artifacts hardening the computational proofs for $k = 19$ (`cover36`) and $k = 20$ (`cover38`) in `v1.1.0`.

## Quick Verification Commands (run from `tcb_audit/`)

```bash
# 1. Machine-check exact rational/integer Farkas soundness in Lean 4.19.0 (zero Mathlib, zero sorry)
lean FarkasSoundness.lean

# 2. Run the 134-line zero-dependency Python verifier on all 43 live-extracted certificates,
#    slice partitions (17 domains / 385,572 indices), unit ledger (6,416 units), and integer split tree
python -B tiny_farkas_verifier.py certificates/*.json
python -B tiny_farkas_verifier.py --partition partition_domains.json partition_manifest.json
python -B tiny_farkas_verifier.py --units replay_plan.json replay_receipts.json
python -B tiny_farkas_verifier.py --tree example_integer_tree.json

# 3. Full cross-check (43 positive + 172 adversarial mutants, 2^90 boundary, 5-pair signs,
#    both upper witnesses, 4 k=19 cache regressions, partition + 6,416-unit ledger rebuild)
python -B cross_check.py

# 4. Symbolic AST check of all 9 hand-expanded det3/det4 Gram polynomials, 129 Math.sqrt values,
#    retained-graph bit-widths (1,475 k=19 + 1,175 live-regenerated k=20 graphs), and empty-CLI check
python -B check_pruning_bounds.py

# 5. Compare the packed encoding with exact canonical orbits across 408,420 endpoint configurations
python -B endpoint_orbits.py
```

## Reports

- [`TCB-AUDIT-SUMMARY.md`](TCB-AUDIT-SUMMARY.md) — Executive layered trust summary.
- [`PRECISION-AND-PRUNING-AUDIT.md`](PRECISION-AND-PRUNING-AUDIT.md) — Full 83-file numerical-precision, non-Farkas pruning, and cache audit.
