"use client"

import { useUser } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { AlertDialog, AlertDialogTrigger, AlertDialogContent, AlertDialogHeader, AlertDialogFooter, AlertDialogTitle, AlertDialogDescription } from "@/components/ui/alert-dialog";

export default function ClasseSidebarFooter() {
  const { user } = useUser();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  const displayName = user?.firstName || user?.fullName || user?.primaryEmailAddress?.emailAddress || "Utilisateur";
  const firstName = displayName.split(" ")[0];
  const initials = (user?.firstName ? user.firstName.charAt(0) : (user?.fullName ? user.fullName.charAt(0) : "U")).toUpperCase();

  const onConfirmQuit = () => {
    setOpen(false);
    router.push('/scoolgui/accueil');
  }

  return (
    <div className="rounded-2xl border border-slate-200/80 bg-gradient-to-r from-slate-50 via-white to-violet-50/60 p-3 shadow-sm dark:border-zinc-700 dark:from-zinc-900 dark:via-zinc-900 dark:to-violet-950/20">
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-500 to-violet-600 text-sm font-bold text-white shadow-lg shadow-sky-500/20">
          {initials}
        </div>

        <div className="min-w-0 flex-1">
          <div className="truncate text-sm font-semibold text-slate-900 dark:text-white">{firstName}</div>
          <div className="mt-0.5 flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.8)]" />
            En ligne
          </div>
        </div>
      </div>

      <div className="mt-3">
        <AlertDialog open={open} onOpenChange={setOpen}>
          <AlertDialogTrigger asChild>
            <Button variant="outline" size="sm" className="w-full justify-center rounded-xl border-slate-200 bg-white/80 text-slate-700 hover:bg-slate-100 dark:border-zinc-700 dark:bg-zinc-800 dark:text-slate-200 dark:hover:bg-zinc-700">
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
