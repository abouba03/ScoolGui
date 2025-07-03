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
import { 
    Heart, 
    Shield, 
    Globe, 
    BookOpen, 
    Users, 
    Lightbulb,
    Target,
    Award,
    Building,
    CheckCircle
} from "lucide-react";

const InfosPage = () => {
    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: {
                staggerChildren: 0.1,
                delayChildren: 0.2
            }
        }
    };

    const itemVariants = {
        hidden: { opacity: 0, y: 20 },
        visible: { opacity: 1, y: 0 }
    };

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
            {/* Hero Section - Plus compact et professionnel */}
            <div className="bg-white dark:bg-gray-800 border-b shadow-sm">
                <motion.div
                    initial="hidden"
                    animate="visible"
                    variants={containerVariants}
                    className="container mx-auto px-4 py-12"
                >
                    <motion.div
                        variants={itemVariants}
                        className="text-center max-w-4xl mx-auto"
                    >
                        <div className="flex items-center justify-center mb-6">
                            <div className="p-3 bg-blue-100 dark:bg-blue-900/30 rounded-xl">
                                <Building className="h-8 w-8 text-blue-600 dark:text-blue-400" />
                            </div>
                        </div>
                        
                        <h1 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-4">
                            Bienvenue sur ScoolGui
                        </h1>
                        
                        <p className="text-xl text-gray-600 dark:text-gray-300 mb-8 leading-relaxed">
                            La plateforme éducative guinéenne de référence pour l'excellence académique
                        </p>

                        {/* Stats compactes */}
                        <div className="flex flex-wrap justify-center gap-8 text-sm text-gray-600 dark:text-gray-400">
                            <div className="flex items-center gap-2">
                                <Users className="h-4 w-4 text-blue-600" />
                                <span className="font-medium">10,000+ Étudiants</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <BookOpen className="h-4 w-4 text-green-600" />
                                <span className="font-medium">500+ Cours</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <Award className="h-4 w-4 text-purple-600" />
                                <span className="font-medium">100% Gratuit</span>
                            </div>
                        </div>
                    </motion.div>
                </motion.div>
            </div>

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.3 }}
                className="container mx-auto px-4 py-8"
            >
                <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border p-6">
                    <Tabs defaultValue="about" className="w-full">
                        <TabsList className="grid w-full grid-cols-2 md:grid-cols-5 gap-1 bg-gray-100 dark:bg-gray-700 p-1 rounded-lg mb-6 h-12">
                            <TabsTrigger 
                                value="about" 
                                className="flex items-center gap-2 py-2 px-4 rounded-md data-[state=active]:bg-white data-[state=active]:text-gray-900 data-[state=active]:shadow-sm transition-all duration-200 text-sm font-medium"
                            >
                                <Heart className="h-4 w-4" />
                                <span className="hidden sm:inline">À propos</span>
                            </TabsTrigger>
                            <TabsTrigger 
                                value="howto"
                                className="flex items-center gap-2 py-2 px-4 rounded-md data-[state=active]:bg-white data-[state=active]:text-gray-900 data-[state=active]:shadow-sm transition-all duration-200 text-sm font-medium"
                            >
                                <Lightbulb className="h-4 w-4" />
                                <span className="hidden sm:inline">Guide</span>
                            </TabsTrigger>
                            <TabsTrigger 
                                value="privacy"
                                className="flex items-center gap-2 py-2 px-4 rounded-md data-[state=active]:bg-white data-[state=active]:text-gray-900 data-[state=active]:shadow-sm transition-all duration-200 text-sm font-medium"
                            >
                                <Shield className="h-4 w-4" />
                                <span className="hidden sm:inline">Sécurité</span>
                            </TabsTrigger>
                            <TabsTrigger 
                                value="social"
                                className="flex items-center gap-2 py-2 px-4 rounded-md data-[state=active]:bg-white data-[state=active]:text-gray-900 data-[state=active]:shadow-sm transition-all duration-200 text-sm font-medium"
                            >
                                <Globe className="h-4 w-4" />
                                <span className="hidden sm:inline">Réseaux</span>
                            </TabsTrigger>
                            <TabsTrigger 
                                value="contact"
                                className="flex items-center gap-2 py-2 px-4 rounded-md data-[state=active]:bg-white data-[state=active]:text-gray-900 data-[state=active]:shadow-sm transition-all duration-200 text-sm font-medium"
                            >
                                <Users className="h-4 w-4" />
                                <span className="hidden sm:inline">Contact</span>
                            </TabsTrigger>
                        </TabsList>

                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ duration: 0.5 }}
                        >
                            <TabsContent value="about" className="space-y-6">
                                <div className="grid md:grid-cols-2 gap-6">
                                    <InfoSection
                                        icon={<Target className="h-6 w-6 text-blue-600" />}
                                        title="Notre Mission"
                                        content="ScoolGui est une plateforme éducative guinéenne innovante, pensée pour les collégiens, lycéens et étudiants. Elle combine des cours interactifs, des quiz corrigés automatiquement, des examens blancs, et une intelligence artificielle pour apprendre plus efficacement."
                                    />
                                    <InfoSection
                                        icon={<Award className="h-6 w-6 text-green-600" />}
                                        title="Nos Objectifs"
                                        content="Offrir à chaque élève guinéen un accès gratuit et équitable à une éducation de qualité, avec des outils numériques modernes, interactifs et ludiques. Démocratiser l'accès à l'excellence éducative."
                                    />
                                </div>
                                
                                {/* Stats Section - Plus compacte */}
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8">
                                    <div className="text-center p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
                                        <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">10K+</div>
                                        <div className="text-sm text-blue-700 dark:text-blue-300">Étudiants actifs</div>
                                    </div>
                                    <div className="text-center p-4 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-800">
                                        <div className="text-2xl font-bold text-green-600 dark:text-green-400">500+</div>
                                        <div className="text-sm text-green-700 dark:text-green-300">Cours disponibles</div>
                                    </div>
                                    <div className="text-center p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg border border-purple-200 dark:border-purple-800">
                                        <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">95%</div>
                                        <div className="text-sm text-purple-700 dark:text-purple-300">Taux de réussite</div>
                                    </div>
                                    <div className="text-center p-4 bg-amber-50 dark:bg-amber-900/20 rounded-lg border border-amber-200 dark:border-amber-800">
                                        <div className="text-2xl font-bold text-amber-600 dark:text-amber-400">24/7</div>
                                        <div className="text-sm text-amber-700 dark:text-amber-300">Support disponible</div>
                                    </div>
                                </div>
                            </TabsContent>

                            <TabsContent value="howto">
                                <HowToUse />
                            </TabsContent>

                            <TabsContent value="privacy" className="space-y-6">
                                <div className="grid md:grid-cols-2 gap-6">
                                    <InfoSection
                                        icon={<Shield className="h-6 w-6 text-gray-600" />}
                                        title="Protection des Données"
                                        content="Nous protégeons tes données avec les meilleures pratiques de sécurité internationales. Chiffrement end-to-end, conformité RGPD, et transparence totale sur l'utilisation de tes informations."
                                    />
                                    <InfoSection
                                        icon={<CheckCircle className="h-6 w-6 text-gray-600" />}
                                        title="Sécurité Plateforme"
                                        content="Connexion sécurisée SSL/TLS, authentification à deux facteurs disponible, monitoring 24/7, et validation des contenus par notre équipe pédagogique certifiée."
                                    />
                                </div>
                            </TabsContent>

                            <TabsContent value="social">
                                <SocialBanner />
                            </TabsContent>

                            <TabsContent value="contact">
                                <ContactSection />
                            </TabsContent>
                        </motion.div>
                    </Tabs>
                </div>
            </motion.div>

            {/* Call to action - Plus sobre */}
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5, delay: 0.5 }}
                className="container mx-auto px-4 py-8"
            >
                <div className="bg-gradient-to-r from-gray-900 to-gray-800 rounded-xl p-8 text-center">
                    <h3 className="text-2xl font-bold mb-4 text-white">Prêt à commencer votre parcours ?</h3>
                    <p className="text-gray-300 mb-6">Rejoignez des milliers d'étudiants qui font confiance à ScoolGui</p>
                    <div className="flex flex-col sm:flex-row gap-4 justify-center">
                        <button className="bg-white text-gray-900 px-6 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors">
                            Commencer maintenant
                        </button>
                        <button className="border border-white text-white px-6 py-3 rounded-lg font-semibold hover:bg-white/10 transition-colors">
                            En savoir plus
                        </button>
                    </div>
                </div>
            </motion.div>
        </div>
    );
};

export default InfosPage;
