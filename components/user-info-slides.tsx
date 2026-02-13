'use client';

import { useState, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { Loader2, CheckCircle, ChevronRight, ChevronLeft, User, Phone, Calendar, MapPin, BookOpen, GraduationCap } from 'lucide-react';
import { toast } from '@/hooks/use-toast';

interface UserInfoSlidesProps {
  userId?: string;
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

interface UserInfo {
  firstName: string;
  lastName: string;
  phone: string;
  dateOfBirth: string;
  city: string;
  school: string;
  academicLevel: string;
  otherAcademicLevel?: string;
}

const CLASSES = [
  "6ème",
  "7ème",
  "8ème",
  "9ème",
  "10ème",
  "11ème SM",
  "11ème SE",
  "11ème SS",
  "12ème SM",
  "12ème SE",
  "12ème SS",
  "Terminale SM",
  "Terminale SE",
  "Terminale SS",
];

interface StepConfig {
  id: string;
  label: string;
  title: string;
  icon: React.ReactNode;
  placeholder?: string;
  field: keyof UserInfo;
  type?: string;
  hint?: string;
  isSelect?: boolean;
  options?: string[];
  validation?: (value: string) => { valid: boolean; message?: string };
}

export function UserInfoSlides({ userId, existingData }: UserInfoSlidesProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [formData, setFormData] = useState<UserInfo>({
    firstName: existingData?.firstName || '',
    lastName: existingData?.lastName || '',
    phone: existingData?.phone || '',
    dateOfBirth: existingData?.dateOfBirth || '',
    city: existingData?.city || '',
    school: existingData?.school || '',
    academicLevel: existingData?.academicLevel || '',
    otherAcademicLevel: ''
  });

  // Étapes configurations
  const allSteps: StepConfig[] = [
    {
      id: 'firstName',
      label: 'Prénom',
      title: 'Quel est votre prénom ?',
      icon: <User className="w-8 h-8 text-blue-500" />,
      placeholder: 'Mamadou, Fatoumata, Halimatou...',
      field: 'firstName'
    },
    {
      id: 'lastName',
      label: 'Nom',
      title: 'Quel est votre nom de famille ?',
      icon: <User className="w-8 h-8 text-blue-600" />,
      placeholder: 'Diallo, Bah, Sow, Traoré...',
      field: 'lastName'
    },
    {
      id: 'phone',
      label: 'Téléphone',
      title: 'Votre numéro WhatsApp ?',
      icon: <Phone className="w-8 h-8 text-green-500" />,
      placeholder: '+2246XXXXXXXX',
      field: 'phone',
      hint: 'Guinée: +224 + 10 chiffres',
      validation: (value: string) => {
        if (!value.startsWith('+')) {
          return { valid: false, message: 'Le numéro doit commencer par +' };
        }
        if (value.length < 10) {
          return { valid: false, message: 'Numéro incomplet (minimum 10 chiffres)' };
        }
        return { valid: true };
      }
    },
    {
      id: 'dateOfBirth',
      label: 'Date de naissance',
      title: 'Votre date de naissance ?',
      icon: <Calendar className="w-8 h-8 text-purple-500" />,
      placeholder: 'YYYY-MM-DD',
      field: 'dateOfBirth',
      type: 'date',
      validation: (value: string) => {
        const date = new Date(value);
        if (isNaN(date.getTime())) {
          return { valid: false, message: 'Date invalide' };
        }
        if (date > new Date()) {
          return { valid: false, message: 'La date doit être dans le passé' };
        }
        return { valid: true };
      }
    },
    {
      id: 'city',
      label: 'Ville',
      title: 'Votre ville de résidence ?',
      icon: <MapPin className="w-8 h-8 text-red-500" />,
      placeholder: 'Conakry, Kindia, Mamou, Labé...',
      field: 'city'
    },
    {
      id: 'school',
      label: 'Établissement',
      title: 'Votre école/établissement ?',
      icon: <BookOpen className="w-8 h-8 text-amber-500" />,
      placeholder: 'Lycée Ahmed Sékou Touré, UGANC...',
      field: 'school'
    },
    {
      id: 'academicLevel',
      label: 'Classe/Niveau',
      title: 'Votre classe ou niveau d\'étude ?',
      icon: <GraduationCap className="w-8 h-8 text-indigo-500" />,
      field: 'academicLevel',
      isSelect: true,
      options: [...CLASSES, 'Autre'],
      placeholder: 'Sélectionnez votre classe'
    }
  ];

  // Ajouter l'étape "Autre" si nécessaire
  const stepsToShow = useMemo(() => {
    const filtered = allSteps.filter(step => {
      const value = existingData?.[step.field as keyof typeof existingData];
      return !value || (typeof value === 'string' && !value.trim());
    });

    // Si l'utilisateur a sélectionné "Autre", ajouter l'étape pour remplir le champ
    const showOtherStep = formData.academicLevel === 'Autre' && 
      filtered.some(s => s.field === 'academicLevel');

    if (showOtherStep && !filtered.some(s => s.id === 'otherAcademicLevel')) {
      filtered.push({
        id: 'otherAcademicLevel',
        label: 'Autre classe',
        title: 'Veuillez préciser votre classe',
        icon: <GraduationCap className="w-8 h-8 text-indigo-500" />,
        placeholder: 'Ex: 1ère année Université, Master...',
        field: 'otherAcademicLevel'
      });
    }

    return filtered;
  }, [existingData, formData.academicLevel, allSteps]);

  if (stepsToShow.length === 0) {
    return (
      <Card className="p-8 max-w-md mx-auto text-center bg-gradient-to-br from-green-50 to-emerald-50 border-green-200">
        <div className="space-y-4">
          <div className="flex justify-center">
            <CheckCircle className="w-16 h-16 text-green-500" />
          </div>
          <h2 className="text-2xl font-bold text-green-600">Profil Complet ! ✓</h2>
          <p className="text-muted-foreground">
            Toutes vos informations sont à jour. Bienvenue sur ScoolGui ! 🎓
          </p>
        </div>
      </Card>
    );
  }

  const handleInputChange = (value: string) => {
    setFormData(prev => ({
      ...prev,
      [step.field]: value
    }));
  };

  const handleNext = () => {
    const currentValue = formData[step.field];
    
    // Validation de base
    if (!currentValue?.trim()) {
      toast({
        title: 'Champ requis',
        description: `Veuillez remplir ${step.label}`,
        variant: 'destructive'
      });
      return;
    }

    // Validation personnalisée
    if (step.validation) {
      const validation = step.validation(currentValue);
      if (!validation.valid) {
        toast({
          title: 'Validation échouée',
          description: validation.message,
          variant: 'destructive'
        });
        return;
      }
    }

    if (currentStep < stepsToShow.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      handleSubmit();
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      // Si "Autre" a été sélectionné, utiliser la valeur custom
      const academicLevelValue = formData.academicLevel === 'Autre' 
        ? formData.otherAcademicLevel 
        : formData.academicLevel;

      const res = await fetch('/api/user/update-profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          academicLevel: academicLevelValue
        })
      });

      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.error || 'Erreur lors de la mise à jour');
      }

      setCompleted(true);
      toast({
        title: 'Succès ! 🎉',
        description: 'Vos informations ont été enregistrées'
      });

      // Recharger la page après succès
      setTimeout(() => {
        window.location.href = '/scoolgui';
      }, 2000);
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

  if (completed) {
    return (
      <div className="w-full max-w-md mx-auto">
        <Card className="p-6 md:p-8 text-center bg-gradient-to-br from-green-50 via-green-100 to-emerald-50 border-green-200 shadow-2xl">
          <div className="space-y-5">
            <div className="flex justify-center">
              <div className="relative w-16 h-16 md:w-20 md:h-20 bg-gradient-to-br from-green-400 to-green-600 rounded-full flex items-center justify-center animate-pulse shadow-lg">
                <CheckCircle className="w-10 h-10 md:w-12 md:h-12 text-white" />
              </div>
            </div>
            <div className="space-y-2">
              <h2 className="text-2xl md:text-3xl font-bold text-green-700">Parfait ! ✓</h2>
              <p className="text-green-600 font-medium text-sm">Votre profil est complété</p>
            </div>
            <p className="text-xs md:text-sm text-gray-600 leading-relaxed">
              Vos informations sont sécurisées et vous pouvez maintenant accéder à tous les cours ScoolGui.
            </p>
            <div className="h-1 bg-gradient-to-r from-green-400 to-emerald-400 rounded-full w-16 mx-auto"></div>
          </div>
        </Card>
      </div>
    );
  }

  const progress = ((currentStep + 1) / stepsToShow.length) * 100;
  const step = stepsToShow[currentStep];

  return (
    <div className="w-full h-screen md:h-auto flex items-center justify-center">
      <div className="w-full max-w-2xl md:max-w-lg mx-auto px-3 py-3">
        <Card className="p-0 overflow-hidden shadow-2xl border-0 bg-white rounded-2xl h-screen md:h-auto flex flex-col">
          {/* Header Ultra-Compact */}
          <div className="relative bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800 px-4 py-3 md:px-6 md:py-4 text-white overflow-hidden flex-shrink-0">
            {/* Décoration background */}
            <div className="absolute top-0 right-0 w-40 h-40 bg-blue-500 rounded-full opacity-15 -mr-20 -mt-20"></div>
            <div className="absolute bottom-0 left-0 w-32 h-32 bg-indigo-500 rounded-full opacity-15 -ml-16 -mb-16"></div>
            
            <div className="relative">
              {/* Une ligne compacte */}
              <div className="flex items-center justify-between gap-3 mb-2">
                <div className="min-w-0 flex-1">
                  <h3 className="text-base md:text-lg font-bold truncate">{step.label}</h3>
                  <p className="text-blue-100 text-xs md:text-xs font-medium">Étape {currentStep + 1}/{stepsToShow.length}</p>
                </div>
                <div className="text-right flex-shrink-0">
                  <div className="text-xl md:text-2xl font-bold text-blue-100">{Math.round(progress)}%</div>
                </div>
              </div>
              
              {/* Barre de progression compacte */}
              <div className="w-full bg-blue-500 rounded-full h-1.5 overflow-hidden shadow-md">
                <div
                  className="bg-gradient-to-r from-green-400 to-emerald-400 h-1.5 rounded-full transition-all duration-700 ease-out"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          </div>

          {/* Contenu principal - Compact et scrollable si nécessaire */}
          <div className="overflow-y-auto flex-1">
            <div className="p-4 md:p-6 space-y-4">
              {/* Icône et titre combinés */}
              <div className="text-center space-y-2">
                <div className="inline-flex items-center justify-center w-12 h-12 md:w-14 md:h-14 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl shadow-sm">
                  {step.icon}
                </div>
                <div>
                  <h2 className="text-lg md:text-xl font-bold text-gray-900">
                    {step.title}
                  </h2>
                  {step.hint && (
                    <p className="text-xs md:text-sm text-blue-600 font-medium mt-1.5">💡 {step.hint}</p>
                  )}
                </div>
              </div>

              {/* Input ou Select - Sans label redondant */}
              <div className="space-y-2">
                {step.isSelect ? (
                  <div className="relative">
                    <select
                      value={formData[step.field]}
                      onChange={(e) => handleInputChange(e.target.value)}
                      size={8}
                      className="w-full px-4 md:px-5 py-2 text-sm md:text-base border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all bg-white cursor-pointer font-medium hover:border-gray-300 hover:shadow-sm disabled:opacity-50 disabled:cursor-not-allowed overflow-y-auto"
                      disabled={loading}
                      autoFocus
                    >
                      <option value="" className="text-gray-500 py-2">
                        {step.placeholder || 'Sélectionnez'}
                      </option>
                      {step.options?.map((option) => (
                        <option key={option} value={option} className="text-gray-900 font-medium py-2">
                          {option}
                        </option>
                      ))}
                    </select>
                  </div>
                ) : (
                  <Input
                    type={step.type || 'text'}
                    placeholder={step.placeholder}
                    value={formData[step.field]}
                    onChange={(e) => handleInputChange(e.target.value)}
                    onKeyPress={(e) => {
                      if (e.key === 'Enter') handleNext();
                    }}
                    className="h-11 md:h-12 px-4 text-sm md:text-base border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all font-medium placeholder:text-gray-400 hover:border-gray-300 hover:shadow-sm"
                    disabled={loading}
                    autoFocus
                  />
                )}
              </div>

              {/* Boutons compacts */}
              <div className="flex gap-2 pt-1">
                <Button
                  variant="outline"
                  onClick={handleBack}
                  disabled={currentStep === 0 || loading}
                  className="flex-1 h-10 md:h-11 rounded-lg border-2 border-gray-300 hover:border-gray-400 hover:bg-gray-50 font-medium transition-all disabled:opacity-50 text-xs md:text-sm"
                >
                  <ChevronLeft className="w-3.5 h-3.5 md:w-4 md:h-4" />
                </Button>
                <Button
                  onClick={handleNext}
                  disabled={loading}
                  className="flex-1 h-10 md:h-11 rounded-lg bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-bold transition-all shadow-md hover:shadow-lg text-xs md:text-sm"
                >
                  {loading && <Loader2 className="w-3 h-3 mr-1.5 animate-spin" />}
                  {currentStep === stepsToShow.length - 1 ? 'Terminer' : 'Suivant'}
                  {!loading && <ChevronRight className="w-3.5 h-3.5 md:w-4 md:h-4" />}
                </Button>
              </div>

              {/* Infos compactes en une seule ligne */}
              <div className="bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-200 rounded-lg p-2.5 md:p-3 flex items-center gap-2">
                <svg className="w-4 h-4 md:w-5 md:h-5 text-blue-600 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
                <p className="text-xs text-blue-700 font-medium">Données sécurisées • Chiffrement SSL • RGPD</p>
              </div>
            </div>
          </div>

          {/* Footer Ultra-Compact */}
          <div className="bg-gray-50 border-t border-gray-200 px-4 md:px-6 py-2 flex items-center justify-between flex-shrink-0 text-xs">
            <p className="text-gray-500">💾 Auto-sauvegardé</p>
            <p className="font-medium text-gray-700">ScoolGui</p>
          </div>
        </Card>
      </div>
    </div>
  );
}
