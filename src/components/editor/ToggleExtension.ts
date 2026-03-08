import { Node, mergeAttributes } from "@tiptap/core";

declare module "@tiptap/core" {
  interface Commands<ReturnType> {
    toggleBlock: {
      setToggleBlock: () => ReturnType;
    };
  }
}

export const ToggleBlock = Node.create({
  name: "toggleBlock",
  group: "block",
  content: "block+",
  defining: true,

  addAttributes() {
    return {
      open: {
        default: true,
        parseHTML: (element: HTMLElement) => element.hasAttribute("open"),
        renderHTML: (attributes: Record<string, any>) => {
          if (attributes.open) {
            return { open: "true" };
          }
          return {};
        },
      },
    };
  },

  parseHTML() {
    return [{ tag: "details" }];
  },

  renderHTML({ HTMLAttributes }) {
    return [
      "details",
      mergeAttributes(HTMLAttributes, { class: "toggle-block" }),
      ["summary", { class: "toggle-summary" }, "Click to toggle"],
      ["div", { class: "toggle-content" }, 0],
    ];
  },

  addNodeView() {
    return ({ node, editor, getPos }) => {
      const dom = document.createElement("details");
      dom.classList.add("toggle-block");
      if (node.attrs.open) {
        dom.setAttribute("open", "true");
      }

      const summary = document.createElement("summary");
      summary.classList.add("toggle-summary");
      summary.textContent = "Toggle";
      summary.addEventListener("click", (e) => {
        e.preventDefault();
        const pos = getPos();
        if (typeof pos === "number") {
          editor.commands.command(({ tr }) => {
            tr.setNodeAttribute(pos, "open", !dom.hasAttribute("open"));
            return true;
          });
          if (dom.hasAttribute("open")) {
            dom.removeAttribute("open");
          } else {
            dom.setAttribute("open", "true");
          }
        }
      });

      const contentDOM = document.createElement("div");
      contentDOM.classList.add("toggle-content");

      dom.appendChild(summary);
      dom.appendChild(contentDOM);

      return { dom, contentDOM };
    };
  },

  addCommands() {
    return {
      setToggleBlock:
        () =>
        ({ commands }) => {
          return commands.wrapIn(this.name);
        },
    };
  },
});
