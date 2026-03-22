"use client"

import { motion } from "framer-motion"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { CirclePlay, Mail } from "lucide-react"
import Link from "next/link"

export const Hero = () => {
  return (
    <section
      id="home"
      className="relative overflow-hidden pt-28 pb-16 px-4 sm:px-6 lg:px-12 bg-background"
    >
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute -top-28 -right-24 w-80 h-80 rounded-full bg-primary/10 blur-3xl" />
        <div className="absolute -bottom-20 -left-20 w-72 h-72 rounded-full bg-primary/10 blur-3xl" />
      </div>

      <div className="relative max-w-7xl mx-auto rounded-3xl border border-border/70 bg-muted/40 p-5 sm:p-8 lg:p-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
          <motion.div
            className="relative order-2 lg:order-1"
            initial={{ opacity: 0, x: -40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="absolute inset-0 grid grid-cols-3 gap-3 p-2">
              {Array.from({ length: 9 }).map((_, idx) => (
                <div key={idx} className="h-16 sm:h-20 rounded-full bg-background/60" />
              ))}
            </div>

            <div className="relative flex items-center justify-center min-h-[320px] sm:min-h-[380px]">
              <motion.div
                initial={{ rotate: -8, y: 20, opacity: 0 }}
                animate={{ rotate: -8, y: 0, opacity: 1 }}
                transition={{ delay: 0.15, duration: 0.55 }}
                className="absolute top-3 right-3 sm:right-8 z-20 bg-background border border-border rounded-2xl p-3 shadow-sm"
              >
                <p className="text-xs sm:text-sm font-semibold">+1200 élèves actifs</p>
                <p className="text-[11px] sm:text-xs text-muted-foreground">Progression suivie en temps réel</p>
              </motion.div>

              <motion.div
                initial={{ rotate: 6, y: -20, opacity: 0 }}
                animate={{ rotate: 6, y: 0, opacity: 1 }}
                transition={{ delay: 0.25, duration: 0.55 }}
                className="absolute bottom-2 left-2 sm:left-8 z-20 bg-background border border-border rounded-2xl p-3 shadow-sm"
              >
                <p className="text-xs sm:text-sm font-semibold">Mentor IA intégré</p>
                <p className="text-[11px] sm:text-xs text-muted-foreground">Disponible 24/7</p>
              </motion.div>

              <Image
                src="/hero1.png"
                alt="ScoolGui plateforme éducative moderne"
                width={560}
                height={380}
                className="relative z-10 w-full max-w-[520px] h-auto drop-shadow-sm"
                priority
              />
            </div>
          </motion.div>

          <motion.div
            className="order-1 lg:order-2 text-left"
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
          >
            <p className="text-sm font-semibold tracking-wide text-primary mb-3">Plateforme d&apos;apprentissage nouvelle génération</p>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-foreground leading-[1.05]">
              Des cours efficaces
              <br />
              pour élèves et étudiants
            </h1>
            <p className="text-muted-foreground text-base sm:text-lg mt-5 max-w-xl">
              Apprends avec des enseignants qualifiés, des slides interactifs, des quiz intelligents et un mentor IA qui t&apos;accompagne à chaque étape.
            </p>

            <div className="mt-7 flex flex-col sm:flex-row gap-3 sm:items-center max-w-xl">
              <div className="flex items-center gap-2 rounded-xl border border-border bg-background px-3 h-12 flex-1">
                <Mail className="w-4 h-4 text-muted-foreground" />
                <input
                  type="email"
                  placeholder="Ton email"
                  className="w-full bg-transparent outline-none text-sm text-foreground placeholder:text-muted-foreground"
                />
              </div>
              <Link href="/scoolgui" className="sm:flex-shrink-0">
                <Button className="h-12 px-6 rounded-xl w-full sm:w-auto">Commencer</Button>
              </Link>
            </div>

            <div className="mt-5 flex items-center gap-3 text-sm text-muted-foreground">
              <CirclePlay className="w-5 h-5 text-primary" />
              Démo interactive disponible dans ton espace élève
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}