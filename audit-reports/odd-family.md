# Referee check of the odd-point family

Let the original ground set have 2k−1 points. Replace x by (x,0),(x,1), and each block B by B×{0,1}, a block of size 2k. Three distinct lifted points have either three different parents, or two parents with one represented twice. The parents in the first case form an original triple. In the second case extend the two parents by any third original point and cover that triple. A one-parent triple is impossible because each fibre has size two; for the general extension argument even a singleton parent set can be enlarged to three. Every lifted triple is covered, with the same number of blocks. Therefore

\[
C(2k-1,k,3)\;\ge\; C(4k-2,2k,3).
\]

The required lower bounds on the right have **even block size** 2k. In particular k=10 needs the 38-point case with block size 20. Neither the 36-point case with block size 19 nor the 40-point case with block size 21 enters this deduction.

For the upper bound, identify the eight base types with the vectors of the binary affine space of dimension three. A plane is given by a·x=b, with a nonzero and b=0 or 1, giving fourteen planes. Three distinct base types determine a plane. Any one or two types also extend to a triple of types. A block containing a type contains its entire fibre. A set of three distinct physical points with repeated types is therefore covered whenever all triples of distinct types extend to a block. Padding any smaller block to size k is possible since there are 2k−1 points. Deduplicating any coincident padded blocks can only improve the upper bound.

| k=4m+r | Total weight | Largest block before padding | Reason |
|---|---:|---:|---|
| r=0 | 8m−1 | 4m | One base type has weight m−1, and the others have weight m. |
| r=1 | 8m+1 | 4m+1 | One base type has weight m+1, and the others have weight m. |
| r=2 | 8m+3 | 4m+2 | Start as for r=0 and add four new singleton types. The zero-side plane contains the deficient base type and receives three singletons. Its parallel mate receives two. All fourteen blocks have size k. |
| r=3 | 8m+5 | 4m+3 | Four heavy base types of weight m+1 and four of weight m, plus one singleton. The heavy types 3,5,6,7 have nonzero XOR, so at most three lie on one plane. Add the singleton to every plane with at most two heavies. |

For r=2 I used the exact singleton assignments and the exact binary dot-product order in the submission. In the order of covering multiplicities 1,2,3,4,5 the numbers of distinct type triples are **111,61,41,6,1**. They sum to 220 and the number with multiplicity zero is zero. For r=3, fix two distinct base types x,y. The three planes through x,y contain each of these twice more than any other type: both x and y are in all three planes, and each of the six remaining types is in exactly one. If j of x,y are heavy, the total incidences with the four heavies are 3j+(4−j)=4+2j≤8. At least one of the three planes contains at most two heavies, so covers the pair together with the singleton. Two physical points of one type together with the singleton are handled by extending to a distinct second base type. This covers all triples.

For k≥10 the minimum m is two, attained at k=10,11; even the deficient fibre then has size one. As a separate physical-point check I constructed and padded the actual blocks at k=10..15. The fourteen distinct blocks covered respectively 969, 1,330, 1,771, 2,300, 2,925, and 3,654 triples. [Computation](check_odd.py) and [counts](check_odd.txt).

At k=9, doubling and the external exact value C(34,18,3)=13 give the lower bound. The thirteen nine-sets in the external source's displayed table cover all 680 triples on 17 points. I checked their sizes and distinctness directly and also verified all 5,984 triples for their doubled 34-point witness. This establishes C(17,9,3)=13. The cited result supplies the lower bound at 34; I did not rebuild its Lean formalization. [Gardiner, version 1.5.0, exact 34-point theorem and witness](https://raw.githubusercontent.com/renidrag/covering/v1.5.0/coverings/34-18-3/proof.md).
