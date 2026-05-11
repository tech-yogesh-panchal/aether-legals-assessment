"use client";

import { posToDOMRect } from "@tiptap/core";
import { useDocumentEditor, useSelectionState } from "@/domains/editor/hooks";
import { EditorFrame } from "@/domains/editor/components/EditorFrame";
import { EditorPane } from "@/domains/editor/components/EditorPane";
import { FloatingToolbar, RevertToast } from "@/domains/suggestion/components";
import { BubbleMenu } from "@tiptap/react/menus";
import { useSuggestionStore } from "@/domains/suggestion/store";
import type { DocumentEditorProps } from "@/domains/editor/types";

export const DocumentEditor = ({ initialContent }: DocumentEditorProps) => {
  const editor = useDocumentEditor({ content: initialContent });
  const { getSelection, getSurroundingContext } = useSelectionState(editor);

  if (!editor) return null;

  return (
    <>
      <EditorFrame>
        <BubbleMenu
          editor={editor}
          shouldShow={() => {
            const status =
              useSuggestionStore.getState().suggestion?.state.status;
            if (status === "pending") return false;
            if (status === "loading") return true;
            return getSelection() !== null;
          }}
          getReferencedVirtualElement={() => {
            const s = useSuggestionStore.getState().suggestion;
            if (s?.state.status !== "loading") return null;
            const { from, to } = s.selectionRange;
            return {
              getBoundingClientRect: () => posToDOMRect(editor.view, from, to),
              getClientRects: () => [posToDOMRect(editor.view, from, to)],
            };
          }}
        >
          <FloatingToolbar
            editor={editor}
            getSelection={getSelection}
            getSurroundingContext={getSurroundingContext}
          />
        </BubbleMenu>

        <EditorPane editor={editor} />
      </EditorFrame>
      <RevertToast editor={editor} />
    </>
  );
};
