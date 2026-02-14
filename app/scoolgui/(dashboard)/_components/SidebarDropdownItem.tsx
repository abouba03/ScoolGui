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
  mobile?: boolean;
  onNavigate?: () => void;
}

export const SidebarDropdownItem = ({
  icon: Icon,
  label,
  subItems,
  mobile = false,
  onNavigate,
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
          mobile
            ? "flex items-center justify-between w-full pl-6 pr-4 py-5 text-base font-[600] transition-all text-muted-foreground hover:text-primary hover:bg-primary/10"
            : "flex items-center justify-between w-full pl-6 pr-4 py-4 text-sm font-[500] transition-all text-muted-foreground hover:text-primary hover:bg-primary/10",
          isActive && "text-primary bg-primary/10"
        )}
      >
        <div className="flex items-center gap-x-3 overflow-hidden">
          <Icon
            size={mobile ? 26 : 22}
            className={cn("text-slate-500 shrink-0", isActive && "text-sky-700")}
          />
          <span className={cn("truncate whitespace-nowrap overflow-hidden w-full", mobile ? "text-base" : "")}>{label}</span>
        </div>
        {isOpen ? (
          <ChevronDown size={mobile ? 20 : 18} className="text-muted-foreground shrink-0" />
        ) : (
          <ChevronRight size={mobile ? 20 : 18} className="text-muted-foreground shrink-0" />
        )}
      </button>

      {/* Sous-items */}
      {isOpen && (
        <div className={cn("flex flex-col transition-all", mobile ? "gap-2 pl-5 pr-4 py-3" : "gap-[2px] pl-5 pr-4 py-2")}>
          {subItems.map((subItem) => {
            const SubIcon = subItem.icon;
            const subActive = pathname === subItem.href;
            return (
              <button
                key={subItem.href}
                onClick={() => {
                  onNavigate?.();
                  router.push(subItem.href);
                }}
                className={cn(
                  mobile
                    ? "flex items-center text-base font-[600] py-3 pl-2 pr-3 rounded-md text-muted-foreground transition hover:text-primary hover:bg-primary/10"
                    : "flex items-center text-sm font-[500] py-2 pl-2 pr-3 rounded-md text-muted-foreground transition hover:text-primary hover:bg-primary/10",
                  subActive && "text-primary bg-primary/10"
                )}
              >
                {SubIcon && (
                  <SubIcon
                    size={mobile ? 20 : 18}
                    className={cn("text-slate-400 shrink-0", subActive && "text-sky-700")}
                  />
                )}
                <span className={cn("truncate text-start whitespace-nowrap overflow-hidden w-full", mobile ? "pl-3 text-base" : "pl-2") }>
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