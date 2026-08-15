import React, { useState } from "react";
import { DPProblemPreset, DPExecutionResult } from "../types";
import {
  Layers,
  ArrowRight,
  AlertTriangle,
  CheckCircle2,
  Cpu,
  RefreshCw,
  Zap,
} from "lucide-react";

interface SpaceCompressionViewProps {
  preset: DPProblemPreset;
  executionResult: DPExecutionResult;
}

export const SpaceCompressionView: React.FC<SpaceCompressionViewProps> = ({
  preset,
  executionResult,
}) => {
  const [testLoopDirection, setTestLoopDirection] = useState<"reverse" | "forward">(
    preset.spaceOptimization.direction === "forward" ? "forward" : "reverse"
  );
  const [simStep, setSimStep] = useState(0);

  // 模拟一个经典 0-1 背包 1D 滚动数组更新示范：
  // 假设施加物品重量 w=2, 价值 v=3, 背包容量 W=6
  // 初始 dp: [0, 0, 0, 0, 0, 0, 0]
  const reverseHistory = [
    { desc: "初始状态 (阶段 i-1)", arr: [0, 0, 0, 0, 0, 0, 0], activeIdx: -1 },
    { desc: "w=6: dp[6] = max(dp[6], dp[4]+3) = max(0, 0+3) = 3", arr: [0, 0, 0, 0, 0, 0, 3], activeIdx: 6 },
    { desc: "w=5: dp[5] = max(dp[5], dp[3]+3) = max(0, 0+3) = 3", arr: [0, 0, 0, 0, 0, 3, 3], activeIdx: 5 },
    { desc: "w=4: dp[4] = max(dp[4], dp[2]+3) = max(0, 0+3) = 3", arr: [0, 0, 0, 0, 3, 3, 3], activeIdx: 4 },
    { desc: "w=3: dp[3] = max(dp[3], dp[1]+3) = max(0, 0+3) = 3", arr: [0, 0, 0, 3, 3, 3, 3], activeIdx: 3 },
    { desc: "w=2: dp[2] = max(dp[2], dp[0]+3) = max(0, 0+3) = 3", arr: [0, 0, 3, 3, 3, 3, 3], activeIdx: 2 },
  ];

  const forwardHistory = [
    { desc: "初始状态 (阶段 i-1)", arr: [0, 0, 0, 0, 0, 0, 0], activeIdx: -1 },
    { desc: "w=2: dp[2] = max(dp[2], dp[0]+3) = max(0, 0+3) = 3 (选1次)", arr: [0, 0, 3, 0, 0, 0, 0], activeIdx: 2 },
    { desc: "w=3: dp[3] = max(dp[3], dp[1]+3) = max(0, 0+3) = 3 (选1次)", arr: [0, 0, 3, 3, 0, 0, 0], activeIdx: 3 },
    { desc: "w=4: dp[4] = max(dp[4], dp[2]+3) = max(0, 3+3) = 6 【已被覆写，选了2次!】", arr: [0, 0, 3, 3, 6, 0, 0], activeIdx: 4 },
    { desc: "w=5: dp[5] = max(dp[5], dp[3]+3) = max(0, 3+3) = 6 【已被覆写，选了2次!】", arr: [0, 0, 3, 3, 6, 6, 0], activeIdx: 5 },
    { desc: "w=6: dp[6] = max(dp[6], dp[4]+3) = max(0, 6+3) = 9 【选了3次! 变成完全背包】", arr: [0, 0, 3, 3, 6, 6, 9], activeIdx: 6 },
  ];

  const activeHistory = testLoopDirection === "reverse" ? reverseHistory : forwardHistory;
  const currentSnapshot = activeHistory[Math.min(simStep, activeHistory.length - 1)];

  return (
    <div className="space-y-6">
      {/* 空间优化与算法三范式对比 */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* 2D 矩阵标准迭代 */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">范式 1</span>
              <span className="px-2.5 py-0.5 text-[11px] font-bold bg-blue-50 text-blue-700 rounded-full border border-blue-200">
                二维表格自底向上
              </span>
            </div>
            <h4 className="text-sm font-bold text-slate-900 mb-2">标准 2D 状态矩阵</h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              保留所有历史阶段的所有状态，极易进行决策回溯与全局路径复原，但空间占用大。
            </p>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-100 font-mono text-xs text-slate-700">
            空间复杂度: <span className="font-bold text-blue-700">{preset.spaceOptimization.spaceComplexity2D}</span>
          </div>
        </div>

        {/* 1D 滚动数组空间压缩 */}
        <div className="bg-white rounded-2xl p-5 border border-blue-300 shadow-xs flex flex-col justify-between ring-2 ring-blue-100">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-blue-600 uppercase tracking-wider">范式 2 · 推荐</span>
              <span className="px-2.5 py-0.5 text-[11px] font-bold bg-blue-50 text-blue-700 rounded-full border border-blue-200">
                一维滚动数组
              </span>
            </div>
            <h4 className="text-sm font-bold text-slate-900 mb-2">原地状态覆盖压缩</h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              根据前驱依赖仅跨越一层（$i-1 \to i$）的特性，将空间压缩为一维数组，极大节约内存。
            </p>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-100 font-mono text-xs text-slate-700">
            空间复杂度: <span className="font-bold text-blue-700">{preset.spaceOptimization.spaceComplexity1D}</span>
          </div>
        </div>

        {/* 备忘录自顶向下递归 */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">范式 3</span>
              <span className="px-2.5 py-0.5 text-[11px] font-bold bg-purple-50 text-purple-700 rounded-full border border-purple-200">
                记忆化搜索
              </span>
            </div>
            <h4 className="text-sm font-bold text-slate-900 mb-2">自顶向下剪枝 Memo</h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              仅计算实际可达的状态，避免盲目遍历无用状态，适合稀疏状态树或图上最优路径搜索。
            </p>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-100 font-mono text-xs text-slate-700">
            空间复杂度: <span className="font-bold text-purple-700">O(状态数 + 递归栈深度)</span>
          </div>
        </div>
      </div>

      {/* 滚动数组压缩原理及循环方向分析 */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-2">
              <Layers className="w-5 h-5 text-blue-600" />
              <h3 className="text-base font-bold text-slate-900">
                滚动数组压缩机制与循环方向理论
              </h3>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              当前案例适用循环策略: <span className="font-semibold text-blue-700">{preset.spaceOptimization.direction === "reverse" ? "逆序 (Reverse)" : "正序 (Forward)"}</span>
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-500">试验方向:</span>
            <div className="inline-flex rounded-xl p-1 bg-slate-100 border border-slate-200">
              <button
                onClick={() => {
                  setTestLoopDirection("reverse");
                  setSimStep(0);
                }}
                className={`px-3 py-1 text-xs font-semibold rounded-lg transition-all ${
                  testLoopDirection === "reverse"
                    ? "bg-white text-blue-700 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                逆序循环 (0-1背包不重复)
              </button>
              <button
                onClick={() => {
                  setTestLoopDirection("forward");
                  setSimStep(0);
                }}
                className={`px-3 py-1 text-xs font-semibold rounded-lg transition-all ${
                  testLoopDirection === "forward"
                    ? "bg-white text-rose-700 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                正序循环 (导致状态重复选择)
              </button>
            </div>
          </div>
        </div>

        {/* 动态可视化演示 1D 数组 */}
        <div className="bg-slate-50/80 p-5 rounded-2xl border border-slate-200 space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="text-xs font-mono text-slate-700">
              <span className="font-bold text-slate-900">1D 数组当前演进状态 (容量 0 ~ 6):</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setSimStep((prev) => Math.max(0, prev - 1))}
                disabled={simStep === 0}
                className="px-2.5 py-1 text-xs font-medium bg-white border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-40"
              >
                上一步
              </button>
              <span className="text-xs font-mono text-slate-500">
                {simStep} / {activeHistory.length - 1}
              </span>
              <button
                onClick={() => setSimStep((prev) => Math.min(activeHistory.length - 1, prev + 1))}
                disabled={simStep === activeHistory.length - 1}
                className="px-2.5 py-1 text-xs font-medium bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-40 shadow-xs"
              >
                下一步
              </button>
            </div>
          </div>

          {/* 1D 数组格可视化 */}
          <div className="grid grid-cols-7 gap-2">
            {currentSnapshot.arr.map((val, idx) => {
              const isActive = currentSnapshot.activeIdx === idx;
              return (
                <div
                  key={idx}
                  className={`p-3 rounded-xl border text-center transition-all ${
                    isActive
                      ? "bg-blue-600 text-white border-blue-700 shadow-md ring-4 ring-blue-100 scale-105"
                      : "bg-white text-slate-800 border-slate-200"
                  }`}
                >
                  <div className="text-[10px] font-mono opacity-60">dp[{idx}]</div>
                  <div className="text-base font-bold font-mono mt-0.5">{val}</div>
                </div>
              );
            })}
          </div>

          <div className="text-xs p-3 rounded-xl bg-white border border-slate-200 text-slate-700 font-mono">
            {currentSnapshot.desc}
          </div>
        </div>

        {/* 核心原理解析 */}
        <div className="p-4 rounded-xl bg-blue-50/50 border border-blue-100 text-xs text-slate-700 leading-relaxed space-y-2">
          <div className="font-bold text-blue-900 flex items-center gap-1.5">
            <Zap className="w-4 h-4 text-blue-600" />
            <span>为什么当前案例要求 {preset.spaceOptimization.direction === "reverse" ? "逆序" : "正序"} 遍历？</span>
          </div>
          <p>{preset.spaceOptimization.reason}</p>
        </div>
      </div>
    </div>
  );
};
