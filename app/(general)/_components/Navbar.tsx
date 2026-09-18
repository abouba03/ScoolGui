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
    { label: "Fonctionnalités", href: "#fonctionnalites" },
    { label: "Progression", href: "#suivi" },
    { label: "Mentor IA", href: "#mentor" },
    { label: "FAQ", href: "#faq" },
  ]

  return (
    <motion.header
      className="fixed top-0 z-50 w-full px-3 pt-3 sm:px-5 sm:pt-4"
      initial={{ y: -50, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6 }}
    >
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-4 rounded-2xl border border-[#0c4a7e]/10 bg-[#fbfaf7]/90 px-3 shadow-[0_8px_24px_rgba(12,74,126,0.06)] backdrop-blur-xl sm:h-16 sm:px-4">
        <Link href="/" className="flex items-center min-w-0">
          <Image 
            src="/logo-officiel.png" 
            alt="ScoolGui" 
            width={260} 
            height={60} 
            className="h-9 w-auto max-w-[190px] object-contain transition-all duration-300 sm:h-11 sm:max-w-[230px]" 
            priority 
          />
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-5 lg:gap-6">
          {navLinks.map((link) => (
            <a
              key={link.label}
              href={link.href}
              className="relative text-sm font-bold text-[#5b6b74] transition-colors after:absolute after:-bottom-1 after:left-0 after:h-0.5 after:w-0 after:bg-[#14a06f] after:transition-all hover:text-[#0c4a7e] hover:after:w-full"
            >
              {link.label}
            </a>
          ))}
          <Link href="/scoolgui">
            <Button
              size="sm"
              className="h-10 rounded-xl border-0 bg-[#14a06f] px-5 text-sm font-extrabold text-white shadow-[0_8px_20px_rgba(20,160,111,0.24)] transition-all hover:bg-[#0e7f58] hover:shadow-lg"
            >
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
          className="mx-auto mt-2 max-w-7xl overflow-hidden rounded-2xl border border-[#0c4a7e]/10 bg-[#fbfaf7]/95 backdrop-blur-xl md:hidden"
        >
          <ul className="flex flex-col p-3 gap-1.5">
            {navLinks.map((link) => (
              <li key={link.label}>
                <a
                  href={link.href}
                  className="block rounded-lg px-3 py-2 text-sm font-bold text-[#5b6b74] transition hover:bg-[#f2f6f5] hover:text-[#0c4a7e]"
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
                  className="mt-1 w-full rounded-xl border-0 bg-[#14a06f] text-white"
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