# A 14-block witness at 36 points

Use eight fibres indexed by the vectors of F₂³. Give size five to the four labels 0, 1, 2 and 4 and size four to the rest. Expand each of the fourteen affine planes to the union of its four fibres. Every plane has at most three size-five fibres because the four heavier labels have nonzero XOR and are not a plane. Thus each block has size at most 19. Pad smaller blocks to 19 points. The labels of any three points lie in an affine subspace of dimension at most two and hence in a plane. This verifies triple coverage. Direct enumeration below checks the explicit witness, including distinctness, all 7,140 triples and minimum multiplicity one.

[Gardiner's weighted affine-plane construction](https://github.com/renidrag/covering/blob/d9886e4709b3987974e6920d98cb4df5345ef922/coverings/2k-minus-c-k-3/proof.md#proposition-11-attaining-witnesses-and-the-fourteen-block-upper-bound).

```js
const fibreSizes=[5,5,5,4,5,4,4,4];
const fibre=[];
for(let x=0;x<8;x++)for(let j=0;j<fibreSizes[x];j++)fibre.push(x);
function parity(x){return (x^(x>>1)^(x>>2))&1;}
const blocks=[];
for(let n=1;n<8;n++)for(let b=0;b<2;b++){
 const block=fibre.flatMap((x,i)=>parity(n&x)===b?[i]:[]);
 for(let i=0;block.length<19;i++)if(!block.includes(i))block.push(i);
 blocks.push(block.sort((a,b)=>a-b));
}
if(blocks.length!==14||new Set(blocks.map(x=>x.join(","))).size!==14||blocks.some(x=>x.length!==19))throw Error("Invalid blocks");
const sets=blocks.map(x=>new Set(x));
let triples=0,min=14;
for(let a=0;a<36;a++)for(let b=a+1;b<36;b++)for(let c=b+1;c<36;c++){
 const count=sets.filter(S=>S.has(a)&&S.has(b)&&S.has(c)).length;
 if(!count)throw Error("Uncovered triple");
 min=Math.min(min,count);triples++;
}
console.log({blocks,triples,min});
```

