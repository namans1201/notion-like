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
        parseHTML: (element: HTMLElement) =>
          element.getAttribute("data-open") === "true",
        renderHTML: (attributes: Record<string, any>) => {
          return { "data-open": attributes.open ? "true" : "false" };
        },
      },
    };
  },

  parseHTML() {
    return [{ tag: 'div[class="toggle-block"]' }];
  },

  renderHTML({ HTMLAttributes }) {
    return [
      "div",
      mergeAttributes(HTMLAttributes, { class: "toggle-block" }),
      ["div", { class: "toggle-summary" }, "Toggle"],
      ["div", { class: "toggle-content" }, 0],
    ];
  },

  addNodeView() {
    return ({ node, editor, getPos }) => {
      const dom = document.createElement("div");
      dom.classList.add("toggle-block");
      dom.setAttribute("data-open", node.attrs.open ? "true" : "false");

      const summary = document.createElement("div");
      summary.classList.add("toggle-summary");
      summary.textContent = "Toggle";
      summary.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        const pos = getPos();
        if (typeof pos === "number") {
          const isOpen = dom.getAttribute("data-open") === "true";
          const newOpen = !isOpen;
          dom.setAttribute("data-open", newOpen ? "true" : "false");
          editor.commands.command(({ tr }) => {
            tr.setNodeAttribute(pos, "open", newOpen);
            return true;
          });
        }
      });

      const contentDOM = document.createElement("div");
      contentDOM.classList.add("toggle-content");

      dom.appendChild(summary);
      dom.appendChild(contentDOM);

      return {
        dom,
        contentDOM,
        update: (updatedNode) => {
          if (updatedNode.type.name !== "toggleBlock") return false;
          dom.setAttribute(
            "data-open",
            updatedNode.attrs.open ? "true" : "false"
          );
          return true;
        },
      };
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
