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
    <div className="px-4 py-3 border-t border-zinc-200 dark:border-zinc-800 flex items-center gap-3">
      <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-semibold">{initials}</div>
      <div className="flex-1">
        <div className="text-sm font-medium">{firstName}</div>
        <div className="text-xs text-muted-foreground">Membre</div>
      </div>

      <AlertDialog open={open} onOpenChange={setOpen}>
        <AlertDialogTrigger asChild>
          <Button variant="outline" size="sm">Quitter</Button>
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
  )
}
