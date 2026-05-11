import { create } from "zustand";
import type { Suggestion, SelectionRange, SuggestionState, LastAcceptedChange } from "@/domains/suggestion/types";

interface SuggestionStore {
  suggestion: Suggestion | null;
  lastAcceptedChange: LastAcceptedChange | null;

  startSuggestion: (range: SelectionRange, instruction: string, surroundingContext?: Record<string, unknown>) => string;
  resolveSuggestion: (id: string, proposedText: string) => void;
  failSuggestion: (id: string, message: string) => void;
  acceptSuggestion: (id: string) => void;
  rejectSuggestion: (id: string) => void;
  clearSuggestion: () => void;
  setLastAcceptedChange: (change: LastAcceptedChange) => void;
  clearLastAcceptedChange: () => void;
}

const transition = (
  current: Suggestion | null,
  id: string,
  nextState: SuggestionState,
): Suggestion | null => {
  if (!current || current.id !== id) return current;
  return { ...current, state: nextState };
};

export const useSuggestionStore = create<SuggestionStore>((set) => ({
  suggestion: null,
  lastAcceptedChange: null,

  startSuggestion: (range, instruction, surroundingContext) => {
    const id = crypto.randomUUID();
    const suggestion: Suggestion = {
      id,
      instruction,
      originalText: range.text,
      selectionRange: range,
      surroundingContext,
      createdAt: new Date(),
      state: { status: "loading" },
    };
    set({ suggestion });
    return id;
  },

  resolveSuggestion: (id, proposedText) =>
    set((s) => ({
      suggestion: transition(s.suggestion, id, {
        status: "pending",
        proposedText,
      }),
    })),

  failSuggestion: (id, message) =>
    set((s) => ({
      suggestion: transition(s.suggestion, id, { status: "error", message }),
    })),

  acceptSuggestion: (id) =>
    set((s) => ({
      suggestion: s.suggestion?.id === id ? null : s.suggestion,
    })),

  rejectSuggestion: (id) =>
    set((s) => ({
      suggestion: s.suggestion?.id === id ? null : s.suggestion,
    })),

  clearSuggestion: () => set({ suggestion: null }),

  setLastAcceptedChange: (change) => set({ lastAcceptedChange: change }),
  clearLastAcceptedChange: () => set({ lastAcceptedChange: null }),
}));
