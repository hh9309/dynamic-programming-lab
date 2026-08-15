import React, { useState, useEffect, useRef } from "react";
import { DPProblemPreset, AIDiagnosisResult, ChatMessage, LLMConfig } from "../types";
import { MathView } from "./MathView";
import { LLMSettingsModal } from "./LLMSettingsModal";
import {
  getLLMConfig,
  hasValidApiKey,
  sendChatQuestion,
  runModelDiagnosis,
} from "../lib/llmService";
import {
  Sparkles,
  X,
  Send,
  AlertTriangle,
  CheckCircle,
  Activity,
  Lightbulb,
  MessageSquare,
  Settings,
  Trash2,
  Copy,
  Check,
  Bot,
  User,
  Key,
  Cpu,
  ArrowRight,
} from "lucide-react";

interface AIDiagnosticsModalProps {
  isOpen: boolean;
  onClose: () => void;
  preset: DPProblemPreset;
}

export const AIDiagnosticsModal: React.FC<AIDiagnosticsModalProps> = ({
  isOpen,
  onClose,
  preset,
}) => {
  const [activeTab, setActiveTab] = useState<"chat" | "diagnose">("chat");
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [llmConfig, setLlmConfig] = useState<LLMConfig>(getLLMConfig());

  // 问答对话状态
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState("");
  const [isChatLoading, setIsChatLoading] = useState(false);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const chatBottomRef = useRef<HTMLDivElement>(null);

  // 诊断状态
  const [isDiagnosing, setIsDiagnosing] = useState(false);
  const [diagnosisResult, setDiagnosisResult] = useState<AIDiagnosisResult | null>(null);
  const [diagError, setDiagError] = useState<string | null>(null);

  // 初始化时载入配置与初始问候
  useEffect(() => {
    if (isOpen) {
      const config = getLLMConfig();
      setLlmConfig(config);

      // 如果问答列表为空，注入一条欢迎语
      if (chatMessages.length === 0) {
        setChatMessages([
          {
            id: "welcome-1",
            role: "assistant",
            content: `你好！我是运筹学与动态规划 AI 助教。当前载入的案例是 **【${preset.title}】**。\n\n你可以向我提问任何关于动态规划建模、贝尔曼方程推导、无后效性验证、滚动数组空间压缩或代码实现的问题！\n\n*提示：本项目为浏览器纯客户端直连模式，请确保已点击右上角 ⚙️ 齿轮图标输入并确认了您的 API-Key。*`,
            timestamp: Date.now(),
          },
        ]);
      }
    }
  }, [isOpen, preset.title]);

  // 滚动至最新消息
  useEffect(() => {
    if (activeTab === "chat") {
      chatBottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [chatMessages, activeTab, isChatLoading]);

  if (!isOpen) return null;

  const quickQuestions = [
    `请详细分析当前案例《${preset.title}》的四要素与状态转移方程`,
    "如何用通俗语言判断状态定义是否严格满足“无后效性（马尔可夫性）”？",
    "0-1背包在进行 1D 滚动数组空间压缩时，为何内层循环必须逆序从 V 遍历到 w[i]？",
    "多阶段决策过程中的“逆序递推”与“顺序递推”物理意义有何差异？",
    "如果状态转移方程中出现环路或循环依赖，还能直接用 DP 求解吗？",
  ];

  // 发送问答
  const handleSendMessage = async (customPrompt?: string) => {
    const textToSend = customPrompt || inputText;
    if (!textToSend.trim() || isChatLoading) return;

    if (!hasValidApiKey()) {
      setIsSettingsOpen(true);
      return;
    }

    const newUserMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      content: textToSend.trim(),
      timestamp: Date.now(),
    };

    const updatedMessages = [...chatMessages, newUserMsg];
    setChatMessages(updatedMessages);
    setInputText("");
    setIsChatLoading(true);

    try {
      const reply = await sendChatQuestion(updatedMessages, textToSend.trim(), preset.title);
      const newBotMsg: ChatMessage = {
        id: `bot-${Date.now()}`,
        role: "assistant",
        content: reply,
        timestamp: Date.now(),
      };
      setChatMessages((prev) => [...prev, newBotMsg]);
    } catch (err: any) {
      const errorBotMsg: ChatMessage = {
        id: `bot-err-${Date.now()}`,
        role: "assistant",
        content: `⚠️ 调用大模型失败: ${err.message || "网络异常，请重试"}。\n\n请检查右上角 ⚙️「设置大模型」中的 API-Key 及网络连接。`,
        timestamp: Date.now(),
      };
      setChatMessages((prev) => [...prev, errorBotMsg]);
    } finally {
      setIsChatLoading(false);
    }
  };

  // 运行无后效性与模型诊断
  const handleDiagnoseCurrent = async () => {
    if (!hasValidApiKey()) {
      setIsSettingsOpen(true);
      return;
    }

    setIsDiagnosing(true);
    setDiagError(null);

    try {
      const result = await runModelDiagnosis({
        problemName: preset.title,
        stage: preset.fourElements.stage,
        state: preset.fourElements.state,
        decision: preset.fourElements.decision,
        equation: preset.bellmanEquationLatex,
        boundary: preset.boundaryConditionLatex,
      });
      setDiagnosisResult(result);
    } catch (err: any) {
      setDiagError(err.message || "诊断请求失败，请检查大模型 API-Key 配置");
    } finally {
      setIsDiagnosing(false);
    }
  };

  const handleCopyText = (content: string, idx: number) => {
    navigator.clipboard.writeText(content);
    setCopiedIndex(idx);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const handleClearHistory = () => {
    setChatMessages([
      {
        id: `welcome-${Date.now()}`,
        role: "assistant",
        content: `对话历史已重置。我是您的运筹学 AI 助教，关于【${preset.title}】或其他动态规划问题随时向我提问！`,
        timestamp: Date.now(),
      },
    ]);
  };

  const isKeyConfigured = Boolean(llmConfig.apiKey && llmConfig.apiKey.trim().length > 0);

  return (
    <>
      <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
        <div className="bg-white rounded-2xl max-w-4xl w-full h-[88vh] max-h-[850px] flex flex-col shadow-2xl border border-slate-200 overflow-hidden animate-fadeIn">
          {/* 弹窗头部：带齿轮设置图标 */}
          <div className="px-6 py-3.5 border-b border-slate-200 flex items-center justify-between bg-slate-50">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-xs">
                <Sparkles className="w-4 h-4" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-bold text-slate-900">
                    AI 运筹规划建模与方程诊断引擎
                  </h3>
                  {/* 模型状态标签 */}
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 font-semibold flex items-center gap-1">
                    <Cpu className="w-2.5 h-2.5" />
                    {llmConfig.model === "deepseek-v4-pro" ? "deepseek-v4-pro" : "gemini 3 flash"}
                  </span>
                </div>
                <p className="text-xs text-slate-500">
                  大模型问答专家系统 · 贝尔曼最优性与无后效性严谨诊断
                </p>
              </div>
            </div>

            {/* 标题右侧操作区：设置大模型齿轮图标与关闭按钮 */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsSettingsOpen(true)}
                title="设置大模型 API-Key 与模型引擎"
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all shadow-xs border ${
                  isKeyConfigured
                    ? "bg-white hover:bg-slate-100 text-slate-700 border-slate-200"
                    : "bg-amber-50 hover:bg-amber-100 text-amber-800 border-amber-300 animate-pulse"
                }`}
              >
                <Settings className="w-3.5 h-3.5 text-slate-600" />
                <span>{isKeyConfigured ? "大模型设置" : "配置 API-Key"}</span>
              </button>

              <button
                onClick={onClose}
                className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* 顶部二级导航 Tabs */}
          <div className="flex items-center justify-between border-b border-slate-200 bg-white px-6">
            <div className="flex">
              <button
                onClick={() => setActiveTab("chat")}
                className={`py-3 px-4 text-xs font-semibold border-b-2 transition-all flex items-center gap-1.5 ${
                  activeTab === "chat"
                    ? "border-blue-600 text-blue-700"
                    : "border-transparent text-slate-500 hover:text-slate-800"
                }`}
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>大模型运筹问答对话</span>
              </button>
              <button
                onClick={() => setActiveTab("diagnose")}
                className={`py-3 px-4 text-xs font-semibold border-b-2 transition-all flex items-center gap-1.5 ${
                  activeTab === "diagnose"
                    ? "border-blue-600 text-blue-700"
                    : "border-transparent text-slate-500 hover:text-slate-800"
                }`}
              >
                <Activity className="w-3.5 h-3.5" />
                <span>当前案例无后效性与完备性诊断</span>
              </button>
            </div>

            {activeTab === "chat" && chatMessages.length > 1 && (
              <button
                onClick={handleClearHistory}
                className="text-[11px] text-slate-400 hover:text-rose-600 flex items-center gap-1 transition-colors"
                title="清空对话历史"
              >
                <Trash2 className="w-3 h-3" />
                <span>清空对话</span>
              </button>
            )}
          </div>

          {/* 弹窗内容主体 */}
          <div className="flex-1 overflow-hidden flex flex-col bg-slate-50/60">
            {/* Tab 1: 大模型问答问题对话框 */}
            {activeTab === "chat" && (
              <div className="flex-1 flex flex-col overflow-hidden">
                {/* 如果未配置 API-Key，显示显眼的引导条 */}
                {!isKeyConfigured && (
                  <div className="m-4 mb-0 p-3.5 bg-amber-50 border border-amber-200 rounded-xl flex items-center justify-between gap-3 text-xs text-amber-900 shadow-xs">
                    <div className="flex items-center gap-2">
                      <Key className="w-4 h-4 text-amber-600 shrink-0" />
                      <span>
                        <b>需要配置 API-Key：</b> 本项目为浏览器端直连调用，请先输入 <b>Gemini</b> 或 <b>DeepSeek</b> API-Key 方可发起大模型问答与诊断。
                      </span>
                    </div>
                    <button
                      onClick={() => setIsSettingsOpen(true)}
                      className="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-lg text-xs shrink-0 transition-colors"
                    >
                      立即配置
                    </button>
                  </div>
                )}

                {/* 消息滚动列表 */}
                <div className="flex-1 overflow-y-auto p-6 space-y-4">
                  {chatMessages.map((msg, idx) => (
                    <div
                      key={msg.id || idx}
                      className={`flex gap-3 ${
                        msg.role === "user" ? "flex-row-reverse" : "flex-row"
                      }`}
                    >
                      {/* 头像 */}
                      <div
                        className={`w-7 h-7 rounded-xl flex items-center justify-center shrink-0 shadow-xs text-xs font-bold ${
                          msg.role === "user"
                            ? "bg-slate-800 text-white"
                            : "bg-blue-600 text-white"
                        }`}
                      >
                        {msg.role === "user" ? (
                          <User className="w-3.5 h-3.5" />
                        ) : (
                          <Bot className="w-3.5 h-3.5" />
                        )}
                      </div>

                      {/* 气泡内容 */}
                      <div
                        className={`max-w-[85%] rounded-2xl p-4 text-xs leading-relaxed shadow-xs relative group ${
                          msg.role === "user"
                            ? "bg-blue-600 text-white rounded-tr-xs"
                            : "bg-white border border-slate-200 text-slate-800 rounded-tl-xs"
                        }`}
                      >
                        {/* 文本内容（支持换行与简单格式） */}
                        <div className="whitespace-pre-wrap font-sans text-xs space-y-2">
                          {msg.content}
                        </div>

                        {/* 复制按钮 */}
                        {msg.role === "assistant" && (
                          <button
                            onClick={() => handleCopyText(msg.content, idx)}
                            className="absolute top-2 right-2 p-1 text-slate-400 hover:text-slate-700 bg-slate-100 hover:bg-slate-200 rounded opacity-0 group-hover:opacity-100 transition-opacity"
                            title="复制回答"
                          >
                            {copiedIndex === idx ? (
                              <Check className="w-3 h-3 text-emerald-600" />
                            ) : (
                              <Copy className="w-3 h-3" />
                            )}
                          </button>
                        )}
                      </div>
                    </div>
                  ))}

                  {/* Loading 指示器 */}
                  {isChatLoading && (
                    <div className="flex gap-3 items-center">
                      <div className="w-7 h-7 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0 shadow-xs">
                        <Bot className="w-3.5 h-3.5 animate-spin" />
                      </div>
                      <div className="bg-white border border-slate-200 rounded-2xl rounded-tl-xs p-3.5 text-xs text-slate-500 flex items-center gap-2 shadow-xs">
                        <span className="inline-block w-2 h-2 rounded-full bg-blue-600 animate-pulse" />
                        <span>大模型正在思考并推导公式中...</span>
                      </div>
                    </div>
                  )}

                  <div ref={chatBottomRef} />
                </div>

                {/* 快捷提问推荐 Chips */}
                <div className="px-6 py-2 bg-white/80 border-t border-slate-200 overflow-x-auto flex items-center gap-1.5 scrollbar-none">
                  <span className="text-[11px] text-slate-400 shrink-0 flex items-center gap-1">
                    <Lightbulb className="w-3 h-3 text-amber-500" /> 推荐提问:
                  </span>
                  {quickQuestions.map((q, qIdx) => (
                    <button
                      key={qIdx}
                      onClick={() => handleSendMessage(q)}
                      disabled={isChatLoading}
                      className="text-[11px] px-2.5 py-1 bg-slate-100 hover:bg-blue-50 hover:text-blue-700 hover:border-blue-200 text-slate-600 border border-slate-200 rounded-full transition-all whitespace-nowrap shrink-0 disabled:opacity-50"
                    >
                      {q.length > 22 ? q.slice(0, 22) + "..." : q}
                    </button>
                  ))}
                </div>

                {/* 底部输入框 */}
                <div className="p-4 px-6 bg-white border-t border-slate-200">
                  <div className="flex items-center gap-2">
                    <textarea
                      value={inputText}
                      onChange={(e) => setInputText(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && !e.shiftKey) {
                          e.preventDefault();
                          handleSendMessage();
                        }
                      }}
                      rows={1}
                      placeholder={
                        isKeyConfigured
                          ? `向 ${llmConfig.model} 提问运筹规划建模、状态转移方程或算法疑问 (Enter 发送, Shift+Enter 换行)...`
                          : "请先点击右上角 ⚙️「大模型设置」输入并确认 API-Key 后方可提问..."
                      }
                      className="flex-1 p-2.5 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-600 focus:border-blue-600 outline-none resize-none leading-relaxed transition-all"
                    />
                    <button
                      onClick={() => handleSendMessage()}
                      disabled={isChatLoading || !inputText.trim()}
                      className="p-2.5 px-4 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-xl flex items-center gap-1.5 shadow-xs transition-all disabled:opacity-40 shrink-0"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">发送</span>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Tab 2: 当前案例无后效性与完备性诊断 */}
            {activeTab === "diagnose" && (
              <div className="p-6 overflow-y-auto space-y-4">
                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <h4 className="text-sm font-bold text-slate-900 mb-1">
                        当前案例：{preset.title}
                      </h4>
                      <p className="text-xs text-slate-500">
                        调用大模型（{llmConfig.model}）严格检验当前四要素定义是否满足“无后效性”、“最优子结构”以及边界状态完备性。
                      </p>
                    </div>

                    <button
                      onClick={handleDiagnoseCurrent}
                      disabled={isDiagnosing}
                      className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-xl flex items-center gap-2 shadow-xs transition-all disabled:opacity-50 shrink-0"
                    >
                      <Activity className="w-4 h-4" />
                      <span>{isDiagnosing ? "AI 深度扫描诊断中..." : "启动全面严谨性诊断"}</span>
                    </button>
                  </div>
                </div>

                {diagError && (
                  <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                    <span>{diagError}</span>
                  </div>
                )}

                {diagnosisResult && (
                  <div className="space-y-4 animate-fadeIn">
                    {/* 得分与健康度 */}
                    <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div>
                        <div className="text-xs text-slate-500">无后效性评分</div>
                        <div className="text-2xl font-bold text-blue-600 font-mono mt-1">
                          {diagnosisResult.markovPropertyScore} / 100
                        </div>
                      </div>
                      <div>
                        <div className="text-xs text-slate-500">边界完整性评分</div>
                        <div className="text-2xl font-bold text-emerald-600 font-mono mt-1">
                          {diagnosisResult.boundaryCheckScore} / 100
                        </div>
                      </div>
                      <div>
                        <div className="text-xs text-slate-500">综合评级</div>
                        <div className="text-xl font-bold text-purple-700 font-sans mt-1">
                          {diagnosisResult.overallRating}
                        </div>
                      </div>
                    </div>

                    {/* 详细诊断报告 */}
                    <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-3">
                      <h5 className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                        无后效性与降维优化深度评估
                      </h5>
                      <div className="space-y-2.5 text-xs text-slate-700">
                        <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-100">
                          <div className="font-bold text-slate-800 mb-1">无后效性深度评估:</div>
                          <p className="text-slate-600 leading-relaxed">
                            {diagnosisResult.markovPropertyAnalysis}
                          </p>
                        </div>
                        <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-100">
                          <div className="font-bold text-slate-800 mb-1">边界与初始状态完备性:</div>
                          <p className="text-slate-600 leading-relaxed">
                            {diagnosisResult.boundaryAnalysis}
                          </p>
                        </div>
                        <div className="p-3.5 bg-blue-50/50 rounded-xl border border-blue-100">
                          <div className="font-bold text-blue-800 mb-1">
                            空间降维建议 (1D DP):
                          </div>
                          <p className="text-blue-900 leading-relaxed">
                            {diagnosisResult.spaceOptimizationAdvice}
                          </p>
                        </div>
                      </div>

                      {diagnosisResult.recommendations && diagnosisResult.recommendations.length > 0 && (
                        <div className="pt-2">
                          <div className="font-bold text-slate-800 text-xs mb-2">优化建议清单:</div>
                          <ul className="space-y-1.5 text-xs text-slate-600">
                            {diagnosisResult.recommendations.map((rec, rIdx) => (
                              <li key={rIdx} className="flex items-start gap-2">
                                <span className="text-blue-600 font-bold">•</span>
                                <span>{rec}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 大模型设置弹窗 */}
      <LLMSettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        onConfigSaved={(newCfg) => setLlmConfig(newCfg)}
      />
    </>
  );
};
