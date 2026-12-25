import React from "react";

export function extractTextFromReactNode(node: React.ReactNode): string {
  if (node === null || node === undefined || typeof node === "boolean") {
    return "";
  }
  if (typeof node === "string" || typeof node === "number") {
    return String(node);
  }
  if (Array.isArray(node)) {
    return node.map(extractTextFromReactNode).join("");
  }
  if (React.isValidElement<{ children?: React.ReactNode }>(node)) {
    return extractTextFromReactNode(node.props.children);
  }
  return "";
}

export function githubHeadingSlug(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[`*_~]/g, "")
    .replace(/[^\p{L}\p{M}\p{N}\s-]/gu, "")
    .replace(/\s/g, "-");
}

interface MdastNode {
  type: string;
  value?: string;
  children?: MdastNode[];
}

const CALLOUT_MAP: Record<string, string> = {
  "[!CAUTION]": "🚨 ",
  "[!WARNING]": "⚠️ ",
  "[!IMPORTANT]": "📌 ",
  "[!NOTE]": "ℹ️ ",
  "[!TIP]": "💡 ",
};

/**
 * Remark plugin that safely converts `<br>` / `<br/>` HTML tokens (commonly used inside
 * Markdown tables) into native mdast `break` nodes, and replaces GitHub callout tags
 * like `[!CAUTION]` with readable icons.
 */
export function remarkCleanMarkdownFeatures() {
  return (tree: MdastNode) => {
    const walk = (node: MdastNode) => {
      if (node.type === "html" && typeof node.value === "string") {
        if (/^<br\s*\/?>$/i.test(node.value.trim())) {
          node.type = "break";
          delete node.value;
          return;
        }
      }
      if (node.type === "text" && typeof node.value === "string") {
        for (const [tag, icon] of Object.entries(CALLOUT_MAP)) {
          if (node.value.includes(tag)) {
            node.value = node.value.split(tag).join(icon).replace(/\s{2,}/g, " ");
          }
        }
      }
      if (Array.isArray(node.children)) {
        for (const child of node.children) {
          walk(child);
        }
      }
    };
    walk(tree);
  };
}
