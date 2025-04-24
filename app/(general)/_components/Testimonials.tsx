"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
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
    <section className="py-20 px-6 bg-primary/5 dark:bg-background transition-colors" id="temoignages">
      <div className="max-w-4xl mx-auto text-center">
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-3xl font-bold text-foreground mb-10"
        >
          Ce que disent nos étudiants
        </motion.h2>

        <div className="relative">
          <AnimatePresence mode="wait">
            <motion.div
              key={current}
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -50 }}
              transition={{ duration: 0.6 }}
              className="bg-background border border-border p-8 rounded-xl shadow-lg mx-4 sm:mx-0 transition-colors"
            >
              <p className="text-muted-foreground italic text-lg mb-4">
                “{testimonials[current].text}”
              </p>
              <h4 className="text-xl font-semibold text-foreground">
                {testimonials[current].name}
              </h4>
              <p className="text-sm text-muted-foreground">{testimonials[current].school}</p>
            </motion.div>
          </AnimatePresence>

          <div className="absolute top-1/2 -translate-y-1/2 left-0 ml-2">
            <button
              onClick={prev}
              className="bg-background border border-border shadow hover:bg-primary/10 p-2 rounded-full transition"
            >
              <ChevronLeft className="w-5 h-5 text-foreground" />
            </button>
          </div>
          <div className="absolute top-1/2 -translate-y-1/2 right-0 mr-2">
            <button
              onClick={next}
              className="bg-background border border-border shadow hover:bg-primary/10 p-2 rounded-full transition"
            >
              <ChevronRight className="w-5 h-5 text-foreground" />
            </button>
          </div>
        </div>

        <div className="mt-6 flex justify-center gap-2">
          {testimonials.map((_, index) => (
            <div
              key={index}
              className={`h-2 w-2 rounded-full transition ${
                index === current ? "bg-green-600" : "bg-muted-foreground/40"
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
};
