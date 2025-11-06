"use client"

import { LucideIcon, Home, BookOpen, Pencil, FileText, MessageSquare, Trophy, HelpCircle } from "lucide-react"
import { usePathname, useRouter } from "next/navigation"
import { cn } from "@/lib/utils"
import { useEffect, useRef, KeyboardEvent } from "react"

interface ClasseSidebarItemProps {
    // iconName is a serializable string key passed from the server component
    iconName?: string,
    href: string,
    label: string,
    mobile?: boolean,
}

export const ClasseSidebarItem = ({ iconName, href, label, mobile = false }: ClasseSidebarItemProps) => {
    const pathname = usePathname();
    const router = useRouter();
    const ref = useRef<HTMLButtonElement | null>(null);

    const isActive =
        (pathname === "/" && href === "/") ||
        pathname === href ||
        pathname?.startsWith(`${href}/`);

    const onClick = () => router.push(href);

    // Map the serializable iconName to the actual Lucide icon component here (client-side)
    let Icon: LucideIcon = Home;
    if (typeof iconName === "string") {
        switch (iconName) {
            case "Home":
                Icon = Home;
                break;
            case "BookOpen":
                Icon = BookOpen;
                break;
            case "Pencil":
                Icon = Pencil;
                break;
            case "FileText":
                Icon = FileText;
                break;
            case "MessageSquare":
                Icon = MessageSquare;
                break;
            case "Trophy":
                Icon = Trophy;
                break;
            case "HelpCircle":
                Icon = HelpCircle;
                break;
            default:
                Icon = Home;
        }
    }

    // Scroll active item into view for better UX on small screens
    useEffect(() => {
        if (isActive && ref.current) {
            ref.current.scrollIntoView({ block: "nearest", behavior: "smooth" });
        }
    }, [isActive]);

    const onKeyDown = (e: KeyboardEvent) => {
        if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onClick();
        }
    }

    return (
        <button
            ref={ref}
            onClick={onClick}
            onKeyDown={onKeyDown}
            type="button"
            aria-current={isActive ? "page" : undefined}
            aria-label={label}
            className={cn(
                "w-full text-left relative group",
                // larger padding on mobile for better tap targets (extra left for accent)
                mobile ? "flex items-center gap-x-4 pl-6 pr-5 py-3" : "flex items-center gap-x-3 pl-5 pr-4 py-2",
                "transition-all duration-150 ease-in-out hover:bg-primary/6 hover:text-primary focus:outline-none focus:ring-2 focus:ring-primary/20 active:scale-[0.997]",
                isActive ? "bg-primary/10 text-primary" : "text-muted-foreground"
            )}
        >
            {/* left accent bar */}
            <span className={cn("absolute left-0 top-0 h-full rounded-r-md transition-all", isActive ? "w-1 bg-primary" : "w-0 bg-transparent")} />

            <div className={cn(mobile ? "w-10 h-10" : "w-8 h-8", "flex items-center justify-center rounded-md z-10", isActive ? "bg-primary/20 text-primary" : "text-slate-500 group-hover:text-primary")}> 
                <Icon size={mobile ? 20 : 18} />
            </div>

            <div className={cn("truncate font-medium z-10 ml-3", mobile ? "text-base" : "text-sm")}>{label}</div>

            <div className="ml-auto z-10">
                {/* subtle chevron or placeholder for future actions */}
                <span className={cn("inline-block h-6 transition-opacity", isActive ? "opacity-100" : "opacity-0")} />
            </div>
        </button>
    );
}
