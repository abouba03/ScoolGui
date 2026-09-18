"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { Sparkles, Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface WelcomeHeroProps {
  firstName?: string | null;
  lastName?: string | null;
  imageUrl?: string | null;
  email?: string | null;
}

export const WelcomeHero = ({ firstName, lastName, imageUrl, email }: WelcomeHeroProps) => {
  return (
    <div className="relative flex min-h-[calc(100vh-72px)] w-full flex-col items-center justify-center overflow-hidden bg-gradient-to-b from-slate-50 via-blue-50/60 to-white px-4 py-4 sm:px-6">
      {/* Ambient background blobs */}
      <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute -top-24 -left-20 h-72 w-72 rounded-full bg-scoolgui-navy/10 blur-3xl" />
        <div className="absolute top-1/3 -right-24 h-80 w-80 rounded-full bg-scoolgui-green/15 blur-3xl" />
        <div className="absolute bottom-0 left-1/4 h-64 w-64 rounded-full bg-scoolgui-navy/10 blur-3xl" />
      </div>

      <div className="mx-auto flex w-full max-w-4xl flex-col items-center justify-center">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="relative flex w-full flex-col items-center rounded-3xl border border-white/60 bg-white/70 p-6 text-center shadow-[0_20px_60px_-15px_rgba(11,76,119,0.25)] backdrop-blur-xl sm:p-8"
        >
          <div className="relative">
            <div className="absolute inset-0 -z-10 rounded-full bg-gradient-to-br from-scoolgui-navy via-scoolgui-navy to-scoolgui-green blur-md opacity-60" />
            <Image
              src={imageUrl || "/default-avatar.png"}
              alt="Avatar"
              width={80}
              height={80}
              className="h-16 w-16 rounded-full border-4 border-white object-cover shadow-lg sm:h-20 sm:w-20"
            />
          </div>

          <Badge
            variant="outline"
            className="mt-3 gap-1.5 border-scoolgui-navy/20 bg-scoolgui-navy/5 text-scoolgui-navy"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Espace élève
          </Badge>

          <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Bienvenue,{" "}
            <span className="bg-gradient-to-r from-scoolgui-navy to-scoolgui-green bg-clip-text text-transparent">
              {firstName} {lastName}
            </span>
          </h1>

          <p className="mt-2 max-w-md text-xs text-slate-500 sm:text-sm">
            Vous êtes connecté à <strong className="text-slate-700">ScoolGui</strong>, votre
            plateforme d&apos;apprentissage en ligne.
          </p>

          {email && (
            <Badge variant="secondary" className="mt-3 font-normal text-slate-600">
              {email}
            </Badge>
          )}

          <div className="mt-5 w-full sm:w-auto">
            <Link href="/scoolgui/classes-virtuelles">
              <Button
                size="lg"
                className="w-full rounded-full bg-gradient-to-r from-scoolgui-navy to-scoolgui-green px-8 shadow-lg shadow-scoolgui-navy/25 transition-transform hover:scale-[1.02] hover:from-scoolgui-navy-dark hover:to-scoolgui-green-dark sm:w-auto"
              >
                <Trophy className="mr-2 h-4 w-4" />
                Commencer à explorer les cours
              </Button>
            </Link>
          </div>
        </motion.div>
      </div>
    </div>
  );
};
