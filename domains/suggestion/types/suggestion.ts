// The position of a selection in the TipTap editor (ProseMirror positions)
export interface SelectionRange {
  from: number;
  to: number;
  text: string;
  originalMarks?: { type: string; attrs?: Record<string, unknown> }[];
}

export type SuggestionState =
  | { status: "loading" }
  | { status: "pending"; proposedText: string }
  | { status: "error"; message: string };

export interface Suggestion {
  id: string;
  instruction: string;
  originalText: string;
  selectionRange: SelectionRange;
  surroundingContext?: Record<string, unknown>;
  createdAt: Date;
  state: SuggestionState;
}

export interface RewriteRequest {
  selectedText: string;
  instruction: string;
  surroundingContext?: Record<string, unknown>;
}

export interface RewriteResponse {
  rewrittenText: string;
}

export interface LastAcceptedChange {
  id: string;
  originalText: string;
}
