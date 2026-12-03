'use strict';
const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
function order(filename) {
  const text = fs.readFileSync('code/' + filename, 'utf8');
  const generator = text.slice(text.indexOf('function traceInventory('), text.indexOf('function maskInventory('));
  const enumerate = vm.runInNewContext('(' + generator.trim() + ')');
  const vectors = [];
  enumerate(4, 5, 1, (h, H) => {
    assert.equal(H, h.reduce((a,b) => a+b, 0));
    vectors.push(h.join(','));
  });
  return vectors;
}
const first = order('residual-marginals.js');
assert.deepEqual(first, order('independent-raw45.js'));
assert.equal(first.length, 177726);
const pending = new Set(first);
assert.equal(pending.size, first.length);
const projection = fs.readFileSync('code/four-column-projection.js', 'utf8');
const allowed = vm.runInNewContext(projection + '\nvalid;', {console: {log() {}}});
assert.equal(allowed.length, 12);
// Independent Cartesian product. The two marked coordinates have opposite
// deviations. Unmarked coordinates within each group are interchangeable.
for (const sorted of allowed) for (const marked of new Set(sorted)) {
  const rest = Array.from(sorted);
  rest.splice(rest.indexOf(marked), 1);
  const p = [marked,...rest];
  const pSum = p.reduce((a,b)=>a+b,0);
  const remaining = 43 - marked*marked - p.reduce((a,b)=>a+b*b,0);
  for(let a=-6;a<=6;a++) for(let b=a;b<=6;b++)
  for(let c=b;c<=6;c++) for(let d=c;d<=6;d++) {
    const qSum = a+b+c+d-marked;
    if(Math.abs(qSum)>11) continue;
    const freeBudget = remaining-a*a-b*b-c*c-d*d;
    for(let x=-7;x<=8;x++) for(let y=x;y<=8;y++){
      const H=pSum+qSum+x+y;
      if(H<3 || H>16 || x*(x-1)+y*(y-1)>freeBudget) continue;
      assert(pending.delete([...p,-marked,a,b,c,d,x,y].join(',')));
    }
  }
}
assert.equal(pending.size,0);
console.log(JSON.stringify({sameOrder:true,distinct:first.length,cartesianDifference:0,split:35000}));
