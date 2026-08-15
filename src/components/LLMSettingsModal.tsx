import React, { useState, useEffect } from "react";
import { LLMConfig } from "../types";
import { getLLMConfig, saveLLMConfig } from "../lib/llmService";
import {
  Settings,
  X,
  Key,
  Cpu,
  CheckCircle2,
  AlertCircle,
  Eye,
  EyeOff,
  Sparkles,
  ShieldCheck,
  Globe,
  ExternalLink,
} from "lucide-react";

interface LLMSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfigSaved?: (config: LLMConfig) => void;
}

export const LLMSettingsModal: React.FC<LLMSettingsModalProps> = ({
  isOpen,
  onClose,
  onConfigSaved,
}) => {
  const [apiKey, setApiKey] = useState("");
  const [model, setModel] = useState<"gemini-3-flash" | "deepseek-v4-pro">("gemini-3-flash");
  const [customBaseUrl, setCustomBaseUrl] = useState("");
  const [showKey, setShowKey] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      const current = getLLMConfig();
      setApiKey(current.apiKey || "");
      setModel(current.model || "gemini-3-flash");
      setCustomBaseUrl(current.customBaseUrl || "");
      setSaveSuccess(false);
      setErrorMessage(null);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSave = () => {
    const trimmedKey = apiKey.trim();
    if (!trimmedKey) {
      setErrorMessage("请必须输入有效的 API-Key 才能确认大模型调用！");
      return;
    }

    const config: LLMConfig = {
      apiKey: trimmedKey,
      model,
      customBaseUrl: customBaseUrl.trim() || undefined,
    };

    saveLLMConfig(config);
    setSaveSuccess(true);
    setErrorMessage(null);

    if (onConfigSaved) {
      onConfigSaved(config);
    }

    setTimeout(() => {
      setSaveSuccess(false);
      onClose();
    }, 800);
  };

  return (
    <div className="fixed inset-0 z-60 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto animate-fadeIn">
      <div className="bg-white rounded-2xl max-w-xl w-full flex flex-col shadow-2xl border border-slate-200 overflow-hidden">
        {/* 头部 */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-slate-900 text-white flex items-center justify-center shadow-xs">
              <Settings className="w-4 h-4 text-blue-400" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">大模型引擎配置</h3>
              <p className="text-xs text-slate-500">
                浏览器直连调用模式 · 支持 GitHub 静态部署与本地私密保存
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

        {/* 表单内容 */}
        <div className="p-6 space-y-5 text-xs text-slate-700">
          {/* 安全告知 */}
          <div className="p-3.5 bg-blue-50/70 border border-blue-100 rounded-xl flex items-start gap-2.5 text-blue-900 leading-relaxed">
            <ShieldCheck className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold">浏览器纯前端直连保障：</span>
              本项目用于部署在 GitHub 等静态托管平台，所有大模型调用均由您当前浏览器直接发起，API-Key 仅保存在本地 localStorage 中，不经过任何中间转接服务器。
            </div>
          </div>

          {/* 步骤 1: 手工输入 API-Key */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="font-bold text-slate-800 flex items-center gap-1.5 uppercase tracking-wide">
                <Key className="w-3.5 h-3.5 text-blue-600" />
                <span>1. 手工输入 API-Key (必填)</span>
              </label>
              {model === "gemini-3-flash" ? (
                <a
                  href="https://aistudio.google.com/app/apikey"
                  target="_blank"
                  rel="noreferrer"
                  className="text-[11px] text-blue-600 hover:underline flex items-center gap-1"
                >
                  获取 Gemini API Key <ExternalLink className="w-3 h-3" />
                </a>
              ) : (
                <a
                  href="https://platform.deepseek.com/api_keys"
                  target="_blank"
                  rel="noreferrer"
                  className="text-[11px] text-blue-600 hover:underline flex items-center gap-1"
                >
                  获取 DeepSeek API Key <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>

            <div className="relative">
              <input
                type={showKey ? "text" : "password"}
                value={apiKey}
                onChange={(e) => {
                  setApiKey(e.target.value);
                  setErrorMessage(null);
                }}
                placeholder={
                  model === "gemini-3-flash"
                    ? "输入 Google Gemini API Key (以 AIza... 开头)"
                    : "输入 DeepSeek API Key (以 sk-... 开头)"
                }
                className="w-full pl-3.5 pr-10 py-2.5 bg-slate-50 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-600 focus:border-blue-600 outline-none font-mono text-xs transition-all"
              />
              <button
                type="button"
                onClick={() => setShowKey(!showKey)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700"
              >
                {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            <p className="text-[11px] text-slate-500">
              {model === "gemini-3-flash"
                ? "支持免费及付费版 Gemini API Key，可直接从 Google AI Studio 申请。"
                : "支持 DeepSeek 开放平台 API Key，用于调用深度数学与运筹逻辑模型。"}
            </p>
          </div>

          {/* 步骤 2: 选择两个大模型 */}
          <div className="space-y-2">
            <label className="font-bold text-slate-800 flex items-center gap-1.5 uppercase tracking-wide">
              <Cpu className="w-3.5 h-3.5 text-blue-600" />
              <span>2. 选择大模型 (Select Model)</span>
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* 模型 1: gemini-3-flash */}
              <div
                onClick={() => setModel("gemini-3-flash")}
                className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${
                  model === "gemini-3-flash"
                    ? "border-blue-600 bg-blue-50/50 shadow-xs"
                    : "border-slate-200 hover:border-slate-300 bg-white"
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <div className="font-bold text-slate-900 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-blue-600" />
                    <span>gemini 3 flash</span>
                  </div>
                  {model === "gemini-3-flash" && (
                    <span className="w-2 h-2 rounded-full bg-blue-600"></span>
                  )}
                </div>
                <p className="text-[11px] text-slate-600 leading-snug">
                  Google Gemini 极速推理模型，支持多阶段决策与 LaTeX 公式极速解析。
                </p>
                <div className="mt-2 text-[10px] font-mono text-blue-700 bg-blue-100/60 px-2 py-0.5 rounded w-fit">
                  Google AI Studio 直连
                </div>
              </div>

              {/* 模型 2: deepseek-v4-pro */}
              <div
                onClick={() => setModel("deepseek-v4-pro")}
                className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${
                  model === "deepseek-v4-pro"
                    ? "border-blue-600 bg-blue-50/50 shadow-xs"
                    : "border-slate-200 hover:border-slate-300 bg-white"
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <div className="font-bold text-slate-900 flex items-center gap-1.5">
                    <Cpu className="w-3.5 h-3.5 text-emerald-600" />
                    <span>deepseek-v4-pro</span>
                  </div>
                  {model === "deepseek-v4-pro" && (
                    <span className="w-2 h-2 rounded-full bg-emerald-600"></span>
                  )}
                </div>
                <p className="text-[11px] text-slate-600 leading-snug">
                  DeepSeek 深度数学与算法逻辑专家模型，擅长贝尔曼方程与无后效性严谨证明。
                </p>
                <div className="mt-2 text-[10px] font-mono text-emerald-700 bg-emerald-100/60 px-2 py-0.5 rounded w-fit">
                  DeepSeek API 直连
                </div>
              </div>
            </div>
          </div>

          {/* 可选：DeepSeek 自定义 BaseURL (仅在选择 DeepSeek 时展示) */}
          {model === "deepseek-v4-pro" && (
            <div className="space-y-1.5 pt-1">
              <label className="font-medium text-slate-700 flex items-center gap-1 text-[11px]">
                <Globe className="w-3 h-3 text-slate-500" />
                <span>自定义 API Base URL (选填，默认官方端点):</span>
              </label>
              <input
                type="text"
                value={customBaseUrl}
                onChange={(e) => setCustomBaseUrl(e.target.value)}
                placeholder="https://api.deepseek.com/chat/completions"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs font-mono outline-none focus:ring-1 focus:ring-blue-600"
              />
            </div>
          )}

          {/* 错误提示 */}
          {errorMessage && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* 成功提示 */}
          {saveSuccess && (
            <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-700 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>大模型配置已成功保存至本地！即将关闭...</span>
            </div>
          )}
        </div>

        {/* 底部确认栏 */}
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-200/60 rounded-xl transition-colors"
          >
            取消
          </button>

          {/* 步骤 3: 确认大模型 */}
          <button
            type="button"
            onClick={handleSave}
            className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-xs flex items-center gap-2 transition-all"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>3. 确认大模型 (Confirm)</span>
          </button>
        </div>
      </div>
    </div>
  );
};
