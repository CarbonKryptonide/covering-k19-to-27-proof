# C(40, 21, 3) repair and live replay

[k=21 100% REPAIRED & LIVE-REPLAYED]

Node v26.13.1. Elapsed span of completed live units 1230.6 s.
59/59 branches closed. 980/980 scheduled units passed.
Timings below sum each branch's completed unit wall times. Workers overlap.
All verifier inputs were generated live in this directory.

All 32 shipped JavaScript files and the new witness checker were audited. The recursive corank-four memo is local to each feasibility query. The audit found zero shared caches with the k=19 false-pruning defect. [Cache audit and code changes](PATCHES.md).

| Branch | Passed units | Live counts | Summed seconds |
|---|---:|---|---:|
| `sat4` | 63/63 | matrices 256, candidates 180,378, balanced 210, done 180,378, excluded 180,378, nodes 340,358, cert 260,368 | 463.790 |
| `small` | 7/7 | graphs 5, tested 430, analytic remainders 2, candidates 16, edge regimes 8, onePatterns 71, twoPatterns 1,142, zero/one/two-regular survivors 0, survivors 0 | 243.874 |
| `non:5:1` | 138/138 | total 1,288, profiles 138, delegated 1, done 137, leaves 2,543, search nodes 9,169, survivors 0 | 345.406 |
| `non:5:2` | 56/56 | total 496, profiles 55, delegated 0, done 55, leaves 5,554, search nodes 12,507, survivors 0 | 304.122 |
| `non:5:3` | 24/24 | total 194, profiles 23, delegated 0, done 23, leaves 5,544, search nodes 12,645, survivors 0 | 90.707 |
| `non:5:4` | 10/10 | total 62, profiles 9, delegated 0, done 9, leaves 5,656, search nodes 183,897, survivors 0 | 102.563 |
| `non:5:5` | 6/6 | total 28, profiles 5, delegated 0, done 5, leaves 15,730, search nodes 417,615, survivors 0 | 157.885 |
| `non:5:6` | 4/4 | total 8, profiles 3, delegated 0, done 3, leaves 41,872, search nodes 741,747, survivors 0 | 260.622 |
| `non:5:7` | 3/3 | total 4, profiles 2, delegated 0, done 2, leaves 114,324, search nodes 1,001,364, survivors 0 | 330.499 |
| `non:5:8` | 2/2 | total 1, profiles 1, delegated 0, done 1, leaves 223,440, search nodes 865,200, survivors 0 | 359.383 |
| `non:5:9` | 2/2 | total 1, profiles 1, delegated 0, done 1, leaves 10,080, search nodes 221,760, survivors 0 | 60.618 |
| `non:6:0` | 295/295 | total 418, profiles 295, delegated 1, done 294, leaves 6,234, search nodes 35,026, survivors 0 | 314.356 |
| `non:6:1` | 109/109 | total 188, profiles 109, delegated 1, done 108, leaves 5,040, search nodes 20,408, survivors 0 | 127.811 |
| `non:6:2` | 27/27 | total 62, profiles 26, delegated 0, done 26, leaves 4,581, search nodes 53,138, survivors 0 | 173.604 |
| `non:6:3` | 13/13 | total 28, profiles 12, delegated 0, done 12, leaves 4,510, search nodes 506,704, survivors 0 | 223.987 |
| `non:6:4` | 5/5 | total 8, profiles 4, delegated 0, done 4, leaves 7,047, search nodes 610,168, survivors 0 | 210.485 |
| `non:6:5` | 4/4 | total 4, profiles 3, delegated 0, done 3, leaves 16,416, search nodes 558,959, survivors 0 | 227.023 |
| `non:6:6` | 2/2 | total 1, profiles 1, delegated 0, done 1, leaves 31,080, search nodes 538,860, survivors 0 | 198.092 |
| `non:6:7` | 2/2 | total 1, profiles 1, delegated 0, done 1, leaves 3,360, search nodes 210,420, survivors 0 | 64.413 |
| `non:7:0` | 60/60 | total 61, profiles 59, delegated 0, done 59, leaves 5,309, search nodes 188,395, survivors 0 | 574.436 |
| `non:7:1` | 27/27 | total 28, profiles 26, delegated 0, done 26, leaves 2,921, search nodes 194,689, survivors 0 | 445.452 |
| `non:7:2` | 8/8 | total 8, profiles 7, delegated 0, done 7, leaves 1,745, search nodes 736,650, survivors 0 | 397.526 |
| `non:7:3` | 5/5 | total 4, profiles 4, delegated 0, done 4, leaves 3,250, support profiles 7,372,128, survivors 0 | 369.215 |
| `non:7:4` | 2/2 | total 1, profiles 1, delegated 0, done 1, leaves 2,688, support profiles 7,175,880, survivors 0 | 258.598 |
| `non:7:5` | 2/2 | total 1, profiles 1, delegated 0, done 1, leaves 924, support profiles 5,770,512, survivors 0 | 191.679 |
| `non:8:0` | 9/9 | total 8, profiles 8, delegated 0, done 8, leaves 513, search nodes 411,536, survivors 0 | 502.331 |
| `non:8:1` | 5/5 | total 4, profiles 4, delegated 0, done 4, leaves 350, search nodes 1,548,094, survivors 0 | 573.513 |
| `non:8:2` | 2/2 | total 1, profiles 1, delegated 0, done 1, leaves 239, search nodes 1,432,717, survivors 0 | 434.968 |
| `non:8:3` | 2/2 | total 1, profiles 1, delegated 0, done 1, leaves 218, search nodes 587,012, survivors 0 | 155.080 |
| `non:9:0` | 2/2 | total 1, profiles 1, delegated 0, done 1, leaves 17, search nodes 664,727, survivors 0 | 302.066 |
| `non:9:1` | 2/2 | total 1, profiles 1, delegated 0, done 1, leaves 16, search nodes 443,325, survivors 0 | 144.018 |
| `trace:4:6:3` | 1/1 | profiles 45,474, candidates 0 | 0.873 |
| `trace:4:7:3` | 1/1 | profiles 4,583, candidates 0 | 0.529 |
| `trace:5:5:3` | 1/1 | profiles 60,427, candidates 0 | 0.981 |
| `trace:5:6:3` | 1/1 | profiles 7,002, candidates 0 | 0.476 |
| `trace:4:6:4` | 1/1 | profiles 6,636, candidates 0 | 0.457 |
| `trace:4:7:4` | 1/1 | profiles 1,007, candidates 0 | 0.376 |
| `trace:5:5:4` | 1/1 | profiles 11,819, candidates 0 | 0.376 |
| `trace:5:6:4` | 1/1 | profiles 2,283, candidates 0 | 0.356 |
| `trace:4:4:0` | 4/4 | profiles 2,963,702, candidates 36, done 36, excluded 36, nodes 11,018, cert 5,467 | 60.563 |
| `trace:4:4:1` | 5/5 | profiles 3,467,602, candidates 58, done 58, excluded 58, nodes 1,454, cert 756 | 17.268 |
| `trace:4:4:2` | 5/5 | profiles 1,595,524, candidates 54, done 54, excluded 54, nodes 362, cert 208 | 8.250 |
| `trace:4:5:1` | 24/24 | profiles 1,082,533, candidates 363, done 363, excluded 363, nodes 363, cert 363 | 63.477 |
| `trace:4:5:2` | 10/10 | profiles 662,469, candidates 135, done 135, excluded 135, nodes 135, cert 135 | 54.252 |
| `trace:4:6:1` | 1/1 | profiles 153,638, candidates 0 | 2.296 |
| `trace:4:6:2` | 1/1 | profiles 116,977, candidates 0 | 1.626 |
| `trace:4:7:0` | 1/1 | profiles 4,851, candidates 0 | 0.577 |
| `trace:4:7:1` | 1/1 | profiles 9,156, candidates 0 | 0.808 |
| `trace:4:7:2` | 1/1 | profiles 8,552, candidates 0 | 0.726 |
| `trace:5:5:1` | 1/1 | profiles 171,680, candidates 0 | 10.374 |
| `trace:5:5:2` | 1/1 | profiles 138,608, candidates 0 | 3.823 |
| `trace:5:6:0` | 1/1 | profiles 5,423, candidates 0 | 1.345 |
| `trace:5:6:1` | 1/1 | profiles 10,779, candidates 0 | 0.736 |
| `trace:5:6:2` | 1/1 | profiles 11,017, candidates 0 | 0.511 |
| `single` | 3/3 | profiles 626,118, candidates 73, done 73, excluded 73, nodes 73, cert 73 | 23.036 |
| `isolated5` | 9/9 | lowShapes 1,845, families 27,810, certificates 27,810 | 85.307 |
| `isolated6` | 2/2 | lowShapes 90, families 8,656, certificates 8,656 | 43.701 |
| `sat5` | 1/1 | signed 243, endpointPass 192, lowCompatibility 0 | 0.343 |
| `upper` | 1/1 | blocks 14, triples 9,880 | 0.376 |

## Component results

| Unit | Live counts | Seconds |
|---|---|---:|
| `small/corank4-two` | graphs 5 | 14.109 |
| `small/corank4-three` | tested 420, analytic remainders 1 | 33.254 |
| `small/corank4-eta` | tested 10, analytic remainders 1 | 0.292 |
| `small/corank4-four` | candidates 16 | 36.219 |
| `small/low1` | edge regimes 8 | 79.575 |
| `small/low2` | onePatterns 71, twoPatterns 1,142, zero/one/two-regular survivors 0 | 80.220 |
| `small/corank4-final` | survivors 0 | 0.205 |
| `single/4-5` | profiles 507,685, candidates 52, done 52, excluded 52, nodes 52, cert 52 | 17.427 |
| `single/4-6` | profiles 56,979, candidates 0, done 0, excluded 0, nodes 0, cert 0 | 1.077 |
| `single/5-5` | profiles 61,454, candidates 21, done 21, excluded 21, nodes 21, cert 21 | 4.532 |
| `isolated5/eta-1` | lowShapes 20, families 304, certificates 304 | 12.383 |
| `isolated5/eta-2` | lowShapes 69, families 914, certificates 914 | 9.782 |
| `isolated5/eta-3` | lowShapes 199, families 2,457, certificates 2,457 | 10.190 |
| `isolated5/eta-4` | lowShapes 373, families 4,506, certificates 4,506 | 10.960 |
| `isolated5/eta-5` | lowShapes 523, families 11,448, certificates 11,448 | 13.873 |
| `isolated5/eta-6` | lowShapes 373, families 4,506, certificates 4,506 | 8.864 |
| `isolated5/eta-7` | lowShapes 199, families 2,457, certificates 2,457 | 6.965 |
| `isolated5/eta-8` | lowShapes 69, families 914, certificates 914 | 6.423 |
| `isolated5/eta-9` | lowShapes 20, families 304, certificates 304 | 5.867 |
| `isolated6/eta-0` | lowShapes 20, families 2,324, certificates 2,324 | 12.476 |
| `isolated6/eta-1` | lowShapes 70, families 6,332, certificates 6,332 | 31.225 |

The analytic matching reduction excludes six saturated pairs. [Saturated matching proof](cover40-proof/notes/covering-40-saturated-matching.md).

The two-class corank-four remainder at eta = 11 has 40 available incidences for two blocks requiring 42. [Corank-four proof](cover40-proof/notes/covering-40-corank-four-parent.md).

## Protected inputs

- `audit_work` has 5,789 matching files, 0 changed, 0 added, 0 removed, and 0 unreadable.
- `covering-design-progress.md` has 1 matching files, 0 changed, 0 added, 0 removed, and 0 unreadable.
- `covering-progress-export-2026-12-02.zip` has 1 matching files, 0 changed, 0 added, 0 removed, and 0 unreadable.
- `repaired_release/cover36` has 22,493 matching files, 0 changed, 0 added, 0 removed, and 0 unreadable.
- `repaired_release/cover38` has 1,344 matching files, 4 changed, 3621 added, 0 removed, and 1 unreadable.
- The k=21 replay writes within its isolated workspace. The cover38 directory belongs to the concurrent k=20 job.
- The five external repositories were outside the replay's file inputs and outputs.
