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
          <button className="p-3 rounded-md bg-primary/10 text-primary shadow-sm pr-2">
            <Menu className="w-6 h-6" />
          </button>
        </SheetTrigger>
        <SheetContent
          side="left"
          className="p-0"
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