import { create } from "zustand";
import type { DocumentState } from "@/domains/document/types";

interface DocumentStore extends DocumentState {
  setLoading: () => void;
  setReady: (html: string) => void;
  setError: (message: string) => void;
}

export const useDocumentStore = create<DocumentStore>((set) => ({
  html: null,
  status: "idle",
  error: null,

  setLoading: () => set({ status: "loading", error: null }),
  setReady: (html) => set({ html, status: "ready", error: null }),
  setError: (message) => set({ status: "error", error: message, html: null }),
}));
