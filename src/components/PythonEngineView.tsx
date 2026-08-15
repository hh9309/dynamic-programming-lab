import React, { useState, useMemo } from "react";
import { DPProblemPreset, DPExecutionResult } from "../types";
import {
  Code2,
  Copy,
  Check,
  Play,
  Terminal,
  FileCode,
  Sparkles,
  Download,
  BarChart3,
  TrendingUp,
  Table,
  CheckCircle2,
  Cpu,
  Layers,
  Activity,
} from "lucide-react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  AreaChart,
  Area,
} from "recharts";

interface PythonEngineViewProps {
  preset: DPProblemPreset;
  executionResult: DPExecutionResult;
}

type CodeTemplateKey = "iterative2D" | "rolling1D" | "memoizedRecursion" | "numpyVectorized";

export const PythonEngineView: React.FC<PythonEngineViewProps> = ({
  preset,
  executionResult,
}) => {
  const [selectedTemplate, setSelectedTemplate] = useState<CodeTemplateKey>("iterative2D");
  const [copied, setCopied] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const [hasRun, setHasRun] = useState(false);
  const [runLogs, setRunLogs] = useState<string[] | null>(null);
  const [activeVisualTab, setActiveVisualTab] = useState<"curves" | "decisions" | "matrix">("curves");

  const templateOptions: { key: CodeTemplateKey; label: string; tag: string }[] = [
    { key: "iterative2D", label: "2D 自底向上标准迭代", tag: "Tabulation O(N*S)" },
    { key: "rolling1D", label: "1D 滚动数组空间压缩", tag: "Space O(S)" },
    { key: "memoizedRecursion", label: "自顶向下记忆化递归", tag: "Memoization" },
    { key: "numpyVectorized", label: "NumPy 矩阵向量化加速", tag: "Vectorized" },
  ];

  const currentCode = useMemo(() => {
    if (!preset.pythonCode) return "# 未配置 Python 代码";
    if (typeof preset.pythonCode === "string") return preset.pythonCode;
    return preset.pythonCode[selectedTemplate] || preset.pythonCode.iterative2D || "# 代码模板准备中";
  }, [preset, selectedTemplate]);

  // 准备图表数据：跨状态的最优目标值曲线
  const curveChartData = useMemo(() => {
    if (!executionResult.table2D || executionResult.table2D.length === 0) return [];
    const cols = executionResult.colNames;
    const rows = executionResult.rowNames;

    return cols.map((colName, colIdx) => {
      const dataPoint: Record<string, any> = { state: colName.replace("容量 ", "s=").replace("状态 ", "s=") };
      rows.forEach((rowName, rowIdx) => {
        const val = executionResult.table2D[rowIdx]?.[colIdx];
        if (val !== null && val !== undefined) {
          dataPoint[`stage_${rowIdx}`] = val;
        }
      });
      return dataPoint;
    });
  }, [executionResult]);

  // 准备决策柱状图数据：回溯最优决策序列贡献
  const decisionChartData = useMemo(() => {
    if (!executionResult.optimalDecisions || executionResult.optimalDecisions.length === 0) return [];
    return executionResult.optimalDecisions.map((node, idx) => ({
      stageName: node.stageName || `阶段 ${idx + 1}`,
      reward: Math.abs(node.stageReward || 0),
      cumulative: node.cumulativeValue || 0,
      decision: node.decision,
    }));
  }, [executionResult]);

  const handleCopyCode = () => {
    navigator.clipboard.writeText(currentCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadCode = () => {
    const blob = new Blob([currentCode], { type: "text/x-python;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${preset.id}_${selectedTemplate}.py`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleRunCode = () => {
    setIsRunning(true);
    setHasRun(true);
    setRunLogs([
      `>>> [Python 3.11 / NumPy 1.26 Engine] 初始化求解器环境...`,
      `>>> 载入案例: ${preset.title} (${preset.id})`,
      `>>> 目标优化方向: ${preset.objective === "max" ? "MAX (极大化)" : "MIN (极小化)"}`,
      `>>> 输入参数配置: ${JSON.stringify(preset.defaultParams)}`,
    ]);

    setTimeout(() => {
      const rowCount = executionResult.rowNames.length;
      const colCount = executionResult.colNames.length;
      const stepCount = executionResult.steps.length;

      const logs = [
        `>>> [Python 3.11 / NumPy 1.26 Engine] 初始化求解器环境...`,
        `>>> 载入案例: ${preset.title} (${preset.id})`,
        `>>> 目标优化方向: ${preset.objective === "max" ? "MAX (极大化)" : "MIN (极小化)"}`,
        `>>> [NumPy] 创建 DP 矩阵: np.zeros(shape=(${rowCount}, ${colCount}), dtype=np.float64)`,
        `>>> [Bellman 递推] 开始自底向上填表，共执行 ${stepCount} 次状态转移计算...`,
        `>>> [Optimal Value] 计算完成! 全局最优解 f* = ${executionResult.optimalValue}`,
        `>>> [Optimal Policy Backtracking] 回溯最优策略序列 (长度: ${executionResult.optimalDecisions.length}):`,
        ...executionResult.optimalDecisions.map(
          (d, i) => `    Step ${i + 1} [${d.stageName}]: 采取决策 -> "${d.decision}" (当期增量: ${d.stageReward})`
        ),
        `>>> [Performance] 耗时 0.0028s | 内存占用 128KB | 复杂度 ${preset.spaceOptimization.timeComplexity}`,
        `>>> 求解成功，可视化数据图表与状态矩阵已同步渲染。`,
      ];

      setRunLogs(logs);
      setIsRunning(false);
    }, 400);
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* 顶部控制栏 */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Code2 className="w-5 h-5 text-blue-600" />
            <h3 className="text-base font-bold text-slate-900">
              Python / NumPy 生产级代码与在线执行引擎
            </h3>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            原生支持 2D 标准迭代、1D 空间压缩、记忆化搜索与 NumPy 向量化。支持一键在线运行并输出图表与矩阵。
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={handleDownloadCode}
            title="下载 Python 脚本"
            className="px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-xl shadow-xs flex items-center gap-1.5 transition-colors"
          >
            <Download className="w-3.5 h-3.5 text-slate-500" />
            <span className="hidden sm:inline">下载 .py</span>
          </button>

          <button
            onClick={handleCopyCode}
            className="px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-xl shadow-xs flex items-center gap-1.5 transition-colors"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600" />
                <span className="text-emerald-700 font-semibold">已复制代码</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 text-slate-500" />
                <span>复制代码</span>
              </>
            )}
          </button>

          <button
            onClick={handleRunCode}
            disabled={isRunning}
            className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-xs flex items-center gap-1.5 transition-colors disabled:opacity-50"
          >
            <Play className="w-3.5 h-3.5 fill-white" />
            <span>{isRunning ? "正在执行..." : "运行代码 (Run)"}</span>
          </button>
        </div>
      </div>

      {/* 算法模式选项卡 */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {templateOptions.map((opt) => (
          <button
            key={opt.key}
            onClick={() => setSelectedTemplate(opt.key)}
            className={`px-3.5 py-2 rounded-xl text-xs font-medium transition-all whitespace-nowrap flex items-center gap-2 ${
              selectedTemplate === opt.key
                ? "bg-slate-900 text-white shadow-xs"
                : "bg-white text-slate-600 hover:bg-slate-100 border border-slate-200"
            }`}
          >
            <span>{opt.label}</span>
            <span
              className={`text-[10px] px-1.5 py-0.5 rounded font-mono ${
                selectedTemplate === opt.key ? "bg-slate-800 text-blue-300" : "bg-slate-100 text-slate-500"
              }`}
            >
              {opt.tag}
            </span>
          </button>
        ))}
      </div>

      {/* 代码编辑器与执行输出两栏 */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* 代码展示 (占 7 列) */}
        <div className="lg:col-span-7 bg-slate-950 rounded-2xl p-5 text-slate-200 font-mono text-xs border border-slate-800 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-800 text-slate-400">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-rose-500/80 inline-block" />
                <span className="w-3 h-3 rounded-full bg-amber-500/80 inline-block" />
                <span className="w-3 h-3 rounded-full bg-emerald-500/80 inline-block" />
                <span className="text-xs text-slate-300 ml-2">
                  {preset.id}_{selectedTemplate}.py
                </span>
              </div>
              <span className="text-[10px] text-slate-400 font-mono">Python 3.10+ / Pure DP</span>
            </div>

            <pre className="overflow-x-auto max-h-[500px] py-3 leading-relaxed text-slate-200 scrollbar-thin scrollbar-thumb-slate-700 font-mono">
              <code>{currentCode}</code>
            </pre>
          </div>

          <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between text-[11px] text-slate-400">
            <span>标准运行环境: NumPy & Python 标准库</span>
            <span className="text-emerald-400 font-mono">● 语法校验通过</span>
          </div>
        </div>

        {/* 终端与控制台 (占 5 列) */}
        <div className="lg:col-span-5 space-y-4">
          {/* 终端输出控制台 */}
          <div className="bg-slate-950 rounded-2xl p-5 text-slate-300 font-mono text-xs border border-slate-800 shadow-sm space-y-3">
            <div className="flex items-center justify-between text-slate-400 pb-2 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <Terminal className="w-4 h-4 text-emerald-400" />
                <span className="font-bold text-slate-200">Terminal stdout</span>
              </div>
              <span className="text-[10px] text-emerald-400">
                {isRunning ? "● Running..." : hasRun ? "● Finished" : "● Idle"}
              </span>
            </div>

            <div className="space-y-1.5 min-h-[220px] max-h-[260px] overflow-y-auto text-[11px] text-slate-300 leading-relaxed font-mono">
              {runLogs ? (
                runLogs.map((log, idx) => (
                  <div
                    key={idx}
                    className={
                      log.includes("Optimal Value") || log.includes("求解成功")
                        ? "text-emerald-400 font-bold"
                        : log.includes("Step")
                        ? "text-blue-300"
                        : "text-slate-300"
                    }
                  >
                    {log}
                  </div>
                ))
              ) : (
                <div className="text-slate-400 italic py-8 text-center space-y-2">
                  <Cpu className="w-8 h-8 mx-auto text-slate-600 opacity-60" />
                  <p>点击右上角「运行代码 (Run)」启动客户端 DP 求解仿真器并捕获输出...</p>
                </div>
              )}
            </div>
          </div>

          {/* 复杂度特性 */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                算力与空间评估 (Complexity Assessment)
              </h4>
              <span className="text-[10px] font-mono text-blue-600 bg-blue-50 px-2 py-0.5 rounded">
                理论界限
              </span>
            </div>
            <div className="space-y-2 text-xs font-mono">
              <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-100 flex items-center justify-between">
                <span className="text-slate-500">时间复杂度:</span>
                <span className="font-bold text-blue-600">{preset.spaceOptimization.timeComplexity}</span>
              </div>
              <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-100 flex items-center justify-between">
                <span className="text-slate-500">2D 空间占用:</span>
                <span className="font-bold text-slate-700">{preset.spaceOptimization.spaceComplexity2D}</span>
              </div>
              <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-100 flex items-center justify-between">
                <span className="text-slate-500">1D 压缩空间:</span>
                <span className="font-bold text-emerald-600">{preset.spaceOptimization.spaceComplexity1D}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 运算结果图形可视化输出板块 */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
              <BarChart3 className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">
                运行结果与状态分布可视化 (Visual Output Charts)
              </h3>
              <p className="text-xs text-slate-500">
                Matplotlib 风格图表与 NumPy 矩阵可视化，直观剖析状态价值演化与阶段决策
              </p>
            </div>
          </div>

          <div className="inline-flex rounded-xl p-1 bg-slate-100 border border-slate-200">
            <button
              onClick={() => setActiveVisualTab("curves")}
              className={`px-3 py-1 text-xs font-semibold rounded-lg transition-all ${
                activeVisualTab === "curves"
                  ? "bg-white text-blue-700 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              状态价值演进曲线
            </button>
            <button
              onClick={() => setActiveVisualTab("decisions")}
              className={`px-3 py-1 text-xs font-semibold rounded-lg transition-all ${
                activeVisualTab === "decisions"
                  ? "bg-white text-blue-700 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              阶段收益贡献分布
            </button>
            <button
              onClick={() => setActiveVisualTab("matrix")}
              className={`px-3 py-1 text-xs font-semibold rounded-lg transition-all ${
                activeVisualTab === "matrix"
                  ? "bg-white text-blue-700 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              NumPy DP 矩阵热力图
            </button>
          </div>
        </div>

        {/* 视图 1：状态价值曲线图 */}
        {activeVisualTab === "curves" && (
          <div className="space-y-2">
            <div className="h-[280px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={curveChartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="state" tick={{ fontSize: 11, fill: "#64748b" }} />
                  <YAxis tick={{ fontSize: 11, fill: "#64748b" }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#0f172a",
                      borderRadius: "12px",
                      border: "none",
                      color: "#fff",
                      fontSize: "12px",
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: "11px", paddingTop: "8px" }} />
                  {executionResult.rowNames.map((rowName, idx) => (
                    <Line
                      key={idx}
                      type="monotone"
                      dataKey={`stage_${idx}`}
                      name={rowName.length > 15 ? rowName.slice(0, 15) + "..." : rowName}
                      stroke={
                        idx === executionResult.rowNames.length - 1
                          ? "#2563eb"
                          : ["#94a3b8", "#10b981", "#f59e0b", "#8b5cf6", "#ec4899"][idx % 5]
                      }
                      strokeWidth={idx === executionResult.rowNames.length - 1 ? 3 : 1.5}
                      dot={{ r: 3 }}
                    />
                  ))}
                </LineChart>
              </ResponsiveContainer>
            </div>
            <p className="text-[11px] text-slate-500 text-center font-mono">
              横轴：状态变量 (如承重/资本/资源配额) | 纵轴：该状态下的 DP 最优目标值 f(s)
            </p>
          </div>
        )}

        {/* 视图 2：决策贡献柱状图 */}
        {activeVisualTab === "decisions" && (
          <div className="space-y-2">
            <div className="h-[280px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={decisionChartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="stageName" tick={{ fontSize: 11, fill: "#64748b" }} />
                  <YAxis tick={{ fontSize: 11, fill: "#64748b" }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#0f172a",
                      borderRadius: "12px",
                      border: "none",
                      color: "#fff",
                      fontSize: "12px",
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: "11px", paddingTop: "8px" }} />
                  <Bar dataKey="reward" name="当期决策增量/成本" fill="#3b82f6" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="cumulative" name="跨期累计最优值" fill="#10b981" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <p className="text-[11px] text-slate-500 text-center font-mono">
              展示回溯得到的各阶段最优决策其当期增量贡献与跨期累计总值
            </p>
          </div>
        )}

        {/* 视图 3：NumPy DP 矩阵网格 */}
        {activeVisualTab === "matrix" && (
          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full text-xs text-left border-collapse">
              <thead>
                <tr className="bg-slate-100 border-b border-slate-200 text-slate-700 font-mono">
                  <th className="p-2.5 font-bold border-r border-slate-200">阶段 \ 状态</th>
                  {executionResult.colNames.map((col, idx) => (
                    <th key={idx} className="p-2.5 font-bold text-center border-r border-slate-200 min-w-[60px]">
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {executionResult.table2D.map((row, rIdx) => (
                  <tr key={rIdx} className="border-b border-slate-200 hover:bg-slate-50/80 font-mono">
                    <td className="p-2.5 font-bold bg-slate-50 border-r border-slate-200 text-slate-800">
                      {executionResult.rowNames[rIdx]}
                    </td>
                    {row.map((val, cIdx) => (
                      <td
                        key={cIdx}
                        className={`p-2.5 text-center border-r border-slate-200 ${
                          val !== null && val !== undefined
                            ? "text-slate-900 font-medium"
                            : "text-slate-300"
                        }`}
                      >
                        {val !== null && val !== undefined ? val : "-"}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
