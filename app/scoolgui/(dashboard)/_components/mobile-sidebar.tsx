import { Menu } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
} from "@/components/ui/sheet";
import Sidebar from "./sidebar";

export const MobileSidebar = () => {
  return (
    <div className="md:hidden">
      <Sheet>
        <SheetTrigger className="p-3 rounded-md bg-primary/10 text-primary shadow-sm pr-2">
          <Menu className="w-6 h-6" />
        </SheetTrigger>
        <SheetContent
          side="left"
          className="p-0 border-r border-border bg-background/60 backdrop-blur-xl shadow-xl"
        >
          <Sidebar mobile={true} />
        </SheetContent>
      </Sheet>
    </div>
  );
};