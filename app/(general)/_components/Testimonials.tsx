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
    <section className="bg-white py-20 px-6" id="temoignages">
      <div className="max-w-4xl mx-auto text-center">
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-3xl font-bold text-gray-900 mb-10"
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
              className="bg-gray-50 border border-gray-200 p-8 rounded-xl shadow-lg mx-4 sm:mx-0"
            >
              <p className="text-gray-700 italic text-lg mb-4">
                “{testimonials[current].text}”
              </p>
              <h4 className="text-xl font-semibold text-gray-900">
                {testimonials[current].name}
              </h4>
              <p className="text-sm text-gray-500">{testimonials[current].school}</p>
            </motion.div>
          </AnimatePresence>

          <div className="absolute top-1/2 -translate-y-1/2 left-0 ml-2">
            <button
              onClick={prev}
              className="bg-white border shadow hover:bg-gray-100 p-2 rounded-full"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
          </div>
          <div className="absolute top-1/2 -translate-y-1/2 right-0 mr-2">
            <button
              onClick={next}
              className="bg-white border shadow hover:bg-gray-100 p-2 rounded-full"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Indicateurs de position */}
        <div className="mt-6 flex justify-center gap-2">
          {testimonials.map((_, index) => (
            <div
              key={index}
              className={`h-2 w-2 rounded-full ${
                index === current ? "bg-green-600" : "bg-gray-300"
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
};
