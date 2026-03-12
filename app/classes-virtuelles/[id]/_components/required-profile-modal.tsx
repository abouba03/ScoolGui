'use client';

import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { UserInfoSlides } from '@/components/user-info-slides';

interface RequiredProfileModalProps {
  userId: string;
  existingData?: {
    firstName?: string | null;
    lastName?: string | null;
    phone?: string | null;
    dateOfBirth?: string | null;
    city?: string | null;
    school?: string | null;
    academicLevel?: string | null;
  };
}

export function RequiredProfileModal({ userId, existingData }: RequiredProfileModalProps) {
  return (
    <Dialog open onOpenChange={() => {}}>
      <DialogContent
        className="max-w-3xl w-[96vw] sm:w-[92vw] p-0 border-0 bg-transparent shadow-none [&>button]:hidden"
        onEscapeKeyDown={(event) => event.preventDefault()}
        onInteractOutside={(event) => event.preventDefault()}
      >
        <div className="sr-only">
          <DialogTitle>Complétez votre profil</DialogTitle>
          <DialogDescription>
            Veuillez renseigner les informations importantes pour continuer dans la classe virtuelle.
          </DialogDescription>
        </div>

        <UserInfoSlides
          userId={userId}
          existingData={existingData}
          redirectTo={null}
        />
      </DialogContent>
    </Dialog>
  );
}
