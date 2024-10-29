"use client"
import { useState } from 'react';
import { Button } from "@/components/ui/button";
import Image from "next/image";
import { CirclePlay } from 'lucide-react';
import { Partenair } from "./_components/partenaire";
import { Features } from "./_components/card-features";
import { Menu, X } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function Home() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const router = useRouter();

  return (
    <>
      <header className="flex justify-between px-5 py-4 items-center bg-white shadow-md">
        <Image src="/logo.svg" width={100} height={100} alt="EduGroup Logo" />

        <nav className="hidden md:flex items-center gap-8">
          <ul className="flex gap-8 text-gray-800 font-semibold">
            <li><a href="#acceuil">Accueil</a></li>
            <li><a href="#infos">Infos</a></li>
            <li><a href="#services">Services</a></li>
            <li><a href="#about">À propos</a></li>
          </ul>
          <Button onClick={() => router.push("/edu-group-formation")}>Mon compte</Button>
        </nav>

        {/* Menu burger pour petits écrans */}
        <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="md:hidden focus:outline-none">
          {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </header>

      {/* Menu déroulant pour petits écrans */}
      {isMenuOpen && (
        <nav className="md:hidden bg-white shadow-md">
          <ul className="flex flex-col items-center gap-5 py-5 text-gray-800 font-semibold">
            <li><a href="#acceuil" onClick={() => setIsMenuOpen(false)}>Accueil</a></li>
            <li><a href="#infos" onClick={() => setIsMenuOpen(false)}>Infos</a></li>
            <li><a href="#services" onClick={() => setIsMenuOpen(false)}>Services</a></li>
            <li><a href="#about" onClick={() => setIsMenuOpen(false)}>À propos</a></li>
            <Button onClick={() => router.push("/edu-group-formation")}>Mon compte</Button>
          </ul>
        </nav>
      )}

      <main className="px-6 lg:px-20 py-10 bg-gray-100 min-h-screen">
        <section className="flex flex-col lg:flex-row justify-between items-center gap-8">
          <div className="lg:w-2/3 xl:w-1/2 text-center lg:text-left">
            <h1 className="text-3xl lg:text-5xl font-bold text-gray-900 leading-tight">
              Étudiez en ligne avec une flexibilité sans compromis
            </h1>
            <p className="mt-4 text-lg text-gray-700">
              EduGroup vous offre un apprentissage interactif et stimulant, où que vous soyez.
            </p>
            <ul className="mt-4 text-md text-gray-600 space-y-2 list-disc list-inside">
              <li>Accès à des cours variés</li>
              <li>Mise à jour régulière du contenu</li>
              <li>Support en continu 24/7</li>
              <li>Certifications reconnues</li>
            </ul>

            <div className="mt-6 flex flex-col sm:flex-row gap-4 items-center justify-center lg:justify-start">
              <Button className="w-full sm:w-auto">Rejoignez-nous dès maintenant</Button>
              <div className="flex gap-2 items-center text-blue-500 cursor-pointer">
                <CirclePlay className="w-6 h-6" />
                <p>Découvrez notre fonctionnement</p>
              </div>
            </div>
          </div>

          <div className="mt-10 lg:mt-0 lg:w-1/3 xl:w-1/2 flex justify-center">
            <Image
              src="/Header-HomePage.png"
              alt="Illustration de la page d'accueil"
              width={500}
              height={400}
              className="rounded-lg shadow-lg"
            />
          </div>
        </section>

        <Partenair />
        <Features />

        <section className="flex flex-col lg:flex-row items-center gap-16 py-10 px-5">
          <div className="lg:w-1/2 text-center lg:text-left">
            <h2 className="text-2xl lg:text-4xl font-bold text-gray-800 leading-tight">
              Redécouvrez la salle de classe avec <span className="text-green-700">EduGroup</span>
            </h2>
            <p className="mt-4 text-lg text-gray-600 max-w-xl mx-auto lg:mx-0">
              EduGroup simplifie la gestion des cours, des paiements, et de la planification en un seul système intuitif et sécurisé.
            </p>
          </div>

          <div className="lg:w-1/2 flex justify-center lg:justify-end mt-8 lg:mt-0">
            <Image
              src="/EduGroup-classRoom.png"
              alt="Illustration d'une salle de classe"
              width={500}
              height={300}
              className="rounded-lg shadow-lg"
            />
          </div>
        </section>
      </main>

      <footer className="bg-gray-800 text-gray-200 py-12">
    <div className="container mx-auto px-6 lg:px-20">
        <div className="flex flex-col md:flex-row md:flex-wrap justify-center lg:justify-between gap-10 text-center md:text-left">
            {/* Section EduGroup */}
            <div className="md:w-1/2 lg:w-1/4">
                <h3 className="text-lg font-bold mb-4">EduGroup</h3>
                <p className="text-sm leading-relaxed">
                    EduGroup est votre partenaire éducatif en ligne, offrant des solutions modernes pour un apprentissage efficace.
                </p>
            </div>

            {/* Liens rapides */}
            <div className="md:w-1/2 lg:w-1/4">
                <h3 className="text-lg font-bold mb-4">Liens rapides</h3>
                <ul className="text-sm space-y-2">
                    <li><a href="#acceuil" className="hover:text-green-500">Accueil</a></li>
                    <li><a href="#infos" className="hover:text-green-500">Infos</a></li>
                    <li><a href="#services" className="hover:text-green-500">Services</a></li>
                    <li><a href="#about" className="hover:text-green-500">À propos</a></li>
                </ul>
            </div>

            {/* Contact */}
            <div className="md:w-1/2 lg:w-1/4">
                <h3 className="text-lg font-bold mb-4">Contactez-nous</h3>
                <ul className="text-sm space-y-2">
                    <li>Email: support@edugroup.com</li>
                    <li>Téléphone: +123 456 789</li>
                    <li>Adresse: Conakry, Guinée</li>
                </ul>
            </div>

            {/* Réseaux Sociaux */}
            <div className="md:w-1/2 lg:w-1/4">
                <h3 className="text-lg font-bold mb-4">Suivez-nous</h3>
                <div className="flex justify-center md:justify-start space-x-4 text-gray-400">
                    <a href="#" className="hover:text-green-500">Facebook</a>
                    <a href="#" className="hover:text-green-500">Twitter</a>
                    <a href="#" className="hover:text-green-500">LinkedIn</a>
                </div>
            </div>
        </div>

        <div className="border-t border-gray-700 mt-10 pt-6 text-center text-sm">
            <p>&copy; 2024 EduGroup. Tous droits réservés.</p>
        </div>
    </div>
</footer>

    </>
  );
}

