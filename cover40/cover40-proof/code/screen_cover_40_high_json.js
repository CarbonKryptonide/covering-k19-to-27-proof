function highExact(console,wantedCorank,wantedSurplus,from,to){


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


function check(surplus,g,twins) {
const singletonStart = twins;
const need=twins+g.length, deficit=g.map(row=>3-row.reduce((a,b)=>a+b,0)), extra=deficit.reduce((a,b)=>a+b,surplus);
const floor=33-2*surplus-deficit.reduce((a,b)=>a+b,0), minR=(Math.ceil(floor/6));
const larger = [...(deficit.some(v=>v>0)?seven:[]),...Array.from({length:surplus},(_,i)=>masksOf(8+i)).flat()];
const columns = Array.from({length:13},(_,i)=>1<<i);
let leaves=0, candidates=0, coarse=0, profiles=0, survivors=0;
function compatible(a,b,low,chosen) {
  return size[a&b]>=3 && low.every(r=>r&a&b) && chosen.every(r=>r&a&b);
}
function fits(chosen,low,exceptional,g) {
  const left=columns.map(bit=>21-low.reduce((n,r,i)=>n+((r&bit)?(i>=singletonStart?1:2):0),0)-
    exceptional.filter(r=>r&bit).length);
  const coverage=chosen.map((_,i)=>columns.map(bit=>chosen.slice(i+1).filter(x=>x&bit).length));
  const singletons=low.slice(singletonStart);
  const budget=singletons.map((s,i)=>deficit[i]-exceptional.reduce((n,r)=>n+size[r&s]-3,0));
  function visit(i,balance) {
    if(balance.some(n=>n<0))return false;
    if(i===chosen.length)return balance.every(n=>n===0)&&left.every(x=>x===0);
    let lo=1,hi=6;
    for(let j=0;j<13;j++){
      const count=coverage[i][j];
      if(chosen[i]&columns[j]){
        lo=Math.max(lo,left[j]-6*count);
        hi=Math.min(hi,left[j]-count);
      }else if(left[j]<count||left[j]>6*count)return false;
    }
    for(let q=lo;q<=hi;q++){
      for(let j=0;j<13;j++)if(chosen[i]&columns[j])left[j]-=q;
      const ok=visit(i+1,balance.map((n,j)=>n-q*(size[chosen[i]&singletons[j]]-3)));
      for(let j=0;j<13;j++)if(chosen[i]&columns[j])left[j]+=q;
      if(ok)return true;
    }
    return false;
  }
  return visit(0,budget);
}
function completeHigh(chosen,low,available,larger){
  if(chosen.length+available.length<minR)return;
  if(chosen.length>=minR){
    candidates++;
    if(columns.every(bit=>low.reduce((n,r,i)=>n+((r&bit)?(i>=singletonStart?1:2):0),0)+
        6*chosen.filter(r=>r&bit).length+extra>=21)){
      coarse++;
      const singleton=low.slice(singletonStart);
      const pool=larger.filter(h=>(size[h]>7||singleton.some(r=>size[r&h]>3)));
      const hits=columns.map(b=>chosen.filter(r=>r&b).length);
      const room=columns.map(b=>21-low.reduce((n,r,i)=>n+((r&b)?(i<singletonStart?2:1):0),0));
      function run(selection,pool,remaining,budget,space) {
        if(space.some((v,j)=>v<hits[j]||v>6*hits[j]+remaining+budget.reduce((a,b)=>a+b,0)))return;
        if(remaining===0&&budget.every(x=>x===0)){
          profiles++;
          if(fits(chosen,low,selection,g)){survivors++;console.log({chosen,low,selection});}
          return;
        }
        for(let i=0;i<pool.length;i++){
          const a=pool[i], excess=size[a]-7, charge=singleton.map(r=>size[r&a]-3);
          if(excess>remaining||charge.some((c,j)=>c>budget[j]))continue;
          const next=pool.slice(i).filter(b=>compatible(a,b,low,[...chosen,...selection]));
          run([...selection,a],next,remaining-excess,budget.map((v,j)=>v-charge[j]),space.map((v,j)=>v-Number(Boolean(columns[j]&a))));
        }
      }
      run([],pool,surplus,deficit,room);
    }
  }
  for(let i=0;i<available.length;i++){
    const a=available[i];
    const next=available.slice(i+1).filter(b=>compatible(a,b,low,chosen));
    const ample=larger.filter(b=>compatible(a,b,low,chosen));
    if(extra>0&&!ample.length)continue;
    completeHigh([...chosen,a],low,next,ample);
  }
}
function addLow(low,groups,available,high,large){
  if(low.length===need){leaves++;completeHigh([],low,high,large);return;}
  for(const x of available){
    if(groups.some(g=>{const no=g&~x,yes=g&x;return no&&yes>=2*(no&-no);}))continue;
    const trip=h=>low.every(r=>r&x&h);
    const nextHigh=high.filter(h=>size[x&h]===3&&trip(h));
    if(nextHigh.length<minR||(floor>=20&&nextHigh.reduce((a,b)=>a|b,0)!==FULL))continue;
    const d=low.length<singletonStart?0:deficit[low.length-singletonStart];
    const ample=large.filter(h=>size[x&h]>=3&&size[x&h]<=3+d&&trip(h));
    if(extra>0&&!ample.length)continue;
    const next=(low.length<singletonStart?available:six).filter(y=>[...low,x].every((z,i)=>size[y&z]===3+(i<singletonStart?0:(g[i-singletonStart][low.length+1-singletonStart]??0))&&[...low,x].slice(0,i).every(q=>q&y&z)));
    if(low.length<singletonStart-1&&next.length<singletonStart-1-low.length)continue;
    addLow([...low,x],groups.flatMap(g=>[g&x,g&~x].filter(Boolean)),next,nextHigh,ample);
  }
}
addLow([],[FULL],six,seven,larger);
return {surplus,leaves,candidates,coarse,profiles,survivors};
}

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
   if(hi.length<minHigh||(floor>=20&&hi.reduce((s,h)=>s|h,0)!==8191))continue;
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


function scan(u,eta){
 const c=u+eta-6, n=19-2*u-eta;
 let total=0;
 const candidates=[];
 const shapes=[[c,[],n],...(n>=2?[[c-1,[four],n-2]]:[]),
 ...(n>=4?[[c-2,[four,four],n-4],...sixComponents().map(a=>[c-1,[a],n-4])]:[])];
 for(const [twins,shape,rem] of shapes){
  if(twins<0)continue;
  for(const {m,e} of residual(rem)){
   const floor=33-2*eta-3*rem+2*e;
   const state=lowProfile(twins,[...shape,m],floor);total++;
   if(state.feasible)candidates.push({twins,shape,m,floor});
  }
 }
 return {total,candidates};
}


const exact=process.env.SCREEN_ONLY!=="1";
for(const u of [9,8,7]){
 if(Number.isFinite(wantedCorank)&&u!==wantedCorank)continue;
 for(let eta=19-2*u;eta>=0;eta--){
  if(Number.isFinite(wantedSurplus)&&eta!==wantedSurplus)continue;
  const {total,candidates}=scan(u,eta);
  console.log({u,eta,total,profiles:candidates.length});
  if(!exact){for(const x of candidates)console.log({u,eta,...x,first:true});continue;}
  const start=from??0,end=to??candidates.length;
  if(!Number.isInteger(start)||!Number.isInteger(end)||start<0||end<start||end>candidates.length)throw Error("Invalid profile range");
  for(let index=start;index<end;index++){
   const x=candidates[index];
   const result=check(eta,lift(0,[...x.shape,x.m]),x.twins);
   console.log({index,x:{u,eta,...x,first:true},...result});
   if(result.survivors!==0)throw Error("Unexcluded profile "+index);
  }
 }
}

}


highExact({log(x){console.log(JSON.stringify(x));}},...process.argv.slice(2).map(Number));
