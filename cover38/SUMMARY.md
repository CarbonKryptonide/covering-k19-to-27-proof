# Live verification of C(38, 20, 3) = 14

**[k=20 100% REPAIRED & LIVE-REPLAYED]**

Node v26.13.1, up to 12 concurrent Node workers. Elapsed this invocation 1659.5 s. The table sums successful subprocess elapsed times, which overlap.

| Driver branch | Status | Live evidence | Summed seconds |
|---|---|---|---:|
| `upper` | PASS | 14 distinct blocks, 8436 triples | 0.098 |
| `low` | PASS | 3 corank-three geometry cases plus the complete low-corank screens | 14.331 |
| `corank4` | PASS | 383 profiles, 2584 low tuples, 1322812 role systems, 261281 certificates | 1602.879 |
| `isolated5` | PASS | 44426 / 44426 families certified | 66.920 |
| `isolated6` | PASS | 103491 / 103491 families certified | 146.292 |
| `corank9` | PASS | 429 anchors, 17253 certificates | 73.126 |
| `corank10` | PASS | 16 anchors, 14268 certificates | 28.049 |
| `sat3` | PASS | 3388 high traces, 4201 endpoints, 56405 endpoint certificates | 1223.144 |
| `sat4` | PASS | 641 high traces, 210 all-low, 7582 mixed representatives (180378 native), 11196 mixed certificates | 298.973 |
| `sat5` | PASS | 33 high traces, 7776 sign configurations | 0.529 |
| `trace:4:4:0` | PASS | 3886 / 3886 native traces, 139538 certificates | 2240.967 |
| `trace:4:4:1` | PASS | 4758 / 4758 native traces, 14593 certificates | 259.422 |
| `trace:4:5:0` | PASS | 44595 / 44595 native traces, 127172 certificates | 3356.120 |
| `trace:4:5:1` | PASS | 38472 / 38472 native traces, 43325 certificates | 1091.329 |
| `trace:4:6:0` | PASS | 3625 / 3625 native traces, 4546 certificates | 37.497 |
| `trace:4:6:1` | PASS | 2564 / 2564 native traces, 2762 certificates | 41.542 |
| `trace:4:7:0` | PASS | 12 / 12 native traces, 0 certificates | 0.515 |
| `trace:4:7:1` | PASS | 2 / 2 native traces, 2 certificates | 0.495 |
| `trace:5:5:0` | PASS | 33702 / 33702 native traces, 14561 certificates | 510.999 |
| `trace:5:5:1` | PASS | 25275 / 25275 native traces, 24558 certificates | 843.434 |
| `trace:5:6:0` | PASS | 507 / 507 native traces, 0 certificates | 2.458 |
| `trace:5:6:1` | PASS | 82 / 82 native traces, 82 certificates | 1.377 |
| `non:5:2` | PASS | 244 retained, 243 excluded here, 1 via isolated branch | 243.258 |
| `non:5:3` | PASS | 79 retained, 78 excluded here, 1 via isolated branch | 45.242 |
| `non:5:4` | PASS | 32 retained, 31 excluded here, 1 via isolated branch | 23.066 |
| `non:5:5` | PASS | 12 retained, 11 excluded here, 1 via isolated branch | 13.114 |
| `non:5:6` | PASS | 7 retained, 6 excluded here, 1 via isolated branch | 9.142 |
| `non:5:7` | PASS | 4 retained, 3 excluded here, 1 via isolated branch | 9.146 |
| `non:5:8` | PASS | 3 retained, 2 excluded here, 1 via isolated branch | 26.137 |
| `non:5:9` | PASS | 1 retained, 0 excluded here, 1 via isolated branch | 0.118 |
| `non:5:10` | PASS | 1 retained, 0 excluded here, 1 via isolated branch | 0.116 |
| `non:6:1` | PASS | 322 retained, 321 excluded here, 1 via isolated branch | 342.090 |
| `non:6:2` | PASS | 122 retained, 121 excluded here, 1 via isolated branch | 83.972 |
| `non:6:3` | PASS | 33 retained, 32 excluded here, 1 via isolated branch | 16.523 |
| `non:6:4` | PASS | 15 retained, 14 excluded here, 1 via isolated branch | 6.083 |
| `non:6:5` | PASS | 6 retained, 5 excluded here, 1 via isolated branch | 2.422 |
| `non:6:6` | PASS | 3 retained, 2 excluded here, 1 via isolated branch | 2.582 |
| `non:6:7` | PASS | 1 retained, 0 excluded here, 1 via isolated branch | 0.097 |
| `non:6:8` | PASS | 1 retained, 0 excluded here, 1 via isolated branch | 0.103 |
| `non:7:0` | PASS | 150 retained, 150 excluded here, 0 via isolated branch | 497.502 |
| `non:7:1` | PASS | 59 retained, 59 excluded here, 0 via isolated branch | 352.087 |
| `non:7:2` | PASS | 26 retained, 26 excluded here, 0 via isolated branch | 117.594 |
| `non:7:3` | PASS | 7 retained, 7 excluded here, 0 via isolated branch | 61.925 |
| `non:7:4` | PASS | 4 retained, 4 excluded here, 0 via isolated branch | 20.835 |
| `non:7:5` | PASS | 1 retained, 1 excluded here, 0 via isolated branch | 2.321 |
| `non:7:6` | PASS | 1 retained, 1 excluded here, 0 via isolated branch | 0.770 |
| `non:8:0` | PASS | 27 retained, 27 excluded here, 0 via isolated branch | 689.127 |
| `non:8:1` | PASS | 8 retained, 8 excluded here, 0 via isolated branch | 589.569 |
| `non:8:2` | PASS | 4 retained, 4 excluded here, 0 via isolated branch | 337.265 |
| `non:8:3` | PASS | 1 retained, 1 excluded here, 0 via isolated branch | 270.448 |
| `non:8:4` | PASS | 1 retained, 1 excluded here, 0 via isolated branch | 88.431 |

## Search and certificate audit

The 24 files under code/ and the serial driver are documented in [PATCHES.md](PATCHES.md). Live proof credit requires a successful subprocess, complete expected range and exact terminal checks. Archived logs supply no proof results. The optional portable archive check is recorded separately.

## Protected input integrity

- `audit_work` matched its baseline (5,789 files).
- `covering-design-progress.md` matched its baseline (1 file).
- `covering-progress-export-2026-12-02.zip` matched its baseline (1 file).
- `repaired_release/cover36` matched its baseline (22,493 files).
- `repaired_release/cover40` differed from its baseline of 0 files (0 changed, 2,197 added, 0 missing). This workspace is shared with other runs. Details are in checks/protected-diff.json.
- All writes from this replay were scoped to repaired_release/cover38. External repositories were outside this comparison.

## Delivery checks

- The repaired serial CLI passed upper, low, audit, trace:4:7:1 and non:5:10. The optional archive checker covered 4,201 three-pair endpoints, 13 trace ledgers and 32 nonsaturated entries on Windows. Those records supply no live proof credit.
- Each passing lower-bound branch accounts for all its requested inputs with zero unresolved terminal cases.
- The 13 Farkas implementations passed 78 synthetic sign and integer-cancellation checks.
- The delivery smoke test caught and corrected an empty-list assertion in the optional archive checker. The ledger fingerprint was reconstructed with the original optional checker hash and the same live proof sources.
- The archive checker rejected a missing archive. Five exact solvers rejected out-of-bounds slices.
- The live ledger stores each successful range, its elapsed time and SHA-256 of its output and generated inputs where applicable. All recorded proof artifacts matched their hashes at delivery.

## Odd-point threshold

Doubling a 19-point covering by 10-sets gives a 38-point covering by 20-sets with the same number of blocks. The live lower bound at 38 therefore supplies the k=10 lower bound for the odd family. Together with the prior audit of the odd construction and the lower bounds for k ≥ 11, it yields C(2k−1, k, 3) = 14 for all k ≥ 10. The audited k=9 equality is 13, so the threshold is sharp. See the [odd-family audit](../audit-reports/odd-family.md).
