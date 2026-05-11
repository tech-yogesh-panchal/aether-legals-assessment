import { Extension } from "@tiptap/core";
import { Plugin, PluginKey } from "@tiptap/pm/state";
import { Decoration, DecorationSet } from "@tiptap/pm/view";
import type { HighlightMeta } from "@/domains/editor/types";

export const selectionDecorationKey = new PluginKey<DecorationSet>(
  "selectionDecoration",
);

export const SelectionDecoration = Extension.create({
  name: "selectionDecoration",

  addProseMirrorPlugins() {
    return [
      new Plugin({
        key: selectionDecorationKey,
        state: {
          init: () => DecorationSet.empty,
          apply(tr, decorations) {
            decorations = decorations.map(tr.mapping, tr.doc);
            const meta = tr.getMeta(selectionDecorationKey) as
              | HighlightMeta
              | undefined;
            if (!meta) return decorations;
            if (meta.type === "clear") return DecorationSet.empty;
            const deco = Decoration.inline(meta.from, meta.to, {
              style:
                "background-color: var(--color-violet-200);" +
                "box-shadow: 0 0 0 4px var(--color-violet-200);" +
                "border-radius: 2px;",
            });
            return DecorationSet.create(tr.doc, [deco]);
          },
        },
        props: {
          decorations(state) {
            return selectionDecorationKey.getState(state);
          },
          handleDOMEvents: {
            blur(view) {
              const { from, to } = view.state.selection;
              if (from !== to) {
                queueMicrotask(() =>
                  view.dispatch(
                    view.state.tr.setMeta(selectionDecorationKey, {
                      type: "set",
                      from,
                      to,
                    }),
                  ),
                );
              }
              return false;
            },
            focus(view) {
              const decos = selectionDecorationKey.getState(view.state);
              if (decos && decos !== DecorationSet.empty) {
                queueMicrotask(() =>
                  view.dispatch(
                    view.state.tr.setMeta(selectionDecorationKey, {
                      type: "clear",
                    }),
                  ),
                );
              }
              return false;
            },
          },
        },
      }),
    ];
  },
});
