# Phase 3 and calibration replay counts

The restarted full runs use the unaltered JavaScript under `replay/` and Node.js v26.13.1. Durations measure elapsed wall time and include contention from concurrent runs. The programs report elapsed time at the process level only. Rows for k=25 and 26 share a single process, as do k=29 and 30. Exact standard output is retained beside the runtime records.

| k | v | run | exit | seconds | output |
| --- | --- | --- | --- | --- | --- |
| 22 | 42 | full | 0 | 1497.976 | [stdout](phase3_full/42.txt) |
| 23 | 44 | full | 0 | 669.833 | [stdout](phase3_full/44.txt) |
| 24 | 46 | full | 0 | 1911.595 | [stdout](phase3_full/46.txt) |
| 25, 26 | 48, 50 | full | 0 | 1628.649 | [stdout](phase3_full/48_50.txt) |
| 27 | 52 | full | 0 | 155.7061911 | [stdout](live_52.txt) |
| 28 | 54 | full | 0 | 74.9699338 | [stdout](calibration_54.txt) |
| 29, 30 | 56, 58 | full | 0 | 4.4743926 | [stdout](calibration_56_58.txt) |

## Saturated trace inventories

Each list is indexed by the number s of additional matched pairs, starting at zero. The row counts are canonical profiles before final exclusion. At k=22 the (4,4) endpoint regimes use different exact endgames; they are listed below. At k=25 and 26 the reduction in total loss leaves p=4 and q=4 or 5.

| k | p,q | canonical profiles for successive s | terminal survivors |
| --- | --- | --- | --- |
| 22 | 4,5 | 306789, 416048, 252885, 67846, 12195 | 0 each |
| 22 | 4,6 | 26216, 41060, 30324, 11244, 1438 | 0 each |
| 22 | 4,7 | 606, 768, 964, 356, 78 | 0 each |
| 22 | 5,5 | 28109, 45448, 35545, 14714, 2452, 34 | 0 each |
| 22 | 5,6 | 666, 876, 1196, 504, 157, 0 | 0 each |
| 23 | 4,4 | 1049119, 1229374, 573290, 105471, 8271 | 0 each |
| 23 | 4,5 | 159373, 848290, 560373, 174293, 17757 | 0 each |
| 23 | 4,6 | 44850, 78190, 67566, 30982, 5450 | 0 each |
| 23 | 4,7 | 631, 1394, 1707, 1232, 398 | 0 each |
| 23 | 5,5 | 47922, 86296, 78930, 40518, 9532, 598 | 0 each |
| 23 | 5,6 | 677, 1569, 2067, 1758, 840, 145 | 0 each |
| 24 | 4,4 | 2058778, 2568152, 1303395, 268520, 12850 | 0 each |
| 24 | 4,5 | 299930, 450536, 321136, 106048, 12020 | 0 each |
| 24 | 4,6 | 14487, 26992, 25791, 13576, 2868 | 0 each |
| 24 | 4,7 | 40, 56, 216, 144, 112 | 0 each |
| 24 | 5,5 | 15364, 29546, 29768, 17448, 4912, 396 | 0 each |
| 24 | 5,6 | 42, 60, 246, 184, 218, 44 | 0 each |
| 25 | 4,4 | 309207, 374956, 185362, 36646, 1500 | 0 each |
| 25 | 4,5 | 23036, 33507, 22330, 6909, 585 | 0 each |
| 26 | 4,4 | 130216, 161274, 83238, 17274, 757 | 0 each |
| 26 | 4,5 | 4977, 7014, 5170, 1598, 132 | 0 each |

## k=22

60 of 60 named branches have returned verified records in this run. All 27 non-(4,4) trace tasks precede no assumptions about the final trace outcomes. The five separate (4,4) endgames and the low/isolated/corank cases account for the other 33 branches.

| branch | live result |
| --- | --- |
| sat-five | 243 matrices, 6 through the endpoint floor, 6 good anchors, 0 support cases |
| sat-four | 81 matrices, 30 endpoint-compatible, 210 partitions, all 210 balanced, 0 noncomplementary |
| sat-three | 556 initial leaves, 311 pass the filter, 89,962 endpoint combinations, 0 retained |
| low | coranks=[1, 2, 3, 4] |
| sat-one | 1,628,622 traces, 4 retained by the first screen, 1 after occupancy, 73 types, 339 nodes, 0 solutions |
| iso:1 | surplus=1, leaves=2250, candidates=0, coarse=0, profiles=9410, survivors=0 |
| iso:0 | surplus=0, leaves=2250, candidates=0, coarse=0, profiles=8740, survivors=0 |
| high:9:0 | surplus=0, leaves=17, candidates=0, coarse=0, profiles=14399040, survivors=0 |
| sat-two | six sizes 7–12, branch nodes 189, 297, 327, 301, 361, 205, exact certificates 95, 149, 164, 151, 181, 103, open 0 |

| u | eta in increasing order | graph inventories before screening | graphs forwarded to main completion |
| --- | --- | --- | --- |
| 5 | 0–8 | 1288, 496, 194, 62, 28, 8, 4, 1, 1 | 117, 37, 14, 6, 5, 2, 2, 1, 1 |
| 6 | 0–6 | 188, 62, 28, 8, 4, 1, 1 | 102, 20, 10, 3, 2, 1, 1 |
| 7 | 0–4 | see per-task output | 26, 7, 4, 1, 1 |
| 8 | 0–2 | see per-task output | 4, 1, 1 |

At u=5, eta=0 and 1, one isolated graph per inventory goes to its own completed job. Numbers in the forward column for those eta exclude that graph.

## k=23

23 branch starts are present out of 23. Completion is determined by the parent exit, since a start line is emitted before a job runs. The 32 saturated regimes and low-corank subcases are separate from the corank four and higher mask enumerations.
At u=4 the three preliminary counts were 29, 2,792 and 253. The no-two-class branch was empty, six class/size triples required follow-up, and the unresolved list was empty.

| u | eta | graph count | retained before final capacity check |
| --- | --- | --- | --- |
| 5 | 0–7 | 496, 194, 62, 28, 8, 4, 1, 1 | 32, 11, 4, 3, 2, 2, 1, 1 completion records received |
| 6 | 0–5 | 62, 28, 8, 4, 1, 1 | 18, 8, 3, 2, 1, 1 (program inventory contract) |
| 7 | 0–3 | 8, 4, 1, 1 | 7, 4, 1, 1 (program inventory contract) |
| 8 | 0–1 | 1, 1 | 1, 1 (program inventory contract) |

All terminal per-graph `survivors` fields must be zero. Counts inside the high-corank objects are included in the original standard output.

## k=24

10 of the ten computational sections were entered. The analytic u=1 argument and the rank-specific mask reductions are in [the structural supplement](k22-30.md).
For u=5 the graph inventory sizes in increasing eta are 194, 62, 28, 8, 4, 1, 1. The follow-up takes the graph objects actually retained. For u=8 the full low-to-high capacity stage tests degree-seven support families and then fits column loads. All counts printed by each section are in [the run transcript](phase3_full/46.txt).

## k=25 and k=26

The transcript has entered 11 of 11 k=25 sections. The first two corank stages are Gram and shared-column tests. For u=5 the inventory sizes at eta 0 through 5 are 62, 28, 8, 4, 1, 1. Later sections count capacity completions, including nonzero residual edges and isolated singleton rows at u=6 and both eta values at u=7.

The k=26 code follows k=25 in the same process and does not print a start marker. The independent shape-screen rerun for u=5, eta=0 found precisely two feasible graph types out of 28, the unit-weight K₃,₃ with three twins, and the empty residual graph with four twins. The exact endgames are separate. For u=3 and 4 the independent low-mask clique bounds were 6, 4 and 3. The full output and the required analytic reductions are recorded separately. [Graph output](k26-zero-graphs.txt) · [Analytic reconstruction](k22-30.md)

### k=26 graph and capacity counts

At u=5 with positive surplus 4,3,2 the finishers checked 50,400, 336,000, and 3,832,320 profiles with zero survivors each. At surplus 1 the exceptional branch tested 120,960 exact profiles. At surplus 0 the two survivors among 28 graph shapes went to the K3,3 and isolated finishers. The former had 1,332 low leaves and no high families; the latter had 43,680 coarse survivors and 35,472 exact profiles, all excluded. At u=6 the five (surplus,edge) runs (2,0),(1,0),(0,2),(0,1),(0,0) produced respectively 167,160, 102,540, 0, 0 and 121,200 final profiles with zero survivors, and the four-component row closed. At u=7 the sole all-twin regime checked 8,112 profiles. B4d's one four-component, two single-edge and six nonzero residual triples each finished at zero. [Full k=25,26 output](phase3_full/48_50.txt).

## k=27

Saturation, corank four, corank six and corank five use the labels A, B2, B3 and B4. At k=27 the separate u=1–3 bounds are analytic.

| stage | regimes | live counts | terminal |
| --- | --- | --- | --- |
| A | s=0,1,2,3,4 | 41,575; 52,799; 28,571; 6,276; 247 trace vectors; 6 initial survivors at s=0 | 0 each |
| B2 | u=4 | 16 size distributions, 165 families; eta=0–4 admits 165,37,7,0,0 at first | 0 each |
| B3 | u=6, eta=1,0 | 3,360 and 28,560 low leaves; 542,640 and 5,985,180 families; 2,100 and 18,960 coarse | 0,0 |
| B4a | u=5, eta=3,2,1 | 10,080/26,040/69,480 low leaves; 100,800/1,008,000/7,186,920 families; 33,600/0/69,600 profiles | 0 each |
| B4b | u=5, eta=0 isolated | 215,040 low leaves; 100,800 families; 3,360 coarse survivors | 0 exact |
| B4d | u=5 remaining graphs | 1 four-component case, 2 two-vertex residual edge weights, 6 nonzero three-edge patterns | 0 each |

## k=28


| u | regime | low leaves | high families | relaxed | remaining |
| --- | --- | --- | --- | --- | --- |
| 6 | eta=0 | 26,880 | 542,640 | 0 | 0 |
| 5 | eta=2 | 215,040 | 100,800 | 0 | 0 |
| 5 | eta=1 | 26,040 | 2,271,360 | 0 | 0 |
| 5 | eta=0 four-cycle | 0 | 0 | 0 | 0 |
| 5 | eta=0 e=0 | 215,040 | 100,800 | 3,360 | 0 |
| 5 | eta=0 e=1 | 0 | 0 | 0 | 0 |
| 5 | eta=0 e=2 | 0 | 0 | 0 | 0 |

The last output `20 3` concerns u=4 with four regular classes and no common block. The only remaining size multiset is 8,7,7,6. The low-graph nullity demands five distinct twin representatives. Starting from the 13 column traces in the file, an independent Python combinations test found 20 eligible weight-six masks, 56 compatible pairs, 14 compatible triples and zero compatible quadruples. Thus the maximum is three, below five. The file also asserts this strict inequality at its last line.

## k=29 and 30


| k | singleton low | degree-eight point | low leaves | high families | capacity survivors |
| --- | --- | --- | --- | --- | --- |
| 29 | 0 | 1 | 10,080 | 100,800 | 0 |
| 29 | 1 | 0 | 217,560 | 725,760 | 0 |
| 30 | 0 | 0 | 215,040 | 100,800 | 0 |

Each zero above was inspected in the final coordinate of the tuple printed at the end of the shared verifier.
