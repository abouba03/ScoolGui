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
    <section id="community" className="relative py-14 px-4 sm:px-6 lg:px-10 bg-background transition-colors border-t border-border/70">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        viewport={{ once: true }}
        className="max-w-6xl mx-auto text-center space-y-8"
      >
        <div className="space-y-3">
          <p className="text-sm font-semibold text-primary">Communauté ScoolGui</p>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
            Une dynamique collective qui fait progresser
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto text-sm sm:text-base">
            Notre mission est de démocratiser l&apos;accès à une éducation de qualité avec des outils modernes et accessibles à tous.
          </p>
        </div>

        <div className="grid gap-3 md:grid-cols-3">
          {stats.map((stat, i) => {
            const isCenter = i === 1;

            return (
              <motion.div
                key={i}
                whileHover={{ scale: 1.02 }}
                transition={{ type: "spring", stiffness: 280 }}
                className={`rounded-xl p-4 text-center transition border ${
                  isCenter
                    ? "bg-primary text-primary-foreground border-primary"
                    : "bg-muted/40 border-border/70"
                }`}
              >
                <div className={`flex items-center justify-center mx-auto w-10 h-10 rounded-lg border ${
                  isCenter ? "bg-primary-foreground/15 border-primary-foreground/30" : "bg-background border-border"
                }`}>
                  <stat.icon className={`w-5 h-5 ${isCenter ? "text-primary-foreground" : "text-primary"}`} />
                </div>

                <p className={`mt-3 text-2xl font-bold ${isCenter ? "text-primary-foreground" : "text-foreground"}`}>
                  {typeof stat.value === "number" ? (
                    <AnimatedCounter target={stat.value} />
                  ) : (
                    stat.value
                  )}
                </p>
                <p className={`text-sm mt-1 ${isCenter ? "text-primary-foreground/90" : "text-muted-foreground"}`}>{stat.label}</p>
              </motion.div>
            );
          })}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.5 }}
          className="text-sm text-muted-foreground"
        >
          <span className="text-foreground font-medium">Les premiers partenaires officiels arrivent bientôt</span> et vous pouvez faire partie des pionniers.
        </motion.div>
      </motion.div>
    </section>
  );
};
