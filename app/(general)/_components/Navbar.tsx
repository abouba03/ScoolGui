// app/(landing)/components/Navbar.tsx
"use client"

import { useState } from "react"
import { Menu, X } from "lucide-react"
import Image from "next/image"
import { motion } from "framer-motion"
import Link from "next/link"
import { Button } from "@/components/ui/button"

export const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false)

  const navLinks = [
    { label: "Accueil", href: "#home" },
    { label: "Fonctionnalités", href: "#features" },
    { label: "Communauté", href: "#community" },
    { label: "Témoignages", href: "#temoignages" },
    { label: "Tarifs", href: "#tarifs" },
    { label: "FAQ", href: "#faq" },
  ]

  return (
    <motion.header
      className="w-full fixed top-0 z-50 px-3 sm:px-5 pt-4"
      initial={{ y: -50, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6 }}
    >
      <div className="max-w-6xl mx-auto h-14 sm:h-16 px-2 sm:px-4 rounded-2xl border border-border/70 bg-background/90 backdrop-blur-xl shadow-sm flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center min-w-0">
          <Image 
            src="/logo-officiel.png" 
            alt="ScoolGui" 
            width={260} 
            height={60} 
            className="h-12 sm:h-14 w-auto max-w-[260px] sm:max-w-[320px] object-contain transition-all duration-300" 
            priority 
          />
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-5 lg:gap-6">
          {navLinks.map((link) => (
            <a
              key={link.label}
              href={link.href}
              className="relative text-sm font-medium text-foreground/80 hover:text-foreground transition-colors after:absolute after:-bottom-1 after:left-0 after:h-[1.5px] after:w-0 after:bg-primary after:transition-all hover:after:w-full"
            >
              {link.label}
            </a>
          ))}
          <Link href="/scoolgui">
            <Button size="sm" className="h-10 rounded-full px-5 text-sm">
              Commencer
            </Button>
          </Link>
        </nav>

        {/* Mobile Menu */}
        <div className="md:hidden">
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="inline-flex items-center justify-center w-10 h-10 rounded-full border border-border/70 bg-background text-foreground"
          >
            {isOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown */}
      {isOpen && (
        <motion.div
          initial={{ height: 0 }}
          animate={{ height: "auto" }}
          transition={{ duration: 0.3 }}
          className="md:hidden max-w-6xl mx-auto mt-2 rounded-2xl border border-border/70 bg-background/95 backdrop-blur-xl overflow-hidden"
        >
          <ul className="flex flex-col p-3 gap-1.5">
            {navLinks.map((link) => (
              <li key={link.label}>
                <a
                  href={link.href}
                  className="block rounded-lg px-3 py-2 text-sm text-muted-foreground hover:text-primary hover:bg-muted/50 transition"
                  onClick={() => setIsOpen(false)}
                >
                  {link.label}
                </a>
              </li>
            ))}
            <li>
              <Link href="/scoolgui">
                <Button
                  size="sm"
                  className="w-full rounded-full mt-1"
                  onClick={() => setIsOpen(false)}
                >
                  Commencer
                </Button>
              </Link>
            </li>
          </ul>
        </motion.div>
      )}
    </motion.header>
  )
}