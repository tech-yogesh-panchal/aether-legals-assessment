"use client";

import { EditorContent } from "@tiptap/react";
import type { EditorAreaProps } from "@/domains/editor/types";

export const EditorPane = ({ editor }: EditorAreaProps) => {
  return (
    <div className="px-12 py-10">
      <EditorContent editor={editor} />
    </div>
  );
};
