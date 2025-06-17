"use client";

import { usePathname, useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { ReactNode } from "react";

interface ClasseSidebarItemProps {
  label: string;
  href: string;
  icon: ReactNode;
}

export const ClasseSidebarItem = ({
  label,
  href,
  icon,
}: ClasseSidebarItemProps) => {
  const pathname = usePathname();
  const router = useRouter();

  const isActive = pathname.startsWith(href);

  const onClick = () => {
    router.push(href);
  };

  return (
    <button
      onClick={onClick}
      type="button"
      className={cn(
        "group w-full text-left flex items-center gap-3 py-2 px-4 rounded-lg transition-all font-medium",
        isActive
          ? "bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-200 shadow"
          : "text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800/50"
      )}
    >
      <span className="shrink-0">{icon}</span>
      <span className="truncate">{label}</span>
    </button>
  );
};
