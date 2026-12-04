# Executive Trusted Computing Base (TCB) Audit Summary — $k = 19$ (`cover36`) and $k = 20$ (`cover38`)

## 1. Referee-Ready Verdict

The audit covers 83 JavaScript proof files in `cover36` (58) and `cover38` (25). See [the `cover40` patch audit](../cover40/PATCHES.md) and [the audit for $k=22\ldots30$](../audit-reports/k22-30.md).

**All 43/43 BigInt Farkas acceptance sites, all 9/9 hand-expanded Gram determinant polynomials, all 129 `Math.sqrt` integer inputs, all 4/4 repaired `k=19` cache-regression witnesses, all 408,420 endpoint orbit keys, all 17/17 sliced partition domains (385,572 indices), and all 6,416/6,416 planned live replay units (`cover36` + `cover38`) passed independent verification with zero numerical-precision or soundness defects found.**

Lean 4.19.0 machine-checks Farkas infeasibility in `FarkasSoundness.lean` with `import Init` and no `sorry` or `native_decide`. `Farkas.infeasible` depends on the standard axioms `propext` and `Quot.sound`.

---

## 2. Layered Trust Summary (Independently Verified vs. Human-Audited Combinatorics)

| Verification Layer | Artifact / Tool | Independent Result |
|---|---|---|
| **1. Mathematical soundness of Farkas infeasibility (integer & rational)** | `FarkasSoundness.lean` (Lean 4.19.0) | **PASS** — compiled live with Lean 4.19.0. `Farkas.infeasible` depends on the standard axioms `propext` and `Quot.sound`. |
| **2. Standalone certificate & manifest checker (zero external deps)** | `tiny_farkas_verifier.py` (134 lines, Python stdlib only) | **PASS** — rejects duplicate keys, floats, `NaN`/`Infinity`, booleans, ragged matrices; checks exact Python `int` Farkas certificates, integer branch-and-bound trees (`--tree`), partition completeness (`--partition`), and unit receipts (`--units`). Verified on $2^{90}$ exact cancellation boundary. |
| **3. Live certificate extraction across ALL JS LP checkers** | `cross_check.py` $\to$ `cross_check_results.json` | **PASS — 43 / 43 acceptance sites** (30 in `cover36` + 13 in `cover38`); 43/43 positive pass, **172 / 172** tampered mutations rejected (4 per site: negative multiplier, zero RHS, negative weighted column, truncated vector). |
| **4. Symbolic Gram determinant & `Math.sqrt` exactness** | `check_pruning_bounds.py` $\to$ `pruning_check_results.json` | **PASS — 9 / 9** hand-expanded `det3`/`det4` polynomials match exact symbolic Leibniz polynomials; **129 / 129** `Math.floor(Math.sqrt(b/2))` values ($b \in [0, 128]$) match `math.isqrt(b // 2)`; retained-graph row widths $\le 10$ bits across all 1,475 (`cover36`) + 1,175 (`cover38`) graphs. |
| **5. Canonical endpoint orbit bijection** | `endpoint_orbits.py` $\to$ `endpoint_orbit_results.json` | **PASS — 0 partition disagreements** between JS packed-integer orbit keys and independent Python canonical-form enumeration across 3-pair (`23,832 -> 4,201`) and 4-pair (`180,378 -> 7,582`) endpoint universes for both $v=36$ and $v=38$ (408,420 configurations total). |
| **6. Independent combinatorial checks (upper witnesses, 5-pair signs, cache regressions)** | `cross_check.py` | **PASS** — both 14-block upper witnesses verified in Python (`7,140` triples at $v=36$; `8,436` triples at $v=38$); 5-pair sign search replicated independently in Python (`7,776` matrices, `248,832` flags, `6,144` anchored, `0` balanced); all 4 repaired `k=19` cache-regression witnesses (`18,798`, `1,304`, `77,508`, `12,913`) pass `ok=true, retained=true`. |
| **7. Ledger & slice-partition completeness** | `tiny_farkas_verifier.py --partition` & `--units` | **PASS** — **17 / 17** sliced domains (`1,290` contiguous non-overlapping slices, **385,572** indices) + **6,416 / 6,416** planned units (`4,633` at $k=19$, `1,783` at $k=20$, all exit 0); 5/5 partition tamper tests rejected. |
| **8. Remaining human-audited boundary** | `cover36/{PATCHES,MARGINAL,SAT,NONSAT}-AUDIT.md`, `cover38/PATCHES.md`, `cover40/PATCHES.md` | The combinatorial case-reduction lemmas (mapping a hypothetical 13-block covering into the finite saturated/nonsaturated subproblems) and the JS generator loops for non-Farkas branches remain human-audited mathematical proofs + audited Node.js code (whereas $k=28, 29, 30$ are formalized end-to-end in Lean 4.19.0 without LP certificates). |
