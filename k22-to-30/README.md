# Standalone Verifiers for k = 22..30 (v = 42..58)

All seven standalone Node.js verifiers below were verified byte-for-byte against the original SHA-256 manifest and completed full live execution with exit code 0 on Node.js v26.13.1.

| File | Parameters (v, k, t) | Role | Full Live Replay Result |
|---|---|---|---|
| `verify_cover_42.js` | (42, 22, 3) | Primary proof ($k=22$) | PASS (exit 0, 60 named branches, 1,498.0 s) |
| `verify_cover_44.js` | (44, 23, 3) | Primary proof ($k=23$) | PASS (exit 0, 23 dispatcher tasks, 32 saturated groups, 669.8 s) |
| `verify_cover_46.js` | (46, 24, 3) | Primary proof ($k=24$) | PASS (exit 0, 32 saturated groups, 23 retained u=5 graphs, 1,911.6 s) |
| `verify_cover_48_50.js` | (48, 25, 3) & (50, 26, 3) | Primary proof ($k=25, 26$) | PASS (exit 0, shared run 1,628.6 s; see `../audit-reports/k22-30.md` for reconstructed reductions) |
| `verify_cover_52.js` | (52, 27, 3) | Primary proof ($k=27$) | PASS (exit 0, 3,360 isolated candidates -> 0 survivors, 155.7 s) |
| `verify_cover_54.js` | (54, 28, 3) | Secondary JS cross-check | PASS (exit 0, 75.0 s; primary proof is zero-LP Lean 4.19.0 repo `cover54-lean4`) |
| `verify_cover_56_58.js` | (56, 29, 3) & (58, 30, 3) | Secondary JS cross-check | PASS (exit 0, 4.5 s; primary proofs are zero-LP Lean 4.19.0 repos `cover56-lean4` & `cover58-lean4`) |

## Running

```bash
node verify_cover_56_58.js
node verify_cover_54.js
node verify_cover_52.js
node verify_cover_48_50.js
node verify_cover_46.js
node verify_cover_44.js
node verify_cover_42.js
```

See `../audit-reports/phase3-counts.md` for exact inspected terminal counts and `../audit-reports/k22-30.md` for the reconstructed mathematical reductions.
