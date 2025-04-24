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
    { label: "Formations", href: "#tracks" },
    { label: "À propos", href: "#about" },
  ]

  return (
    <motion.header
      className="w-full fixed top-0 z-50 backdrop-blur-lg bg-background/70 border-b border-border shadow-sm"
      initial={{ y: -50, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6 }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-3 flex items-center justify-between">
        <Link href="/">
          <Image src="/test-logo.png" alt="Logo" width={120} height={40} />
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => (
            <a
              key={link.label}
              href={link.href}
              className="text-foreground hover:text-primary transition text-sm font-medium"
            >
              {link.label}
            </a>
          ))}
          <Link href="/scoolgui">
            <Button size="sm" className="rounded-full px-5">
              Mon Compte
            </Button>
          </Link>
        </nav>

        {/* Mobile Menu */}
        <div className="md:hidden">
          <button onClick={() => setIsOpen(!isOpen)} className="text-foreground">
            {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown */}
      {isOpen && (
        <motion.div
          initial={{ height: 0 }}
          animate={{ height: "auto" }}
          transition={{ duration: 0.3 }}
          className="md:hidden bg-background/80 border-t border-border backdrop-blur-md"
        >
          <ul className="flex flex-col p-4 gap-3">
            {navLinks.map((link) => (
              <li key={link.label}>
                <a
                  href={link.href}
                  className="block text-sm text-muted-foreground hover:text-primary transition"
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
                  className="w-full rounded-full"
                  onClick={() => setIsOpen(false)}
                >
                  Mon Compte
                </Button>
              </Link>
            </li>
          </ul>
        </motion.div>
      )}
    </motion.header>
  )
}
