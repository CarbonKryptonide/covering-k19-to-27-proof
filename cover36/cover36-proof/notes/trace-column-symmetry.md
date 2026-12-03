# Canonical column choices for the degree-six prefix

For a fixed trace, permute columns only within P, Q, or the free group, and only when they have the same trace. Keep any marked P/Q slots fixed. This preserves the model, including the compatible P projection inventories. The selected low multiset can therefore be assumed to have the lexicographically least sorted list of numerical masks over these permutations.

After fixing a prefix of that sorted list, columns with identical membership in all fixed masks remain interchangeable inside each initial class. In the next mask, its occupied columns in each such class must be an initial segment when columns are ordered by increasing bit index. Otherwise swap an occupied larger bit with an omitted smaller bit. The prefix is unchanged and the current mask strictly decreases. Sorting the suffix again can only put an equally small or smaller mask immediately after the unchanged prefix. That contradicts minimality. Apply this rule only while selecting the sorted low prefix. When adding a mask, split each current class by membership in it and abandon singleton classes.

The independently compared 5,000-trace range 15,000–19,999 of (4,5,0) retains exactly the same seven marginal survivors with and without this symmetry. It reduces low-prefix visits from 1,897,225 to 278,380. The exact joint finisher excludes those seven traces. This is an optimization for an existing exact exhaustive checker.

In the outer trace callback, before the ordered low-row search:

```js
const equivalent = new Map();
for (let j = 0; j < 11; j++) {
  const group = j < p ? 0 : j < p + q ? 1 : 2;
  const marked = Number(Boolean(mask.sat & (1 << j)));
  const key = [group, h[j], marked].join(",");
  if (!equivalent.has(key)) equivalent.set(key, []);
  equivalent.get(key).push(j);
}
const rootClasses = [...equivalent.values()].filter(group => group.length > 1);

function canonical(m, classes) {
  for (const group of classes) {
    let omitted = false;
    for (const j of group) {
      if (!(m & (1 << j))) omitted = true;
      else if (omitted) return false;
    }
  }
  return true;
}

function refine(m, classes) {
  return classes.flatMap(group => [
    group.filter(j => m & (1 << j)),
    group.filter(j => !(m & (1 << j)))
  ]).filter(group => group.length > 1);
}
```

Initialize the ordered low selection with rootClasses. Before testing the next low mask m, require canonical(m, classes). Pass refine(m, classes) to its descendants. Preserve candidates in increasing numerical mask order. The argument does not rely on any canonical order of high rows in the marginal check or joint finisher.

