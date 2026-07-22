// サーバー専用モジュール。API Route からのみ import すること。
// クライアントコンポーネントから import すると API キーが漏れるので絶対に禁止。

const GEMINI_API_BASE =
  "https://generativelanguage.googleapis.com/v1beta/models";
const DEFAULT_MODEL = "gemini-3.1-flash-lite";
const REQUEST_TIMEOUT_MS = 30_000;

export class GeminiError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "GeminiError";
  }
}

type GeminiImageInput = {
  mimeType: string;
  data: string;
};

type GeminiJsonParams = {
  systemInstruction: string;
  userText: string;
  image?: GeminiImageInput;
  responseSchema: Record<string, unknown>;
  maxOutputTokens: number;
  temperature?: number;
};

function stripCodeFence(text: string): string {
  const trimmed = text.trim();
  const fenceMatch = trimmed.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/);
  return fenceMatch ? fenceMatch[1] : trimmed;
}

/**
 * Gemini に JSON 出力を依頼し、パース済みオブジェクトを返す。
 * 入力内容（イベント情報）は絶対にログへ出さないこと。
 */
function buildUserParts(
  userText: string,
  image?: GeminiImageInput,
): Array<Record<string, unknown>> {
  const parts: Array<Record<string, unknown>> = [];
  if (image) {
    parts.push({ inlineData: { mimeType: image.mimeType, data: image.data } });
  }
  if (userText.trim() !== "") {
    parts.push({ text: userText });
  }
  if (parts.length === 0) {
    throw new GeminiError("送信する文面または画像がありません");
  }
  return parts;
}

export async function callGeminiJson({
  systemInstruction,
  userText,
  image,
  responseSchema,
  maxOutputTokens,
  temperature = 0.2,
}: GeminiJsonParams): Promise<unknown> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new GeminiError("GEMINI_API_KEY が設定されていません");
  }
  const model = process.env.GEMINI_MODEL ?? DEFAULT_MODEL;

  const response = await fetch(`${GEMINI_API_BASE}/${model}:generateContent`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-goog-api-key": apiKey,
    },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: systemInstruction }] },
      contents: [{ role: "user", parts: buildUserParts(userText, image) }],
      generationConfig: {
        responseMimeType: "application/json",
        responseSchema,
        maxOutputTokens,
        temperature,
        thinkingConfig: { thinkingBudget: 0 },
      },
    }),
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  });

  if (!response.ok) {
    // レスポンス本文はエラーに含めない（入力内容が混ざる可能性を排除）
    throw new GeminiError(
      `Gemini API がエラーを返しました (HTTP ${response.status})`,
    );
  }

  const payload = (await response.json()) as {
    candidates?: Array<{
      content?: { parts?: Array<{ text?: string }> };
    }>;
  };
  const text = payload.candidates?.[0]?.content?.parts?.[0]?.text;
  if (typeof text !== "string" || text.trim() === "") {
    throw new GeminiError("Gemini API の応答が空でした");
  }

  try {
    return JSON.parse(stripCodeFence(text));
  } catch {
    throw new GeminiError("Gemini API の応答を JSON として解釈できませんでした");
  }
}
