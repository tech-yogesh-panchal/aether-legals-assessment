"use client";

import { Input } from "@/shared/ui";
import type { PromptInputProps } from "@/domains/suggestion/types";

export const PromptInput = ({
  value,
  onChange,
  onSubmit,
  disabled,
  placeholder = 'e.g. "Make this more formal"',
}: PromptInputProps) => {
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && !e.shiftKey && value.trim()) {
      e.preventDefault();
      onSubmit();
    }
  };

  return (
    <Input
      type="text"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      onKeyDown={handleKeyDown}
      disabled={disabled}
      placeholder={placeholder}
      autoFocus
      className="w-56"
    />
  );
};
