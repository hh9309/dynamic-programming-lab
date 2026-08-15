import { DPProblemPreset, DPExecutionResult, DPStep, DPBacktrackNode, DPPredecessorDep, GraphNode, GraphEdge } from "../types";

// 1. 0-1 背包与完全背包
export const knapsackPreset: DPProblemPreset = {
  id: "knapsack",
  title: "0-1 背包与完全背包问题",
  shortTitle: "背包决策模型",
  category: "classic",
  badge: "运筹基础 / 组合优化",
  iconName: "Package",
  shortDesc: "有限载重约束下的物品价值最大化，经典二维向一维滚动数组压缩案例",
  detailedScenario: `某物流运输机最大载重为 $W$ 单位。现有 $N$ 类应急救援物资，每类物资具有固定重量 $w_i$ 和救援效用价值 $v_i$。
- **0-1 背包**：每种物资仅此 1 件，决策为装入 (1) 或不装入 (0)；
- **完全背包**：每种物资供应充足，可装入多件。
目标是在不超过飞机总载重的约束下，使装载物资的总价值最大。`,
  objective: "max",
  fourElements: {
    stage: "阶段 $k$：已考虑前 $k$ 种物品的选择分配过程 ($k = 1, 2, \\dots, N$)",
    state: "状态 $s_k$：当前背包剩余可支配承重容量 $w$ ($w \\in [0, W]$)",
    decision: "决策 $u_k$：是否选择第 $k$ 件物品 ($u_k \\in \\{0, 1\\}$) 或装入数量 ($u_k \\in \\{0, \\dots, \\lfloor w/w_k \\rfloor\\}$)",
    transition: "状态转移：若装入，则后续承重变为 $w' = w - u_k \\cdot w_k$",
  },
  bellmanEquationLatex: `0-1背包: f(i, w) = \\max\\{ f(i-1, w), f(i-1, w-w_i) + v_i \\} \\quad (w \\ge w_i)`,
  boundaryConditionLatex: `f(0, w) = 0 \\quad (\\forall w \\in [0, W]), \\quad f(i, 0) = 0`,
  principleOfOptimalityProof: `最优性原理证明：设最优装载方案为 S*，总重量不超过 W。若方案中包含第 i 件物品，则除去第 i 件物品后，剩余物品在容量 W - w_i 下的装载组合必须是前 i-1 件物品在容量 W - w_i 下的最优解。否则若存在更大价值组合 S'，将第 i 件加入 S' 将获得超过 S* 的总价值，与 S* 最优矛盾。`,
  spaceOptimization: {
    standard2D: "二维矩阵空间复杂度 O(N * W)",
    compressed1D: "一维滚动数组空间复杂度 O(W)",
    direction: "reverse",
    directionReason: "0-1背包从后往前(W -> w_i)逆序遍历，确保计算 dp[w] 时所依赖的 dp[w-w_i] 仍是上一阶段未更新的值；完全背包则从前往后(w_i -> W)正序遍历，允许同阶段重复选取。",
    timeComplexity: "O(N * W)",
    spaceComplexity2D: "O(N * W)",
    spaceComplexity1D: "O(W)",
  },
  defaultParams: {
    capacity: 8,
    weights: [2, 3, 4, 5],
    values: [3, 4, 5, 8],
    names: ["医疗箱A", "净水器B", "通信机C", "发电机D"],
    mode: "01", // "01" or "complete"
  },
  paramSchema: [
    {
      key: "capacity",
      label: "背包总承重 (W)",
      type: "number",
      helperText: "建议范围 4 ~ 15",
    },
    {
      key: "weights",
      label: "物品重量列表 (w_i)",
      type: "array",
      helperText: "逗号分隔数字，例如 2, 3, 4, 5",
    },
    {
      key: "values",
      label: "物品价值列表 (v_i)",
      type: "array",
      helperText: "逗号分隔数字，例如 3, 4, 5, 8",
    },
    {
      key: "mode",
      label: "背包模式",
      type: "select",
      options: [
        { label: "0-1 背包 (每件限选1次)", value: "01" },
        { label: "完全背包 (每件可选多次)", value: "complete" },
      ],
      helperText: "体验滚动数组逆序与正序的本质区别",
    },
  ],
  pythonCode: {
    iterative2D: `# 0-1 / 完全背包 二维自底向上标准迭代
import numpy as np

def knapsack_2d(weights, values, W, mode="01"):
    N = len(weights)
    dp = np.zeros((N + 1, W + 1), dtype=int)
    
    for i in range(1, N + 1):
        w_i = weights[i - 1]
        v_i = values[i - 1]
        for w in range(W + 1):
            # 不选第 i 件
            dp[i][w] = dp[i - 1][w]
            # 选第 i 件
            if w >= w_i:
                if mode == "01":
                    dp[i][w] = max(dp[i][w], dp[i - 1][w - w_i] + v_i)
                else: # complete
                    dp[i][w] = max(dp[i][w], dp[i][w - w_i] + v_i)
                    
    return dp[N][W], dp`,
    rolling1D: `# 空间压缩：一维滚动数组实现 (0-1背包必须逆序，完全背包必须正序)
def knapsack_1d(weights, values, W, mode="01"):
    dp = [0] * (W + 1)
    for w_i, v_i in zip(weights, values):
        if mode == "01":
            # 逆序遍历，防止同一物品在同一阶段被复用
            for w in range(W, w_i - 1, -1):
                dp[w] = max(dp[w], dp[w - w_i] + v_i)
        else:
            # 正序遍历，允许累加复用
            for w in range(w_i, W + 1):
                dp[w] = max(dp[w], dp[w - w_i] + v_i)
    return dp[W]`,
    memoizedRecursion: `# 自顶向下备忘录递归 (Top-down with Memoization)
from functools import lru_cache

def knapsack_memo(weights, values, W):
    @lru_cache(maxsize=None)
    def f(i, w):
        if i == 0 or w == 0:
            return 0
        w_i, v_i = weights[i - 1], values[i - 1]
        res = f(i - 1, w)
        if w >= w_i:
            res = max(res, f(i - 1, w - w_i) + v_i)
        return res

    return f(len(weights), W)`,
    numpyVectorized: `# NumPy 向量化与状态批处理
import numpy as np

def knapsack_numpy(weights, values, W):
    N = len(weights)
    dp = np.zeros((N + 1, W + 1), dtype=int)
    for i in range(1, N + 1):
        w_i, v_i = weights[i - 1], values[i - 1]
        dp[i] = dp[i - 1] # 先复制上一行
        if w_i <= W:
            dp[i, w_i:] = np.maximum(dp[i - 1, w_i:], dp[i - 1, :-w_i] + v_i)
    return dp`,
  },
  solver: (params) => {
    const W = Math.max(1, Math.min(20, Number(params.capacity) || 8));
    const weights: number[] = Array.isArray(params.weights)
      ? params.weights.map(Number)
      : String(params.weights || "2,3,4,5").split(",").map(s => Number(s.trim()) || 1);
    const values: number[] = Array.isArray(params.values)
      ? params.values.map(Number)
      : String(params.values || "3,4,5,8").split(",").map(s => Number(s.trim()) || 1);
    const isComplete = params.mode === "complete";
    const N = Math.min(weights.length, values.length, 6);

    const rowNames = ["初始边界(0件)", ...Array.from({ length: N }, (_, i) => `物品${i + 1}(w=${weights[i]},v=${values[i]})`)];
    const colNames = Array.from({ length: W + 1 }, (_, w) => `容量 ${w}`);

    const table: (number | null)[][] = Array.from({ length: N + 1 }, () => Array(W + 1).fill(null));
    const steps: DPStep[] = [];
    let stepCount = 0;

    // 初始滚动数组状态
    let rolling1D = Array(W + 1).fill(0);

    // 边界条件初始化 step
    for (let w = 0; w <= W; w++) {
      table[0][w] = 0;
      steps.push({
        stepIndex: stepCount++,
        stageIndex: 0,
        stateIndex: w,
        stageLabel: rowNames[0],
        stateLabel: colNames[w],
        cellLabel: `f(0, ${w})`,
        computedValue: 0,
        isBoundary: true,
        prevDeps: [],
        formulaLatex: `f(0, ${w}) = 0`,
        formulaSubstitution: `边界条件：0件物品时最大价值为 0`,
        chosenDecision: "无物品",
        decisionReason: "初始基础状态",
        rolling1DSnapshot: [...rolling1D],
      });
    }

    for (let i = 1; i <= N; i++) {
      table[i][0] = 0;
      const w_i = weights[i - 1];
      const v_i = values[i - 1];

      // 容量 0 的边界
      steps.push({
        stepIndex: stepCount++,
        stageIndex: i,
        stateIndex: 0,
        stageLabel: rowNames[i],
        stateLabel: colNames[0],
        cellLabel: `f(${i}, 0)`,
        computedValue: 0,
        isBoundary: true,
        prevDeps: [],
        formulaLatex: `f(${i}, 0) = 0`,
        formulaSubstitution: `边界条件：容量为0无法装载任何物品`,
        chosenDecision: "容量不足",
        decisionReason: "初始基础状态",
        rolling1DSnapshot: [...rolling1D],
      });

      for (let w = 1; w <= W; w++) {
        const notTakeVal = table[i - 1][w] as number;
        const prevDeps: DPPredecessorDep[] = [
          {
            row: i - 1,
            col: w,
            label: `f(${i - 1}, ${w})`,
            formulaPart: `不装入第${i}件: ${notTakeVal}`,
            val: notTakeVal,
            isChosen: false,
          },
        ];

        let bestVal = notTakeVal;
        let chosenDecision = `不装入物品${i} (保持容量 ${w})`;
        let reason = `若不装入，直接继承前 ${i - 1} 件物品在容量 ${w} 下的收益 ${notTakeVal}`;
        let subFormula = `max(不选=${notTakeVal})`;

        if (w >= w_i) {
          const takePrevRow = isComplete ? i : i - 1;
          const takeSubVal = table[takePrevRow][w - w_i] as number;
          const takeTotal = takeSubVal + v_i;

          prevDeps.push({
            row: takePrevRow,
            col: w - w_i,
            label: `f(${takePrevRow}, ${w - w_i})`,
            formulaPart: `装入第${i}件: ${takeSubVal} + ${v_i} = ${takeTotal}`,
            val: takeTotal,
            isChosen: takeTotal > notTakeVal,
          });

          if (takeTotal > notTakeVal) {
            bestVal = takeTotal;
            chosenDecision = `装入物品${i} (消耗承重 ${w_i}, 获价值 +${v_i})`;
            reason = `装入物品${i}后总价值 ${takeTotal} 高于不装入的 ${notTakeVal}`;
            prevDeps[0].isChosen = false;
            prevDeps[1].isChosen = true;
          } else {
            prevDeps[0].isChosen = true;
            prevDeps[1].isChosen = false;
            reason = `装入价值 ${takeTotal} 未能超越不装入的 ${notTakeVal}，故选择不装`;
          }

          subFormula = `max(不装=${notTakeVal}, 装入=f(${takePrevRow},${w - w_i})+${v_i}=${takeTotal}) = ${bestVal}`;
        } else {
          prevDeps[0].isChosen = true;
          reason = `当前容量 ${w} < 物品重量 ${w_i}，无法容纳该物品，只能放弃装入`;
          subFormula = `容量不足 (w < ${w_i}) => f(${i - 1}, ${w}) = ${notTakeVal}`;
        }

        table[i][w] = bestVal;

        // update rolling 1D snapshot
        rolling1D[w] = bestVal;

        steps.push({
          stepIndex: stepCount++,
          stageIndex: i,
          stateIndex: w,
          stageLabel: rowNames[i],
          stateLabel: colNames[w],
          cellLabel: `f(${i}, ${w})`,
          computedValue: bestVal,
          isBoundary: false,
          prevDeps,
          formulaLatex: `f(${i}, ${w}) = ${subFormula}`,
          formulaSubstitution: subFormula,
          chosenDecision,
          decisionReason: reason,
          rolling1DSnapshot: [...rolling1D],
        });
      }
    }

    // 回溯最优路径 (Backtracking)
    const optimalDecisions: DPBacktrackNode[] = [];
    let curW = W;
    for (let i = N; i >= 1; i--) {
      const w_i = weights[i - 1];
      const v_i = values[i - 1];
      const notTake = table[i - 1][curW] as number;
      const curVal = table[i][curW] as number;

      if (curW >= w_i && curVal !== notTake && curVal === (table[isComplete ? i : i - 1][curW - w_i] as number) + v_i) {
        optimalDecisions.unshift({
          stageIndex: i,
          stateIndex: curW,
          stageName: rowNames[i],
          stateName: `容量 ${curW}`,
          decision: `选入物品 ${i} (重量 ${w_i}, 价值 ${v_i})`,
          stageReward: v_i,
          cumulativeValue: curVal,
          nextStateIndex: curW - w_i,
        });
        if (!isComplete) {
          curW -= w_i;
        } else {
          curW -= w_i;
          // for complete knapsack backtracking can stay at stage i if still chosen
          while (curW >= w_i && curVal === (table[i][curW] as number) + v_i) {
            // continue
            break;
          }
        }
      } else {
        optimalDecisions.unshift({
          stageIndex: i,
          stateIndex: curW,
          stageName: rowNames[i],
          stateName: `容量 ${curW}`,
          decision: `放弃物品 ${i}`,
          stageReward: 0,
          cumulativeValue: curVal,
          nextStateIndex: curW,
        });
      }
    }

    const optimalValue = table[N][W] as number;

    return {
      table2D: table,
      rowNames,
      colNames,
      optimalValue,
      optimalDecisions,
      steps,
      summaryText: `经多阶段状态转移计算，在总容量 W = ${W} 约束下，获得最大总价值为 ${optimalValue}。`,
    };
  },
};

// 2. 资源分配问题 (Resource Allocation)
export const resourceAllocationPreset: DPProblemPreset = {
  id: "resource_allocation",
  title: "资源分配多阶段决策问题",
  shortTitle: "资源优化分配",
  category: "operations",
  badge: "运筹决策 / 投资分配",
  iconName: "PieChart",
  shortDesc: "将有限资源（如资金、设备）在多个工厂/项目间分配以实现全局综合效益最大化",
  detailedScenario: `某集团拥有 $M$ 单位专有技术投资配额，需分配给 $N$ 个下属独立项目工程。
若向第 $i$ 个项目分配 $x$ 单位资源，可获得确定的收益 $g_i(x)$。
目标是制定多阶段资源分配方案 $(x_1, x_2, \\dots, x_N)$，满足 $\\sum_{i=1}^N x_i \\le M$ 且使总效益 $\\sum_{i=1}^N g_i(x_i)$ 最大化。`,
  objective: "max",
  fourElements: {
    stage: "阶段 $k$：已为前 $k$ 个工程项目分配资源 ($k = 1, 2, \\dots, N$)",
    state: "状态 $s_k$：可供前 $k$ 个项目分配的累计总资源量 ($s_k \\in [0, M]$)",
    decision: "决策 $u_k = x_k$：分配给第 $k$ 个项目的资源量 ($0 \\le x_k \\le s_k$)",
    transition: "状态转移：留给前 $k-1$ 个项目的剩余资源为 $s_{k-1} = s_k - x_k$",
  },
  bellmanEquationLatex: `f_k(s) = \\max_{0 \\le x \\le s} \\{ g_k(x) + f_{k-1}(s - x) \\}`,
  boundaryConditionLatex: `f_0(s) = 0 \\quad (\\forall s \\in [0, M]), \\quad f_1(s) = g_1(s)`,
  principleOfOptimalityProof: `最优性原理：如果将总量 s 分配给前 k 个项目的最优方案在第 k 个项目上分配了 x*，那么分配给前 k-1 个项目的资源 s - x* 必然构成了前 k-1 个项目的最优资源分配方案。`,
  spaceOptimization: {
    standard2D: "阶段-资源状态矩阵 O(N * M)",
    compressed1D: "一维滚动数组 O(M)",
    direction: "reverse",
    directionReason: "更新第 k 个项目收益时，依赖前 k-1 个项目的历史剩余状态，从后向前更新可避免覆盖。",
    timeComplexity: "O(N * M^2)",
    spaceComplexity2D: "O(N * M)",
    spaceComplexity1D: "O(M)",
  },
  defaultParams: {
    totalResource: 5,
    projectCount: 3,
    returns: [
      [0, 4, 7, 9, 10, 11], // 项目1：投入0~5的效益
      [0, 3, 6, 8, 11, 12], // 项目2：投入0~5的效益
      [0, 5, 8, 10, 11, 13], // 项目3：投入0~5的效益
    ],
  },
  paramSchema: [
    {
      key: "totalResource",
      label: "总可分配资源 (M)",
      type: "number",
      helperText: "总配额，例如 5",
    },
    {
      key: "projectCount",
      label: "项目数量 (N)",
      type: "number",
      helperText: "阶段数，建议 2 ~ 4",
    },
  ],
  pythonCode: {
    iterative2D: `# 资源分配问题 自底向上DP求解
import numpy as np

def resource_allocation(returns, M):
    N = len(returns)
    dp = np.zeros((N + 1, M + 1), dtype=int)
    choice = np.zeros((N + 1, M + 1), dtype=int)
    
    for k in range(1, N + 1):
        for s in range(M + 1):
            max_val = -1
            best_x = 0
            for x in range(s + 1):
                cur_val = returns[k - 1][x] + dp[k - 1][s - x]
                if cur_val > max_val:
                    max_val = cur_val
                    best_x = x
            dp[k][s] = max_val
            choice[k][s] = best_x
            
    # 回溯分配方案
    res_alloc = []
    rem = M
    for k in range(N, 0, -1):
        x = choice[k][rem]
        res_alloc.append(x)
        rem -= x
    res_alloc.reverse()
    return dp[N][M], res_alloc, dp`,
    rolling1D: `# 空间压缩 1D DP
def resource_allocation_1d(returns, M):
    dp = [0] * (M + 1)
    for g in returns:
        new_dp = [0] * (M + 1)
        for s in range(M + 1):
            new_dp[s] = max(g[x] + dp[s - x] for x in range(s + 1))
        dp = new_dp
    return dp[M]`,
    memoizedRecursion: `# 带备忘录递归
from functools import lru_cache

def resource_memo(returns, M):
    @lru_cache(maxsize=None)
    def f(k, s):
        if k == 0:
            return 0
        return max(returns[k - 1][x] + f(k - 1, s - x) for x in range(s + 1))
    return f(len(returns), M)`,
    numpyVectorized: `# NumPy 向量化求极值
import numpy as np

def resource_numpy(returns, M):
    N = len(returns)
    dp = np.zeros((N + 1, M + 1), dtype=int)
    for k in range(1, N + 1):
        g = np.array(returns[k - 1][:M + 1])
        for s in range(M + 1):
            x = np.arange(s + 1)
            dp[k, s] = np.max(g[x] + dp[k - 1, s - x])
    return dp`,
  },
  solver: (params) => {
    const M = Math.max(1, Math.min(10, Number(params.totalResource) || 5));
    const returns: number[][] = params.returns || [
      [0, 4, 7, 9, 10, 11],
      [0, 3, 6, 8, 11, 12],
      [0, 5, 8, 10, 11, 13],
    ];
    const N = Math.min(returns.length, 5);

    const rowNames = ["边界(0项目)", ...Array.from({ length: N }, (_, k) => `阶段${k + 1}: 分配至项目${k + 1}`)];
    const colNames = Array.from({ length: M + 1 }, (_, s) => `总资源 s=${s}`);

    const table: (number | null)[][] = Array.from({ length: N + 1 }, () => Array(M + 1).fill(null));
    const choiceTable: number[][] = Array.from({ length: N + 1 }, () => Array(M + 1).fill(0));
    const steps: DPStep[] = [];
    let stepCount = 0;

    // 边界 0
    for (let s = 0; s <= M; s++) {
      table[0][s] = 0;
      steps.push({
        stepIndex: stepCount++,
        stageIndex: 0,
        stateIndex: s,
        stageLabel: rowNames[0],
        stateLabel: colNames[s],
        cellLabel: `f_0(${s})`,
        computedValue: 0,
        isBoundary: true,
        prevDeps: [],
        formulaLatex: `f_0(${s}) = 0`,
        formulaSubstitution: `边界条件：未分配任何项目时收益为 0`,
        chosenDecision: "x=0",
        decisionReason: "初始状态",
      });
    }

    for (let k = 1; k <= N; k++) {
      const g = returns[k - 1];
      for (let s = 0; s <= M; s++) {
        let maxVal = -1;
        let bestX = 0;
        const candidateDeps: DPPredecessorDep[] = [];
        const details: string[] = [];

        for (let x = 0; x <= s; x++) {
          const gx = g[x] !== undefined ? g[x] : 0;
          const prevVal = table[k - 1][s - x] as number;
          const totalVal = gx + prevVal;
          details.push(`x=${x}: g_${k}(${x})+f_${k - 1}(${s - x})=${gx}+${prevVal}=${totalVal}`);

          candidateDeps.push({
            row: k - 1,
            col: s - x,
            label: `f_${k - 1}(${s - x})`,
            formulaPart: `投入${x}单位: 获${gx} + 历史${prevVal} = ${totalVal}`,
            val: totalVal,
            isChosen: false,
          });

          if (totalVal > maxVal) {
            maxVal = totalVal;
            bestX = x;
          }
        }

        // 标记选中的最优决策
        candidateDeps.forEach((dep, idx) => {
          if (idx === bestX) dep.isChosen = true;
        });

        table[k][s] = maxVal;
        choiceTable[k][s] = bestX;

        steps.push({
          stepIndex: stepCount++,
          stageIndex: k,
          stateIndex: s,
          stageLabel: rowNames[k],
          stateLabel: colNames[s],
          cellLabel: `f_${k}(${s})`,
          computedValue: maxVal,
          isBoundary: false,
          prevDeps: candidateDeps,
          formulaLatex: `f_${k}(${s}) = \\max_{0 \\le x \\le ${s}} \\{ g_${k}(x) + f_${k - 1}(${s}-x) \\}`,
          formulaSubstitution: `max(${details.join("; ")}) = ${maxVal} (最优决策 x*=${bestX})`,
          chosenDecision: `给项目${k}分配 ${bestX} 单位`,
          decisionReason: `投入 ${bestX} 单位取得单体收益 ${g[bestX]}，使阶段累计最优值达到 ${maxVal}`,
        });
      }
    }

    // 回溯最优决策
    const optimalDecisions: DPBacktrackNode[] = [];
    let remResource = M;
    for (let k = N; k >= 1; k--) {
      const x = choiceTable[k][remResource];
      const gx = returns[k - 1][x] || 0;
      const cum = table[k][remResource] as number;

      optimalDecisions.unshift({
        stageIndex: k,
        stateIndex: remResource,
        stageName: `项目 ${k}`,
        stateName: `可用资源 ${remResource}`,
        decision: `分配 ${x} 单位 (项目收益 +${gx})`,
        stageReward: gx,
        cumulativeValue: cum,
        nextStateIndex: remResource - x,
      });

      remResource -= x;
    }

    const optimalValue = table[N][M] as number;

    return {
      table2D: table,
      rowNames,
      colNames,
      optimalValue,
      optimalDecisions,
      steps,
      summaryText: `在分配 ${M} 单位资源至 ${N} 个项目时，全局最大收益为 ${optimalValue}。`,
    };
  },
};

// 3. 多阶段图最短路与关键路径 (Multi-stage Graph Shortest Path)
export const multiStageGraphPreset: DPProblemPreset = {
  id: "multistage_graph",
  title: "多阶段图最短路与逆向递推",
  shortTitle: "多阶段最短路径",
  category: "operations",
  badge: "网络流 / 逆向递推",
  iconName: "GitCommit",
  shortDesc: "分阶段有向无环图(DAG)从源点到终点的最短路径，演示贝尔曼逆向递推方程",
  detailedScenario: `一个 5 阶段物流运输网络，包含源点 A，中间阶段 B={B1,B2,B3}、C={C1,C2,C3}、D={D1,D2}，以及终点 E。
每一阶段各节点到下一阶段均有明确的运输成本 $c_{ij}$。
采用动态规划逆向递推（从终点向起点推导，或顺向推导），寻找从 A 到 E 的全局最低总成本路线。`,
  objective: "min",
  fourElements: {
    stage: "阶段 $k$：由阶段 $k$ 节点向下一阶段转移的决策过程 ($k = 1, 2, 3, 4$)",
    state: "状态 $s_k$：当前位于阶段 $k$ 的某个具体节点 (如 $B_1, C_2$ 等)",
    decision: "决策 $u_k$：从当前节点选择前往下一阶段的哪个目标节点",
    transition: "状态转移：抵达下一阶段目标节点 $s_{k+1}$",
  },
  bellmanEquationLatex: `f_k(i) = \\min_{j \\in V_{k+1}} \\{ c_{ij} + f_{k+1}(j) \\}`,
  boundaryConditionLatex: `f_5(E) = 0 \\quad (终点到自身距离为 0)`,
  principleOfOptimalityProof: `如果从 A 经过节点 C_2 到达 E 的路径是最短路，则该路径中从 C_2 到 E 的子路径必定是 C_2 到 E 的所有可能路径中最短的一条。`,
  spaceOptimization: {
    standard2D: "各阶段节点距离表 O(|V|)",
    compressed1D: "按阶段逆序覆盖 O(max |V_k|)",
    direction: "reverse",
    directionReason: "从终点 E 倒推至起点 A，天然利用子问题最优解构建前驱路径。",
    timeComplexity: "O(|E|)",
    spaceComplexity2D: "O(|V|)",
    spaceComplexity1D: "O(max |V_k|)",
  },
  defaultParams: {
    stages: ["Stage 1 (起点)", "Stage 2 (枢纽B)", "Stage 3 (枢纽C)", "Stage 4 (枢纽D)", "Stage 5 (终点E)"],
  },
  paramSchema: [],
  pythonCode: {
    iterative2D: `# 多阶段图最短路 逆向递推 (Backward DP)
def multistage_shortest_path():
    # 阶段图拓扑邻接表与边权
    graph = {
        'A': {'B1': 5, 'B2': 3, 'B3': 6},
        'B1': {'C1': 3, 'C2': 8},
        'B2': {'C1': 6, 'C2': 4, 'C3': 5},
        'B3': {'C2': 2, 'C3': 7},
        'C1': {'D1': 4, 'D2': 7},
        'C2': {'D1': 6, 'D2': 2},
        'C3': {'D2': 5},
        'D1': {'E': 3},
        'D2': {'E': 4},
        'E': {}
    }
    
    stages = [['A'], ['B1', 'B2', 'B3'], ['C1', 'C2', 'C3'], ['D1', 'D2'], ['E']]
    dp = {'E': 0}
    next_hop = {}
    
    # 从倒数第二阶段向前递推
    for k in range(len(stages) - 2, -1, -1):
        for u in stages[k]:
            min_dist = float('inf')
            best_v = None
            for v, cost in graph[u].items():
                if cost + dp[v] < min_dist:
                    min_dist = cost + dp[v]
                    best_v = v
            dp[u] = min_dist
            next_hop[u] = best_v
            
    # 重构最优路径
    path = ['A']
    curr = 'A'
    while curr != 'E':
        curr = next_hop[curr]
        path.append(curr)
        
    return dp['A'], path, dp`,
    rolling1D: `# 空间压缩：仅保留后一阶段节点的最短距离
def multistage_1d():
    # 仅需存储当前阶段和下一阶段的字典映射
    pass`,
    memoizedRecursion: `# 自顶向下记忆化搜索
from functools import lru_cache

# def dist(node):
#     if node == 'E': return 0
#     return min(cost + dist(v) for v, cost in graph[node].items())`,
    numpyVectorized: `# 矩阵乘法/热带半环 (Tropical Semiring (min, +))
import numpy as np
# D_k = min_j (C_ij + D_{k+1}_j)`,
  },
  solver: (_params) => {
    // 固定的经典 5 阶段图
    const stageNodes = [
      ["A"],
      ["B1", "B2", "B3"],
      ["C1", "C2", "C3"],
      ["D1", "D2"],
      ["E"],
    ];

    const edges: Record<string, Record<string, number>> = {
      A: { B1: 5, B2: 3, B3: 6 },
      B1: { C1: 3, C2: 8 },
      B2: { C1: 6, C2: 4, C3: 5 },
      B3: { C2: 2, C3: 7 },
      C1: { D1: 4, D2: 7 },
      C2: { D1: 6, D2: 2 },
      C3: { D2: 5 },
      D1: { E: 3 },
      D2: { E: 4 },
      E: {},
    };

    const maxNodesPerStage = Math.max(...stageNodes.map(s => s.length));
    const rowNames = ["Stage 5 (终点E)", "Stage 4 (枢纽D)", "Stage 3 (枢纽C)", "Stage 2 (枢纽B)", "Stage 1 (起点A)"];
    const colNames = Array.from({ length: maxNodesPerStage }, (_, i) => `节点序号 ${i + 1}`);

    const table: (number | null)[][] = Array.from({ length: 5 }, () => Array(maxNodesPerStage).fill(null));
    const nodeCostMap: Record<string, number> = { E: 0 };
    const nextHopMap: Record<string, { next: string; cost: number }> = {};
    const steps: DPStep[] = [];
    let stepCount = 0;

    // 边界 Stage 5 (E)
    table[0][0] = 0;
    steps.push({
      stepIndex: stepCount++,
      stageIndex: 0,
      stateIndex: 0,
      stageLabel: rowNames[0],
      stateLabel: "节点 E",
      cellLabel: "f(E)",
      computedValue: 0,
      isBoundary: true,
      prevDeps: [],
      formulaLatex: "f(E) = 0",
      formulaSubstitution: "边界条件：终点到自身的距离为 0",
      chosenDecision: "到达终点",
      decisionReason: "初始状态",
    });

    // 逆向递推 Stage 4 (D) -> Stage 1 (A)
    for (let r = 1; r < 5; r++) {
      const stageIdx = 4 - r; // 3 (D), 2 (C), 1 (B), 0 (A)
      const nodes = stageNodes[stageIdx];

      nodes.forEach((u, nodeIdx) => {
        const neighbors = edges[u];
        let minDist = Infinity;
        let bestV = "";
        let bestEdgeCost = 0;
        const candidateDeps: DPPredecessorDep[] = [];
        const details: string[] = [];

        Object.entries(neighbors).forEach(([v, edgeCost]) => {
          const nextDist = nodeCostMap[v] ?? 0;
          const totalCost = edgeCost + nextDist;
          details.push(`前往 ${v}: c(${u},${v})+f(${v})=${edgeCost}+${nextDist}=${totalCost}`);

          // 找到 v 在上一行 table 中的位置
          const prevStageIdx = stageIdx + 1;
          const prevNodeCol = stageNodes[prevStageIdx].indexOf(v);

          candidateDeps.push({
            row: r - 1,
            col: prevNodeCol,
            label: `f(${v})`,
            formulaPart: `-> ${v}: ${edgeCost}+${nextDist}=${totalCost}`,
            val: totalCost,
            isChosen: false,
          });

          if (totalCost < minDist) {
            minDist = totalCost;
            bestV = v;
            bestEdgeCost = edgeCost;
          }
        });

        candidateDeps.forEach(dep => {
          if (dep.label === `f(${bestV})`) dep.isChosen = true;
        });

        nodeCostMap[u] = minDist;
        nextHopMap[u] = { next: bestV, cost: bestEdgeCost };
        table[r][nodeIdx] = minDist;

        steps.push({
          stepIndex: stepCount++,
          stageIndex: r,
          stateIndex: nodeIdx,
          stageLabel: rowNames[r],
          stateLabel: `节点 ${u}`,
          cellLabel: `f(${u})`,
          computedValue: minDist,
          isBoundary: false,
          prevDeps: candidateDeps,
          formulaLatex: `f(${u}) = \\min_{v} \\{ c(${u}, v) + f(v) \\}`,
          formulaSubstitution: `min(${details.join("; ")}) = ${minDist} (选择路线 ${u} -> ${bestV})`,
          chosenDecision: `前往 ${bestV} (边权 ${bestEdgeCost})`,
          decisionReason: `经由 ${bestV} 前往终点的总距离为 ${minDist}，为当前所有出口中的最短路`,
        });
      });
    }

    // 重构正向最优路径 A -> ... -> E
    const optimalDecisions: DPBacktrackNode[] = [];
    let curr = "A";
    let cum = 0;
    while (curr !== "E") {
      const hop = nextHopMap[curr];
      cum += hop.cost;
      optimalDecisions.push({
        stageIndex: optimalDecisions.length + 1,
        stateIndex: 0,
        stageName: `节点 ${curr}`,
        stateName: `距离终点 ${nodeCostMap[curr]}`,
        decision: `移动至 ${hop.next} (路段耗费 ${hop.cost})`,
        stageReward: hop.cost,
        cumulativeValue: cum,
      });
      curr = hop.next;
    }

    // 构造拓扑图节点与边
    const graphNodes: GraphNode[] = [];
    const graphEdges: GraphEdge[] = [];

    stageNodes.forEach((nodes, sIdx) => {
      nodes.forEach(u => {
        graphNodes.push({
          id: u,
          stage: sIdx + 1,
          name: u,
          val: nodeCostMap[u],
        });
      });
    });

    Object.entries(edges).forEach(([from, toMap]) => {
      Object.entries(toMap).forEach(([to, cost]) => {
        const isOpt = nextHopMap[from]?.next === to;
        graphEdges.push({
          id: `${from}-${to}`,
          from,
          to,
          cost,
          decisionText: `${cost}`,
          isOptimalPath: isOpt,
        });
      });
    });

    return {
      table2D: table,
      rowNames,
      colNames,
      optimalValue: nodeCostMap["A"],
      optimalDecisions,
      steps,
      graphNodes,
      graphEdges,
      summaryText: `从起点 A 到终点 E 的全局最短路径距离为 ${nodeCostMap["A"]}，最优路线为: A -> B3 -> C2 -> D2 -> E (或等价最优解)。`,
    };
  },
};

// 4. 设备更新与置换最佳周期决策 (Equipment Renewal / Replacement)
export const equipmentReplacementPreset: DPProblemPreset = {
  id: "equipment_replacement",
  title: "设备更新与置换最佳周期决策",
  shortTitle: "设备更新模型",
  category: "engineering",
  badge: "工程决策 / 资产折旧",
  iconName: "Wrench",
  shortDesc: "权衡新设备购置费、年运行维护成本与折旧残值，求解规划期内总支出最小化的置换策略",
  detailedScenario: `企业有一台关键生产设备，规划期为 $T = 5$ 年。
- 购置新设备费用：$P = 100$ 万元；
- 设备运行 $t$ 年的年运行维护成本 $r(t)$ 逐年上升：[15, 20, 28, 38, 52, 70] 万元；
- 使用 $t$ 年后淘汰的折旧残值 $s(t)$ 逐年递减：[70, 50, 35, 20, 10, 0] 万元。
在每年年初，企业必须做出决策：
1. **保留 (Keep)**：继续使用旧设备，支付维护费 $r(t)$，下一年设备役龄变为 $t+1$；
2. **更新 (Replace)**：变卖旧设备获得残值 $s(t)$，花费 $P$ 购置新设备，并支付新设备当年维护费 $r(0)$，下一年役龄变为 1。
目标是制定置换计划，使 5 年内的总运营费用（购置 + 维护 - 残值）最小。`,
  objective: "min",
  fourElements: {
    stage: "阶段 $k$：第 $k$ 个规划年度 ($k = 1, 2, \\dots, T$)",
    state: "状态 $t$：年初时当前设备的实际役龄 (使用年数 $t \\in [0, 5]$)",
    decision: "决策 $u_k \\in \\{\\text{Keep (保留)}, \\text{Replace (更新)}\\}$",
    transition: "状态转移：若保留则次年役龄 $t' = t+1$；若更新则次年役龄 $t' = 1$",
  },
  bellmanEquationLatex: `f_k(t) = \\min \\begin{cases} \\text{Keep: } r(t) + f_{k+1}(t+1) \\\\ \\text{Replace: } P - s(t) + r(0) + f_{k+1}(1) \\end{cases}`,
  boundaryConditionLatex: `f_{T+1}(t) = -s(t) \\quad (规划期末变卖设备收回残值)`,
  principleOfOptimalityProof: `在任意年份 k，无论设备初始役龄为何，后续规划年度的最优决策只依赖于当前役龄状态 t，与过往何年购置无关（满足无后效性与最优子结构）。`,
  spaceOptimization: {
    standard2D: "二维表格 O(T * T_max)",
    compressed1D: "一维滚动数组 O(T_max)",
    direction: "reverse",
    directionReason: "从规划期末 T+1 向第 1 年逆向递推。",
    timeComplexity: "O(T * T_max)",
    spaceComplexity2D: "O(T * T_max)",
    spaceComplexity1D: "O(T_max)",
  },
  defaultParams: {
    purchaseCost: 100,
    years: 5,
    maintenance: [15, 20, 28, 38, 52, 70],
    salvage: [70, 50, 35, 20, 10, 0],
  },
  paramSchema: [
    {
      key: "purchaseCost",
      label: "新设备购置费 P (万元)",
      type: "number",
      helperText: "例如 100",
    },
    {
      key: "years",
      label: "规划周期 T (年)",
      type: "number",
      helperText: "建议 3 ~ 6",
    },
  ],
  pythonCode: {
    iterative2D: `# 设备更新问题 DP求解
def equipment_replacement(P=100, T=5, r=None, s=None):
    if r is None: r = [15, 20, 28, 38, 52, 70]
    if s is None: s = [70, 50, 35, 20, 10, 0]
    
    # dp[k][t]: 第 k 年初役龄为 t 时的后续最小费用
    dp = [[0] * (T + 1) for _ in range(T + 2)]
    decision = [[""] * (T + 1) for _ in range(T + 2)]
    
    # 边界：第 T+1 年末折旧回收
    for t in range(T + 1):
        dp[T + 1][t] = -s[t]
        
    for k in range(T, 0, -1):
        for t in range(min(k, T)):
            cost_keep = r[t] + dp[k + 1][t + 1]
            cost_replace = P - s[t] + r[0] + dp[k + 1][1]
            if cost_keep <= cost_replace:
                dp[k][t] = cost_keep
                decision[k][t] = "Keep"
            else:
                dp[k][t] = cost_replace
                decision[k][t] = "Replace"
                
    return dp[1][0], dp`,
    rolling1D: `# 空间压缩 1D 实现`,
    memoizedRecursion: `# 带备忘录递归实现`,
    numpyVectorized: `# NumPy 向量化评估 Keep vs Replace`,
  },
  solver: (params) => {
    const P = Number(params.purchaseCost) || 100;
    const T = Math.min(6, Math.max(3, Number(params.years) || 5));
    const r = params.maintenance || [15, 20, 28, 38, 52, 70];
    const s = params.salvage || [70, 50, 35, 20, 10, 0];

    const rowNames = Array.from({ length: T + 1 }, (_, k) => (k === 0 ? `期末折旧回收(T=${T + 1})` : `第 ${T - k + 1} 年初`));
    const colNames = Array.from({ length: T + 1 }, (_, t) => `役龄 t=${t}年`);

    const table: (number | null)[][] = Array.from({ length: T + 1 }, () => Array(T + 1).fill(null));
    const choiceTable: string[][] = Array.from({ length: T + 1 }, () => Array(T + 1).fill(""));
    const steps: DPStep[] = [];
    let stepCount = 0;

    // 期末边界：t=0~T 卖出设备，费用为 -s(t)
    for (let t = 0; t <= T; t++) {
      const termVal = -s[t];
      table[0][t] = termVal;
      steps.push({
        stepIndex: stepCount++,
        stageIndex: 0,
        stateIndex: t,
        stageLabel: rowNames[0],
        stateLabel: colNames[t],
        cellLabel: `f_${T + 1}(${t})`,
        computedValue: termVal,
        isBoundary: true,
        prevDeps: [],
        formulaLatex: `f_{${T + 1}}(${t}) = -s(${t}) = ${termVal}`,
        formulaSubstitution: `期末变卖设备回收残值 ${s[t]} 万元`,
        chosenDecision: "变卖回收",
        decisionReason: "规划期结束残值结算",
      });
    }

    // 逆向递推第 T 年到第 1 年
    for (let rIdx = 1; rIdx <= T; rIdx++) {
      const year = T - rIdx + 1; // 5, 4, 3, 2, 1
      for (let t = 0; t <= Math.min(year - 1, T - 1); t++) {
        // Keep: r(t) + f_{year+1}(t+1)
        const prevRowKeep = rIdx - 1;
        const prevColKeep = t + 1;
        const nextKeepVal = table[prevRowKeep][prevColKeep] as number;
        const costKeep = r[t] + nextKeepVal;

        // Replace: P - s(t) + r(0) + f_{year+1}(1)
        const prevRowRep = rIdx - 1;
        const prevColRep = 1;
        const nextRepVal = table[prevRowRep][prevColRep] as number;
        const costReplace = P - s[t] + r[0] + nextRepVal;

        const isKeepBest = costKeep <= costReplace;
        const bestCost = isKeepBest ? costKeep : costReplace;
        const chosenDecision = isKeepBest ? "保留设备 (Keep)" : "置换新设备 (Replace)";
        choiceTable[rIdx][t] = isKeepBest ? "Keep" : "Replace";

        const prevDeps: DPPredecessorDep[] = [
          {
            row: prevRowKeep,
            col: prevColKeep,
            label: `f_{${year + 1}}(${t + 1})`,
            formulaPart: `保留: 维护${r[t]}+后续${nextKeepVal}=${costKeep}`,
            val: costKeep,
            isChosen: isKeepBest,
          },
          {
            row: prevRowRep,
            col: prevColRep,
            label: `f_{${year + 1}}(1)`,
            formulaPart: `更新: 净购费(${P}-${s[t]})+新维护${r[0]}+后续${nextRepVal}=${costReplace}`,
            val: costReplace,
            isChosen: !isKeepBest,
          },
        ];

        table[rIdx][t] = bestCost;

        steps.push({
          stepIndex: stepCount++,
          stageIndex: rIdx,
          stateIndex: t,
          stageLabel: rowNames[rIdx],
          stateLabel: colNames[t],
          cellLabel: `f_${year}(${t})`,
          computedValue: bestCost,
          isBoundary: false,
          prevDeps,
          formulaLatex: `f_${year}(${t}) = \\min \\{ \\text{Keep: } ${costKeep}, \\text{Replace: } ${costReplace} \\}`,
          formulaSubstitution: `min(保留=${costKeep}, 更新=${costReplace}) = ${bestCost}`,
          chosenDecision,
          decisionReason: isKeepBest
            ? `保留总开销 ${costKeep} 低于置换开销 ${costReplace}`
            : `设备过旧维护费激增，置换总开销 ${costReplace} 更为经济`,
        });
      }
    }

    // 正向回溯最优更新计划
    const optimalDecisions: DPBacktrackNode[] = [];
    let curAge = 0; // 从新设备开始
    let cumCost = 0;

    for (let yr = 1; yr <= T; yr++) {
      const rIdx = T - yr + 1;
      const dec = choiceTable[rIdx][curAge];
      if (dec === "Keep") {
        const stepExpense = r[curAge];
        cumCost += stepExpense;
        optimalDecisions.push({
          stageIndex: yr,
          stateIndex: curAge,
          stageName: `第 ${yr} 年初 (役龄${curAge}年)`,
          stateName: `役龄 ${curAge} 年`,
          decision: `【保留】继续运行 (当年维护费 ${stepExpense}万)`,
          stageReward: stepExpense,
          cumulativeValue: cumCost,
          nextStateIndex: curAge + 1,
        });
        curAge += 1;
      } else {
        const stepExpense = P - s[curAge] + r[0];
        cumCost += stepExpense;
        optimalDecisions.push({
          stageIndex: yr,
          stateIndex: curAge,
          stageName: `第 ${yr} 年初 (役龄${curAge}年)`,
          stateName: `役龄 ${curAge} 年`,
          decision: `【更新】折旧变卖并购新 (净支出 ${stepExpense}万)`,
          stageReward: stepExpense,
          cumulativeValue: cumCost,
          nextStateIndex: 1,
        });
        curAge = 1;
      }
    }

    // 期末残值回收
    const finalSalvage = s[curAge];
    cumCost -= finalSalvage;
    optimalDecisions.push({
      stageIndex: T + 1,
      stateIndex: curAge,
      stageName: `第 ${T} 年末 (规划结束)`,
      stateName: `最终役龄 ${curAge} 年`,
      decision: `期末残值折现回收 -${finalSalvage} 万元`,
      stageReward: -finalSalvage,
      cumulativeValue: cumCost,
    });

    const optimalValue = table[T][0] as number;

    return {
      table2D: table,
      rowNames,
      colNames,
      optimalValue,
      optimalDecisions,
      steps,
      summaryText: `在 ${T} 年规划期内，从新设备出发的最佳总净支出为 ${optimalValue} 万元。`,
    };
  },
};

// 5. 生产与库存调度决策 (Wagner-Whitin 批量订购与仓储优化)
export const productionInventoryPreset: DPProblemPreset = {
  id: "production_inventory",
  title: "生产与库存调度动态决策 (Wagner-Whitin)",
  shortTitle: "生产与仓储规划",
  category: "operations",
  badge: "供应链 / 批量生产",
  iconName: "Boxes",
  shortDesc: "权衡固定开工准备费(Setup Cost)与库存持有费(Holding Cost)，求解动态订货批量",
  detailedScenario: `工厂面临未来 $T = 4$ 个周期的确定性需求量：$d = [20, 50, 30, 40]$ 单位。
- 每次开工生产固定准备费：$K = 80$ 元；
- 单位产品生产成本：$c = 2$ 元/件；
- 单位产品每周期期末库存持有费：$h = 1$ 元/件·期；
- 期初库存为 0，期末库存亦为 0。
若在周期 $i$ 集中生产满足后续多个周期的需求，可节省开工准备费 $K$，但会增加库存积压持有费。
目标是确定各周期的生产计划，使全期总生产与持有成本最小。`,
  objective: "min",
  fourElements: {
    stage: "阶段 $t$：第 $t$ 个生产计划周期 ($t = 1, 2, \\dots, T$)",
    state: "状态 $I_{t-1}$：周期 $t$ 开始时的期初库存水平",
    decision: "决策 $x_t$：周期 $t$ 的计划生产量 ($x_t \\ge 0$)",
    transition: "状态转移：期末库存 $I_t = I_{t-1} + x_t - d_t$",
  },
  bellmanEquationLatex: `f(t) = \\min_{1 \\le j \\le t} \\{ f(j - 1) + K + c \\sum_{k=j}^t d_k + h \\sum_{k=j}^t (k - j) d_k \\}`,
  boundaryConditionLatex: `f(0) = 0 \\quad (0周期成本为0)`,
  principleOfOptimalityProof: `Wagner-Whitin 零库存性质定理：在最优生产策略中，每次开工生产必定发生在期初库存为 0 的时刻，即生产量恰好满足从当前周期开始连续若干个周期的需求总和。`,
  spaceOptimization: {
    standard2D: "区间成本矩阵 O(T^2)",
    compressed1D: "一维最优前缀成本向量 O(T)",
    direction: "forward",
    directionReason: "依据零库存性质，自左向右递推最优周期分割点。",
    timeComplexity: "O(T^2)",
    spaceComplexity2D: "O(T^2)",
    spaceComplexity1D: "O(T)",
  },
  defaultParams: {
    demands: [20, 50, 30, 40],
    setupCost: 80,
    unitCost: 2,
    holdingCost: 1,
  },
  paramSchema: [
    {
      key: "demands",
      label: "各周期需求量 (d_t)",
      type: "array",
      helperText: "逗号分隔数字，例如 20, 50, 30, 40",
    },
    {
      key: "setupCost",
      label: "固定开工准备费 (K)",
      type: "number",
      helperText: "例如 80",
    },
    {
      key: "holdingCost",
      label: "单位产品期末持有费 (h)",
      type: "number",
      helperText: "例如 1",
    },
  ],
  pythonCode: {
    iterative2D: `# Wagner-Whitin 动态批量模型
def wagner_whitin(demands, K=80, c=2, h=1):
    T = len(demands)
    f = [0] * (T + 1)
    last_prod = [0] * (T + 1)
    
    for t in range(1, T + 1):
        min_cost = float('inf')
        best_j = 1
        for j in range(1, t + 1):
            # 在周期 j 开工，生产满足 [j, t] 期间的需求
            prod_qty = sum(demands[j - 1 : t])
            prod_cost = K + c * prod_qty
            hold_cost = sum(h * (k - j) * demands[k - 1] for k in range(j, t + 1))
            total = f[j - 1] + prod_cost + hold_cost
            if total < min_cost:
                min_cost = total
                best_j = j
        f[t] = min_cost
        last_prod[t] = best_j
        
    return f[T], f`,
    rolling1D: `# 1D 前缀递推`,
    memoizedRecursion: `# 记忆化递归`,
    numpyVectorized: `# NumPy 矩阵向量化求上三角区间代价`,
  },
  solver: (params) => {
    const demands: number[] = Array.isArray(params.demands)
      ? params.demands.map(Number)
      : String(params.demands || "20,50,30,40").split(",").map(s => Number(s.trim()) || 10);
    const K = Number(params.setupCost) || 80;
    const c = Number(params.unitCost) || 2;
    const h = Number(params.holdingCost) || 1;
    const T = Math.min(demands.length, 6);

    const rowNames = ["初始边界 (0周期)", ...Array.from({ length: T }, (_, t) => `周期 1~${t + 1} (需求累计)`)];
    const colNames = Array.from({ length: T }, (_, j) => `在周期 ${j + 1} 开工批量生产`);

    const table: (number | null)[][] = Array.from({ length: T + 1 }, () => Array(T).fill(null));
    const lastProd: number[] = Array(T + 1).fill(0);
    const f: number[] = Array(T + 1).fill(0);
    const steps: DPStep[] = [];
    let stepCount = 0;

    // 边界 f(0) = 0
    table[0][0] = 0;
    steps.push({
      stepIndex: stepCount++,
      stageIndex: 0,
      stateIndex: 0,
      stageLabel: rowNames[0],
      stateLabel: "周期 0",
      cellLabel: "f(0)",
      computedValue: 0,
      isBoundary: true,
      prevDeps: [],
      formulaLatex: "f(0) = 0",
      formulaSubstitution: "边界条件：0 周期无生产持有成本",
      chosenDecision: "无生产",
      decisionReason: "初始状态",
    });

    for (let t = 1; t <= T; t++) {
      let minCost = Infinity;
      let bestJ = 1;
      const candidateDeps: DPPredecessorDep[] = [];
      const details: string[] = [];

      for (let j = 1; j <= t; j++) {
        // 在周期 j 集中开工，生产 [j, t] 需求
        let sumDemand = 0;
        let holdCost = 0;
        for (let k = j; k <= t; k++) {
          const dk = demands[k - 1];
          sumDemand += dk;
          holdCost += h * (k - j) * dk;
        }
        const prodCost = K + c * sumDemand;
        const prevF = f[j - 1];
        const total = prevF + prodCost + holdCost;

        details.push(`j=${j}: 前缀${prevF}+开工${K}+生产${c * sumDemand}+持有${holdCost}=${total}`);
        candidateDeps.push({
          row: j - 1,
          col: 0,
          label: `f(${j - 1})`,
          formulaPart: `在周${j}批量生产[${j}..${t}]: 成本=${total}`,
          val: total,
          isChosen: false,
        });

        table[t][j - 1] = total;

        if (total < minCost) {
          minCost = total;
          bestJ = j;
        }
      }

      candidateDeps.forEach((dep, idx) => {
        if (idx === bestJ - 1) dep.isChosen = true;
      });

      f[t] = minCost;
      lastProd[t] = bestJ;

      steps.push({
        stepIndex: stepCount++,
        stageIndex: t,
        stateIndex: bestJ - 1,
        stageLabel: rowNames[t],
        stateLabel: `周期 ${t}`,
        cellLabel: `f(${t})`,
        computedValue: minCost,
        isBoundary: false,
        prevDeps: candidateDeps,
        formulaLatex: `f(${t}) = \\min_{1 \\le j \\le ${t}} \\{ f(j-1) + K + c \\sum d + h \\sum (k-j)d_k \\}`,
        formulaSubstitution: `min(${details.join("; ")}) = ${minCost} (最优开工周期 j*=${bestJ})`,
        chosenDecision: `在周期 ${bestJ} 集中生产满足第 ${bestJ} 至 ${t} 周期的总需求`,
        decisionReason: `集中于周期 ${bestJ} 生产累计总支出 ${minCost} 最优`,
      });
    }

    // 回溯生产决策批次
    const optimalDecisions: DPBacktrackNode[] = [];
    let curT = T;
    while (curT > 0) {
      const j = lastProd[curT];
      let sumD = 0;
      for (let k = j; k <= curT; k++) sumD += demands[k - 1];

      optimalDecisions.unshift({
        stageIndex: j,
        stateIndex: curT,
        stageName: `周期 ${j}`,
        stateName: `覆盖需求 [周${j} ~ 周${curT}]`,
        decision: `【开工生产】数量 ${sumD} 单位 (满足周${j}~周${curT}需求量)`,
        stageReward: K + c * sumD,
        cumulativeValue: f[curT],
      });

      curT = j - 1;
    }

    return {
      table2D: table,
      rowNames,
      colNames,
      optimalValue: f[T],
      optimalDecisions,
      steps,
      summaryText: `在 $T = ${T}$ 个周期内的全局最低生产与持有综合总成本为 ${f[T]} 元。`,
    };
  },
};

// 6. 马科维茨/多阶段资本预算与投资组合决策 (Multi-stage Investment Portfolio / Capital Budgeting)
export const investmentPortfolioPreset: DPProblemPreset = {
  id: "investment_portfolio",
  title: "多阶段资本预算与投资组合决策",
  shortTitle: "多期资本预算",
  category: "financial",
  badge: "金融工程 / 复利增值",
  iconName: "TrendingUp",
  shortDesc: "多周期跨期资金在债券、股权与稳健理财间的动态分配，实现期末财富复利极大化",
  detailedScenario: `投资人初始拥有资金 $C = 6$ 万元（按万元为网格离散化），跨越 $T = 3$ 个投资年度。
在每个投资年度，可将手头可用资金在 3 种收益特性的标的间组合分配：
- **标的 A (稳健债券)**：固定年化收益率 8% (收益系数 1.08)；
- **标的 B (成长基金)**：期望年化收益率 15% (收益系数 1.15，限额投入)；
- **标的 C (创新实业)**：年化阶梯收益表（投入 0~6 万的确定性产出增值）。
目标是建立多阶段动态规划模型，确定每年各资产的再投资分配，使 3 年期末总资产最大化。`,
  objective: "max",
  fourElements: {
    stage: "阶段 $t$：第 $t$ 个投资周期 ($t = 1, 2, \\dots, T$)",
    state: "状态 $W_t$：第 $t$ 期初可支配的流动财富本息总额",
    decision: "决策 $u_t$：当期资金分配至各项资产的投资比例或额度",
    transition: "状态转移：次期初本息 $W_{t+1} = \\sum x_i \\cdot R_i$",
  },
  bellmanEquationLatex: `V_t(W) = \\max_{\\sum x_i = W} \\left\\{ V_{t+1}\\left( \\sum x_i \\cdot R_i \\right) \\right\\}`,
  boundaryConditionLatex: `V_{T+1}(W) = W \\quad (期末财富恒等值)`,
  principleOfOptimalityProof: `动态规划最优性定理：多期资产配置的最优策略具有马尔可夫无后效性，第 t 期的最优投资决策只依赖于当前累计财富 W_t，与历史如何赚得该财富无关。`,
  spaceOptimization: {
    standard2D: "离散财富网格 DP 矩阵 O(T * W_max)",
    compressed1D: "一维逆向滚动数组 O(W_max)",
    direction: "reverse",
    directionReason: "从最后一期倒推至第 1 期，每期求解单阶段资产最优组合。",
    timeComplexity: "O(T * W_max^2)",
    spaceComplexity2D: "O(T * W_max)",
    spaceComplexity1D: "O(W_max)",
  },
  defaultParams: {
    initialCapital: 6,
    stages: 3,
  },
  paramSchema: [
    {
      key: "initialCapital",
      label: "初始总资本 (万元)",
      type: "number",
      helperText: "建议 4 ~ 8 万元",
    },
    {
      key: "stages",
      label: "投资周期数 (年)",
      type: "number",
      helperText: "阶段数，建议 2 ~ 4 年",
    },
  ],
  pythonCode: {
    iterative2D: `# 多阶段资产配置 DP 模型
import numpy as np

def multi_period_investment(W0=6, T=3):
    # 离散财富状态网格
    # 返回期末最大财富与各阶段配置比例
    pass`,
    rolling1D: `# 滚动数组实现`,
    memoizedRecursion: `# 递归带备忘录`,
    numpyVectorized: `# NumPy 向量化矩阵优化`,
  },
  solver: (params) => {
    const W0 = Math.min(10, Math.max(3, Number(params.initialCapital) || 6));
    const T = Math.min(4, Math.max(2, Number(params.stages) || 3));

    // 标的 C 的阶梯收益增值倍率（投入 x 万元产生收益）
    const returnC = [0, 1.25, 2.45, 3.6, 4.7, 5.75, 6.75, 7.7, 8.6, 9.4, 10.1];

    const rowNames = ["期末财富结算 (T+1)", ...Array.from({ length: T }, (_, t) => `第 ${T - t} 投资年`)];
    const colNames = Array.from({ length: W0 + 1 }, (_, w) => `持有资金 ${w}万`);

    const table: (number | null)[][] = Array.from({ length: T + 1 }, () => Array(W0 + 1).fill(null));
    const choiceTable: Array<Array<{ bond: number; venture: number }>> = Array.from({ length: T + 1 }, () =>
      Array.from({ length: W0 + 1 }, () => ({ bond: 0, venture: 0 }))
    );
    const steps: DPStep[] = [];
    let stepCount = 0;

    // 边界条件：第 T+1 年末，持有 W 万元的价值即为 W
    for (let w = 0; w <= W0; w++) {
      table[0][w] = w;
      steps.push({
        stepIndex: stepCount++,
        stageIndex: 0,
        stateIndex: w,
        stageLabel: rowNames[0],
        stateLabel: colNames[w],
        cellLabel: `V_${T + 1}(${w})`,
        computedValue: w,
        isBoundary: true,
        prevDeps: [],
        formulaLatex: `V_{${T + 1}}(${w}) = ${w}`,
        formulaSubstitution: `期末财富评估：持有 ${w} 万元即为 ${w} 万元价值`,
        chosenDecision: "财富清算",
        decisionReason: "初始状态",
      });
    }

    // 逆向递推第 T 年到第 1 年
    for (let r = 1; r <= T; r++) {
      const year = T - r + 1;
      for (let w = 0; w <= W0; w++) {
        let maxWealth = 0;
        let bestBond = 0;
        let bestVenture = 0;
        const candidateDeps: DPPredecessorDep[] = [];
        const details: string[] = [];

        // 将 w 分配给 债券 (1.08x) 与 实业 C (returnC[v])
        for (let v = 0; v <= w; v++) {
          const b = w - v;
          const nextWealthRaw = b * 1.1 + (returnC[v] || v);
          const nextWealthInt = Math.min(W0, Math.round(nextWealthRaw));
          const futureVal = (table[r - 1][nextWealthInt] as number) * (nextWealthRaw / (nextWealthInt || 1));
          const totalExpected = Number(futureVal.toFixed(2));

          details.push(`实业${v}万+债券${b}万 -> 下期本息≈${nextWealthRaw.toFixed(2)}万 -> 终值${totalExpected}`);

          candidateDeps.push({
            row: r - 1,
            col: nextWealthInt,
            label: `V_${year + 1}(${nextWealthInt})`,
            formulaPart: `投实业${v}万/债${b}万: 预期${totalExpected}万`,
            val: totalExpected,
            isChosen: false,
          });

          if (totalExpected > maxWealth) {
            maxWealth = totalExpected;
            bestBond = b;
            bestVenture = v;
          }
        }

        candidateDeps.forEach((dep, idx) => {
          if (idx === bestVenture) dep.isChosen = true;
        });

        table[r][w] = maxWealth;
        choiceTable[r][w] = { bond: bestBond, venture: bestVenture };

        steps.push({
          stepIndex: stepCount++,
          stageIndex: r,
          stateIndex: w,
          stageLabel: rowNames[r],
          stateLabel: colNames[w],
          cellLabel: `V_${year}(${w})`,
          computedValue: maxWealth,
          isBoundary: false,
          prevDeps: candidateDeps,
          formulaLatex: `V_${year}(${w}) = \\max_{b+v=${w}} \\{ V_{${year + 1}}(1.1b + g(v)) \\}`,
          formulaSubstitution: `max(${details.slice(0, 3).join("; ")}) = ${maxWealth} (实业${bestVenture}万, 稳健债${bestBond}万)`,
          chosenDecision: `实业投入 ${bestVenture}万，稳健理财 ${bestBond}万`,
          decisionReason: `此组合在风险收益权衡下实现跨期财富极大化 ${maxWealth} 万元`,
        });
      }
    }

    // 正向回溯
    const optimalDecisions: DPBacktrackNode[] = [];
    let curW = W0;
    for (let yr = 1; yr <= T; yr++) {
      const r = T - yr + 1;
      const { bond, venture } = choiceTable[r][curW];
      const stepGain = Number((bond * 1.1 + (returnC[venture] || venture)).toFixed(2));

      optimalDecisions.push({
        stageIndex: yr,
        stateIndex: curW,
        stageName: `第 ${yr} 投资年 (资金${curW}万)`,
        stateName: `资金 ${curW} 万元`,
        decision: `配置：实业项目 ${venture} 万元，稳健固收 ${bond} 万元 (当期产出约 ${stepGain}万)`,
        stageReward: stepGain - curW,
        cumulativeValue: table[r][curW] as number,
        nextStateIndex: Math.min(W0, Math.round(stepGain)),
      });

      curW = Math.min(W0, Math.round(stepGain));
    }

    const optimalValue = table[T][W0] as number;

    return {
      table2D: table,
      rowNames,
      colNames,
      optimalValue,
      optimalDecisions,
      steps,
      summaryText: `从初始资本 ${W0} 万元出发，历经 ${T} 年多阶段动态投资复利配置，期末预期最大财富为 ${optimalValue} 万元。`,
    };
  },
};

export const allPresets: DPProblemPreset[] = [
  knapsackPreset,
  resourceAllocationPreset,
  multiStageGraphPreset,
  equipmentReplacementPreset,
  productionInventoryPreset,
  investmentPortfolioPreset,
];
