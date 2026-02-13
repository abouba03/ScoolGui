"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { GraduationCap, Users, Clock, Loader2, BookOpen, Star, ArrowRight, Filter, SortAsc, Crown } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface VirtualClassroom {
  id: string;
  name: string;
  description: string;
  level: string;
  price: number;
  imageUrl?: string;
  isActive: boolean;
  createdAt: string;
  _count: {
    VirtualClassroomEnrollment: number;
    VirtualCourse: number;
  };
  teacherName?: string;
  isUserEnrolled?: boolean; // Nouvelle propriété pour indiquer si l'utilisateur est inscrit
}

type SortOption = "name" | "price" | "students" | "courses" | "newest" | "oldest";

export default function VirtualClassroomsPage() {
  const [classrooms, setClassrooms] = useState<VirtualClassroom[]>([]);
  const [userEnrolledClassroom, setUserEnrolledClassroom] = useState<VirtualClassroom | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchClassrooms() {
      try {
        // Récupérer toutes les classes
        const res = await fetch("/api/virtual-classrooms", { cache: "no-store" });
        const data = await res.json();
        
        // Récupérer l'inscription de l'utilisateur
        const enrollmentRes = await fetch("/api/user-enrollment", { cache: "no-store" });
        let userEnrollment = null;
        
        if (enrollmentRes.ok) {
          userEnrollment = await enrollmentRes.json();
        }

        // Marquer la classe de l'utilisateur et la séparer
        let userClass = null;
        const otherClasses = data.map((classroom: VirtualClassroom) => {
          const isEnrolled = userEnrollment && userEnrollment.classroomId === classroom.id;
          if (isEnrolled) {
            userClass = { ...classroom, isUserEnrolled: true };
            return null; // On va filtrer cette classe plus tard
          }
          return { ...classroom, isUserEnrolled: false };
        }).filter(Boolean); // Filtrer les valeurs null

        setUserEnrolledClassroom(userClass);
        setClassrooms(otherClasses);
      } catch (error) {
        console.error("Erreur lors du chargement des classes virtuelles:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchClassrooms();
  }, []);

  // Filtrer uniquement les classes actives
  const activeClassrooms = classrooms.filter(c => c.isActive);

  // Calculer les statistiques totales
  const allClassrooms = userEnrolledClassroom ? [userEnrolledClassroom, ...classrooms] : classrooms;
  const totalStudents = allClassrooms.reduce((sum, c) => sum + c._count.VirtualClassroomEnrollment, 0);
  const availableClasses = userEnrolledClassroom ? activeClassrooms.length + 1 : activeClassrooms.length;

  return (
    <div className="min-h-screen bg-gradient-to-b from-white via-gray-50 to-white dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
      <div className="mx-auto p-6 max-w-7xl">
        {/* Header Professionnel et Épuré */}
        <div className="mb-12">
          {/* Hero Section - Clean & Corporate */}
          <div className="relative overflow-hidden rounded-2xl bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 p-8 md:p-12 shadow-sm">
            {/* Subtle accent line */}
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-800 via-green-500 to-transparent"></div>
            
            <div className="relative z-10">
              <div className="flex items-start justify-between gap-8">
                <div className="flex items-start gap-4 flex-1">
                  <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800/30">
                    <GraduationCap className="h-6 w-6 text-blue-800 dark:text-blue-400" />
                  </div>
                  <div>
                    <h1 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-2">
                      Classes Virtuelles
                    </h1>
                    <p className="text-gray-600 dark:text-gray-400 text-base md:text-lg font-medium">
                      Explorez nos formations en ligne de qualité professionnelle
                    </p>
                  </div>
                </div>
              </div>

              {/* Stats row - Minimalist */}
              <div className="grid grid-cols-3 gap-6 md:gap-8 mt-8 pt-8 border-t border-gray-200 dark:border-slate-800">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-green-50 dark:bg-green-900/20 rounded border border-green-200 dark:border-green-800/30">
                    <div className="w-2.5 h-2.5 bg-green-600 dark:bg-green-400 rounded-full"></div>
                  </div>
                  <div>
                    <p className="text-gray-500 dark:text-gray-500 text-xs font-medium">ACTIVES</p>
                    <p className="text-xl font-bold text-gray-900 dark:text-white">{availableClasses}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-blue-50 dark:bg-blue-900/20 rounded border border-blue-200 dark:border-blue-800/30">
                    <Users className="w-2.5 h-2.5 text-blue-600 dark:text-blue-400" />
                  </div>
                  <div>
                    <p className="text-gray-500 dark:text-gray-500 text-xs font-medium">INSCRITS</p>
                    <p className="text-xl font-bold text-gray-900 dark:text-white">{totalStudents.toLocaleString()}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-green-50 dark:bg-green-900/20 rounded border border-green-200 dark:border-green-800/30">
                    <Star className="w-2.5 h-2.5 text-green-600 dark:text-green-400 fill-current" />
                  </div>
                  <div>
                    <p className="text-gray-500 dark:text-gray-500 text-xs font-medium">RATING</p>
                    <p className="text-xl font-bold text-gray-900 dark:text-white">4.8/5</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-32">
            <div className="relative mb-8">
              <div className="w-16 h-16 border-2 border-gray-300 dark:border-slate-700 border-t-2 border-t-blue-800 rounded-full animate-spin"></div>
            </div>
            <p className="text-lg font-semibold text-gray-900 dark:text-gray-100">Chargement...</p>
          </div>
        ) : (
          <div className="space-y-12">
            {/* Classe de l'utilisateur */}
            {userEnrolledClassroom && (
              <div>
                <div className="flex items-center gap-3 mb-6">
                  <div className="h-1 w-8 bg-gradient-to-r from-blue-800 to-green-500"></div>
                  <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Ma Classe</h2>
                  <Badge className="bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 border border-blue-300 dark:border-blue-800/50">
                    Active
                  </Badge>
                </div>
                <Card className="group relative overflow-hidden border border-gray-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-all duration-300 bg-white dark:bg-slate-900 rounded-xl">
                  {/* Accent bar */}
                  <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-800 to-green-500"></div>

                  <div className="md:flex">
                    {/* Image */}
                    <div className="relative w-full md:w-64 h-48 md:h-auto overflow-hidden bg-gray-100 dark:bg-slate-800">
                      {userEnrolledClassroom.imageUrl ? (
                        <img
                          src={userEnrolledClassroom.imageUrl}
                          alt={userEnrolledClassroom.name}
                          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                      ) : (
                        <div className="w-full h-full bg-gradient-to-br from-gray-200 to-gray-300 dark:from-slate-700 dark:to-slate-800 flex items-center justify-center">
                          <span className="text-4xl font-bold text-gray-400 dark:text-slate-600">
                            {userEnrolledClassroom.name.substring(0, 1).toUpperCase()}
                          </span>
                        </div>
                      )}
                      <div className="absolute top-4 right-4">
                        <Badge className="bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 text-xs font-bold border border-green-300 dark:border-green-800/50">
                          ● Actif
                        </Badge>
                      </div>
                    </div>

                    {/* Content */}
                    <div className="flex-1 p-8 flex flex-col justify-between">
                      <div>
                        <div className="flex items-start justify-between gap-4 mb-3">
                          <h3 className="text-2xl font-bold text-gray-900 dark:text-white leading-tight">
                            {userEnrolledClassroom.name}
                          </h3>
                          <div className="flex items-center gap-1 bg-green-50 dark:bg-green-900/20 px-2 py-1 rounded border border-green-200 dark:border-green-800/50">
                            <Star className="w-4 h-4 fill-green-600 text-green-600 dark:fill-green-400 dark:text-green-400" />
                            <span className="text-sm font-bold text-green-700 dark:text-green-400">4.8</span>
                          </div>
                        </div>
                        <p className="text-gray-600 dark:text-gray-400 text-sm mb-6 line-clamp-2">
                          {userEnrolledClassroom.description}
                        </p>
                      </div>

                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-6">
                          <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                            <div className="p-1 bg-gray-100 dark:bg-slate-800 rounded">
                              <Users className="w-4 h-4" />
                            </div>
                            <span className="font-medium">{userEnrolledClassroom._count.VirtualClassroomEnrollment} inscrits</span>
                          </div>
                          <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                            <div className="p-1 bg-gray-100 dark:bg-slate-800 rounded">
                              <BookOpen className="w-4 h-4" />
                            </div>
                            <span className="font-medium">{userEnrolledClassroom._count.VirtualCourse} cours</span>
                          </div>
                        </div>
                        <Link href={`/classes-virtuelles/${userEnrolledClassroom.id}/courses`}>
                          <Button className="bg-gradient-to-r from-blue-800 to-green-500 hover:from-blue-900 hover:to-green-600 text-white border-0 rounded-lg font-bold text-sm">
                            Accéder
                          </Button>
                        </Link>
                      </div>
                    </div>
                  </div>
                </Card>
              </div>
            )}

            {/* Autres classes */}
            {activeClassrooms.length > 0 && (
              <div>
                <div className="flex items-center gap-3 mb-6">
                  <div className="h-1 w-8 bg-gray-400 dark:bg-slate-600"></div>
                  <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                    {userEnrolledClassroom ? "Autres Classes" : "Classes Disponibles"}
                  </h2>
                  <Badge variant="secondary" className="bg-gray-100 dark:bg-slate-800 text-gray-700 dark:text-gray-300 border-0">
                    {activeClassrooms.length}
                  </Badge>
                </div>
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                  {activeClassrooms.map((classroom, index) => (
                    <Card
                      key={classroom.id}
                      className="group relative overflow-hidden border border-gray-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-all duration-300 bg-white dark:bg-slate-900 rounded-lg flex flex-col"
                      style={{ 
                        animationDelay: `${index * 50}ms`,
                        animation: 'fadeInUp 0.5s ease-out forwards'
                      }}
                    >
                      {/* Accent bar hover */}
                      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-800 to-green-500 opacity-0 group-hover:opacity-100 transition-opacity"></div>

                      {/* Image */}
                      <div className="relative h-32 overflow-hidden bg-gray-100 dark:bg-slate-800">
                        {classroom.imageUrl ? (
                          <img
                            src={classroom.imageUrl}
                            alt={classroom.name}
                            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                          />
                        ) : (
                          <div className="w-full h-full bg-gradient-to-br from-gray-200 to-gray-300 dark:from-slate-700 dark:to-slate-800 flex items-center justify-center">
                            <span className="text-2xl font-bold text-gray-400 dark:text-slate-600">
                              {classroom.name.substring(0, 1).toUpperCase()}
                            </span>
                          </div>
                        )}
                        <div className="absolute top-2 right-2">
                          <Badge className="bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 text-xs font-bold border border-green-300 dark:border-green-800/50">
                            Actif
                          </Badge>
                        </div>
                        <div className="absolute top-2 left-2">
                          <Badge className="bg-gray-100 dark:bg-slate-700 text-gray-700 dark:text-gray-300 text-xs font-semibold border border-gray-300 dark:border-slate-600">
                            {classroom.level}
                          </Badge>
                        </div>
                      </div>

                      {/* Content */}
                      <div className="p-4 flex-1 flex flex-col">
                        <div className="flex items-start justify-between gap-2 mb-2">
                          <h3 className="font-bold text-sm text-gray-900 dark:text-white line-clamp-2">
                            {classroom.name}
                          </h3>
                          <div className="flex items-center gap-0.5 bg-green-50 dark:bg-green-900/20 px-1.5 py-0.5 rounded flex-shrink-0">
                            <Star className="w-3 h-3 fill-green-600 text-green-600 dark:fill-green-400 dark:text-green-400" />
                            <span className="text-xs font-bold text-green-700 dark:text-green-400">4.8</span>
                          </div>
                        </div>

                        <p className="text-xs text-gray-600 dark:text-gray-400 line-clamp-2 mb-3 flex-1">
                          {classroom.description}
                        </p>

                        <div className="flex items-center justify-between text-xs text-gray-600 dark:text-gray-400 mb-4 pb-4 border-t border-gray-200 dark:border-slate-800 pt-3">
                          <div className="font-bold text-gray-900 dark:text-white">
                            {classroom.price > 0 ? `${classroom.price.toLocaleString('fr')} GNF` : 'Gratuit'}
                          </div>
                          <div className="flex items-center gap-2">
                            <Users className="w-3 h-3" />
                            <span>{classroom._count.VirtualClassroomEnrollment}</span>
                          </div>
                        </div>

                        <Link href={`/classes-virtuelles/${classroom.id}/courses`} className="block mt-auto">
                          <Button 
                            className="w-full bg-gradient-to-r from-blue-800 to-green-500 hover:from-blue-900 hover:to-green-600 text-white border-0 rounded-lg font-bold text-xs h-8"
                            size="sm"
                          >
                            Accéder
                          </Button>
                        </Link>
                      </div>
                    </Card>
                  ))}
                </div>
              </div>
            )}

            {/* Empty state */}
            {activeClassrooms.length === 0 && !userEnrolledClassroom && (
              <div className="text-center py-24">
                <div className="w-20 h-20 bg-gray-100 dark:bg-slate-800 rounded-lg flex items-center justify-center mx-auto mb-6">
                  <BookOpen className="h-10 w-10 text-gray-400 dark:text-slate-600" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                  Aucune classe disponible
                </h3>
                <p className="text-gray-600 dark:text-gray-400 max-w-sm mx-auto text-sm">
                  Les classes virtuelles seront bientôt disponibles.
                </p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Animations CSS optimisées */}
      <style jsx global>{`
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        .line-clamp-2 {
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
        
        .line-clamp-3 {
          display: -webkit-box;
          -webkit-line-clamp: 3;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
        
        /* Scrollbar moderne */
        ::-webkit-scrollbar {
          width: 8px;
          height: 8px;
        }
        
        ::-webkit-scrollbar-track {
          background: transparent;
        }
        
        ::-webkit-scrollbar-thumb {
          background: rgba(59, 130, 246, 0.3);
          border-radius: 4px;
        }
        
        ::-webkit-scrollbar-thumb:hover {
          background: rgba(59, 130, 246, 0.5);
        }

        /* Select styling amélioré */
        [role="combobox"] {
          transition: all 0.3s ease;
        }

        /* Animation de chargement premium */
        @keyframes pulse-soft {
          0%, 100% {
            opacity: 1;
          }
          50% {
            opacity: 0.7;
          }
        }

        .animate-pulse-soft {
          animation: pulse-soft 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
        }
      `}</style>
    </div>
  );
}

