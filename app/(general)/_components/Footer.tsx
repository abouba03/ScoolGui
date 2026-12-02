"use client";

import { Facebook, Mail, Phone, MapPin, Instagram } from "lucide-react";

export const Footer = () => {
  return (
    <footer className="w-full bg-background text-foreground border-t border-border/70">
      <div className="max-w-7xl mx-auto px-6 py-14 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-10 text-sm">
        {/* Bloc logo */}
        <div>
          <h2 className="text-xl font-bold mb-4 text-primary">ScoolGui</h2>
          <p className="text-muted-foreground">
            ScoolGui est votre partenaire éducatif en ligne, alliant innovation et accessibilité pour une expérience d’apprentissage unique.
          </p>
        </div>

        {/* Liens rapides */}
        <div>
          <h3 className="text-base font-semibold mb-3">Liens rapides</h3>
          <ul className="space-y-2">
            <li><a href="#home" className="hover:underline text-muted-foreground hover:text-primary">Accueil</a></li>
            <li><a href="#fonctionnalites" className="hover:underline text-muted-foreground hover:text-primary">Fonctionnalités</a></li>
            <li><a href="#suivi" className="hover:underline text-muted-foreground hover:text-primary">Suivi & progression</a></li>
            <li><a href="#faq" className="hover:underline text-muted-foreground hover:text-primary">FAQ</a></li>
          </ul>
        </div>

        {/* Contact */}
        <div>
          <h3 className="text-base font-semibold mb-3">Contact</h3>
          <ul className="space-y-2 text-muted-foreground">
            <li className="flex items-center gap-2"><Mail className="w-4 h-4" /> contact@scoolgui.com</li>
            <li className="flex items-center gap-2"><Phone className="w-4 h-4" /> +224 627 08 10 29</li>
            <li className="flex items-center gap-2"><MapPin className="w-4 h-4" /> Conakry, Guinée</li>
          </ul>
        </div>

        {/* Réseaux sociaux */}
        <div>
          <h3 className="text-base font-semibold mb-3">Suivez-nous</h3>
          <div className="flex space-x-4 text-muted-foreground">
            <a href="https://www.facebook.com/share/16dY3LPp7K/?mibextid=wwXIfr" target="_blank" className="hover:text-blue-500"><Facebook /></a>
            <a href="https://www.instagram.com/scoolgui?igsh=MWRieHRpZ2JkcWdwZA%3D%3D&utm_source=qr" target="_blank" className="hover:text-blue-500"><Instagram /></a>
            {/* <a href="#" className="hover:text-sky-400"><Twitter /></a> */}
            {/* <a href="#" className="hover:text-blue-700"><Linkedin /></a> */}
          </div>
        </div>
      </div>

      <div className="border-t border-border text-center py-4 text-xs text-muted-foreground">
        © {new Date().getFullYear()} ScoolGui. Tous droits réservés.
      </div>
    </footer>
  );
};