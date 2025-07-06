"use client"

import { motion } from "framer-motion"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { CirclePlay } from "lucide-react"
import Link from "next/link"

export const Hero = () => {
  return (
    <section
      id="home"
      className=" py-10 pt-20 px-6 lg:px-16 bg-primary/5 dark:bg-background transition-colors"
    >
      <div className="max-w-7xl mx-auto flex flex-col lg:flex-row items-center justify-between gap-8">
        <motion.div
          className="text-center lg:text-left space-y-6"
          initial={{ opacity: 0, x: -60 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
        >
          <h1 className="text-4xl md:text-5xl font-extrabold text-foreground leading-tight">
            Apprenez plus vite avec{" "}
            <span className="text-primary">ScoolGui</span>
          </h1>
          <p className="text-muted-foreground text-lg max-w-xl mx-auto lg:mx-0">
            Une plateforme intelligente pour étudier, s’exercer, et s’évaluer dans un univers moderne et interactif.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4">
            <Button className="rounded-full px-6 py-3 text-lg">
              <Link href="/scoolgui">
                Commencer maintenant
              </Link>
            </Button>
            <div className="flex items-center gap-2 cursor-pointer text-primary hover:underline">
              <CirclePlay className="w-6 h-6" />
              <span>Voir la démo</span>
            </div>
          </div>
        </motion.div>

        <motion.div
          className="relative w-full max-w-lg "
          initial={{ opacity: 0, x: 60 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
        >
          <Image
            src="/hero1.png"
            alt="Plateforme éducative ScoolGui avec étudiants interagissant sur des écrans numériques"
            width={500}
            height={300}
            className="rounded-xl shadow-lg"
          />
        </motion.div>
      </div>
    </section>
  )
}