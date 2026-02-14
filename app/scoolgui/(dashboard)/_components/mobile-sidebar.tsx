"use client";

import { Menu } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
} from "@/components/ui/sheet";
import Sidebar from "./sidebar";
import { useState } from "react";

export const MobileSidebar = () => {
  const [isOpen, setIsOpen] = useState(false);
  
  const handleClose = () => setIsOpen(false);

  return (
    <div className="md:hidden">
      <Sheet open={isOpen} onOpenChange={setIsOpen}>
        <SheetTrigger className="p-3 rounded-md bg-primary/10 text-primary shadow-sm pr-2">
          <Menu className="w-6 h-6" />
        </SheetTrigger>
        <SheetContent
          side="left"
          className="p-0 border-r border-border bg-background/60 backdrop-blur-xl shadow-xl"
        >
          <Sidebar mobile={true} onNavigate={handleClose} />
        </SheetContent>
      </Sheet>
    </div>
  );
};