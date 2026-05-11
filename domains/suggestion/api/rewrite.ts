import type { RewriteRequest, RewriteResponse } from "@/domains/suggestion/types";

export const requestRewrite = async (
  payload: RewriteRequest,
): Promise<RewriteResponse> => {
  const response = await fetch("/api/rewrite", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(
      (err as { error?: string }).error ?? "Failed to get a rewrite from AI.",
    );
  }

  return response.json() as Promise<RewriteResponse>;
}
