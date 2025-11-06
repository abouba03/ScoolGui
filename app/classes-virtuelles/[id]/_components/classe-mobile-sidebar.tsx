import { Menu } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
} from "@/components/ui/sheet";
import { VirtualClassSidebar } from "./classe-sidebar";
import { useParams } from "next/navigation";

export const ClasseMobileSidebar = () => {
  const params = useParams();
  // params.id correspond à l'id de la classe virtuelle dans l'URL dynamique
  const classroomId = typeof params?.id === "string" ? params.id : Array.isArray(params?.id) ? params.id[0] : "";

  return (
    <div className="md:hidden">
      <Sheet>
        <SheetTrigger className="pr-2">
          <button className="p-3 rounded-md bg-primary/10 text-primary shadow-sm">
            <Menu className="w-6 h-6" />
          </button>
        </SheetTrigger>
        <SheetContent
          side="left"
          className="p-0"
        >
          <VirtualClassSidebar classroomId={classroomId} mobile={true} />
        </SheetContent>
      </Sheet>
    </div>
  );
};