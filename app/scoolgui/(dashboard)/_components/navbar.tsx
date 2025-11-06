// navbar.tsx
"use client";

import { NavbarRoutes } from "@/components/navbar-routes";
import { MobileSidebar } from "./mobile-sidebar";
import Link from "next/link";
import { Logo } from "./logo";

interface NavbarProps {
    userId?: string; // On utilise userId comme prop
}

export const Navbar = ({ userId }: NavbarProps) => {
    return (
        <div className="fixed top-0 left-0 z-50 w-full h-16 px-4 border-b bg-secondary/90 backdrop-blur-sm shadow-sm">
            {/* left: hamburger or placeholder to keep center aligned */}
            <div className="absolute left-4 top-0 h-16 flex items-center w-48">
                <div className="md:hidden">
                    <MobileSidebar />
                </div>
            </div>

            {/* center: logo + title */}
                    <div className="absolute left-1/2 top-0 transform -translate-x-1/2 h-16 flex items-center gap-3">
                        <Link href="/scoolgui/accueil" className="flex items-center gap-3">
                            <div className="">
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