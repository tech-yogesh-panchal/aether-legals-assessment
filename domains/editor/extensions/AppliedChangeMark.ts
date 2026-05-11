import { Mark, mergeAttributes } from "@tiptap/core";

export const AppliedChangeMark = Mark.create({
  name: "appliedChangeMark",
  inclusive: false,

  addAttributes() {
    return {
      originalText: { default: "" },
    };
  },

  parseHTML() {
    return [{ tag: "span[data-type='applied-change']" }];
  },

  renderHTML({ HTMLAttributes }) {
    return [
      "span",
      mergeAttributes({ "data-type": "applied-change" }, HTMLAttributes),
      0,
    ];
  },
});
