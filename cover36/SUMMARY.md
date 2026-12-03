# Live verification of C(36,19,3) = 14

[k=19 100% REPAIRED & LIVE-REPLAYED]

Updated 2026-12-02T18:45:32+00:00. Verified **4,633 of 4,633 units**. Active 0. Failed in this invocation 0.
Completed units account for 53,394.2 summed process-wall seconds, 3,651.9 seconds in their time union, and 42,832.2 CPU seconds.

The lower bound requires every exclusion below. The upper bound is checked by enumerating the triples of the fourteen displayed blocks.

## Live branch coverage

Ranges are half-open. Every completed entry has exit code 0 and passed the corresponding output validator. Inventory rows certify generation only. For a two-pass slice the final assertion covers all traces deferred by the first pass. Exact commands, output paths, counts and per-attempt timings are in [the replay ledger](replay_ledger.jsonl).

| Priority | Mathematical case | Live completed | Remaining, including active | Units passed / total | Summed wall s | CPU s |
|---|---|---|---|---:|---:|---:|
| A | Inventory (p,q,s)=(4,5,1) | sat-inventory-1-4-5 | none | 1/1 | 521.9 | 388.4 |
| A | (4,5,1) independent raw order | raw45-order | none | 1/1 | 4.3 | 3.8 |
| A | Corank 4 regular-profile inventory | ns-c4-inv | none | 1/1 | 509.5 | 435.9 |
| A | Coranks 1 and 2 | ns-low | none | 1/1 | 150.2 | 151.8 |
| A | Corank 3 | ns-three | none | 1/1 | 49.7 | 48.0 |
| A | Corank 4, zero or one regular class | ns-zero-one | none | 1/1 | 80.1 | 71.0 |
| A | Corank 4, fourteen hard profiles | indices 13,14,15,16,17,18,19,20,22,23,24,26,29,33 | none | 1/1 | 69.7 | 67.3 |
| A | upper-witness-1 | sat-upper-witness-1 | none | 1/1 | 0.2 | 0.1 |
| A | five-saturated-pairs-1 | sat-five-saturated-pairs-1 | none | 1/1 | 16.5 | 14.4 |
| A | five-saturated-pairs-2 | sat-five-saturated-pairs-2 | none | 1/1 | 0.3 | 0.1 |
| A | four-pairs-low-endpoints-1 | sat-four-pairs-low-endpoints-1 | none | 1/1 | 0.4 | 0.1 |
| A | four-pairs-low-endpoints-2 | sat-four-pairs-low-endpoints-2 | none | 1/1 | 399.3 | 327.9 |
| A | conditional-two-pair-r8-complete | sat-conditional-two-pair-r8-complete | none | 1/1 | 879.2 | 834.4 |
| A | conditional-two-pair-r9 | sat-conditional-two-pair-r9 | none | 1/1 | 483.5 | 431.8 |
| A | check-four-column-projection | sat-check-four-column-projection | none | 1/1 | 5.0 | 4.5 |
| A | r8-single-pair-two-sided | sat-r8-single-pair-two-sided | none | 1/1 | 13.1 | 10.7 |
| A | r9-single-pair-two-sided | sat-r9-single-pair-two-sided | none | 1/1 | 149.0 | 136.9 |
| A | r10-one-sided-1 | sat-r10-one-sided-1 | none | 1/1 | 20.3 | 17.5 |
| A | r10-two-sided | sat-r10-two-sided | none | 1/1 | 442.6 | 382.2 |
| A | compare45 | sat-compare45 | none | 1/1 | 3.0 | 3.0 |
| B | Inventory (p,q,s)=(4,6,1) | sat-inventory-1-4-6 | none | 1/1 | 96.8 | 86.5 |
| B | Inventory (p,q,s)=(5,5,1) | sat-inventory-1-5-5 | none | 1/1 | 842.9 | 777.7 |
| B | Inventory (p,q,s)=(4,7,1) | sat-inventory-1-4-7 | none | 1/1 | 25.4 | 24.6 |
| B | Inventory (p,q,s)=(5,6,1) | sat-inventory-1-5-6 | none | 1/1 | 37.8 | 36.7 |
| B | Inventory (p,q,s)=(4,4,0) | sat-inventory-0-4-4 | none | 1/1 | 20.1 | 19.7 |
| B | Inventory (p,q,s)=(4,5,0) | sat-inventory-0-4-5 | none | 1/1 | 515.2 | 463.4 |
| B | Inventory (p,q,s)=(4,6,0) | sat-inventory-0-4-6 | none | 1/1 | 109.6 | 91.4 |
| B | Inventory (p,q,s)=(5,5,0) | sat-inventory-0-5-5 | none | 1/1 | 1107.2 | 1024.5 |
| B | Inventory (p,q,s)=(4,7,0) | sat-inventory-0-4-7 | none | 1/1 | 42.3 | 40.0 |
| B | Inventory (p,q,s)=(5,6,0) | sat-inventory-0-5-6 | none | 1/1 | 48.8 | 45.7 |
| B | raw (4,5,1) prefix | [0,35000) | none | 24/24 | 672.5 | 653.3 |
| B | raw (4,5,1) suffix | [35000,177726) | none | 96/96 | 1115.7 | 958.6 |
| B | raw (4,4,1) both passes | [0,34382) | none | 69/69 | 378.0 | 436.3 |
| B | (4,6,1) native | [0,13124) | none | 52/52 | 228.6 | 104.1 |
| B | (5,5,1) native | [0,134144) | none | 524/524 | 2458.8 | 2558.4 |
| B | (4,7,1) native | [0,1576) | none | 7/7 | 32.3 | 37.0 |
| B | (5,6,1) native | [0,2254) | none | 9/9 | 67.1 | 56.4 |
| B | (4,4,0) native | [0,3690) | none | 15/15 | 1230.9 | 916.5 |
| B | (4,5,0) native | [0,80026) | none | 313/313 | 2197.7 | 1397.8 |
| B | (4,6,0) native | [0,10113) | none | 40/40 | 305.6 | 134.1 |
| B | (5,5,0) native | [0,109191) | none | 427/427 | 7535.7 | 6419.5 |
| B | (4,7,0) native | [0,2077) | none | 9/9 | 69.3 | 48.8 |
| B | (5,6,0) native | [0,2772) | none | 11/11 | 121.6 | 85.9 |
| C | Inventory (p,q,s)=(4,6,2) | sat-inventory-2-4-6 | none | 1/1 | 127.7 | 95.9 |
| C | Inventory (p,q,s)=(5,5,2) | sat-inventory-2-5-5 | none | 1/1 | 286.7 | 133.6 |
| C | Inventory (p,q,s)=(4,7,2) | sat-inventory-2-4-7 | none | 1/1 | 5.4 | 3.3 |
| C | Inventory (p,q,s)=(5,6,2) | sat-inventory-2-5-6 | none | 1/1 | 6.3 | 3.8 |
| C | Inventory (p,q,s)=(4,6,3) | sat-inventory-3-4-6 | none | 1/1 | 13.1 | 7.7 |
| C | Inventory (p,q,s)=(5,5,3) | sat-inventory-3-5-5 | none | 1/1 | 11.8 | 9.0 |
| C | Inventory (p,q,s)=(4,7,3) | sat-inventory-3-4-7 | none | 1/1 | 1.7 | 1.1 |
| C | Inventory (p,q,s)=(5,6,3) | sat-inventory-3-5-6 | none | 1/1 | 1.8 | 1.0 |
| C | (4,6,2) native | [0,31096) | none | 122/122 | 1558.1 | 585.8 |
| C | (5,5,2) native | [0,42095) | none | 165/165 | 1698.8 | 1816.3 |
| C | (4,7,2) native | [0,72) | none | 1/1 | 2.6 | 1.6 |
| C | (5,6,2) native | [0,93) | none | 1/1 | 1.8 | 1.9 |
| C | (4,6,3) native | [0,5371) | none | 21/21 | 144.3 | 81.6 |
| C | (5,5,3) native | [0,8090) | none | 32/32 | 347.5 | 158.5 |
| C | (4,7,3) native | [0,6) | none | 1/1 | 1.0 | 0.2 |
| C | (5,6,3) native | [0,18) | none | 1/1 | 1.7 | 0.9 |
| C | Three-pair low endpoints | [0,4201) | none | 176/176 | 7933.2 | 6766.2 |
| D | Corank 4, direct regular-profile completion | [0,13), [21,22), [25,26), [27,29), [30,33), [34,160) | none | 146/146 | 576.5 | 557.7 |
| D | Corank 5, isolated Gram bound | ns-gram | none | 1/1 | 4.8 | 4.0 |
| D | Corank 5, surplus 3, graph inventory | ns-mid-5-3-inv | none | 1/1 | 48.7 | 44.3 |
| D | Corank 5, surplus 3, graphs | [0,1), [3,365) | none | 363/363 | 529.3 | 403.2 |
| D | Corank 5, surplus 3, graphs (graph 1 prefix inventory) | ns-mid-5-3-1-prefix-inv | none | 1/1 | 0.3 | 0.2 |
| D | Corank 5, surplus 3, graphs (graph 1, prefix index) | [0,3) | none | 3/3 | 28.5 | 26.2 |
| D | Corank 5, surplus 3, graphs (graph 2 prefix inventory) | ns-mid-5-3-2-prefix-inv | none | 1/1 | 0.3 | 0.2 |
| D | Corank 5, surplus 3, graphs (graph 2, prefix index) | [0,2) | none | 2/2 | 14.2 | 13.1 |
| D | Corank 5, surplus 4, graph inventory | ns-mid-5-4-inv | none | 1/1 | 29.5 | 26.8 |
| D | Corank 5, surplus 4, graphs | [0,143) | none | 143/143 | 181.2 | 155.2 |
| D | Corank 5, surplus 5, graph inventory | ns-mid-5-5-inv | none | 1/1 | 22.7 | 20.0 |
| D | Corank 5, surplus 5, graphs | [0,41) | none | 41/41 | 100.7 | 90.0 |
| D | Corank 5, surplus 6, graph inventory | ns-mid-5-6-inv | none | 1/1 | 11.6 | 10.5 |
| D | Corank 5, surplus 6, graphs | [0,15) | none | 15/15 | 65.4 | 59.1 |
| D | Corank 5, surplus 7, graph inventory | ns-mid-5-7-inv | none | 1/1 | 12.8 | 11.4 |
| D | Corank 5, surplus 7, graphs | [0,8) | none | 8/8 | 53.6 | 49.9 |
| D | Corank 5, surplus 8, graph inventory | ns-mid-5-8-inv | none | 1/1 | 6.9 | 6.5 |
| D | Corank 5, surplus 8, graphs | [0,4) | none | 4/4 | 42.8 | 41.4 |
| D | Corank 5, surplus 9, graph inventory | ns-mid-5-9-inv | none | 1/1 | 10.6 | 9.5 |
| D | Corank 5, surplus 9, graphs | [0,3) | none | 3/3 | 68.2 | 58.3 |
| D | Corank 5, surplus 10, graph inventory | ns-mid-5-10-inv | none | 1/1 | 0.2 | 0.2 |
| D | Corank 5, surplus 10, graphs | [0,1) | none | 1/1 | 9.3 | 9.1 |
| D | Corank 5, surplus 11, graph inventory | ns-mid-5-11-inv | none | 1/1 | 0.2 | 0.1 |
| D | Corank 5, surplus 11, graphs | [0,1) | none | 1/1 | 7.9 | 7.5 |
| D | Corank 6, surplus 2, graph inventory | ns-mid-6-2-inv | none | 1/1 | 5.6 | 5.5 |
| D | Corank 6, surplus 2, graphs | [0,1), [3,353) | none | 351/351 | 1178.2 | 987.3 |
| D | Corank 6, surplus 2, graphs (graph 1 prefix inventory) | ns-mid-6-2-1-prefix-inv | none | 1/1 | 0.4 | 0.2 |
| D | Corank 6, surplus 2, graphs (graph 1, prefix index) | [0,3) | none | 3/3 | 88.3 | 85.4 |
| D | Corank 6, surplus 2, graphs (graph 2 prefix inventory) | ns-mid-6-2-2-prefix-inv | none | 1/1 | 0.3 | 0.1 |
| D | Corank 6, surplus 2, graphs (graph 2, prefix index) | [0,2) | none | 2/2 | 22.7 | 20.7 |
| D | Corank 6, surplus 3, graph inventory | ns-mid-6-3-inv | none | 1/1 | 4.1 | 3.8 |
| D | Corank 6, surplus 3, graphs | [0,134) | none | 134/134 | 265.5 | 227.3 |
| D | Corank 6, surplus 4, graph inventory | ns-mid-6-4-inv | none | 1/1 | 2.2 | 1.9 |
| D | Corank 6, surplus 4, graphs | [0,37) | none | 37/37 | 104.5 | 90.8 |
| D | Corank 6, surplus 5, graph inventory | ns-mid-6-5-inv | none | 1/1 | 1.6 | 1.4 |
| D | Corank 6, surplus 5, graphs | [0,17) | none | 17/17 | 72.2 | 67.2 |
| D | Corank 6, surplus 6, graph inventory | ns-mid-6-6-inv | none | 1/1 | 0.8 | 0.6 |
| D | Corank 6, surplus 6, graphs | [0,6) | none | 6/6 | 49.6 | 49.9 |
| D | Corank 6, surplus 7, graph inventory | ns-mid-6-7-inv | none | 1/1 | 0.4 | 0.2 |
| D | Corank 6, surplus 7, graphs | [0,4) | none | 4/4 | 29.9 | 30.3 |
| D | Corank 6, surplus 8, graph inventory | ns-mid-6-8-inv | none | 1/1 | 0.2 | 0.1 |
| D | Corank 6, surplus 8, graphs | [0,1) | none | 1/1 | 7.7 | 9.6 |
| D | Corank 6, surplus 9, graph inventory | ns-mid-6-9-inv | none | 1/1 | 0.3 | 0.1 |
| D | Corank 6, surplus 9, graphs | [0,1) | none | 1/1 | 3.6 | 3.7 |
| D | Corank 7, surplus 1, graph inventory | ns-mid-7-1-inv | none | 1/1 | 0.7 | 0.9 |
| D | Corank 7, surplus 1, graphs (graph 0 prefix inventory) | ns-mid-7-1-0-prefix-inv | none | 1/1 | 0.3 | 0.3 |
| D | Corank 7, surplus 1, graphs (graph 0, prefix index) | [0,3) | none | 3/3 | 369.2 | 264.7 |
| D | Corank 7, surplus 1, graphs (graph 1 prefix inventory) | ns-mid-7-1-1-prefix-inv | none | 1/1 | 0.3 | 0.1 |
| D | Corank 7, surplus 1, graphs (graph 1, prefix index) | [0,3) | none | 3/3 | 88.2 | 78.6 |
| D | Corank 7, surplus 1, graphs (graph 2 prefix inventory) | ns-mid-7-1-2-prefix-inv | none | 1/1 | 0.3 | 0.1 |
| D | Corank 7, surplus 1, graphs (graph 2, prefix index) | [0,2) | none | 2/2 | 7.9 | 7.3 |
| D | Corank 7, surplus 1, graphs (graph 3 prefix inventory) | ns-mid-7-1-3-prefix-inv | none | 1/1 | 0.3 | 0.1 |
| D | Corank 7, surplus 1, graphs (graph 3, prefix index) | [0,2) | none | 2/2 | 157.9 | 140.4 |
| D | Corank 7, surplus 1, graphs (graph 4 prefix inventory) | ns-mid-7-1-4-prefix-inv | none | 1/1 | 0.3 | 0.2 |
| D | Corank 7, surplus 1, graphs (graph 4, prefix index) | [0,3) | none | 3/3 | 155.5 | 141.3 |
| D | Corank 7, surplus 1, graphs | [5,9), [12,151) | none | 143/143 | 1936.5 | 1437.8 |
| D | Corank 7, surplus 1, graphs (graph 9 prefix inventory) | ns-mid-7-1-9-prefix-inv | none | 1/1 | 0.4 | 0.1 |
| D | Corank 7, surplus 1, graphs (graph 9, prefix index) | [0,2) | none | 2/2 | 80.5 | 71.1 |
| D | Corank 7, surplus 1, graphs (graph 10 prefix inventory) | ns-mid-7-1-10-prefix-inv | none | 1/1 | 0.7 | 0.2 |
| D | Corank 7, surplus 1, graphs (graph 10, prefix index) | [0,2) | none | 2/2 | 136.1 | 120.1 |
| D | Corank 7, surplus 1, graphs (graph 11 prefix inventory) | ns-mid-7-1-11-prefix-inv | none | 1/1 | 0.3 | 0.1 |
| D | Corank 7, surplus 1, graphs (graph 11, prefix index) | [0,3) | none | 3/3 | 195.1 | 173.9 |
| D | Corank 7, surplus 2, graph inventory | ns-mid-7-2-inv | none | 1/1 | 0.5 | 0.4 |
| D | Corank 7, surplus 2, graphs | [0,59) | none | 59/59 | 1193.4 | 764.1 |
| D | Corank 7, surplus 3, graph inventory | ns-mid-7-3-inv | none | 1/1 | 0.4 | 0.3 |
| D | Corank 7, surplus 3, graphs | [0,26) | none | 26/26 | 248.7 | 173.1 |
| D | Corank 7, surplus 4, graph inventory | ns-mid-7-4-inv | none | 1/1 | 0.3 | 0.3 |
| D | Corank 7, surplus 4, graphs | [0,7) | none | 7/7 | 176.7 | 94.2 |
| D | Corank 7, surplus 5, graph inventory | ns-mid-7-5-inv | none | 1/1 | 0.5 | 0.2 |
| D | Corank 7, surplus 5, graphs | [0,4) | none | 4/4 | 51.8 | 29.0 |
| D | Corank 7, surplus 6, graph inventory | ns-mid-7-6-inv | none | 1/1 | 0.4 | 0.1 |
| D | Corank 7, surplus 6, graphs | [0,1) | none | 1/1 | 23.7 | 7.4 |
| D | Corank 7, surplus 7, graph inventory | ns-mid-7-7-inv | none | 1/1 | 0.3 | 0.1 |
| D | Corank 7, surplus 7, graphs | [0,1) | none | 1/1 | 4.1 | 1.6 |
| D | Corank 8, surplus 0, graph inventory | ns-mid-8-0-inv | none | 1/1 | 0.5 | 0.2 |
| D | Corank 8, surplus 0, graphs | [0,51) | none | 51/51 | 4119.5 | 2561.4 |
| D | Corank 8, surplus 1, graph inventory | ns-mid-8-1-inv | none | 1/1 | 0.4 | 0.2 |
| D | Corank 8, surplus 1, graphs | [0,27) | none | 27/27 | 1824.3 | 964.9 |
| D | Corank 8, surplus 2, graph inventory | ns-mid-8-2-inv | none | 1/1 | 0.2 | 0.1 |
| D | Corank 8, surplus 2, graphs | [0,8) | none | 8/8 | 1034.9 | 937.7 |
| D | Corank 8, surplus 3, graph inventory | ns-mid-8-3-inv | none | 1/1 | 0.2 | 0.1 |
| D | Corank 8, surplus 3, graphs | [0,4) | none | 4/4 | 646.7 | 593.0 |
| D | Corank 8, surplus 4, graph inventory | ns-mid-8-4-inv | none | 1/1 | 0.3 | 0.1 |
| D | Corank 8, surplus 4, graphs | [0,1) | none | 1/1 | 341.9 | 336.3 |
| D | Corank 8, surplus 5, graph inventory | ns-mid-8-5-inv | none | 1/1 | 0.2 | 0.1 |
| D | Corank 8, surplus 5, graphs | [0,1) | none | 1/1 | 101.7 | 91.1 |
| D | High-corank group 0 inventory | ns-high-inv-0 | none | 1/1 | 0.2 | 0.1 |
| D | High-corank group 0 anchors | [0,8) | none | 8/8 | 88.4 | 52.9 |
| D | High-corank group 1 inventory | ns-high-inv-1 | none | 1/1 | 0.2 | 0.1 |
| D | High-corank group 1 anchors | [0,8) | none | 8/8 | 263.7 | 152.9 |
| D | High-corank group 2 inventory | ns-high-inv-2 | none | 1/1 | 0.2 | 0.1 |
| D | High-corank group 2 anchors | [0,101) | none | 101/101 | 37.5 | 25.4 |
| D | High-corank group 3 inventory | ns-high-inv-3 | none | 1/1 | 0.3 | 0.1 |
| D | High-corank group 3 anchors | [0,122) | none | 122/122 | 92.0 | 68.1 |
| D | High-corank group 4 inventory | ns-high-inv-4 | none | 1/1 | 0.2 | 0.1 |
| D | High-corank group 4 anchors | [0,101) | none | 101/101 | 251.9 | 181.6 |
| D | High-corank group 5 inventory | ns-high-inv-5 | none | 1/1 | 0.3 | 0.1 |
| D | High-corank group 5 anchors | [0,64) | none | 64/64 | 62.8 | 43.0 |
| D | High-corank group 6 inventory | ns-high-inv-6 | none | 1/1 | 0.2 | 0.1 |
| D | High-corank group 6 anchors | [0,25) | none | 25/25 | 19.4 | 12.7 |
| D | High-corank group 7 inventory | ns-high-inv-7 | none | 1/1 | 0.2 | 0.2 |
| D | High-corank group 7 anchors | [0,16) | none | 16/16 | 5.6 | 3.5 |
| D | High-corank group 8 inventory | ns-high-inv-8 | none | 1/1 | 0.3 | 0.1 |
| D | High-corank group 8 anchors | [0,101) | none | 101/101 | 529.5 | 410.5 |
| D | High-corank group 9 inventory | ns-high-inv-9 | none | 1/1 | 0.2 | 0.1 |
| D | High-corank group 9 anchors | [0,64) | none | 64/64 | 123.1 | 118.1 |
| D | High-corank group 10 inventory | ns-high-inv-10 | none | 1/1 | 0.2 | 0.1 |
| D | High-corank group 10 anchors | [0,25) | none | 25/25 | 25.1 | 27.0 |
| D | High-corank group 11 inventory | ns-high-inv-11 | none | 1/1 | 0.2 | 0.2 |
| D | High-corank group 11 anchors | [0,55) | none | 55/55 | 84.4 | 91.7 |
| D | High-corank group 12 inventory | ns-high-inv-12 | none | 1/1 | 0.2 | 0.1 |
| D | High-corank group 12 anchors | [0,16) | none | 16/16 | 7.0 | 7.8 |
| D | High-corank group 13 inventory | ns-high-inv-13 | none | 1/1 | 0.2 | 0.1 |
| D | High-corank group 13 anchors | [0,42) | none | 42/42 | 24.6 | 27.2 |
| D | High-corank group 14 inventory | ns-high-inv-14 | none | 1/1 | 0.1 | 0.1 |
| D | High-corank group 14 anchors | [0,17) | none | 17/17 | 3.1 | 2.9 |
| D | High-corank group 15 inventory | ns-high-inv-15 | none | 1/1 | 0.2 | 0.1 |
| D | High-corank group 15 anchors | [0,16) | none | 16/16 | 5.2 | 6.2 |

## Terminal checks on completed work

| Assertion | Completed exclusions | Current evidence |
|---|---:|---|
| Zero open leaves or survivors in completed exclusion units | 4,537 | Every counted process returned 0 and satisfied its branch-specific terminal checks. A missing required count fails validation. |
| Two-pass (4,4,1) | 34,382 traces | 9 measured first-pass deferrals reissued by index and vector. Final survivors and deferrals both zero. |
| Hard corank-four profiles | 14 | 374 tuples in 50 certified root orbits, 0 open. |

## Mathematical coverage

A hypothetical 13-block cover splits according to whether a pair occurs in exactly two blocks. In the saturated case the structural matching argument gives one through five disjoint pairs. With one fixed pair, s counts the other pairs. Five pairs use the four high-endpoint checks and the sign test in A. Four pairs use the s=3 high-endpoint ranges and both four-pair low-endpoint checks. Three pairs use the s=2 high-endpoint ranges and the 4,201 low-endpoint patterns. One and two pairs use the six endpoint groups each. At (5,5,0) the manifest assigns all 109,191 native indices. At (4,4,1) it uses the entire 34,382-trace raw enumeration and its actual second-pass handoffs. At (4,5,1) it covers both parts of the common raw order after the two-sided exclusion. [Matching reduction](cover36-proof/notes/saturated-matching.md).

In the nonsaturated case the centered dimension bound excludes corank zero and the rank and spare-vertex bounds give corank at most ten. Coranks 1–3 are determinant and multiplicity checks. Corank 4 splits into zero/one regular class and 160 regular profiles, including the fourteen covered jointly by the orbit computation. Coranks 5–8 use 30 inventories and 1,475 graphs, including the isolated and prefix cases. Coranks 9–10 use 16 graph groups and 781 anchors. Each prefix range is indexed locally within its graph. [Nonsaturated audit](NONSAT-AUDIT.md).

## Cache regressions

| Production filter | Raw index | Original accepted | Repaired accepted and retained | Witness rows after selected lows |
|---|---:|---|---|---:|
| residual-marginals.js | 18,798 | False | True | 13 |
| two-pair-44-initial.js | 1,304 | False | True | 14 |
| independent-raw45.js | 77,508 | False | True | 13 |
| joint-marginal-finish-sym.js | 12,913 | False | True | 14 |

## Source changes


| Patched source | Original lines → repaired lines | Before and after |
|---|---|---|
| [conditional-two-pair-r8-complete.js](cover36-proof/code/conditional-two-pair-r8-complete.js) | 238 → 238, 259 → 259 | A first-success DFS marked states on entry. Successful paths now clear those markers. All 213 candidates must close and report measured totals. [Contract](SAT-AUDIT.md) |
| [conditional-two-pair-r8.js](cover36-proof/code/conditional-two-pair-r8.js) | 141 → 141–143 | The conditional candidate list was available only as console output. The module returns the live list for its caller. [Contract](SAT-AUDIT.md) |
| [conditional-two-pair-r9.js](cover36-proof/code/conditional-two-pair-r9.js) | 276 → 276, 299 → 299–300 | The local first-success DFS now clears successful markers and reports the measured final joint count. [Contract](SAT-AUDIT.md) |
| [corank-four-regular-completion-1.js](cover36-proof/code/corank-four-regular-completion-1.js) | 200 → 200 | Add full tested = elementary + certified accounting and require a completion for every tuple. [Contract](NONSAT-AUDIT.md) |
| [corank-four-regular-inventory-1.js](cover36-proof/code/corank-four-regular-inventory-1.js) | 329 → 329, after 337 → 338 | Local allocation memo previously marked a state before search. Only exhausted failures enter the set. [Contract](NONSAT-AUDIT.md) |
| [corank-four-zero-one-corrected-1.js](cover36-proof/code/corank-four-zero-one-corrected-1.js) | 271 → 271 | Keep the exact zero/one-class checks and emit machine-readable JSON. [Contract](NONSAT-AUDIT.md) |
| [corank-three-corrected-1.js](cover36-proof/code/corank-three-corrected-1.js) | 409 → 409 | Keep the exact terminal accounting and emit machine-readable JSON. [Contract](NONSAT-AUDIT.md) |
| [five-saturated-pairs-2.js](cover36-proof/code/five-saturated-pairs-2.js) | 44 → 44–47 | Previously printed sign-matrix counts. Now requires the full inventory and zero balanced solutions. [Contract](SAT-AUDIT.md) |
| [four-pairs-low-endpoints-1.js](cover36-proof/code/four-pairs-low-endpoints-1.js) | after 64 → 65–66 | Previously printed noncomplementary assignments. Require all 210 arrangements and an empty exception list. [Contract](SAT-AUDIT.md) |
| [high-coranks-corrected-1.js](cover36-proof/code/high-coranks-corrected-1.js) | after 235 → 236–239, 244 → 248 | Replace aggregate-only inventory identity with ordered low masks and anchor IDs for generation and each solved slice. [Contract](NONSAT-AUDIT.md) |
| [high-saturated-trace-replay-1.js](cover36-proof/code/high-saturated-trace-replay-1.js) | after 308 → 309–311, 312 → 315–317, after 317 → 323 | Export the generator and allow a regenerated inventory to be reused across exact slices. [Contract](SAT-AUDIT.md) |
| [independent-raw45.js](cover36-proof/code/independent-raw45.js) | 200–203 → 200–202, 208 → 207, after 219 → 219, 267–270 → 267–269, 275 → 274, after 286 → 286, 290 → 290, 352 → after 351, after 364 → 364, 407 → after 406, after 428 → 428, 533–534 → 533–541, 538 → 545, 546 → 553 | Replace shared DFS on-entry marking with failure-only pruning. Retain each feasible X histogram. Enforce the terminal contract in the detailed audit. [Contract](MARGINAL-AUDIT.md) |
| [isolated-mid-corank-replays-1.js](cover36-proof/code/isolated-mid-corank-replays-1.js) | 242 → 242 | Require 22 base geometries, a valid surplus, and emit explicit case/certificate/uncertainty counts. [Contract](NONSAT-AUDIT.md) |
| [isolated-mid-corank-replays-2.js](cover36-proof/code/isolated-mid-corank-replays-2.js) | 242 → 242 | Require 22 base geometries, a valid surplus, and emit explicit case/certificate/uncertainty counts. [Contract](NONSAT-AUDIT.md) |
| [joint-marginal-cached-sym.js](cover36-proof/code/joint-marginal-cached-sym.js) | 194–197 → 194–196, 202 → 201, after 213 → 213, 259–262 → 259–261, 267 → 266, after 278 → 278, 343 → after 342, after 355 → 355, 396 → after 395, after 417 → 417 | Replace shared DFS on-entry marking with failure-only pruning. Retain each feasible X histogram. Enforce the terminal contract in the detailed audit. [Contract](MARGINAL-AUDIT.md) |
| [joint-marginal-finish-sym.js](cover36-proof/code/joint-marginal-finish-sym.js) | 193–196 → 193–195, 201 → 200, after 212 → 212, 258–261 → 258–260, 266 → 265, after 277 → 277, 342 → after 341, after 354 → 354, 395 → after 394, after 416 → 416, after 520 → 521, after 523 → 525–526 | Replace shared DFS on-entry marking with failure-only pruning. Retain each feasible X histogram. Enforce the terminal contract in the detailed audit. [Contract](MARGINAL-AUDIT.md) |
| [joint-marginal-finish.js](cover36-proof/code/joint-marginal-finish.js) | 193–196 → 193–195, 201 → 200, after 212 → 212, 258–261 → 258–260, 266 → 265, after 277 → 277, 342 → after 341, after 354 → 354, 395 → after 394, after 416 → 416, after 492 → 493, after 495 → 497–498 | Replace shared DFS on-entry marking with failure-only pruning. Retain each feasible X histogram. Enforce the terminal contract in the detailed audit. [Contract](MARGINAL-AUDIT.md) |
| [low-coranks-corrected-1.js](cover36-proof/code/low-coranks-corrected-1.js) | 1 → 1, 140 → 140 | Emit the full determinant and cost-two boundary arrays as JSON. [Contract](NONSAT-AUDIT.md) |
| [nonsat36-support.js](cover36-proof/code/nonsat36-support.js) | 214–221 → 214–223 | Previously could exit zero on an open system or short input. Check the inventory horizon, exact visited count and survivors. [Contract](NONSAT-AUDIT.md) |
| [r8-single-pair-two-sided.js](cover36-proof/code/r8-single-pair-two-sided.js) | 225 → 225 | The per-query first-success DFS now unmarks successful paths. The finisher requires the exact identities of both passed inputs. [Contract](SAT-AUDIT.md) |
| [r9-single-pair-two-sided.js](cover36-proof/code/r9-single-pair-two-sided.js) | 180–181 → 180–183, 186 → 188–189 | Verify all 512 masks containing both free columns were inspected for the one intermediate survivor. [Contract](SAT-AUDIT.md) |
| [residual-marginals-cached-sym.js](cover36-proof/code/residual-marginals-cached-sym.js) | 193–196 → 193–195, 201 → 200, after 212 → 212, 258–261 → 258–260, 266 → 265, after 277 → 277 | Replace shared DFS on-entry marking with failure-only pruning. Retain each feasible X histogram. Enforce the terminal contract in the detailed audit. [Contract](MARGINAL-AUDIT.md) |
| [residual-marginals-cached.js](cover36-proof/code/residual-marginals-cached.js) | 193–196 → 193–195, 201 → 200, after 212 → 212, 258–261 → 258–260, 266 → 265, after 277 → 277 | Replace shared DFS on-entry marking with failure-only pruning. Retain each feasible X histogram. Enforce the terminal contract in the detailed audit. [Contract](MARGINAL-AUDIT.md) |
| [residual-marginals-sym.js](cover36-proof/code/residual-marginals-sym.js) | 192–195 → 192–194, 200 → 199, after 211 → 211, 257–260 → 257–259, 265 → 264, after 276 → 276, 371–372 → 371–375 | Replace shared DFS on-entry marking with failure-only pruning. Retain each feasible X histogram. Enforce the terminal contract in the detailed audit. [Contract](MARGINAL-AUDIT.md) |
| [residual-marginals.js](cover36-proof/code/residual-marginals.js) | 192–195 → 192–194, 200 → 199, after 211 → 211, 257–260 → 257–259, 265 → 264, after 276 → 276, 342–344 → 342–350 | Replace shared DFS on-entry marking with failure-only pruning. Retain each feasible X histogram. Enforce the terminal contract in the detailed audit. [Contract](MARGINAL-AUDIT.md) |
| [trace36-all.js](cover36-proof/code/trace36-all.js) | after 308 → 309–311, after 326 → 330 | Expose the existing screen generator for regeneration with ordered inventory comparison. [Contract](SAT-AUDIT.md) |
| [trace36-four-group-cut.js](cover36-proof/code/trace36-four-group-cut.js) | after 350 → 351–353, after 368 → 372 | Expose the existing four-group screen to regenerate the entire native inventory. [Contract](SAT-AUDIT.md) |
| [trace36-r8-twopair-conditional.js](cover36-proof/code/trace36-r8-twopair-conditional.js) | 212 → 212 | Replace the archived candidate-log read with the live generator and assert its distinct target count. [Contract](SAT-AUDIT.md) |
| [two-pair-44-finish.js](cover36-proof/code/two-pair-44-finish.js) | 103 → 103–104, 199–202 → 200–202, 207 → 207, 219–221 → 219–222, 268–271 → 269–271, 276 → 276, after 287 → 288, 291 → 292, 355 → after 355, after 367 → 368, 410 → after 410, after 431 → 432, 534–537 → 535–546 | Replace shared DFS on-entry marking with failure-only pruning. Retain each feasible X histogram. Enforce the terminal contract in the detailed audit. Dynamic index-and-vector handoff links the two passes. The all-Y filter also retains every feasible histogram. [Contract](MARGINAL-AUDIT.md) |
| [two-pair-44-initial.js](cover36-proof/code/two-pair-44-initial.js) | 200–203 → 200–202, 208 → 207, after 219 → 219, 267–270 → 267–269, 275 → 274, after 286 → 286, 290 → 290, 352 → after 351, after 364 → 364, 407 → after 406, after 428 → 428, 528–530 → 528–542 | Replace shared DFS on-entry marking with failure-only pruning. Retain each feasible X histogram. Enforce the terminal contract in the detailed audit. Dynamic index-and-vector handoff links the two passes. [Contract](MARGINAL-AUDIT.md) |
| [u7-empty-low-inventory.js](cover36-proof/code/u7-empty-low-inventory.js) | 60 → 60–62 | Require all six partial geometry counts and all 20 final geometries before success. [Contract](NONSAT-AUDIT.md) |


## Reproduction and isolation

Run `python -B run_full_k19.py --workers 24` from the repaired release. The coordinator runs the cache regressions before dispatch, journals each completed unit, and uses the branch dependencies and the current source/input fingerprint on resume.

Fingerprint for this run: `864fe8ba7506e2f9404938989e357a1dbccc3ee295f1cce6edde9a4667449a3e`. The verification ZIP has 58 JavaScript files. The source comparison and the three audit reports list every file.

All planned writes are under this repaired release. The protected workspace snapshot covers every file under audit_work, the outer ZIP, and covering-design-progress.md. Running `python -B check_protected.py` checks their current bytes. No external repository is a worker path or an output destination.

Protected-input comparison passed at 2026-12-02T15:48:14+00:00 for all 5,791 protected files.

Final protected-input content comparison passed.
