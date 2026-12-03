function midInventory(console,u,eta){

const FULL = (1 << 13) - 1;
const size = Array.from({length: FULL + 1}, (_, mask) => {
  let count = 0;
  while (mask) {
    mask &= mask - 1;
    count++;
  }
  return count;
});
const masksOf = n => size.flatMap((weight, mask) => weight === n ? [mask] : []);
const six = masksOf(6), seven = masksOf(7), eight = masksOf(8);


const W=size;const four=[[0,0,1,2],[0,0,2,1],[1,2,0,0],[2,1,0,0]];
const orders=n=>n<=1?[[0].slice(0,n)]:orders(n-1).flatMap(x=>Array.from({length:n},(_,i)=>[...x.slice(0,i),n-1,...x.slice(i)]));
function canonical(a) {
  const perms=orders(a.length);return perms.map(p=>p.map(i=>p.map(j=>a[i][j]).join('')).join('')).sort()[0];
}
function lift(twins,parts) {
 let n=twins+parts.reduce((s,a)=>s+a.length,0), offset=twins;
 const a=Array.from({length:n},()=>Array(n).fill(0));
 for(const m of parts){m.forEach((row,i)=>row.forEach((x,j)=>a[i+offset][j+offset]=x));offset+=m.length;}
 return a;
}
function lowProfile(twins,parts,floor){
 const a=lift(twins,parts), need=a.length, minHigh=(Math.ceil(floor/6));
 let calls=0, first=null;
 function visit(rows, groups, available,high) {
  calls++;
  if(rows.length===need){first=rows;return true;}
  for(const x of available){
   if(groups.some(g=>{const no=g&~x,yes=g&x;return no&&yes>=2*(no&-no);}))continue;
   const hi=high.filter(h=>W[x&h]===3&&rows.every(y=>x&h&y));
   if(hi.length<minHigh||(floor>=18&&hi.reduce((s,h)=>s|h,0)!==8191))continue;
   const list=[...rows,x], next=list.length;
   if(next===need){first=list;return true;}
   const candidates=(rows.length<twins?available:six).filter(y=>list.every((z,j)=>
     W[z&y]===3+a[j][next]&&list.slice(0,j).every(h=>h&y&z)));
   if(rows.length<twins-1&&candidates.length<need-next)continue;
   if(visit(list,groups.flatMap(g=>[g&x,g&~x].filter(Boolean)),candidates,hi))return true;
  }
  return false;
 }
 const feasible=visit([],[8191],six,seven);
 return {twins,parts,minHigh,feasible,calls,first};
}
function sixComponents(){
 const found={}, rowTypes=[];
 for(let a=0;a<=2;a++)for(let b=0;b<=2;b++)for(let c=0;c<=2;c++)if(a+b+c===3)rowTypes.push([a,b,c]);
 const perms=orders(3);
 for(const a of rowTypes)for(const b of rowTypes)for(const c of rowTypes){
  const m=[a,b,c];
  if(a.some((_,i)=>a[i]+b[i]+c[i]!==3))continue;
  const key=perms.flatMap(p=>perms.map(q=>p.map(i=>q.map(j=>m[i][j]).join('')).join(''))).sort()[0];
  const n=Array.from({length:6},(_,i)=>Array.from({length:6},(_,j)=>
    i<3&&j>=3?m[i][j-3]:j<3&&i>=3?m[j][i-3]:0));
  if(!found[key])found[key]=n;
 }
 return Object.values(found);
}
function residualFour(){
 const out={}, pairs=[[0,1],[0,2],[0,3],[1,2],[1,3],[2,3]];
 function add(a,i,e){
  if(i===pairs.length){
   const deg=a.map(row=>row.reduce((s,w)=>s+w,0));
   // A four-point zero-deficit bipartite component would increase nullity.
   if(deg.every(d=>d===3)&&orders(4).some(p=>a[p[0]][p[1]]===0&&a[p[2]][p[3]]===0))return;
   const key=canonical(a);if(!out[key])out[key]={m:a.map(r=>[...r]),e};return;
  }
  const [j,k]=pairs[i];
  for(let n=0;n<=2;n++){
   if(a[j].reduce((s,w)=>s+w,0)+n>3||a[k].reduce((s,w)=>s+w,0)+n>3)continue;
   a[j][k]=a[k][j]=n;add(a,i+1,e+n);
   a[j][k]=a[k][j]=0;
  }
 }
 add(Array.from({length:4},()=>Array(4).fill(0)),0,0);
 return Object.values(out);
}

function residual(n){
 const out={},pairs=[];
 for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)pairs.push([i,j]);
 function visit(a,i,deg,e){
  if(i===pairs.length){
   const seen=new Set();
   for(let v=0;v<n;v++)if(!seen.has(v)){
    const queue=[v],color=new Map([[v,0]]);seen.add(v);let bip=true;
    for(let z=0;z<queue.length;z++){const x=queue[z];for(let y=0;y<n;y++)if(a[x][y]){
     if(!color.has(y)){color.set(y,1-color.get(x));seen.add(y);queue.push(y);}
     else if(color.get(y)===color.get(x))bip=false;
    }}
    if(bip&&queue.every(x=>deg[x]===3))return;
   }
   const key=canonical(a);if(!out[key])out[key]={m:a.map(r=>[...r]),e};return;
  }
  const [j,k]=pairs[i];for(let w=0;w<=Math.min(2,3-deg[j],3-deg[k]);w++){
   a[j][k]=a[k][j]=w;deg[j]+=w;deg[k]+=w;visit(a,i+1,deg,e+w);deg[j]-=w;deg[k]-=w;
  }
 }
 if(n===0)return [{m:[],e:0}];
 visit(Array.from({length:n},()=>Array(n).fill(0)),0,Array(n).fill(0),0);return Object.values(out);
}


function eightComp(){
 const perms=orders(4), rt=[], found={};
 for(let a=0;a<=2;a++)for(let b=0;b<=2;b++)for(let c=0;c<=2;c++){const d=3-a-b-c;if(d>=0&&d<=2)rt.push([a,b,c,d]);}
 function go(rows,sum,from){
  if(rows.length===4){
   if(sum.some(x=>x!==3))return;
   const seen=new Set([0]), todo=[0];
   while(todo.length){const x=todo.pop();for(let y=0;y<8;y++)if(!seen.has(y)&&((x<4&&y>=4&&rows[x][y-4])||(y<4&&x>=4&&rows[y][x-4]))){seen.add(y);todo.push(y);}}
   if(seen.size!==8)return;
   const transpose=rows.map((_,i)=>rows.map(row=>row[i]));
   const key=[rows,transpose].flatMap(m=>perms.map(p=>m.map(row=>p.map(i=>row[i]).join('')).sort().join(''))).sort()[0];
   if(!found[key])found[key]=Array.from({length:8},(_,i)=>Array.from({length:8},(_,j)=>i<4&&j>=4?rows[i][j-4]:j<4&&i>=4?rows[j][i-4]:0));
   return;
  }
  for(let i=from;i<rt.length;i++){const v=rt[i],n=sum.map((x,j)=>x+v[j]);if(n.every(x=>x<=3))go([...rows,v],n,i);}
 }go([], [0,0,0,0],0);return Object.values(found);
}
function key(a){
 const deg=a.map(r=>r.reduce((a,b)=>a+b,0));
 let colors=deg;
 for(let i=0;i<a.length;i++){
  const labels=a.map((r,j)=>colors[j]+':'+r.flatMap((v,k)=>v?[v+':'+colors[k]]:[]).sort().join(','));
  const order=[...new Set(labels)].sort();
  const next=labels.map(l=>order.indexOf(l));
  if(next.every((v,j)=>v===colors[j]))break;
  colors=next;
 }
 const groups=Array.from({length:Math.max(...colors)+1},(_,v)=>a.map((_,i)=>i).filter(i=>colors[i]===v)).filter(g=>g.length);
 let best;
 function go(k,p){
  if(k===groups.length){
   let s='';
   for(let i=0;i<p.length;i++)for(let j=i+1;j<p.length;j++)s+=a[p[i]][p[j]];
   if(best===undefined||s<best)best=s;
   return;
  }
  const g=groups[k];
  for(const idx of (perm.get(g.length)??perm.set(g.length,orders(g.length)).get(g.length)))go(k+1,[...p,...idx.map(i=>g[i])]);
 }
 go(0,[]);
 return groups.map(g=>g.length).join(',')+'|'+best;
}
const perm=new Map();
function canonicalResidual(n){
 const root=Array.from({length:n},()=>Array(n).fill(0));
 let layer=[root],result=[];
 for(let e=0;layer.length;e++){
  const next=new Map();
  for(const a of layer){
   const degree=a.map(r=>r.reduce((s,x)=>s+x,0));
   const seen=new Set();let bad=false;
   for(let v=0;v<n;v++)if(!seen.has(v)){
    const q=[v],c=new Map([[v,0]]);seen.add(v);let bip=true;
    for(let i=0;i<q.length;i++)for(let j=0;j<n;j++)if(a[q[i]][j]){
     if(!seen.has(j)){q.push(j);seen.add(j);c.set(j,1-c.get(q[i]));}
     else if(c.get(j)===c.get(q[i]))bip=false;
    }
    if(bip&&q.every(v=>degree[v]===3))bad=true;
   }
   if(bad)continue;
   result.push({m:a,e});
   for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)if(degree[i]<3&&degree[j]<3&&a[i][j]<2){
    const b=a.map(r=>[...r]);b[i][j]++;b[j][i]++;
    const k=key(b);if(!next.has(k))next.set(k,b);
   }
  }
  layer=[...next.values()];
 }
 return result;
}
function scan(u,eta){
 const c=u+eta-8,n=21-2*u-eta;let total=0;
 const shapes=[[c,[],n],...(c>=1&&n>=2?[[c-1,[four],n-2]]:[]),
   ...(c>=1&&n>=4?sixComponents().map(a=>[c-1,[a],n-4]):[]),
   ...(c>=2&&n>=4?[[c-2,[four,four],n-4]]:[]),
   ...(c>=1&&n>=6?eightComp().map(a=>[c-1,[a],n-6]):[]),
   ...(c>=2&&n>=6?sixComponents().map(a=>[c-2,[a,four],n-6]):[])];
 const memo=new Map();
 for(const [twins,shape,rem] of shapes){
  if(!memo.has(rem))memo.set(rem,canonicalResidual(rem));
  for(const {m,e} of memo.get(rem)){
   const f=31-2*eta-3*rem+2*e;const state=lowProfile(twins,[...shape,m],f);total++;
   if(state.feasible)console.log(JSON.stringify({u,eta,twins,shape,m,f,first:state.first}));
  }
 }
 console.log(JSON.stringify({u,eta,total}));
}
scan(u,eta);

}

const [u,eta]=process.argv.slice(2).map(Number);
const keep=[];
midInventory({log(x){const r=typeof x==='string'?JSON.parse(x):x;if(r.first)keep.push(r);else console.log(JSON.stringify({...r,retained:keep.length}));}},u,eta);
for(const k of keep)console.log(JSON.stringify(k));
