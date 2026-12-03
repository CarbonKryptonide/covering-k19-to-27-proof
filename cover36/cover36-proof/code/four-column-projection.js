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
