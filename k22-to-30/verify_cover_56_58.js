/*
三元覆盖数 C(56,29,3) 与 C(58,30,3)：计算机辅助证明及复核脚本
运行：node verify_cover_56_58.js（无需第三方包）
日期：2026-11-30。这里不判断历史优先权，也不声称此证明已形式化。

记 v=2k−2，k=29 或 30。Rob Gardiner 的 Theorem 1(b) 给出
13 ≤ C(v,k,3) ≤ 14。以下排除 13 块。
来源：https://github.com/renidrag/covering/blob/d9886e4709b3987974e6920d98cb4df5345ef922/coverings/2k-minus-c-k-3/proof.md
引用该文 Lemma 2、Lemma 5、Lemma 10b、式 (15)、(17)–(20) 及 §3 的跨对计数。

A. 存在恰好同属两块的点对。
固定该对 e={p,q}。覆盖所有含 e 的三元组迫使两个支撑块分别为
e∪X、e∪Y，其中 X、Y 不相交、各有 n=k−2 点。其余 11 块按仅含 p、
仅含 q、两者皆无分为 P、Q、N。每点度数至少 6，故 |P|,|Q|≥4。
令 F(t)=floor(t²/4)，D 为这 11 块的跨对容量损失，即各块的
F(|B∩(X∪Y)|)−|B∩X|·|B∩Y| 之和。令 s 为恰好出现两次的 X–Y 点对数。
全部跨对至少贡献 3n²−s；理论最大容量不超过 8F(k−1)+3F(k)。
故 D≤11+s（k=29）或 D≤3+s（k=30）。

每个这种跨对有一块在 P、一块在 Q：两个支撑块的并必须是全体点，
交恰为该对；且支撑块不是 e 的两块。因此 s≤|P||Q|≤30。
若 e 某端点还与 X 内一点组成另一双重对，其第二个支撑块必由该端点、
该点及全部 Y 组成，损失至少 F(k−1)−n≥169，与 D≤41 矛盾。
对任意 e 同理，所有双重对端点互不重叠。
若有另一双重对完全位于 X，其第二支撑块是该对加全部 Y，损失至少
F(k)−2n≥156，同样矛盾。交换 X 和 Y 亦然。因此任何两个双重对
不共用支撑块，最多六对，固定 e 的 s≤5。得 D≤16 或 D≤8。

按总度数 13k 计，至少 k−14 个点度数为 6。取 e 之外这样的点 x，
不妨在 X。它与 p、q 分别至少同属三块（双重对不共享端点），故
除 e∪X 外的五个含 x 块中至少两块在 P、两块在 Q。对其中一块，
令 t=|B∩(X∪Y)|、h=max(0, |B∩Y|−ceil(t/2))，其损失至少 h²。
由 Cauchy–Schwarz，五块合计的 Y 点出现次数至多
4·ceil((k−1)/2)+ceil(k/2)+sqrt(5D)，向下取整为 79 或 81。
而 x 在 Y 内至多有一个双重伙伴，因此至少需 3n−1=80 或 83 次。
矛盾。

B. 每个点对至少同属三块。
沿用 Gardiner 的记号：L 为度 6 点，R 为其关联矩阵，u=13−rank R；
η 为度数超过 7 的总超额，p 为对高度点存在正超额的低度点数；
F0 是与每个低度点恰共现三次的度 7 点集。式 (18)–(20) 给出
|L|=k−14+η，p+2u+η+k≤40，1≤u≤5，
|F0|≥4k−108+6u+η，F0 的支持向量仿射维数≤u−1，
同支持的度 7 类大小≤g=floor((k+6)/4)。
这些式子的推导只需这里的度数和点对共现下界，适用于 k=29、30。

u=1,2 时，F0 至多 1、2 个支持类，总容量低于上述下界。
u=3 时，F0 至少有 26 或 30 点，必须有四类，向两个坐标投影
恰好是布尔正方形。每一列在此正方形上是二值仿射函数，只能为
常数、某个坐标或其补。相对顶点的两个支持类共同出现的块，
因而都含全部 F0。三元覆盖迫使这些块也覆盖所有外部点；
至多 7 块，故 v−|F0|≤7(k−|F0|)，两种 k 均矛盾。
u=4 时，Lemma 10b 与 |F0|≥32 或 36>k 迫使恰好四类，各有 g 点。
对任意一类，外部点共现超额总数为 7(k−g)−3(v−g)，分别是 3 或 0，
均小于 g；因此任意两类恰共用三块。三块必须覆盖所有点，但它们
都含这两类，其并集至多 3k−4g=55 或 54，小于 v。

u=5 时 rank R=8。低度超额图的边权为 μ(x,y)−3；每点加权度
与其对高度点的超额之和相加为 3。由 Lemma 5 的无符号拉普拉斯
零空间分解，每个零亏损二部连通分量贡献一个零空间方向，
其两侧因各点加权度都是 3 而等大；每个分量至少两点。
在 k=30 时 p=η=0，16 个低度点，零空间维数 8，故都是两点分量。
在 k=29、η=1 时同理；在 k=29、η=0 时，15 个低度点、
零空间维数 7，故有七个两点分量及一个孤立点。两点分量的唯一边权
为 3，故两点共现 6 次，支持完全相同。得到三种情形：
  k=30：8 组低度双胞、42 个度 7 点；
  k=29：8 组低度双胞、39 个度 7 点、1 个度 8 点；
  k=29：7 组低度双胞、1 个低度孤立点、41 个度 7 点。
低度组之间共现恰三次，且每三个支持有公共坐标。所有度 7 点
与每组双胞恰共现三次；孤立点只要求至少三次。

以下穷举按等价列分组，每类只选一个给定数量的代表列，不遗漏
置换等价的情形。随后枚举所有满足必要共现条件的度 7 支持集合，
每个支持按 g 人计上界；度 8 特殊点甚至放宽为对每块都能贡献 1。
若仍有任一块达不到 k，则此集合无法实现。运行结果三个分支均为零。
*/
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

function verify(k, hasSingleton, hasDegreeEight) {
  const cap = Math.floor((k + 6) / 4);
  const minHigh = Math.ceil((2*k - 18 + hasSingleton - hasDegreeEight) / cap);
  let leaves = 0, families = 0, survivors = 0;

  function addLow(low, groups, available, high, exceptional) {
    if (low.length === 8) {
      leaves++;
      addHigh([], high, low);
      return;
    }
    for (const x of available) {
      // Equivalent columns: use a prefix of each group.
      if (groups.some(g => {
        const excluded = g & ~x, included = g & x;
        return excluded && included >= 2*(excluded & -excluded);
      })) continue;
      const intersects = (h, n) => (n === 3 ||
        (hasSingleton && low.length === 7 && n > 3)) &&
        low.every(y => h & x & y);
      const nextHigh = high.filter(h => intersects(h, size[x & h]));
      if (nextHigh.length < minHigh || nextHigh.reduce((a,b) => a | b, 0) !== FULL) continue;
      const nextExceptional = hasDegreeEight
        ? exceptional.filter(h => size[h & x] === 3 && low.every(y => h & x & y))
        : exceptional;
      if (!nextExceptional.length) continue;
      const nextAvailable = available.filter(y => size[x & y] === 3 &&
        low.every(z => x & y & z));
      if (nextAvailable.length < 7 - low.length) continue;
      const nextGroups = groups.flatMap(g => [g & x, g & ~x].filter(Boolean));
      addLow([...low, x], nextGroups, nextAvailable, nextHigh, nextExceptional);
    }
  }

  function addHigh(chosen, available, low) {
    if (chosen.length + available.length < minHigh) return;
    if (chosen.length >= minHigh) {
      families++;
      const enough = Array.from({length: 13}, (_, j) => {
        const bit = 1 << j;
        const fromLow = low.reduce((total, mask, i) => total +
          ((mask & bit) ? (hasSingleton && i === 7 ? 1 : 2) : 0), 0);
        return fromLow + cap * chosen.filter(h => h & bit).length +
          hasDegreeEight >= k;
      }).every(Boolean);
      if (enough) survivors++;
    }
    for (let i = 0; i < available.length; i++) {
      const a = available[i];
      const next = available.slice(i + 1).filter(b => size[a & b] >= 3 &&
        low.every(r => r & a & b) && chosen.every(c => a & b & c));
      addHigh([...chosen, a], next, low);
    }
  }

  addLow([], [FULL], six, seven, hasDegreeEight ? eight : [0]);
  return [k, hasSingleton, hasDegreeEight, leaves, families, survivors];
}
for (const p of [[30,0,0], [29,0,1], [29,1,0]]) console.log(verify(...p));

