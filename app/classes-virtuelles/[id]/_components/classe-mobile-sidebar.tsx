import { Menu } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetTrigger
} from "@/components/ui/sheet";
import { VirtualClassSidebar } from "./virtual-class-sidebar";

export const ClasseMobileSidebar = () => {
  return (
    <Sheet>
      <SheetTrigger className="md:hidden pr-4 hover:opacity-75 transition">
        <Menu />
      </SheetTrigger>
      <SheetContent side="left" className="p-0 bg-primary/10 w-72">
        <VirtualClassSidebar />
      </SheetContent>
    </Sheet>
  );
};