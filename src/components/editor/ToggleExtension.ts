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
        renderHTML: (attributes: Record<string, unknown>) => {
          return { "data-open": attributes.open ? "true" : "false" };
        },
      },
      title: {
        default: "Toggle",
        parseHTML: (element: HTMLElement) =>
          element.getAttribute("data-title") || "Toggle",
        renderHTML: (attributes: Record<string, unknown>) => {
          return { "data-title": typeof attributes.title === "string" ? attributes.title : "Toggle" };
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
      ["div", { class: "toggle-summary" }, HTMLAttributes["data-title"] || "Toggle"],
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

      const arrow = document.createElement("span");
      arrow.classList.add("toggle-arrow");
      arrow.addEventListener("click", (e) => {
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

      const titleInput = document.createElement("input");
      titleInput.type = "text";
      titleInput.classList.add("toggle-title-input");
      titleInput.value = node.attrs.title || "";
      titleInput.placeholder = "Untitled section";
      titleInput.setAttribute("aria-label", "Toggle title");
      titleInput.addEventListener("input", () => {
        const pos = getPos();
        if (typeof pos === "number") {
          editor.commands.command(({ tr }) => {
            tr.setNodeAttribute(pos, "title", titleInput.value);
            return true;
          });
        }
      });
      titleInput.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          titleInput.blur();
        }
        e.stopPropagation();
      });
      titleInput.addEventListener("mousedown", (e) => {
        e.stopPropagation();
      });
      titleInput.addEventListener("click", (e) => {
        e.stopPropagation();
      });

      summary.appendChild(arrow);
      summary.appendChild(titleInput);

      const contentDOM = document.createElement("div");
      contentDOM.classList.add("toggle-content");

      dom.appendChild(summary);
      dom.appendChild(contentDOM);

      return {
        dom,
        contentDOM,
        stopEvent: (event: Event) => {
          const target = event.target as HTMLElement | null;
          return target === titleInput;
        },
        update: (updatedNode) => {
          if (updatedNode.type.name !== "toggleBlock") return false;
          dom.setAttribute(
            "data-open",
            updatedNode.attrs.open ? "true" : "false"
          );
          if (titleInput.value !== updatedNode.attrs.title) {
            titleInput.value = updatedNode.attrs.title || "Toggle";
          }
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
