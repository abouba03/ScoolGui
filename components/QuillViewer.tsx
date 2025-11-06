"use client";

import { useEffect, useRef } from "react";
import DOMPurify from "dompurify";
import katex from "katex";
import "katex/dist/katex.min.css";
import "quill/dist/quill.snow.css";

interface QuillViewerProps {
  html: string;
  className?: string;
}

const QuillViewer = ({ html, className }: QuillViewerProps) => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const formulas = container.querySelectorAll(".ql-formula");
    formulas.forEach((node) => {
      const latex = (node as HTMLElement).dataset.value;
      if (!latex) return;

      const span = document.createElement("span");
      try {
        katex.render(latex, span, {
          throwOnError: false,
        });
        node.replaceWith(span);
      } catch (e) {
        console.error("Erreur de rendu KaTeX :", e);
      }
    });
  }, [html]);

  const sanitized = DOMPurify.sanitize(html || "<p>Contenu vide</p>", {
    ADD_ATTR: ["class", "data-value"],
  });

  return (
    <div ref={containerRef} className={`prose dark:prose-invert max-w-none whitespace-pre-wrap break-words ${className || ""}`}>
      {/* Wrap the HTML in a .ql-editor container so CSS rules targeting .ql-editor (lists, alignment, headers) apply */}
      <div className="ql-editor" dangerouslySetInnerHTML={{ __html: sanitized }} />
    </div>
  );
};

export default QuillViewer;
