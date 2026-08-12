"use client";

import { Menu } from "lucide-react";
import { useState } from "react";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
} from "@/components/ui/sheet";
import { VirtualClassSidebarClient } from "./classe-sidebar-client";

interface ClasseMobileSidebarProps {
  classroomId: string;
  classroomName: string;
}

export const ClasseMobileSidebar = ({ classroomId, classroomName }: ClasseMobileSidebarProps) => {
  const [isOpen, setIsOpen] = useState(false);

  const handleClose = () => setIsOpen(false);

  return (
    <div className="md:hidden">
      <Sheet open={isOpen} onOpenChange={setIsOpen}>
        <SheetTrigger asChild>
          <button className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200/80 bg-white/80 text-slate-700 shadow-sm transition-all duration-200 hover:border-slate-300 hover:bg-white dark:border-zinc-700 dark:bg-zinc-900/80 dark:text-slate-200 dark:hover:border-zinc-600 dark:hover:bg-zinc-800">
            <Menu className="h-5 w-5" />
          </button>
        </SheetTrigger>
        <SheetContent
          side="left"
          className="border-0 bg-transparent p-0 shadow-none"
        >
          <VirtualClassSidebarClient 
            classroomId={classroomId} 
            classroomName={classroomName} 
            mobile={true}
            onNavigate={handleClose}
          />
        </SheetContent>
      </Sheet>
    </div>
  );
};