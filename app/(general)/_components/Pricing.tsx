"use client";

import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { CheckCircle, Sparkles } from "lucide-react";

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
    <section
      className="relative py-14 px-4 sm:px-6 lg:px-10 bg-background border-t border-border/70"
      id="tarifs"
    >
      <div className="max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="mb-7 rounded-xl border border-border bg-muted/40 p-3.5 sm:p-4"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-semibold">
            <Sparkles className="w-4 h-4" />
            Offre de lancement
          </div>
          <p className="mt-3 text-sm sm:text-base text-muted-foreground">
            Tous les cours sont accessibles gratuitement au démarrage. Les formules ci-dessous indiquent la grille standard qui sera activée ensuite.
          </p>
        </motion.div>

        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="text-2xl sm:text-3xl font-bold text-foreground mb-6 text-center"
        >
          Des formules claires, sans surprise
        </motion.h2>

        <div className="grid sm:grid-cols-1 md:grid-cols-3 gap-3">
          {plans.map((plan) => (
            <motion.div
              key={plan.name}
              whileHover={{ scale: 1.02 }}
              transition={{ type: "spring", stiffness: 200 }}
              className={`rounded-xl p-4 border ${
                plan.highlight
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-muted/40 text-foreground border-border/70"
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-base sm:text-lg font-bold">{plan.name}</h3>
                {plan.highlight ? (
                  <span className="text-[10px] font-semibold rounded-full px-2 py-1 bg-primary-foreground/15 text-primary-foreground">Populaire</span>
                ) : null}
              </div>
              <p className={`mb-2 text-sm ${plan.highlight ? "text-primary-foreground/85" : "text-muted-foreground"}`}>
                {plan.description}
              </p>
              <p className="text-xl font-extrabold mb-3">{plan.price}</p>

              <ul className={`mb-4 space-y-1.5 text-sm ${plan.highlight ? "text-primary-foreground" : "text-muted-foreground"}`}>
                {plan.features.map((feature, idx) => (
                  <li key={idx} className="flex items-center gap-2">
                    <CheckCircle className={`w-4 h-4 ${plan.highlight ? "text-primary-foreground" : "text-primary"}`} />
                    {feature}
                  </li>
                ))}
              </ul>

              <Button variant={plan.highlight ? "secondary" : "default"} className="w-full text-sm h-10 rounded-xl">
                {plan.button}
              </Button>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
