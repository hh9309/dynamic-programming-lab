import React, { useState } from "react";
import { DPProblemPreset, DPExecutionResult, DPStep } from "../types";
import { MathView } from "./MathView";
import {
  Sparkles,
  ArrowRight,
  GitBranch,
  Eye,
  CheckCircle,
  HelpCircle,
  Clock,
  Layers,
  Flame,
  RotateCcw,
  Play,
  Pause,
  SkipForward,
} from "lucide-react";

interface DPTableSandboxProps {
  preset: DPProblemPreset;
  executionResult: DPExecutionResult;
  currentStepIndex: number;
  onJumpToStep: (stepIndex: number) => void;
  onRequestAIExplain: (step: DPStep) => void;
  isAIExplaining: boolean;
  aiExplanation: string | null;
  isPlaying?: boolean;
  onTogglePlay?: () => void;
  onStepForward?: () => void;
  onReset?: () => void;
  playbackSpeed?: number;
  onSpeedChange?: (speed: number) => void;
}

export const DPTableSandbox: React.FC<DPTableSandboxProps> = ({
  preset,
  executionResult,
  currentStepIndex,
  onJumpToStep,
  onRequestAIExplain,
  isAIExplaining,
  aiExplanation,
  isPlaying = false,
  onTogglePlay,
  onStepForward,
  onReset,
  playbackSpeed = 1,
  onSpeedChange,
}) => {
  const [showBacktrackPath, setShowBacktrackPath] = useState(true);

  const { table2D, rowNames, colNames, steps, optimalDecisions } = executionResult;
  const currentStep = steps[currentStepIndex] || steps[0];

  // 计算当前已填写的单元格状态
  const cellStepMap = new Map<string, number>();
  steps.forEach((st) => {
    cellStepMap.set(`${st.stageIndex}-${st.stateIndex}`, st.stepIndex);
  });

  // 判断是否在最优回溯路径上
  const optimalCellSet = new Set<string>();
  optimalDecisions.forEach((dec) => {
    optimalCellSet.add(`${dec.stageIndex}-${dec.stateIndex}`);
  });

  // 当前步骤依赖的前驱单元格映射
  const predDepMap = new Map<string, { isChosen: boolean; formulaPart: string; val: number }>();
  if (currentStep && currentStep.prevDeps) {
    currentStep.prevDeps.forEach((dep) => {
      predDepMap.set(`${dep.row}-${dep.col}`, {
        isChosen: dep.isChosen,
        formulaPart: dep.formulaPart,
        val: dep.val,
      });
    });
  }

  const totalSteps = steps.length;
  const progressPct = totalSteps > 1 ? (currentStepIndex / (totalSteps - 1)) * 100 : 100;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* 左侧及中央：DP 状态转移矩阵与播放器 (占 2 列) */}
      <div className="lg:col-span-2 space-y-6">
        {/* DP 矩阵主卡片 */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
          {/* 卡片头部 */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
            <div>
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-blue-600 animate-pulse" />
                <h3 className="text-base font-bold text-slate-900">
                  DP 状态转移矩阵 (DP Table Matrix)
                </h3>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                正在演示: 逐格填表演播 · {currentPresetStepDescription(currentStep, rowNames, colNames)}
              </p>
            </div>

            <div className="flex items-center gap-2 flex-wrap text-xs">
              <span className="px-2.5 py-1 bg-blue-50 text-blue-700 font-mono font-medium rounded-lg border border-blue-200">
                i = {currentStep?.stageIndex ?? 0}, j = {currentStep?.stateIndex ?? 0}
              </span>
              <label className="flex items-center gap-1.5 cursor-pointer bg-slate-50 px-2.5 py-1 rounded-lg border border-slate-200 text-slate-700 font-medium">
                <input
                  type="checkbox"
                  checked={showBacktrackPath}
                  onChange={(e) => setShowBacktrackPath(e.target.checked)}
                  className="rounded text-blue-600 focus:ring-blue-500 w-3.5 h-3.5"
                />
                <span>高亮最优回溯</span>
              </label>
            </div>
          </div>

          {/* 图例条 */}
          <div className="flex items-center gap-4 text-xs flex-wrap bg-slate-50/80 p-2.5 rounded-xl border border-slate-100">
            <div className="flex items-center gap-1.5">
              <span className="w-3.5 h-3.5 rounded bg-blue-600 border border-blue-700 inline-block" />
              <span className="text-slate-600">当前计算格</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3.5 h-3.5 rounded bg-green-100 border border-green-400 inline-block" />
              <span className="text-slate-600">最优前驱 (u*)</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3.5 h-3.5 rounded bg-blue-100 border border-blue-300 inline-block" />
              <span className="text-slate-600">候选前驱</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3.5 h-3.5 rounded bg-white border-2 border-dashed border-slate-300 inline-block" />
              <span className="text-slate-400">待计算</span>
            </div>
          </div>

          {/* 表格容器 */}
          <div className="overflow-x-auto max-h-[440px] border border-slate-200 rounded-xl">
            <table className="w-full border-collapse text-center text-xs">
              <thead className="bg-slate-100/90 sticky top-0 z-20 border-b border-slate-200 text-slate-700 font-mono">
                <tr>
                  <th className="p-3 border-r border-slate-200 sticky left-0 z-20 bg-slate-100 min-w-[130px] text-left font-bold text-slate-800">
                    阶段 / 决策 \ 状态
                  </th>
                  {colNames.map((colName, cIdx) => {
                    const isColActive = currentStep && currentStep.stateIndex === cIdx;
                    return (
                      <th
                        key={cIdx}
                        className={`p-3 border-r border-slate-200 min-w-[68px] whitespace-nowrap font-medium transition-colors ${
                          isColActive ? "bg-blue-100 text-blue-900 font-bold" : ""
                        }`}
                      >
                        {colName}
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody>
                {rowNames.map((rowName, rIdx) => {
                  const isCurrentRow = currentStep && currentStep.stageIndex === rIdx;
                  return (
                    <tr
                      key={rIdx}
                      className={`border-b border-slate-100 hover:bg-slate-50/60 transition-colors ${
                        isCurrentRow ? "bg-blue-50/30" : ""
                      }`}
                    >
                      {/* 行表头 */}
                      <td className="p-3 border-r border-slate-200 sticky left-0 z-10 bg-white font-medium text-left text-slate-800 whitespace-nowrap shadow-xs">
                        <div className="flex items-center gap-1.5">
                          <span className="w-1.5 h-1.5 rounded-full bg-slate-400" />
                          <span className="truncate max-w-[140px]" title={rowName}>
                            {rowName}
                          </span>
                        </div>
                      </td>

                      {/* 单元格列表 */}
                      {colNames.map((_, cIdx) => {
                        const cellKey = `${rIdx}-${cIdx}`;
                        const stepIndex = cellStepMap.get(cellKey);
                        const isCalculated = stepIndex !== undefined && stepIndex <= currentStepIndex;
                        const isCurrentCell =
                          currentStep && currentStep.stageIndex === rIdx && currentStep.stateIndex === cIdx;
                        const isOptimal = showBacktrackPath && optimalCellSet.has(cellKey);
                        const predInfo = predDepMap.get(cellKey);

                        let cellClass = "bg-white text-slate-300 border-dashed border border-slate-200";
                        let valDisplay: React.ReactNode = "·";

                        if (isCalculated && stepIndex !== undefined) {
                          const val = table2D[rIdx]?.[cIdx];
                          valDisplay = val !== undefined ? (val >= 99999 ? "∞" : val) : "-";

                          if (isCurrentCell) {
                            cellClass =
                              "bg-blue-600 text-white font-bold ring-4 ring-blue-100 font-mono shadow-md z-10";
                          } else if (predInfo) {
                            if (predInfo.isChosen) {
                              cellClass =
                                "bg-green-100 border-2 border-green-500 text-green-900 font-bold font-mono shadow-xs animate-pulse";
                            } else {
                              cellClass =
                                "bg-blue-100 border border-blue-400 text-blue-900 font-semibold font-mono";
                            }
                          } else if (isOptimal) {
                            cellClass =
                              "bg-amber-100/80 border border-amber-400 text-amber-900 font-bold font-mono";
                          } else {
                            cellClass = "bg-slate-50 text-slate-800 border border-slate-200 font-mono";
                          }
                        }

                        return (
                          <td
                            key={cIdx}
                            onClick={() => {
                              if (stepIndex !== undefined) {
                                onJumpToStep(stepIndex);
                              }
                            }}
                            className={`p-2 border-r border-slate-200 transition-all cursor-pointer ${cellClass}`}
                            title={`阶段: ${rowName}, 状态: ${colNames[cIdx]}\n${
                              stepIndex !== undefined ? `计算步数: 第 ${stepIndex} 步 (点击跳转)` : "尚未计算"
                            }`}
                          >
                            <div className="flex flex-col items-center justify-center min-h-[30px]">
                              <span className="text-xs">{valDisplay}</span>
                              {isOptimal && (
                                <span className="text-[9px] font-bold text-amber-700 tracking-tighter">
                                  OPT
                                </span>
                              )}
                            </div>
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* 进度条与播放控制器 */}
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-slate-100">
            {/* 进度条 */}
            <div className="w-full sm:flex-1 flex items-center space-x-3">
              <span className="text-xs font-mono text-slate-500 font-semibold">
                步数 {currentStepIndex}/{Math.max(0, totalSteps - 1)}
              </span>
              <div className="flex-1 bg-slate-100 h-2 rounded-full overflow-hidden">
                <div
                  className="bg-blue-600 h-full rounded-full transition-all duration-200"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
              <span className="text-xs font-mono text-blue-600 font-bold">
                {Math.round(progressPct)}%
              </span>
            </div>

            {/* 控制按钮 */}
            {onTogglePlay && (
              <div className="flex items-center space-x-2 shrink-0">
                <button
                  onClick={onReset}
                  title="重置演播"
                  className="w-8 h-8 flex items-center justify-center bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-full transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={onTogglePlay}
                  title={isPlaying ? "暂停" : "自动播放"}
                  className={`w-9 h-9 flex items-center justify-center text-white rounded-full transition-all shadow-sm ${
                    isPlaying ? "bg-amber-500 hover:bg-amber-600" : "bg-blue-600 hover:bg-blue-700"
                  }`}
                >
                  {isPlaying ? (
                    <Pause className="w-4 h-4" />
                  ) : (
                    <Play className="w-4 h-4 fill-white ml-0.5" />
                  )}
                </button>
                <button
                  onClick={onStepForward}
                  disabled={isPlaying || currentStepIndex >= totalSteps - 1}
                  title="单步推导"
                  className="w-8 h-8 flex items-center justify-center bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-full transition-colors disabled:opacity-40"
                >
                  <SkipForward className="w-3.5 h-3.5" />
                </button>

                {onSpeedChange && (
                  <div className="flex items-center gap-1 pl-2 border-l border-slate-200">
                    {[0.5, 1, 2, 4].map((speed) => (
                      <button
                        key={speed}
                        onClick={() => onSpeedChange(speed)}
                        className={`px-1.5 py-0.5 rounded text-[10px] font-mono transition-colors ${
                          playbackSpeed === speed
                            ? "bg-slate-800 text-white font-bold"
                            : "text-slate-500 hover:bg-slate-100"
                        }`}
                      >
                        {speed}x
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* 当前计算步数学推导卡片 */}
        {currentStep && (
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Flame className="w-4 h-4 text-blue-600" />
                <span>单步递推公式展开 (Step Bellman Formula)</span>
              </h4>
              <span className="text-xs font-mono text-slate-500">第 {currentStepIndex} 步</span>
            </div>

            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 font-mono text-xs text-slate-800 flex flex-col items-center justify-center">
              <MathView math={currentStep.latexFormula} block className="text-sm sm:text-base text-slate-900" />
            </div>

            <div className="text-xs text-slate-600 bg-blue-50/60 p-3 rounded-xl border border-blue-100 leading-relaxed">
              <span className="font-semibold text-blue-900">决策解释：</span> {currentStep.description}
            </div>
          </div>
        )}
      </div>

      {/* 右侧：AI 诊断与推导 & 实验指标卡片 (占 1 列) */}
      <div className="space-y-6">
        {/* AI 诊断卡片 (Sleek Blue Gradient Card) */}
        <div className="bg-gradient-to-br from-blue-600 to-indigo-700 rounded-2xl p-6 shadow-lg shadow-blue-200 text-white space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="font-bold text-sm tracking-wide flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-blue-200" />
              <span>AI 实时推导演算</span>
            </h4>
            <span className="text-[10px] bg-white/20 px-2 py-0.5 rounded-full font-mono">
              Step {currentStepIndex}
            </span>
          </div>

          <p className="text-xs opacity-90 leading-relaxed">
            深入解析当前状态转移决策为什么是最优的，以及无后效性如何生效。
          </p>

          <div className="space-y-2">
            <div className="bg-white/10 p-3 rounded-xl border border-white/20 text-xs font-mono">
              <div className="text-[10px] opacity-70 mb-1 uppercase tracking-wider">当前状态坐标</div>
              <div className="font-bold">
                阶段: {rowNames[currentStep?.stageIndex ?? 0]} | 状态: {colNames[currentStep?.stateIndex ?? 0]}
              </div>
            </div>

            <div className="bg-white/10 p-3 rounded-xl border border-white/20 text-xs">
              <div className="text-[10px] opacity-70 mb-1 uppercase tracking-wider">计算结果</div>
              <div className="font-mono text-sm font-bold text-green-300">
                f({currentStep?.stageIndex ?? 0}, {currentStep?.stateIndex ?? 0}) = {currentStep?.value ?? 0}
              </div>
            </div>
          </div>

          {aiExplanation ? (
            <div className="bg-white/10 p-3 rounded-xl border border-white/20 text-xs leading-relaxed max-h-48 overflow-y-auto">
              <p className="whitespace-pre-line text-slate-100">{aiExplanation}</p>
            </div>
          ) : null}

          <button
            onClick={() => currentStep && onRequestAIExplain(currentStep)}
            disabled={isAIExplaining}
            className="w-full py-2.5 bg-white text-blue-700 font-bold rounded-xl text-xs hover:bg-blue-50 transition-colors flex items-center justify-center gap-1.5 shadow-sm disabled:opacity-50"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{isAIExplaining ? "AI 正在分析..." : "生成此步骤 AI 诊断"}</span>
          </button>
        </div>

        {/* 案例全局最优解与指标 */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
          <h4 className="font-bold text-slate-800 text-sm flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-emerald-600" />
            <span>全局最优解与指标</span>
          </h4>

          <div className="space-y-3 font-mono text-xs">
            <div className="flex justify-between items-center py-2 border-b border-slate-100">
              <span className="text-slate-500">最优目标值 (Opt Val)</span>
              <span className="font-bold text-sm text-blue-600">{executionResult.optimalValue}</span>
            </div>
            <div className="flex justify-between items-center py-2 border-b border-slate-100">
              <span className="text-slate-500">总状态维度</span>
              <span className="font-medium text-slate-800">
                {rowNames.length} × {colNames.length} ({rowNames.length * colNames.length} 格)
              </span>
            </div>
            <div className="flex justify-between items-center py-2 border-b border-slate-100">
              <span className="text-slate-500">时间复杂度</span>
              <span className="font-semibold text-emerald-600">{preset.timeComplexity}</span>
            </div>
            <div className="flex justify-between items-center py-2">
              <span className="text-slate-500">空间复杂度 (2D/1D)</span>
              <span className="font-semibold text-indigo-600">
                {preset.spaceOptimization.spaceComplexity1D}
              </span>
            </div>
          </div>
        </div>

        {/* 最优回溯决策链 */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-3">
          <h4 className="font-bold text-slate-800 text-sm flex items-center gap-2">
            <GitBranch className="w-4 h-4 text-amber-600" />
            <span>最优决策回溯序列</span>
          </h4>

          <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
            {optimalDecisions.map((dec, idx) => (
              <div
                key={idx}
                className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs flex items-center justify-between"
              >
                <div>
                  <span className="font-bold text-slate-800">
                    阶段 {dec.stageName}
                  </span>
                  <p className="text-[11px] text-slate-500 font-mono">
                    状态: {dec.stateName}
                  </p>
                </div>
                <div className="text-right font-mono">
                  <span className="px-2 py-0.5 rounded bg-blue-100 text-blue-800 font-bold text-[11px]">
                    {dec.decisionTaken}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

function currentPresetStepDescription(
  step: DPStep | undefined,
  rowNames: string[],
  colNames: string[]
): string {
  if (!step) return "初始准备";
  return `阶段: ${rowNames[step.stageIndex] || step.stageIndex}, 状态: ${
    colNames[step.stateIndex] || step.stateIndex
  }`;
}
