import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "10mb" }));

// Server-side Gemini client
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

// API Routes
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", service: "Dynamic Programming Lab API" });
});

// AI 方程推导与四要素提炼接口
app.post("/api/ai/derive-equation", async (req, res) => {
  try {
    const { problemDescription } = req.body;
    if (!problemDescription) {
      return res.status(400).json({ error: "请提供问题描述或决策场景" });
    }

    const prompt = `你是一位运筹学与算法领域的资深教授。请针对以下实际决策场景或算法问题，进行多阶段决策过程建模，严格提炼“四要素”和“贝尔曼基本方程”。
场景描述：
"""
${problemDescription}
"""

请以标准的 JSON 格式返回分析结果，字段必须包含：
- problemTitle: 问题名称（简短精炼）
- stageDefinition: 阶段 k 的明确物理定义（如：第 k 件物品、第 k 个周期、第 k 个城市阶段）
- stateDefinition: 状态 s_k 的定义（说明其如何满足“无后效性”）
- decisionDefinition: 决策 u_k(s_k) 的定义及其允许集合 D_k(s_k)
- transitionEquation: 状态转移方程 s_{k+1} = T_k(s_k, u_k) 的数学表达式（LaTeX格式）与物理含义
- bellmanEquation: 贝尔曼最优值递推基本方程（LaTeX格式）
- boundaryConditions: 边界条件与初始值（如 f_0(s) = 0 或 f_N(s) = 0）
- optimalSubstructureExplanation: 最优性原理（Principle of Optimality）与最优子结构阐述
- spaceComplexity: 原始状态空间与优化后空间复杂度（如 2D -> 1D 滚动数组）
- pythonSnippet: 核心 Python NumPy / DP 迭代实现代码
- pedagogicalTips: 教学与推导易错点提示（1-2条）`;

    const response = await ai.models.generateContent({
      model: "gemini-3.7-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            problemTitle: { type: Type.STRING },
            stageDefinition: { type: Type.STRING },
            stateDefinition: { type: Type.STRING },
            decisionDefinition: { type: Type.STRING },
            transitionEquation: { type: Type.STRING },
            bellmanEquation: { type: Type.STRING },
            boundaryConditions: { type: Type.STRING },
            optimalSubstructureExplanation: { type: Type.STRING },
            spaceComplexity: { type: Type.STRING },
            pythonSnippet: { type: Type.STRING },
            pedagogicalTips: { type: Type.STRING },
          },
          required: [
            "problemTitle",
            "stageDefinition",
            "stateDefinition",
            "decisionDefinition",
            "transitionEquation",
            "bellmanEquation",
            "boundaryConditions",
            "optimalSubstructureExplanation",
            "spaceComplexity",
            "pythonSnippet",
          ],
        },
      },
    });

    const resultText = response.text;
    if (!resultText) {
      throw new Error("模型未返回有效文本");
    }

    const data = JSON.parse(resultText);
    res.json({ success: true, data });
  } catch (error: any) {
    console.error("AI Derive Equation Error:", error);
    res.status(500).json({
      error: "推导方程时发生错误: " + (error.message || "未知错误"),
    });
  }
});

// AI 诊断引擎：无后效性、边界条件、降维与重构诊断
app.post("/api/ai/diagnose", async (req, res) => {
  try {
    const { problemName, stage, state, decision, equation, boundary } = req.body;

    const prompt = `你是一位运筹学与算法优化专家。请对用户设计的动态规划模型进行严格的“严谨性与可行性诊断”：
【当前模型配置】
- 案例名称: ${problemName || "自定义模型"}
- 阶段定义: ${stage || "未指定"}
- 状态定义: ${state || "未指定"}
- 决策定义: ${decision || "未指定"}
- 状态转移/贝尔曼方程: ${equation || "未指定"}
- 边界条件: ${boundary || "未指定"}

请进行全方位诊断并返回 JSON 格式：
1. markovPropertyScore (1-100): 无后效性检验得分
2. markovPropertyAnalysis: 无后效性深度评估（是否有未来决策反噬过去、状态是否完整包含历史决策影响）
3. boundaryCheckScore (1-100): 边界条件完整性得分
4. boundaryAnalysis: 边界与初始值评估（是否存在越界、未初始化或空状态处理漏洞）
5. spaceOptimizationFeasible: 是否支持空间压缩（滚动数组/降维）(boolean)
6. spaceOptimizationAdvice: 空间优化与遍历顺序建议（例如：若从 2D 压至 1D，内层循环正序还是逆序及原因）
7. overallRating: 评级 ("优秀" | "良好" | "存在缺陷" | "严重错误")
8. recommendations: 具体的 2-4 条重构与修改建议列表 (array of strings)`;

    const response = await ai.models.generateContent({
      model: "gemini-3.7-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            markovPropertyScore: { type: Type.NUMBER },
            markovPropertyAnalysis: { type: Type.STRING },
            boundaryCheckScore: { type: Type.NUMBER },
            boundaryAnalysis: { type: Type.STRING },
            spaceOptimizationFeasible: { type: Type.BOOLEAN },
            spaceOptimizationAdvice: { type: Type.STRING },
            overallRating: { type: Type.STRING },
            recommendations: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
          },
          required: [
            "markovPropertyScore",
            "markovPropertyAnalysis",
            "boundaryCheckScore",
            "boundaryAnalysis",
            "spaceOptimizationFeasible",
            "spaceOptimizationAdvice",
            "overallRating",
            "recommendations",
          ],
        },
      },
    });

    const resultText = response.text;
    if (!resultText) {
      throw new Error("模型未返回有效文本");
    }

    const data = JSON.parse(resultText);
    res.json({ success: true, data });
  } catch (error: any) {
    console.error("AI Diagnose Error:", error);
    res.status(500).json({
      error: "执行诊断时发生错误: " + (error.message || "未知错误"),
    });
  }
});

// AI 单步决策推导演示解释
app.post("/api/ai/explain-step", async (req, res) => {
  try {
    const { problemTitle, currentStage, currentState, choices, chosenDecision, value } = req.body;
    const prompt = `请用通俗生动的语言，向正在学习动态规划的学生解释当前单元格的状态转移决策计算过程：
- 问题: ${problemTitle}
- 当前阶段 k: ${currentStage}
- 当前状态 s: ${currentState}
- 候选决策与对应值: ${JSON.stringify(choices)}
- 最优决策 u*: ${chosenDecision}
- 最终填入状态值: ${value}

请简要回答（100-200字以内）：
1. 为什么比较这些候选值（物理含义）？
2. 最终为何选择决策 ${chosenDecision}？
3. 这个值对后续阶段/总收益有何贡献？`;

    const response = await ai.models.generateContent({
      model: "gemini-3.7-flash",
      contents: prompt,
    });

    res.json({ success: true, explanation: response.text });
  } catch (error: any) {
    console.error("AI Step Explain Error:", error);
    res.status(500).json({
      error: "解释单步时发生错误: " + (error.message || "未知错误"),
    });
  }
});

// Vite & Static file handling
async function start() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server is running at http://0.0.0.0:${PORT}`);
  });
}

start();
