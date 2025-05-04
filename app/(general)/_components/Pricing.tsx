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
      className="relative py-24 px-4 sm:px-6 bg-gradient-to-br from-primary/5 to-muted dark:from-background dark:to-background/70"
      id="tarifs"
    >
      {/* 🎉 Overlay d’annonce superposé */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: -10 }}
        whileInView={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="absolute z-30 inset-0 bg-white/70 dark:bg-black/50 backdrop-blur-md flex items-center justify-center px-4"
      >
        <div className="text-center space-y-4 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-4 py-1 bg-green-600/90 text-white rounded-full text-sm font-semibold shadow-md animate-pulse">
            <Sparkles className="w-4 h-4" />
            Offre de lancement – Cours 100% gratuits
          </div>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-foreground">
            🎁 Profitez gratuitement de tous nos cours
          </h2>
          <p className="text-muted-foreground text-sm sm:text-base">
            Pendant le premier mois, accédez à <strong>tous les cours</strong> et à notre <strong>IA éducative</strong> sans rien payer.<br />
            Seuls les tests pour les examens officiels sont payants.
          </p>
        </div>
      </motion.div>

      {/* 🔒 Tarifs floutés et réduits sur mobile */}
      <div className="relative z-10 max-w-6xl mx-auto mt-10 blur-sm pointer-events-none select-none opacity-50 overflow-hidden">
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="text-2xl sm:text-3xl font-bold text-foreground mb-6 text-center"
        >
          Nos formules pour tous les profils
        </motion.h2>

        <div className="grid sm:grid-cols-1 md:grid-cols-3 gap-6 sm:gap-4 max-h-[480px] sm:max-h-[320px] overflow-hidden px-2">
          {plans.map((plan) => (
            <motion.div
              key={plan.name}
              whileHover={{ scale: 1.03 }}
              transition={{ type: "spring", stiffness: 200 }}
              className={`rounded-xl p-4 sm:p-5 shadow-md border ${
                plan.highlight
                  ? "bg-green-600/90 text-white border-green-700"
                  : "bg-background/80 text-foreground border-border"
              }`}
            >
              <h3 className="text-lg sm:text-xl font-bold mb-1">{plan.name}</h3>
              <p className={`mb-2 text-sm ${plan.highlight ? "text-white/80" : "text-muted-foreground"}`}>
                {plan.description}
              </p>
              <p className="text-xl font-extrabold mb-3">{plan.price}</p>

              <ul className={`mb-4 space-y-1 text-sm ${plan.highlight ? "text-white" : "text-muted-foreground"}`}>
                {plan.features.slice(0, 3).map((feature, idx) => (
                  <li key={idx} className="flex items-center gap-2">
                    <CheckCircle className={`w-4 h-4 ${plan.highlight ? "text-white" : "text-green-600"}`} />
                    {feature}
                  </li>
                ))}
                {plan.features.length > 3 && (
                  <li className="text-xs opacity-60 italic">+ autres...</li>
                )}
              </ul>

              <Button variant={plan.highlight ? "secondary" : "default"} className="w-full text-sm">
                {plan.button}
              </Button>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
