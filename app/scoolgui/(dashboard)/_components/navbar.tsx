// navbar.tsx
"use client";

import { NavbarRoutes } from "@/components/navbar-routes";
import { MobileSidebar } from "./mobile-sidebar";
import Link from "next/link";
import { Logo } from "./logo";

interface NavbarProps {
    userId?: string; // On utilise userId comme prop
    hideSidebarToggle?: boolean;
}

export const Navbar = ({ userId, hideSidebarToggle }: NavbarProps) => {
    return (
        <div className="fixed top-0 left-0 z-50 w-full h-16 px-4 border-b bg-background/80 backdrop-blur-2xl shadow-lg transition-all duration-300">
            {/* creative blur/gradient overlays */}
            <div className="pointer-events-none absolute inset-0 -z-10">
                <div className="absolute -top-10 -left-10 w-56 h-32 bg-primary/20 blur-2xl rounded-full" />
                <div className="absolute top-2 right-0 w-40 h-20 bg-secondary/20 blur-2xl rounded-full" />
            </div>

            {/* left: hamburger or placeholder to keep center aligned */}
            <div className="absolute left-4 top-0 h-16 flex items-center w-48">
                {!hideSidebarToggle && (
                    <div className="md:hidden">
                        <MobileSidebar />
                    </div>
                )}
            </div>

            {/* center: logo + title */}
            <div className="absolute left-1/2 top-0 transform -translate-x-1/2 h-16 flex items-center gap-3">
                <Link href="/scoolgui" className="flex items-center gap-3 group">
                    <div className="transition-transform duration-300 group-hover:scale-105">
                        <Logo />
                    </div>
                </Link>
            </div>

            {/* right: controls */}
            <div className="absolute right-4 top-0 h-16 flex items-center gap-x-4">
                <div className="flex items-center gap-x-3">
                    <NavbarRoutes userId={userId} />
                </div>
            </div>
        </div>
    );
};