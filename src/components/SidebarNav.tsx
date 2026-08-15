import React from "react";
import {
  Compass,
  BookOpen,
  Table,
  Layers,
  Code2,
  Sparkles,
  CheckCircle2,
  Sliders,
  Flame,
  ChevronRight,
} from "lucide-react";
import { DPProblemPreset } from "../types";

interface SidebarNavProps {
  presets: DPProblemPreset[];
  activePresetId: string;
  onSelectPreset: (presetId: string) => void;
  activeTab: string;
  onTabChange: (tab: string) => void;
  currentStepIndex: number;
  totalSteps: number;
  onOpenAIDiagnosis: () => void;
}

export const SidebarNav: React.FC<SidebarNavProps> = ({
  presets,
  activePresetId,
  onSelectPreset,
  activeTab,
  onTabChange,
  currentStepIndex,
  totalSteps,
  onOpenAIDiagnosis,
}) => {
  const mainNavItems = [
    { id: "guide", label: "知识导引", icon: Compass, badge: "Guide" },
    { id: "model", label: "运筹模型与要素", icon: BookOpen, badge: "Model" },
    { id: "sandbox", label: "状态转移填表沙盒", icon: Table, badge: `${currentStepIndex}/${Math.max(0, totalSteps - 1)}` },
    { id: "space", label: "空间压缩优化", icon: Layers, badge: "1D DP" },
    { id: "code", label: "Python/NumPy引擎", icon: Code2, badge: "Code" },
  ];

  return (
    <nav className="w-64 bg-white border-r border-slate-200 flex flex-col shadow-xs shrink-0 select-none">
      {/* 品牌区 */}
      <div className="p-6 border-b border-slate-100 flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-blue-600 text-white flex items-center justify-center font-bold text-xs shadow-xs">
              DP
            </div>
            <h1 className="text-lg font-bold text-blue-600 tracking-tight">DP LAB</h1>
          </div>
          <p className="text-xs text-slate-400 mt-1 uppercase tracking-widest">动态规划实验室</p>
        </div>
        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" title="引擎在线" />
      </div>

      {/* 主模块导航 */}
      <div className="p-4 space-y-1">
        <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider px-3 mb-2">核心工作台</p>
        {mainNavItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              id={`sidebar-tab-${item.id}`}
              onClick={() => onTabChange(item.id)}
              className={`w-full flex items-center justify-between p-3 rounded-xl font-medium text-xs sm:text-sm transition-all ${
                isActive
                  ? "bg-blue-50 text-blue-700 font-semibold shadow-xs"
                  : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
              }`}
            >
              <div className="flex items-center space-x-3">
                <span
                  className={`w-2 h-2 rounded-full transition-colors ${
                    isActive ? "bg-blue-600 ring-2 ring-blue-200" : "bg-slate-300"
                  }`}
                />
                <span>{item.label}</span>
              </div>
              <span
                className={`text-[10px] px-1.5 py-0.5 rounded font-mono ${
                  isActive ? "bg-blue-100 text-blue-800 font-bold" : "bg-slate-100 text-slate-500"
                }`}
              >
                {item.badge}
              </span>
            </button>
          );
        })}
      </div>

      {/* 经典案例选择 */}
      <div className="flex-1 px-4 py-2 overflow-y-auto space-y-1 border-t border-slate-100">
        <div className="flex items-center justify-between px-3 py-1.5">
          <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">六大经典案例</p>
          <span className="text-[10px] font-mono text-slate-400">{presets.length} Presets</span>
        </div>

        {presets.map((preset) => {
          const isSelected = preset.id === activePresetId;
          return (
            <button
              key={preset.id}
              onClick={() => onSelectPreset(preset.id)}
              className={`w-full text-left px-3 py-2 rounded-lg text-xs transition-all flex items-center justify-between ${
                isSelected
                  ? "bg-slate-900 text-white font-medium shadow-xs"
                  : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
              }`}
            >
              <div className="truncate pr-2">
                <span className="block truncate">{preset.shortTitle}</span>
                <span className={`text-[10px] ${isSelected ? "text-slate-300" : "text-slate-400"}`}>
                  {preset.badge}
                </span>
              </div>
              {isSelected ? (
                <span className="w-1.5 h-1.5 rounded-full bg-blue-400 shrink-0" />
              ) : (
                <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              )}
            </button>
          );
        })}
      </div>

      {/* 快捷 AI 问答与诊断入口 */}
      <div className="p-4 border-t border-slate-100 space-y-3">
        <button
          onClick={onOpenAIDiagnosis}
          className="w-full py-2.5 px-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white text-xs font-semibold rounded-xl flex items-center justify-center gap-2 shadow-xs transition-all"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>AI 运筹问答与诊断</span>
        </button>

        {/* 系统状态面板 */}
        <div className="bg-slate-900 rounded-xl p-4 text-white font-mono text-xs">
          <p className="text-[10px] opacity-50 uppercase mb-2 tracking-wider">系统状态 (System Status)</p>
          <div className="flex items-center justify-between text-xs mb-1">
            <span className="text-slate-300">引擎核心</span>
            <span className="text-blue-400 font-bold">Bellman v2.4</span>
          </div>
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-400">服务状态</span>
            <span className="text-emerald-400 font-semibold flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" /> 在线
            </span>
          </div>
        </div>
      </div>
    </nav>
  );
};
