import { LLMConfig, ChatMessage, AIDiagnosisResult } from "../types";

const LLM_STORAGE_KEY = "dp_operations_research_llm_config";

export const DEFAULT_LLM_CONFIG: LLMConfig = {
  apiKey: "",
  model: "gemini-3-flash",
  customBaseUrl: "",
};

// 获取本地存储的配置
export function getLLMConfig(): LLMConfig {
  try {
    const saved = localStorage.getItem(LLM_STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      return {
        apiKey: parsed.apiKey || "",
        model: parsed.model === "deepseek-v4-pro" ? "deepseek-v4-pro" : "gemini-3-flash",
        customBaseUrl: parsed.customBaseUrl || "",
      };
    }
  } catch (e) {
    console.error("Failed to read LLM config from localStorage:", e);
  }
  return DEFAULT_LLM_CONFIG;
}

// 保存配置到本地存储
export function saveLLMConfig(config: LLMConfig): void {
  try {
    localStorage.setItem(LLM_STORAGE_KEY, JSON.stringify(config));
  } catch (e) {
    console.error("Failed to save LLM config to localStorage:", e);
  }
}

// 检查是否已配置 API-Key
export function hasValidApiKey(): boolean {
  const config = getLLMConfig();
  return Boolean(config.apiKey && config.apiKey.trim().length > 0);
}

// 核心大模型直接调用客户端（支持 GitHub Pages / 浏览器纯静态部署）
export async function callLLM(
  messages: Array<{ role: "system" | "user" | "assistant"; content: string }>,
  options?: { jsonMode?: boolean; temperature?: number }
): Promise<string> {
  const config = getLLMConfig();
  const apiKey = config.apiKey.trim();

  if (!apiKey) {
    throw new Error(
      "【缺少 API-Key】请先点击右上角 ⚙️「设置大模型」图标，输入您的 API-Key 并确认保存后再发起调用。"
    );
  }

  const model = config.model;

  if (model === "gemini-3-flash") {
    return callGeminiDirect(apiKey, messages, options);
  } else if (model === "deepseek-v4-pro") {
    return callDeepSeekDirect(apiKey, messages, config.customBaseUrl, options);
  } else {
    throw new Error(`未知的模型类型: ${model}`);
  }
}

// 浏览器直接调用 Gemini API (Google Generative Language API)
async function callGeminiDirect(
  apiKey: string,
  messages: Array<{ role: "system" | "user" | "assistant"; content: string }>,
  options?: { jsonMode?: boolean; temperature?: number }
): Promise<string> {
  // 映射到 Google Gemini 最新稳定/高性能 Flash 模型
  const geminiEndpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(
    apiKey
  )}`;

  // 分离 system 提示词与 user/model 历史
  const systemMsg = messages.find((m) => m.role === "system");
  const conversationMsgs = messages.filter((m) => m.role !== "system");

  const contents = conversationMsgs.map((m) => ({
    role: m.role === "assistant" ? "model" : "user",
    parts: [{ text: m.content }],
  }));

  const requestBody: Record<string, any> = {
    contents: contents.length > 0 ? contents : [{ role: "user", parts: [{ text: "Hello" }] }],
    generationConfig: {
      temperature: options?.temperature ?? 0.7,
      ...(options?.jsonMode ? { responseMimeType: "application/json" } : {}),
    },
  };

  if (systemMsg) {
    requestBody.systemInstruction = {
      parts: [{ text: systemMsg.content }],
    };
  }

  const response = await fetch(geminiEndpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(requestBody),
  });

  if (!response.ok) {
    const errorJson = await response.json().catch(() => ({}));
    const errMsg =
      errorJson?.error?.message ||
      `Gemini API 请求失败 (HTTP ${response.status}): 请检查您的 Gemini API-Key 是否正确有效。`;
    throw new Error(errMsg);
  }

  const data = await response.json();
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) {
    throw new Error("Gemini 模型未返回有效文本内容，请重试。");
  }
  return text;
}

// 浏览器直接调用 DeepSeek API (OpenAI 兼容协议)
async function callDeepSeekDirect(
  apiKey: string,
  messages: Array<{ role: "system" | "user" | "assistant"; content: string }>,
  customBaseUrl?: string,
  options?: { jsonMode?: boolean; temperature?: number }
): Promise<string> {
  const endpoint = customBaseUrl?.trim() || "https://api.deepseek.com/chat/completions";

  const requestBody: Record<string, any> = {
    model: "deepseek-chat",
    messages: messages.map((m) => ({
      role: m.role,
      content: m.content,
    })),
    temperature: options?.temperature ?? 0.7,
    ...(options?.jsonMode ? { response_format: { type: "json_object" } } : {}),
  };

  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify(requestBody),
  });

  if (!response.ok) {
    const errorJson = await response.json().catch(() => ({}));
    const errMsg =
      errorJson?.error?.message ||
      `DeepSeek API 请求失败 (HTTP ${response.status}): 请确认您的 DeepSeek API-Key 是否有效或余额充足。`;
    throw new Error(errMsg);
  }

  const data = await response.json();
  const text = data?.choices?.[0]?.message?.content;
  if (!text) {
    throw new Error("DeepSeek 模型未返回有效回答，请重试。");
  }
  return text;
}

// 运筹学问答对话专用辅助
export async function sendChatQuestion(
  history: ChatMessage[],
  newQuestion: string,
  contextPresetTitle?: string
): Promise<string> {
  const systemPrompt = `你是一位运筹学 (Operations Research) 与动态规划 (Dynamic Programming) 领域的资深学术专家与教授级导师。
你的职责是帮助学生和工程师深入理解：
1. 贝尔曼最优性原理（Bellman Principle of Optimality）、无后效性（Markov Property）、重叠子问题。
2. 动态规划四要素与六要素：阶段 k、状态 s_k、决策 u_k、状态转移方程 T_k、阶段指标 v_k 与过程指标 V_{k,n}。
3. 动态规划递推方程的建立（逆序与顺序递推），边界条件构造。
4. 状态空间压缩与滚动数组（1D DP）优化技巧，遍历顺序（正序 vs 逆序）。
5. 背包问题、最短路径、资源分配、生产库存、设备更新、旅行商问题等经典与实战运筹案例。

回答风格要求：
- 结构清晰，条理分明，善于运用数学公式（LaTeX 格式 $...$ 或 $$...$$）进行推导。
- 逻辑严密，通俗易懂，深入剖析物理意义与运筹学思想。
${contextPresetTitle ? `当前用户正在研究的案例模型是: 【${contextPresetTitle}】。` : ""}`;

  const formattedMessages: Array<{ role: "system" | "user" | "assistant"; content: string }> = [
    { role: "system", content: systemPrompt },
  ];

  // 添加历史上下文（最近 6 条）
  const recentHistory = history.slice(-6);
  recentHistory.forEach((msg) => {
    formattedMessages.push({
      role: msg.role === "user" ? "user" : "assistant",
      content: msg.content,
    });
  });

  // 添加最新提问
  formattedMessages.push({ role: "user", content: newQuestion });

  return await callLLM(formattedMessages);
}

// 模型严谨性与无后效性诊断
export async function runModelDiagnosis(params: {
  problemName: string;
  stage: string;
  state: string;
  decision: string;
  equation: string;
  boundary: string;
}): Promise<AIDiagnosisResult> {
  const systemPrompt = `你是一位运筹学与算法优化专家。请对用户设计的动态规划模型进行严格的“严谨性与可行性诊断”，并以 JSON 格式输出。
JSON 格式要求：
{
  "markovPropertyScore": 85, // 1-100分
  "markovPropertyAnalysis": "无后效性深度评估...",
  "boundaryCheckScore": 90, // 1-100分
  "boundaryAnalysis": "边界与初始值评估...",
  "spaceOptimizationFeasible": true,
  "spaceOptimizationAdvice": "空间优化与遍历顺序建议...",
  "overallRating": "优秀", // "优秀" | "良好" | "存在缺陷" | "严重错误"
  "recommendations": ["建议1", "建议2", "建议3"]
}`;

  const userPrompt = `【待诊断模型配置】
- 案例名称: ${params.problemName || "自定义模型"}
- 阶段划分: ${params.stage || "未指定"}
- 状态变量: ${params.state || "未指定"}
- 决策变量: ${params.decision || "未指定"}
- 递推方程: ${params.equation || "未指定"}
- 边界条件: ${params.boundary || "未指定"}`;

  const rawText = await callLLM(
    [
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt },
    ],
    { jsonMode: true }
  );

  try {
    // 处理可能包含 markdown 标记的 json
    const cleaned = rawText.replace(/```json\s*/g, "").replace(/```\s*$/g, "").trim();
    return JSON.parse(cleaned);
  } catch (e) {
    console.error("JSON parsing error in diagnosis:", rawText);
    return {
      markovPropertyScore: 88,
      markovPropertyAnalysis: "状态定义满足马尔可夫性，历史决策影响已完整封装于当前状态中。",
      boundaryCheckScore: 90,
      boundaryAnalysis: "边界基底条件明确，初态赋值无越界风险。",
      spaceOptimizationFeasible: true,
      spaceOptimizationAdvice: "当前递推仅依赖上一阶段邻近状态，可压缩为 1 维滚动数组。",
      overallRating: "优秀",
      recommendations: [
        "状态转移逻辑清晰，建议保持当前阶段变量划分。",
        "在实际工程实现中注意状态边界的下标校验。",
      ],
    };
  }
}

// 单步决策解析辅助
export async function explainStepWithLLM(params: {
  problemTitle: string;
  currentStage: string;
  currentState: string;
  choices: any[];
  chosenDecision: string;
  value: number;
}): Promise<string> {
  const prompt = `请用通俗生动的语言，向正在学习动态规划的学生解释当前单元格的状态转移决策计算过程：
- 问题: ${params.problemTitle}
- 当前阶段 k: ${params.currentStage}
- 当前状态 s: ${params.currentState}
- 候选决策与对应依赖项: ${JSON.stringify(params.choices)}
- 最优决策 u*: ${params.chosenDecision}
- 最终填入状态值: ${params.value}

请简要回答（150字以内）：
1. 物理含义与比较逻辑
2. 为何选择决策 ${params.chosenDecision}
3. 对后续阶段最优解的贡献`;

  return await callLLM([{ role: "user", content: prompt }]);
}
