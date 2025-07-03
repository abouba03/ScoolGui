//C:\Users\aboub\OneDrive\Desktop\ScoolGui\app\scoolgui\(dashboard)\_components\sidebar-item.tsx
"use client"

import { LucideIcon } from "lucide-react"
import { usePathname, useRouter } from "next/navigation"
import { cn } from "@/lib/utils";


interface SidebarItemProps {
    icon: LucideIcon,
    href: string,
    label: string,

}


export const SidebarItem = ({icon : Icon,href,label}: SidebarItemProps) => {

    const pathname = usePathname();
    const router = useRouter();

    const isActive = 
        (pathname === "/" && href === "/") ||
        pathname === href ||
        pathname?.startsWith(`${href}/`); 

const onClick = () => {
    router.push(href);
}
    
    return(
        <button 
            onClick={onClick}
            type="button"
            className={cn(
                "flex items-center gap-x-2 text-sm font-[500] pl-6 transition-all text-muted-foreground hover:text-primary hover:bg-primary/10",
                isActive && "text-primary bg-primary/10"
            )}
        >
        <div className=" truncate whitespace-nowrap overflow-hidden flex items-center gap-x-2 overflow-x-hidden  py-4">
            <Icon 
                size={22}
                className={ cn (
                    "text-slate-500",
                    isActive && "text-sky-700"
                )}
            />
            {label}
        </div>
        <div className= {cn (
            "ml-auto  opacity-0 border-2 border-primary/10 h-full transition-all",
            isActive && "opacity-100"
        )}/>
        </button>
    )
}