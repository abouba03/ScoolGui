"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Sparkles, Loader2, CheckCircle2, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/hooks/use-toast";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface AIChapterGeneratorProps {
  chapterId: string;
  courseId: string;
  classroomId: string;
  currentTitle?: string;
  currentDescription?: string;
  hasExistingContent?: boolean;
}

export function AIChapterGenerator({
  chapterId,
  courseId,
  classroomId,
  currentTitle,
  currentDescription,
  hasExistingContent,
}: AIChapterGeneratorProps) {
  const router = useRouter();
  const [isGenerating, setIsGenerating] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [isRegenerateMode, setIsRegenerateMode] = useState(false);
  
  const [formData, setFormData] = useState({
    subject: "",
    level: "",
    objectives: "",
    customInstructions: "",
  });

  const handleRegenerate = () => {
    setIsRegenerateMode(true);
    setFormData({
      subject: currentTitle || "",
      level: "",
      objectives: currentDescription || "",
      customInstructions: "",
    });
    setIsExpanded(true);
  };

  const handleGenerate = async () => {
    // Validation
    if (!formData.subject.trim()) {
      toast({
        title: "Erreur",
        description: "Veuillez entrer un sujet pour le cours",
        variant: "destructive",
      });
      return;
    }

    setIsGenerating(true);

    try {
      const response = await fetch("/api/ai/generate-chapter", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          chapterId,
          courseId,
          subject: formData.subject,
          level: formData.level,
          objectives: formData.objectives,
          customInstructions: formData.customInstructions,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Échec de la génération");
      }

      toast({
        title: "✅ Cours généré avec succès!",
        description: `${data.data.slidesCount} slides créées pour "${data.data.title}"`,
      });

      // Fermer le formulaire et forcer le rechargement complet de la page
      setIsExpanded(false);
      
      // Utiliser window.location.reload() pour un rechargement complet
      setTimeout(() => {
        window.location.reload();
      }, 500);

    } catch (error: any) {
      console.error("[AI_GENERATOR] Error:", error);
      toast({
        title: "❌ Erreur de génération",
        description: error.message || "Une erreur s'est produite",
        variant: "destructive",
      });
    } finally {
      setIsGenerating(false);
    }
  };

  if (!isExpanded) {
    return (
      <Card className="border-purple-200 bg-gradient-to-r from-purple-50 to-pink-50">
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-purple-100">
                <Sparkles className="h-5 w-5 text-purple-600" />
              </div>
              <div>
                <h3 className="font-semibold text-purple-900">
                  Créer un cours avec l'IA
                </h3>
                <p className="text-sm text-purple-700">
                  Dis le sujet et l'IA créera un cours complet automatiquement
                </p>
              </div>
            </div>
            <div className="flex gap-2">
              {hasExistingContent && (
                <Button
                  onClick={handleRegenerate}
                  variant="outline"
                  className="border-green-300 hover:bg-green-100 text-green-700"
                >
                  Régénérer (améliorer)
                </Button>
              )}
              <Button
                onClick={() => setIsExpanded(true)}
                variant="outline"
                className="border-purple-300 hover:bg-purple-100"
              >
                Créer un cours
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-purple-200 bg-gradient-to-r from-purple-50 to-pink-50">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-purple-100">
              <Sparkles className="h-6 w-6 text-purple-600" />
            </div>
            <div>
              <CardTitle className="text-purple-900">
                {isRegenerateMode ? "Régénérer le cours (amélioration)" : "Créer un cours avec l'IA"}
              </CardTitle>
              <CardDescription className="text-purple-700">
                {isRegenerateMode 
                  ? "L'IA va améliorer le cours existant avec un meilleur contenu, mieux aéré et structuré"
                  : "Indiquez le sujet; l'IA génère un cours complet au style scolaire (impersonnel, sans phrases adressées aux élèves)"}
              </CardDescription>
            </div>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsExpanded(false)}
            disabled={isGenerating}
          >
            Réduire
          </Button>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="subject">
              Sujet du cours <span className="text-red-500">*</span>
            </Label>
            <Input
              id="subject"
              placeholder="Ex: L'électricité, la photosynthèse, la Révolution française..."
              value={formData.subject}
              onChange={(e) =>
                setFormData({ ...formData, subject: e.target.value })
              }
              disabled={isGenerating}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="level">Classe ou niveau</Label>
            <Select
              value={formData.level}
              onValueChange={(value) =>
                setFormData({ ...formData, level: value })
              }
              disabled={isGenerating}
            >
              <SelectTrigger id="level">
                <SelectValue placeholder="Choisir la classe (optionnel)" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="7ème">7ème année</SelectItem>
                <SelectItem value="8ème">8ème année</SelectItem>
                <SelectItem value="9ème">9ème année</SelectItem>
                <SelectItem value="10ème">10ème année</SelectItem>
                <SelectItem value="11ème SM">11ème SM (Sciences Mathématiques)</SelectItem>
                <SelectItem value="11ème SS">11ème SS (Sciences Sociales)</SelectItem>
                <SelectItem value="11ème SE">11ème SE (Sciences Expérimentales)</SelectItem>
                <SelectItem value="12ème SM">12ème SM (Sciences Mathématiques)</SelectItem>
                <SelectItem value="12ème SS">12ème SS (Sciences Sociales)</SelectItem>
                <SelectItem value="12ème SE">12ème SE (Sciences Expérimentales)</SelectItem>
                <SelectItem value="TSM">TSM (Terminale Sciences Mathématiques)</SelectItem>
                <SelectItem value="TSS">TSS (Terminale Sciences Sociales)</SelectItem>
                <SelectItem value="TSE">TSE (Terminale Sciences Expérimentales)</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="objectives">Ce que le cours doit couvrir</Label>
          <Textarea
            id="objectives"
            placeholder="Ex: Comprendre les principes de base, savoir appliquer dans des cas pratiques, analyser les problèmes..."
            value={formData.objectives}
            onChange={(e) =>
              setFormData({ ...formData, objectives: e.target.value })
            }
            disabled={isGenerating}
            rows={3}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="customInstructions">Consignes personnalisées (optionnel)</Label>
          <Textarea
            id="customInstructions"
            placeholder="Ex: Ajouter plus d'exemples africains, utiliser un ton plus décontracté, mettre l'accent sur les applications pratiques..."
            value={formData.customInstructions}
            onChange={(e) =>
              setFormData({ ...formData, customInstructions: e.target.value })
            }
            disabled={isGenerating}
            rows={2}
          />
        </div>

        <div className="flex items-start gap-2 p-3 bg-blue-50 border border-blue-200 rounded-lg">
          <AlertCircle className="h-5 w-5 text-blue-600 mt-0.5 flex-shrink-0" />
          <div className="text-sm text-blue-800">
            <strong>Comment ça marche</strong>
            <p className="mt-1">L'IA crée un cours complet (minimum 10 slides) au style « cours »:</p>
            <ul className="list-disc list-inside mt-1 ml-2">
              <li>Français le plus simple possible; phrases courtes; vocabulaire courant</li>
              <li>Style impersonnel (pas d'adresse directe ni tournures orales)</li>
              <li>Une idée principale par slide; éviter la surcharge</li>
              <li>Physique/Maths/Chimie: plusieurs formules LaTeX, explications détaillées, 2-3 exemples par formule</li>
              <li>Formules complexes (intégrales, limites, systèmes) en LaTeX/KaTeX</li>
              <li>Pas de prérequis, pas de quiz, pas de transition vers chapitre suivant</li>
              <li>Conclusion synthétique et utile</li>
            </ul>
          </div>
        </div>

        <div className="flex items-center justify-between pt-4 border-t">
          <div className="flex items-center gap-2 text-sm text-gray-600">
            {isGenerating && (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Génération en cours... (ça peut prendre 30-60 secondes)</span>
              </>
            )}
          </div>

          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={() => setIsExpanded(false)}
              disabled={isGenerating}
            >
              Annuler
            </Button>
            <Button
              onClick={handleGenerate}
              disabled={isGenerating || !formData.subject.trim()}
              className="bg-purple-600 hover:bg-purple-700"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  En cours...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4 mr-2" />
                  Créer le cours
                </>
              )}
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
