# An explicit 14-block witness for C(38,20,3)

Use the fourteen affine planes in the three-dimensional affine space over F₂. Replace the base points 0–5 by fibres of size five and 6–7 by fibres of size four. Every triple projects to at most three base points, which share an affine plane. Each expanded block has size at most 20. Pad with the first available point labels until it has size 20. This is the divisible-by-four specialization of the weighted-plane construction. [Gardiner's Proposition 11](https://github.com/renidrag/covering/blob/d9886e4709b3987974e6920d98cb4df5345ef922/coverings/2k-minus-c-k-3/proof.md#proposition-11-attaining-witnesses-and-the-fourteen-block-upper-bound).

The following gives exactly 14 distinct blocks of size 20. Direct exhaustive verification covered all 8,436 triples. The code prints the blocks and the triple multiplicity histogram.

[Executable listing supplied in `code/`.]

[Executable listing supplied in `code/`.]

