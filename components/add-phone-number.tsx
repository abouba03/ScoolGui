'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Loader2, CheckCircle, AlertTriangle, Phone } from 'lucide-react';
import { toast } from '@/hooks/use-toast';

interface AddPhoneProps {
  currentPhone?: string;
  onSuccess?: () => void;
}

export function AddPhoneNumberComponent({ currentPhone, onSuccess }: AddPhoneProps) {
  const [phone, setPhone] = useState(currentPhone || '');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleAddPhone = async () => {
    if (!phone.trim()) {
      toast({
        title: 'Numéro requis',
        description: 'Veuillez entrer votre numéro WhatsApp',
        variant: 'destructive'
      });
      return;
    }

    // Valider le format
    if (!phone.startsWith('+')) {
      toast({
        title: 'Format invalide',
        description: 'Le numéro doit commencer par +',
        variant: 'destructive'
      });
      return;
    }

    if (phone.length < 10) {
      toast({
        title: 'Numéro trop court',
        description: 'Entrez un numéro complet avec code pays',
        variant: 'destructive'
      });
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/user/phone', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone })
      });

      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.error || 'Erreur');
      }

      setSuccess(true);
      toast({
        title: 'Succès',
        description: 'Votre numéro WhatsApp a été ajouté'
      });

      setTimeout(() => {
        onSuccess?.();
      }, 1500);
    } catch (err: any) {
      toast({
        title: 'Erreur',
        description: err.message,
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="p-6 max-w-md mx-auto">
      <div className="space-y-4">
        <div className="flex items-center gap-2 mb-4">
          <Phone className="w-5 h-5 text-blue-600" />
          <h2 className="text-lg font-semibold">Ajouter votre Numéro WhatsApp</h2>
        </div>

        {success ? (
          <Alert className="border-green-200 bg-green-50">
            <CheckCircle className="h-4 w-4 text-green-600" />
            <AlertDescription className="text-green-700">
              ✅ Numéro ajouté avec succès! Vous pouvez maintenant recevoir les annonces.
            </AlertDescription>
          </Alert>
        ) : (
          <>
            <div>
              <label className="text-sm font-medium mb-2 block">
                Numéro WhatsApp (format international)
              </label>
              <Input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+33612345678"
                disabled={loading}
                type="tel"
              />
              <p className="text-xs text-gray-500 mt-2">
                Exemple: +33612345678 (France) ou +79966596566 (Russie)
              </p>
            </div>

            <Alert className="border-blue-200 bg-blue-50">
              <AlertTriangle className="h-4 w-4 text-blue-600" />
              <AlertDescription className="text-blue-700 text-sm">
                ⚠️ Votre numéro est nécessaire pour recevoir les annonces WhatsApp.
              </AlertDescription>
            </Alert>

            <Button
              onClick={handleAddPhone}
              disabled={loading}
              className="w-full"
              size="lg"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                  Ajout en cours...
                </>
              ) : (
                '✅ Ajouter le Numéro'
              )}
            </Button>
          </>
        )}
      </div>
    </Card>
  );
}
