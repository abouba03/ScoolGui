"use client";

import { useEffect, useRef, useState } from "react";
import katex from "katex";
import "katex/dist/katex.min.css";
import "quill/dist/quill.snow.css";

interface QuillViewerProps {
  html: string;
  className?: string;
}

const QuillViewer = ({ html, className }: QuillViewerProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [sanitizedHtml, setSanitizedHtml] = useState<string>("");
  const [isLoading, setIsLoading] = useState(true);
  const observerRef = useRef<MutationObserver | null>(null);

  // Import and sanitize HTML using DOMPurify
  useEffect(() => {
    if (!html) {
      setSanitizedHtml("<p>Contenu vide</p>");
      setIsLoading(false);
      return;
    }
    import("dompurify")
      .then((module) => {
        const DOMPurify = module.default;
        try {
          const sanitized = DOMPurify.sanitize(html, {
            ADD_ATTR: ["class", "data-value", "style"],
            ADD_TAGS: ["span"],
            // Autoriser tous les tags générés par l'éditeur Quill
            ALLOWED_TAGS: [
              "p", "h1", "h2", "h3", "h4", "h5", "h6",  // Tous les niveaux de titres
              "ul", "ol", "li",                          // Listes à puces et ordonnées
              "strong", "b", "em", "i", "u", "s", "del", // Gras, italique, souligné, barré
              "br", "span", "a", "sub", "sup", "pre",
              "blockquote", "code",                      // Citations et code
              "img", "figure", "figcaption",             // Images
              "table", "thead", "tbody", "tr", "th", "td", // Tableaux
              "div",                                     // Conteneurs
            ],
            ALLOWED_ATTR: ["class", "data-value", "style", "href", "target", "src", "alt", "width", "height"],
          });
          setSanitizedHtml(sanitized && sanitized.trim() ? sanitized : html);
        } catch (err) {
          console.error("DOMPurify sanitize error", err);
          setSanitizedHtml(html);
        }
      })
      .catch((err) => {
        console.error("Import DOMPurify failed", err);
        setSanitizedHtml(html);
      })
      .finally(() => setIsLoading(false));
  }, [html]);

  // Helper: render KaTeX for unrendered .ql-formula nodes inside a root element
  const renderFormulas = (root: HTMLElement) => {
    try {
      const formulas = root.querySelectorAll('.ql-formula:not([data-katex-rendered])');
      formulas.forEach((node) => {
        const el = node as HTMLElement;
        const latex = el.dataset.value;
        if (!latex) {
          el.setAttribute('data-katex-rendered', '1');
          return;
        }

        if (!root.contains(el)) return;

        const span = document.createElement('span');
        try {
          katex.render(latex, span, { throwOnError: false, strict: false });
          // copy attributes except data-value
          for (let i = 0; i < el.attributes.length; i++) {
            const attr = el.attributes[i];
            if (attr.name === 'data-value') continue;
            span.setAttribute(attr.name, attr.value);
          }
          span.setAttribute('data-katex-rendered', '1');
          el.replaceWith(span);
        } catch (err) {
          console.error('KaTeX render error', err);
          el.setAttribute('data-katex-rendered', '1');
        }
      });
    } catch (err) {
      console.error('QuillViewer renderFormulas error', err);
    }
  };

  // Imperatively set innerHTML when sanitizedHtml changes, and render formulas once.
  useEffect(() => {
    const container = containerRef.current;
    if (!container || isLoading || !sanitizedHtml) return;

    // skip if unchanged
    if ((container.dataset.__lastHtml || '') === sanitizedHtml) return;

    // clear and insert editor
    container.innerHTML = '';
    const editor = document.createElement('div');
    editor.className = 'ql-editor';
    editor.innerHTML = sanitizedHtml;

    // inject CSS for KaTeX sizing once (increase sizes for titles/options/results)
    const styleId = 'quillviewer-katex-style';
    if (!document.getElementById(styleId)) {
        const styleEl = document.createElement('style');
        styleEl.id = styleId;
        styleEl.innerHTML = `
          /* Slightly larger KaTeX for titles/options/results */
          .ql-editor .katex { font-size: 1.08em; line-height: 1; display: inline-block; vertical-align: middle; }
          .ql-editor .katex .katex-display { font-size: 1.2em; }
          /* Ensure block-level display formulas don't overflow */
          .ql-editor .katex-display { display: block; margin: 0.4em 0; }
          /* Remove default bottom margin from headings */
          .ql-editor h1, .ql-editor h2, .ql-editor h3, .ql-editor h4, .ql-editor h5, .ql-editor h6 {
            margin-bottom: 0 !important;
            padding-bottom: 0 !important;
          }
          /* Style lists properly */
          .ql-editor ul, .ql-editor ol {
            padding-left: 1.5em !important;
            margin: 0.5em 0 !important;
            list-style-position: outside !important;
          }
          .ql-editor ul {
            list-style-type: disc !important;
          }
          .ql-editor ol {
            list-style-type: decimal !important;
          }
          .ql-editor li {
            display: list-item !important;
            margin: 0.25em 0 !important;
          }
          .ql-editor ul > li::marker, .ql-editor ol > li::marker {
            color: inherit;
          }
        `;
        document.head.appendChild(styleEl);
    }

    container.appendChild(editor);
    container.dataset.__lastHtml = sanitizedHtml;

    // render formulas in the new content
    setTimeout(() => renderFormulas(editor), 0);

    // setup observer to render formulas added later
    if (!observerRef.current) {
      observerRef.current = new MutationObserver((mutations) => {
        mutations.forEach((mutation) => {
          if (mutation.type === 'childList') {
            if (mutation.addedNodes.length) {
              renderFormulas(container);
            }
          }
        });
      });
      observerRef.current.observe(container, { childList: true, subtree: true });
    }

    return () => {
      // disconnect observer on cleanup
      if (observerRef.current) {
        observerRef.current.disconnect();
        observerRef.current = null;
      }
    };
  }, [sanitizedHtml, isLoading]);

  return (
    <div ref={containerRef} className={`prose dark:prose-invert max-w-none whitespace-pre-wrap break-words ${className || ''}`}>
      {isLoading ? <div className="ql-editor"><p>Chargement...</p></div> : null}
    </div>
  );
};

export default QuillViewer;
