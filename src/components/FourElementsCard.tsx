import React, { useState } from "react";
import { DPProblemPreset, DPExecutionResult } from "../types";
import { MathView } from "./MathView";
import {
  Compass,
  CheckCircle2,
  HelpCircle,
  Sparkles,
  ArrowRight,
  TrendingUp,
  Cpu,
  Layers,
  Sliders,
  Calculator,
  Target,
  Workflow,
  Sigma,
  BookOpen,
} from "lucide-react";

interface FourElementsCardProps {
  preset: DPProblemPreset;
  executionResult: DPExecutionResult;
  onGoToSandbox: () => void;
}

export const FourElementsCard: React.FC<FourElementsCardProps> = ({
  preset,
  executionResult,
  onGoToSandbox,
}) => {
  const [showProof, setShowProof] = useState(false);
  const [recurrenceMode, setRecurrenceMode] = useState<"backward" | "forward">("backward");

  const elements = [
    {
      id: "stage",
      num: "01",
      label: "阶段 (Stage k)",
      sub: "时空与进程划分",
      desc: preset.fourElements.stage,
      badge: "过程离散化",
      color: "bg-blue-50 border-blue-200 text-blue-700",
      iconBg: "bg-blue-100 text-blue-700",
    },
    {
      id: "state",
      num: "02",
      label: "状态 (State sk)",
      sub: "无后效性刻画",
      desc: preset.fourElements.state,
      badge: "状态空间 S_k",
      color: "bg-emerald-50 border-emerald-200 text-emerald-700",
      iconBg: "bg-emerald-100 text-emerald-700",
    },
    {
      id: "decision",
      num: "03",
      label: "决策与策略 (Decision uk & Policy)",
      sub: "阶段允许选择集 D_k(s_k)",
      desc: preset.fourElements.decision,
      badge: "决策算子",
      color: "bg-amber-50 border-amber-200 text-amber-700",
      iconBg: "bg-amber-100 text-amber-700",
    },
    {
      id: "transition",
      num: "04",
      label: "状态转移规律 (Transition)",
      sub: "确定性演变律 T_k(s_k, u_k)",
      desc: preset.fourElements.transition,
      badge: "转移映射",
      color: "bg-purple-50 border-purple-200 text-purple-700",
      iconBg: "bg-purple-100 text-purple-700",
    },
  ];

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* 案例背景与运筹概述 */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-3 py-1 text-xs font-semibold text-blue-700 bg-blue-50 border border-blue-200 rounded-full font-mono">
                {preset.badge}
              </span>
              <h2 className="text-xl font-bold text-slate-900">{preset.title}</h2>
            </div>
            <p className="text-sm text-slate-600 mt-1.5">{preset.shortDesc}</p>
          </div>

          <button
            id="quick-start-sandbox-btn"
            onClick={onGoToSandbox}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-xs transition-colors shrink-0"
          >
            <span>进入填表演播沙盒</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {/* 详细场景文本 */}
        <div className="mt-4 p-4 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-700 leading-relaxed">
          <p className="whitespace-pre-line">{preset.detailedScenario}</p>
        </div>
      </div>

      {/* 运筹模型与基础要素矩阵切片 */}
      <div>
        <div className="flex items-center justify-between mb-3 px-1">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-blue-600" />
            <h3 className="text-sm font-bold text-slate-900">运筹模型与基本要素定义</h3>
          </div>
          <span className="text-xs text-slate-400 font-mono">Elements of Dynamic Programming</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {elements.map((item) => (
            <div
              key={item.id}
              className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs hover:border-blue-300 transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2.5">
                    <div className={`w-8 h-8 rounded-xl ${item.iconBg} flex items-center justify-center text-xs font-bold font-mono`}>
                      {item.num}
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-slate-900">{item.label}</h4>
                      <p className="text-[11px] text-slate-400">{item.sub}</p>
                    </div>
                  </div>
                  <span className={`px-2.5 py-0.5 text-[11px] font-medium rounded-full border ${item.color}`}>
                    {item.badge}
                  </span>
                </div>
                <div className="text-xs sm:text-sm text-slate-700 mt-2 leading-relaxed bg-slate-50/80 p-3.5 rounded-xl border border-slate-100 font-sans">
                  {item.desc}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 指标函数 (Performance Index Function) 核心要素块 */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <Sigma className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">
                指标函数 (Performance Index Function)
              </h3>
              <p className="text-xs text-slate-500">
                衡量阶段效益与全过程策略优劣的实值评价函数
              </p>
            </div>
          </div>
          <span className="px-2.5 py-1 text-xs font-semibold text-indigo-700 bg-indigo-50 border border-indigo-200 rounded-lg font-mono">
            阶段指标 v_k & 过程指标 V_{"{k,n}"}
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* 阶段指标函数 */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-800">1. 阶段指标函数</span>
              <span className="text-[10px] font-mono font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded">
                即时效益/成本
              </span>
            </div>
            <div className="py-2 bg-white rounded-lg border border-slate-200 flex items-center justify-center">
              <MathView math="v_k(s_k, u_k)" className="text-sm font-bold text-slate-900" />
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              描述在第 <code className="text-slate-800 font-mono">k</code> 阶段处于状态 <code className="text-slate-800 font-mono">s_k</code> 并采取决策 <code className="text-slate-800 font-mono">u_k</code> 时的即时收益或付出成本。
            </p>
          </div>

          {/* 过程指标函数 */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-800">2. 过程指标函数</span>
              <span className="text-[10px] font-mono font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded">
                累计全过程效用
              </span>
            </div>
            <div className="py-2 bg-white rounded-lg border border-slate-200 flex items-center justify-center">
              <MathView math="V_{k,n}(s_k, P_{k,n}) = \sum_{j=k}^n v_j(s_j, u_j)" className="text-xs font-bold text-slate-900" />
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              从第 <code className="text-slate-800 font-mono">k</code> 阶段状态出发，沿策略序列 <code className="text-slate-800 font-mono">P_{"{k,n}"}</code> 执行至最终阶段所获得的累计总指标（加法型、乘法型或极值型）。
            </p>
          </div>

          {/* 最优指标函数 */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-800">3. 最优指标函数</span>
              <span className="text-[10px] font-mono font-bold text-purple-600 bg-purple-50 px-2 py-0.5 rounded">
                贝尔曼极值
              </span>
            </div>
            <div className="py-2 bg-white rounded-lg border border-slate-200 flex items-center justify-center">
              <MathView math="f_k(s_k) = \operatorname{opt}_{P_{k,n}} V_{k,n}(s_k, P_{k,n})" className="text-xs font-bold text-slate-900" />
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              在状态 <code className="text-slate-800 font-mono">s_k</code> 下所有允许策略中能达到的最大收益（或最小成本），构成了 DP 表格中每个单元格的核心记录值。
            </p>
          </div>
        </div>
      </div>

      {/* 动态规划递推方程 (DP Recurrence Equation) 核心要素块 */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <Compass className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">
                动态规划基本递推方程 (DP Recurrence Equations)
              </h3>
              <p className="text-xs text-slate-500">
                基于贝尔曼最优性原理建立的跨阶段状态转移与价值递推关系
              </p>
            </div>
          </div>

          {/* 逆序递推 vs 顺序递推 切换器 */}
          <div className="inline-flex rounded-xl p-1 bg-slate-100 border border-slate-200">
            <button
              onClick={() => setRecurrenceMode("backward")}
              className={`px-3 py-1 text-xs font-semibold rounded-lg transition-all ${
                recurrenceMode === "backward"
                  ? "bg-white text-blue-700 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              逆序基本递推 (Backward)
            </button>
            <button
              onClick={() => setRecurrenceMode("forward")}
              className={`px-3 py-1 text-xs font-semibold rounded-lg transition-all ${
                recurrenceMode === "forward"
                  ? "bg-white text-blue-700 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              顺序基本递推 (Forward)
            </button>
          </div>
        </div>

        {/* 理论通式卡片 */}
        <div className="p-5 bg-gradient-to-r from-blue-50/50 via-slate-50 to-indigo-50/40 rounded-2xl border border-blue-100/80 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-blue-900">
              {recurrenceMode === "backward" ? "逆序动态规划通用形式 (从终态反推初态)" : "顺序动态规划通用形式 (从初态正推终态)"}
            </span>
            <span className="text-[11px] font-mono text-slate-500">
              {recurrenceMode === "backward" ? "阶段 k = n, n-1, ..., 1" : "阶段 k = 1, 2, ..., n"}
            </span>
          </div>

          <div className="py-3 bg-white/90 backdrop-blur-xs rounded-xl border border-blue-200/60 flex items-center justify-center shadow-xs">
            {recurrenceMode === "backward" ? (
              <MathView
                math="f_k(s_k) = \operatorname{opt}_{u_k \in D_k(s_k)} \Big\{ v_k(s_k, u_k) \oplus f_{k+1}\big(T_k(s_k, u_k)\big) \Big\}"
                block
                className="text-base sm:text-lg text-slate-900 font-bold"
              />
            ) : (
              <MathView
                math="f_k(s_k) = \operatorname{opt}_{u_{k-1}} \Big\{ f_{k-1}(s_{k-1}) \oplus v_{k-1}(s_{k-1}, u_{k-1}) \Big\} \quad \text{s.t. } s_k = T_{k-1}(s_{k-1}, u_{k-1})"
                block
                className="text-base sm:text-lg text-slate-900 font-bold"
              />
            )}
          </div>
        </div>

        {/* 当前案例具体方程 */}
        <div className="p-5 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-800">
              当前案例针对性递推方程 ({preset.shortTitle})
            </span>
            <span className="text-[11px] font-mono text-blue-600 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
              目标: {preset.objective === "max" ? "极大化 (MAX)" : "极小化 (MIN)"}
            </span>
          </div>
          <div className="p-4 bg-white rounded-xl border border-slate-200 flex items-center justify-center">
            <MathView math={preset.bellmanEquationLatex} block className="text-sm sm:text-base text-slate-900 font-medium" />
          </div>
        </div>

        {/* 边界条件与最优性证明 */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
            <h4 className="text-xs font-bold text-slate-600 uppercase tracking-wider">
              边界条件与基底状态
            </h4>
            <div className="p-3 bg-white rounded-lg border border-slate-200 font-mono text-xs text-slate-800">
              <MathView math={preset.boundaryConditionLatex} />
            </div>
            <p className="text-[11px] text-slate-500">
              作为动态规划自底向上填表的初始种子，奠定子问题递推基础。
            </p>
          </div>

          <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
            <h4 className="text-xs font-bold text-slate-600 uppercase tracking-wider">
              全过程目标泛函
            </h4>
            <div className="p-3 bg-white rounded-lg border border-slate-200 font-mono text-xs text-slate-800">
              <MathView math={preset.objectiveFunctionLatex || "\\max \\sum_{i=1}^N v_i \\quad \\text{s.t. 约束满足}"} />
            </div>
            <p className="text-[11px] text-slate-500">
              多阶段决策的全局优化目标，通过子问题递归达到全局最优。
            </p>
          </div>
        </div>

        {/* 最优性原理严格数学证明折叠面板 */}
        <div className="pt-2 border-t border-slate-100">
          <button
            onClick={() => setShowProof(!showProof)}
            className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1.5 transition-colors"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{showProof ? "收起" : "展开"} 贝尔曼最优性原理（反证法严格证明）</span>
          </button>

          {showProof && (
            <div className="mt-3 p-4 rounded-xl bg-slate-900 text-slate-200 text-xs font-sans leading-relaxed border border-slate-800 space-y-2">
              <div className="font-bold text-blue-400">定理：贝尔曼最优性原理 (Bellman's Principle of Optimality)</div>
              <p>
                一个最优策略具有这样的性质：无论初始状态和初始决策是什么，其余的决策对于由初始决策所形成的后续状态而言，也必须构成一个最优策略。
              </p>
              <div className="font-bold text-slate-300 mt-2">反证法 (Proof by Contradiction)：</div>
              <p className="text-slate-300">
                假设全局最优策略为 <code className="text-amber-300 font-mono">P* = (u_1*, u_2*, ..., u_k*, ..., u_N*)</code>。
                若从阶段 <code className="text-amber-300 font-mono">k</code> 开始存在另一策略 <code className="text-amber-300 font-mono">P'</code> 优于 <code className="text-amber-300 font-mono">(u_k*, ..., u_N*)</code>，
                则用 <code className="text-amber-300 font-mono">P'</code> 替换后可得到更优的全局策略，这与 <code className="text-amber-300 font-mono">P*</code> 的全局最优性矛盾！故最优子结构必然成立。
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
