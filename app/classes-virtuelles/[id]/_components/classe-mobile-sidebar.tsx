import { Menu } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetTrigger
} from "@/components/ui/sheet";
import { VirtualClassSidebar } from "./classe-sidebar";
import { useParams } from "next/navigation";

export const ClasseMobileSidebar = () => {
  const params = useParams();
  // params.id correspond à l'id de la classe virtuelle dans l'URL dynamique
  const classroomId = typeof params?.id === "string" ? params.id : Array.isArray(params?.id) ? params.id[0] : "";

  return (
    <Sheet>
      <SheetTrigger className="md:hidden pr-4 hover:opacity-75 transition">
        <Menu />
      </SheetTrigger>
      <SheetContent side="left" className="p-0 bg-primary/10 w-64 bg-red-500">
        <VirtualClassSidebar classroomId={classroomId} />
      </SheetContent>
    </Sheet>
  );
};