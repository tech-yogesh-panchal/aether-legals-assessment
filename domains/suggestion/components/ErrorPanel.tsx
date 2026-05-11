"use client";

import { AlertCircle, RotateCcw, X } from "lucide-react";
import { Button } from "@/shared/ui";
import type { ErrorPanelProps } from "@/domains/suggestion/types";

export const ErrorPanel = ({ message, onRetry, onDismiss }: ErrorPanelProps) => {
  return (
    <div className="flex flex-col gap-2.5 rounded-lg border border-red-200 bg-white px-3.5 py-3 shadow-lg max-w-xs">
      <div className="flex items-start gap-2">
        <AlertCircle className="h-3.5 w-3.5 mt-0.5 shrink-0 text-red-500" />
        <div className="flex-1 min-w-0">
          <p className="text-xs font-semibold text-red-600 mb-0.5">
            Rewrite failed
          </p>
          <p className="text-xs text-slate-500 leading-snug">{message}</p>
        </div>
      </div>
      <div className="flex gap-1.5">
        <Button
          size="sm"
          onClick={onRetry}
          className="h-7 rounded px-2.5 text-xs bg-slate-900 text-white hover:bg-slate-700 gap-1"
        >
          <RotateCcw className="h-3 w-3" />
          Retry
        </Button>
        <Button
          size="sm"
          variant="ghost"
          onClick={onDismiss}
          className="h-7 rounded px-2.5 text-xs text-slate-500 hover:text-slate-900"
        >
          <X className="h-3 w-3" />
          Dismiss
        </Button>
      </div>
    </div>
  );
};
