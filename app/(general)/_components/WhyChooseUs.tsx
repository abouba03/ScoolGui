"use client";

import { motion } from "framer-motion";
import { BadgeCheck, Sparkles, ShieldCheck, Zap } from "lucide-react";

const features = [
  {
    icon: BadgeCheck,
    title: "Qualité pédagogique",
    description: "Cours structurés et validés par des experts.",
  },
  {
    icon: Sparkles,
    title: "Expérience fluide",
    description: "Interface claire, rapide et agréable à utiliser.",
  },
  {
    icon: ShieldCheck,
    title: "Fiable et sécurisé",
    description: "Données protégées et plateforme stable.",
  },
  {
    icon: Zap,
    title: "Progression accélérée",
    description: "Objectifs clairs, suivi continu et feedback immédiat.",
  },
];

export const WhyChooseUs = () => {
  return (
    <section
      id="features"
      className="py-14 px-4 sm:px-6 lg:px-10 bg-background border-t border-border/70 transition-colors"
    >
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-7 max-w-3xl mx-auto">
          <p className="text-sm font-semibold text-primary">Pourquoi ScoolGui</p>
          <h2 className="text-2xl sm:text-3xl font-bold text-foreground mt-2">
            Une plateforme pensée pour des résultats concrets
          </h2>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {features.map((feature, index) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: index * 0.05 }}
              viewport={{ once: true }}
              className="rounded-xl border border-border/70 bg-muted/35 p-3.5"
            >
              <div className="w-8 h-8 rounded-lg border border-border bg-background flex items-center justify-center mb-2">
                <feature.icon className="w-4 h-4 text-primary" />
              </div>
              <h3 className="text-sm font-semibold text-foreground">{feature.title}</h3>
              <p className="text-xs sm:text-sm text-muted-foreground mt-1">{feature.description}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
