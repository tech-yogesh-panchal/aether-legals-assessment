"use client";

import type { Editor } from "@tiptap/react";
import { useSuggestionStore } from "@/domains/suggestion/store";
import { requestRewrite } from "@/domains/suggestion/api";
import type { SelectionRange } from "@/domains/suggestion/types";

export const useRewriteActions = (editor: Editor | null) => {
  const store = useSuggestionStore();

  const submitRewrite = async (
    range: SelectionRange,
    instruction: string,
    surroundingContext?: Record<string, unknown>,
  ) => {
    if (!editor) return;

    const originalMarks: { type: string; attrs?: Record<string, unknown> }[] =
      [];
    const seen = new Set<string>();
    editor.state.doc.nodesBetween(range.from, range.to, (node) => {
      for (const mark of node.marks) {
        if (!seen.has(mark.type.name)) {
          seen.add(mark.type.name);
          const json = mark.toJSON() as {
            type: string;
            attrs?: Record<string, unknown>;
          };
          originalMarks.push(json);
        }
      }
    });
    const rangeWithMarks: SelectionRange = { ...range, originalMarks };

    const id = store.startSuggestion(
      rangeWithMarks,
      instruction,
      surroundingContext,
    );

    editor
      .chain()
      .focus()
      .command(({ tr, state }) => {
        tr.addMark(
          range.from,
          range.to,
          state.schema.marks.pendingMark.create({ suggestionId: id }),
        );
        tr.setMeta("addToHistory", false);
        return true;
      })
      .run();

    try {
      const { rewrittenText } = await requestRewrite({
        selectedText: range.text,
        instruction,
        surroundingContext,
      });

      if (editor.isDestroyed) return;
      store.resolveSuggestion(id, rewrittenText);

      editor
        .chain()
        .focus()
        .command(({ tr, state }) => {
          tr.removeMark(
            range.from,
            range.to,
            state.schema.marks.pendingMark,
          );
          const proposalNode = state.schema.nodes.proposal.create({
            id,
            originalText: range.text,
            proposedText: rewrittenText,
            originalMarks: rangeWithMarks.originalMarks ?? [],
          });
          tr.replaceWith(range.from, range.to, proposalNode);
          tr.setMeta("addToHistory", false);
          return true;
        })
        .run();
    } catch (error) {
      if (!editor.isDestroyed) {
        editor
          .chain()
          .command(({ tr, state }) => {
            tr.removeMark(range.from, range.to, state.schema.marks.pendingMark);
            tr.setMeta("addToHistory", false);
            return true;
          })
          .run();
      }

      store.failSuggestion(
        id,
        error instanceof Error ? error.message : "Something went wrong.",
      );
    }
  };

  const retryRewrite = async () => {
    const { suggestion } = store;
    if (!suggestion || suggestion.state.status !== "error") return;
    if (!editor) return;

    await submitRewrite(
      suggestion.selectionRange,
      suggestion.instruction,
      suggestion.surroundingContext,
    );
  };

  const dismissError = () => {
    const { suggestion } = store;
    if (editor && !editor.isDestroyed && suggestion?.state.status === "error") {
      const { from, to } = suggestion.selectionRange;
      editor
        .chain()
        .command(({ tr, state }) => {
          tr.removeMark(from, to, state.schema.marks.pendingMark);
          tr.setMeta("addToHistory", false);
          return true;
        })
        .run();
    }
    store.clearSuggestion();
  };

  return { submitRewrite, retryRewrite, dismissError };
};
