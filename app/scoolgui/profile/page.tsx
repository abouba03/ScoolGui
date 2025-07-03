//C:\Users\aboub\OneDrive\Desktop\ScoolGui\app\scoolgui\profile\page.tsx

"use client";

import { useEffect, useState } from "react";
import { useUser } from "@clerk/nextjs";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { 
  Edit, 
  User, 
  Phone, 
  MapPin, 
  School, 
  Calendar,
  Mail,
  GraduationCap,
  Settings,
  Shield,
  BookOpen,
  Clock,
  CheckCircle
} from "lucide-react";
import Link from "next/link";
import { PageLoader } from "@/components/page-loader";

interface UserProfileData {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  city: string;
  school: string;
  academicLevel: string;
  dateOfBirth: Date | null;
  image: string | null;
  role: string;
  createAt: Date;
  updatedAt: Date;
}

export default function UserProfile() {
  const { user } = useUser();
  const [userData, setUserData] = useState<UserProfileData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        setIsLoading(true);
        const response = await fetch("/api/settings");
        const data = await response.json();

        if (!data.success) {
          throw new Error(data.error);
        }

        setUserData(data.user);
      } catch (err: unknown) {
        if (err instanceof Error) {
          setError(err.message);
        } else {
          setError("Une erreur inconnue s'est produite.");
        }
      } finally {
        setIsLoading(false);
      }
    };

    if (user) {
      fetchUserData();
    }
  }, [user]);

  const getRoleBadge = (role: string) => {
    switch (role) {
      case 'ADMIN':
        return (
          <Badge className="bg-red-100 text-red-800 border-red-200">
            <Shield className="h-3 w-3 mr-1" />
            Administrateur
          </Badge>
        );
      case 'TEACHER':
        return (
          <Badge className="bg-blue-100 text-blue-800 border-blue-200">
            <GraduationCap className="h-3 w-3 mr-1" />
            Professeur
          </Badge>
        );
      case 'STUDENT':
        return (
          <Badge className="bg-green-100 text-green-800 border-green-200">
            <BookOpen className="h-3 w-3 mr-1" />
            Étudiant
          </Badge>
        );
      default:
        return (
          <Badge variant="outline">
            <User className="h-3 w-3 mr-1" />
            Utilisateur
          </Badge>
        );
    }
  };

  if (error) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <Card className="w-full">
          <CardContent className="p-6 text-center">
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <User className="h-8 w-8 text-red-500" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Erreur de chargement</h3>
            <p className="text-red-600 mb-4">{error}</p>
            <Button onClick={() => window.location.reload()} variant="outline">
              Réessayer
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (isLoading || !userData) {
    return <PageLoader />;
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="container mx-auto px-4 py-4 ">
        <div className="mb-8">
          <div className="h-40 bg-gradient-to-r from-slate-100 to-slate-200 rounded-xl relative overflow-hidden mb-6">
            <div className="absolute inset-0 bg-gradient-to-r from-blue-500/10 to-indigo-500/10"></div>
          </div>
          
          <Card className="border border-slate-200 shadow-sm bg-white -mt-20 relative z-10">
            <CardContent className="p-6">
              <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
                <div className="relative mx-auto md:mx-0">
                  <Avatar className="h-24 w-24 border-4 border-white shadow-lg">
                    <AvatarImage src={userData.image || undefined} />
                    <AvatarFallback className="bg-gradient-to-br from-blue-500 to-indigo-600 text-white text-2xl font-bold">
                      {`${userData.firstName?.[0] || ''}${userData.lastName?.[0] || ''}` || 'U'}
                    </AvatarFallback>
                  </Avatar>
                  <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-green-500 rounded-full border-2 border-white flex items-center justify-center">
                    <CheckCircle className="h-3 w-3 text-white" />
                  </div>
                </div>
                
                <div className="flex-1 text-center md:text-left">
                  <div className="space-y-3">
                    <div>
                      <h1 className="text-2xl font-bold text-gray-900 mb-2">
                        {`${userData.firstName || ''} ${userData.lastName || ''}`.trim() || 'Utilisateur'}
                      </h1>
                      <div className="flex flex-wrap items-center gap-3 justify-center md:justify-start mb-3">
                        <div className="flex items-center gap-2 text-gray-600">
                          <Mail className="h-4 w-4" />
                          <span className="text-sm">{userData.email}</span>
                        </div>
                        <div className="flex items-center gap-2 text-gray-600">
                          <Calendar className="h-4 w-4" />
                          <span className="text-sm">
                            Membre depuis {new Date(userData.createAt).toLocaleDateString('fr-FR', { 
                              month: 'long', 
                              year: 'numeric' 
                            })}
                          </span>
                        </div>
                      </div>
                      
                      {/* Role Badge */}
                      <div className="flex justify-center md:justify-start">
                        {getRoleBadge(userData.role)}
                      </div>
                    </div>
                  </div>
                </div>
                
                {/* Action Button */}
                <div className="mx-auto md:mx-0">
                  <Link href="/scoolgui/profile/settings">
                    <Button className="bg-blue-600 hover:bg-blue-700 text-white">
                      <Edit className="h-4 w-4 mr-2" />
                      Modifier le profil
                    </Button>
                  </Link>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Profile Details */}
        <div className="space-y-6">
          {/* Personal Information */}
          <Card className="border border-slate-200 shadow-sm bg-white">
            <CardHeader className="border-b border-slate-100">
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5 text-slate-600" />
                Informations personnelles
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-slate-100 rounded-lg flex items-center justify-center">
                      <User className="h-4 w-4 text-slate-600" />
                    </div>
                    <div>
                      <div className="text-xs font-medium text-slate-500 uppercase tracking-wider">Prénom</div>
                      <div className="text-sm font-medium text-slate-900">{userData.firstName || "Non renseigné"}</div>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-slate-100 rounded-lg flex items-center justify-center">
                      <User className="h-4 w-4 text-slate-600" />
                    </div>
                    <div>
                      <div className="text-xs font-medium text-slate-500 uppercase tracking-wider">Nom</div>
                      <div className="text-sm font-medium text-slate-900">{userData.lastName || "Non renseigné"}</div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-slate-100 rounded-lg flex items-center justify-center">
                      <Mail className="h-4 w-4 text-slate-600" />
                    </div>
                    <div>
                      <div className="text-xs font-medium text-slate-500 uppercase tracking-wider">Email</div>
                      <div className="text-sm font-medium text-slate-900">{userData.email}</div>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-slate-100 rounded-lg flex items-center justify-center">
                      <Phone className="h-4 w-4 text-slate-600" />
                    </div>
                    <div>
                      <div className="text-xs font-medium text-slate-500 uppercase tracking-wider">Téléphone</div>
                      <div className="text-sm font-medium text-slate-900">{userData.phone || "Non renseigné"}</div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-slate-100 rounded-lg flex items-center justify-center">
                      <MapPin className="h-4 w-4 text-slate-600" />
                    </div>
                    <div>
                      <div className="text-xs font-medium text-slate-500 uppercase tracking-wider">Ville</div>
                      <div className="text-sm font-medium text-slate-900">{userData.city || "Non renseignée"}</div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-slate-100 rounded-lg flex items-center justify-center">
                      <Calendar className="h-4 w-4 text-slate-600" />
                    </div>
                    <div>
                      <div className="text-xs font-medium text-slate-500 uppercase tracking-wider">Date de naissance</div>
                      <div className="text-sm font-medium text-slate-900">
                        {userData.dateOfBirth 
                          ? new Date(userData.dateOfBirth).toLocaleDateString('fr-FR', {
                              day: 'numeric',
                              month: 'long',
                              year: 'numeric'
                            })
                          : "Non renseignée"
                        }
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Academic Information */}
          <Card className="border border-slate-200 shadow-sm bg-white">
            <CardHeader className="border-b border-slate-100">
              <CardTitle className="flex items-center gap-2">
                <GraduationCap className="h-5 w-5 text-slate-600" />
                Informations académiques
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-slate-100 rounded-lg flex items-center justify-center">
                    <School className="h-4 w-4 text-slate-600" />
                  </div>
                  <div>
                    <div className="text-xs font-medium text-slate-500 uppercase tracking-wider">École / Établissement</div>
                    <div className="text-sm font-medium text-slate-900">{userData.school || "Non renseigné"}</div>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-slate-100 rounded-lg flex items-center justify-center">
                    <BookOpen className="h-4 w-4 text-slate-600" />
                  </div>
                  <div>
                    <div className="text-xs font-medium text-slate-500 uppercase tracking-wider">Niveau académique</div>
                    <div className="text-sm font-medium text-slate-900">{userData.academicLevel || "Non renseigné"}</div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Account Information */}
          <Card className="border border-slate-200 shadow-sm bg-white">
            <CardHeader className="border-b border-slate-100">
              <CardTitle className="flex items-center gap-2">
                <Settings className="h-5 w-5 text-slate-600" />
                Informations du compte
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-slate-100 rounded-lg flex items-center justify-center">
                      <Shield className="h-4 w-4 text-slate-600" />
                    </div>
                    <div>
                      <div className="text-xs font-medium text-slate-500 uppercase tracking-wider">Rôle</div>
                      <div className="text-sm font-medium text-slate-900">
                        {userData.role === 'ADMIN' ? 'Administrateur' : 
                         userData.role === 'TEACHER' ? 'Professeur' : 
                         userData.role === 'STUDENT' ? 'Étudiant' : 'Utilisateur'}
                      </div>
                    </div>
                  </div>
                  {getRoleBadge(userData.role)}
                </div>

                <Separator />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-slate-600">
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4" />
                    <span>Compte créé le {new Date(userData.createAt).toLocaleDateString('fr-FR')}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4" />
                    <span>Mis à jour le {new Date(userData.updatedAt).toLocaleDateString('fr-FR')}</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <Card className="border border-slate-200 shadow-sm bg-white">
            <CardHeader className="border-b border-slate-100">
              <CardTitle className="flex items-center gap-2">
                <Settings className="h-5 w-5 text-slate-600" />
                Actions rapides
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <div className="flex flex-col sm:flex-row gap-4">
                <Link href="/scoolgui/profile/settings" className="flex-1">
                  <Button variant="outline" className="w-full">
                    <Edit className="h-4 w-4 mr-2" />
                    Modifier mes informations
                  </Button>
                </Link>
                <Link href={`/scoolgui/profile/${userData.id}`} className="flex-1">
                  <Button variant="outline" className="w-full">
                    <User className="h-4 w-4 mr-2" />
                    Voir mon profil public
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
