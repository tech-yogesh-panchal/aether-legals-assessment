import { Mark } from "@tiptap/core";

export const ProcessingMark = Mark.create({
  name: "pendingMark",

  addAttributes() {
    return {
      suggestionId: { default: null },
    };
  },

  parseHTML() {
    return [{ tag: "span[data-pending]" }];
  },

  renderHTML({ HTMLAttributes }) {
    return [
      "span",
      {
        "data-pending": "true",
        "data-suggestion-id": HTMLAttributes.suggestionId,
        class: "bg-sky-100 rounded-sm px-[2px] animate-pulse",
      },
      0,
    ];
  },
});
