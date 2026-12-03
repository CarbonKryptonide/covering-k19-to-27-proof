const fs=require('node:fs'),vm=require('node:vm');
const src=fs.readFileSync('code/trace36-four-group-cut.js','utf8').split('function screen(')[0];
const spec=fs.readFileSync('code/four-column-projection.js','utf8');
const W=vm.runInNewContext(spec.replace('console.log({checked, valid});','valid.map(String);'));
const M=new Set(W),context=vm.createContext({});
vm.runInContext(src,context);
const can=vm.runInContext('(h)=>Boolean(group4(h))',context);
let n=0;for(let a=-8;a<=8;a++)for(let b=a;b<=8;b++)for(let c=b;c<=8;c++)for(let d=c;d<=8;d++){
 const h=[a,b,c,d];if(Math.abs(a+b+c+d)>2)continue;n++;if(can(h)!==M.has(String(h)))throw Error("Profile mismatch "+h);
}
const allowed=(row,from)=>M.has(String(row.d.slice(from,from+4).sort((a,b)=>a-b)));
for(let s=0;s<=2;s++)for(let q=4;q<=7;q++){
 const raw=JSON.parse(fs.readFileSync(`inventories/fourgroup-${s}-4-${q}.json`,'utf8'));
 for(const row of raw.examples){
  if(!allowed(row,0))throw Error('Unexpected P trace');
  if(q===4&&!allowed(row,4))throw Error('Unexpected Q trace');
 }
}
console.log(JSON.stringify({profiles:n,allowed:M.size,checkedInventories:12,independentEnumerationsAgree:true}));
