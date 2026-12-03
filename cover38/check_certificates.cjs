"use strict";
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");

const code=path.join(__dirname,"cover38-proof","code");
const source=name=>fs.readFileSync(path.join(code,"screen_cover_38_"+name+".js"),"utf8");
const checkers=new Map();
for(const name of ["corank4_exact","corank9","corank10_1","iso5_1","iso6_dream_1","three_endpoint_cached"]){
 const functionText=source(name).match(/^function certificate\(A,b,y\)\{[\s\S]*?^\}/m)?.[0];
 assert.ok(functionText,name);
 checkers.set(name,new Function("A","b","y",functionText+"\nreturn Boolean(certificate(A,b,y));"));
}
for(const name of ["trace","trace_oneside","four_1","three_high_1","sat1","four_3"]){
 const code=source(name).match(/^  if\((?:t|res)\.dual\)\{[\s\S]*?^  \}/m)?.[0];
 assert.ok(code,name);
 const evaluate=new Function("A","b","y",`const rhs=b,t={dual:y},res=t,report={cert:0,badCert:0};
 const P=A[0].map((_,j)=>j);
 ${code}
 throw Error("Certificate path fell through");`);
 checkers.set(name,(A,b,y)=>evaluate(A,b,y)===false);
}
const alt=source("alt_canon").match(/^    if\(!r\.dual\)return false;[\s\S]*?^    return false;/m)?.[0];
assert.ok(alt);
checkers.set("alt_canon",new Function("A","b","y",`const r={dual:y},cols=A[0].map((_,j)=>j); ${alt}`));

const n=100000000;
const tests=[
 [true, [[1],[-1]], [0,-1], [1,1]],
 [false, [[0],[0]], [0,1], [1,-1]],
 [false, [[0,-1]], [-1], [1]],
 [false, [[1]], [0], [1]],
 [false, [[n+1],[-n]], [-1,0], [n-1,n]],
 [true, [[0],[0]], [n+1,-n], [n-1,n]],
];
for(const [name,check] of checkers){
 for(const [i,[ok,A,b,y]] of tests.entries())assert.equal(check(A,b,y),ok,`${name} case ${i}`);
}
console.log(JSON.stringify({implementations:checkers.size, tests:tests.length, passed:checkers.size*tests.length}));
