import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { TooltipProvider } from "@/shared/ui";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Legal Studio — Document Editor",
  description: "Legal document editor with inline rewrite support",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-slate-50">
        <header className="sticky top-0 z-10 border-b border-slate-200 bg-white px-6 py-3 flex items-center justify-between">
          <span className="text-sm font-semibold tracking-tight text-slate-900">
            Legal Studio
          </span>
          <span className="text-sm text-slate-500">
            Select any text to apply edits
          </span>
        </header>
        <TooltipProvider>{children}</TooltipProvider>
      </body>
    </html>
  );
}
