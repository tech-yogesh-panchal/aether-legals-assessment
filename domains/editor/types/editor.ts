import type { ReactNode } from "react";
import type { Editor } from "@tiptap/react";

export type HighlightMeta =
  | { type: "set"; from: number; to: number }
  | { type: "clear" };

export interface UseDocumentEditorOptions {
  content: string;
}

export interface DocumentEditorProps {
  initialContent: string;
}

export interface EditorAreaProps {
  editor: Editor;
}

export interface EditorShellProps {
  children: ReactNode;
  className?: string;
}
