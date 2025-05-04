"use client";

import { motion } from "framer-motion";
import { GraduationCap, BookOpen, ShieldCheck, BarChart3 } from "lucide-react";

const steps = [
  {
    icon: <GraduationCap className="w-6 h-6 text-primary" />,
    title: "Créer un compte",
    desc: "Inscris-toi gratuitement avec ton email pour débloquer tous les contenus.",
  },
  {
    icon: <BookOpen className="w-6 h-6 text-primary" />,
    title: "Suivre les cours",
    desc: "Accède à des leçons claires sous forme de vidéos ou slides, par matière et niveau.",
  },
  {
    icon: <ShieldCheck className="w-6 h-6 text-primary" />,
    title: "S'entraîner avec des quiz",
    desc: "Teste-toi avec des quiz corrigés automatiquement. Reçois ton score immédiatement.",
  },
  {
    icon: <BarChart3 className="w-6 h-6 text-primary" />,
    title: "Passer les examens blancs",
    desc: "Prépare-toi aux vrais examens avec des sujets complets, corrigés et chronométrés.",
  },
];

export const HowToUse = () => {
  return (
    <motion.div
      className="grid gap-6 md:grid-cols-2"
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      viewport={{ once: true }}
    >
      {steps.map((step, i) => (
        <motion.div
          key={i}
          className="rounded-xl border border-border bg-card/60 backdrop-blur-md p-5 shadow-sm hover:shadow-md transition"
          whileHover={{ scale: 1.02 }}
        >
          <div className="flex items-center gap-3 mb-2">
            <div className="bg-primary/10 p-2 rounded-full">
              {step.icon}
            </div>
            <h3 className="text-lg font-semibold text-foreground">{step.title}</h3>
          </div>
          <p className="text-muted-foreground text-sm">{step.desc}</p>
        </motion.div>
      ))}
    </motion.div>
  );
};
