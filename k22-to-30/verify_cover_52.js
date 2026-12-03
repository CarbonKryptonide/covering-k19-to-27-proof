
/*
C(52,27,3)=14：计算机辅助证明及可复核枚举
运行：node verify_cover_52.js，无需第三方包；枚举可能需数分钟。
没有做 Lean 形式化；历史优先权尚未确认。

Gardiner 的 Theorem 1(b) 已给 13≤C(52,27,3)≤14；只需排除 13 块。
文献：https://github.com/renidrag/covering/blob/d9886e4709b3987974e6920d98cb4df5345ef922/coverings/2k-minus-c-k-3/proof.md
其 Lemma 2 给点度数至少 6、点对共现至少 2。记 μ 为点对共现次数。

A. 假设某点对 e={p,q} 仅同属两块。两块为 e∪X、e∪Y，X、Y 各 25 点。
其他 11 块按仅含 p、仅含 q、两者皆无分为 P、Q、N。设 r=|P|+|Q|≥8，
s 为 X–Y 间 μ=2 的对数。它们的支撑块必须成 P–Q 对，且每对支撑块至多
支撑一个跨对，故 s≤30。实际跨对计数与逐块最大值之差 D 满足
D≤169r+182(11−r)−3·25²+s=127−13r+s≤53。
e 某端点若还有另一 μ=2 伙伴，后者的另一支撑块包含整个对侧，造成损失
169−25=144。另一 μ=2 对若完全在 X 或 Y，损失 182−50=132。
故 μ=2 对构成匹配，且支撑块不重叠，其他这种对均跨 X–Y，s≤floor(r/2)。

e 外的低度点（度 6）在其余五块中至少入两 P、两 Q，需 ≥74 次和对侧共现。
对侧计数在 P、Q 块记为 13+d，损失 d²；N 块 14+d，损失 d²+d。
把负 d 改为零只放宽计数。不含 N 时需非负偏差和≥9、损失≥17，因
h²≥3h−2；含一 N 时偏差和≥8，设 N 偏差 t，损失≥3(8−t)−8+t²+t≥15。
若 r≥9 则 D≤14，故 r=8、P/Q 各四块、N 三块、D≤23+s≤27。
两侧的正偏差块互不相交（各自偏差基准之和已≥可用容量），故低度点
不能两侧都有，否则损失≥30。至少有 7·52−13·27=13 个低度点，
除端点外至少 11 个都在同一侧 X。Y 点度数≥7，故在 11 块的 Y 计数
总和≥150，签名偏差和≥150−(8·13+3·14)=4。

每个跨对的两个支撑块的 Y 计数和为 26，偏差 d,−d。除跨对的 X
端点在两块内，其余 X 点在其中恰一块。低度点若未匹配则需与 Y
共现 ≥75 次，匹配时需 ≥74 次。给定五块且有 n 个 N，偏差和须分别
≥10−n、9−n。未匹配低度点每个支持最多容纳 2 人，因为每额外一人
占掉与其他点共现超过 3 的总预算 3；每个跨对只供一个匹配端点。
脚本 A 穷举签名偏差和低度支持，只有 s=0 的六个偏差剖面容纳
至少 11 点。这六个都只有六种支持，且至少五种须各容纳两人；
这些双胞耗尽低度超额，所以任意两个不同支持在五个残余块中须恰交二列
（此外都在固定的 X 块）。六个剖面都违反此条件。

B. 现在 μ≥3。用 Gardiner §7.4/7.6 的记号：L 为度 6 点、R 为它们
的关联矩阵，u=13−rank R，η 为高度点的总度数超额 Σ(d−7)，p 为与
至少一个高度点共现超过三次的低度点数。F 为与每个低度点恰交三次
的度 7 点。|L|=13+η，1≤u≤6，p+2u+η≤13，|F|≥39−2η−3p≥6u+η。
大小 g 的同支持度 7 类外部超额预算为 7(27−g)−3(52−g)=33−4g，
所以 g≤8。大小 8 的类不能与大小 ≥7 的另一类同存：预算 1
迫使支持交恰三块，其并集容量≤81−2(8+7)=51，无法覆盖 52 点。

低度超额矩阵 E 的非对角为 μ−3，行亏损为与高度点的超额，且
低度边权和加亏损恒为 3。A=3I+E 为半正定；其核由零亏损二部连通
分量的交替符号向量生成，分量两侧等大（两侧每顶点加权度均为 3），
故核正交于全 1。于是 A、RRᵀ=A+3J、中心化 Gram A+(3/13)J
同秩。零亏损二部分量数恰为 13+η−(13−u)=u+η，均为偶数个
顶点；大小 2 的分量两个点支持相同，简称双胞。

B1. 选 A 的满秩正定主子矩阵，记对应低度关联行为 r_i。其中心化
Gram 正定，故 W=span(1,r_i) 维数 14−u。F 的支持与 1 点积为 7，
与各 r_i 点积为 3，故仿射维数≤u−1。若 F 中任一支持 h 满足
h_j=1，则标准基 e_j 不在 W：如 e_j=α1+Σc_i r_i，s=Σc_i，
与 1、h 点积给 13α+6s=1、7α+3s=1，故 α=1,s=−2。
看 j 坐标有 Σc_i r_{ij}=0。与各 r_i 点积给 Ac=(r_{ij})；
这里 A 指所选主子矩阵。于是 cᵀAc=0，不可能。
因此固定 F 的共同列 h_j=1 会把仿射维数再降一，至多 u−2。
Gardiner Lemma 10b 在 u≤3 给共同列，由此 u=1 不可能，u=2
至多一类，u=3 至多两类，都低于 |F|≥6u 所需。
u=4 若有共同列，至多四类，至少 24 人又要求四类。投影到区分
这四个支持的两坐标，得到整个布尔正方形；实际列是常数、某坐标或其补。
同行权均为 7 迫使两个坐标各自都出现其正、反两种形式；因此常 1 列至多
5 个。相对顶点共用的列都是常 1，须覆盖所有 F 外的点。然而
52−|F|≤5(27−|F|) 与 |F|≥24 矛盾。

B2. u=4 若无共同列，Lemma 10b 给四个 F 类以及四个各含其中
三类的不同核心列。类大小限制给 |F|≤28，故 39−2η−3p≤28，
从而 p+η≥4。4+η 个偶数分量加上 p 个正亏损点后，仅剩
最多 5−η−p≤1 个低度点的空间。因此全是 4+η 个双胞及
5−η 个剩余低度点。脚本 B2 枚举四类大小和其余九列的类型；
允许空列但不许全四类。共 16 个大小分布、165 个列型。给定两个类
大小 a,b 和共列数 q，其共列要覆盖全体，先扣掉重复的 (q−1)(a+b)，
再对已知其他点扣去其重复。低度支持须与每个 F 类恰交三次；
放入 4+η 组双胞和 5−η 个其余低度支持后，对每对已知点，在
它们共列中的剩余容量至少应等于未知高度点数（每个都必须被这个点对覆盖）。
所有候选均失败。

B3. u=6：共有 6+η 个零亏损二部分量，p+η≤1。η=1 时为七组双胞
加一个度 8 高度点；η=0 时为六组双胞加一个低度单点，单点的
高度超额预算为 3。两种都至少需要五种度 7 支持。脚本 B3 检查
精确容量和超额，先通过粗容量的 2100、18960 个候选全部失败。

B4. u=5：p+η≤3。有 5+η 个零亏损二部分量，13+η 个低度点。
若 η=3,2，全为双胞，η=2 另余一个低度单点。η=1 或 0 时若有
非双胞分量，只有一个四点分量，四个交叉边权必为 1,2,2,1（零边
会分裂）。η=0 时该形状另有四个双胞及一个孤立点；η=1 时另有
五个双胞。两种都给同一个九支持交数图：四点的交数按权为 4 或 5，
其余交数均为 3。此时 F 至少 36（η=0：39−3；η=1：39−2），
至少五种 F 支持，且每块有 F 点。低度形状筛查 B4d 直接排除。
若全是双胞，η=1 时另余两点，其边权 e 为 0、1 或 2；若为 3 会生成
额外双胞分量。e>0 时至少 31+2e 个 F 点，至少五种 F 支持；
用 B4d 排除。η=0 时另余三点，三边权取 0,1,2，每点边权和≤3。
除全零外，有六种排序后的权组合；其 F 至少 30+2·(边权总和)，
至少五种 F 支持。B4d 枚举排除这六种。在这些 B4d 筛查中，
低度点加上全部非 F 高度点都不足 27，所以要求每块都有 F 点安全。

正 η 并且剩余低度点边权均零的情形，由 B4a 检查；所有度 7 支持
（包括与低度单点有超额者）至少五种，每列必有其一。B4a 按剩余总
高超额 η 枚举度数大于 7 的点，试每个度 7 支持的整数人数 1..8，
逐列要求精确 27 并消耗每个低度单点的超额预算 3。均失败。
η=0 且三个剩余单点互无超额时，F 至少 30，至多一个大小 8 类，
所以四种 F 支持至多容纳 8+3·7=29 人，需要至少五种。B4b 将
每个单点的高度超额预算 3 分配给非 F 高，检查允许重复的异常支持；
3360 个粗候选无一通过精细容量及超额。
由上述所有分支都无法得到 13 块，结合既有上下界即得等号。

枚举约定：一个整数的位记录支撑块，用交集的位数计算 μ。固定低度
支持的顺序时，已选低度支持相同的列可以任意互换，所以每组对新支持只
选定数量的前缀不会遗漏。对已建立的支持族，三重交非空是三元覆盖
必要条件；若同支持重复，则对相同支持的三重覆盖已包含在点对条件里。
*/

{
console.log("A");
const bit = (mask,index) => (mask >> index) & 1;
const lowMasks = [];
for (let mask = 0; mask < 2048; mask++) {
  const indices = Array.from({length:11},(_,i) => i).filter(i => bit(mask,i));
  const p = indices.filter(i => i < 4).length;
  const q = indices.filter(i => i >= 4 && i < 8).length;
  if (indices.length === 5 && p >= 2 && q >= 2) {
    lowMasks.push({mask,indices,n:5-p-q});
  }
}

function check(crossPairs) {
  const byMate = Array.from({length:crossPairs+1}, () => []);
  for (const m of lowMasks) {
    const hits = Array.from({length:crossPairs},(_,i) =>
      bit(m.mask,i)+bit(m.mask,i+4));
    if (hits.includes(0) || hits.filter(n => n === 2).length > 1) continue;
    const mate = hits.indexOf(2)+1;
    byMate[mate].push({...m,minimum:10-m.n-Number(mate > 0)});
  }
  const row = Array(11).fill(0);
  const groups = [
    Array.from({length:4-crossPairs},(_,i) => crossPairs+i),
    Array.from({length:4-crossPairs},(_,i) => 4+crossPairs+i),
    [8,9,10],
  ];
  let rows = 0, firstSurvivors = 0, survivors = 0;
  function test(total) {
    if (total < 4) return;
    rows++;
    const valid = byMate.map(group => group.filter(m =>
      m.indices.reduce((sum,j) => sum+row[j],0) >= m.minimum));
    const unmatched = valid[0];
    const bound = 2*unmatched.length + valid.slice(1).filter(x => x.length).length;
    if (bound < 11) return;
    firstSurvivors++;
    if (crossPairs === 0 && unmatched.length === 6 &&
        unmatched.some((x,i) => unmatched.slice(i+1).some(y =>
          x.indices.filter(j => bit(y.mask,j)).length !== 2))) return;
    survivors++;
  }
  function assignUnpaired(group,index,minimum,budget,total) {
    if (group === groups.length) {
      test(total);
      return;
    }
    const positions = groups[group];
    if (index === positions.length) {
      assignUnpaired(group+1,0,-6,budget,total);
      return;
    }
    for (let d=minimum;d<=6;d++) {
      const cost = d*d + (group === 2 ? d : 0);
      if (cost > budget) continue;
      row[positions[index]] = d;
      assignUnpaired(group,index+1,d,budget-cost,total+d);
    }
  }
  function assignPaired(index,minimum,budget) {
    if (index === crossPairs) {
      assignUnpaired(0,0,-6,budget,0);
      return;
    }
    for (let d=minimum;d<=4;d++) {
      const cost = 2*d*d;
      if (cost > budget) continue;
      row[index] = d;
      row[index+4] = -d;
      assignPaired(index+1,d,budget-cost);
    }
  }
  assignPaired(0,-4,23+crossPairs);
  return [crossPairs,rows,firstSurvivors,survivors];
}
for (let s=0;s<=4;s++) console.log(check(s));


}

{
console.log("B2");

const w = new Uint8Array(8192);
for (let i=1;i<w.length;i++) w[i]=w[i>>1]+(i&1);
const six = Array.from({length:8192},(_,i)=>i).filter(i=>w[i]===6);
const classBits=[1,2,4,8];
const core=[14,13,11,7];
const options=Array.from({length:15},(_,i)=>i).sort((a,b)=>w[b]-w[a]||a-b);
const pairs=classBits.flatMap((a,i)=>classBits.slice(i+1).map((b,j)=>[a,b,i,i+j+1]));
let distributions=0, families=0, survivors=0, lowProfiles=0, highProfiles=0;
const byEta=Array(5).fill(0), survivorsByEta=Array(5).fill(0), examples=[];
for(let a=6;a<=8;a++)for(let b=1;b<=Math.min(a, a===8?6:7);b++)
for(let c=1;c<=b;c++)for(let d=1;d<=c;d++){
  const sizes=[a,b,c,d], total=a+b+c+d;
  if(total<24)continue;
  distributions++;
  const budgets=sizes.map(n=>33-4*n);
  const limit=pairs.map(([_,__,i,j])=>1+Math.min(Math.floor(budgets[i]/sizes[j]),Math.floor(budgets[j]/sizes[i])));
  const counts=[0,0,0,0,0,0], rowSums=[0,0,0,0];
  function emit(trace) {
    if(counts.some((n,i)=>n<1||(n===1&&sizes[pairs[i][2]]+sizes[pairs[i][3]]>14)))return;
    families++;
    const f=classBits.map(b=>trace.reduce((m,t,i)=>m|((t&b)?1<<i:0),0));
    const mixed=pairs.map(([_,__,i,j])=>f[i]&f[j]);
    const low=six.filter(x=>f.every(y=>w[x&y]===3)&&mixed.every(y=>x&y));
    if (low.length<4) return;
    const countsByMask=low.map(x=>mixed.map(y=>w[x&y]));
    for(let eta=0;eta<=Math.min(4,total-24);eta++){
      byEta[eta]++;
      const twins=4+eta;
      const duplicateBudgets=mixed.map((m,i)=>{
        const [,__,j,l]=pairs[i];
        return w[m]*27-(w[m]-1)*(sizes[j]+sizes[l])-52;
      });
      const regularDuplicateCosts=mixed.map((m,i)=>f.reduce((sum,h,j)=>{
        return sum+((j===pairs[i][2]||j===pairs[i][3])?0:sizes[j]*(w[m&h]-1));
      },0));
      const remain=duplicateBudgets.map((n,i)=>n-regularDuplicateCosts[i]);
      if(remain.some(n=>n<0))continue;

      const remainingHigh = 52-13-eta-total;
      const fullHigh=Array.from({length:8192},(_,x)=>x).filter(x=>
        w[x]>=7&&w[x]<=7+eta&&f.every(y=>w[x&y]>=3)&&mixed.every(y=>x&y));
      function addSingletons(twinMasks, chosen, available, remaining, degrees) {
        if(chosen.length===5-eta){
          if(degrees.reduce((n,r)=>n+3-r,0)<remainingHigh-eta)return false;
          const known=[
            ...f.map((h,i)=>[h,sizes[i]]),
            ...twinMasks.map(h=>[h,2]),
            ...chosen.map(h=>[h,1]),
          ];
          const capacity=Array.from({length:13},(_,j)=>27-known.reduce(
            (n,[r,count])=>n+((r&(1<<j))?count:0),0));
          if(capacity.some(n=>n<0))return false;
          if(known.some(([a],i)=>known.slice(i).some(([b],j)=>{
            if(j===0&&known[i][1]===1)return false;
            return capacity.reduce((n,s,k)=>n+(((a&b)&(1<<k))?s:0),0)<remainingHigh;
          })))return false;
          lowProfiles++;
          const hi=fullHigh.filter(h=>twinMasks.every(x=>w[h&x]===3)&&
            chosen.every((x,i)=>w[h&x]>=3&&w[h&x]-3<=3-degrees[i])&&
            (w[h]>7||chosen.some(x=>w[h&x]>3))&&
            known.every(([a],i)=>known.slice(i+1).every(([b])=>h&a&b)));
          if(!hi.length||capacity.some((n,j)=>n>0&&hi.every(h=>!(h&(1<<j)))))return false;
          highProfiles++;
          return true;
        }
        for(let j=0;j<available.length&&chosen.length+available.length-j>=5-eta;j++){
          const i=available[j],x=low[i];
          const next=remaining.map((n,k)=>n-(countsByMask[i][k]-1));
          if(next.some(n=>n<0))continue;
          const excess=chosen.map(y=>w[x&y]-3), totalExcess=excess.reduce((a,b)=>a+b,0);
          if(totalExcess>3||degrees.some((d,k)=>d+excess[k]>3))continue;
          const pool=available.slice(j+1).filter(q=>w[low[q]&x]>=3&&
            f.every(y=>y&low[q]&x)&&[...twinMasks,...chosen].every(z=>z&low[q]&x));
          if(addSingletons(twinMasks,[...chosen,x],pool,next,[...degrees.map((d,k)=>d+excess[k]),totalExcess]))return true;
        }
        return false;
      }
      function visit(chosen,available,remaining) {
        if(chosen.length===twins) {
          const pool=low.flatMap((x,i)=>chosen.every(y=>w[x&y]===3&&f.every(z=>z&x&y))&&
            chosen.every((y,j)=>chosen.slice(j+1).every(z=>x&y&z))?[i]:[]);
          return addSingletons(chosen,[],pool,remaining,[]);
        }
        for(let j=0;j<available.length&&chosen.length+available.length-j>=twins;j++){
          const i=available[j], x=low[i];
          const next=remaining.map((n,k)=>n-2*(countsByMask[i][k]-1));
          if(next.some(n=>n<0))continue;
          const pool=available.slice(j+1).filter(q=>w[low[q]&x]===3&&
            f.every(y=>y&low[q]&x)&&chosen.every(z=>z&low[q]&x));
          if(visit([...chosen,x],pool,next))return true;
        }
        return false;
      }
      if(!visit([],low.map((_,i)=>i),remain))continue;
      survivors++;survivorsByEta[eta]++;
      if(examples.length<8)examples.push({sizes,eta,trace,low:low.length});
    }
  }
  function visit(trace,first){
    const left=13-trace.length;
    if(left===0){if(rowSums.every(n=>n===4))emit(trace);return;}
    for(let z=first;z<options.length;z++){
      const t=options[z];
      const tags=classBits.map(b=>Boolean(t&b));
      if(rowSums.some((n,i)=>n+Number(tags[i])>4||n+Number(tags[i])+left-1<4))continue;
      const p=pairs.map(([u,v])=>Boolean((t&u)&&(t&v)));
      if(counts.some((n,i)=>n+Number(p[i])>limit[i]||n+Number(p[i])+left-1<1))continue;
      const costs=pairs.reduce((cost,[_,__,i,j],k)=>{
        const extra=Math.max(0,counts[k]+Number(p[k])-1);
        cost[i]+=sizes[j]*extra;cost[j]+=sizes[i]*extra;return cost;
      },[0,0,0,0]);
      if(costs.some((n,i)=>n>budgets[i]))continue;
      tags.forEach((on,i)=>{if(on)rowSums[i]++});
      p.forEach((on,i)=>{if(on)counts[i]++});
      visit([...trace,t],z);
      tags.forEach((on,i)=>{if(on)rowSums[i]--});
      p.forEach((on,i)=>{if(on)counts[i]--});
    }
  }
  visit(core,0);
}
console.log({distributions,families,byEta,survivors,survivorsByEta,lowProfiles,highProfiles,examples});

}

{
console.log("B3");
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

function verify(k, hasSingleton, hasDegreeEight, lowCount) {
  const cap = Math.floor((k + 6) / 4);
  const minHigh = 5;
  let leaves = 0, families = 0, survivors = 0, exact = 0;
  const columns = Array.from({length:13},(_,i)=>1<<i);
  function fits(chosen, low, exceptional) {
    const exceptionalMasks = exceptional.filter(h => !hasDegreeEight ||
      chosen.every((a,i) => size[a&h]>=3 && low.every(r=>r&a&h) &&
        chosen.slice(i+1).every(b=>a&b&h)));
    for (const h of exceptionalMasks) {
      const capacity = columns.map(bit => k - Number(Boolean(bit&h)) -
        low.reduce((n,r,i)=>n+((r&bit)?(hasSingleton && i===lowCount-1?1:2):0),0));
      const excess = chosen.map(a => hasSingleton ? size[a&low[lowCount-1]]-3 : 0);
      function search(i, remainingExcess) {
        if (i===chosen.length) return remainingExcess === 0 && capacity.every(n=>n===0);
        const a=chosen[i];
        let min=1,max=cap;
        for (const [j,bit] of columns.entries()) {
          const left=chosen.slice(i+1).filter(m=>m&bit).length;
          if (a&bit) {
            min=Math.max(min,capacity[j]-cap*left);
            max=Math.min(max,capacity[j]-left);
          } else if(capacity[j]<left || capacity[j]>cap*left) return false;
        }
        if(excess[i]) max=Math.min(max,Math.floor(remainingExcess/excess[i]));
        for(let n=min;n<=max;n++){
          for(const [j,bit] of columns.entries()) if(a&bit) capacity[j]-=n;
          const ok=search(i+1,remainingExcess-n*excess[i]);
          for(const [j,bit] of columns.entries()) if(a&bit) capacity[j]+=n;
          if(ok)return true;
        }
        return false;
      }
      if(search(0,hasSingleton?3:0)) return true;
    }
    return false;
  }

  function addLow(low, groups, available, high, exceptional) {
    if (low.length === lowCount) {
      leaves++;
      addHigh([], high, low, exceptional);
      return;
    }
    for (const x of available) {
      // Equivalent columns: use a prefix of each group.
      if (groups.some(g => {
        const excluded = g & ~x, included = g & x;
        return excluded && included >= 2*(excluded & -excluded);
      })) continue;
      const intersects = (h, n) => (n === 3 ||
        (hasSingleton && low.length === lowCount-1 && n > 3)) &&
        low.every(y => h & x & y);
      const nextHigh = high.filter(h => intersects(h, size[x & h]));
      if (nextHigh.length < minHigh || nextHigh.reduce((a,b) => a | b, 0) !== FULL) continue;
      const nextExceptional = hasDegreeEight === 1
        ? exceptional.filter(h => (size[h & x] === 3 || hasSingleton && low.length === lowCount-1 && size[h & x] > 3) && low.every(y => h & x & y))
        : exceptional;
      if (!nextExceptional.length) continue;
      const nextAvailable = available.filter(y => size[x & y] === 3 &&
        low.every(z => x & y & z));
      if (nextAvailable.length < lowCount - 1 - low.length) continue;
      const nextGroups = groups.flatMap(g => [g & x, g & ~x].filter(Boolean));
      addLow([...low, x], nextGroups, nextAvailable, nextHigh, nextExceptional);
    }
  }

  function addHigh(chosen, available, low, exceptional) {
    if (chosen.length + available.length < minHigh) return;
    if (chosen.length >= minHigh) {
      families++;
      const enough = Array.from({length: 13}, (_, j) => {
        const bit = 1 << j;
        const fromLow = low.reduce((total, mask, i) => total +
          ((mask & bit) ? (hasSingleton && i === lowCount-1 ? 1 : 2) : 0), 0);
        return fromLow + cap * chosen.filter(h => h & bit).length +
          hasDegreeEight >= k;
      }).every(Boolean);
      if (enough) {survivors++; if(fits(chosen,low,exceptional))exact++;}
    }
    for (let i = 0; i < available.length; i++) {
      const a = available[i];
      const next = available.slice(i + 1).filter(b => size[a & b] >= 3 &&
        low.every(r => r & a & b) && chosen.every(c => a & b & c));
      addHigh([...chosen, a], next, low, exceptional);
    }
  }

  addLow([], [FULL], six, seven, hasDegreeEight === 1 ? eight : [0]);
  return [k, hasSingleton, hasDegreeEight, leaves, families, survivors, exact];
}
for (const args of [[27,0,1,7], [27,1,0,7]]) console.log(verify(...args));



}

{
console.log("B4a");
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


function check(surplus) {
const singletonStart = 5 + surplus;
const larger = Array.from({length:surplus},(_,i)=>masksOf(8+i)).flat();
const columns = Array.from({length:13},(_,i)=>1<<i);
let leaves=0, candidates=0, coarse=0, profiles=0, survivors=0;
function compatible(a,b,low,chosen) {
  return size[a&b]>=3 && low.every(r=>r&a&b) && chosen.every(r=>r&a&b);
}
function fits(chosen,low,exceptional) {
  const left=columns.map(bit=>27-low.reduce((n,r,i)=>n+((r&bit)?(i>=singletonStart?1:2):0),0)-
    exceptional.filter(r=>r&bit).length);
  const coverage=chosen.map((_,i)=>columns.map(bit=>chosen.slice(i+1).filter(x=>x&bit).length));
  const singletons=low.slice(singletonStart);
  const budget=singletons.map(s=>3-exceptional.reduce((n,r)=>n+size[r&s]-3,0));
  function visit(i,balance) {
    if(balance.some(n=>n<0))return false;
    if(i===chosen.length)return balance.every(n=>n===0)&&left.every(x=>x===0);
    let lo=1,hi=8;
    for(let j=0;j<13;j++){
      const count=coverage[i][j];
      if(chosen[i]&columns[j]){
        lo=Math.max(lo,left[j]-8*count);
        hi=Math.min(hi,left[j]-count);
      }else if(left[j]<count||left[j]>8*count)return false;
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
  if(chosen.length+available.length<5||low.slice(singletonStart).some(s=>chosen.reduce((n,r)=>n+size[r&s]-3,0)>3))return;
  if(chosen.length>=5){
    candidates++;
    if(columns.every(bit=>low.reduce((n,r,i)=>n+((r&bit)?(i>=singletonStart?1:2):0),0)+
        8*chosen.filter(r=>r&bit).length+surplus>=27)){
      coarse++;
      function exceptions(selection,pool,remaining) {
        if(remaining===0){
          profiles++;
          if(fits(chosen,low,selection)){survivors++;console.log({chosen,low,selection});}
          return;
        }
        for(let i=0;i<pool.length;i++){
          const a=pool[i], excess=size[a]-7;
          if(excess>remaining)continue;
          const next=pool.slice(i).filter(b=>compatible(a,b,low,[...chosen,...selection]));
          exceptions([...selection,a],next,remaining-excess);
        }
      }
      exceptions([],larger,surplus);
    }
  }
  for(let i=0;i<available.length;i++){
    const a=available[i];
    const next=available.slice(i+1).filter(b=>compatible(a,b,low,chosen));
    const ample=larger.filter(b=>compatible(a,b,low,chosen));
    if(!ample.length)continue;
    completeHigh([...chosen,a],low,next,ample);
  }
}
function addLow(low,groups,available,high,large){
  if(low.length===8){leaves++;completeHigh([],low,high,large);return;}
  for(const x of available){
    if(groups.some(g=>{const no=g&~x,yes=g&x;return no&&yes>=2*(no&-no);}))continue;
    const filter=h=>(low.length>=singletonStart?size[x&h]>=3:size[x&h]===3)&&low.every(r=>r&x&h);
    const nextHigh=high.filter(filter);
    if(nextHigh.length<5||nextHigh.reduce((a,b)=>a|b,0)!==FULL)continue;
    const ample=large.filter(filter);
    if(!ample.length)continue;
    const next=available.filter(y=>size[y&x]===3&&low.every(z=>z&x&y));
    if(next.length<7-low.length)continue;
    addLow([...low,x],groups.flatMap(g=>[g&x,g&~x].filter(Boolean)),next,nextHigh,ample);
  }
}
addLow([],[FULL],six,seven,larger);
return {surplus,leaves,candidates,coarse,profiles,survivors};
}
for (const surplus of [3,2,1]) console.log(check(surplus));


}

{
console.log("B4b");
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

function verify() {
  const k = 27;
  const cap = Math.floor((k + 6) / 4);
  const minHigh = 5;
  const exceptionCap = 9;
  let leaves = 0, families = 0, survivors = 0;



  let exactProfiles=0, exactSurvivors=0;
  const cols=Array.from({length:13},(_,j)=>1<<j);
  function compatible(a,b,low,chosen){
    return size[a&b]>=3&&low.every(r=>r&a&b)&&chosen.every(r=>r&a&b);
  }
  function fits(chosen,remaining){
    const tail=chosen.map((_,i)=>cols.map(b=>chosen.slice(i+1).filter(h=>h&b).length));
    function sizeClass(i,usedEight) {
      if(i===chosen.length)return remaining.every(n=>n===0);
      let lo=1,hi=usedEight?7:8;
      for(const [j,b] of cols.entries()){
        const count=tail[i][j];
        const max=7*count+Number(count>0&&!usedEight);
        if(chosen[i]&b){
          lo=Math.max(lo,remaining[j]-max);
          hi=Math.min(hi,remaining[j]-count);
        }else if(remaining[j]<count||remaining[j]>max)return false;
      }
      for(let q=lo;q<=hi;q++){
        for(const [j,b] of cols.entries())if(chosen[i]&b)remaining[j]-=q;
        const ok=sizeClass(i+1,usedEight||q===8);
        for(const [j,b] of cols.entries())if(chosen[i]&b)remaining[j]+=q;
        if(ok)return true;
      }
      return false;
    }
    return sizeClass(0,false);
  }
  function complete(chosen,low,available){
    if(chosen.length+available.length<5)return;
    if(chosen.length>=5){
      families++;
      const capacity=cols.map(b=>27-low.reduce((n,r,i)=>n+((r&b)?(i<5?2:1):0),0));
      const highCap=cols.map(b=>{const hits=chosen.filter(h=>h&b).length;return 7*hits+Number(hits>0)});
      if(capacity.every((n,j)=>n<=highCap[j]+9)){
        survivors++;
        const singleton=low.slice(5);
        const exceptional=seven.filter(h=>low.slice(0,5).every(r=>size[r&h]===3)&&
          singleton.every(r=>size[r&h]>=3)&&singleton.some(r=>size[r&h]>3)&&
          low.every((r,i)=>low.slice(i+1).every(q=>r&q&h))&&
          chosen.every((a,i)=>compatible(a,h,low,chosen.slice(i+1))));
        function addEx(sel,pool,budget,need){
          if(budget.every(n=>n===0)){
            exactProfiles++;
            if(fits(chosen,[...need])){exactSurvivors++;console.log({chosen,low,sel});}
            return;
          }
          if(need.some((n,j)=>n>highCap[j]+budget.reduce((a,b)=>a+b,0)))return;
          for(let i=0;i<pool.length;i++){
            const h=pool[i],cost=singleton.map(r=>size[r&h]-3);
            if(cost.some((n,j)=>n>budget[j]))continue;
            const next=pool.slice(i+1).filter(q=>compatible(q,h,low,[...chosen,...sel]));
            for(let multiplicity=1;cost.every((n,j)=>n*multiplicity<=budget[j]);multiplicity++){
              addEx([...sel,h],next,budget.map((n,j)=>n-cost[j]*multiplicity),
                need.map((n,j)=>n-((h&cols[j])?multiplicity:0)));
            }
          }
        }
        addEx([],exceptional,[3,3,3],capacity);
      }
    }
    for(let i=0;i<available.length;i++){
      const h=available[i];
      complete([...chosen,h],low,available.slice(i+1).filter(q=>compatible(q,h,low,chosen)));
    }
  }
function addLow(low,groups,available,high,large){
  if(low.length===8){leaves++;complete([],low,high);return;}
  for(const x of available){
    if(groups.some(g=>{const no=g&~x,yes=g&x;return no&&yes>=2*(no&-no);}))continue;
    const filter=h=>size[x&h]===3&&low.every(r=>r&x&h);
    const nextHigh=high.filter(filter);
    if(nextHigh.length<5||nextHigh.reduce((a,b)=>a|b,0)!==FULL)continue;
    const next=available.filter(y=>size[y&x]===3&&low.every(z=>z&x&y));
    if(next.length<7-low.length)continue;
    addLow([...low,x],groups.flatMap(g=>[g&x,g&~x].filter(Boolean)),next,nextHigh,[]);
  }
}

  addLow([],[FULL],six,seven,[]);
  return {leaves,families,survivors,exactProfiles,exactSurvivors};
}
console.log(verify());


}

{
console.log("B4d");
const size = Array.from({length:8192},(_,i)=>i.toString(2).replace(/0/g,"").length);
const six = size.flatMap((n,i)=>n===6?[i]:[]);
const seven = size.flatMap((n,i)=>n===7?[i]:[]);
function verify(n,ex,tag){
 let leaves=0;
 const hit=(a,b)=>size[a&b];
 function recur(L,G,A,H){
  if(L.length===n){leaves++;return;}
  for(const x of A){
   if(G.some(g=>{const a=g&~x,b=g&x;return a&&b>=2*(a&-a)}))continue;
   const h=H.filter(y=>hit(x,y)===3&&L.every(z=>z&x&y));
   if(h.length<5||h.reduce((a,b)=>a|b,0)!==8191)continue;
   const i=L.length,j=i+1;
   const a=six.filter(y=>hit(x,y)===3+ex(i,j)&&L.every((z,k)=>hit(y,z)===3+ex(k,j)&&z&x&y&&L.slice(k+1).every(w=>w&z&y)));
   recur([...L,x],G.flatMap(g=>[g&x,g&~x].filter(Boolean)),a,h);
  }
 }
 recur([],[8191],six,seven);
 console.log(tag,leaves);
 if(leaves!==0)throw Error("A surviving shape: "+tag);
}
verify(9,(i,j)=>i>=5&&i<=6&&j>=7&&j<=8?((i+j)%2?1:2):0,"four-cycle");
for(const e of [1,2]) verify(8,(i,j)=>i===6&&j===7?e:0,"eta1/e="+e);
for(let a=0;a<=2;a++)for(let b=a;b<=2;b++)for(let c=b;c<=2;c++){
 if(!c||b+c>3)continue;
 verify(8,(i,j)=>i===5&&j===6?a:i===5&&j===7?b:i===6&&j===7?c:0,"eta0 edges="+[a,b,c]);
}
}

