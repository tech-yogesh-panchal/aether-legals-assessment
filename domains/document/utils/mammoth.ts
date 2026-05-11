import mammoth from "mammoth";
import type { ParseResult } from "@/domains/document/types";

const postProcessHtml = (html: string): string => {
  let out = html;

  out = out.replace(/<a[^>]+href="#_[^"]*"[^>]*>([\s\S]*?)<\/a>/g, "$1");

  out = out.replace(/<sup><sup>/g, "<sup>");
  out = out.replace(/<\/sup><\/sup>/g, "</sup>");

  out = out.replace(/<th(\s[^>]*)?>/gi, "<td$1>");
  out = out.replace(/<\/th>/gi, "</td>");
  out = out.replace(/<\/?thead>/gi, "");

  return out;
};

export const parseDocxFromArrayBuffer = async (
  buffer: ArrayBuffer,
): Promise<ParseResult> => {
  const result = await mammoth.convertToHtml(
    { arrayBuffer: buffer },
    {
      styleMap: [
        // ── Headings (clause hierarchy) ──────────────────────────────────
        "p[style-name='Heading 1'] => h1:fresh",
        "p[style-name='Heading 2'] => h2:fresh",
        "p[style-name='Heading 3'] => h3:fresh",
        "p[style-name='Heading 4'] => h3:fresh",
        "p[style-name='Title'] => h1:fresh",
        "p[style-name='Subtitle'] => h2:fresh",

        // ── Body text variants ───────────────────────────────────────────
        "p[style-name='Body Text'] => p:fresh",
        "p[style-name='Body Text 2'] => p:fresh",
        "p[style-name='Body Text 3'] => p:fresh",

        // ── Inline formatting ────────────────────────────────────────────
        "b => strong",
        "i => em",

        // ── Drop — navigation artifact, not clause content ───────────
        "p[style-name='TOC 1'] => !",
        "p[style-name='TOC 2'] => !",
        "p[style-name='TOC 3'] => !",
        "p[style-name='TOC 4'] => !",
        "p[style-name='toc 1'] => !",
        "p[style-name='toc 2'] => !",
        "p[style-name='toc 3'] => !",
      ],
    },
  );

  return {
    html: postProcessHtml(result.value),
    warnings: result.messages
      .filter((m) => m.type === "warning")
      .map((m) => m.message),
  };
};
