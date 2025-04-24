"use client";

import { useEffect, useRef } from "react";
import Quill from "quill";
import katex from "katex";

import "katex/dist/katex.min.css";
import "quill/dist/quill.snow.css";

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

  useEffect(() => {
    if (editorRef.current && !quillRef.current) {
      const quillInstance = new Quill(editorRef.current, {
        theme: "snow",
        modules: {
          toolbar: [
            [{ header: [1, 2, 3, false] }],
            [{ align: [] }],
            ["bold", "italic", "underline", "strike"],
            [{ script: "sub" }, { script: "super" }],
            ["blockquote"],
            [{ list: "ordered" }, { list: "bullet" }],
            ["link", "image"],
            [{ color: [] }, { background: [] }],
            ["formula"],
            ["clean"],
          ],
          formula: true,
        },
      });

      quillRef.current = quillInstance;

      quillInstance.clipboard.dangerouslyPasteHTML(value || "");

      quillInstance.on("text-change", () => {
        onChange(quillInstance.root.innerHTML);
      });
    }
  }, [onChange, value]);

  return (
    <div className="w-full max-w-4xl mx-auto">
      <div
        ref={editorRef}
        className="bg-white dark:bg-zinc-900 text-black dark:text-white rounded-lg shadow-md border border-border min-h-[300px] max-h-[500px] overflow-auto px-4 py-2"
      />
    </div>
  );
};

export default Editor;
