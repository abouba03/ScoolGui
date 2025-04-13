"use client";

import { useEffect, useRef, useState } from "react";
import Quill from "quill";
import "quill/dist/quill.snow.css";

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
            ["clean"],
          ],
        },
      });

      quillRef.current = quillInstance;

      // ⚠️ Insère proprement le contenu sans casser la toolbar
      quillInstance.clipboard.dangerouslyPasteHTML(value || "");

      // 📡 Écoute les modifications
      quillInstance.on("text-change", () => {
        onChange(quillInstance.root.innerHTML);
      });
    }
  }, [onChange, value]);

  return <div ref={editorRef} />;
};

export default Editor;
