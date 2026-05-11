import type { Editor } from "@tiptap/react";
import type { SelectionRange } from "@/domains/suggestion/types/suggestion";

export interface ErrorPanelProps {
  message: string;
  onRetry: () => void;
  onDismiss: () => void;
}

export interface PromptInputProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  disabled?: boolean;
  placeholder?: string;
}

export interface FloatingToolbarProps {
  editor: Editor;
  getSelection: () => SelectionRange | null;
  getSurroundingContext: (range: SelectionRange) => Record<string, unknown>;
}

export interface ApplyButtonProps {
  onClick: () => void;
  disabled?: boolean;
}
