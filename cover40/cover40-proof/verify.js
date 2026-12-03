"use strict";
const A=require("node:assert/strict"), fs=require("node:fs"), path=require("node:path"), {spawnSync}=require("node:child_process");
const code=path.join(__dirname,"code"), tmp=fs.mkdtempSync(path.join(__dirname,"work-"));
const jlines=s=>s.trim().split("\n").filter(Boolean).map(JSON.parse);
function run(src,args=[],env={},output){
 const fd=output?fs.openSync(output,"w"):null;
 const r=spawnSync(process.execPath,[path.join(code,src),...args.map(String)],{encoding:"utf8",env:{...process.env,...env},maxBuffer:128*1024*1024,stdio:["ignore",fd??"pipe","inherit"]});
 if(fd!==null)fs.closeSync(fd);
 if(r.status!==0)throw Error(src+" "+args.join(" ")+(r.error?" "+r.error:"")+" failed: "+(r.stdout??"").slice(-1000));
 return output??r.stdout;
}
const last=a=>a.at(-1);
const screen=(name,args)=>run("screen_cover_40_"+name+".js",args);
function middle(u,e){
 const file=path.join(tmp,"profiles.jsonl");
 run("screen_cover_40_mid.js",[u,e],{SCREEN_ONLY:"1"},file);
 const [h,...inv]=jlines(fs.readFileSync(file,"utf8")); A.equal(h.retained,inv.length);
 const start=(u===5&&e===1)||(u===6&&e<=1)?1:0;
 if(start){const z=inv[0];A.equal(z.shape.length,0);A(z.m.every(row=>row.every(v=>v===0)));}
 const rows=jlines(screen("alt_strong",[file,start,inv.length]));
 A.equal(rows.length,inv.length-start);
 rows.forEach((r,i)=>{A.equal(r.index,i+start);A.deepEqual(r.x,inv[i+start]);A.equal(r.survivors,0);});
}
function higher(u,e){
 if(u===7&&e>=3){
  const [h,...out]=jlines(screen("high_json",[u,e]));
  A.equal(h.profiles,out.length);out.forEach((r,i)=>{A.equal(r.index,i);A.equal(r.survivors,0);});return;
 }
 const file=path.join(tmp,"higher.jsonl");
 run("screen_cover_40_high_json.js",[u,e],{SCREEN_ONLY:"1"},file);
 const [h,...inv]=jlines(fs.readFileSync(file,"utf8")); A.equal(h.profiles,inv.length);
 const out=jlines(screen("alt_strong",[file,0,inv.length]));
 A.equal(out.length,inv.length);
 out.forEach((r,i)=>{A.equal(r.index,i);A.deepEqual(r.x,inv[i]);A.equal(r.survivors,0);});
}
function trace(p,q,s){
 const file=path.join(tmp,"trace.json");
 const raw=JSON.parse(screen("sat_group4",[p,q,s]));
 A.equal(raw.survivors,raw.examples.length);
 if(raw.survivors){
  fs.writeFileSync(file,JSON.stringify(raw));
  const r=last(jlines(screen("trace_exact_round",[file,0,raw.survivors,50000])));
  A.equal(r.done,raw.survivors);A.equal(r.excluded,raw.survivors);for(const field of ["unfinished","found","badCert"])A.equal(r[field],0);
 }
}
function sat4(){
 const file=path.join(tmp,"sat4.jsonl");
 run("screen_cover_40_sat4.js",[],{WRITE:"1"},file);
 const raw=fs.readFileSync(file,"utf8").trim().split("\n");
 const stats=JSON.parse(raw.pop());
 A.equal(stats.ordinaryCases,180378);A.equal(raw.length,stats.ordinaryCases);
 for(let start=0;start<stats.ordinaryCases;start+=10000){
  const r=last(jlines(screen("sat4_exact",[file,start,start+10000])));
  A.equal(r.done,Math.min(10000,stats.ordinaryCases-start));A.equal(r.excluded,r.done);for(const field of ["unfinished","found","badCert"])A.equal(r[field],0);
 }
 const allLow=JSON.parse(run("sat4_low.js"));A.equal(allLow.balanced,210);A.deepEqual(allLow.noncomplementary,[]);
}
function small(){
 const first=JSON.parse(run("replay_low_1.js"));for(const k of ["bad1","bad2F","bad2none"])A.deepEqual(first[k],[]);
 const next=JSON.parse(run("replay_low_2.js"));for(const k of ["zero","one","two"])A.deepEqual(next[k],[]);
 const low4a=JSON.parse(run("corank4_cap9.js",[2]));A(low4a.length&&low4a.every(items=>items.length===1&&JSON.parse(items[0]).length===3&&JSON.parse(items[0]).every(item=>JSON.stringify(item.slice(0,3).sort())==="[4,5,5]")));
 const low4b=JSON.parse(run("corank4_cap9.js",[3]));A(low4b.survive.length&&low4b.survive.every(r=>r.f===11&&r.q===3&&r.E===0));
 const rest=JSON.parse(run("types4two_eta.js"));
 A(rest.survive.length&&rest.survive.every(r=>r.eta===11&&r.f===11&&r.q===3&&r.E===0));
 const four=JSON.parse(run("corank4_cap9.js",[4]));
 A(four.every(r=>r.E===0));
 const file=path.join(tmp,"corank4.json");fs.writeFileSync(file,JSON.stringify(four));
 A.deepEqual(JSON.parse(run("replay_corank4_finalize.js",[file])),[]);
}
const tasks={upper:()=>A.equal(JSON.parse(run("upper_witness.js")).triples,9880)};
for(const [p,q] of [[4,6],[4,7],[5,5],[5,6]])for(const s of [3,4]){
 tasks["trace:"+[p,q,s].join(":")]=()=>{
  const raw=JSON.parse(screen("sat_group4",[p,q,s]));
  A.deepEqual([raw.p,raw.q,raw.s],[p,q,s]);A(raw.profiles>0);A.equal(raw.survivors,0);A.deepEqual(raw.examples,[]);
 };
}
Object.assign(tasks,{small,isolated5:()=>screen("isolated5_replay",[]),isolated6:()=>screen("isolated6_replay",[]),single:()=>screen("sat_single_replay",[]),sat4,sat5:()=>A.equal(JSON.parse(screen("sat5",[])).lowCompatibility,0)});
for(const [p,q] of [[4,4],[4,5],[4,6],[4,7],[5,5],[5,6]])for(let s=0;s<=2;s++)if(!(s===0&&p+q>=9&&p+q<=10))tasks["trace:"+[p,q,s].join(":")]=()=>trace(p,q,s);
for(let u=5;u<=9;u++)for(let e=Math.max(0,6-u);e<=19-2*u;e++)tasks["non:"+u+":"+e]=()=>u<=6?middle(u,e):higher(u,e);
try{
 const names=process.argv.slice(2);
 for(const k of (names.length?names:Object.keys(tasks))){A(Object.hasOwn(tasks,k),k);tasks[k]();console.log("Verified "+k);}
 if(!names.length)console.log("Verified finite exclusions for C(40,21,3)=14. See analytic reductions in notes/.");
}finally{fs.rmSync(tmp,{recursive:true,force:true});}
