// Run the exact generator used by each native proof. Candidate order is part of the contract.
const path = require("node:path");
const fs = require("node:fs");
const assert = require("node:assert/strict");
const [solver, s, p, q, expected, output, reference] = process.argv.slice(2);
const screen = require(path.resolve("code", solver + ".js"));
const raw = screen(+p, +q, +s);
assert.equal(raw.survivors, +expected);
assert.equal(raw.examples.length, +expected);
assert.deepEqual([raw.s,raw.p,raw.q],[+s,+p,+q]);
const keys = new Set();
for (const row of raw.examples) {
  assert.equal(row.d.length, 11);
  assert.equal(row.H,row.d.reduce((a,b) => a+b,0));
  keys.add(row.d.join(","));
}
assert.equal(keys.size,+expected);
if (reference) {
  const baseline = JSON.parse(fs.readFileSync(reference,"utf8"));
  assert.equal(raw.examples.length, baseline.examples.length);
  for (let i = 0; i < raw.examples.length; i++) {
    const row = raw.examples[i], ref = baseline.examples[i];
    assert.deepEqual(Object.keys(row).sort(), Object.keys(ref).sort(), "Fields at row "+i);
    for (const key of Object.keys(row)) {
      if (key === "d") {
        assert.ok(Array.isArray(ref.d) && row.d.length === ref.d.length &&
          row.d.every((v,j) => Number.isSafeInteger(v) && v === ref.d[j]), "Deviation mismatch at row "+i);
      } else {
        assert.ok(Number.isSafeInteger(row[key]) && row[key] === ref[key], "Mismatch at row "+i+" field "+key);
      }
    }
  }
  assert.deepEqual([raw.profiles,raw.survivors],[baseline.profiles,baseline.survivors]);
}
fs.mkdirSync(path.dirname(output),{recursive:true});
fs.writeFileSync(output+".part",JSON.stringify(raw));
fs.renameSync(output+".part",output);
console.log(JSON.stringify({s:+s,p:+p,q:+q,profiles:raw.profiles,candidates:raw.survivors,distinct:keys.size,referenceMatched:Boolean(reference)}));
