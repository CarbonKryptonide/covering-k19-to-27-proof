# Computational Verification Archive: C(2k−2, k, 3) = 14 (19 ≤ k ≤ 30) and Odd-Point Threshold C(2k−1, k, 3) = 14 (k ≥ 10)

[![DOI](https://zenodo.org/badge/DOI/10.5281/zenodo.24812655.svg)](https://doi.org/10.5281/zenodo.24812655)

This self-contained archival release supplies the complete, repaired, and 100% live-replayed computational verification artifacts establishing **$C(2k-2, k, 3) = 14$ for $19 \le k \le 27$** (together with secondary Node.js cross-checks for **$28 \le k \le 30$**).

Combined with:
- our three published **zero-LP Lean 4.19.0** formalizations for $k = 28, 29, 30$:
  - `cover54-lean4` ($C(54, 28, 3) = 14$, Zenodo DOI `10.5281/zenodo.24638094`),
  - `cover56-lean4` ($C(56, 29, 3) = 14$, Zenodo DOI `10.5281/zenodo.24588167`; concept DOI `10.5281/zenodo.24588166`),
  - `cover58-lean4` ($C(58, 30, 3) = 14$, Zenodo DOI `10.5281/zenodo.24578611`),
- Rob Gardiner's Lean-verified theorems for $k \ge 31$ (`v1.2.0`, Zenodo DOI `10.5281/zenodo.23512290`) and $C(34, 18, 3) = 13$ (`v1.5.0`, Zenodo DOI `10.5281/zenodo.23616283`; attaining 13-block construction from LJCR 2009), and
- the point-doubling inequality $C(2k-1, k, 3) \ge C(4k-2, 2k, 3)$ plus explicit mod-4 14-block constructions (verified in `audit-reports/odd-family.md`),

we obtain:
1. **Even-point eventual threshold:** **$C(2k-2, k, 3) = 14$ for every $k \ge 19$**, with $19$ the least eventual threshold since **$C(34, 18, 3) = 13$**. (All $3 \le k \le 16$ have known upper bounds $\le 13$ in LJCR; the isolated case $k = 17$, $13 \le C(32, 17, 3) \le 14$, remains open, so a full bidirectional equivalence is not claimed here.)
2. **Odd-point corollary (sharp threshold):** **$C(2k-1, k, 3) = 14 \iff k \ge 10$**. Specifically, our $k = 20, 22, 24, 26, 28$ even-point lower bounds resolve all five previously open LJCR `13–14` intervals ($k = 10, 11, 12, 13, 14$, i.e., $v = 19, 21, 23, 25, 27$), complementing Horsley–Singh (2018, Theorem 18(a), giving $\ge 14$ for $k \ge 17$) and earlier $k \ge 15$ bounds, while all $3 \le k \le 9$ satisfy $C(2k-1, k, 3) \le 13$ ($C(17, 9, 3) = 13$).

All finite exclusions for $19 \le k \le 30$ are certified with **zero reliance on unverified archived logs**.

## What's New in v1.1.0

The trusted computing base (TCB) audit adds a Lean 4.19.0 proof of Farkas infeasibility, a standalone exact-integer Python checker, and live cross-checks for certificates, search partitions, replay receipts, numerical pruning, and cache regressions. `Farkas.infeasible` depends on the standard axioms `propext` and `Quot.sound`.

The suite covers 83 JavaScript proof files across `cover36` (58) and `cover38` (25). It cross-validates the packed endpoint orbit encoding against an exact canonical orbit representation over all 408,420 generated endpoint configurations. The remaining audits are documented in [`cover40/PATCHES.md`](cover40/PATCHES.md) and [`audit-reports/k22-30.md`](audit-reports/k22-30.md).

Zenodo DOIs: `10.5281/zenodo.24812655` (`v1.1.0`, includes `tcb_audit/` and `REPRODUCE.md`), `10.5281/zenodo.24788208` (`v1.0.0`), and concept DOI `10.5281/zenodo.24788207` (always resolves to the latest version).

---

## Verification Summary (Node.js v26.13.1, BigInt Exact Certificates)

Note: `k22-to-30/` contains **7** standalone Node.js scripts covering the 9 parameters $22 \le k \le 30$ (`verify_cover_48_50.js` combines $k = 25, 26$; `verify_cover_56_58.js` combines $k = 29, 30$; and `verify_cover_54.js` / `verify_cover_56_58.js` serve as secondary JS cross-checks complementing the primary Lean 4.19.0 repositories for $k = 28, 29, 30$).

| k | v | Directory / Script | Verification Method | Live Replay Result |
|---:|---:|---|---|---|
| 19 | 36 | `cover36/` | Repaired Node.js + BigInt exact Farkas + 24-worker parallel replay | **PASS — 4,633 / 4,633 units** (0 failed, 42,832.2 CPU s; 4/4 cache-bug regressions verified) |
| 20 | 38 | `cover38/` | Repaired Node.js + BigInt exact Farkas + 12-worker parallel replay | **PASS — 51 / 51 branches, 1,783 / 1,783 units** (0 failed, 1,659.5 s wall; closes odd $k=10$) |
| 21 | 40 | `cover40/` | Repaired Node.js + BigInt exact Farkas + 12-worker parallel replay | **PASS — 59 / 59 branches, 980 / 980 units** (0 failed, 1,230.6 s wall; `non:7:0` repaired) |
| 22 | 42 | `k22-to-30/verify_cover_42.js` | Standalone Node.js + BigInt exact duals | **PASS — exit 0** (60 named branches, 1,498.0 s) |
| 23 | 44 | `k22-to-30/verify_cover_44.js` | Standalone Node.js exact determinants & finite search | **PASS — exit 0** (23 tasks, 32 saturated groups, 669.8 s) |
| 24 | 46 | `k22-to-30/verify_cover_46.js` | Standalone Node.js exact finite checks | **PASS — exit 0** (32 saturated groups, 23 retained u=5 graphs, 1,911.6 s) |
| 25–26 | 48, 50 | `k22-to-30/verify_cover_48_50.js` | Standalone Node.js exact finite checks | **PASS — exit 0** (1,628.6 s; mathematical reconstructions in `audit-reports/k22-30.md`) |
| 27 | 52 | `k22-to-30/verify_cover_52.js` | Standalone Node.js exact finite checks | **PASS — exit 0** (3,360 isolated candidates -> 0 survivors, 155.7 s) |
| 28 | 54 | `k22-to-30/verify_cover_54.js` | Secondary JS check (primary: `cover54-lean4`) | **PASS — exit 0** (75.0 s) |
| 29–30 | 56, 58 | `k22-to-30/verify_cover_56_58.js` | Secondary JS check (primary: `cover56-lean4`, `cover58-lean4`) | **PASS — exit 0** (4.5 s) |

---

## Directory Layout

- `cover36/` — Repaired $k=19$ verifier (`cover36-proof/code/`, `inventories/`, `notes/`), parallel coordinator (`run_full_k19.py`), complete live manifest (`replay_manifest.json`), full 4,633-unit live ledger (`replay_ledger.jsonl`), 4-witness cache regression results (`regression-results.json`), and complete 58-file source audits (`PATCHES.md`, `MARGINAL-AUDIT.md`, `SAT-AUDIT.md`, `NONSAT-AUDIT.md`, `SUMMARY.md`).
- `cover38/` — Repaired $k=20$ verifier (`cover38-proof/`), parallel coordinator (`run_full_k20.py`), 78-case BigInt Farkas sign test (`check_certificates.cjs`), complete 1,783-unit live ledger (`replay_ledger.jsonl`), 25-file audit (`PATCHES.md`), and live summary (`SUMMARY.md`).
- `cover40/` — Repaired $k=21$ verifier (`cover40-proof/`), parallel coordinator (`run_full_k21.py`), complete 980-unit live ledger (`replay_ledger.jsonl`), 33-file cache & patch audit (`PATCHES.md`), and live summary (`SUMMARY.md`).
- `k22-to-30/` — 7 standalone verified Node.js scripts covering $k=22\ldots 30$.
- `audit-reports/` — Independent adversarial referee report (`REFEREE-REPORT.md`) that identified the original $k=19/20/21$ defects prior to repair, plus mathematical reconstructions (`k22-30.md`), odd-family proof (`odd-family.md`), and $k=22\ldots 30$ terminal counts (`phase3-counts.md`).
- `tcb_audit/` — Independent Farkas soundness proof, exact-integer checker, certificates, replay accounting, and numerical and combinatorial audit scripts and reports.
- `REPRODUCE.md` — Clean-room instructions for the smoke test, standalone TCB audit, and full live replay.
- `smoke_test.py` — Seven checks covering archive integrity, JavaScript syntax, live witness and regression checks, the $k=29,30$ verifier, and the standalone TCB checker.
- `SHA256SUMS.txt` — SHA-256 checksums for every file in this release.

---

## Quick Verification (about 20 seconds)

Requirements: **Python 3.10+** and **Node.js 20+** (tested on Node.js `v26.13.1`).

```bash
python -B smoke_test.py
```

Expect `ALL 7/7 RELEASE SMOKE TESTS PASSED.` See [`REPRODUCE.md`](REPRODUCE.md) for the standalone `tcb_audit/` commands.

## Full Live Reproduction

See [`REPRODUCE.md`](REPRODUCE.md) for the commands and pass criteria for $k=19\ldots30$.

---

## Key Repairs Relative to the Initial 2026-12-02 Export

1. **k = 19 (`cover36`):** Eliminated shared on-entry `visited`-set false pruning across all affected marginal/joint search modules (converting to failure-only memoization so feasible X- and Y-histograms are never falsely discarded), verified all four explicit integer counterexample witnesses (`18,798`, `77,508`, `1,304`, `12,913`), audited all 58 JS files, replaced archived log dependencies with live regenerated inventories, and replayed all 4,633 units live (0 failures).
2. **k = 20 (`cover38`):** Audited all 25 JS files (0 $k=19$-style shared-cache defects), verified all 13 BigInt Farkas implementations on 78 synthetic sign/cancellation tests, fixed Windows path handling in `cover38_audit.js`, and completed 100% live replay of all 51 driver branches (1,783 units, 0 failures), also closing the sharp odd-point threshold $C(19, 10, 3) = 14$.
3. **k = 21 (`cover40`):** Audited all 33 JS files (0 $k=19$-style shared-cache defects), fixed negative twin allocation (`twins < 0`) at `(u, η) = (7, 0)`, restored all 8 omitted 4-/5-pair high-endpoint prerequisites and the corank-3 zero-regular assertion in `verify.js`, and completed 100% live replay of all 59 branches (980 units, 0 failures).
