import { NextRequest, NextResponse } from "next/server";

type ChatMessage = { role: "user" | "assistant" | "system"; content: string };

export async function POST(request: NextRequest) {
  let body: { messages?: ChatMessage[] };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }
  if (!Array.isArray(body.messages) || body.messages.length === 0) {
    return NextResponse.json({ error: "messages is required" }, { status: 400 });
  }
  if (body.messages.length > 50 || body.messages.some((message) => !message.content || typeof message.content !== "string")) {
    return NextResponse.json({ error: "Invalid messages" }, { status: 400 });
  }

  const provider = (process.env.AI_PROVIDER || "openai").toLowerCase();
  try {
    let content: string;
    if (provider === "openai") {
      if (!process.env.OPENAI_API_KEY) throw new Error("OPENAI_API_KEY is not configured");
      const response = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: { authorization: `Bearer ${process.env.OPENAI_API_KEY}`, "content-type": "application/json" },
        body: JSON.stringify({ model: process.env.OPENAI_MODEL || "gpt-4o-mini", messages: body.messages })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error?.message || "OpenAI request failed");
      content = data.choices?.[0]?.message?.content;
    } else if (provider === "anthropic") {
      if (!process.env.ANTHROPIC_API_KEY) throw new Error("ANTHROPIC_API_KEY is not configured");
      const messages = body.messages.filter((message) => message.role !== "system");
      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "x-api-key": process.env.ANTHROPIC_API_KEY,
          "anthropic-version": "2023-06-01",
          "content-type": "application/json"
        },
        body: JSON.stringify({
          model: process.env.ANTHROPIC_MODEL || "claude-3-5-sonnet-latest",
          max_tokens: 1024,
          messages: messages.map((message) => ({ role: message.role, content: message.content }))
        })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error?.message || "Anthropic request failed");
      content = data.content?.map((block: { text?: string }) => block.text || "").join("");
    } else if (provider === "gemini") {
      if (!process.env.GEMINI_API_KEY) throw new Error("GEMINI_API_KEY is not configured");
      const model = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${process.env.GEMINI_API_KEY}`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ contents: body.messages.filter((message) => message.role !== "system").map((message) => ({ role: message.role === "assistant" ? "model" : "user", parts: [{ text: message.content }] })) })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error?.message || "Gemini request failed");
      content = data.candidates?.[0]?.content?.parts?.map((part: { text?: string }) => part.text || "").join("");
    } else {
      return NextResponse.json({ error: `Unsupported AI_PROVIDER: ${provider}` }, { status: 500 });
    }
    if (!content) throw new Error("Provider returned no text");
    return NextResponse.json({ content });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "AI provider request failed" }, { status: 502 });
  }
}
