const check=(()=>{
const w=new Uint8Array(8192);for(let i=1;i<w.length;i++)w[i]=w[i&(i-1)]+1;
const T=7,A=15<<3,B=15<<7,D=3<<11;
const F1=T|A,F2=T|B;
const cand=Array.from({length:8192},(_,i)=>i).filter(i=>{
 const n=w[i&T];return (n===1||n===2)&&w[i&A]===3-n&&w[i&B]===3-n&&w[i&D]===n;
});
const first=1|24|384|2048;
function run(extra,edges){
 let nodes=0,num10=0;const ex=[];
 const expected=(i,j)=>3+Number(edges&&((i===1&&j===2)||(i===3&&j===4)));
 function visit(chosen,available,cells,left){
  nodes++;
  if(chosen.length===10){num10++;if(ex.length<8)ex.push(chosen);return;}
  const i=chosen.length;
  for(const x of available){
   const cost=w[x&T]-1;if(cost>left)continue;
   if(cells.some(c=>{const no=c&~x,yes=c&x;return no&&yes>=2*(no&-no);}))continue;
   const need=expected(i,i+1);
   const pool=cand.filter(y=>(i<5||y>x)&&w[x&y]===need&&(x&y&F1)&&(x&y&F2)&&chosen.every((z,j)=>w[z&y]===expected(j,i+1)&&(z&y&F1)&&(z&y&F2)&&(z&y&x)&&chosen.slice(0,j).every(u=>u&z&y)));
   if(i===9){num10++;if(ex.length<8)ex.push([...chosen,x]);continue;}
   visit([...chosen,x],pool,cells.flatMap(c=>[c&x,c&~x].filter(Boolean)),left-cost);
  }
 }
 visit([first],cand.filter(x=>w[x&first]===3&&(x&first&F1)&&(x&first&F2)),[T,A,B,D].flatMap(c=>[c&first,c&~first].filter(Boolean)),extra);
 return {n:cand.length,extra,edges,nodes,num10,ex};
}
return run;})();
for(const x of [[0,0],[0,1],[2,1]]){
 const a=check(...x);console.log(a);
 if(a.num10)throw Error("A low tuple survived");
}

