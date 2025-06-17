"use client";

import { usePathname, useRouter } from "next/navigation";
import { ChevronDown, ChevronRight } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { LucideIcon } from "lucide-react";

interface SidebarDropdownItemProps {
  icon: LucideIcon;
  label: string;
  subItems: {
    label: string;
    href: string;
    icon?: LucideIcon;
  }[];
}

export const SidebarDropdownItem = ({
  icon: Icon,
  label,
  subItems,
}: SidebarDropdownItemProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  const isActive = subItems.some((item) => pathname?.startsWith(item.href));

  return (
    <div className="w-full">
      {/* Bouton principal */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          "flex items-center justify-between w-full pl-6 pr-4 py-4 text-sm font-[500] transition-all text-muted-foreground hover:text-primary hover:bg-primary/10",
          isActive && "text-primary bg-primary/10"
        )}
      >
        <div className="flex items-center gap-x-2 overflow-hidden">
          <Icon
            size={22}
            className={cn("text-slate-500 shrink-0", isActive && "text-sky-700")}
          />
          <span className="truncate whitespace-nowrap overflow-hidden w-full">
            {label}
          </span>
        </div>
        {isOpen ? (
          <ChevronDown size={18} className="text-muted-foreground shrink-0" />
        ) : (
          <ChevronRight size={18} className="text-muted-foreground shrink-0" />
        )}
      </button>

      {/* Sous-items */}
      {isOpen && (
        <div className="flex flex-col gap-[2px] pl-5 pr-4 py-2 transition-all">
          {subItems.map((subItem) => {
            const SubIcon = subItem.icon;
            const subActive = pathname === subItem.href;
            return (
              <button
                key={subItem.href}
                onClick={() => router.push(subItem.href)}
                className={cn(
                  "flex items-center text-sm font-[500] py-2 pl-2 pr-3 rounded-md text-muted-foreground transition hover:text-primary hover:bg-primary/10",
                  subActive && "text-primary bg-primary/10"
                )}
              >
                {SubIcon && (
                  <SubIcon
                    size={18}
                    className={cn("text-slate-400 shrink-0", subActive && "text-sky-700")}
                  />
                )}
                <span className="truncate text-start pl-2 whitespace-nowrap overflow-hidden w-full">
                  {subItem.label}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};