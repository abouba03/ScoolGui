"use client"

import { useUser } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { AlertDialog, AlertDialogTrigger, AlertDialogContent, AlertDialogHeader, AlertDialogFooter, AlertDialogTitle, AlertDialogDescription } from "@/components/ui/alert-dialog";
import { PwaInstallButton } from "@/components/pwa-install-button";

export default function ClasseSidebarFooter() {
  const { user } = useUser();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  const displayName = user?.firstName || user?.fullName || user?.primaryEmailAddress?.emailAddress || "Utilisateur";
  const firstName = displayName.split(" ")[0];
  const initials = (user?.firstName ? user.firstName.charAt(0) : (user?.fullName ? user.fullName.charAt(0) : "U")).toUpperCase();

  const onConfirmQuit = () => {
    setOpen(false);
    router.push('/scoolgui');
  }

  return (
    <div className="space-y-1.5">
      <div className="rounded-lg border border-slate-200/80 bg-slate-100 p-2 dark:border-zinc-700 dark:bg-zinc-900">
      <div className="flex items-center gap-2">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-scoolgui-navy text-xs font-bold text-white shadow-sm dark:bg-scoolgui-green dark:text-scoolgui-navy-dark">
          {initials}
        </div>

        <div className="min-w-0 flex-1">
          <div className="truncate text-sm font-semibold text-slate-900 dark:text-white">{firstName}</div>
          <div className="mt-0.5 flex items-center gap-1.5 text-[10px] text-slate-500 dark:text-slate-400">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            En ligne
          </div>
        </div>
      </div>

      </div>

      <div className="rounded-lg border border-slate-200/80 bg-slate-200 p-1.5 dark:border-zinc-700 dark:bg-zinc-800">
        <PwaInstallButton />
      </div>

      <div>
        <AlertDialog open={open} onOpenChange={setOpen}>
          <AlertDialogTrigger asChild>
            <Button variant="outline" size="sm" className="h-8 w-full justify-center rounded-lg border-slate-200 bg-slate-100 text-xs text-slate-700 hover:bg-slate-200 dark:border-zinc-700 dark:bg-zinc-800 dark:text-slate-200 dark:hover:bg-zinc-700">
              Quitter
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Quitter la classe</AlertDialogTitle>
              <AlertDialogDescription>
                Es-tu sûr de vouloir quitter cette classe ? Tu seras redirigé vers l'accueil.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <Button variant="ghost" onClick={() => setOpen(false)}>Annuler</Button>
              <Button onClick={onConfirmQuit}>Quitter</Button>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </div>
  )
}
