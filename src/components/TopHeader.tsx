import React from "react";
import {
  Sparkles,
  Download,
  Sliders,
  RotateCcw,
  Play,
  Pause,
  SkipForward,
  ChevronDown,
  Layers,
} from "lucide-react";
import { DPProblemPreset } from "../types";

interface TopHeaderProps {
  presets: DPProblemPreset[];
  activePresetId: string;
  onSelectPreset: (presetId: string) => void;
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

export const TopHeader: React.FC<TopHeaderProps> = ({
  presets,
  activePresetId,
  onSelectPreset,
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

  return (
    <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6 sm:px-8 shrink-0 z-20">
      {/* 左侧：当前案例展示与切换 */}
      <div className="flex items-center space-x-3">
        <span className="px-3 py-1 bg-slate-100 text-slate-600 text-xs rounded-full font-mono font-medium">
          DP-BELLMAN-LAB
        </span>

        <div className="relative flex items-center">
          <select
            id="preset-selector-top"
            value={activePresetId}
            onChange={(e) => onSelectPreset(e.target.value)}
            className="appearance-none pl-3 pr-8 py-1.5 text-xs sm:text-sm font-semibold bg-slate-50 hover:bg-slate-100 text-slate-900 border border-slate-200 rounded-lg cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-600 transition-colors"
          >
            {presets.map((p) => (
              <option key={p.id} value={p.id}>
                {p.badge} · {p.title}
              </option>
            ))}
          </select>
          <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 pointer-events-none" />
        </div>
      </div>

      {/* 右侧：快捷工具与播放控制 */}
      <div className="flex items-center space-x-2 sm:space-x-3">
        {/* 自定义参数沙盒 */}
        <button
          id="top-open-custom-editor-btn"
          onClick={onOpenCustomEditor}
          className="px-3 py-1.5 border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-medium rounded-lg shadow-xs flex items-center gap-1.5 transition-colors"
          title="调整案例参数"
        >
          <Sliders className="w-3.5 h-3.5 text-slate-500" />
          <span className="hidden sm:inline">参数沙盒</span>
        </button>

        {/* AI 问答与诊断 */}
        <button
          id="top-open-ai-diagnosis-btn"
          onClick={onOpenAIDiagnosis}
          className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium rounded-lg shadow-xs flex items-center gap-1.5 transition-colors"
        >
          <Sparkles className="w-3.5 h-3.5 text-blue-100" />
          <span>AI 问答诊断</span>
        </button>

        {/* 报告导出 */}
        <button
          id="top-open-report-export-btn"
          onClick={onOpenReportExport}
          className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium rounded-lg shadow-xs flex items-center gap-1.5 transition-colors"
        >
          <Download className="w-3.5 h-3.5 text-slate-300" />
          <span className="hidden sm:inline">导出报告</span>
        </button>
      </div>
    </header>
  );
};
