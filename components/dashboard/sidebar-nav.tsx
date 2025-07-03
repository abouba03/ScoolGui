"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { ChevronDown, ChevronRight, DivideIcon as LucideIcon } from "lucide-react";
import { useState } from "react";
import { NavItem, Role } from "@/lib/types";

interface SidebarNavProps {
  items: NavItem[];
  role: Role;
}

export function SidebarNav({ items, role }: SidebarNavProps) {
  const pathname = usePathname();
  
  return (
    <nav className="flex flex-col gap-2 w-full">
      {items.map((item, index) => {
        // If there are subitems, render a submenu
        if (item.subItems && item.subItems.length > 0) {
          return (
            <NavItemWithSubmenu 
              key={index} 
              item={item} 
              pathname={pathname} 
              role={role}
            />
          );
        }
        
        // Otherwise render a regular nav item
        return (
          <Link
            key={index}
            href={item.href}
            className={cn(
              "flex items-center gap-2 px-3 py-2 rounded-md text-sm transition-colors",
              pathname === item.href
                ? "bg-primary text-primary-foreground"
                : "hover:bg-accent hover:text-accent-foreground"
            )}
          >
            {item.icon && <span className="w-5 h-5">{item.icon}</span>}
            <span>{item.title}</span>
            {item.badge && (
              <span className="ml-auto bg-accent text-accent-foreground px-2 py-0.5 rounded-full text-xs">
                {item.badge}
              </span>
            )}
          </Link>
        );
      })}
    </nav>
  );
}

interface NavItemWithSubmenuProps {
  item: NavItem;
  pathname: string;
  role: Role;
}

function NavItemWithSubmenu({ item, pathname, role }: NavItemWithSubmenuProps) {
  const isActive = item.subItems?.some(subItem => pathname === subItem.href);
  const [isOpen, setIsOpen] = useState(isActive);
  
  return (
    <div className="flex flex-col">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          "flex items-center justify-between px-3 py-2 rounded-md text-sm transition-colors",
          isActive
            ? "bg-accent text-accent-foreground"
            : "hover:bg-accent hover:text-accent-foreground"
        )}
      >
        <div className="flex items-center gap-2">
          {item.icon && <span className="w-5 h-5">{item.icon}</span>}
          <span>{item.title}</span>
        </div>
        <span className="ml-auto">
          {isOpen ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
        </span>
      </button>
      
      {isOpen && item.subItems && (
        <div className="ml-6 mt-1 flex flex-col gap-1">
          {item.subItems.map((subItem, subIndex) => (
            <Link
              key={subIndex}
              href={subItem.href}
              className={cn(
                "flex items-center gap-2 px-3 py-2 rounded-md text-sm transition-colors",
                pathname === subItem.href
                  ? "bg-primary text-primary-foreground"
                  : "hover:bg-accent hover:text-accent-foreground"
              )}
            >
              {subItem.icon && <span className="w-5 h-5">{subItem.icon}</span>}
              <span>{subItem.title}</span>
              {subItem.badge && (
                <span className="ml-auto bg-accent text-accent-foreground px-2 py-0.5 rounded-full text-xs">
                  {subItem.badge}
                </span>
              )}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}