/**
 * 动态规划与多阶段决策实验室 (Dynamic Programming Lab)
 * Sleek Interface Theme
 * @license Apache-2.0
 */

import React, { useState, useEffect, useMemo, useCallback } from "react";
import confetti from "canvas-confetti";
import { allPresets } from "./presets";
import { DPProblemPreset, DPExecutionResult, DPStep } from "./types";
import { SidebarNav } from "./components/SidebarNav";
import { TopHeader } from "./components/TopHeader";
import { KnowledgeGuideView } from "./components/KnowledgeGuideView";
import { FourElementsCard } from "./components/FourElementsCard";
import { DPTableSandbox } from "./components/DPTableSandbox";
import { SpaceCompressionView } from "./components/SpaceCompressionView";
import { PythonEngineView } from "./components/PythonEngineView";
import { AIDiagnosticsModal } from "./components/AIDiagnosticsModal";
import { ReportExportModal } from "./components/ReportExportModal";
import { CustomEditorSandbox } from "./components/CustomEditorSandbox";
import { explainStepWithLLM } from "./lib/llmService";

export default function App() {
  const [activePresetId, setActivePresetId] = useState<string>("knapsack");
  const [activeTab, setActiveTab] = useState<string>("model");
  const [customParamsMap, setCustomParamsMap] = useState<Record<string, Record<string, any>>>({});

  // 播放器状态
  const [currentStepIndex, setCurrentStepIndex] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1);

  // 弹窗状态
  const [isAIDiagnosticsOpen, setIsAIDiagnosticsOpen] = useState<boolean>(false);
  const [isReportExportOpen, setIsReportExportOpen] = useState<boolean>(false);
  const [isCustomEditorOpen, setIsCustomEditorOpen] = useState<boolean>(false);

  // AI 单步解析
  const [isAIExplaining, setIsAIExplaining] = useState<boolean>(false);
  const [aiExplanation, setAiExplanation] = useState<string | null>(null);

  // 获取当前预设案例
  const currentPreset: DPProblemPreset = useMemo(() => {
    return allPresets.find((p) => p.id === activePresetId) || allPresets[0];
  }, [activePresetId]);

  // 当前案例的合并参数
  const currentParams = useMemo(() => {
    return {
      ...currentPreset.defaultParams,
      ...(customParamsMap[activePresetId] || {}),
    };
  }, [currentPreset, customParamsMap, activePresetId]);

  // 计算 DP 执行结果
  const executionResult: DPExecutionResult = useMemo(() => {
    return currentPreset.solver(currentParams);
  }, [currentPreset, currentParams]);

  const totalSteps = executionResult.steps.length;

  // 切换案例时重置步数与播放状态
  const handleSelectPreset = useCallback((presetId: string) => {
    setActivePresetId(presetId);
    setCurrentStepIndex(0);
    setIsPlaying(false);
    setAiExplanation(null);
  }, []);

  // 重置
  const handleReset = useCallback(() => {
    setCurrentStepIndex(0);
    setIsPlaying(false);
    setAiExplanation(null);
  }, []);

  // 单步前进
  const handleStepForward = useCallback(() => {
    setCurrentStepIndex((prev) => {
      if (prev < totalSteps - 1) {
        return prev + 1;
      }
      return prev;
    });
  }, [totalSteps]);

  // 切换播放/暂停
  const handleTogglePlay = useCallback(() => {
    setIsPlaying((prev) => {
      if (!prev && currentStepIndex >= totalSteps - 1) {
        setCurrentStepIndex(0);
      }
      return !prev;
    });
  }, [currentStepIndex, totalSteps]);

  // 自动播放定时器
  useEffect(() => {
    if (!isPlaying) return;

    const intervalMs = Math.max(100, 1000 / playbackSpeed);
    const timer = setInterval(() => {
      setCurrentStepIndex((prev) => {
        if (prev < totalSteps - 1) {
          return prev + 1;
        } else {
          setIsPlaying(false);
          // 完成填表时释放彩带效果
          try {
            confetti({
              particleCount: 50,
              spread: 60,
              origin: { y: 0.8 },
            });
          } catch (_) {}
          return prev;
        }
      });
    }, intervalMs);

    return () => clearInterval(timer);
  }, [isPlaying, playbackSpeed, totalSteps]);

  // AI 解释当前步骤
  const handleRequestAIExplain = async (step: DPStep) => {
    setIsAIExplaining(true);
    setAiExplanation(null);

    try {
      const explanation = await explainStepWithLLM({
        problemTitle: currentPreset.title,
        currentStage: step.stageLabel,
        currentState: step.stateLabel,
        choices: step.prevDeps,
        chosenDecision: step.chosenDecision,
        value: step.computedValue,
      });
      setAiExplanation(explanation);
    } catch (err: any) {
      if (err.message && err.message.includes("缺少 API-Key")) {
        setIsAIDiagnosticsOpen(true);
        setAiExplanation("【需要配置 API-Key】请先在大模型设置中输入并确认您的 Gemini 或 DeepSeek API-Key。");
      } else {
        setAiExplanation("AI 解析异常: " + (err.message || "未知错误"));
      }
    } finally {
      setIsAIExplaining(false);
    }
  };

  // 应用自定义参数
  const handleApplyParams = (newParams: Record<string, any>) => {
    setCustomParamsMap((prev) => ({
      ...prev,
      [activePresetId]: newParams,
    }));
    setCurrentStepIndex(0);
    setIsPlaying(false);
  };

  return (
    <div className="h-screen w-full flex bg-slate-50 font-sans text-slate-800 overflow-hidden selection:bg-blue-100 selection:text-blue-900">
      {/* 左侧 Sleek 导航侧边栏 */}
      <SidebarNav
        presets={allPresets}
        activePresetId={activePresetId}
        onSelectPreset={handleSelectPreset}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        currentStepIndex={currentStepIndex}
        totalSteps={totalSteps}
        onOpenAIDiagnosis={() => setIsAIDiagnosticsOpen(true)}
      />

      {/* 右侧主工作台 */}
      <main className="flex-1 flex flex-col h-full overflow-hidden">
        {/* 顶部 Sleek 控制栏 */}
        <TopHeader
          presets={allPresets}
          activePresetId={activePresetId}
          onSelectPreset={handleSelectPreset}
          isPlaying={isPlaying}
          onTogglePlay={handleTogglePlay}
          onStepForward={handleStepForward}
          onReset={handleReset}
          playbackSpeed={playbackSpeed}
          onSpeedChange={setPlaybackSpeed}
          currentStepIndex={currentStepIndex}
          totalSteps={totalSteps}
          onOpenAIDiagnosis={() => setIsAIDiagnosticsOpen(true)}
          onOpenReportExport={() => setIsReportExportOpen(true)}
          onOpenCustomEditor={() => setIsCustomEditorOpen(true)}
        />

        {/* 内容滚动画布 */}
        <div className="flex-1 overflow-y-auto p-6 bg-slate-50">
          <div className="max-w-7xl mx-auto space-y-6">
            {activeTab === "guide" && (
              <KnowledgeGuideView
                onGoToModel={() => setActiveTab("model")}
                onGoToSandbox={() => setActiveTab("sandbox")}
              />
            )}

            {activeTab === "model" && (
              <FourElementsCard
                preset={currentPreset}
                executionResult={executionResult}
                onGoToSandbox={() => setActiveTab("sandbox")}
              />
            )}

            {activeTab === "sandbox" && (
              <DPTableSandbox
                preset={currentPreset}
                executionResult={executionResult}
                currentStepIndex={currentStepIndex}
                onJumpToStep={(stepIdx) => {
                  setCurrentStepIndex(stepIdx);
                  setIsPlaying(false);
                }}
                onRequestAIExplain={handleRequestAIExplain}
                isAIExplaining={isAIExplaining}
                aiExplanation={aiExplanation}
                isPlaying={isPlaying}
                onTogglePlay={handleTogglePlay}
                onStepForward={handleStepForward}
                onReset={handleReset}
                playbackSpeed={playbackSpeed}
                onSpeedChange={setPlaybackSpeed}
              />
            )}

            {activeTab === "space" && (
              <SpaceCompressionView
                preset={currentPreset}
                executionResult={executionResult}
              />
            )}

            {activeTab === "code" && (
              <PythonEngineView
                preset={currentPreset}
                executionResult={executionResult}
              />
            )}
          </div>
        </div>
      </main>

      {/* 模态弹窗组 */}
      <AIDiagnosticsModal
        isOpen={isAIDiagnosticsOpen}
        onClose={() => setIsAIDiagnosticsOpen(false)}
        preset={currentPreset}
      />

      <ReportExportModal
        isOpen={isReportExportOpen}
        onClose={() => setIsReportExportOpen(false)}
        preset={currentPreset}
        executionResult={executionResult}
      />

      <CustomEditorSandbox
        isOpen={isCustomEditorOpen}
        onClose={() => setIsCustomEditorOpen(false)}
        preset={currentPreset}
        currentParams={currentParams}
        onApplyParams={handleApplyParams}
      />
    </div>
  );
}
