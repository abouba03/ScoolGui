"use client";

import { motion } from "framer-motion";
import { CheckCircle2, MonitorPlay, Presentation, Brain, BarChart3, Users, Clock3, MessageSquare } from "lucide-react";

const virtualFeatures = [
  { icon: MonitorPlay, title: "Classe en direct", text: "Sessions virtuelles fluides avec interaction enseignant-élèves." },
  { icon: Presentation, title: "Slides interactives", text: "Contenu visuel clair, navigation slide par slide." },
  { icon: Brain, title: "Quiz intelligents", text: "Évaluations rapides avec feedback immédiat." },
  { icon: BarChart3, title: "Suivi de progression", text: "Vue précise des acquis et des chapitres à renforcer." },
  { icon: Users, title: "Collaboration de groupe", text: "Échanges, questions et apprentissage collectif." },
  { icon: Clock3, title: "Révision flexible", text: "Reprise des chapitres et entraînement à ton rythme." },
  { icon: MessageSquare, title: "Mentor IA", text: "Aide instantanée pour expliquer, corriger, orienter." },
];

const impacts = [
  "Pour l'élève: compréhension plus rapide avec des contenus guidés et structurés.",
  "Pour l'enseignant: suivi simplifié des performances et des difficultés réelles.",
  "Pour l'établissement: meilleure organisation pédagogique et montée en niveau globale.",
];

export const VirtualClassFeatures = () => {
  return (
    <section id="virtual-class" className="py-14 px-4 sm:px-6 lg:px-10 bg-background border-t border-border/70">
      <div className="max-w-6xl mx-auto space-y-8">
        <div className="text-center max-w-3xl mx-auto">
          <p className="text-sm font-semibold text-primary">Classe virtuelle ScoolGui</p>
          <h2 className="text-2xl sm:text-3xl font-bold text-foreground mt-2">
            Une classe moderne pour apprendre efficacement, partout
          </h2>
          <p className="text-sm sm:text-base text-muted-foreground mt-3">
            ScoolGui combine cours en ligne, mentor IA, quiz et suivi de progression pour transformer la façon d’enseigner et d’apprendre.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {virtualFeatures.map((item, index) => (
            <motion.div
              key={item.title}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: index * 0.04 }}
              viewport={{ once: true }}
              className="rounded-xl border border-border/70 bg-muted/35 p-3.5"
            >
              <div className="flex items-start gap-2.5">
                <div className="w-8 h-8 rounded-lg border border-border bg-background flex items-center justify-center shrink-0">
                  <item.icon className="w-4 h-4 text-primary" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-foreground">{item.title}</p>
                  <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">{item.text}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        <div className="rounded-xl border border-border/70 bg-muted/35 p-4 sm:p-5">
          <p className="text-sm font-semibold text-foreground mb-3">Comment ScoolGui aide concrètement</p>
          <div className="space-y-2">
            {impacts.map((text) => (
              <div key={text} className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-primary mt-0.5 shrink-0" />
                <p className="text-sm text-muted-foreground">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
