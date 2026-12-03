"use strict";
const assert=require("node:assert/strict"), fs=require("node:fs"),
      path=require("node:path"), {execFileSync}=require("node:child_process");
const scratch=fs.mkdtempSync(path.join(__dirname,"../serial-")), code=path.join(__dirname,"code");
const run=(name,...args)=>execFileSync(process.execPath,[path.join(code,name+".js"),...args.map(String)],
 {cwd:scratch,encoding:"utf8",maxBuffer:128*1024*1024,stdio:["ignore","pipe","inherit"]});
const screen=(suffix,...args)=>run("screen_cover_38_"+suffix,...args);
const jsonl=s=>s.trim().split("\n").filter(Boolean).map(JSON.parse);
const match=(s,re)=>assert.match(s,re);
const simple = {
 upper(){assert.equal(JSON.parse(run("verify_cover_38_upper")).triples,8436);},
 low(){
  const a=JSON.parse(screen("low1")),b=JSON.parse(screen("low2"));
  for(const k of ["bad1","bad2F","bad2none"])assert.deepEqual(a[k],[]);
  assert.deepEqual(b.noRegular,[]);assert.deepEqual(b.one,[]);
  assert.deepEqual(b.two.map(({e,f,b,q,eta})=>[e,f,b,q,eta]),[[0,5,6,3,14],[2,5,5,3,10],[2,5,6,3,10]]);
  assert.equal((screen("low3").match(/num10: 0/g)||[]).length,3);
 },
 corank4(){
  assert.equal(JSON.parse(screen("corank4_noF")).unitZero,0);
  const one=JSON.parse(screen("corank4_oneF"));assert.equal(one.tested,105);assert.deepEqual(one.surviving,[]);
  const a=screen("corank4_regular",3), b=screen("corank4_regular",4);
  assert.equal(JSON.parse(a).survive.length,23);assert.equal(JSON.parse(b).length,360);
  fs.writeFileSync(path.join(scratch,"corank4-two.log"),a);
  fs.writeFileSync(path.join(scratch,"corank4-threeplus.log"),b);
  const keys=["complete","roles","elementary","cert"], totals=keys.map(()=>0);
  for(let i=0;i<383;i+=8){
   const j=Math.min(383,i+8), rows=jsonl(screen("corank4_exact",i,j));assert.equal(rows.length,j-i);
   rows.forEach((r,k)=>{
    assert.equal(r.i,i+k);assert.equal(r.deferred,false);assert.equal(r.unresolved,0);
    assert.equal(r.roles,r.elementary+r.cert);if(r.complete)assert.equal(r.E,0);
    keys.forEach((key,k)=>totals[k]+=r[key]);
   });
  }
  assert.deepEqual(totals,[2584,1322812,1061531,261281]);
 },
 isolated5(){match(screen("iso5_1"),/eta: 10/);},
 isolated6(){match(screen("iso6_dream_1"),/eta: 8/);},
 corank9(){
  const s=screen("corank9");
  for (const [k,n,v] of [["lowProfiles",71,6],["anchors",429,6],["cert",17253,6]]) {
   const m=[...s.matchAll(new RegExp(k+": (\\d+)","g"))].map(x=>Number(x[1]));
   assert.equal(m.length,v);assert.equal(m.reduce((a,b)=>a+b,0),n);
  }
 },
 corank10(){const s=screen("corank10_1");match(s,/anchors: 8/);match(s,/cert: 8641/);match(s,/cert: 5627/);},
 sat3(){
  const high=screen("three_high_1");assert.equal((high.match(/candidates:/g)||[]).length,4);
  const inv=JSON.parse(screen("three_endpoint_cached","inventory"));
  assert.equal(inv.unique,4201);
  for(let i=0;i<4201;i+=100){
   const j=Math.min(4201,i+100),r=JSON.parse(screen("three_endpoint_cached",i,j));
   assert.equal(r.from,i);assert.equal(r.to,j);assert.equal(r.excluded,j-i);assert.deepEqual(r.open,[]);
  }
 },
 sat4(){screen("four_1");const a=JSON.parse(screen("four_2"));assert.equal(a.balanced,210);assert.deepEqual(a.noncomplementary,[]);screen("four_3");},
 sat5(){screen("sat1");const a=JSON.parse(screen("sat2"));assert.deepEqual([a.matrices,a.configs,a.balanced],[243,7776,0]);},
 audit(){
  const a=JSON.parse(run("cover38_audit",path.join(__dirname,"results","cover38-ledger")));
  assert.equal(Object.keys(a.trace).length,13);assert.equal(Object.keys(a.nonsat).length,32);
  for(const r of [a.endpoint3,...Object.values(a.trace),...Object.values(a.nonsat)]){
   assert.equal(r.covered,r.total);assert.deepEqual(r.errors,[]);
  }
 }
};
const traces=[
 [4,4,3886,4758],[4,5,44595,38472],[4,6,3625,2564],
 [4,7,12,2],[5,5,33702,25275],[5,6,507,82]];
const ranges={
 5:[2,[244,79,32,12,7,4,3,1,1]],
 6:[1,[322,122,33,15,6,3,1,1]],
 7:[0,[150,59,26,7,4,1,1]],
 8:[0,[27,8,4,1,1]]
};
function non(u,eta){
 const [e,N]=ranges[u];const n=N[eta-e];assert.ok(n);
 const s=screen("inventory",u,eta), [head,...rows]=jsonl(s);
 assert.equal(head.u,u);assert.equal(head.eta,eta);assert.equal(head.retained,n);assert.equal(rows.length,n);
 let first=0;
 if(u<=6){
  assert.ok(!rows[0].shape.length&&rows[0].m.every(row=>row.every(x=>x===0)));
  first=1; // isolated5 or isolated6, separately required in the complete replay.
 }
 fs.writeFileSync(path.join(scratch,"profiles.jsonl"),s);
 for(let i=first;i<n;i+=4){
  const j=Math.min(n,i+4),r=jsonl(screen("alt_canon","profiles.jsonl",i,j));
  assert.equal(r.length,j-i);
  r.forEach((z,k)=>{assert.equal(z.index,i+k);assert.equal(z.survivors,0);assert.deepEqual(z.x,rows[i+k]);});
 }
}
function trace(p,q,s){
 const group=traces.find(x=>x[0]===p&&x[1]===q);assert.ok(group&&(s===0||s===1));
 const n=group[2+s], raw=screen("trace",p,q,s), inv=JSON.parse(raw);
 assert.equal(inv.survivors,n);assert.equal(inv.examples.length,n);
 fs.writeFileSync(path.join(scratch,"traces.json"),raw);
 for(let i=0;i<n;i+=250){
  const j=Math.min(n,i+250),r=JSON.parse(screen("trace_oneside","exact",i,j,"traces.json"));
  assert.equal(r.from,i);assert.equal(r.to,j);assert.equal(r.excluded,j-i);
  for(const k of ["found","badCert","unfinished"])assert.equal(r[k],0);
 }
}
const all=["upper","low","corank4","isolated5","isolated6","corank9","corank10","sat3","sat4","sat5",
 ...traces.flatMap(([p,q])=>[0,1].map(s=>"trace:"+[p,q,s].join(":"))),
 ...Object.entries(ranges).flatMap(([u,[eta,N]])=>N.map((_,i)=>"non:"+u+":"+(eta+i)))];
try{
 for (const id of process.argv.length>2?process.argv.slice(2):all){
  const [k,...a]=id.split(":");
  if(k==="trace"&&a.length===3)trace(...a.map(Number));
  else if(k==="non"&&a.length===2)non(...a.map(Number));
  else if(Object.hasOwn(simple,id))simple[id]();
  else throw Error("Unknown branch "+id);
  console.log("PASS "+id);
 }
}finally{
 const resolved=fs.realpathSync(scratch), release=fs.realpathSync(path.join(__dirname,".."));
 assert.equal(path.dirname(resolved),release);
 fs.rmSync(resolved,{recursive:true,force:true});
}
