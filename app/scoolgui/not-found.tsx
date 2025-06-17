import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { FileQuestion } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background">
      <div className="text-center">
        <FileQuestion className="h-16 w-16 text-muted-foreground mx-auto mb-6" />
        <h1 className="text-3xl font-bold mb-2">Page Non Trouvée</h1>
        <p className="text-muted-foreground mb-6">
          La page que vous recherchez n'existe pas.
        </p>
        <Link href="/">
          <Button>
            Retour à l'Accueil
          </Button>
        </Link>
      </div>
    </div>
  );
}