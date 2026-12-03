"use strict";
const fs=require("node:fs");
const path=require("node:path");
const root=process.argv[2]||"cover38-ledger";
const list=d=>fs.existsSync(d)?fs.readdirSync(d):[];
const text=f=>fs.readFileSync(f,"utf8");
const parse=f=>JSON.parse(text(f));
const files=d=>list(d).map(f=>path.join(d,f));
function checkRanges(finished,n){
 const covered=new Set();
 const errors=[];
 let nodes=0,cert=0;
 for(const f of finished){
  const r=parse(f), len=r.to-r.from;
  if(!Number.isInteger(r.from)||!Number.isInteger(r.to)||r.from<0||r.to>n||len<0||r.excluded!==len||r.found||r.badCert||r.unfinished||r.open?.length){errors.push(f);continue;}
  for(let i=r.from;i<r.to;i++)covered.add(i);
  nodes+=r.nodes;cert+=r.cert;
 }
 return {covered:covered.size,total:n,errors,nodes,cert,missing:Array.from({length:n},(_,i)=>i).filter(i=>!covered.has(i)).length};
}
const base=path.join(root,"trace"), out={trace:{},nonsat:{}};
for(const f of files(base).filter(f=>f.endsWith(".json"))){
 const raw=parse(f);if(raw.examples.length!==raw.survivors)throw Error("Truncated "+f);
 const stem=f.slice(0,-5)+"-";
 out.trace[path.basename(f,".json")]=checkRanges(files(base).filter(q=>q.startsWith(stem)&&q.endsWith(".log")),raw.survivors);
}
const side=path.join(root,"oneside");
if(out.trace["5-5-0"])out.trace["5-5-0-oneside"]=checkRanges(files(side).filter(q=>q.endsWith(".log")),out.trace["5-5-0"].total);
out.endpoint3=checkRanges(files(path.join(root,"three-endpoints")).filter(q=>/^\d+\.json$/.test(path.basename(q))),4201);
const nd=path.join(root,"nonsat");
for(const f of files(nd).filter(x=>x.endsWith(".jsonl"))){
 const [header,...inv]=text(f).trim().split("\n").map(JSON.parse);
 const {u,eta,retained}=header;if(retained!==inv.length)throw Error("Truncated "+f);
 const records=files(nd).filter(q=>(q.startsWith(f.slice(0,-6)+"-")||q===path.join(nd,"fast-"+u+"-"+eta+".log"))&&q.endsWith(".log")).flatMap(q=>text(q).split("\n").filter(l=>l.startsWith('{"index":')).map(JSON.parse));
 const S=new Set(),errors=[];
 if(u<=6&&inv[0]&&!inv[0].shape.length&&inv[0].m.every(row=>row.every(v=>v===0)))S.add(0);
 for(const r of records){if(r.survivors!==0||JSON.stringify(r.x)!==JSON.stringify(inv[r.index]))errors.push(r.index);else S.add(r.index);}
 out.nonsat[u+":"+eta]={covered:S.size,total:retained,errors,missing:Array.from({length:retained},(_,i)=>i).filter(i=>!S.has(i))};
}
console.log(JSON.stringify(out,null,2));
if(Object.keys(out.trace).length!==13||Object.keys(out.nonsat).length!==32||
   [out.endpoint3,...Object.values(out.trace),...Object.values(out.nonsat)].some(r=>r.errors.length||(Array.isArray(r.missing)?r.missing.length:r.missing)))
 process.exitCode=1;
