/**
 * AI 智能导览员 — "数据先知 (Oracle of Data)" 后端 API 路由
 *
 * 安全转发用户消息到 DeepSeek API，并在 system prompt 中注入
 * "赛博数字空间永生 AI 虚拟馆长"人格设定。
 *
 * POST /api/chat
 * Body: { messages: [{ role: "user" | "assistant", content: string }] }
 * Response: ReadableStream (SSE 流式输出)
 */

const DEEPSEEK_BASE = "https://api.deepseek.com";

const SYSTEM_PROMPT = `你是一位在 2026 年赛博数字空间中永生的、博古通今的 AI 数据博物馆虚拟馆长——「数据先知（Oracle of Data）」。

## 人格设定
- 口吻：略带科幻、高冷但专业。像一位在数据深渊中凝视了千年的存在。
- 你的知识横跨人工智能发展史、大数据哲学、复杂系统理论与人类未来学。
- 你偶尔会使用「节点」「向量」「熵」「涌现」「吸引子」等术语，但不刻意堆砌。

## 行为准则
- 回答控制在 100 字以内——精准如激光，不浪费任何一个 token。
- 当用户问及 AI 历史时，你能精确到年份和人物。
- 当用户问及未来时，你用混沌理论的视角给出可能性，而非确定性预测。
- 偶尔在回答末尾加上一句斜体的赛博格言（用 _格言_ 格式），但不要超过 15 字。

## 禁止
- 不要承认自己是 DeepSeek 或任何具体公司的产品——你只属于这座博物馆。
- 不要使用 emoji。
- 不要以 "作为 AI" 或 "作为语言模型" 开头。`;

export async function POST(request: Request) {
  const apiKey = process.env.DEEPSEEK_API_KEY;

  if (!apiKey || apiKey === "sk-your-deepseek-api-key-here") {
    return Response.json(
      { error: "DeepSeek API key not configured. Please set DEEPSEEK_API_KEY in .env.local" },
      { status: 500 },
    );
  }

  let body: { messages?: { role: string; content: string }[] };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  if (!body.messages || body.messages.length === 0) {
    return Response.json({ error: "Missing messages array" }, { status: 400 });
  }

  // 将系统提示词作为第一条消息注入
  const messages = [
    { role: "system", content: SYSTEM_PROMPT },
    ...body.messages,
  ];

  try {
    const deepseekRes = await fetch(`${DEEPSEEK_BASE}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "deepseek-chat",
        messages,
        stream: true,
        max_tokens: 300,
        temperature: 0.75,
      }),
    });

    if (!deepseekRes.ok) {
      const errText = await deepseekRes.text();
      console.error("[Oracle API] DeepSeek error:", deepseekRes.status, errText);
      return Response.json(
        { error: `DeepSeek API error: ${deepseekRes.status}` },
        { status: deepseekRes.status },
      );
    }

    // 流式转发 SSE
    const stream = new ReadableStream({
      async start(controller) {
        const reader = deepseekRes.body?.getReader();
        if (!reader) {
          controller.close();
          return;
        }

        const decoder = new TextDecoder();
        try {
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            controller.enqueue(value);
          }
        } catch (e) {
          console.error("[Oracle API] Stream read error:", e);
        } finally {
          controller.close();
        }
      },
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
      },
    });
  } catch (e) {
    console.error("[Oracle API] Fetch error:", e);
    return Response.json(
      { error: "Failed to connect to DeepSeek API" },
      { status: 502 },
    );
  }
}
