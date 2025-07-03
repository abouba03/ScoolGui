"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import Link from "next/link";
import { 
  Lock, 
  AlertTriangle, 
  Clock, 
  CreditCard, 
  MessageCircle,
  User,
  Calendar
} from "lucide-react";
import { useEffect, useState } from "react";
import { getActualStatus } from "@/lib/utils/enrollment-status";

interface EnrollmentData {
  status: "ACTIVE" | "PAUSE" | "NOT";
  startDate?: Date | null;
  endDate?: Date | null;
  durationMonths?: number | null;
  VirtualClassroom?: {
    name: string;
  };
}

export default function RedirectPayment() {
  const [enrollment, setEnrollment] = useState<EnrollmentData | null>(null);
  const [actualStatus, setActualStatus] = useState<string>("NOT");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchEnrollment = async () => {
      try {
        const response = await fetch('/api/user/enrollment');
        if (response.ok) {
          const data = await response.json();
          setEnrollment(data);
          if (data) {
            const status = getActualStatus(data);
            setActualStatus(status);
          }
        }
      } catch (error) {
        console.error("Erreur lors du chargement de l'abonnement:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchEnrollment();
  }, []);

  // Numéro WhatsApp et messages personnalisés
  const whatsappNumber = "221786427856"; // Remplacez par votre numéro
  
  const getWhatsAppMessage = () => {
    const baseMessage = "Bonjour, j'ai besoin d'aide concernant mon abonnement ScoolGui.";
    
    switch (actualStatus) {
      case "EXPIRED":
        return `${baseMessage} Mon abonnement a expiré${enrollment?.endDate ? ` le ${new Date(enrollment.endDate).toLocaleDateString('fr-FR')}` : ''}. Pouvez-vous m'aider à le renouveler ?`;
        
      case "PAUSE":
        return `${baseMessage} Mon abonnement est en pause. Pouvez-vous le réactiver pour que je puisse accéder aux cours${enrollment?.VirtualClassroom?.name ? ` de la classe "${enrollment.VirtualClassroom.name}"` : ''} ?`;
        
      case "NOT":
        return `${baseMessage} Je n'ai pas d'abonnement actif. Pouvez-vous m'aider à souscrire un abonnement${enrollment?.VirtualClassroom?.name ? ` pour la classe "${enrollment.VirtualClassroom.name}"` : ''} ?`;
        
      default:
        return `${baseMessage} J'ai des difficultés d'accès à la plateforme. Pouvez-vous m'aider ?`;
    }
  };

  const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(getWhatsAppMessage())}`;

  // Configuration selon le statut
  const getStatusConfig = () => {
    const daysLeft = enrollment?.endDate 
      ? Math.ceil((new Date(enrollment.endDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24))
      : null;

    switch (actualStatus) {
      case "EXPIRED":
        return {
          icon: <AlertTriangle className="h-8 w-8 text-red-500" />,
          title: "Abonnement expiré",
          description: `Votre abonnement a expiré${enrollment?.endDate ? ` le ${new Date(enrollment.endDate).toLocaleDateString('fr-FR')}` : ''}. Contactez l'administrateur pour le renouveler.`,
          bgColor: "from-red-50 via-red-100 to-red-50",
          cardBg: "bg-red-50 border-red-200",
          buttonText: "Renouveler mon abonnement",
          infoText: "Votre abonnement a expiré. Un renouvellement est nécessaire pour continuer à accéder aux cours.",
          infoIcon: <AlertTriangle className="h-4 w-4 text-red-600" />,
          infoBg: "bg-red-50 border-red-200",
          infoTextColor: "text-red-800",
          details: daysLeft !== null ? `Expiré depuis ${Math.abs(daysLeft)} jour(s)` : null
        };
        
      case "PAUSE":
        return {
          icon: <Clock className="h-8 w-8 text-amber-500" />,
          title: "Abonnement en pause",
          description: "Votre abonnement est temporairement suspendu. Contactez l'administrateur pour le réactiver.",
          bgColor: "from-amber-50 via-amber-100 to-amber-50",
          cardBg: "bg-amber-50 border-amber-200",
          buttonText: "Réactiver mon abonnement",
          infoText: "Votre abonnement est en pause. Contactez l'administrateur pour reprendre l'accès à vos cours.",
          infoIcon: <Clock className="h-4 w-4 text-amber-600" />,
          infoBg: "bg-amber-50 border-amber-200",
          infoTextColor: "text-amber-800",
          details: enrollment?.endDate ? `Valide jusqu'au ${new Date(enrollment.endDate).toLocaleDateString('fr-FR')}` : null
        };
        
      case "NOT":
      default:
        return {
          icon: <Lock className="h-8 w-8 text-blue-500" />,
          title: "Abonnement requis",
          description: "Vous devez avoir un abonnement actif pour accéder aux contenus de cette classe virtuelle.",
          bgColor: "from-blue-50 via-indigo-100 to-blue-50",
          cardBg: "bg-blue-50 border-blue-200",
          buttonText: "Souscrire un abonnement",
          infoText: "Un abonnement est nécessaire pour accéder aux cours et ressources de cette classe.",
          infoIcon: <CreditCard className="h-4 w-4 text-blue-600" />,
          infoBg: "bg-blue-50 border-blue-200",
          infoTextColor: "text-blue-800",
          details: null
        };
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/10 via-secondary/20 to-accent/10">
        <Card className="max-w-md w-full mx-4 shadow-xl">
          <CardContent className="p-8 text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-gray-600">Vérification de votre abonnement...</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const config = getStatusConfig();

  return (
    <div className={`min-h-screen flex items-center justify-center bg-gradient-to-br ${config.bgColor}`}>
      <Card className="max-w-md w-full mx-4 shadow-xl border-0">
        <CardContent className="p-8 text-center">
          {/* Header avec icône */}
          <div className="mb-6">
            <div className="mx-auto w-16 h-16 bg-white rounded-full flex items-center justify-center mb-4 shadow-lg">
              {config.icon}
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              {config.title}
            </h2>
            <p className="text-gray-600">
              {config.description}
            </p>
          </div>

          {/* Informations d'abonnement */}
          {enrollment && (
            <div className="mb-6 space-y-3">
              {enrollment.VirtualClassroom && (
                <div className="flex items-center justify-center gap-2 text-sm text-gray-700">
                  <User className="h-4 w-4" />
                  <span>Classe : <strong>{enrollment.VirtualClassroom.name}</strong></span>
                </div>
              )}
              
              {config.details && (
                <div className="flex items-center justify-center gap-2 text-sm text-gray-600">
                  <Calendar className="h-4 w-4" />
                  <span>{config.details}</span>
                </div>
              )}
              
              {enrollment.durationMonths && (
                <div className="text-xs text-gray-500">
                  Durée d'abonnement : {enrollment.durationMonths} mois
                </div>
              )}
            </div>
          )}

          {/* Boutons d'action */}
          <div className="space-y-3">
            <Button asChild className="w-full bg-green-600 hover:bg-green-700 border-0">
              <Link href={whatsappUrl} target="_blank" rel="noopener noreferrer">
                <MessageCircle className="h-4 w-4 mr-2" />
                {config.buttonText}
              </Link>
            </Button>
            
            <Button variant="outline" asChild className="w-full border-gray-300">
              <Link href="/scoolgui/accueil">
                Retour à l'accueil
              </Link>
            </Button>
          </div>

          {/* Message d'information */}
          <div className={`mt-6 p-4 rounded-lg border ${config.infoBg} ${config.infoTextColor}`}>
            <div className="flex items-center justify-center gap-2 mb-2">
              {config.infoIcon}
              <span className="font-medium">Information</span>
            </div>
            <p className="text-sm">
              {config.infoText}
            </p>
          </div>

          {/* Contact supplémentaire */}
          <div className="mt-4 text-xs text-gray-500">
            <p>Besoin d'aide ? Contactez-nous directement via WhatsApp</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
