"use client"

import { LucideIcon, Home, BookOpen, Pencil, FileText, MessageSquare, Trophy, HelpCircle, CalendarDays } from "lucide-react"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { useEffect, useRef } from "react"
import Link from "next/link"

interface ClasseSidebarItemProps {
    // iconName is a serializable string key passed from the server component
    iconName?: string,
    href: string,
    label: string,
    exactMatch?: boolean,
    matchSubpaths?: string[],
    mobile?: boolean,
    onNavigate?: () => void,
}

export const ClasseSidebarItem = ({ iconName, href, label, exactMatch = false, matchSubpaths = [], mobile = false, onNavigate }: ClasseSidebarItemProps) => {
    const pathname = usePathname();
    const ref = useRef<HTMLAnchorElement | null>(null);

    const matchesAllowedSubpath = matchSubpaths.some((subpath) => {
        const subpathHref = `${href}/${subpath}`;
        return pathname === subpathHref || pathname?.startsWith(`${subpathHref}/`);
    });
    const isActive =
        (pathname === "/" && href === "/") ||
        pathname === href ||
        (exactMatch ? matchesAllowedSubpath : pathname?.startsWith(`${href}/`));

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
            case "CalendarDays":
                Icon = CalendarDays;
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
                "group relative flex w-full items-center gap-2.5 overflow-hidden rounded-lg text-left transition-colors duration-150 ease-out focus:outline-none focus:ring-2 focus:ring-scoolgui-navy/30 active:scale-[0.995]",
                mobile ? "px-2.5 py-2" : "px-2.5 py-1.5",
                isActive
                    ? "bg-scoolgui-navy/8 font-semibold text-scoolgui-navy dark:bg-scoolgui-green/10 dark:text-scoolgui-green"
                    : "bg-transparent text-slate-600 hover:bg-slate-100/80 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-zinc-900/70 dark:hover:text-white"
            )}
        >
            <span
                className={cn(
                    "absolute inset-y-2 left-0 w-1 rounded-r-full transition-all duration-200",
                    isActive ? "bg-scoolgui-green opacity-100" : "opacity-0"
                )}
            />

            <div
                className={cn(
                    "relative z-10 flex shrink-0 items-center justify-center rounded-lg border transition-all duration-200",
                    mobile ? "h-9 w-9" : "h-7 w-7",
                    isActive
                        ? "border-scoolgui-navy/20 bg-slate-200 text-scoolgui-navy shadow-sm dark:border-scoolgui-green/30 dark:bg-zinc-800 dark:text-scoolgui-green"
                        : "border-slate-200/80 bg-slate-100 text-slate-600 group-hover:border-slate-300 group-hover:bg-slate-200 group-hover:text-slate-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-slate-300 dark:group-hover:border-zinc-600 dark:group-hover:bg-zinc-800 dark:group-hover:text-white"
                )}
            >
                <Icon size={mobile ? 18 : 16} />
            </div>

            <div className="relative z-10 min-w-0 flex-1">
                <div className={cn("truncate font-medium", mobile ? "text-sm" : "text-[13px]")}>{label}</div>
            </div>

            <div className="relative z-10 ml-auto">
                <span
                    className={cn(
                        "inline-block h-2.5 w-2.5 rounded-full transition-all duration-200",
                        isActive ? "bg-scoolgui-green opacity-100" : "bg-transparent opacity-0"
                    )}
                />
            </div>
        </Link>
    );
}
