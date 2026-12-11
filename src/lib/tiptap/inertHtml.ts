import { DOMSerializer } from "@tiptap/pm/model";
import type { Editor } from "@tiptap/react";

// Same output as editor.getHTML() but in a detached document. getHTML uses the
// page's document, so every <img> would start downloading its original file.
export function getInertHTML(editor: Editor): string {
  const doc = document.implementation.createHTMLDocument();
  const fragment = DOMSerializer.fromSchema(editor.schema).serializeFragment(
    editor.state.doc.content,
    { document: doc },
  );
  const container = doc.createElement("div");
  container.appendChild(fragment);
  return container.innerHTML;
}
