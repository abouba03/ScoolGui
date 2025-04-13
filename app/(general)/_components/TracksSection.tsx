// components/landing/TracksSection.tsx
"use client";

import { TrackCard } from "./TrackCard";
import { Laptop2, Code, FlaskConical } from "lucide-react";

export const TracksSection = () => {
  return (
    <section className="py-20 px-6 lg:px-20 bg-[#0a0a0a] text-white relative">
      <div className="absolute inset-0 -z-10 opacity-10 bg-gradient-to-r from-green-400 via-blue-500 to-purple-600 blur-3xl" />

      <div className="text-center mb-12">
        <h2 className="text-3xl md:text-5xl font-bold">📚 Nos Parcours</h2>
        <p className="mt-2 text-gray-300 max-w-2xl mx-auto">
          Choisissez un parcours adapté à votre niveau et vos objectifs. Apprenez à votre rythme avec des ressources modernes.
        </p>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <TrackCard
          title="Développement Web"
          description="HTML, CSS, JavaScript, React, Next.js – tout ce qu’il faut pour devenir développeur frontend."
          icon={<Laptop2 className="w-8 h-8 text-cyan-400" />}
          delay={0.1}
        />
        <TrackCard
          title="Programmation Python"
          description="Apprenez la programmation Python de zéro, incluant les bases, les structures de données, l’IA et plus."
          icon={<Code className="w-8 h-8 text-yellow-400" />}
          delay={0.3}
        />
        <TrackCard
          title="Sciences & Prépas"
          description="Des parcours en physique, chimie et mathématiques pour les élèves en terminale ou préparation."
          icon={<FlaskConical className="w-8 h-8 text-pink-500" />}
          delay={0.5}
        />
      </div>
    </section>
  );
};
