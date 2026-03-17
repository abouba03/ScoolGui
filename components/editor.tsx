"use client";

import { useEffect, useRef, useState } from "react";
import Quill from "quill";
import katex from "katex";

import "katex/dist/katex.min.css";
import "quill/dist/quill.snow.css";
import FormulaModal from './FormulaModal';

// Attache KaTeX au window pour Quill
if (typeof window !== "undefined") {
  (window as any).katex = katex;
}

const Editor = ({
  onChange,
  value,
}: {
  onChange: (value: string) => void;
  value: string;
}) => {
  const editorRef = useRef<HTMLDivElement>(null);
  const quillRef = useRef<Quill | null>(null);
  const onChangeRef = useRef(onChange);

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  useEffect(() => {
      if (editorRef.current && !quillRef.current) {
        // Build toolbar with extended options
        const toolbarOptions: any[] = [
          [{ header: [1, 2, 3, false] }],
          // [{ size: ["small", false, "large", "huge"] }],
          [{ align: [] }],
          ["bold", "italic", "underline", "strike"],
          [{ script: "sub" }, { script: "super" }],
          // ["blockquote", "code-block"],
          [{ list: "ordered" }, { list: "bullet" }],
          ["image"],//link
          [{ color: [] }, { background: [] }],
          ["formula"],
          ["clean"],
        ];

        const quillInstance = new Quill(editorRef.current, {
          theme: "snow",
          modules: {
            toolbar: toolbarOptions,
            formula: true,
          },
          placeholder: (editorRef.current as HTMLElement).dataset?.placeholder || undefined,
        });

        // Image handler: insert base64 from file input
  const toolbar = quillInstance.getModule("toolbar") as any;
  toolbar.addHandler("image", () => {
          const input = document.createElement("input");
          input.setAttribute("type", "file");
          input.setAttribute("accept", "image/*");
          input.onchange = async () => {
            const file = input.files && input.files[0];
            if (!file) return;
            const reader = new FileReader();
            reader.onload = (e) => {
              const base64 = e.target?.result;
              const range = quillInstance.getSelection(true);
              quillInstance.insertEmbed(range ? range.index : 0, "image", base64);
              // move cursor after image
              if (range) quillInstance.setSelection(range.index + 1);
            };
            reader.readAsDataURL(file);
          };
          input.click();
        });

  quillRef.current = quillInstance;

        // If we have initial value (or autosaved), paste it
        quillInstance.clipboard.dangerouslyPasteHTML(value || "");
        // Add a toolbar handler for 'formula' to open our modal by triggering a click event on the editor wrapper.
        // We'll handle modal state in React and insert embeds accordingly.
        const origFormulaHandler = (toolbar as any).handlers && (toolbar as any).handlers["formula"];
        (toolbar as any).addHandler("formula", () => {
          // dispatch a custom event so React can open the modal (we'll listen for it below)
          const ev = new CustomEvent("openQuillFormulaModal");
          window.dispatchEvent(ev);
        });

        quillInstance.on("text-change", () => {
          onChangeRef.current(quillInstance.root.innerHTML);
        });
      }
    }, [value]);

  // Modal state and insert handler
  const [formulaOpen, setFormulaOpen] = useState(false);

  useEffect(() => {
    const handler = () => setFormulaOpen(true);
    window.addEventListener("openQuillFormulaModal", handler as EventListener);
    return () => window.removeEventListener("openQuillFormulaModal", handler as EventListener);
  }, []);

  const handleInsertFormula = (latex: string) => {
    const q = quillRef.current;
    if (!q) return;
    const range = q.getSelection(true);
    q.insertEmbed(range ? range.index : 0, "formula", latex);
    if (range) q.setSelection(range.index + 1);
  };

  return (
    <div className="w-full max-w-4xl mx-auto">
      <div
        ref={editorRef}
        className="bg-white dark:bg-zinc-900 text-black dark:text-white rounded-lg shadow-md border border-border min-h-[300px] max-h-[500px] overflow-auto px-4 py-2"
      />
      <FormulaModal
        open={formulaOpen}
        onClose={() => setFormulaOpen(false)}
        onInsert={(latex) => { handleInsertFormula(latex); setFormulaOpen(false); }}
      />
    </div>
  );
};

export default Editor;
