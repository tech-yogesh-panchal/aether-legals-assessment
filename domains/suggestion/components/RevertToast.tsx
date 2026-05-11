"use client";

import { useEffect } from "react";
import { CheckCircle2, X } from "lucide-react";
import type { Editor } from "@tiptap/react";
import { useSuggestionStore } from "@/domains/suggestion/store";

const REVERT_WINDOW_MS = 5000;

interface RevertToastProps {
  editor: Editor;
}

export const RevertToast = ({ editor }: RevertToastProps) => {
  const lastAcceptedChange = useSuggestionStore((s) => s.lastAcceptedChange);
  const clearLastAcceptedChange = useSuggestionStore(
    (s) => s.clearLastAcceptedChange,
  );

  useEffect(() => {
    if (!lastAcceptedChange) return;
    const timer = setTimeout(clearLastAcceptedChange, REVERT_WINDOW_MS);
    return () => clearTimeout(timer);
  }, [lastAcceptedChange?.id, clearLastAcceptedChange]);

  if (!lastAcceptedChange) return null;

  const handleRevert = () => {
    const { originalText } = lastAcceptedChange;
    const { doc, schema } = editor.state;

    let markFrom: number | null = null;
    let markTo: number | null = null;

    doc.descendants((node, pos) => {
      if (
        node.isText &&
        node.marks.some((m) => m.type.name === "appliedChangeMark")
      ) {
        if (markFrom === null) markFrom = pos;
        markTo = pos + node.nodeSize;
      }
    });

    if (markFrom !== null && markTo !== null) {
      editor
        .chain()
        .focus()
        .command(({ tr }) => {
          tr.replaceWith(markFrom!, markTo!, schema.text(originalText));
          return true;
        })
        .run();
    }

    clearLastAcceptedChange();
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 flex items-center gap-3 rounded-lg border border-slate-200 bg-white pl-3.5 pr-2 py-2.5 shadow-xl text-sm whitespace-nowrap">
      <CheckCircle2 className="h-4 w-4 text-teal-500 shrink-0" />
      <span className="text-slate-700">Edit applied</span>
      <button
        onClick={handleRevert}
        className="font-semibold text-slate-900 hover:text-slate-600 transition-colors"
      >
        Undo
      </button>
      <div className="w-px h-4 bg-slate-200 mx-0.5 shrink-0" />
      <button
        onClick={clearLastAcceptedChange}
        aria-label="Dismiss"
        className="flex items-center justify-center h-6 w-6 rounded-md hover:bg-slate-100 transition-colors text-slate-400 hover:text-slate-600"
      >
        <X className="h-3 w-3" />
      </button>
    </div>
  );
};
