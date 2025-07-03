"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { updateStudentSubscription } from "@/lib/actions/student";
import { Badge } from "@/components/ui/badge";
import { Calendar, Clock, User, AlertTriangle } from "lucide-react";
import { getActualStatus } from "@/lib/utils/enrollment-status";

interface Enrollment {
  id: string;
  status: "ACTIVE" | "PAUSE" | "NOT";
  startDate?: Date | null;
  endDate?: Date | null;
  durationMonths?: number | null;
  student: {
    id: string;
    name: string;
    email: string;
  };
}

interface ManageSubscriptionModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  enrollment: Enrollment;
}

export function ManageSubscriptionModal({
  open,
  onOpenChange,
  enrollment,
}: ManageSubscriptionModalProps) {
  const [status, setStatus] = useState(enrollment.status);
  const [durationMonths, setDurationMonths] = useState(enrollment.durationMonths || 1);
  const [startDate, setStartDate] = useState(
    enrollment.startDate 
      ? new Date(enrollment.startDate).toISOString().split('T')[0]
      : new Date().toISOString().split('T')[0]
  );

  // Calculer le statut réel
  const actualStatus = getActualStatus(enrollment);
  const isExpired = actualStatus === "EXPIRED";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append("enrollmentId", enrollment.id);
    formData.append("status", status);
    formData.append("durationMonths", durationMonths.toString());
    formData.append("startDate", startDate);

    await updateStudentSubscription(formData);
    onOpenChange(false);
    window.location.reload();
  };

  const calculateEndDate = () => {
    const start = new Date(startDate);
    const end = new Date(start);
    end.setMonth(end.getMonth() + durationMonths);
    return end.toLocaleDateString();
  };

  const getStatusBadge = (status: string, isActual: boolean = false) => {
    const actualStat = isActual ? getActualStatus(enrollment) : status;
    
    switch (actualStat) {
      case "ACTIVE":
        return <Badge className="bg-green-500 text-white">Actif</Badge>;
      case "PAUSE":
        return <Badge className="bg-yellow-400 text-white">En pause</Badge>;
      case "NOT":
        return <Badge className="bg-destructive/80 text-white">Non abonné</Badge>;
      case "EXPIRED":
        return <Badge className="bg-red-500 text-white">Expiré</Badge>;
      default:
        return null;
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <User className="h-5 w-5" />
            Gérer l'abonnement
          </DialogTitle>
          <DialogDescription>
            Modifiez le statut et la période d'abonnement de {enrollment.student.name}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Alerte si expiré */}
          {isExpired && (
            <div className="p-4 bg-orange-50 border border-orange-200 rounded-lg flex items-start gap-3">
              <AlertTriangle className="h-5 w-5 text-orange-500 mt-0.5" />
              <div>
                <h4 className="font-medium text-orange-800">Abonnement expiré</h4>
                <p className="text-sm text-orange-600">
                  L'abonnement a expiré le {enrollment.endDate ? new Date(enrollment.endDate).toLocaleDateString() : 'N/A'}. 
                  Le système met automatiquement l'abonnement en pause lors de l'expiration.
                </p>
              </div>
            </div>
          )}

          {/* Infos actuelles */}
          <div className="p-4 bg-muted/50 rounded-lg space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Statut en base :</span>
              {getStatusBadge(enrollment.status)}
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Statut réel :</span>
              {getStatusBadge(enrollment.status, true)}
            </div>
            {enrollment.startDate && enrollment.endDate && (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Calendar className="h-4 w-4" />
                <span>
                  {new Date(enrollment.startDate).toLocaleDateString()} - {new Date(enrollment.endDate).toLocaleDateString()}
                </span>
              </div>
            )}
            {enrollment.durationMonths && (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Clock className="h-4 w-4" />
                <span>{enrollment.durationMonths} mois d'abonnement</span>
              </div>
            )}
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="status">Nouveau statut</Label>
              <Select value={status} onValueChange={(value) => setStatus(value as any)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ACTIVE">Actif</SelectItem>
                  <SelectItem value="PAUSE">En pause</SelectItem>
                  <SelectItem value="NOT">Non abonné</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">
                💡 Les abonnements expirés sont automatiquement mis en pause par le système.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="startDate">Date de début</Label>
                <Input
                  id="startDate"
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="durationMonths">Durée (mois)</Label>
                <Input
                  id="durationMonths"
                  type="number"
                  min="1"
                  max="24"
                  value={durationMonths}
                  onChange={(e) => setDurationMonths(parseInt(e.target.value))}
                />
              </div>
            </div>

            <div className="p-3 bg-primary/10 rounded-lg">
              <div className="text-sm">
                <span className="font-medium">Date de fin calculée :</span>
                <span className="ml-2 font-mono">{calculateEndDate()}</span>
              </div>
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Annuler
              </Button>
              <Button type="submit">
                Mettre à jour
              </Button>
            </DialogFooter>
          </form>
        </div>
      </DialogContent>
    </Dialog>
  );
}
