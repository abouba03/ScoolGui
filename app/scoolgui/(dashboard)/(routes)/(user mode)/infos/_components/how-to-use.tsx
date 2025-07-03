"use client";

import { motion } from "framer-motion";
import { UserPlus, BookOpen, BrainCircuit, Trophy, ChevronRight } from "lucide-react";

const steps = [
  {
    icon: <UserPlus className="w-6 h-6" />,
    title: "1. Créer un compte",
    desc: "Inscris-toi gratuitement avec ton email pour débloquer tous les contenus de la plateforme.",
  },
  {
    icon: <BookOpen className="w-6 h-6" />,
    title: "2. Suivre les cours",
    desc: "Accède à des leçons claires sous forme de vidéos ou slides, organisées par matière et niveau.",
  },
  {
    icon: <BrainCircuit className="w-6 h-6" />,
    title: "3. S'entraîner avec des quiz",
    desc: "Teste tes connaissances avec des quiz interactifs corrigés automatiquement et reçois ton score immédiatement.",
  },
  {
    icon: <Trophy className="w-6 h-6" />,
    title: "4. Passer les examens",
    desc: "Prépare-toi aux vrais examens avec des sujets complets, corrigés et chronométrés pour une préparation optimale.",
  },
];

export const HowToUse = () => {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, x: -20 },
    visible: { opacity: 1, x: 0 }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center space-y-3"
      >
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
          Comment utiliser ScoolGui ?
        </h2>
        <p className="text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
          Suis ces étapes simples pour commencer ton parcours d'apprentissage
        </p>
      </motion.div>

      {/* Steps */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        className="space-y-4"
      >
        {steps.map((step, i) => (
          <motion.div
            key={i}
            variants={itemVariants}
            className="group"
          >
            <div className="p-5 rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 hover:shadow-md transition-all duration-300">
              <div className="flex items-start gap-4">
                {/* Icône */}
                <div className="flex-shrink-0 p-3 bg-gray-100 dark:bg-gray-700 rounded-lg text-gray-600 dark:text-gray-300">
                  {step.icon}
                </div>
                
                {/* Contenu */}
                <div className="flex-1 space-y-2">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                    {step.title}
                  </h3>
                  <p className="text-gray-600 dark:text-gray-300 text-sm leading-relaxed">
                    {step.desc}
                  </p>
                </div>

                {/* Flèche pour desktop */}
                <div className="hidden md:flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  <ChevronRight className="h-5 w-5 text-gray-400" />
                </div>
              </div>
            </div>

            {/* Connecteur pour mobile */}
            {i < steps.length - 1 && (
              <div className="md:hidden flex justify-center py-2">
                <div className="w-px h-8 bg-gradient-to-b from-gray-300 to-transparent dark:from-gray-600"></div>
              </div>
            )}
          </motion.div>
        ))}
      </motion.div>

    
    </div>
  );
};
