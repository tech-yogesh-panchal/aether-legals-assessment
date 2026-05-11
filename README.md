# Legal Studio — Document Editor

A legal document editor with inline text rewriting. Select any passage, provide an instruction, and the rewrite appears as a tracked change you can accept or reject.

---

## Setup

**Requirements:** Node.js 20+, npm

```bash
npm install
```

Create a `.env.local` file at the project root (see `.env.local.example`):

```
AI_API_KEY=your-api-key
AI_BASE_URL=https://openrouter.ai/api/v1/chat/completions
AI_MODEL=openai/gpt-4o
```

The app works with any OpenAI-compatible endpoint. Set `AI_BASE_URL` to the chat completions URL of your provider and `AI_MODEL` to the model ID it expects. Without these set, the document loads normally — only rewrites will return a graceful error.

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The document loads automatically.

---

## How It Works

### Loading the Document

The document (`public/document.docx`) is fetched client-side on page load and converted to HTML using [mammoth.js](https://github.com/mwilliamson/mammoth.js). Mammoth runs entirely in the browser — no server-side parsing needed.

The conversion preserves clause structure, headings (H1–H3), bold/italic, and lists. The resulting HTML is loaded directly into TipTap as the editor's initial content.

### Rewrite Flow

1. **Select** any text in the editor — a floating toolbar appears above the selection
2. **Type an instruction** — e.g. _"Make this more formal"_, _"Shorten to two sentences"_
3. **Press Enter or click Apply** — the selected text gets a pulse highlight while the request processes
4. The **tracked change appears inline**: original text struck through, proposed text highlighted, with Accept and Reject buttons alongside
5. **Accept** replaces the original with the proposed text (with a 5-second undo window). **Reject** restores the original.

If the request fails, an error card appears with a **Retry** button and the specific error message.

### Suggestion State

The core is a discriminated union state machine in `domains/suggestion/types/suggestion.ts`:

```typescript
type SuggestionState =
  | { status: "loading" }
  | { status: "pending"; proposedText: string }
  | { status: "error"; message: string };
```

Each status carries only the data it needs — TypeScript enforces exhaustive handling everywhere. The Zustand store (`domains/suggestion/store/suggestion.ts`) holds the active suggestion and exposes named transition functions (`startSuggestion`, `resolveSuggestion`, `failSuggestion`, `acceptSuggestion`, `rejectSuggestion`). State only ever moves forward through these functions.

### Tracked Change in TipTap

When a suggestion is pending, the original text is replaced with a custom **ProposalNode** — a TipTap inline atom node rendered via `ReactNodeViewRenderer`. The node stores `originalText` and `proposedText` as attributes and renders both inline:

```
~~original text~~  →  proposed text  [✓] [✗]
```

On Accept, the node is replaced with plain text carrying an `appliedChangeMark` (for undo tracking). On Reject, the original text is restored. The editor never holds stale state.

---

## TypeScript

TypeScript is used throughout — no `any`, no type assertions in hot paths.

The discriminated union on `SuggestionState` is the centrepiece: each variant carries exactly the data it needs. Component props are typed against those variants, so the compiler prevents accessing `proposedText` when the status is `loading`.

---

## Bonus Features

- **Undo after accept** — a toast appears for 5 seconds after accepting. Clicking Undo finds the `appliedChangeMark` in the document and restores the original text. Suggestion transactions are excluded from TipTap's undo history so Ctrl/⌘-Z never accidentally reverts a rewrite.

---

## What I'd Improve With More Time

- **Multiple simultaneous suggestions** — the store structure already supports a `Map<id, Suggestion>` with minimal refactoring
- **Streaming response** — render proposed text word-by-word to make loading feel instant
- **Multi-paragraph selection** — currently assumes single-paragraph selections; cross-paragraph rewrites need a more sophisticated ProseMirror transaction
- **Suggestion history panel** — a sidebar log of all accepted/rejected changes with timestamps
- **DOCX conversion fidelity** — more accurate style mapping for edge-case formatting
