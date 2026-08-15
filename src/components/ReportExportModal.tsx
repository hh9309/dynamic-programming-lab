import React, { useState, useMemo } from "react";
import { DPProblemPreset, DPExecutionResult } from "../types";
import { MathView } from "./MathView";
import {
  X,
  Download,
  Copy,
  Check,
  FileText,
  Printer,
  Code2,
  CheckCircle2,
  Bookmark,
  Layers,
  Table,
  Cpu,
  ArrowRight,
  TrendingUp,
  Activity,
  Compass,
  FileCode,
  Share2,
} from "lucide-react";

interface ReportExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  preset: DPProblemPreset;
  executionResult: DPExecutionResult;
}

export const ReportExportModal: React.FC<ReportExportModalProps> = ({
  isOpen,
  onClose,
  preset,
  executionResult,
}) => {
  const [viewMode, setViewMode] = useState<"document" | "markdown">("document");
  const [copied, setCopied] = useState(false);
  const [copiedHtml, setCopiedHtml] = useState(false);
  const [selectedCodeTab, setSelectedCodeTab] = useState<"iterative2D" | "rolling1D" | "memoizedRecursion" | "numpyVectorized">("iterative2D");

  // 生成标准的 8 大部分 Markdown 实验报告内容
  const markdownContent = useMemo(() => {
    let md = `# 《运筹学与多阶段决策：动态规划实验报告》\n\n`;
    md += `> **案例课题**：${preset.title}\n`;
    md += `> **所属领域**：${preset.badge}\n`;
    md += `> **优化目标**：${preset.objective === "max" ? "极大化 (Maximize)" : "极小化 (Minimize)"}\n`;
    md += `> **全局最优解 $f^*$**：**${executionResult.optimalValue}**\n`;
    md += `> **报告生成时间**：${new Date().toLocaleString("zh-CN")}\n\n`;
    md += `---\n\n`;

    // 第一部分
    md += `## 一、 运筹优化背景与问题形式化 (Problem Formulation)\n\n`;
    md += `### 1.1 实际工程/管理背景\n`;
    md += `${preset.detailedScenario || preset.shortDesc}\n\n`;
    md += `### 1.2 实验参数与输入配置\n`;
    md += `| 参数项 | 参数说明 / 键名 | 实验设定值 |\n`;
    md += `| :--- | :--- | :--- |\n`;
    if (preset.defaultParams) {
      Object.entries(preset.defaultParams).forEach(([k, v]) => {
        md += `| \`${k}\` | ${typeof v === "object" ? JSON.stringify(v) : v} | 默认基准配置 |\n`;
      });
    }
    md += `\n### 1.3 核心求解目标\n`;
    md += `求使系统全过程综合效益达到最优的决策序列 $P^* = (u_1^*, u_2^*, \\dots, u_n^*)$，获得最优指标值 $f^* = ${executionResult.optimalValue}$。\n\n`;

    // 第二部分
    md += `## 二、 动态规划六要素与运筹学数学建模 (Six Elements of DP)\n\n`;
    md += `1. **阶段划分 $k$ ($k=1,2,\\dots,n$)**：\n   ${preset.fourElements.stage}\n`;
    md += `2. **状态变量 $s_k \\in S_k$ (满足无后效性/马尔可夫性)**：\n   ${preset.fourElements.state}\n`;
    md += `3. **决策变量 $u_k \\in D_k(s_k)$ (允许决策集合)**：\n   ${preset.fourElements.decision}\n`;
    md += `4. **状态转移方程 $s_{k+1} = T_k(s_k, u_k)$**：\n   ${preset.fourElements.transition}\n`;
    md += `5. **阶段与过程指标函数**：\n`;
    md += `   - **阶段指标 $v_k(s_k, u_k)$**：${preset.fourElements.stageIndicator || "当期决策带来的即时增量效益或转移代价。"}\n`;
    md += `   - **过程指标 $V_{k,n}(s_k, P_{k,n})$**：${preset.fourElements.processIndicator || "全过程累计收益函数（加法型 $\\sum v_j$、乘法型或极值型）。"}\n`;
    md += `6. **最优指标函数 $f_k(s_k)$**：\n   表示从第 $k$ 阶段状态 $s_k$ 出发，采取最优子策略到达终点所能获得的极致性能指标。\n\n`;

    // 第三部分
    md += `## 三、 贝尔曼动态规划递推方程与最优性原理 (Bellman Principle & Equations)\n\n`;
    md += `### 3.1 动态规划基本递推方程\n`;
    md += `$$${preset.bellmanEquationLatex}$$\n\n`;
    md += `### 3.2 边界与基底条件 (Boundary Conditions)\n`;
    md += `$$${preset.boundaryConditionLatex}$$\n\n`;
    md += `### 3.3 贝尔曼最优性原理严格论证 (Principle of Optimality)\n`;
    md += `${preset.principleOfOptimalityProof || "任何最优策略必具有如下性质：无论初始状态及初始决策如何，对于先前决策所形成的状态而言，余下的诸决策必定构成一最优子策略。"}\n\n`;

    // 第四部分
    md += `## 四、 二维状态转移数值矩阵与计算结果 (2D DP State Matrix)\n\n`;
    md += `二维状态转移矩阵记录了各阶段状态的最优指标值 $f_k(s_k)$，全矩阵规模为 **${executionResult.rowNames.length} 阶段 $\\times$ ${executionResult.colNames.length} 状态**：\n\n`;
    
    // 表头
    md += `| 阶段 \\ 状态 | ` + executionResult.colNames.map(c => c.replace("|", "/")).join(" | ") + ` |\n`;
    md += `| :--- | ` + executionResult.colNames.map(() => ":---:").join(" | ") + ` |\n`;
    // 表体
    executionResult.table2D.forEach((row, rIdx) => {
      const rowName = executionResult.rowNames[rIdx]?.replace("|", "/") || `阶段 ${rIdx}`;
      const rowVals = row.map(v => (v !== null && v !== undefined ? v : "-")).join(" | ");
      md += `| **${rowName}** | ${rowVals} |\n`;
    });
    md += `\n`;

    // 第五部分
    md += `## 五、 最优策略逆向回溯路径与决策序列 (Optimal Policy Backtracking Chain)\n\n`;
    md += `通过对动态规划状态表进行回溯，得到全局最优决策路径如下：\n\n`;
    md += `| 步骤 (Step) | 所属阶段 | 当前状态 $s_k$ | 最优决策 $u_k^*$ | 当期增量 $v_k$ | 累计最优值 $f_k$ |\n`;
    md += `| :---: | :--- | :--- | :--- | :---: | :---: |\n`;
    executionResult.optimalDecisions.forEach((node, idx) => {
      md += `| ${idx + 1} | ${node.stageName} | ${node.stateName || "-"} | **${node.decision}** | ${node.stageReward} | **${node.cumulativeValue}** |\n`;
    });
    md += `\n**最优决策链路径表达**：\n`;
    const chainStr = executionResult.optimalDecisions.map(d => `[${d.stageName}: ${d.decision}]`).join(" ➔ ");
    md += `> ${chainStr}\n\n`;

    // 第六部分
    md += `## 六、 复杂度评估与空间降维滚动数组优化 (Complexity & 1D Compression)\n\n`;
    md += `- **时间复杂度**：\`${preset.spaceOptimization.timeComplexity}\`\n`;
    md += `- **2D 标准空间复杂度**：\`${preset.spaceOptimization.spaceComplexity2D}\`\n`;
    md += `- **1D 滚动数组压缩空间**：\`${preset.spaceOptimization.spaceComplexity1D}\`\n`;
    md += `- **降维遍历方向与机理**：\n  ${preset.spaceOptimization.directionReason}\n\n`;

    // 第七部分
    md += `## 七、 Python / NumPy 工业级工程实现源码 (Production Implementations)\n\n`;
    if (typeof preset.pythonCode === "object" && preset.pythonCode) {
      md += `### 7.1 二维自底向上标准迭代 (2D Tabulation)\n\`\`\`python\n${preset.pythonCode.iterative2D}\n\`\`\`\n\n`;
      md += `### 7.2 一维滚动数组空间压缩 (1D Rolling Array)\n\`\`\`python\n${preset.pythonCode.rolling1D}\n\`\`\`\n\n`;
      md += `### 7.3 自顶向下记忆化搜索递归 (Memoized Recursion)\n\`\`\`python\n${preset.pythonCode.memoizedRecursion}\n\`\`\`\n\n`;
      md += `### 7.4 NumPy 矩阵向量化加速 (NumPy Vectorized)\n\`\`\`python\n${preset.pythonCode.numpyVectorized}\n\`\`\`\n\n`;
    } else {
      md += `\`\`\`python\n${preset.pythonCode}\n\`\`\`\n\n`;
    }

    // 第八部分
    md += `## 八、 实验小结与运筹学思维启示 (Summary & Discussion)\n\n`;
    md += `1. **动态规划的本质**：动态规划并非单纯的算法，而是一种将复杂多阶段决策问题转化为一系列单阶段优化问题的**运筹学分解思维**。\n`;
    md += `2. **无后效性（Markov Property）的关键性**：状态的设计必须完整囊括历史决策对未来决策造成的所有约束与影响。一旦违反无后效性，贝尔曼递推关系将不再成立。\n`;
    md += `3. **时空权衡与工程实践**：在实际大规模工业运筹中，通过滚动数组将空间从 $O(N \\times S)$ 降低至 $O(S)$，能极大减轻内存缓存压力，提升 CPU 缓存命中率。\n`;

    return md;
  }, [preset, executionResult]);

  const handleCopyMarkdown = () => {
    navigator.clipboard.writeText(markdownContent);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadMarkdown = () => {
    const blob = new Blob([markdownContent], { type: "text/markdown;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `OR_DP_Report_${preset.id}_${Date.now()}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadHtml = () => {
    const htmlDoc = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <title>运筹学与动态规划实验报告 - ${preset.title}</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif; line-height: 1.6; color: #1e293b; max-width: 900px; margin: 40px auto; padding: 0 20px; }
    h1 { color: #0f172a; border-bottom: 2px solid #2563eb; padding-bottom: 12px; font-size: 24px; }
    h2 { color: #1e3a8a; border-bottom: 1px solid #e2e8f0; padding-bottom: 6px; margin-top: 28px; font-size: 18px; }
    h3 { color: #334155; font-size: 15px; }
    blockquote { background: #f8fafc; border-left: 4px solid #3b82f6; margin: 0; padding: 12px 16px; color: #475569; }
    table { width: 100%; border-collapse: collapse; margin: 16px 0; font-size: 13px; }
    th, td { border: 1px solid #cbd5e1; padding: 8px 12px; text-align: left; }
    th { background: #f1f5f9; font-weight: 600; }
    pre { background: #0f172a; color: #f8fafc; padding: 14px; border-radius: 8px; overflow-x: auto; font-size: 12px; font-family: Consolas, Monaco, monospace; }
    code { background: #f1f5f9; color: #dc2626; padding: 2px 5px; border-radius: 4px; font-size: 12px; font-family: Consolas, Monaco, monospace; }
    .badge { display: inline-block; background: #dbeafe; color: #1e40af; padding: 2px 8px; border-radius: 12px; font-size: 12px; font-weight: 600; }
  </style>
</head>
<body>
  <h1>运筹学与多阶段决策：动态规划实验报告</h1>
  <blockquote>
    <strong>案例课题</strong>：${preset.title} <span class="badge">${preset.badge}</span><br>
    <strong>优化目标</strong>：${preset.objective === "max" ? "极大化 (Maximize)" : "极小化 (Minimize)"} | <strong>全局最优值</strong>：${executionResult.optimalValue}<br>
    <strong>生成时间</strong>：${new Date().toLocaleString("zh-CN")}
  </blockquote>
  <div style="white-space: pre-wrap; font-family: inherit;">
${markdownContent.replace(/# /g, "").replace(/## /g, "")}
  </div>
</body>
</html>`;

    const blob = new Blob([htmlDoc], { type: "text/html;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `OR_DP_Report_${preset.id}.html`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handlePrint = () => {
    window.print();
  };

  const sectionsList = [
    { id: "sec1", title: "一、 运筹优化背景与问题定义" },
    { id: "sec2", title: "二、 动态规划六要素数学建模" },
    { id: "sec3", title: "三、 贝尔曼递推方程与最优性原理" },
    { id: "sec4", title: "四、 状态转移数值表与计算结果" },
    { id: "sec5", title: "五、 最优决策逆向回溯路径" },
    { id: "sec6", title: "六、 复杂度评估与空间降维优化" },
    { id: "sec7", title: "七、 Python/NumPy 工业级源码" },
    { id: "sec8", title: "八、 实验小结与运筹学讨论" },
  ];

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto animate-fadeIn">
      <div className="bg-white rounded-2xl max-w-5xl w-full h-[90vh] max-h-[900px] flex flex-col shadow-2xl border border-slate-200 overflow-hidden">
        {/* 头部 */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-xs">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-slate-900">
                  全过程实验报告与学术多格式导出
                </h3>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-semibold">
                  8 个完整章节 · 严谨运筹规范
                </span>
              </div>
              <p className="text-xs text-slate-500">
                涵盖问题形式化、六要素建模、贝尔曼反证、数值矩阵、回溯决策链、滚动数组分析与工业源码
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

        {/* 顶部操作工具栏 */}
        <div className="px-6 py-2.5 border-b border-slate-200 flex items-center justify-between bg-white gap-2 flex-wrap shrink-0">
          {/* 视图切换 */}
          <div className="inline-flex rounded-xl p-1 bg-slate-100 border border-slate-200">
            <button
              onClick={() => setViewMode("document")}
              className={`px-3 py-1 text-xs font-semibold rounded-lg transition-all ${
                viewMode === "document"
                  ? "bg-white text-blue-700 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              排版渲染视图 (Formatted)
            </button>
            <button
              onClick={() => setViewMode("markdown")}
              className={`px-3 py-1 text-xs font-semibold rounded-lg transition-all ${
                viewMode === "markdown"
                  ? "bg-white text-blue-700 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Markdown 源码视图 (.md)
            </button>
          </div>

          {/* 导出按钮集合 */}
          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={handleCopyMarkdown}
              className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-xl flex items-center gap-1.5 transition-colors shadow-xs"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  <span className="text-emerald-700 font-semibold">已复制 MD</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-slate-500" />
                  <span>复制 Markdown</span>
                </>
              )}
            </button>

            <button
              onClick={handleDownloadMarkdown}
              className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-xl flex items-center gap-1.5 transition-colors shadow-xs"
            >
              <Download className="w-3.5 h-3.5 text-slate-500" />
              <span>下载 .md</span>
            </button>

            <button
              onClick={handleDownloadHtml}
              className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-xl flex items-center gap-1.5 transition-colors shadow-xs"
            >
              <FileCode className="w-3.5 h-3.5 text-slate-500" />
              <span>导出 .html 单文件</span>
            </button>

            <button
              onClick={handlePrint}
              className="px-3.5 py-1.5 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl flex items-center gap-1.5 transition-colors shadow-xs"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>打印 / PDF 导出</span>
            </button>
          </div>
        </div>

        {/* 报告内容区 */}
        <div className="flex-1 overflow-hidden flex bg-slate-100">
          {/* 左侧章节目录导航 (在排版视图下可见) */}
          {viewMode === "document" && (
            <div className="hidden lg:block w-64 bg-white border-r border-slate-200 p-4 overflow-y-auto shrink-0 space-y-1.5">
              <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2 px-2 flex items-center gap-1">
                <Bookmark className="w-3 h-3 text-blue-600" />
                <span>报告章节目录 (8个部分)</span>
              </div>
              {sectionsList.map((sec, idx) => (
                <button
                  key={sec.id}
                  onClick={() => scrollToSection(sec.id)}
                  className="w-full text-left px-2.5 py-2 rounded-lg text-xs text-slate-600 hover:bg-blue-50 hover:text-blue-700 transition-colors flex items-center gap-2"
                >
                  <span className="w-5 h-5 rounded-full bg-slate-100 text-slate-500 text-[10px] font-bold flex items-center justify-center shrink-0">
                    {idx + 1}
                  </span>
                  <span className="truncate">{sec.title.split(" ")[1]}</span>
                </button>
              ))}
            </div>
          )}

          {/* 右侧主视窗 */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6 print:p-0">
            {viewMode === "markdown" ? (
              <div className="bg-slate-950 text-slate-200 p-6 rounded-2xl font-mono text-xs overflow-x-auto leading-relaxed border border-slate-800 shadow-xs">
                <pre className="whitespace-pre-wrap">{markdownContent}</pre>
              </div>
            ) : (
              <div className="max-w-4xl mx-auto space-y-8 bg-white p-8 sm:p-10 rounded-2xl border border-slate-200 shadow-xs text-slate-800 text-sm leading-relaxed">
                {/* 报告封面标题横幅 */}
                <div className="border-b-2 border-slate-900 pb-6 space-y-3">
                  <div className="inline-block px-2.5 py-0.5 bg-blue-100 text-blue-800 rounded-full text-xs font-semibold font-mono">
                    运筹学与系统工程实验报告
                  </div>
                  <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                    {preset.title}：多阶段动态规划建模与求解报告
                  </h1>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 text-xs text-slate-600">
                    <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                      <span className="text-slate-400 block">应用领域</span>
                      <span className="font-bold text-slate-800">{preset.badge}</span>
                    </div>
                    <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                      <span className="text-slate-400 block">优化目标</span>
                      <span className="font-bold text-slate-800">
                        {preset.objective === "max" ? "极大化 (Maximize)" : "极小化 (Minimize)"}
                      </span>
                    </div>
                    <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                      <span className="text-slate-400 block">全局最优解 f*</span>
                      <span className="font-bold text-blue-600 font-mono text-sm">
                        {executionResult.optimalValue}
                      </span>
                    </div>
                    <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                      <span className="text-slate-400 block">回溯阶段步数</span>
                      <span className="font-bold text-emerald-600 font-mono text-sm">
                        {executionResult.optimalDecisions.length} 步
                      </span>
                    </div>
                  </div>
                </div>

                {/* 第一部分：运筹优化背景与问题定义 */}
                <section id="sec1" className="space-y-3">
                  <div className="flex items-center gap-2 text-blue-800 font-bold text-base border-b border-slate-200 pb-2">
                    <span className="w-6 h-6 rounded-lg bg-blue-600 text-white flex items-center justify-center text-xs">
                      1
                    </span>
                    <h3>一、 运筹优化背景与问题定义 (Problem Formulation)</h3>
                  </div>
                  <div className="space-y-3 text-slate-700 text-xs">
                    <div className="p-4 bg-slate-50 rounded-xl border border-slate-200/80 leading-relaxed">
                      <h4 className="font-bold text-slate-900 mb-1.5">1.1 实际工程与运筹背景</h4>
                      <p>{preset.detailedScenario || preset.shortDesc}</p>
                    </div>

                    <div className="space-y-2">
                      <h4 className="font-bold text-slate-900">1.2 实验基准输入参数表</h4>
                      <div className="overflow-x-auto rounded-xl border border-slate-200">
                        <table className="w-full text-xs text-left border-collapse font-mono">
                          <thead className="bg-slate-100 border-b border-slate-200 text-slate-700">
                            <tr>
                              <th className="p-2.5 border-r border-slate-200">参数键名 (Key)</th>
                              <th className="p-2.5 border-r border-slate-200">实验设定值</th>
                              <th className="p-2.5">参数属性说明</th>
                            </tr>
                          </thead>
                          <tbody>
                            {preset.defaultParams &&
                              Object.entries(preset.defaultParams).map(([k, v], idx) => (
                                <tr key={idx} className="border-b border-slate-200 hover:bg-slate-50">
                                  <td className="p-2.5 font-bold text-blue-700 border-r border-slate-200">
                                    {k}
                                  </td>
                                  <td className="p-2.5 text-slate-900 border-r border-slate-200">
                                    {typeof v === "object" ? JSON.stringify(v) : String(v)}
                                  </td>
                                  <td className="p-2.5 text-slate-500 font-sans">
                                    {preset.paramSchema?.find((p) => p.key === k)?.label || "系统基准参数"}
                                  </td>
                                </tr>
                              ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                </section>

                {/* 第二部分：动态规划六要素数学建模 */}
                <section id="sec2" className="space-y-3">
                  <div className="flex items-center gap-2 text-blue-800 font-bold text-base border-b border-slate-200 pb-2">
                    <span className="w-6 h-6 rounded-lg bg-blue-600 text-white flex items-center justify-center text-xs">
                      2
                    </span>
                    <h3>二、 动态规划六要素与运筹学数学建模 (Six Elements)</h3>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                    <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
                      <div className="font-bold text-blue-700 flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-blue-600"></span>
                        <span>1. 阶段划分 (Stage k)</span>
                      </div>
                      <p className="text-slate-600">{preset.fourElements.stage}</p>
                    </div>

                    <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
                      <div className="font-bold text-emerald-700 flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-emerald-600"></span>
                        <span>2. 状态变量 (State s_k)</span>
                      </div>
                      <p className="text-slate-600">{preset.fourElements.state}</p>
                    </div>

                    <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
                      <div className="font-bold text-purple-700 flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-purple-600"></span>
                        <span>3. 决策变量 (Decision u_k)</span>
                      </div>
                      <p className="text-slate-600">{preset.fourElements.decision}</p>
                    </div>

                    <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
                      <div className="font-bold text-amber-700 flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-amber-600"></span>
                        <span>4. 状态转移方程 (Transition)</span>
                      </div>
                      <p className="text-slate-600">{preset.fourElements.transition}</p>
                    </div>

                    <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-1 md:col-span-2">
                      <div className="font-bold text-indigo-700 flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-indigo-600"></span>
                        <span>5. 阶段与过程指标函数 (Performance Index Functions)</span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-1">
                        <div className="p-2 bg-white rounded-lg border border-slate-100">
                          <span className="font-bold text-slate-700 block mb-0.5">阶段指标 v_k(s_k, u_k):</span>
                          <span className="text-slate-600">{preset.fourElements.stageIndicator || "当期即时增量效益或转移代价。"}</span>
                        </div>
                        <div className="p-2 bg-white rounded-lg border border-slate-100">
                          <span className="font-bold text-slate-700 block mb-0.5">过程效益指标 V_{`{k,n}`}:</span>
                          <span className="text-slate-600">{preset.fourElements.processIndicator || "全过程累计收益函数。"}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </section>

                {/* 第三部分：贝尔曼递推方程与最优性原理 */}
                <section id="sec3" className="space-y-3">
                  <div className="flex items-center gap-2 text-blue-800 font-bold text-base border-b border-slate-200 pb-2">
                    <span className="w-6 h-6 rounded-lg bg-blue-600 text-white flex items-center justify-center text-xs">
                      3
                    </span>
                    <h3>三、 贝尔曼递推方程与最优性原理 (Bellman Principle & Equations)</h3>
                  </div>

                  <div className="space-y-3 text-xs">
                    <div className="p-4 bg-slate-900 text-slate-100 rounded-xl space-y-2 border border-slate-800">
                      <div className="text-[11px] text-slate-400 font-mono flex items-center justify-between">
                        <span>动态规划基本递推算式 (Recurrence Equation)</span>
                        <span className="text-blue-400">LaTeX / MathForm</span>
                      </div>
                      <div className="py-2 text-sm text-center overflow-x-auto">
                        <MathView math={preset.bellmanEquationLatex} block />
                      </div>
                    </div>

                    <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-1.5">
                      <div className="font-bold text-slate-800">边界基底条件 (Boundary Condition):</div>
                      <div className="py-1 text-center font-mono">
                        <MathView math={preset.boundaryConditionLatex} />
                      </div>
                    </div>

                    <div className="p-4 bg-blue-50/70 border border-blue-100 rounded-xl space-y-1.5 text-blue-950">
                      <div className="font-bold flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4 text-blue-600" />
                        <span>贝尔曼最优性原理严谨反证论述:</span>
                      </div>
                      <p className="leading-relaxed text-blue-900">
                        {preset.principleOfOptimalityProof ||
                          "任何最优策略必具有如下性质：无论初始状态及初始决策如何，对于先前决策所形成的状态而言，余下的诸决策必定构成一最优子策略。"}
                      </p>
                    </div>
                  </div>
                </section>

                {/* 第四部分：状态转移数值表与计算结果 */}
                <section id="sec4" className="space-y-3">
                  <div className="flex items-center gap-2 text-blue-800 font-bold text-base border-b border-slate-200 pb-2">
                    <span className="w-6 h-6 rounded-lg bg-blue-600 text-white flex items-center justify-center text-xs">
                      4
                    </span>
                    <h3>四、 状态转移数值矩阵与计算结果 (2D DP State Matrix)</h3>
                  </div>

                  <div className="space-y-2 text-xs">
                    <p className="text-slate-600">
                      二维状态转移数值矩阵完整展现了各阶段状态的最优指标函数值 $f_k(s_k)$：
                    </p>

                    <div className="overflow-x-auto rounded-xl border border-slate-200 shadow-xs">
                      <table className="w-full text-xs text-left border-collapse font-mono">
                        <thead className="bg-slate-100 border-b border-slate-200 text-slate-700">
                          <tr>
                            <th className="p-2.5 font-bold border-r border-slate-200 bg-slate-200/60">
                              阶段 \ 状态
                            </th>
                            {executionResult.colNames.map((col, idx) => (
                              <th key={idx} className="p-2.5 font-bold text-center border-r border-slate-200">
                                {col}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {executionResult.table2D.map((row, rIdx) => (
                            <tr key={rIdx} className="border-b border-slate-200 hover:bg-slate-50">
                              <td className="p-2.5 font-bold bg-slate-50 border-r border-slate-200 text-slate-900">
                                {executionResult.rowNames[rIdx]}
                              </td>
                              {row.map((val, cIdx) => (
                                <td
                                  key={cIdx}
                                  className={`p-2.5 text-center border-r border-slate-200 ${
                                    val !== null && val !== undefined
                                      ? "text-slate-900 font-semibold"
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
                  </div>
                </section>

                {/* 第五部分：最优策略逆向回溯路径 */}
                <section id="sec5" className="space-y-3">
                  <div className="flex items-center gap-2 text-blue-800 font-bold text-base border-b border-slate-200 pb-2">
                    <span className="w-6 h-6 rounded-lg bg-blue-600 text-white flex items-center justify-center text-xs">
                      5
                    </span>
                    <h3>五、 最优策略逆向回溯路径与决策序列 (Optimal Policy Backtracking Chain)</h3>
                  </div>

                  <div className="space-y-3 text-xs">
                    <div className="overflow-x-auto rounded-xl border border-slate-200">
                      <table className="w-full text-xs text-left border-collapse">
                        <thead className="bg-slate-100 border-b border-slate-200 text-slate-700 font-mono">
                          <tr>
                            <th className="p-2.5 text-center border-r border-slate-200">序号</th>
                            <th className="p-2.5 border-r border-slate-200">所属阶段</th>
                            <th className="p-2.5 border-r border-slate-200">当前状态 s_k</th>
                            <th className="p-2.5 border-r border-slate-200">采取的最优决策 u_k*</th>
                            <th className="p-2.5 text-center border-r border-slate-200">当期增量 v_k</th>
                            <th className="p-2.5 text-center font-bold text-blue-700">累计最优值 f_k</th>
                          </tr>
                        </thead>
                        <tbody>
                          {executionResult.optimalDecisions.map((node, idx) => (
                            <tr key={idx} className="border-b border-slate-200 hover:bg-slate-50 font-mono">
                              <td className="p-2.5 text-center font-bold text-slate-400 border-r border-slate-200">
                                {idx + 1}
                              </td>
                              <td className="p-2.5 font-semibold text-slate-800 border-r border-slate-200 font-sans">
                                {node.stageName}
                              </td>
                              <td className="p-2.5 text-slate-600 border-r border-slate-200">
                                {node.stateName || "-"}
                              </td>
                              <td className="p-2.5 font-bold text-emerald-700 border-r border-slate-200 font-sans">
                                {node.decision}
                              </td>
                              <td className="p-2.5 text-center text-slate-700 border-r border-slate-200">
                                {node.stageReward}
                              </td>
                              <td className="p-2.5 text-center font-bold text-blue-600">
                                {node.cumulativeValue}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    <div className="p-3.5 bg-slate-900 text-slate-200 rounded-xl flex items-center gap-2 overflow-x-auto text-xs font-mono">
                      <span className="text-emerald-400 font-bold shrink-0">最优决策路径:</span>
                      <div className="flex items-center gap-1.5 shrink-0">
                        {executionResult.optimalDecisions.map((d, i) => (
                          <React.Fragment key={i}>
                            <span className="px-2 py-1 bg-slate-800 rounded border border-slate-700 text-blue-300">
                              {d.stageName}: {d.decision}
                            </span>
                            {i < executionResult.optimalDecisions.length - 1 && (
                              <ArrowRight className="w-3.5 h-3.5 text-slate-500" />
                            )}
                          </React.Fragment>
                        ))}
                      </div>
                    </div>
                  </div>
                </section>

                {/* 第六部分：复杂度评估与空间降维优化 */}
                <section id="sec6" className="space-y-3">
                  <div className="flex items-center gap-2 text-blue-800 font-bold text-base border-b border-slate-200 pb-2">
                    <span className="w-6 h-6 rounded-lg bg-blue-600 text-white flex items-center justify-center text-xs">
                      6
                    </span>
                    <h3>六、 复杂度评估与空间降维滚动数组优化 (Complexity & Space Optimization)</h3>
                  </div>

                  <div className="space-y-3 text-xs">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 font-mono">
                      <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                        <span className="text-slate-400 block text-[11px]">时间复杂度</span>
                        <span className="font-bold text-blue-700 text-sm">
                          {preset.spaceOptimization.timeComplexity}
                        </span>
                      </div>
                      <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                        <span className="text-slate-400 block text-[11px]">2D 标准空间复杂度</span>
                        <span className="font-bold text-slate-800 text-sm">
                          {preset.spaceOptimization.spaceComplexity2D}
                        </span>
                      </div>
                      <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                        <span className="text-slate-400 block text-[11px]">1D 压缩空间复杂度</span>
                        <span className="font-bold text-emerald-700 text-sm">
                          {preset.spaceOptimization.spaceComplexity1D}
                        </span>
                      </div>
                    </div>

                    <div className="p-4 bg-emerald-50/70 border border-emerald-100 rounded-xl space-y-1.5 text-emerald-950">
                      <div className="font-bold flex items-center gap-1.5">
                        <TrendingUp className="w-4 h-4 text-emerald-600" />
                        <span>降维空间遍历方向机理 (1D Rolling Array Rationale):</span>
                      </div>
                      <p className="leading-relaxed text-emerald-900">
                        {preset.spaceOptimization.directionReason}
                      </p>
                    </div>
                  </div>
                </section>

                {/* 第七部分：Python/NumPy 工业级源码 */}
                <section id="sec7" className="space-y-3">
                  <div className="flex items-center gap-2 text-blue-800 font-bold text-base border-b border-slate-200 pb-2">
                    <span className="w-6 h-6 rounded-lg bg-blue-600 text-white flex items-center justify-center text-xs">
                      7
                    </span>
                    <h3>七、 Python / NumPy 工业级源码 (Production Code)</h3>
                  </div>

                  <div className="space-y-3">
                    {/* 代码模式切换 */}
                    <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
                      {[
                        { key: "iterative2D", label: "2D 标准迭代" },
                        { key: "rolling1D", label: "1D 空间压缩" },
                        { key: "memoizedRecursion", label: "记忆化递归" },
                        { key: "numpyVectorized", label: "NumPy 向量化" },
                      ].map((t) => (
                        <button
                          key={t.key}
                          onClick={() => setSelectedCodeTab(t.key as any)}
                          className={`px-3 py-1.5 rounded-lg font-medium transition-all ${
                            selectedCodeTab === t.key
                              ? "bg-slate-900 text-white shadow-xs"
                              : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                          }`}
                        >
                          {t.label}
                        </button>
                      ))}
                    </div>

                    <div className="bg-slate-950 text-slate-200 p-4 rounded-xl font-mono text-xs overflow-x-auto border border-slate-800 shadow-xs max-h-72">
                      <pre>
                        <code>
                          {typeof preset.pythonCode === "object"
                            ? preset.pythonCode[selectedCodeTab] || preset.pythonCode.iterative2D
                            : preset.pythonCode}
                        </code>
                      </pre>
                    </div>
                  </div>
                </section>

                {/* 第八部分：实验小结与运筹学讨论 */}
                <section id="sec8" className="space-y-3">
                  <div className="flex items-center gap-2 text-blue-800 font-bold text-base border-b border-slate-200 pb-2">
                    <span className="w-6 h-6 rounded-lg bg-blue-600 text-white flex items-center justify-center text-xs">
                      8
                    </span>
                    <h3>八、 实验小结与运筹学讨论 (Summary & Discussion)</h3>
                  </div>

                  <div className="space-y-2.5 text-xs text-slate-700">
                    <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
                      <div className="font-bold text-slate-900">1. 动态规划运筹学思想精髓：</div>
                      <p className="text-slate-600 leading-relaxed">
                        动态规划打破了传统“贪心只顾眼前”与“穷举计算爆炸”的二元困境，通过引入无后效性的状态空间与贝尔曼递推方程，实现“空间换时间”的严格多阶段全局最优化。
                      </p>
                    </div>

                    <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
                      <div className="font-bold text-slate-900">2. 状态定义与维度灾难（Curse of Dimensionality）：</div>
                      <p className="text-slate-600 leading-relaxed">
                        状态变量的定义决定了算法的复杂度上限。实际应用中若状态变量过多（如超过 3 维），必须结合近似动态规划（ADP）、强化学习（RL）或状态离散化方法进行降维处理。
                      </p>
                    </div>

                    <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
                      <div className="font-bold text-slate-900">3. 现代工业与大模型辅助建模前景：</div>
                      <p className="text-slate-600 leading-relaxed">
                        利用大语言模型（如 Gemini / DeepSeek）辅助分析复杂实际业务中的阶段划分与状态转移边界，能够大幅降低建模试错成本，与现代高精度数学求解器形成强大互补。
                      </p>
                    </div>
                  </div>
                </section>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
