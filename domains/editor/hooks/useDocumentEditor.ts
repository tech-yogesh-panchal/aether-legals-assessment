"use client";

import { useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import {
  Table,
  TableRow,
  TableHeader,
  TableCell,
} from "@tiptap/extension-table";
import {
  AppliedChangeMark,
  ProcessingMark,
  ProposalNode,
  SelectionDecoration,
} from "@/domains/editor/extensions";
import { cn } from "@/shared/lib";
import type { UseDocumentEditorOptions } from "@/domains/editor/types";

export const useDocumentEditor = ({ content }: UseDocumentEditorOptions) => {
  const editor = useEditor({
    extensions: [
      StarterKit,
      Table.configure({ resizable: false }),
      TableRow,
      TableHeader,
      TableCell,
      AppliedChangeMark,
      ProcessingMark,
      ProposalNode,
      SelectionDecoration,
    ],
    content,
    editorProps: {
      attributes: {
        class: cn(
          "text-sm leading-relaxed text-slate-800 outline-none",
          "[&_h1]:text-2xl [&_h1]:font-bold [&_h1]:leading-snug [&_h1]:text-slate-900 [&_h1]:mt-7 [&_h1]:mb-3",
          "[&_h2]:text-xl [&_h2]:font-semibold [&_h2]:text-slate-800 [&_h2]:mt-6 [&_h2]:mb-2",
          "[&_h3]:text-base [&_h3]:font-semibold [&_h3]:text-slate-700 [&_h3]:mt-4 [&_h3]:mb-2",
          "[&_p]:mb-4",
          "[&_strong]:font-semibold",
          "[&_ul]:pl-5 [&_ul]:mb-4",
          "[&_ol]:pl-5 [&_ol]:mb-4",
          "[&_li]:mb-1.5",
          "[&_table]:w-full [&_table]:table-fixed [&_table]:border-collapse [&_table]:my-4",
          "[&_td]:px-3 [&_td]:py-1.5 [&_td]:align-top [&_td]:text-left [&_td]:overflow-hidden",
        ),
        spellcheck: "false",
      },
    },
    immediatelyRender: false,
  });

  return editor;
};
