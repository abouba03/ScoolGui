"use client"

import { NavbarRoutes } from "@/components/navbar-routes"
import { MobileSidebar } from "./mobile-sidebar"
import { ModeToggle } from "@/components/mode-toggle"

export const Navbar = () => {
    return (
        <div className="p-4 border-b h-full flex items-center bg-secondary shadow-sm z-50">
            <MobileSidebar />
            <NavbarRoutes />
            <div className="ml-3">
                <ModeToggle />
            </div>
        </div>
    )
}