export type DocumentStatus = "idle" | "loading" | "ready" | "error";

export interface DocumentState {
  html: string | null;
  status: DocumentStatus;
  error: string | null;
}

export interface ParseResult {
  html: string;
  warnings: string[];
}
