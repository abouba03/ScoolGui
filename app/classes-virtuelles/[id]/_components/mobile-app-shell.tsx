"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, FileText, Home, Pencil } from "lucide-react";

import { cn } from "@/lib/utils";

const items = [
  { href: "dashboard", label: "Accueil", icon: Home },
  { href: "courses", label: "Cours", icon: BookOpen },
  { href: "exercices", label: "Exos", icon: Pencil },
  { href: "assignments", label: "Devoirs", icon: FileText },
];

export function MobileClassroomAppShell({ classroomId }: { classroomId: string }) {
  const pathname = usePathname();

  return (
    <div className="fixed inset-x-0 bottom-0 z-50 border-t border-slate-200/80 bg-white/90 pb-[calc(env(safe-area-inset-bottom)+0.7rem)] pt-2 shadow-[0_-10px_30px_rgba(15,23,42,0.08)] backdrop-blur-xl dark:border-zinc-800 dark:bg-zinc-950/90 md:hidden">
      <nav className="mx-auto flex max-w-md items-end justify-between gap-1.5 px-2.5">
        {items.map(({ href, label, icon: Icon }) => {
          const target = `/classes-virtuelles/${classroomId}/${href}`;
          const isActive = pathname === target || pathname.startsWith(`${target}/`);

          return (
            <Link
              key={href}
              href={target}
              className={cn(
                "group relative flex min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-[1rem] px-1.5 py-2 transition-all duration-200",
                isActive
                  ? "bg-gradient-to-b from-slate-900 to-slate-800 text-white shadow-[0_10px_25px_rgba(15,23,42,0.18)] dark:from-white dark:to-slate-100 dark:text-slate-900"
                  : "text-slate-500 hover:bg-slate-100/80 dark:text-slate-300 dark:hover:bg-zinc-800/80"
              )}
              aria-label={label}
            >
              <div
                className={cn(
                  "relative flex h-7 w-7 items-center justify-center rounded-full transition-all duration-200",
                  isActive
                    ? "bg-white/10 text-white dark:bg-slate-900/5 dark:text-slate-900"
                    : "bg-slate-100 text-slate-600 group-hover:bg-slate-200 dark:bg-zinc-800 dark:text-slate-200 dark:group-hover:bg-zinc-700"
                )}
              >
                <Icon className="h-3.5 w-3.5" />
                {isActive ? <span className="absolute inset-x-1 -bottom-1 h-0.5 rounded-full bg-gradient-to-r from-sky-400 to-violet-400" /> : null}
              </div>

              <span className="text-[9px] font-semibold tracking-[0.12em] uppercase">
                {label}
              </span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
