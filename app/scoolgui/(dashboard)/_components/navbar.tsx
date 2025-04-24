// navbar.tsx
"use client";

import { NavbarRoutes } from "@/components/navbar-routes";
import { MobileSidebar } from "./mobile-sidebar";
import { ModeToggle } from "@/components/mode-toggle";

interface NavbarProps {
    userId?: string; // On utilise userId comme prop
}

export const Navbar = ({ userId }: NavbarProps) => { // On récupère userId ici
    return (
        <div className="fixed top-0 left-0 z-50 w-full h-16 px-4 border-b bg-secondary shadow-sm flex items-center justify-between">
            <div className="flex items-center gap-x-4">
                <NavbarRoutes userId={userId} /> {/* On passe userId */}
            </div>
        </div>
    );
};