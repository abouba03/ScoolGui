// Sidebar item (accessible, animated, active indicator)
"use client"

import { LucideIcon } from "lucide-react"
import { usePathname, useRouter } from "next/navigation"
import { cn } from "@/lib/utils";

interface SidebarItemProps {
    icon: LucideIcon,
    href: string,
    label: string,
    mobile?: boolean,
    onNavigate?: () => void,
}

export const SidebarItem = ({ icon: Icon, href, label, mobile = false, onNavigate }: SidebarItemProps) => {
    const pathname = usePathname();
    const router = useRouter();

    const isActive =
        (pathname === "/" && href === "/") ||
        pathname === href ||
        pathname?.startsWith(`${href}/`);

    const onClick = () => {
        onNavigate?.();
        router.push(href);
    };

    return (
        <button
            onClick={onClick}
            type="button"
            aria-current={isActive ? "page" : undefined}
            className={cn(
                "w-full text-left",
                // larger padding on mobile for better tap targets
                mobile ? "flex items-center gap-x-4 px-5 py-4" : "flex items-center gap-x-3 px-4 py-3",
                "transition-colors hover:bg-primary/5 hover:text-primary focus:outline-none focus:ring-2 focus:ring-primary/20",
                isActive ? "bg-primary/10 text-primary" : "text-muted-foreground"
            )}
        >
            <div className={cn(mobile ? "w-9 h-9" : "w-7 h-7", "flex items-center justify-center rounded-md", isActive ? "bg-primary/20 text-primary" : "text-slate-500")}> 
                <Icon size={mobile ? 20 : 18} />
            </div>

            <div className={cn("truncate font-medium", mobile ? "text-base" : "text-sm")}>{label}</div>

            <div className="ml-auto">
                {/* active accent bar */}
                <span className={cn("inline-block w-1 h-6 rounded-md transition-opacity", isActive ? "bg-primary opacity-100" : "bg-transparent opacity-0")} />
            </div>
        </button>
    );
}