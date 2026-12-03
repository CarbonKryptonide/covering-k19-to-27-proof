# Projection onto any four-block endpoint group at 36 points

In a hypothetical 13-block cover of the triples of 36 points, fix a saturated pair (a,b). Its two containing blocks partition the other 34 points into sides X and Y of size 17. Suppose exactly four of the remaining blocks contain a. Their residual Y sizes are 9+h_i, and their X sizes are 9−h_i.

Every residual point lies in at least two of these four blocks. Its pair with a is nonsaturated because the saturated pairs form a matching, and exactly one of the original two blocks contains that point. Further, the four-slot supports of any opposite-side points must meet because those points with a form a covered triple. Two such supports of size at least two in four slots can be disjoint only when they are complementary two-subsets. Thus the projection onto these four columns is a small exact problem. The result applies regardless of the number of other saturated pairs.

A side has 34 mandatory incidences and at most four excess incidences in these four columns. Consequently |Σh_i|≤2. Sort h within the four columns and enumerate within −8 through 8 since each column has 18 residues across the two 17-point sides. There are 873 candidates. For each side, enumerate the multiplicities of the four three-subsets and one four-subset, using the side's exact excess. The remaining loads determine the last four two-subset multiplicities after choosing two free multiplicities. Then compare the two sides' positive two-subset signatures and reject any complementary pair. This enumerates every possible four-column projection.

Exactly twelve profiles survive, as sorted vectors:

- -2, -1, 0, 1
- -2, 0, 0, 1
- -1, -1, 0, 0
- -1, -1, 0, 1
- -1, 0, 0, 0
- -1, 0, 0, 1
- -1, 0, 0, 2
- -1, 0, 1, 1
- -1, 0, 1, 2
- 0, 0, 0, 0
- 0, 0, 0, 1
- 0, 0, 1, 1

Each four-block endpoint group can be tested independently by sorting its four deviations. For a trace with a marked P/Q edge, sort a copy and leave the actual marked slots in place. This filter uses no floating point and leaves the full exact capacity checks to decide the remaining candidates. It applies to both groups for (p,q)=(4,4), and to P for (4,5), (4,6), and (4,7). It does not apply to groups with five columns.

```js

const pairs = [3, 5, 9, 6, 10, 12];
const larger = [7, 11, 13, 14, 15];

function signatures(loads) {
  const excess = loads.reduce((a, b) => a + b, 0) - 34;
  const result = new Set();
  function fillLarger(i, remaining, room) {
    if (i === larger.length) {
      if (remaining) return;
      const [a, b, c, d] = room;
      for (let ab = 0; ab <= Math.min(a, b); ab++) {
        for (let ac = 0; ac <= Math.min(a - ab, c); ac++) {
          const ad = a - ab - ac;
          const rb = b - ab, rc = c - ac, rd = d - ad;
          const bc = (rb + rc - rd) / 2;
          const bd = rb - bc, cd = rc - bc;
          if (!Number.isInteger(bc) || Math.min(bc, bd, cd) < 0) continue;
          const n = [ab, ac, ad, bc, bd, cd];
          result.add(n.reduce((mask, count, j) => mask | (Number(count > 0) << j), 0));
        }
      }
      return;
    }
    const mask = larger[i], extraPerRow = i === 4 ? 2 : 1;
    for (let count = 0; count * extraPerRow <= remaining; count++) {
      const rest = room.map((v, j) => v - (((mask >> j) & 1) * count));
      if (rest.some(x => x < 0)) break;
      fillLarger(i + 1, remaining - count * extraPerRow, rest);
    }
  }
  fillLarger(0, excess, loads);
  return [...result];
}

function compatible(x, y) {
  return pairs.every((pair, j) => !(x & (1 << j)) ||
    !(y & (1 << pairs.indexOf(15 ^ pair))));
}

const valid = [];
let checked = 0;
for (let a = -8; a <= 8; a++) for (let b = a; b <= 8; b++)
for (let c = b; c <= 8; c++) for (let d = c; d <= 8; d++) {
  if (Math.abs(a + b + c + d) > 2) continue;
  checked++;
  const h = [a, b, c, d];
  const x = signatures(h.map(v => 9 - v));
  const y = signatures(h.map(v => 9 + v));
  if (x.some(p => y.some(q => compatible(p, q)))) valid.push(h);
}

if (checked !== 873 || valid.length !== 12) throw Error("Projection inventory mismatch");
console.log({checked, valid});
```

