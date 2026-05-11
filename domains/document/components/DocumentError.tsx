"use client";

import { AlertTriangle } from "lucide-react";
import { Button } from "@/shared/ui";
import { useDocumentStore } from "@/domains/document/store";

export const DocumentError = () => {
  const { error } = useDocumentStore();

  const handleRetry = () => {
    useDocumentStore.setState({ status: "idle", error: null });
  };

  return (
    <div className="flex flex-col items-center gap-5 py-24 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-red-500">
        <AlertTriangle className="h-6 w-6" />
      </div>
      <div className="space-y-1">
        <p className="font-semibold text-slate-900">Unable to load document</p>
        <p className="text-sm text-slate-500 max-w-xs">{error}</p>
      </div>
      <Button variant="outline" onClick={handleRetry}>
        Retry
      </Button>
    </div>
  );
};
