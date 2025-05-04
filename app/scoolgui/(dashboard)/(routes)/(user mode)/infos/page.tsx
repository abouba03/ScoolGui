"use client";

import {
    Tabs,
    TabsContent,
    TabsList,
    TabsTrigger,
} from "@/components/ui/tabs";
import { InfoSection } from "./_components/info-section";
import { SocialBanner } from "./_components/social-banner";
import { ContactSection } from "./_components/contact-section";
import { motion } from "framer-motion";
import { HowToUse } from "./_components/how-to-use";

const InfosPage = () => {
    return (
        <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="max-w-6xl mx-auto px-4 py-10 space-y-8"
        >
            <motion.h1
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.4 }}
                className="text-4xl md:text-5xl font-extrabold text-center bg-gradient-to-r from-blue-700 to-green-500 bg-clip-text text-transparent"
            >
                <span></span> Bienvenue sur ScoolGui
            </motion.h1>

            <Tabs defaultValue="about" className="w-full">
                <TabsList className="flex flex-wrap justify-center gap-3 bg-background/50 backdrop-blur-sm border rounded-xl p-2">
                    <TabsTrigger value="about">🧠 À propos</TabsTrigger>
                    <TabsTrigger value="social">🌐 Réseaux</TabsTrigger>
                    <TabsTrigger value="howto">📚 Utilisation</TabsTrigger>
                    <TabsTrigger value="privacy">🔒 Sécurité</TabsTrigger>
                    <TabsTrigger value="contact">📞 Contact</TabsTrigger>
                </TabsList>

                <TabsContent value="about">
                    <InfoSection
                        title="🌍 Notre mission"
                        content="ScoolGui est une plateforme éducative guinéenne innovante, pensée pour les collégiens, lycéens et étudiants. Elle combine des cours interactifs, des quiz corrigés automatiquement, des examens blancs, et une intelligence artificielle pour apprendre plus efficacement."
                    />
                    <InfoSection
                        title="🚀 Nos objectifs"
                        content="Offrir à chaque élève guinéen un accès gratuit et équitable à une éducation de qualité, avec des outils numériques modernes, interactifs et ludiques."
                    />
                </TabsContent>

                <TabsContent value="howto">
                    <HowToUse />
                </TabsContent>

                <TabsContent value="privacy">
                    <InfoSection
                        title="🔐 Données & vie privée"
                        content="Nous protégeons tes données avec les meilleures pratiques de sécurité. Tu as le contrôle total sur ton compte et tes informations. Tu peux tout supprimer à tout moment."
                    />
                    <InfoSection
                        title="🔒 Sécurité du site"
                        content="Connexion sécurisée, paiements encryptés, validation des contenus par notre équipe pédagogique. Tu apprends dans un environnement sain et sécurisé."
                    />
                </TabsContent>

                <TabsContent value="social">
                    <SocialBanner />
                </TabsContent>

                <TabsContent value="contact">
                    <ContactSection />
                </TabsContent>
            </Tabs>
        </motion.div>
    );
};

export default InfosPage;
