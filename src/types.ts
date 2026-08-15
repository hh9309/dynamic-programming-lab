/**
 * 动态规划与多阶段决策实验室核心类型定义
 */

export interface FourElements {
  stage: string; // 阶段 k (过程划分)
  state: string; // 状态 s_k (满足无后效性)
  decision: string; // 决策 u_k (允许选择集 D_k(s_k))
  transition: string; // 状态转移方程 s_{k+1} = T_k(s_k, u_k)
  stageIndicator?: string; // 阶段指标函数 v_k(s_k, u_k)
  processIndicator?: string; // 过程指标函数 V_{k,n}(s_k, P_{k,n})
  recurrenceBackward?: string; // 逆序动态规划递推方程
  recurrenceForward?: string; // 顺序动态规划递推方程
}

export interface DPPredecessorDep {
  row: number;
  col: number;
  label: string;
  formulaPart: string;
  val: number;
  isChosen: boolean;
}

export interface DPStep {
  stepIndex: number;
  stageIndex: number; // row
  stateIndex: number; // col
  stageLabel: string;
  stateLabel: string;
  cellLabel: string; // e.g., "f(2, 4)"
  computedValue: number;
  isBoundary: boolean;
  prevDeps: DPPredecessorDep[];
  formulaLatex: string;
  formulaSubstitution: string; // e.g., "max(f(1,4), f(1,4-3)+8) = max(6, 0+8) = 8"
  chosenDecision: string;
  decisionReason: string;
  rolling1DSnapshot?: number[];
  memoCallStack?: Array<{
    call: string;
    cached: boolean;
    val?: number;
  }>;
}

export interface DPBacktrackNode {
  stageIndex: number;
  stateIndex: number;
  stageName: string;
  stateName: string;
  decision: string;
  stageReward: number;
  cumulativeValue: number;
  nextStateIndex?: number;
}

export interface GraphNode {
  id: string;
  stage: number;
  name: string;
  val?: number;
  isOptimalPath?: boolean;
}

export interface GraphEdge {
  id: string;
  from: string;
  to: string;
  cost: number;
  decisionText: string;
  isOptimalPath?: boolean;
}

export interface SpaceOptimizationConfig {
  standard2D: string;
  compressed1D: string;
  direction: "reverse" | "forward" | "bidirectional" | "custom";
  directionReason: string;
  timeComplexity: string;
  spaceComplexity2D: string;
  spaceComplexity1D: string;
}

export interface PythonCodeTemplates {
  iterative2D: string;
  rolling1D: string;
  memoizedRecursion: string;
  numpyVectorized: string;
}

export interface DPExecutionResult {
  table2D: (number | null)[][];
  rowNames: string[];
  colNames: string[];
  optimalValue: number;
  optimalDecisions: DPBacktrackNode[];
  steps: DPStep[];
  graphNodes?: GraphNode[];
  graphEdges?: GraphEdge[];
  summaryText: string;
}

export interface DPProblemPreset {
  id: string;
  title: string;
  shortTitle: string;
  category: "classic" | "operations" | "financial" | "engineering";
  badge: string;
  iconName: string;
  shortDesc: string;
  detailedScenario: string;
  objective: "max" | "min";
  fourElements: FourElements;
  bellmanEquationLatex: string;
  boundaryConditionLatex: string;
  objectiveFunctionLatex?: string;
  indicatorFunctionLatex?: string;
  principleOfOptimalityProof: string;
  spaceOptimization: SpaceOptimizationConfig;
  pythonCode: PythonCodeTemplates;
  defaultParams: Record<string, any>;
  paramSchema: Array<{
    key: string;
    label: string;
    type: "number" | "text" | "array" | "matrix" | "select";
    options?: { label: string; value: any }[];
    helperText: string;
  }>;
  solver: (params: Record<string, any>) => DPExecutionResult;
}

export interface AIDerivationResult {
  problemTitle: string;
  stageDefinition: string;
  stateDefinition: string;
  decisionDefinition: string;
  transitionEquation: string;
  bellmanEquation: string;
  boundaryConditions: string;
  optimalSubstructureExplanation: string;
  spaceComplexity: string;
  pythonSnippet: string;
  pedagogicalTips: string;
}

export interface AIDiagnosisResult {
  markovPropertyScore: number;
  markovPropertyAnalysis: string;
  boundaryCheckScore: number;
  boundaryAnalysis: string;
  spaceOptimizationFeasible: boolean;
  spaceOptimizationAdvice: string;
  overallRating: string;
  recommendations: string[];
}

export interface LLMConfig {
  apiKey: string;
  model: "gemini-3-flash" | "deepseek-v4-pro";
  customBaseUrl?: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant" | "system";
  content: string;
  timestamp: number;
}
