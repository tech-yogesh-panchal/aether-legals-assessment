"use client";

import { Sparkles } from "lucide-react";
import { Button } from "@/shared/ui";
import type { ApplyButtonProps } from "@/domains/suggestion/types";

export const ApplyButton = ({ onClick, disabled }: ApplyButtonProps) => {
  return (
    <Button
      size="sm"
      onClick={onClick}
      disabled={disabled}
      className="h-8 rounded-md bg-slate-900 px-3 text-xs text-white hover:bg-slate-700 gap-1.5"
    >
      <Sparkles className="h-3 w-3" />
      Apply
    </Button>
  );
};
