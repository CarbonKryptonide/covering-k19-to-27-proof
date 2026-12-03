/*
三元覆盖数 C(54,28,3)=14：计算机辅助证明及复核脚本
运行：node verify_cover_54.js（无需第三方包）。
不判断历史优先权，也不声称此证明已形式化。

记 μ(x,y) 为两点共同出现的块数，点的度数为包含该点的块数。
Rob Gardiner 的 Theorem 1(b) 给出 13 ≤ C(54,28,3) ≤ 14。
参考：https://github.com/renidrag/covering/blob/d9886e4709b3987974e6920d98cb4df5345ef922/coverings/2k-minus-c-k-3/proof.md
以下排除 13 块。由其 Lemma 2，点的度数至少 6，μ≥2。

A. 排除 μ=2 的点对。
若 e={p,q} 满足 μ=2，两个支撑块必为 e∪X、e∪Y；X、Y 各 26 点，
不交且覆盖其余点。其他 11 块分为仅含 p、仅含 q、两者皆无的 P,Q,N。
因 p,q 的度数至少 6，|P|,|Q|≥4。每个跨 X–Y 的 μ=2 点对的
两个支撑块必须覆盖全体点，故一块在 P，一块在 Q，且交恰为这两点。
因此这类跨对数 s≤|P||Q|≤30。
令 D 为 11 块实际跨对计数相对于各块最大可能值之总损失。
对 P,Q 的块上限为 floor(27²/4)=182，对 N 为 196；
跨对总计数至少 3·26²−s，故 D≤8·182+3·196−3·26²+s=16+s≤46。
若 e 任一端点还有另一 μ=2 伙伴，其两个支撑块中一个是 e∪X
或 e∪Y，另一个包含那两点及对侧全部 26 点，损失至少 182−26。
因此所有 μ=2 对的端点互不重叠。若另一 μ=2 对完全位于 X 或 Y，
同理第二个支撑块损失 196−2·26。故没有一个块可以支撑两组
μ=2 对。全体最多六对，固定 e 的 s≤5、D≤21。

总点度 13·28 迫使至少 14 个度 6 点。设 x∈X 为 e 外的度 6 点；
它与 p、q 各至少共现三次，故除 e∪X 外的五块中至少两块来自
P、两块来自 Q。x 须与对侧的点至少共现 3·26−1=77 次。对这
五块，令 h=max(0, 对侧点数−14)，则 sum h≥7。端点块的损失
至少 h(h+1)，N 块至少 h²。利用 h(h+1)≥4h−2：若没有 N 块，
总损失至少 18；若有一个 N 块、其 h=t，至少 16+(t−2)²。
此下界实际上只需合计 h>0 的块的损失，因为其余项取 0。
正偏差块不能同时在 X、Y 两侧都超过 14 点。若两侧都有度 6 点，
两组损失至少 32>D，矛盾。故至少 12 个度 6 点在同一侧。
任取其中一点，它的五块必有某端点块 h≥2 或某 N 块 h≥3；
不然 sum h≤6。这块至多容纳低度点一侧的 11 点，并损失至少 6。
若任一同侧低度点不在其中，它的五块另外损失至少 16，矛盾。
于是 12 点须同处最多容纳 11 点的一块，矛盾。

B. 从此 μ≥3。沿用 Gardiner 式 (18)–(20) 的记号：L 为度 6 点集，
R 为其 0–1 关联矩阵，u=13−rank R，η 为度数超过 7 的超额总数，
p 为对某高度点存在正超额的低度点数。F 为与每个低度点恰共现
三次的度 7 点。公式的推导亦适用于 k=28：
|L|=14+η，p+2u+η≤12，u≥1，|F|≥40−2η−3p≥4+6u+η。
F 支持向量仿射维数≤u−1，至多 2^(u−1) 种。任一度 7 同支持
类有 g≤floor((28+6)/4)=8 人；外部点对该支持的超额总和是
7(28−g)−3(54−g)=34−4g。两类若分别大小 g,h，共现三次时，
三块并集大小至多 84−2(g+h)，但须覆盖全体点。

低度超额图的边权为 μ−3，每点低度边权和加上对高度点的超额
（亏损）恰为 3。由 Gardiner Lemma 5 与中心化 Gram 矩阵，
3I+E 的零空间维数至少 |L|−rank R=u+1+η。这等于零亏损二部
连通分量数；每个分量至少两点，且两侧同大（每点的加权度为 3）。
两点分量中两点同属 6 块，简称双胞。

u=1：一类最多 8，低于 10。
u=2：两类各需 8，因大小 8 的类超额仅 2，两类恰共现三次，
三块并集至多 52，矛盾。以下也可用“两类不能都为 8”。
u=3：|F|≥22。若有四类，其两坐标投影给出布尔正方形。在
四顶点上，各列是二值仿射函数，只能为常数、坐标或坐标补。
因行度相同，每个变化坐标及其补在全体列中出现次数相同，故
每行至少两列属于变化坐标，常 1 列至多五个。相对顶点共同
出现的块只能是常 1 列，须覆盖 F 外所有点；但
54−|F|≤5(28−|F|) 在 |F|≥22 时不成立。故恰三类，大小 8,7,7，
|F|=22、η=0、p=6。每类与其他两类恰共现三次（超额预算不足
以与另一整类多共现一次）。含大小 8 类的两对中，每对的
三块并集上界 54 恰取等；该对两类以外的点恰在其中一块。
第三类也在恰一个这样的块中，故三类共有一列；三两独有
部分各二列，三单类独有部分也各二列，合计 13 列。
有四个双胞、六个单点；18 个 F 外高度点耗完六单点的超额，
所以十个不同低度支持两两共现三次。记 A 为大小 8 的类。
对任一低度支持，它在 AB 和 AC 共列中各取恰一列，并与每类
支持交三。结合总权 6，解这些整数等式可知，它从 BC 独有区
必取一列。若取三类共列，则还取 A 独有的两列，然后在 BC、
B、C 各取一列。此种两支持要交三，后三选择必须全相反，
至多两种。若不取三类共列，则六个双列区域各取一列，
要交三需汉明距离三，任意两种的奇偶性相反，亦至多两种。
合计最多四种，达不到十种。

u=4：|F|≥28。如果有 F 共块，则 |F|=28，η=0，p=4。五个双胞
和四个单点产生九个不同低度支持。12 个 F 外高度点耗尽这
四个单点的超额，所以低度支持两两交三。去掉 F 共块，九个
低度支持为 12 坐标中的六子集，改写成 ±1 行后两两正交，
且与全 1 行正交。F 的每类支持去掉共块也只余六列，改成
±1 行后位于前述十行的二维正交补。二维子空间至多含四个
符号向量（取两个能确定向量的坐标），并成反向对。反向对
意味着原支持只共用 F 共块，违反 μ≥3。故最多两类，不可能。
若无共块，Gardiner Lemma 10b 给四类，并有四个不同核心块，
每块含四类的其中三类。不能有两个大小 8 的类，所以大小
只能是 8,7,7,7；7,7,7,7；或 8,7,7,6。前两种所有类对共现
恰三次，去掉核心块后剩余九列、16 个类关联、六次类对关联。
含 m 类的非空列至少贡献 m−1 次类对关联，故需至少十列。
第三种也仅可能有一对 7–6 多共现一次（大小 6 类超额仅 10）。
于是上述计数恰等，九列均非空，均含一类或两类，且六种类对
分别出现一次，只有一对 7–6 出现两次。加上核心块后各类有
七列，故固定到代码中的 traces（位依次代表 8、7、7、6）。
此时有五个双胞；选其代表，均与四类共现恰三次，因为双胞
内部耗光低度超额。和大小 8 类组成的两组 8–7 的三块并集
必须覆满 54 点，故每低度支持恰取该对共同列之一。
脚本对这些必要条件做小规模枚举：只有 20 个候选，至多能
选出三个两两与三重覆盖兼容的低度代表，少于五个。

u=5,6：从 u+1+η 个零亏损二部分量和 |L|=14+η，得到：
- u=6 时 η=0，七组双胞。
- u=5、η=2 时八组双胞；至多两个度数超过 7 的高度点。
- u=5、η=1 时七组双胞加一孤立低度点；一个度 8 点。
- u=5、η=0 时，六组双胞加两个低度孤立于双胞的单点，
  或五组双胞加一个 4 点零亏损二部分量。后者的两侧各二点，
  只能是两侧间的四条边，权交错为 1,2,2,1（缺边会分裂）。
  两个单点间的超额 e∈{0,1,2}；否则七组双胞与 rank R=8
  冲突。两单点各有 3−e 超额留给高度点；只有出现正超额的
  高度点可不满足 F 的约束，所以例外点至多 6−2e。
在每种情形，枚举低度支持与符合必要条件的度 7 支持集合。
每块必须有一个枚举的度 7 支持，因为全部低度点加上未枚举的
例外点不足 28。允许同一支持满额容纳 8 人，对度 8 等例外点
先允许它们出现在每列。如果 e=0，还要把例外度 7 支持实际
填入，以两单点各 3 的超额作预算。这是放宽后的必要测试；
全部 13 块都达到 28 的候选为零。这排除了剩余情形。
*/
"use strict";
const K=28, FULL=8191, CAP=8;
const bits=Array.from({length:FULL+1},(_,i)=>i.toString(2).replace(/0/g,"").length);
const ofWeight=w=>bits.flatMap((n,i)=>n===w?[i]:[]);
const six=ofWeight(6), seven=ofWeight(7), eight=ofWeight(8);
const cols=Array.from({length:13},(_,j)=>1<<j);
const coversPairs=(mask,rows)=>rows.every((r,i)=>rows.slice(i+1).every(s=>mask&r&s));
const zero=()=>0;

function check(name, weights, excess, exceptionCap, permitted, exceptional, singletonBudget) {
  let leaves=0,families=0,relaxed=0,remaining=0;
  const minHigh=Math.ceil((54-weights.reduce((a,b)=>a+b)-exceptionCap)/CAP);
  function outer(L,G,A,H,E) {
    const i=L.length;
    if(i===weights.length){
      leaves++;
      const lowCounts=cols.map(b=>L.reduce((n,l,i)=>n+((l&b)?weights[i]:0),0));
      function high(S,A){
        if(S.length+A.length<minHigh)return;
        if(S.length>=minHigh){
          families++;
          const short=cols.map((b,j)=>Math.max(0,K-lowCounts[j]-CAP*S.filter(h=>h&b).length));
          if(short.every(d=>d<=exceptionCap)){
            relaxed++;
            if(!singletonBudget)remaining++;
            else {
              const [a,b]=L.slice(-2);
              const C=seven.filter(h=>bits[h&a]>=3&&bits[h&b]>=3&&bits[h&a]+bits[h&b]>6&&L.slice(0,-2).every(l=>bits[l&h]===3)&&coversPairs(h,L)&&S.every(s=>bits[s&h]>=3&&L.every(l=>s&l&h))&&coversPairs(h,S));
              function mixed(X,P,da,db,def){
                if(def.some(d=>d>da+db))return false;
                if(!da&&!db)return true;
                for(let i=0;i<X.length;i++){
                  const h=X[i],p=bits[h&a]-3,q=bits[h&b]-3;
                  if(p>da||q>db)continue;
                  const next=X.slice(i).filter(s=>bits[s&h]>=3&&L.every(l=>l&s&h)&&S.every(l=>l&s&h)&&P.every(l=>l&s&h));
                  if(mixed(next,[...P,h],da-p,db-q,def.map((d,j)=>Math.max(0,d-Number(Boolean(h&cols[j]))))))return true;
                }
                return false;
              }
              if(mixed(C,[],singletonBudget,singletonBudget,short))remaining++;
            }
          }
        }
        for(let i=0;i<A.length;i++){
          const h=A[i];
          high([...S,h],A.slice(i+1).filter(s=>bits[s&h]>=3&&L.every(l=>l&s&h)&&S.every(l=>l&s&h)));
        }
      }
      high([],H);
      return;
    }
    for(const a of A){
      // Only permute coordinates indistinguishable to all selected lows.
      if(G.some(g=>{const e=g&~a,p=g&a;return e&&p>=2*(e&-e)}))continue;
      const nextH=H.filter(h=>permitted(i,bits[a&h])&&L.every(l=>l&a&h));
      if(nextH.length<minHigh)continue;
      // If permitted() allows excess at some low, H may include exceptional masks.
      // A real regular high must still occur in every block.
      if(nextH.reduce((u,v)=>u|v,0)!==FULL)continue;
      const nextE=E.filter(h=>!exceptional||(exceptional(i,bits[a&h])&&L.every(l=>l&a&h)));
      if(!nextE.length)continue;
      const nextA=six.filter(b=>L.every((l,j)=>bits[b&l]===3+excess(j,i+1)&&L.slice(j+1).every(t=>l&t&b))&&bits[a&b]===3+excess(i,i+1)&&L.every(l=>l&a&b));
      const nextG=G.flatMap(g=>[g&a,g&~a].filter(Boolean));
      outer([...L,a],nextG,nextA,nextH,nextE);
    }
  }
  outer([],[FULL],six,seven,exceptional?eight:[0]);
  console.log(name,leaves,families,relaxed,remaining);
  if(remaining!==0)throw new Error("Unresolved case: "+name);
}
const eq3=(i,n)=>n===3;
const twin=n=>Array(n).fill(2);
check("u6",twin(7),zero,0,eq3,null,0);
check("u5 η2",twin(8),zero,2,eq3,null,0);
// Allow excess for any degree-seven point at the sole singleton.
// Count the single degree-eight point as present in every column.
check("u5 η1",[...twin(7),1],zero,1,(i,n)=>i===7?n>=3:n===3,(i,n)=>i===7?n>=3:n===3,0);
check("u5 η0, four-cycle",[...twin(5),1,1,1,1],(i,j)=>{
  if(i<5||j>=9||i>6||j<7)return 0;
  return (i+j)%2?1:2;
},0,eq3,null,0);
for(const e of [0,1,2])
  check("u5 η0, e="+e,[...twin(6),1,1],(i,j)=>i===6&&j===7?e:0,6-2*e,eq3,null,e===0?3:0);

const traces=[14,13,11,7,3,5,9,6,10,12,10,1,4];
const f=Array.from({length:4},(_,i)=>traces.reduce((a,t,j)=>a+((t>>i&1)?(1<<j):0),0));
const candidate=six.filter(x=>f.every(r=>bits[r&x]===3)&&coversPairs(x,f)&&bits[x&f[0]&f[1]]===1&&bits[x&f[0]&f[2]]===1);
let maxLows=0;
function small(L,A){
  maxLows=Math.max(maxLows,L.length);
  A.forEach((x,i)=>small([...L,x],A.slice(i+1).filter(y=>bits[x&y]===3&&f.every(z=>x&y&z)&&L.every(z=>x&y&z))));
}
small([],candidate);
console.log("u4: four classes, no common block",candidate.length,maxLows);
if(maxLows>=5)throw new Error("Unresolved no-common-block case");
