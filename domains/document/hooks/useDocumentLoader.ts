"use client";

import { useEffect } from "react";
import { useDocumentStore } from "@/domains/document/store";
import { parseDocxFromArrayBuffer } from "@/domains/document/utils";
import { DOCUMENT_URL } from "@/domains/document/config";

export const useDocumentLoader = () => {
  const { status, setLoading, setReady, setError } = useDocumentStore();

  useEffect(() => {
    if (status !== "idle") return;

    const load = async () => {
      setLoading();
      try {
        const response = await fetch(DOCUMENT_URL);
        if (!response.ok) {
          throw new Error(`Failed to fetch document (${response.status})`);
        }

        const buffer = await response.arrayBuffer();
        const { html, warnings } = await parseDocxFromArrayBuffer(buffer);

        if (process.env.NODE_ENV === "development" && warnings.length > 0) {
          console.warn("[mammoth] parse warnings:", warnings);
        }

        if (!html.trim()) {
          throw new Error("Document appears to be empty after parsing.");
        }

        setReady(html);
      } catch (error) {
        setError(
          error instanceof Error ? error.message : "Failed to load document.",
        );
      }
    };

    load();
  }, [status, setLoading, setReady, setError]);

  return useDocumentStore();
};
