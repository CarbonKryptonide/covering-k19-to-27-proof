const result=(()=>{const points=[];
for(let i=0;i<8;i++)for(let j=0;j<(i<6?5:4);j++)points.push(i);
const parity=x=>((x>>2)^(x>>1)^x)&1;
const C=[];
for(let normal=1;normal<8;normal++)for(let offset=0;offset<2;offset++){
 const a=points.flatMap((u,i)=>parity(u&normal)===offset?[i+1]:[]);
 for(let j=1;a.length<20;j++)if(!a.includes(j))a.push(j);
 a.sort((u,v)=>u-v);C.push(a);
}
if(C.length!==14||new Set(C.map(String)).size!==14||C.some(a=>a.length!==20))throw Error("Bad block inventory");
const M=C.map(a=>new Set(a));let triples=0;const histogram={};
for(let a=1;a<=38;a++)for(let b=a+1;b<=38;b++)for(let c=b+1;c<=38;c++){
 const n=M.filter(s=>s.has(a)&&s.has(b)&&s.has(c)).length;
 if(!n)throw Error("Uncovered triple");
 histogram[n]=(histogram[n]??0)+1;triples++;
}
return {C,triples,histogram};
})();
if(result.triples!==8436)throw Error("Incomplete upper witness");
console.log(JSON.stringify(result));

