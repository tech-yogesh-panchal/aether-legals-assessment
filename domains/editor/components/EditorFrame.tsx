"use client";

import { cn } from "@/shared/lib";
import type { EditorShellProps } from "@/domains/editor/types";

export const EditorFrame = ({ children, className }: EditorShellProps) => {
  return (
    <div
      className={cn(
        "relative mx-auto w-full max-w-3xl rounded-xl border border-slate-200 bg-white shadow-md",
        className,
      )}
    >
      {children}
    </div>
  );
};
