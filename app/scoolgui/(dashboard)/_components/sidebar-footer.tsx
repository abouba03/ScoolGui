"use client"

import { useUser } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { AlertDialog, AlertDialogTrigger, AlertDialogContent, AlertDialogHeader, AlertDialogFooter, AlertDialogTitle, AlertDialogDescription } from "@/components/ui/alert-dialog";

export default function SidebarFooter() {
  const { user } = useUser();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  const displayName = user?.firstName || user?.fullName || user?.primaryEmailAddress?.emailAddress || "Utilisateur";
  const firstName = displayName.split(" ")[0];
  const initials = (user?.firstName ? user.firstName.charAt(0) : (user?.fullName ? user.fullName.charAt(0) : "U")).toUpperCase();

  const onConfirmLogout = () => {
    setOpen(false);
    router.push('/scoolgui/login');
  }

  return (
    <div className="px-4 py-4 border-t border-border flex items-center gap-3">
      <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center text-primary font-medium">{initials}</div>
      <div className="flex-1">
        <div className="text-sm font-medium">{firstName}</div>
        <div className="text-xs text-muted-foreground">Mon compte</div>
      </div>

      <AlertDialog open={open} onOpenChange={setOpen}>
        <AlertDialogTrigger asChild>
          <Button variant="outline" size="sm">Déconnexion</Button>
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Se déconnecter</AlertDialogTitle>
            <AlertDialogDescription>
              Es-tu sûr de vouloir te déconnecter ?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <Button variant="ghost" onClick={() => setOpen(false)}>Annuler</Button>
            <Button onClick={onConfirmLogout}>Déconnexion</Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
