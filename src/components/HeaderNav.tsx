import React from "react";
import {
  Play,
  Pause,
  SkipForward,
  RotateCcw,
  Sparkles,
  Download,
  BookOpen,
  Layers,
  Code2,
  Table,
  Sliders,
  Share2,
} from "lucide-react";
import { DPProblemPreset } from "../types";

interface HeaderNavProps {
  presets: DPProblemPreset[];
  activePresetId: string;
  onSelectPreset: (presetId: string) => void;
  activeTab: string;
  onTabChange: (tab: string) => void;
  isPlaying: boolean;
  onTogglePlay: () => void;
  onStepForward: () => void;
  onReset: () => void;
  playbackSpeed: number;
  onSpeedChange: (speed: number) => void;
  currentStepIndex: number;
  totalSteps: number;
  onOpenAIDiagnosis: () => void;
  onOpenReportExport: () => void;
  onOpenCustomEditor: () => void;
}

export const HeaderNav: React.FC<HeaderNavProps> = ({
  presets,
  activePresetId,
  onSelectPreset,
  activeTab,
  onTabChange,
  isPlaying,
  onTogglePlay,
  onStepForward,
  onReset,
  playbackSpeed,
  onSpeedChange,
  currentStepIndex,
  totalSteps,
  onOpenAIDiagnosis,
  onOpenReportExport,
  onOpenCustomEditor,
}) => {
  const currentPreset = presets.find((p) => p.id === activePresetId) || presets[0];

  const navTabs = [
    { id: "guide", label: "知识导引", icon: BookOpen },
    { id: "model", label: "运筹模型与要素", icon: Layers },
    { id: "sandbox", label: "填表动画与分步求解", icon: Table },
    { id: "space", label: "空间压缩与滚动数组", icon: Layers },
    { id: "code", label: "Python/NumPy引擎", icon: Code2 },
  ];

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-xs">
      {/* 顶部主条 */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          {/* Logo & 标题 */}
          <div className="flex items-center gap-3 shrink-0">
            <div className="w-10 h-10 rounded-xl bg-slate-900 text-white flex items-center justify-center font-serif text-lg font-bold shadow-xs">
              DP
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base font-bold text-slate-900 tracking-tight">
                  动态规划与多阶段决策实验室
                </h1>
                <span className="hidden md:inline-flex px-2 py-0.5 text-xs font-medium text-indigo-700 bg-indigo-50 border border-indigo-200/60 rounded-full">
                  Bellman Lab
                </span>
              </div>
              <p className="text-xs text-slate-500 hidden sm:block">
                多阶段决策建模 · 状态转移填表 · 空间压缩演化 · AI诊断
              </p>
            </div>
          </div>

          {/* 经典案例选择下拉 */}
          <div className="flex items-center gap-2 max-w-xs sm:max-w-md w-full justify-end">
            <div className="relative w-full max-w-[220px] sm:max-w-[260px]">
              <select
                id="preset-selector"
                value={activePresetId}
                onChange={(e) => onSelectPreset(e.target.value)}
                className="w-full pl-3 pr-8 py-1.5 text-xs sm:text-sm font-medium bg-slate-50 border border-slate-300 rounded-lg text-slate-800 hover:bg-slate-100/80 focus:outline-none focus:ring-2 focus:ring-slate-900 focus:border-slate-900 transition-colors truncate"
              >
                {presets.map((preset) => (
                  <option key={preset.id} value={preset.id}>
                    {preset.badge} · {preset.shortTitle}
                  </option>
                ))}
              </select>
            </div>

            {/* 自定义参数 / 数据沙盒按钮 */}
            <button
              id="open-custom-editor-btn"
              onClick={onOpenCustomEditor}
              className="p-1.5 sm:px-2.5 sm:py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg flex items-center gap-1.5 shrink-0 transition-colors"
              title="调整当前案例参数或导入数据"
            >
              <Sliders className="w-4 h-4 text-slate-500" />
              <span className="hidden sm:inline">参数与沙盒</span>
            </button>

            {/* AI 诊断引擎按钮 */}
            <button
              id="open-ai-diagnosis-btn"
              onClick={onOpenAIDiagnosis}
              className="px-2.5 py-1.5 text-xs font-semibold text-indigo-700 bg-indigo-50 border border-indigo-200 hover:bg-indigo-100 rounded-lg flex items-center gap-1.5 shrink-0 transition-all shadow-xs"
            >
              <Sparkles className="w-4 h-4 text-indigo-600 animate-pulse" />
              <span>AI 方程诊断</span>
            </button>

            {/* 报告导出 */}
            <button
              id="open-report-export-btn"
              onClick={onOpenReportExport}
              className="p-1.5 sm:px-2.5 sm:py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg flex items-center gap-1.5 shrink-0 transition-colors"
              title="导出全过程演播报告与代码"
            >
              <Download className="w-4 h-4 text-slate-500" />
              <span className="hidden sm:inline">报告导出</span>
            </button>
          </div>
        </div>

        {/* 次级导航栏：功能切片 Tab + 填表播放控制器 */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between py-2 border-t border-slate-100 gap-3">
          {/* 功能切片 Tabs */}
          <div className="flex items-center gap-1 overflow-x-auto no-scrollbar py-0.5">
            {navTabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  id={`nav-tab-${tab.id}`}
                  onClick={() => onTabChange(tab.id)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap transition-colors ${
                    isActive
                      ? "bg-slate-900 text-white shadow-xs"
                      : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* 动画播放器控制条 */}
          <div className="flex items-center justify-between sm:justify-end gap-2 bg-slate-50 px-3 py-1 rounded-lg border border-slate-200/80 text-xs">
            {/* 步进进度 */}
            <div className="flex items-center gap-1 font-mono text-slate-600 pr-2 border-r border-slate-200">
              <span className="text-slate-400">步:</span>
              <span className="font-semibold text-slate-900">{currentStepIndex}</span>
              <span className="text-slate-400">/</span>
              <span>{Math.max(0, totalSteps - 1)}</span>
            </div>

            {/* 控制按钮组 */}
            <div className="flex items-center gap-1">
              <button
                id="playback-reset-btn"
                onClick={onReset}
                title="重置初始状态"
                className="p-1 text-slate-500 hover:text-slate-800 hover:bg-slate-200/60 rounded"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
              <button
                id="playback-toggle-btn"
                onClick={onTogglePlay}
                title={isPlaying ? "暂停演播" : "自动演播填表"}
                className={`px-2 py-0.5 rounded font-medium flex items-center gap-1 transition-colors ${
                  isPlaying
                    ? "bg-amber-100 text-amber-900 border border-amber-300"
                    : "bg-slate-900 text-white hover:bg-slate-800"
                }`}
              >
                {isPlaying ? (
                  <>
                    <Pause className="w-3 h-3" />
                    <span>暂停</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3 h-3 fill-white" />
                    <span>播放</span>
                  </>
                )}
              </button>
              <button
                id="playback-step-btn"
                onClick={onStepForward}
                disabled={isPlaying || currentStepIndex >= totalSteps - 1}
                title="单步推导"
                className="px-2 py-0.5 text-slate-700 bg-white border border-slate-300 hover:bg-slate-100 rounded disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1 font-medium"
              >
                <SkipForward className="w-3 h-3" />
                <span>单步</span>
              </button>
            </div>

            {/* 倍速调节 */}
            <div className="flex items-center gap-1 pl-2 border-l border-slate-200">
              {[0.5, 1, 2, 4].map((speed) => (
                <button
                  key={speed}
                  id={`speed-btn-${speed}x`}
                  onClick={() => onSpeedChange(speed)}
                  className={`px-1.5 py-0.5 rounded text-[11px] font-mono transition-colors ${
                    playbackSpeed === speed
                      ? "bg-slate-800 text-white font-bold"
                      : "text-slate-500 hover:bg-slate-200/60"
                  }`}
                >
                  {speed}x
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};
