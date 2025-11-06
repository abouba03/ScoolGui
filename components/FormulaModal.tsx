"use client";

import { useState, useEffect } from "react";
import katex from "katex";
import "katex/dist/katex.min.css";

export default function FormulaModal({
  initialLatex = "",
  open,
  onClose,
  onInsert,
}: {
  initialLatex?: string;
  open: boolean;
  onClose: () => void;
  onInsert: (latex: string) => void;
}) {
  const [latex, setLatex] = useState(initialLatex);
  const [htmlPreview, setHtmlPreview] = useState<string>("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLatex(initialLatex || "");
  }, [initialLatex]);

  useEffect(() => {
    try {
      const rendered = katex.renderToString(latex || "\\; ", {
        throwOnError: false,
        trust: true,
      });
      setHtmlPreview(rendered);
      setError(null);
    } catch (e: any) {
      setHtmlPreview("");
      setError(e.message || "Erreur KaTeX");
    }
  }, [latex]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative z-10 w-full max-w-2xl bg-white dark:bg-zinc-900 rounded-lg shadow-lg p-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-lg font-semibold">Insérer une formule</h3>
          <button className="text-sm text-muted-foreground" onClick={onClose}>Fermer</button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-2">
            <textarea
              value={latex}
              onChange={(e) => setLatex(e.target.value)}
              className="w-full h-36 p-2 border rounded resize-none bg-white dark:bg-zinc-800"
              placeholder="Saisissez du LaTeX (ex: \\frac{a}{b})"
            />
            <div className="flex flex-wrap gap-2 mt-2">
              {/* Render buttons with KaTeX previews for commonly used symbols/snippets */}
              {[
                { latex: "\\frac{ }{ }", title: "\frac{a}{b}" },
                { latex: "\\sqrt{ }", title: "\\sqrt{x}" },
                { latex: "^{}", title: "exposant" },
                { latex: "_{}", title: "indice" },
                { latex: "\\sum", title: "\\sum" },
                { latex: "\\int", title: "\\int" },
                { latex: "\\alpha", title: "\\alpha" },
                { latex: "\\beta", title: "\\beta" },
                { latex: "\\pi", title: "\\pi" },
                { latex: "\\theta", title: "\\theta" },
                { latex: "\\le", title: "\\le" },
                { latex: "\\ge", title: "\\ge" },
                { latex: "\\infty", title: "\\infty" },
                { latex: "\\nabla", title: "\\nabla" },
                { latex: "\\partial", title: "\\partial" },
                { latex: "\\subset", title: "\\subset" },
                { latex: "\\supset", title: "\\supset" },
                { latex: "\\in", title: "\\in" },
                { latex: "\\notin", title: "\\notin" },
              ].map((s) => {
                let rendered = "";
                try {
                  rendered = (katex as any).renderToString(s.title, { throwOnError: false, trust: true });
                } catch (e) {
                  rendered = s.title;
                }

                return (
                  <button
                    key={s.latex}
                    type="button"
                    title={s.latex}
                    className="px-2 py-1 rounded bg-primary/10 text-primary text-sm"
                    onClick={() => setLatex((cur) => cur + s.latex)}
                    dangerouslySetInnerHTML={{ __html: rendered }}
                  />
                );
              })}
            </div>
          </div>

          <div className="md:col-span-1">
            <div className="p-2 border rounded min-h-[140px] bg-gray-50 dark:bg-zinc-800">
              <div dangerouslySetInnerHTML={{ __html: htmlPreview }} />
            </div>
            {error && <div className="text-sm text-destructive mt-2">{error}</div>}
            <div className="mt-3 flex gap-2">
              <button
                onClick={() => { onInsert(latex); onClose(); }}
                className="px-3 py-2 bg-primary text-white rounded"
              >
                Insérer
              </button>
              <button onClick={onClose} className="px-3 py-2 border rounded">
                Annuler
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
