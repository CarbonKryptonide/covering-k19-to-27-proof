"use strict";
const assert = require("node:assert/strict");

const points = Array.from({length: 40}, (_, i) => i + 1);
function parity(bits) {
    return (bits ^ (bits >> 1) ^ (bits >> 2)) & 1;
}

const blocks = [];
for (let normal = 1; normal < 8; normal++) {
    for (let side = 0; side < 2; side++) {
        const block = points.filter(point => parity(normal & Math.floor((point - 1) / 5)) === side);
        assert.equal(block.length, 20);
        block.push(points.find(point => !block.includes(point)));
        blocks.push(block.sort((a, b) => a - b));
    }
}

assert.equal(blocks.length, 14);
assert.equal(new Set(blocks.map(block => block.join(","))).size, 14);
assert(blocks.every(block => new Set(block).size === 21 && block.every(point => points.includes(point))));
const members = blocks.map(block => new Set(block));
let triples = 0;
for (let a = 1; a <= 38; a++) {
    for (let b = a + 1; b <= 39; b++) {
        for (let c = b + 1; c <= 40; c++) {
            assert(members.some(block => block.has(a) && block.has(b) && block.has(c)),
                   "Uncovered triple " + [a, b, c].join(","));
            triples++;
        }
    }
}
assert.equal(triples, 9880);
console.log(JSON.stringify({points: 40, blockSize: 21, triples, blocks}));
