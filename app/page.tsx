"use client";

import { useDocumentLoader } from "@/domains/document/hooks";
import {
  DocumentSkeleton,
  DocumentError,
} from "@/domains/document/components";
import { DocumentEditor } from "@/domains/editor/components";

export default function Page() {
  const { status, html } = useDocumentLoader();

  if (status === "idle" || status === "loading") {
    return (
      <main className="flex-1 overflow-y-auto bg-slate-50 py-10">
        <DocumentSkeleton />
      </main>
    );
  }

  if (status === "error") {
    return (
      <main className="flex-1 overflow-y-auto bg-slate-50 py-10">
        <DocumentError />
      </main>
    );
  }

  return (
    <main className="flex-1 overflow-y-auto bg-slate-50 py-10 px-4">
      <DocumentEditor initialContent={html!} />
    </main>
  );
}
