import { env } from "@/shared/config/env";
import {
  MAX_CONTEXT_CHARS,
  MAX_SELECTED_TEXT_CHARS,
  MAX_INSTRUCTION_CHARS,
} from "@/shared/config";
import type { RewriteRequest } from "@/domains/suggestion/types";

export const POST = async (request: Request) => {
  let apiKey: string;
  let baseUrl: string;
  let model: string;

  try {
    apiKey = env.aiApiKey;
    baseUrl = env.aiBaseUrl;
    model = env.aiModel;
  } catch (err) {
    return Response.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Rewrite service is not configured.",
      },
      { status: 503 },
    );
  }

  let body: RewriteRequest;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid request body." }, { status: 400 });
  }

  const { selectedText, instruction, surroundingContext } = body;

  if (!selectedText?.trim() || !instruction?.trim()) {
    return Response.json(
      { error: "selectedText and instruction are required fields." },
      { status: 400 },
    );
  }

  if (selectedText.length > MAX_SELECTED_TEXT_CHARS) {
    return Response.json(
      {
        error:
          "The selected passage is too long. Please select a shorter section.",
      },
      { status: 400 },
    );
  }

  if (instruction.length > MAX_INSTRUCTION_CHARS) {
    return Response.json(
      { error: "Instruction exceeds the allowed length." },
      { status: 400 },
    );
  }

  const contextJson = surroundingContext
    ? JSON.stringify(surroundingContext)
    : null;
  const contextStr = contextJson
    ? contextJson.length <= MAX_CONTEXT_CHARS
      ? contextJson
      : contextJson.slice(0, MAX_CONTEXT_CHARS)
    : null;
  const context = contextStr
    ? `\n\nDocument context (JSON — nodePath locates the selected block in the document tree, selectionOffset is the character range within it; for reference only):\n${contextStr}`
    : "";

  const prompt = `You are editing a legal document. Rewrite the clause below based on the provided instruction.

Instruction: ${instruction}

Original clause:
${selectedText}${context}

Guidelines:
- Output only the rewritten text. Do not include explanations or surrounding quotes.
- Maintain the legal tone and structure unless the instruction specifies otherwise.
- Keep the length similar unless instructed to shorten or expand.`;

  try {
    const response = await fetch(baseUrl, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model,
        max_tokens: 1024,
        messages: [{ role: "user", content: prompt }],
      }),
    });

    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      const status = response.status === 401 ? 401 : 502;
      return Response.json(
        {
          error:
            (err as { error?: { message?: string } }).error?.message ??
            "Rewrite service returned an error.",
        },
        { status },
      );
    }

    const data = (await response.json()) as {
      choices: { message: { content: string } }[];
    };

    const rewrittenText = data.choices?.[0]?.message?.content?.trim();
    if (!rewrittenText) {
      return Response.json(
        { error: "Received an empty response. Please try again." },
        { status: 500 },
      );
    }

    return Response.json({ rewrittenText });
  } catch {
    return Response.json(
      { error: "Could not reach the rewrite service. Please try again." },
      { status: 500 },
    );
  }
};
