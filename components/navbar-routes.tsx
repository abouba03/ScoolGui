"use client";

import { UserButton } from "@clerk/nextjs";
import { usePathname } from "next/navigation";
import { LogOut, LogOutIcon, Pencil, Settings } from "lucide-react";
import Link from "next/link";

//menu configuration
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

import { Button } from "@/components/ui/button";
import { logout } from "@/app/(auth)/logout/actions";

// import { SearchInput } from "./search-input";

export const NavbarRoutes = () => {
  const pathname = usePathname();

  const isTeacherPage = pathname?.startsWith("/edu-group-formation/teacher");
  const isCoursePage = pathname?.includes("/courses");
  const isSearchPage = pathname === "/search";

  return (
    <>
      {/* {isSearchPage && (
        <div className="hidden md:block">
          <SearchInput />
        </div>
      )} */}
      <div className="flex gap-x-2 ml-auto items-center ">
        {isTeacherPage || isCoursePage ? (
          <Link href="/edu-group-formation/accueil">
            <Button size="sm" variant="ghost">
              <LogOut className="h-4 w-4 mr-2" />
              Exit
            </Button>
          </Link>
        ) : (
          <Link href="/edu-group-formation/teacher/courses">
            <Button size="sm" variant="ghost">
              Teacher mode
            </Button>
          </Link>
        )}
        <div>
          <DropdownMenu>
            <DropdownMenuTrigger className=" mt-1"> <Settings /></DropdownMenuTrigger>
            <DropdownMenuContent className="m-2">
              <DropdownMenuLabel>Mon compte</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <Link href="/edu-group-formation/settings">
                <DropdownMenuItem className="flex gap-1"> <Pencil className="w-4" />Personnaliser mes infos</DropdownMenuItem>
              </Link>
              {/* <div className="flex mt-3">
                <DropdownMenuItem className="flex gap-1 mx-auto  bg-red-600 p-2">
                  <LogOutIcon className="w-4"/>
                  Sortir
                </DropdownMenuItem>
              </div>
              DropdownMenuItem>Team</DropdownMenuItem>
              <DropdownMenuItem>Subscription</DropdownMenuItem> */}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        <form action={logout}>
          <button type="submit">
            LogOut
          </button>
        </form>
      </div>
    </>
  )
}