"use client";

import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { CheckCircle } from "lucide-react";

const plans = [
  {
    name: "Gratuit",
    price: "0 GNF",
    description: "Pour découvrir la plateforme.",
    features: [
      "3 cours gratuits/mois",
      "Aucune carte bancaire requise",
      "Accès aux quiz publics",
      "Assistance communautaire",
    ],
    highlight: false,
    button: "Commencer",
  },
  {
    name: "Standard",
    price: "50.000 GNF/mois",
    description: "Pour les élèves réguliers.",
    features: [
      "Accès illimité aux cours",
      "Suivi de progression",
      "Examens blancs mensuels",
      "Certificat numérique",
      "Assistance par chat",
    ],
    highlight: true,
    button: "S'abonner",
  },
  {
    name: "Premium",
    price: "100.000 GNF/mois",
    description: "Pour une expérience élite.",
    features: [
      "Tout dans Standard",
      "Accès aux compétitions & défis",
      "Sessions VIP avec professeurs",
      "Analyse personnalisée des performances",
      "Support prioritaire 24/7",
    ],
    highlight: false,
    button: "Rejoindre",
  },
];

export const Pricing = () => {
  return (
    <section className="py-20 px-6 bg-primary/5 dark:bg-background transition-colors" id="tarifs">
      <div className="max-w-6xl mx-auto text-center">
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="text-3xl font-bold text-foreground mb-10"
        >
          Nos formules pour tous les profils
        </motion.h2>

        <div className="grid gap-8 md:grid-cols-3">
          {plans.map((plan, i) => (
            <motion.div
              key={plan.name}
              whileHover={{ scale: 1.05 }}
              transition={{ type: "spring", stiffness: 200 }}
              className={`rounded-xl p-6 shadow-xl border ${
                plan.highlight
                  ? "bg-green-600 text-white border-green-700"
                  : "bg-background text-foreground border-border"
              }`}
            >
              <h3 className="text-xl font-bold mb-2">{plan.name}</h3>
              <p className={`mb-3 ${plan.highlight ? "text-white/80" : "text-muted-foreground"}`}>
                {plan.description}
              </p>
              <p className="text-2xl font-extrabold mb-4">{plan.price}</p>

              <ul className={`mb-6 space-y-2 ${plan.highlight ? "text-white" : "text-muted-foreground"}`}>
                {plan.features.map((feature, idx) => (
                  <li key={idx} className="flex items-center gap-2 text-sm">
                    <CheckCircle className={`w-4 h-4 ${plan.highlight ? "text-white" : "text-green-600"}`} />
                    {feature}
                  </li>
                ))}
              </ul>

              <Button
                variant={plan.highlight ? "secondary" : "default"}
                className="w-full"
              >
                {plan.button}
              </Button>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
