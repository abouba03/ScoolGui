"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Quote } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const testimonials = [
  {
    name: "Fatou Diallo",
    text: "Grâce à ScoolGui, j'ai pu progresser à mon rythme et réussir mes examens avec confiance !",
    school: "Lycée Yimbaya",
  },
  {
    name: "Mohamed Camara",
    text: "La plateforme est intuitive, les cours sont clairs et les profs réactifs. Je recommande !",
    school: "Collège Kipé",
  },
  {
    name: "Aissatou Bah",
    text: "Un vrai changement dans ma manière d'apprendre. Merci à toute l'équipe ScoolGui ❤️",
    school: "Lycée 2 Octobre",
  },
  {
    name: "Ibrahima Sylla",
    text: "Les quiz interactifs et les explications claires m’ont beaucoup aidé à comprendre mes cours.",
    school: "Collège Taouyah",
  },
  {
    name: "Mariam Keita",
    text: "J’adore les fonctionnalités de progression et le support très réactif !",
    school: "Lycée 1er Mars",
  },
  {
    name: "Alpha Barry",
    text: "ScoolGui m’a permis de réviser efficacement même en déplacement.",
    school: "Lycée Donka",
  },
];

export const Testimonials = () => {
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrent((prev) => (prev + 1) % testimonials.length);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const prev = () => {
    setCurrent((prev) => (prev - 1 + testimonials.length) % testimonials.length);
  };

  const next = () => {
    setCurrent((prev) => (prev + 1) % testimonials.length);
  };

  return (
    <section className="py-14 px-4 sm:px-6 lg:px-10 bg-background transition-colors border-t border-border/70" id="temoignages">
      <div className="max-w-5xl mx-auto grid lg:grid-cols-[0.9fr_1.1fr] gap-4 lg:gap-5 items-stretch">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          whileInView={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
          viewport={{ once: true }}
          className="rounded-xl border border-border/70 bg-muted/40 p-4"
        >
          <p className="text-sm font-semibold text-primary">Témoignages</p>
          <h2 className="text-2xl sm:text-3xl font-bold text-foreground mt-2 leading-tight">
            Des résultats qui parlent d’eux-mêmes
          </h2>
          <p className="text-muted-foreground mt-4">
            Nos élèves apprécient la clarté des cours, la flexibilité et le suivi personnalisé.
          </p>

          <div className="mt-6 flex items-center gap-2">
            <button
              onClick={prev}
              className="inline-flex items-center justify-center w-10 h-10 rounded-full border border-border bg-background hover:bg-primary/10 transition"
              aria-label="Témoignage précédent"
            >
              <ChevronLeft className="w-5 h-5 text-foreground" />
            </button>
            <button
              onClick={next}
              className="inline-flex items-center justify-center w-10 h-10 rounded-full border border-border bg-background hover:bg-primary/10 transition"
              aria-label="Témoignage suivant"
            >
              <ChevronRight className="w-5 h-5 text-foreground" />
            </button>
          </div>

          <div className="mt-4 flex gap-2">
            {testimonials.map((_, index) => (
              <div
                key={index}
                className={`h-1.5 rounded-full transition-all ${index === current ? "w-8 bg-primary" : "w-3 bg-muted-foreground/30"}`}
              />
            ))}
          </div>
        </motion.div>

        <div className="relative">
          <AnimatePresence mode="wait">
            <motion.div
              key={current}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.45 }}
              className="h-full rounded-xl border border-border/70 bg-background p-5 sm:p-6"
            >
              <Quote className="w-7 h-7 text-primary/70 mb-3" />
              <p className="text-foreground text-base sm:text-lg leading-relaxed mb-5">
                “{testimonials[current].text}”
              </p>
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-full bg-primary/15 border border-primary/20" />
                <div>
                  <h4 className="text-base sm:text-lg font-semibold text-foreground">
                    {testimonials[current].name}
                  </h4>
                  <p className="text-sm text-muted-foreground">{testimonials[current].school}</p>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
};