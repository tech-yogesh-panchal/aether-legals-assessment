"use client";

import { useState, useEffect } from "react";
import { useEditorState } from "@tiptap/react";
import { PromptInput } from "@/domains/suggestion/components/PromptInput";
import { ApplyButton } from "@/domains/suggestion/components/ApplyButton";
import { ProcessingIndicator } from "@/domains/suggestion/components/ProcessingIndicator";
import { ErrorPanel } from "@/domains/suggestion/components/ErrorPanel";
import { useSuggestionStore } from "@/domains/suggestion/store";
import { useRewriteActions } from "@/domains/suggestion/hooks";
import type { FloatingToolbarProps } from "@/domains/suggestion/types";

export const FloatingToolbar = ({
  editor,
  getSelection,
  getSurroundingContext,
}: FloatingToolbarProps) => {
  const [prompt, setPrompt] = useState("");
  const suggestion = useSuggestionStore((s) => s.suggestion);
  const { submitRewrite, retryRewrite, dismissError } =
    useRewriteActions(editor);

  const hasSelection = useEditorState({
    editor,
    selector: ({ editor: e }) =>
      e.state.selection.from !== e.state.selection.to,
  });

  useEffect(() => {
    if (hasSelection) return;

    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPrompt("");

    if (suggestion?.state.status === "error") dismissError();
  }, [hasSelection, prompt, suggestion, dismissError]);

  const isLoading = suggestion?.state.status === "loading";
  const errorState =
    suggestion?.state.status === "error" ? suggestion.state : null;
  const errorMessage = errorState?.message ?? "";

  if (isLoading) return <ProcessingIndicator />;

  if (errorState) {
    return (
      <ErrorPanel
        message={errorMessage}
        onRetry={retryRewrite}
        onDismiss={dismissError}
      />
    );
  }

  const handleSubmit = async () => {
    const range = getSelection();
    if (!range || !prompt.trim()) return;

    const context = getSurroundingContext(range);
    setPrompt("");
    await submitRewrite(range, prompt.trim(), context);
  };

  return (
    <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-2 py-1.5 shadow-lg">
      <PromptInput
        value={prompt}
        onChange={setPrompt}
        onSubmit={handleSubmit}
        disabled={isLoading}
      />
      <ApplyButton
        onClick={handleSubmit}
        disabled={isLoading || !prompt.trim()}
      />
    </div>
  );
};
