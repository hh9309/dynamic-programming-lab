var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// server.ts
var import_express = __toESM(require("express"), 1);
var import_path = __toESM(require("path"), 1);
var import_vite = require("vite");
var import_genai = require("@google/genai");
var app = (0, import_express.default)();
var PORT = 3e3;
app.use(import_express.default.json({ limit: "10mb" }));
var ai = new import_genai.GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build"
    }
  }
});
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", service: "Dynamic Programming Lab API" });
});
app.post("/api/ai/derive-equation", async (req, res) => {
  try {
    const { problemDescription } = req.body;
    if (!problemDescription) {
      return res.status(400).json({ error: "\u8BF7\u63D0\u4F9B\u95EE\u9898\u63CF\u8FF0\u6216\u51B3\u7B56\u573A\u666F" });
    }
    const prompt = `\u4F60\u662F\u4E00\u4F4D\u8FD0\u7B79\u5B66\u4E0E\u7B97\u6CD5\u9886\u57DF\u7684\u8D44\u6DF1\u6559\u6388\u3002\u8BF7\u9488\u5BF9\u4EE5\u4E0B\u5B9E\u9645\u51B3\u7B56\u573A\u666F\u6216\u7B97\u6CD5\u95EE\u9898\uFF0C\u8FDB\u884C\u591A\u9636\u6BB5\u51B3\u7B56\u8FC7\u7A0B\u5EFA\u6A21\uFF0C\u4E25\u683C\u63D0\u70BC\u201C\u56DB\u8981\u7D20\u201D\u548C\u201C\u8D1D\u5C14\u66FC\u57FA\u672C\u65B9\u7A0B\u201D\u3002
\u573A\u666F\u63CF\u8FF0\uFF1A
"""
${problemDescription}
"""

\u8BF7\u4EE5\u6807\u51C6\u7684 JSON \u683C\u5F0F\u8FD4\u56DE\u5206\u6790\u7ED3\u679C\uFF0C\u5B57\u6BB5\u5FC5\u987B\u5305\u542B\uFF1A
- problemTitle: \u95EE\u9898\u540D\u79F0\uFF08\u7B80\u77ED\u7CBE\u70BC\uFF09
- stageDefinition: \u9636\u6BB5 k \u7684\u660E\u786E\u7269\u7406\u5B9A\u4E49\uFF08\u5982\uFF1A\u7B2C k \u4EF6\u7269\u54C1\u3001\u7B2C k \u4E2A\u5468\u671F\u3001\u7B2C k \u4E2A\u57CE\u5E02\u9636\u6BB5\uFF09
- stateDefinition: \u72B6\u6001 s_k \u7684\u5B9A\u4E49\uFF08\u8BF4\u660E\u5176\u5982\u4F55\u6EE1\u8DB3\u201C\u65E0\u540E\u6548\u6027\u201D\uFF09
- decisionDefinition: \u51B3\u7B56 u_k(s_k) \u7684\u5B9A\u4E49\u53CA\u5176\u5141\u8BB8\u96C6\u5408 D_k(s_k)
- transitionEquation: \u72B6\u6001\u8F6C\u79FB\u65B9\u7A0B s_{k+1} = T_k(s_k, u_k) \u7684\u6570\u5B66\u8868\u8FBE\u5F0F\uFF08LaTeX\u683C\u5F0F\uFF09\u4E0E\u7269\u7406\u542B\u4E49
- bellmanEquation: \u8D1D\u5C14\u66FC\u6700\u4F18\u503C\u9012\u63A8\u57FA\u672C\u65B9\u7A0B\uFF08LaTeX\u683C\u5F0F\uFF09
- boundaryConditions: \u8FB9\u754C\u6761\u4EF6\u4E0E\u521D\u59CB\u503C\uFF08\u5982 f_0(s) = 0 \u6216 f_N(s) = 0\uFF09
- optimalSubstructureExplanation: \u6700\u4F18\u6027\u539F\u7406\uFF08Principle of Optimality\uFF09\u4E0E\u6700\u4F18\u5B50\u7ED3\u6784\u9610\u8FF0
- spaceComplexity: \u539F\u59CB\u72B6\u6001\u7A7A\u95F4\u4E0E\u4F18\u5316\u540E\u7A7A\u95F4\u590D\u6742\u5EA6\uFF08\u5982 2D -> 1D \u6EDA\u52A8\u6570\u7EC4\uFF09
- pythonSnippet: \u6838\u5FC3 Python NumPy / DP \u8FED\u4EE3\u5B9E\u73B0\u4EE3\u7801
- pedagogicalTips: \u6559\u5B66\u4E0E\u63A8\u5BFC\u6613\u9519\u70B9\u63D0\u793A\uFF081-2\u6761\uFF09`;
    const response = await ai.models.generateContent({
      model: "gemini-3.7-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: import_genai.Type.OBJECT,
          properties: {
            problemTitle: { type: import_genai.Type.STRING },
            stageDefinition: { type: import_genai.Type.STRING },
            stateDefinition: { type: import_genai.Type.STRING },
            decisionDefinition: { type: import_genai.Type.STRING },
            transitionEquation: { type: import_genai.Type.STRING },
            bellmanEquation: { type: import_genai.Type.STRING },
            boundaryConditions: { type: import_genai.Type.STRING },
            optimalSubstructureExplanation: { type: import_genai.Type.STRING },
            spaceComplexity: { type: import_genai.Type.STRING },
            pythonSnippet: { type: import_genai.Type.STRING },
            pedagogicalTips: { type: import_genai.Type.STRING }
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
            "pythonSnippet"
          ]
        }
      }
    });
    const resultText = response.text;
    if (!resultText) {
      throw new Error("\u6A21\u578B\u672A\u8FD4\u56DE\u6709\u6548\u6587\u672C");
    }
    const data = JSON.parse(resultText);
    res.json({ success: true, data });
  } catch (error) {
    console.error("AI Derive Equation Error:", error);
    res.status(500).json({
      error: "\u63A8\u5BFC\u65B9\u7A0B\u65F6\u53D1\u751F\u9519\u8BEF: " + (error.message || "\u672A\u77E5\u9519\u8BEF")
    });
  }
});
app.post("/api/ai/diagnose", async (req, res) => {
  try {
    const { problemName, stage, state, decision, equation, boundary } = req.body;
    const prompt = `\u4F60\u662F\u4E00\u4F4D\u8FD0\u7B79\u5B66\u4E0E\u7B97\u6CD5\u4F18\u5316\u4E13\u5BB6\u3002\u8BF7\u5BF9\u7528\u6237\u8BBE\u8BA1\u7684\u52A8\u6001\u89C4\u5212\u6A21\u578B\u8FDB\u884C\u4E25\u683C\u7684\u201C\u4E25\u8C28\u6027\u4E0E\u53EF\u884C\u6027\u8BCA\u65AD\u201D\uFF1A
\u3010\u5F53\u524D\u6A21\u578B\u914D\u7F6E\u3011
- \u6848\u4F8B\u540D\u79F0: ${problemName || "\u81EA\u5B9A\u4E49\u6A21\u578B"}
- \u9636\u6BB5\u5B9A\u4E49: ${stage || "\u672A\u6307\u5B9A"}
- \u72B6\u6001\u5B9A\u4E49: ${state || "\u672A\u6307\u5B9A"}
- \u51B3\u7B56\u5B9A\u4E49: ${decision || "\u672A\u6307\u5B9A"}
- \u72B6\u6001\u8F6C\u79FB/\u8D1D\u5C14\u66FC\u65B9\u7A0B: ${equation || "\u672A\u6307\u5B9A"}
- \u8FB9\u754C\u6761\u4EF6: ${boundary || "\u672A\u6307\u5B9A"}

\u8BF7\u8FDB\u884C\u5168\u65B9\u4F4D\u8BCA\u65AD\u5E76\u8FD4\u56DE JSON \u683C\u5F0F\uFF1A
1. markovPropertyScore (1-100): \u65E0\u540E\u6548\u6027\u68C0\u9A8C\u5F97\u5206
2. markovPropertyAnalysis: \u65E0\u540E\u6548\u6027\u6DF1\u5EA6\u8BC4\u4F30\uFF08\u662F\u5426\u6709\u672A\u6765\u51B3\u7B56\u53CD\u566C\u8FC7\u53BB\u3001\u72B6\u6001\u662F\u5426\u5B8C\u6574\u5305\u542B\u5386\u53F2\u51B3\u7B56\u5F71\u54CD\uFF09
3. boundaryCheckScore (1-100): \u8FB9\u754C\u6761\u4EF6\u5B8C\u6574\u6027\u5F97\u5206
4. boundaryAnalysis: \u8FB9\u754C\u4E0E\u521D\u59CB\u503C\u8BC4\u4F30\uFF08\u662F\u5426\u5B58\u5728\u8D8A\u754C\u3001\u672A\u521D\u59CB\u5316\u6216\u7A7A\u72B6\u6001\u5904\u7406\u6F0F\u6D1E\uFF09
5. spaceOptimizationFeasible: \u662F\u5426\u652F\u6301\u7A7A\u95F4\u538B\u7F29\uFF08\u6EDA\u52A8\u6570\u7EC4/\u964D\u7EF4\uFF09(boolean)
6. spaceOptimizationAdvice: \u7A7A\u95F4\u4F18\u5316\u4E0E\u904D\u5386\u987A\u5E8F\u5EFA\u8BAE\uFF08\u4F8B\u5982\uFF1A\u82E5\u4ECE 2D \u538B\u81F3 1D\uFF0C\u5185\u5C42\u5FAA\u73AF\u6B63\u5E8F\u8FD8\u662F\u9006\u5E8F\u53CA\u539F\u56E0\uFF09
7. overallRating: \u8BC4\u7EA7 ("\u4F18\u79C0" | "\u826F\u597D" | "\u5B58\u5728\u7F3A\u9677" | "\u4E25\u91CD\u9519\u8BEF")
8. recommendations: \u5177\u4F53\u7684 2-4 \u6761\u91CD\u6784\u4E0E\u4FEE\u6539\u5EFA\u8BAE\u5217\u8868 (array of strings)`;
    const response = await ai.models.generateContent({
      model: "gemini-3.7-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: import_genai.Type.OBJECT,
          properties: {
            markovPropertyScore: { type: import_genai.Type.NUMBER },
            markovPropertyAnalysis: { type: import_genai.Type.STRING },
            boundaryCheckScore: { type: import_genai.Type.NUMBER },
            boundaryAnalysis: { type: import_genai.Type.STRING },
            spaceOptimizationFeasible: { type: import_genai.Type.BOOLEAN },
            spaceOptimizationAdvice: { type: import_genai.Type.STRING },
            overallRating: { type: import_genai.Type.STRING },
            recommendations: {
              type: import_genai.Type.ARRAY,
              items: { type: import_genai.Type.STRING }
            }
          },
          required: [
            "markovPropertyScore",
            "markovPropertyAnalysis",
            "boundaryCheckScore",
            "boundaryAnalysis",
            "spaceOptimizationFeasible",
            "spaceOptimizationAdvice",
            "overallRating",
            "recommendations"
          ]
        }
      }
    });
    const resultText = response.text;
    if (!resultText) {
      throw new Error("\u6A21\u578B\u672A\u8FD4\u56DE\u6709\u6548\u6587\u672C");
    }
    const data = JSON.parse(resultText);
    res.json({ success: true, data });
  } catch (error) {
    console.error("AI Diagnose Error:", error);
    res.status(500).json({
      error: "\u6267\u884C\u8BCA\u65AD\u65F6\u53D1\u751F\u9519\u8BEF: " + (error.message || "\u672A\u77E5\u9519\u8BEF")
    });
  }
});
app.post("/api/ai/explain-step", async (req, res) => {
  try {
    const { problemTitle, currentStage, currentState, choices, chosenDecision, value } = req.body;
    const prompt = `\u8BF7\u7528\u901A\u4FD7\u751F\u52A8\u7684\u8BED\u8A00\uFF0C\u5411\u6B63\u5728\u5B66\u4E60\u52A8\u6001\u89C4\u5212\u7684\u5B66\u751F\u89E3\u91CA\u5F53\u524D\u5355\u5143\u683C\u7684\u72B6\u6001\u8F6C\u79FB\u51B3\u7B56\u8BA1\u7B97\u8FC7\u7A0B\uFF1A
- \u95EE\u9898: ${problemTitle}
- \u5F53\u524D\u9636\u6BB5 k: ${currentStage}
- \u5F53\u524D\u72B6\u6001 s: ${currentState}
- \u5019\u9009\u51B3\u7B56\u4E0E\u5BF9\u5E94\u503C: ${JSON.stringify(choices)}
- \u6700\u4F18\u51B3\u7B56 u*: ${chosenDecision}
- \u6700\u7EC8\u586B\u5165\u72B6\u6001\u503C: ${value}

\u8BF7\u7B80\u8981\u56DE\u7B54\uFF08100-200\u5B57\u4EE5\u5185\uFF09\uFF1A
1. \u4E3A\u4EC0\u4E48\u6BD4\u8F83\u8FD9\u4E9B\u5019\u9009\u503C\uFF08\u7269\u7406\u542B\u4E49\uFF09\uFF1F
2. \u6700\u7EC8\u4E3A\u4F55\u9009\u62E9\u51B3\u7B56 ${chosenDecision}\uFF1F
3. \u8FD9\u4E2A\u503C\u5BF9\u540E\u7EED\u9636\u6BB5/\u603B\u6536\u76CA\u6709\u4F55\u8D21\u732E\uFF1F`;
    const response = await ai.models.generateContent({
      model: "gemini-3.7-flash",
      contents: prompt
    });
    res.json({ success: true, explanation: response.text });
  } catch (error) {
    console.error("AI Step Explain Error:", error);
    res.status(500).json({
      error: "\u89E3\u91CA\u5355\u6B65\u65F6\u53D1\u751F\u9519\u8BEF: " + (error.message || "\u672A\u77E5\u9519\u8BEF")
    });
  }
});
async function start() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await (0, import_vite.createServer)({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    const distPath = import_path.default.join(process.cwd(), "dist");
    app.use(import_express.default.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(import_path.default.join(distPath, "index.html"));
    });
  }
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server is running at http://0.0.0.0:${PORT}`);
  });
}
start();
//# sourceMappingURL=server.cjs.map
