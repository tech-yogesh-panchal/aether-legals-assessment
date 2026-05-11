"use client";

import { Loader2 } from "lucide-react";

export const ProcessingIndicator = () => {
  return (
    <div className="flex items-center gap-2.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 shadow-lg">
      <Loader2 className="h-3.5 w-3.5 animate-spin shrink-0 text-slate-500" />
      <span className="text-sm text-slate-600">Processing your changes…</span>
    </div>
  );
};
