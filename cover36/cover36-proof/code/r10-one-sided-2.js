function scan(p,q){
 const h=Array(11).fill(0), n=[p,q,1],groups=[Array.from({length:p},(_,i)=>i),Array.from({length:q},(_,i)=>p+i),[10]], den=p*q;
 const tally={p,q,total:0,feasible:0,stratified:0},hist={};
 function test(H){
  if(H<3||H>15)return;
  tally.total++;const m=2+H, Hs=groups.map(g=>g.reduce((a,j)=>a+h[j],0));
  const X=groups.map((g,i)=>9*g.length-Hs[i]+Number(i===2)), K=den*h.reduce((a,x)=>a+x*x,0)-Hs.reduce((a,x,i)=>a+(den/n[i])*x*x,0);
  let admissible=false,accepted=false;
  for(let eP=0;eP<=Math.min(m,18*(p+2)-104);eP++)for(let eQ=0;eQ<=Math.min(m-eP,18*(q+2)-104);eQ++){
   const Z=[2*m+eP,2*m+eQ,m-eP-eQ];
   if(Z.some((z,i)=>z>X[i]||z<X[i]-n[i]*(17-m)))continue;
   admissible=true;
   const variance=den*(2*m*m+6*m-eP-eQ)-Z.reduce((a,z,i)=>a+(den/n[i])*z*z,0);
   const dot=den*6*m-Z.reduce((a,z,i)=>a+(den/n[i])*z*Hs[i],0);
   if(variance>=0&&(dot<=0||dot*dot<=K*variance)){accepted=true;break;}
  }
  if(admissible)tally.feasible++;
  if(accepted){tally.stratified++;hist[H]=(hist[H]??0)+1;}
 }
 function walk(g,k,min,H,slack){
  if(g===3){test(H);return;}
  if(k===groups[g].length){walk(g+1,0,g===1?-7:-8,H,slack);return;}
  for(let a=min;a<=8;a++){
   const cost=a*a-(g===2?a:0);
   if(cost<=slack){h[groups[g][k]]=a;walk(g,k+1,a,H+a,slack-cost);}
  }
 }
 walk(0,0,-8,0,33);
 return {tally,hist};
}

for(const [p,q,n] of [[4,6,68036],[5,5,95203]]){
 const z=scan(p,q);
 if(z.tally.stratified!==n)throw Error("Unexpected variance count");
 console.log(z);
}
