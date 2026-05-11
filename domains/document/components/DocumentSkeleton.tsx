"use client";

export const DocumentSkeleton = () => {
  return (
    <div className="w-full max-w-3xl mx-auto px-6 py-8 space-y-5 animate-pulse">
      <div className="h-7 w-2/5 rounded-md bg-slate-200" />
      <div className="space-y-2">
        <div className="h-4 w-full rounded bg-slate-100" />
        <div className="h-4 w-11/12 rounded bg-slate-100" />
        <div className="h-4 w-full rounded bg-slate-100" />
        <div className="h-4 w-3/4 rounded bg-slate-100" />
      </div>
      <div className="h-5 w-1/3 rounded-md bg-slate-200 mt-6" />
      <div className="space-y-2">
        <div className="h-4 w-full rounded bg-slate-100" />
        <div className="h-4 w-10/12 rounded bg-slate-100" />
        <div className="h-4 w-full rounded bg-slate-100" />
        <div className="h-4 w-9/12 rounded bg-slate-100" />
      </div>
      <div className="h-5 w-2/5 rounded-md bg-slate-200 mt-4" />
      <div className="space-y-2">
        <div className="h-4 w-full rounded bg-slate-100" />
        <div className="h-4 w-full rounded bg-slate-100" />
        <div className="h-4 w-8/12 rounded bg-slate-100" />
      </div>
    </div>
  );
};
