import { NavbarRoutes } from "@/components/navbar-routes";
import { ClasseMobileSidebar } from "./classe-mobile-sidebar";
import { ModeToggle } from "@/components/mode-toggle";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export const ClasseNavbar = () => {
  return (
    <div className="fixed top-0 left-0 z-50 w-full h-16 px-4 border-b bg-secondary shadow-sm backdrop-blur-sm flex items-center justify-between">
      <ClasseMobileSidebar />

      <div className="flex items-center gap-x-4 ml-auto">
        <Button>
          <Link href={"/scoolgui/accueil"}>
            Quitter la classe virtuelle
          </Link>
        </Button>
        <ModeToggle />
      </div>
    </div>
  );
};
