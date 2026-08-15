import React, { useState, useEffect, useRef } from "react";
import {
  Sparkles,
  Play,
  Pause,
  RotateCcw,
  SkipForward,
  SkipBack,
  Compass,
  ArrowRight,
  GitBranch,
  Network,
  CheckCircle2,
  HelpCircle,
  TrendingDown,
  Layers,
  Lightbulb,
  Zap,
  Info,
} from "lucide-react";
import { MathView } from "./MathView";

interface StageNode {
  id: string;
  stage: number; // 1 to 5
  name: string;
  x: number;
  y: number;
  fValue?: number; // 最优目标值
  isOptimal?: boolean;
}

interface StageEdge {
  id: string;
  from: string;
  to: string;
  weight: number;
  decisionLabel: string;
  isOptimal?: boolean;
  activeInStep?: boolean;
}

interface AnimationStep {
  stepIndex: number;
  stageIndex: number;
  targetNodeId: string;
  targetNodeName: string;
  evaluatingEdges: string[]; // Edge IDs
  chosenEdgeId: string;
  computedValue: number;
  latexFormula: string;
  description: string;
}

export const KnowledgeGuideView: React.FC<{ onGoToModel?: () => void; onGoToSandbox?: () => void }> = ({
  onGoToModel,
  onGoToSandbox,
}) => {
  const [activeGraphPreset, setActiveGraphPreset] = useState<"standard" | "dense" | "bottleneck">("standard");
  const [direction, setDirection] = useState<"backward" | "forward">("backward");
  const [currentStep, setCurrentStep] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1);
  const [hoveredNode, setHoveredNode] = useState<string | null>(null);

  // 多阶段图网络定义
  const graphConfigs = {
    standard: {
      title: "经典五阶段路线最短路 (5-Stage Highway Network)",
      desc: "从起点 A 到终点 E 的多阶段最短路径决策，典型逆推贝尔曼方程演练",
      nodes: [
        { id: "A", stage: 1, name: "A (起点)", x: 80, y: 200 },
        { id: "B1", stage: 2, name: "B1", x: 230, y: 100 },
        { id: "B2", stage: 2, name: "B2", x: 230, y: 200 },
        { id: "B3", stage: 2, name: "B3", x: 230, y: 300 },
        { id: "C1", stage: 3, name: "C1", x: 410, y: 90 },
        { id: "C2", stage: 3, name: "C2", x: 410, y: 200 },
        { id: "C3", stage: 3, name: "C3", x: 410, y: 310 },
        { id: "D1", stage: 4, name: "D1", x: 590, y: 130 },
        { id: "D2", stage: 4, name: "D2", x: 590, y: 270 },
        { id: "E", stage: 5, name: "E (终点)", x: 740, y: 200 },
      ] as StageNode[],
      edges: [
        // A -> B
        { id: "A-B1", from: "A", to: "B1", weight: 4, decisionLabel: "走路线1", isOptimal: false },
        { id: "A-B2", from: "A", to: "B2", weight: 2, decisionLabel: "走路线2", isOptimal: true },
        { id: "A-B3", from: "A", to: "B3", weight: 3, decisionLabel: "走路线3", isOptimal: false },
        // B -> C
        { id: "B1-C1", from: "B1", to: "C1", weight: 8, decisionLabel: "B1->C1", isOptimal: false },
        { id: "B1-C2", from: "B1", to: "C2", weight: 5, decisionLabel: "B1->C2", isOptimal: false },
        { id: "B2-C1", from: "B2", to: "C1", weight: 7, decisionLabel: "B2->C1", isOptimal: true },
        { id: "B2-C2", from: "B2", to: "C2", weight: 4, decisionLabel: "B2->C2", isOptimal: false },
        { id: "B3-C2", from: "B3", to: "C2", weight: 3, decisionLabel: "B3->C2", isOptimal: false },
        { id: "B3-C3", from: "B3", to: "C3", weight: 6, decisionLabel: "B3->C3", isOptimal: false },
        // C -> D
        { id: "C1-D1", from: "C1", to: "D1", weight: 3, decisionLabel: "C1->D1", isOptimal: false },
        { id: "C1-D2", from: "C1", to: "D2", weight: 2, decisionLabel: "C1->D2", isOptimal: true },
        { id: "C2-D1", from: "C2", to: "D1", weight: 5, decisionLabel: "C2->D1", isOptimal: false },
        { id: "C2-D2", from: "C2", to: "D2", weight: 6, decisionLabel: "C2->D2", isOptimal: false },
        { id: "C3-D1", from: "C3", to: "D1", weight: 6, decisionLabel: "C3->D1", isOptimal: false },
        { id: "C3-D2", from: "C3", to: "D2", weight: 4, decisionLabel: "C3->D2", isOptimal: false },
        // D -> E
        { id: "D1-E", from: "D1", to: "E", weight: 5, decisionLabel: "D1->E", isOptimal: false },
        { id: "D2-E", from: "D2", to: "E", weight: 3, decisionLabel: "D2->E", isOptimal: true },
      ] as StageEdge[],
    },
    dense: {
      title: "高密度互联多阶段图 (Dense Interconnected Grid)",
      desc: "更多决策候选分支，演示状态空间与无后效性剪枝优势",
      nodes: [
        { id: "A", stage: 1, name: "A (起点)", x: 80, y: 200 },
        { id: "B1", stage: 2, name: "B1", x: 230, y: 120 },
        { id: "B2", stage: 2, name: "B2", x: 230, y: 280 },
        { id: "C1", stage: 3, name: "C1", x: 410, y: 120 },
        { id: "C2", stage: 3, name: "C2", x: 410, y: 280 },
        { id: "D1", stage: 4, name: "D1", x: 590, y: 120 },
        { id: "D2", stage: 4, name: "D2", x: 590, y: 280 },
        { id: "E", stage: 5, name: "E (终点)", x: 740, y: 200 },
      ] as StageNode[],
      edges: [
        { id: "A-B1", from: "A", to: "B1", weight: 3, decisionLabel: "A->B1", isOptimal: true },
        { id: "A-B2", from: "A", to: "B2", weight: 5, decisionLabel: "A->B2", isOptimal: false },
        { id: "B1-C1", from: "B1", to: "C1", weight: 4, decisionLabel: "B1->C1", isOptimal: false },
        { id: "B1-C2", from: "B1", to: "C2", weight: 2, decisionLabel: "B1->C2", isOptimal: true },
        { id: "B2-C1", from: "B2", to: "C1", weight: 3, decisionLabel: "B2->C1", isOptimal: false },
        { id: "B2-C2", from: "B2", to: "C2", weight: 6, decisionLabel: "B2->C2", isOptimal: false },
        { id: "C1-D1", from: "C1", to: "D1", weight: 4, decisionLabel: "C1->D1", isOptimal: false },
        { id: "C1-D2", from: "C1", to: "D2", weight: 3, decisionLabel: "C1->D2", isOptimal: false },
        { id: "C2-D1", from: "C2", to: "D1", weight: 2, decisionLabel: "C2->D1", isOptimal: true },
        { id: "C2-D2", from: "C2", to: "D2", weight: 5, decisionLabel: "C2->D2", isOptimal: false },
        { id: "D1-E", from: "D1", to: "E", weight: 3, decisionLabel: "D1->E", isOptimal: true },
        { id: "D2-E", from: "D2", to: "E", weight: 4, decisionLabel: "D2->E", isOptimal: false },
      ] as StageEdge[],
    },
    bottleneck: {
      title: "瓶颈枢纽约束网络 (Bottleneck Constrained)",
      desc: "具有狭窄中转枢纽，体现多阶段动态规划在拓扑瓶颈下的全局寻优",
      nodes: [
        { id: "A", stage: 1, name: "A (起点)", x: 80, y: 200 },
        { id: "B1", stage: 2, name: "B1", x: 230, y: 130 },
        { id: "B2", stage: 2, name: "B2", x: 230, y: 270 },
        { id: "C_hub", stage: 3, name: "C (中心枢纽)", x: 410, y: 200 },
        { id: "D1", stage: 4, name: "D1", x: 590, y: 130 },
        { id: "D2", stage: 4, name: "D2", x: 590, y: 270 },
        { id: "E", stage: 5, name: "E (终点)", x: 740, y: 200 },
      ] as StageNode[],
      edges: [
        { id: "A-B1", from: "A", to: "B1", weight: 4, decisionLabel: "走支线1", isOptimal: true },
        { id: "A-B2", from: "A", to: "B2", weight: 6, decisionLabel: "走支线2", isOptimal: false },
        { id: "B1-C_hub", from: "B1", to: "C_hub", weight: 3, decisionLabel: "汇入枢纽", isOptimal: true },
        { id: "B2-C_hub", from: "B2", to: "C_hub", weight: 2, decisionLabel: "汇入枢纽", isOptimal: false },
        { id: "C_hub-D1", from: "C_hub", to: "D1", weight: 4, decisionLabel: "分流东区", isOptimal: true },
        { id: "C_hub-D2", from: "C_hub", to: "D2", weight: 7, decisionLabel: "分流西区", isOptimal: false },
        { id: "D1-E", from: "D1", to: "E", weight: 2, decisionLabel: "到达终点", isOptimal: true },
        { id: "D2-E", from: "D2", to: "E", weight: 1, decisionLabel: "到达终点", isOptimal: false },
      ] as StageEdge[],
    },
  };

  const currentGraph = graphConfigs[activeGraphPreset];

  // 动态生成逆推求解演播步骤 (Backward Bellman Induction)
  const backwardSteps: AnimationStep[] = [
    {
      stepIndex: 0,
      stageIndex: 5,
      targetNodeId: "E",
      targetNodeName: "E (终点)",
      evaluatingEdges: [],
      chosenEdgeId: "",
      computedValue: 0,
      latexFormula: "f_5(E) = 0 \\quad (\\text{终点边界基底})",
      description: "边界初始设定：终点 E 自身到终点的最短距离为 0。",
    },
    {
      stepIndex: 1,
      stageIndex: 4,
      targetNodeId: "D1",
      targetNodeName: "D1",
      evaluatingEdges: ["D1-E"],
      chosenEdgeId: "D1-E",
      computedValue: 5,
      latexFormula: "f_4(D_1) = c(D_1, E) + f_5(E) = 5 + 0 = 5",
      description: "阶段4计算：D1 唯一后继到 E，距离为 5。",
    },
    {
      stepIndex: 2,
      stageIndex: 4,
      targetNodeId: "D2",
      targetNodeName: "D2",
      evaluatingEdges: ["D2-E"],
      chosenEdgeId: "D2-E",
      computedValue: 3,
      latexFormula: "f_4(D_2) = c(D_2, E) + f_5(E) = 3 + 0 = 3",
      description: "阶段4计算：D2 唯一后继到 E，距离为 3 (优于 D1)。",
    },
    {
      stepIndex: 3,
      stageIndex: 3,
      targetNodeId: "C1",
      targetNodeName: "C1",
      evaluatingEdges: ["C1-D1", "C1-D2"],
      chosenEdgeId: "C1-D2",
      computedValue: 5,
      latexFormula: "f_3(C_1) = \\min\\{ 3 + f_4(D_1)=8, \\; 2 + f_4(D_2)=5 \\} = 5",
      description: "阶段3计算：C1 评估走向 D1(8) 与 D2(5)，选择最优决策 C1->D2。",
    },
    {
      stepIndex: 4,
      stageIndex: 3,
      targetNodeId: "C2",
      targetNodeName: "C2",
      evaluatingEdges: ["C2-D1", "C2-D2"],
      chosenEdgeId: "C2-D2",
      computedValue: 9,
      latexFormula: "f_3(C_2) = \\min\\{ 5 + f_4(D_1)=10, \\; 6 + f_4(D_2)=9 \\} = 9",
      description: "阶段3计算：C2 评估后继决策，选择最优决策 C2->D2，得最短距 9。",
    },
    {
      stepIndex: 5,
      stageIndex: 3,
      targetNodeId: "C3",
      targetNodeName: "C3",
      evaluatingEdges: ["C3-D1", "C3-D2"],
      chosenEdgeId: "C3-D2",
      computedValue: 7,
      latexFormula: "f_3(C_3) = \\min\\{ 6 + f_4(D_1)=11, \\; 4 + f_4(D_2)=7 \\} = 7",
      description: "阶段3计算：C3 评估后继决策，选择最优决策 C3->D2，得最短距 7。",
    },
    {
      stepIndex: 6,
      stageIndex: 2,
      targetNodeId: "B1",
      targetNodeName: "B1",
      evaluatingEdges: ["B1-C1", "B1-C2"],
      chosenEdgeId: "B1-C1",
      computedValue: 13,
      latexFormula: "f_2(B_1) = \\min\\{ 8 + f_3(C_1)=13, \\; 5 + f_3(C_2)=14 \\} = 13",
      description: "阶段2计算：B1 评估走向 C1(13) 与 C2(14)，选择 B1->C1。",
    },
    {
      stepIndex: 7,
      stageIndex: 2,
      targetNodeId: "B2",
      targetNodeName: "B2",
      evaluatingEdges: ["B2-C1", "B2-C2"],
      chosenEdgeId: "B2-C1",
      computedValue: 12,
      latexFormula: "f_2(B_2) = \\min\\{ 7 + f_3(C_1)=12, \\; 4 + f_3(C_2)=13 \\} = 12",
      description: "阶段2计算：B2 评估走向 C1(12) 与 C2(13)，选择 B2->C1 (距离12)。",
    },
    {
      stepIndex: 8,
      stageIndex: 2,
      targetNodeId: "B3",
      targetNodeName: "B3",
      evaluatingEdges: ["B3-C2", "B3-C3"],
      chosenEdgeId: "B3-C2",
      computedValue: 12,
      latexFormula: "f_2(B_3) = \\min\\{ 3 + f_3(C_2)=12, \\; 6 + f_3(C_3)=13 \\} = 12",
      description: "阶段2计算：B3 评估走向 C2 与 C3，选择 B3->C2 (距离12)。",
    },
    {
      stepIndex: 9,
      stageIndex: 1,
      targetNodeId: "A",
      targetNodeName: "A (起点)",
      evaluatingEdges: ["A-B1", "A-B2", "A-B3"],
      chosenEdgeId: "A-B2",
      computedValue: 14,
      latexFormula: "f_1(A) = \\min\\{ 4+f_2(B_1)=17, \\; 2+f_2(B_2)=14, \\; 3+f_2(B_3)=15 \\} = 14",
      description: "阶段1全局聚合：起点 A 评估 3 个分支，最终锁定全局最优路径 A->B2 (总权值 14)！",
    },
  ];

  const activeStep = backwardSteps[Math.min(currentStep, backwardSteps.length - 1)];

  // 计算节点累计最优值
  const nodeValuesMap = new Map<string, number>();
  for (let i = 0; i <= currentStep; i++) {
    const st = backwardSteps[i];
    if (st) {
      nodeValuesMap.set(st.targetNodeId, st.computedValue);
    }
  }

  // 是否已到达最终解状态
  const isCompleted = currentStep >= backwardSteps.length - 1;

  // 定时器自动播放
  useEffect(() => {
    if (!isPlaying) return;
    const interval = setInterval(() => {
      setCurrentStep((prev) => {
        if (prev < backwardSteps.length - 1) {
          return prev + 1;
        } else {
          setIsPlaying(false);
          return prev;
        }
      });
    }, Math.max(200, 1600 / playbackSpeed));

    return () => clearInterval(interval);
  }, [isPlaying, playbackSpeed, backwardSteps.length]);

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* 顶部标题横幅 */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 text-xs font-bold text-blue-700 bg-blue-50 border border-blue-200 rounded-full font-mono">
              DP FOUNDATIONS · 知识导引
            </span>
            <h2 className="text-xl font-bold text-slate-900">
              动态规划核心原理与多阶段决策图求解演播
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-slate-600 mt-1.5 leading-relaxed">
            从贝尔曼最优性原理出发，直观呈现阶段划分、无后效性状态演化、递推波前推进与最短路决策回溯。
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {onGoToModel && (
            <button
              onClick={onGoToModel}
              className="px-3.5 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors flex items-center gap-1.5"
            >
              <span>运筹模型与要素</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
          {onGoToSandbox && (
            <button
              onClick={onGoToSandbox}
              className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-xs transition-colors flex items-center gap-1.5"
            >
              <span>进入填表沙盒</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* 核心三要素理论切片 */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs space-y-2 hover:border-blue-300 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-blue-700 font-mono bg-blue-50 px-2 py-0.5 rounded-md">
              01 · 最优子结构
            </span>
            <Sparkles className="w-4 h-4 text-blue-600" />
          </div>
          <h4 className="text-sm font-bold text-slate-900">Optimal Substructure</h4>
          <p className="text-xs text-slate-600 leading-relaxed">
            大问题的全局最优策略所包含的每一个子阶段决策，对于当前子状态而言也必须构成局部最优解。
          </p>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs space-y-2 hover:border-emerald-300 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-emerald-700 font-mono bg-emerald-50 px-2 py-0.5 rounded-md">
              02 · 无后效性 (马尔可夫性)
            </span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <h4 className="text-sm font-bold text-slate-900">No-Aftereffect Property</h4>
          <p className="text-xs text-slate-600 leading-relaxed">
            给定当前状态 $s_k$，系统未来的演进仅取决于当前状态与后续决策 $u_k$，与过去如何到达该状态的历史路径无关。
          </p>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs space-y-2 hover:border-purple-300 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-purple-700 font-mono bg-purple-50 px-2 py-0.5 rounded-md">
              03 · 重叠子问题与表格化
            </span>
            <Layers className="w-4 h-4 text-purple-600" />
          </div>
          <h4 className="text-sm font-bold text-slate-900">Overlapping Subproblems</h4>
          <p className="text-xs text-slate-600 leading-relaxed">
            子问题在不同决策分支中高度重叠，通过 2D/1D 表格自底向上记录已解状态，将指数级复杂度压缩至多项式级别。
          </p>
        </div>
      </div>

      {/* 多阶段决策图求解动画演播主视窗 */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-5">
        {/* 演播窗头部控制栏 */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-2">
              <Network className="w-5 h-5 text-blue-600" />
              <h3 className="text-base font-bold text-slate-900">
                多阶段图最优路径动态规划演播 (Stage-State Graph Solver)
              </h3>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">{currentGraph.desc}</p>
          </div>

          {/* 案例拓扑切换 */}
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs text-slate-500 font-medium">网络拓扑:</span>
            <div className="inline-flex rounded-xl p-1 bg-slate-100 border border-slate-200">
              {(["standard", "dense", "bottleneck"] as const).map((key) => (
                <button
                  key={key}
                  onClick={() => {
                    setActiveGraphPreset(key);
                    setCurrentStep(0);
                    setIsPlaying(false);
                  }}
                  className={`px-2.5 py-1 text-xs font-semibold rounded-lg transition-all ${
                    activeGraphPreset === key
                      ? "bg-white text-blue-700 shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {key === "standard" ? "标准五阶段" : key === "dense" ? "密集互联" : "枢纽瓶颈"}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* SVG 多阶段图画布 */}
        <div className="relative w-full overflow-x-auto bg-slate-950 rounded-2xl p-4 border border-slate-800 shadow-inner">
          <svg viewBox="0 0 820 380" className="w-full h-auto min-w-[700px] select-none">
            <defs>
              {/* 箭头标记定义 */}
              <marker
                id="arrowhead-default"
                markerWidth="8"
                markerHeight="6"
                refX="22"
                refY="3"
                orient="auto"
              >
                <polygon points="0 0, 8 3, 0 6" fill="#475569" />
              </marker>
              <marker
                id="arrowhead-eval"
                markerWidth="8"
                markerHeight="6"
                refX="22"
                refY="3"
                orient="auto"
              >
                <polygon points="0 0, 8 3, 0 6" fill="#60a5fa" />
              </marker>
              <marker
                id="arrowhead-optimal"
                markerWidth="9"
                markerHeight="7"
                refX="22"
                refY="3.5"
                orient="auto"
              >
                <polygon points="0 0, 9 3.5, 0 7" fill="#fbbf24" />
              </marker>

              {/* 发光滤镜 */}
              <filter id="glow-gold" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="3" result="blur" />
                <feComposite in="SourceGraphic" in2="blur" operator="over" />
              </filter>
            </defs>

            {/* 阶段虚线分界栏 */}
            {[1, 2, 3, 4, 5].map((stg) => {
              const xPos = [0, 80, 230, 410, 590, 740][stg];
              const isCurrentStage = activeStep && activeStep.stageIndex === stg;
              return (
                <g key={stg}>
                  <line
                    x1={xPos}
                    y1={30}
                    x2={xPos}
                    y2={350}
                    stroke={isCurrentStage ? "#3b82f6" : "#334155"}
                    strokeDasharray="4 4"
                    strokeWidth={isCurrentStage ? "2" : "1"}
                    opacity={isCurrentStage ? 0.8 : 0.3}
                  />
                  <text
                    x={xPos}
                    y={22}
                    fill={isCurrentStage ? "#60a5fa" : "#64748b"}
                    fontSize="11"
                    fontFamily="monospace"
                    textAnchor="middle"
                    fontWeight="bold"
                  >
                    阶段 {stg}
                  </text>
                </g>
              );
            })}

            {/* 渲染边 (Edges) */}
            {currentGraph.edges.map((edge) => {
              const fromNode = currentGraph.nodes.find((n) => n.id === edge.from);
              const toNode = currentGraph.nodes.find((n) => n.id === edge.to);
              if (!fromNode || !toNode) return null;

              const isEvaluating = activeStep?.evaluatingEdges.includes(edge.id);
              const isChosenInThisStep = activeStep?.chosenEdgeId === edge.id;
              const isGlobalOptimal = isCompleted && edge.isOptimal;

              let strokeColor = "#334155";
              let strokeWidth = 1.5;
              let marker = "url(#arrowhead-default)";
              let strokeDasharray = undefined;

              if (isGlobalOptimal) {
                strokeColor = "#fbbf24";
                strokeWidth = 3.5;
                marker = "url(#arrowhead-optimal)";
              } else if (isEvaluating) {
                strokeColor = isChosenInThisStep ? "#34d399" : "#60a5fa";
                strokeWidth = 2.5;
                marker = "url(#arrowhead-eval)";
                strokeDasharray = "5 3";
              }

              const midX = (fromNode.x + toNode.x) / 2;
              const midY = (fromNode.y + toNode.y) / 2 - 8;

              return (
                <g key={edge.id} className="transition-all duration-300">
                  <line
                    x1={fromNode.x}
                    y1={fromNode.y}
                    x2={toNode.x}
                    y2={toNode.y}
                    stroke={strokeColor}
                    strokeWidth={strokeWidth}
                    markerEnd={marker}
                    strokeDasharray={strokeDasharray}
                  />
                  {/* 权重胶囊标签 */}
                  <rect
                    x={midX - 12}
                    y={midY - 9}
                    width={24}
                    height={16}
                    rx={4}
                    fill={isGlobalOptimal ? "#78350f" : isEvaluating ? "#1e293b" : "#0f172a"}
                    stroke={isGlobalOptimal ? "#f59e0b" : isEvaluating ? "#38bdf8" : "#334155"}
                    strokeWidth="1"
                  />
                  <text
                    x={midX}
                    y={midY + 3}
                    fill={isGlobalOptimal ? "#fef08a" : isEvaluating ? "#bae6fd" : "#94a3b8"}
                    fontSize="10"
                    fontFamily="monospace"
                    textAnchor="middle"
                    fontWeight="bold"
                  >
                    {edge.weight}
                  </text>
                </g>
              );
            })}

            {/* 渲染节点 (Nodes) */}
            {currentGraph.nodes.map((node) => {
              const fVal = nodeValuesMap.get(node.id);
              const isTargetNode = activeStep?.targetNodeId === node.id;
              const isCalculated = fVal !== undefined;
              const isStartOrEnd = node.id === "A" || node.id === "E";

              let nodeFill = "#1e293b";
              let nodeStroke = "#475569";
              let textColor = "#f1f5f9";

              if (isTargetNode) {
                nodeFill = "#2563eb";
                nodeStroke = "#93c5fd";
              } else if (isCalculated) {
                nodeFill = "#0f766e";
                nodeStroke = "#2dd4bf";
              }

              return (
                <g
                  key={node.id}
                  transform={`translate(${node.x}, ${node.y})`}
                  className="cursor-pointer transition-all duration-300"
                  onMouseEnter={() => setHoveredNode(node.id)}
                  onMouseLeave={() => setHoveredNode(null)}
                >
                  {/* 外圈光晕 (当前活动节点) */}
                  {isTargetNode && (
                    <circle
                      r="22"
                      fill="none"
                      stroke="#3b82f6"
                      strokeWidth="3"
                      className="animate-ping opacity-75"
                    />
                  )}

                  {/* 节点主体 */}
                  <circle
                    r="16"
                    fill={nodeFill}
                    stroke={nodeStroke}
                    strokeWidth="2.5"
                    filter={isCompleted && isStartOrEnd ? "url(#glow-gold)" : undefined}
                  />

                  {/* 节点名称 */}
                  <text
                    y="4"
                    fill={textColor}
                    fontSize="11"
                    fontFamily="monospace"
                    textAnchor="middle"
                    fontWeight="bold"
                  >
                    {node.id}
                  </text>

                  {/* 状态最优值标签 f(s) */}
                  <g transform="translate(0, 28)">
                    <rect
                      x="-26"
                      y="-7"
                      width="52"
                      height="15"
                      rx="4"
                      fill="#020617"
                      stroke={isCalculated ? "#14b8a6" : "#334155"}
                      strokeWidth="1"
                    />
                    <text
                      y="4"
                      fill={isCalculated ? "#5eead4" : "#64748b"}
                      fontSize="9"
                      fontFamily="monospace"
                      textAnchor="middle"
                      fontWeight="semibold"
                    >
                      {isCalculated ? `f=${fVal}` : "f=∞"}
                    </text>
                  </g>
                </g>
              );
            })}
          </svg>
        </div>

        {/* 演播进度与控制器 */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2">
          {/* 步数与进度条 */}
          <div className="w-full sm:flex-1 flex items-center space-x-3">
            <span className="text-xs font-mono font-bold text-slate-700 shrink-0">
              演播进度: {currentStep + 1} / {backwardSteps.length}
            </span>
            <div className="flex-1 bg-slate-100 h-2 rounded-full overflow-hidden">
              <div
                className="bg-blue-600 h-full rounded-full transition-all duration-200"
                style={{ width: `${((currentStep + 1) / backwardSteps.length) * 100}%` }}
              />
            </div>
          </div>

          {/* 控制按钮组 */}
          <div className="flex items-center space-x-2 shrink-0">
            <button
              onClick={() => {
                setCurrentStep(0);
                setIsPlaying(false);
              }}
              title="重置"
              className="w-8 h-8 flex items-center justify-center bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-full transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>

            <button
              onClick={() => setCurrentStep((prev) => Math.max(0, prev - 1))}
              disabled={currentStep === 0}
              title="上一步"
              className="w-8 h-8 flex items-center justify-center bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-full transition-colors disabled:opacity-40"
            >
              <SkipBack className="w-3.5 h-3.5" />
            </button>

            <button
              onClick={() => setIsPlaying(!isPlaying)}
              title={isPlaying ? "暂停" : "自动播放"}
              className={`w-9 h-9 flex items-center justify-center text-white rounded-full transition-all shadow-sm ${
                isPlaying ? "bg-amber-500 hover:bg-amber-600" : "bg-blue-600 hover:bg-blue-700"
              }`}
            >
              {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-white ml-0.5" />}
            </button>

            <button
              onClick={() => setCurrentStep((prev) => Math.min(backwardSteps.length - 1, prev + 1))}
              disabled={isCompleted}
              title="下一步"
              className="w-8 h-8 flex items-center justify-center bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-full transition-colors disabled:opacity-40"
            >
              <SkipForward className="w-3.5 h-3.5" />
            </button>

            {/* 倍速 */}
            <div className="flex items-center gap-1 pl-2 border-l border-slate-200">
              {[0.5, 1, 2].map((spd) => (
                <button
                  key={spd}
                  onClick={() => setPlaybackSpeed(spd)}
                  className={`px-1.5 py-0.5 rounded text-[10px] font-mono transition-colors ${
                    playbackSpeed === spd ? "bg-slate-800 text-white font-bold" : "text-slate-500 hover:bg-slate-100"
                  }`}
                >
                  {spd}x
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* 当前步递推方程与运筹解释 */}
        {activeStep && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 flex flex-col justify-center">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                贝尔曼逆推公式 (Bellman Recurrence Step)
              </span>
              <div className="py-2">
                <MathView math={activeStep.latexFormula} block className="text-sm text-blue-950 font-bold" />
              </div>
            </div>

            <div className="p-4 bg-blue-50/50 rounded-xl border border-blue-100 text-xs text-slate-700 flex flex-col justify-center space-y-1">
              <span className="font-bold text-blue-900">决策推导解释：</span>
              <p className="leading-relaxed">{activeStep.description}</p>
              {isCompleted && (
                <div className="pt-1 font-bold text-amber-700 flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5 text-amber-600" />
                  <span>全局最优路径：A → B2 → C1 → D2 → E (全局总最短权值: 14)</span>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
