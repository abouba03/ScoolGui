"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, CalendarDays, FileText, Home, Pencil } from "lucide-react";

import { cn } from "@/lib/utils";

const items = [
  { href: "dashboard", label: "Accueil", icon: Home },
  { href: "courses", label: "Cours", icon: BookOpen },
  { href: "mentor/plan", label: "Planning", icon: CalendarDays },
  { href: "exercices", label: "Exos", icon: Pencil },
  { href: "assignments", label: "Devoirs", icon: FileText },
];

export function MobileClassroomAppShell({ classroomId }: { classroomId: string }) {
  const pathname = usePathname();

  return (
    <div className="fixed inset-x-0 bottom-0 z-50 border-t border-slate-200/80 bg-white/95 pb-[calc(env(safe-area-inset-bottom)+0.35rem)] pt-1.5 dark:border-zinc-800 dark:bg-zinc-950/95 md:hidden">
      <nav className="mx-auto grid w-full max-w-2xl grid-cols-5 gap-0.5 px-1.5">
        {items.map(({ href, label, icon: Icon }) => {
          const target = `/classes-virtuelles/${classroomId}/${href}`;
          const isActive = pathname === target || pathname.startsWith(`${target}/`);

          return (
            <Link
              key={href}
              href={target}
              className={cn(
                "group relative flex min-w-0 flex-col items-center justify-center gap-1 rounded-lg px-0.5 py-1.5 transition-colors duration-150",
                isActive
                  ? "text-scoolgui-navy dark:text-scoolgui-green"
                  : "text-slate-500 hover:bg-slate-100/80 dark:text-slate-300 dark:hover:bg-zinc-800/80"
              )}
              aria-label={label}
              aria-current={isActive ? "page" : undefined}
            >
              <Icon className="h-[18px] w-[18px]" />

              <span className="text-[10px] font-medium leading-none tracking-normal">
                {label}
              </span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
