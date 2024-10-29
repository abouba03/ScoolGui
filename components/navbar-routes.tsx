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
            <DropdownMenuTrigger className="flex items-center">
              <Settings className="h-6 w-6 hover:text-green-500 transition" />
            </DropdownMenuTrigger>
            <DropdownMenuContent className="m-2 bg-gray-800 rounded-md shadow-lg">
              <DropdownMenuLabel className="text-gray-300">Mon compte</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <Link href="/edu-group-formation/settings">
                <DropdownMenuItem className="flex gap-1 text-gray-200 hover:bg-gray-700 rounded-md p-2">
                  <Pencil className="w-4" />
                  Personnaliser mes infos
                </DropdownMenuItem>
              </Link>
              <DropdownMenuItem
                className="flex gap-1 text-red-500 hover:bg-red-600 rounded-md p-2"
                onClick={logout}
              >
                <LogOut className="w-4" />
                Log Out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </>
  )
}