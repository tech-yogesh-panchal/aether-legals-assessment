"use client";

import { useCallback } from "react";
import type { Editor } from "@tiptap/react";
import type { SelectionRange } from "@/domains/suggestion/types";

export const useSelectionState = (editor: Editor | null) => {
  const getSelection = useCallback((): SelectionRange | null => {
    if (!editor) return null;

    const { selection, doc } = editor.state;
    let { from, to } = selection;
    if (from === to) return null;

    if ("$anchorCell" in selection) return null;

    const $from = doc.resolve(from);
    const $to = doc.resolve(to);

    if ($from.before($from.depth) !== $to.before($to.depth)) return null;

    const rawText = doc.textBetween(from, to, " ");
    if (!rawText.trim()) return null;

    const leadingSpaces = rawText.length - rawText.trimStart().length;
    const trailingSpaces = rawText.length - rawText.trimEnd().length;
    from += leadingSpaces;
    to -= trailingSpaces;

    const text = rawText.trim();

    return { from, to, text };
  }, [editor]);

  const getSurroundingContext = useCallback(
    (range: SelectionRange): Record<string, unknown> => {
      if (!editor) return {};
      const doc = editor.state.doc;
      const $from = doc.resolve(range.from);

      let depth = $from.depth;
      while (depth > 0 && !$from.node(depth).isBlock) {
        depth--;
      }

      const segments: string[] = [];
      for (let d = 0; d < depth; d++) {
        segments.push("content");
        segments.push(String($from.index(d)));
      }
      const nodePath = segments.join(".");

      const blockStart = $from.before(depth);
      const selectionStart = range.from - blockStart - 1;
      const selectionEnd = range.to - blockStart - 1;

      return {
        nodePath,
        selectionOffset: { start: selectionStart, end: selectionEnd },
      };
    },
    [editor],
  );

  return { getSelection, getSurroundingContext };
};
