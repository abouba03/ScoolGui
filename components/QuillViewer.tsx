"use client";

import { useEffect, useRef } from "react";
import DOMPurify from "dompurify";
import katex from "katex";
import "katex/dist/katex.min.css";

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

  return (
    <div
      ref={containerRef}
      className={`prose dark:prose-invert max-w-none whitespace-pre-wrap break-words ${className || ""}`}
      dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(html || "<p>Contenu vide</p>") }}
    />
  );
};

export default QuillViewer;
