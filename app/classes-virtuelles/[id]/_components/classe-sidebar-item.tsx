"use client"

import { LucideIcon, Home, BookOpen, Pencil, FileText, MessageSquare, Trophy, HelpCircle } from "lucide-react"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { useEffect, useRef } from "react"
import Link from "next/link"

interface ClasseSidebarItemProps {
    // iconName is a serializable string key passed from the server component
    iconName?: string,
    href: string,
    label: string,
    mobile?: boolean,
    onNavigate?: () => void,
}

export const ClasseSidebarItem = ({ iconName, href, label, mobile = false, onNavigate }: ClasseSidebarItemProps) => {
    const pathname = usePathname();
    const ref = useRef<HTMLAnchorElement | null>(null);

    const isActive =
        (pathname === "/" && href === "/") ||
        pathname === href ||
        pathname?.startsWith(`${href}/`);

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

    const handleClick = () => {
        if (onNavigate) {
            onNavigate();
        }
    };

    return (
        <Link
            ref={ref}
            href={href}
            onClick={handleClick}
            aria-current={isActive ? "page" : undefined}
            aria-label={label}
            className={cn(
                "group relative flex w-full items-center gap-3 overflow-hidden rounded-2xl border text-left transition-all duration-200 ease-out focus:outline-none focus:ring-2 focus:ring-sky-500/20 active:scale-[0.995]",
                mobile ? "px-3 py-3.5" : "px-3 py-2.5",
                isActive
                    ? "border-sky-200/70 bg-gradient-to-r from-sky-500/10 via-violet-500/5 to-transparent text-slate-900 shadow-[0_10px_25px_rgba(59,130,246,0.08)] dark:border-violet-800/60 dark:text-white"
                    : "border-transparent bg-transparent text-slate-600 hover:border-slate-200/80 hover:bg-slate-100/70 hover:text-slate-900 dark:text-slate-300 dark:hover:border-zinc-700 dark:hover:bg-zinc-900/70 dark:hover:text-white"
            )}
        >
            <span
                className={cn(
                    "absolute inset-y-2 left-0 w-1 rounded-r-full transition-all duration-200",
                    isActive ? "bg-gradient-to-b from-sky-500 to-violet-500 opacity-100" : "opacity-0"
                )}
            />

            <div
                className={cn(
                    "relative z-10 flex shrink-0 items-center justify-center rounded-xl border transition-all duration-200",
                    mobile ? "h-11 w-11" : "h-9 w-9",
                    isActive
                        ? "border-sky-200 bg-sky-100 text-sky-700 shadow-sm dark:border-sky-900 dark:bg-sky-950/50 dark:text-sky-300"
                        : "border-slate-200/80 bg-slate-100/80 text-slate-600 group-hover:border-slate-300 group-hover:text-slate-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-slate-300 dark:group-hover:border-zinc-600 dark:group-hover:text-white"
                )}
            >
                <Icon size={mobile ? 19 : 17} />
            </div>

            <div className="relative z-10 min-w-0 flex-1">
                <div className={cn("truncate font-medium", mobile ? "text-[0.96rem]" : "text-sm")}>{label}</div>
            </div>

            <div className="relative z-10 ml-auto">
                <span
                    className={cn(
                        "inline-block h-2.5 w-2.5 rounded-full transition-all duration-200",
                        isActive ? "bg-gradient-to-r from-sky-500 to-violet-500 opacity-100 shadow-[0_0_12px_rgba(59,130,246,0.6)]" : "bg-transparent opacity-0"
                    )}
                />
            </div>
        </Link>
    );
}
