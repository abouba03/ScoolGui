"use client";

import { motion } from "framer-motion";
import Image from "next/image";

const stats = [
  { label: "Vues", value: "20M+" },
  { label: "Étudiants", value: "50K+" },
  { label: "Certificats", value: "4K+" },
];

const partners = [
  "/partenaires/5.png",
  "/partenaires/4.png",
  "/partenaires/3.png",
  "/partenaires/2.png",
  "/partenaires/1.png",
];

export const StatsAndPartners = () => {
  return (
    <section className="py-12 px-6 md:px-10 bg-primary/5 dark:bg-background border-t border-border transition-colors">
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7 }}
        viewport={{ once: true }}
        className="text-center"
      >
        <div className="flex flex-wrap justify-center gap-8 mb-10">
          {stats.map((stat, index) => (
            <div key={index} className="flex flex-col items-center">
              <p className="text-3xl font-bold text-primary">{stat.value}</p>
              <p className="text-muted-foreground text-sm">{stat.label}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-3 md:grid-cols-5 items-center justify-center gap-4">
          {partners.map((logo, index) => (
            <motion.div
              key={index}
              whileHover={{ scale: 1.1 }}
              className="flex justify-center"
            >
              <Image
                src={logo}
                alt={`logo-${index}`}
                width={100}
                height={40}
                className="opacity-80 hover:opacity-100 transition"
              />
            </motion.div>
          ))}
        </div>
      </motion.div>
    </section>
  );
};
