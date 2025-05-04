"use client";

import { motion, useMotionValue, useSpring, useTransform, useInView } from "framer-motion";
import { useEffect, useRef } from "react";
import { Users, BookOpenCheck, Brain } from "lucide-react";

const stats = [
  {
    icon: Users,
    label: "Étudiants actifs",
    value: 1000,
  },
  {
    icon: BookOpenCheck,
    label: "Cours suivis",
    value: 3000,
  },
  {
    icon: Brain,
    label: "IA éducative",
    value: "Gratuite",
  },
];

// ✅ Composant de compteur animé
const AnimatedCounter = ({ target }: { target: number }) => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true });
  const motionVal = useMotionValue(0);
  const springVal = useSpring(motionVal, { duration: 2 });
  const displayVal = useTransform(springVal, (latest) =>
    Math.floor(latest).toLocaleString("fr-FR")
  );

  useEffect(() => {
    if (isInView) {
      motionVal.set(target);
    }
  }, [isInView, motionVal, target]);

  return (
    <motion.span ref={ref}>
      {displayVal}
    </motion.span>
  );
};

export const StatsAndCommunity = () => {
  return (
    <section className="relative py-4  px-6 sm:px-10 bg-gradient-to-b from-primary/5 via-background to-background dark:from-background dark:via-background dark:to-black transition-colors border-t border-border">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        viewport={{ once: true }}
        className="max-w-5xl mx-auto text-center space-y-14"
      >
        <div className="space-y-3">
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground">
            Une communauté éducative qui grandit chaque jour
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto text-sm sm:text-base">
            Notre mission est de démocratiser l&apos;accès à une éducation de qualité avec des outils modernes et accessibles à tous.
          </p>
        </div>

        {/* 📊 Statistiques */}
        <div className="grid gap-8 sm:grid-cols-1 md:grid-cols-3">
          {stats.map((stat, i) => (
            <motion.div
              key={i}
              whileHover={{ scale: 1.05 }}
              transition={{ type: "spring", stiffness: 300 }}
              className="rounded-xl bg-card shadow-lg border border-border p-6 space-y-4 text-center hover:shadow-xl transition"
            >
              <div className="flex items-center justify-center mx-auto w-14 h-14 rounded-full bg-primary/10 dark:bg-white/10">
                <stat.icon className="w-6 h-6 text-primary" />
              </div>

              <p className="text-2xl font-bold text-foreground">
                {typeof stat.value === "number" ? (
                  <AnimatedCounter target={stat.value} />
                ) : (
                  stat.value
                )}
              </p>
              <p className="text-sm text-muted-foreground">{stat.label}</p>
            </motion.div>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.5 }}
          className="text-sm text-muted-foreground italic"
        >
          🤝 <span className="text-foreground font-medium">Les premiers partenaires officiels arrivent bientôt</span> – et vous pourriez en faire partie !
        </motion.div>
      </motion.div>
    </section>
  );
};
