import { Menu } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
} from "@/components/ui/sheet";
import Sidebar from "./sidebar";

export const MobileSidebar = () => {
  return (
    <div>
      <Sheet>
        <SheetTrigger className="md:hidden pr-4 hover:opacity-75 transition">
          <Menu className="w-6 h-6 text-foreground" />
        </SheetTrigger>
        <SheetContent
          side="left"
          className="p-0 border-r border-border bg-background/60 backdrop-blur-xl shadow-xl"
        >
          <Sidebar />
        </SheetContent>
      </Sheet>
    </div>
  );
};
