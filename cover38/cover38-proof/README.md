# A computer-assisted determination of C(38,20,3)

**C(38,20,3) = 14.** Fourteen explicit blocks cover all 8,436 triples. The lower bound excludes any covering with 13 blocks of size 20. A cover with fewer blocks can be augmented to 13 distinct blocks without losing coverage. This is a reproducible computer-assisted proof, not a Lean proof and not a historical priority claim.

## Replay

Run `node verify.js` with Node.js 22 or newer. No network or third-party packages are required. The full replay is computationally intensive; independent branches may be run in separate processes. A quick check is `node verify.js upper low audit trace:4:7:1 non:5:10`. Here `audit` checks the recorded coverage ledger, not the mathematical validity of constraints; it is optional and is not used by the full replay. The full replay regenerates the enumerations and contradictions rather than trusting the copied logs.

The main proof splits a hypothetical 13-block covering into two cases. Point degree is at least six ([Gardiner, Lemma 2](https://github.com/renidrag/covering/blob/d9886e4709b3987974e6920d98cb4df5345ef922/coverings/2k-minus-c-k-3/proof.md#lemma-2-point-and-pair-degree-floors)). Indeed, a point link with at most five 19-sets on 37 points has minimum degree two and at most 95 incidences, so some point belongs to exactly two link blocks. Those two blocks cover the link and leave two exclusive 18-sets. The remaining at most three blocks cover at most 3×90 cross pairs, fewer than the required 324. Every point pair lies in at least two blocks. A pair lying in exactly two blocks is called saturated.

- **A saturated pair exists.** The possible pairs form a matching with distinct supporting block pairs. Six are impossible by counting; five by `sat5`; four by `sat4`; three by `sat3`. For one or two pairs, the twelve `trace:p:q:s` branches exhaust the six allowed ordered endpoint group sizes after symmetry, with `s=0,1` the number of satellite pairs. See the saturated-matching, endpoint-replay and one-sided-trace notes.
- **No saturated pair.** In the centered 13-column incidence space the low-point Gram has rank `13-u`. Coranks 1 through 3 are handled by `low`, corank 4 by `corank4`. All coranks 5 through 8 are treated by `non:u:eta` over the ranges in `verify.js`, plus `isolated5` and `isolated6`. Coranks 9 and 10 are handled by `corank9` and `corank10`. See the low-corank and middle-corank notes.

For infeasibility by linear programming, the floating-point solver only proposes contradictions or branching choices. Each accepted multiplier has nonnegative exact integer coordinates, nonnegative product with each matrix column, and strictly negative product with the right-hand side. Searches with incomplete leaves do not count as exclusions. The analytic reductions in the notes are part of the proof and should be read alongside the code.

The explicit 14-block witness, audit data and supporting notes are included. The archived ledger also contains alternative or overlapping execution records; the totals in the audit are not intended to count distinct search nodes across overlapping records.
