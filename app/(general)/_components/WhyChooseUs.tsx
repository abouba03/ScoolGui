"use client";

import { motion } from "framer-motion";
import { BadgeCheck, Sparkles, ShieldCheck } from "lucide-react";

const features = [
  {
    icon: <BadgeCheck className="w-8 h-8 text-green-500" />,
    title: "Apprentissage Certifié",
    description: "Accédez à des cours validés par des experts avec des certificats reconnus.",
  },
  {
    icon: <Sparkles className="w-8 h-8 text-purple-500" />,
    title: "Interface Moderne & Intelligente",
    description: "Naviguez facilement grâce à une expérience utilisateur fluide et esthétique.",
  },
  {
    icon: <ShieldCheck className="w-8 h-8 text-blue-500" />,
    title: "Sécurité & Fiabilité",
    description: "Vos données sont protégées avec les meilleures technologies cloud et sécurité.",
  },
];

export const WhyChooseUs = () => {
  return (
    <section
      id="why"
      className="py-16 px-6 md:px-10 bg-primary/5 dark:bg-background border-t border-border transition-colors"
    >
      <div className="text-center mb-12">
        <h2 className="text-3xl md:text-4xl font-bold text-foreground">
          Pourquoi <span className="text-primary">nous choisir</span> ?
        </h2>
        <p className="mt-4 text-muted-foreground max-w-xl mx-auto">
          ScoolGui se distingue par son innovation, sa fiabilité et son approche centrée sur l&apos;étudiant.
        </p>
      </div>

      <div className="grid gap-10 md:grid-cols-3">
        {features.map((feature, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: index * 0.2 }}
            viewport={{ once: true }}
            className="bg-background border border-border p-6 rounded-xl shadow-md hover:scale-[1.03] transition-transform duration-300 text-center"
          >
            <div className="flex justify-center mb-4">
              {feature.icon}
            </div>
            <h3 className="text-xl font-semibold text-foreground mb-2">
              {feature.title}
            </h3>
            <p className="text-muted-foreground">
              {feature.description}
            </p>
          </motion.div>
        ))}
      </div>
    </section>
  );
};
