import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  let body: { prompt?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const prompt = body.prompt?.trim();
  if (!prompt || prompt.length > 2000) {
    return NextResponse.json({ error: "A prompt between 1 and 2000 characters is required" }, { status: 400 });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: "GEMINI_API_KEY is not configured" }, { status: 500 });
  }

  const model = process.env.GEMINI_IMAGE_MODEL || "gemini-3.1-flash-image-preview";
  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          contents: [{ role: "user", parts: [{ text: prompt }] }],
          generationConfig: { responseModalities: ["TEXT", "IMAGE"] }
        })
      }
    );
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error?.message || "Gemini image request failed");
    }

    const parts = data.candidates?.[0]?.content?.parts || [];
    const imagePart = parts.find((part: { inlineData?: { mimeType?: string; data?: string } }) =>
      Boolean(part.inlineData?.data)
    );
    if (!imagePart?.inlineData?.data) {
      throw new Error("The provider did not return image data");
    }

    const description = parts
      .map((part: { text?: string }) => part.text || "")
      .join("")
      .trim();
    return NextResponse.json({
      image: `data:${imagePart.inlineData.mimeType || "image/png"};base64,${imagePart.inlineData.data}`,
      description: description || "Image generated."
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Gemini image request failed";
    if (/quota|billing|free tier|limit/i.test(message)) {
      return NextResponse.json(
        { error: "Image generation is unavailable for this Gemini account because its image quota is zero or exhausted. Enable billing or use an image-capable account/model." },
        { status: 429 }
      );
    }
    return NextResponse.json(
      { error: message },
      { status: 502 }
    );
  }
}
