"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { landingFaqItems } from "@/lib/landing-content";

export const Faq = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <section className="py-14 px-4 sm:px-6 lg:px-10 bg-background transition-colors border-t border-border/70" id="faq">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-6">
          <p className="text-sm font-semibold text-primary">FAQ</p>
          <h2 className="text-2xl sm:text-3xl font-bold text-foreground mt-2">
            Réponses rapides à tes questions
          </h2>
        </div>

        <div className="space-y-2.5 text-left">
          {landingFaqItems.map((item, index) => (
            <div
              key={index}
              className="bg-background border border-border rounded-lg transition"
            >
              <button
                onClick={() => setOpenIndex(openIndex === index ? null : index)}
                className="w-full flex justify-between items-start gap-3 px-4 py-3 text-left"
              >
                <div className="flex items-start gap-3">
                  <span className="text-xs font-semibold rounded-full bg-primary/10 text-primary px-2 py-1 mt-0.5">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="font-medium text-foreground text-sm sm:text-base leading-tight">{item.q}</span>
                </div>
                <span className="text-xl font-bold text-muted-foreground leading-none mt-0.5">
                  {openIndex === index ? "−" : "+"}
                </span>
              </button>
              <AnimatePresence>
                {openIndex === index && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="px-4 pb-3 text-muted-foreground text-sm"
                  >
                    <div className="pl-10">{item.a}</div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};