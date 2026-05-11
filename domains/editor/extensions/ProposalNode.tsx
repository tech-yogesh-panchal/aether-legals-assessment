"use client";

import { Node, mergeAttributes } from "@tiptap/core";
import { TextSelection } from "@tiptap/pm/state";
import { ReactNodeViewRenderer, NodeViewWrapper } from "@tiptap/react";
import { Check, X, MoveRight } from "lucide-react";
import { useSuggestionStore } from "@/domains/suggestion/store";
import { Button, Tooltip, TooltipContent, TooltipTrigger } from "@/shared/ui";
import type { NodeViewProps } from "@tiptap/react";

const ProposalNodeView = ({ node, getPos, editor }: NodeViewProps) => {
  const { id, originalText, proposedText, originalMarks } = node.attrs as {
    id: string;
    originalText: string;
    proposedText: string;
    originalMarks: { type: string; attrs?: Record<string, unknown> }[];
  };

  const { acceptSuggestion, rejectSuggestion, setLastAcceptedChange } =
    useSuggestionStore();

  const handleAccept = () => {
    editor
      .chain()
      .focus()
      .command(({ tr, state }) => {
        let nodePos: number | null = null;
        let nodeSize = 0;
        state.doc.descendants((n, p) => {
          if (n.type.name === "proposal" && n.attrs.id === id) {
            nodePos = p;
            nodeSize = n.nodeSize;
            return false;
          }
        });
        if (nodePos === null) return false;

        const reconstructedMarks = (originalMarks ?? []).map((m) =>
          state.schema.marks[m.type].create(m.attrs ?? {}),
        );
        const markType = state.schema.marks.appliedChangeMark;
        const allMarks = [
          ...reconstructedMarks,
          markType.create({ originalText }),
        ];
        const textWithMark = state.schema.text(proposedText, allMarks);
        tr.replaceWith(nodePos, nodePos + nodeSize, textWithMark);
        tr.setMeta("addToHistory", false);
        tr.setSelection(
          TextSelection.create(tr.doc, nodePos + proposedText.length),
        );
        return true;
      })
      .run();

    setLastAcceptedChange({ id, originalText });
    acceptSuggestion(id);
  };

  const handleReject = () => {
    editor
      .chain()
      .focus()
      .command(({ tr, state }) => {
        let nodePos: number | null = null;
        let nodeSize = 0;
        state.doc.descendants((n, p) => {
          if (n.type.name === "proposal" && n.attrs.id === id) {
            nodePos = p;
            nodeSize = n.nodeSize;
            return false;
          }
        });
        if (nodePos === null) return false;

        tr.replaceWith(
          nodePos,
          nodePos + nodeSize,
          state.schema.text(originalText),
        );
        tr.setMeta("addToHistory", false);
        tr.setSelection(
          TextSelection.create(tr.doc, nodePos + originalText.length),
        );
        return true;
      })
      .run();

    rejectSuggestion(id);
  };

  return (
    <NodeViewWrapper as="span" className="inline">
      <span className="line-through text-rose-500 bg-rose-50 rounded px-0.5 mr-0.5 decoration-rose-300">
        {originalText}
      </span>

      <MoveRight
        className="inline-block h-3 w-3 text-slate-400 mx-1 align-middle shrink-0"
        aria-hidden="true"
      />

      <span className="bg-teal-50 text-teal-800 rounded px-1 py-px font-medium border border-teal-200">
        {proposedText}
      </span>

      <span
        className="inline-flex items-center gap-px ml-1.5 align-middle bg-white border border-slate-200 rounded-md shadow-sm px-0.5 py-0.5"
        contentEditable={false}
      >
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              size="icon-xs"
              onClick={handleAccept}
              aria-label="Accept"
              className="bg-teal-500 hover:bg-teal-600 text-white border-transparent rounded-sm"
            >
              <Check />
            </Button>
          </TooltipTrigger>
          <TooltipContent>Accept</TooltipContent>
        </Tooltip>

        <span
          className="w-px h-3 bg-slate-200 mx-0.5 shrink-0"
          aria-hidden="true"
        />

        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              size="icon-xs"
              onClick={handleReject}
              aria-label="Reject"
              className="bg-rose-500 hover:bg-rose-600 text-white border-transparent rounded-sm"
            >
              <X />
            </Button>
          </TooltipTrigger>
          <TooltipContent>Reject</TooltipContent>
        </Tooltip>
      </span>
    </NodeViewWrapper>
  );
};

export const ProposalNode = Node.create({
  name: "proposal",
  group: "inline",
  inline: true,
  atom: true,
  selectable: true,

  addAttributes() {
    return {
      id: { default: null },
      originalText: { default: "" },
      proposedText: { default: "" },
      originalMarks: { default: [] },
    };
  },

  parseHTML() {
    return [{ tag: "span[data-type='proposal']" }];
  },

  renderHTML({ HTMLAttributes }) {
    return [
      "span",
      mergeAttributes({ "data-type": "proposal" }, HTMLAttributes),
    ];
  },

  addNodeView() {
    return ReactNodeViewRenderer(ProposalNodeView);
  },
});
