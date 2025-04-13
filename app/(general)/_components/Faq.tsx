"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

const questions = [
  {
    q: "ScoolGui est-il vraiment gratuit ?",
    a: "Oui, vous pouvez commencer gratuitement avec l'accès à des cours de base. Pour débloquer tout le contenu, les fonctionnalités avancées, ou participer à des compétitions, un abonnement est requis.",
  },
  {
    q: "Comment suivre ma progression sur la plateforme ?",
    a: "Chaque leçon complétée, quiz terminé ou évaluation validée est automatiquement enregistrée dans votre espace personnel avec des statistiques détaillées.",
  },
  {
    q: "Quels types de contenus sont disponibles ?",
    a: "Vous trouverez des cours interactifs, des vidéos pédagogiques, des présentations de chapitres, des évaluations corrigées, des quiz, des classements, et bien plus.",
  },
  // {
  //   q: "Puis-je accéder à ScoolGui depuis mon téléphone ?",
  //   a: "Absolument. La plateforme est optimisée pour tous les appareils (mobile, tablette, ordinateur) et fonctionne même avec une connexion lente.",
  // },
  {
    q: "Puis-je participer à des compétitions ou des test pour les examens nationaux ?",
    a: "Oui ! ScoolGui propose des modes compétitifs comme des quiz live, des évaluations chronométrées, et des duels entre élèves pour booster la motivation.",
  },
  {
    q: "Quels sont les avantages des abonnements payants ?",
    a: "Les abonnements vous donnent accès à tous les cours premium, au soutien individuel, aux statistiques détaillées, aux certifications, et à des contenus exclusifs.",
  },
  // {
  //   q: "Puis-je suivre plusieurs matières en même temps ?",
  //   a: "Oui, vous pouvez suivre autant de cours et de matières que vous souhaitez, selon votre niveau, vos objectifs ou votre filière.",
  // },
];

export const Faq = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <section className="bg-white py-5 px-6" id="faq">
      <div className="max-w-4xl mx-auto space-y-5 text-center">
        <h2 className="text-3xl md:text-4xl font-bold text-gray-900">❓ Questions fréquentes</h2>

        <div className="space-y-2 text-left">
          {questions.map((item, index) => (
            <div key={index} className="border rounded-md shadow transition hover:shadow-lg">
              <button
                onClick={() => setOpenIndex(openIndex === index ? null : index)}
                className="w-full flex justify-between items-center px-6 py-4 text-left"
              >
                <span className="font-medium text-gray-800 text-base md:text-lg">{item.q}</span>
                <span className="text-xl font-bold text-gray-500">{openIndex === index ? "−" : "+"}</span>
              </button>
              <AnimatePresence>
                {openIndex === index && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="px-6 pb-4 text-gray-600 text-sm md:text-base"
                  >
                    {item.a}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
