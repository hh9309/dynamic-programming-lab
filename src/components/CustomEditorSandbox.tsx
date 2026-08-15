import React, { useState } from "react";
import { DPProblemPreset } from "../types";
import {
  X,
  Sliders,
  RotateCcw,
  Check,
  FileJson,
  Upload,
  Download,
} from "lucide-react";

interface CustomEditorSandboxProps {
  isOpen: boolean;
  onClose: () => void;
  preset: DPProblemPreset;
  currentParams: Record<string, any>;
  onApplyParams: (newParams: Record<string, any>) => void;
}

export const CustomEditorSandbox: React.FC<CustomEditorSandboxProps> = ({
  isOpen,
  onClose,
  preset,
  currentParams,
  onApplyParams,
}) => {
  const [paramsState, setParamsState] = useState<Record<string, any>>({
    ...preset.defaultParams,
    ...currentParams,
  });
  const [jsonInput, setJsonInput] = useState<string>("");
  const [showJsonMode, setShowJsonMode] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleParamChange = (key: string, value: any) => {
    setParamsState((prev) => ({ ...prev, [key]: value }));
  };

  const handleResetDefaults = () => {
    setParamsState({ ...preset.defaultParams });
    setErrorMsg(null);
  };

  const handleApply = () => {
    try {
      if (showJsonMode && jsonInput.trim()) {
        const parsed = JSON.parse(jsonInput);
        onApplyParams(parsed);
      } else {
        onApplyParams(paramsState);
      }
      onClose();
    } catch (err: any) {
      setErrorMsg("JSON 格式错误: " + err.message);
    }
  };

  const handleExportJSON = () => {
    const jsonStr = JSON.stringify(paramsState, null, 2);
    const blob = new Blob([jsonStr], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${preset.id}_params.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden animate-fadeIn">
        {/* 头部 */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-xs">
              <Sliders className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">
                多模式参数编辑与数据沙盒
              </h3>
              <p className="text-xs text-slate-500">
                实时调节阶段、状态与代价矩阵，重新驱动填表求解引擎
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 切换表单模式 / JSON 模式 */}
        <div className="px-6 py-2.5 border-b border-slate-200 bg-slate-50/50 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowJsonMode(false)}
              className={`px-3 py-1 text-xs font-semibold rounded-lg transition-all ${
                !showJsonMode
                  ? "bg-white text-blue-700 shadow-xs border border-slate-200"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              可视表单调节
            </button>
            <button
              onClick={() => {
                setJsonInput(JSON.stringify(paramsState, null, 2));
                setShowJsonMode(true);
              }}
              className={`px-3 py-1 text-xs font-semibold rounded-lg transition-all ${
                showJsonMode
                  ? "bg-white text-blue-700 shadow-xs border border-slate-200"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              JSON 源码导入 / 导出
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleResetDefaults}
              className="text-xs text-slate-500 hover:text-slate-800 flex items-center gap-1 font-medium"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>恢复默认参数</span>
            </button>
          </div>
        </div>

        {/* 主编辑区 */}
        <div className="p-6 overflow-y-auto space-y-4 flex-1">
          {errorMsg && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700">
              {errorMsg}
            </div>
          )}

          {!showJsonMode ? (
            <div className="space-y-4">
              <p className="text-xs text-slate-500 font-medium">
                案例：<b className="text-slate-800">{preset.title}</b>
              </p>

              {/* 动态渲染该 preset 相关的可调参数 */}
              <div className="space-y-3">
                {Object.entries(paramsState).map(([key, val]) => {
                  if (typeof val === "number") {
                    return (
                      <div
                        key={key}
                        className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between gap-4"
                      >
                        <div>
                          <label className="block text-xs font-bold text-slate-800 font-mono">
                            {key}
                          </label>
                          <span className="text-[11px] text-slate-500">数值标量参数</span>
                        </div>
                        <input
                          type="number"
                          value={val}
                          onChange={(e) => handleParamChange(key, parseFloat(e.target.value) || 0)}
                          className="w-28 px-3 py-1.5 text-xs font-mono bg-white border border-slate-300 rounded-lg text-right focus:ring-2 focus:ring-blue-600 outline-none"
                        />
                      </div>
                    );
                  }

                  if (typeof val === "string") {
                    return (
                      <div
                        key={key}
                        className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-1.5"
                      >
                        <label className="block text-xs font-bold text-slate-800 font-mono">
                          {key}
                        </label>
                        <input
                          type="text"
                          value={val}
                          onChange={(e) => handleParamChange(key, e.target.value)}
                          className="w-full px-3 py-1.5 text-xs font-mono bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-600 outline-none"
                        />
                      </div>
                    );
                  }

                  if (Array.isArray(val)) {
                    return (
                      <div
                        key={key}
                        className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-1.5"
                      >
                        <div className="flex items-center justify-between">
                          <label className="text-xs font-bold text-slate-800 font-mono">
                            {key}
                          </label>
                          <span className="text-[11px] text-slate-400 font-mono">
                            Array[{val.length}]
                          </span>
                        </div>
                        <input
                          type="text"
                          value={JSON.stringify(val)}
                          onChange={(e) => {
                            try {
                              const parsed = JSON.parse(e.target.value);
                              handleParamChange(key, parsed);
                              setErrorMsg(null);
                            } catch (_) {
                              // 用户输入过程中允许格式暂未闭合
                            }
                          }}
                          className="w-full px-3 py-1.5 text-xs font-mono bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-600 outline-none"
                        />
                      </div>
                    );
                  }

                  return null;
                })}
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-slate-700">JSON 参数配置树：</label>
                <button
                  onClick={handleExportJSON}
                  className="text-xs text-blue-600 hover:text-blue-700 flex items-center gap-1 font-medium"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>导出为 JSON 文件</span>
                </button>
              </div>
              <textarea
                value={jsonInput}
                onChange={(e) => setJsonInput(e.target.value)}
                rows={12}
                className="w-full p-3.5 text-xs font-mono bg-slate-900 text-slate-200 border border-slate-800 rounded-xl focus:ring-2 focus:ring-blue-600 outline-none"
              />
            </div>
          )}
        </div>

        {/* 底部确认栏 */}
        <div className="px-6 py-4 border-t border-slate-200 bg-slate-50 flex items-center justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-200/60 rounded-xl transition-colors"
          >
            取消
          </button>
          <button
            onClick={handleApply}
            className="px-5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-xs flex items-center gap-1.5 transition-colors"
          >
            <Check className="w-3.5 h-3.5" />
            <span>应用参数并重算</span>
          </button>
        </div>
      </div>
    </div>
  );
};
