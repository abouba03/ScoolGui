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
  const [filteredClassrooms, setFilteredClassrooms] = useState<VirtualClassroom[]>([]);
  const [userEnrolledClassroom, setUserEnrolledClassroom] = useState<VirtualClassroom | null>(null);
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState<SortOption>("name");
  const [filterLevel, setFilterLevel] = useState<string>("all");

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

  // Fonction de tri
  const sortClassrooms = (classrooms: VirtualClassroom[], sortBy: SortOption) => {
    const sorted = [...classrooms];
    
    switch (sortBy) {
      case "name":
        return sorted.sort((a, b) => a.name.localeCompare(b.name, 'fr', { sensitivity: 'base' }));
      case "price":
        return sorted.sort((a, b) => a.price - b.price);
      case "students":
        return sorted.sort((a, b) => b._count.VirtualClassroomEnrollment - a._count.VirtualClassroomEnrollment);
      case "courses":
        return sorted.sort((a, b) => b._count.VirtualCourse - a._count.VirtualCourse);
      case "newest":
        return sorted.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      case "oldest":
        return sorted.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
      default:
        return sorted;
    }
  };

  // Fonction de filtrage
  const filterClassrooms = (classrooms: VirtualClassroom[], level: string) => {
    if (level === "all") return classrooms;
    return classrooms.filter(classroom => classroom.level.toLowerCase() === level.toLowerCase());
  };

  // Effet pour trier et filtrer
  useEffect(() => {
    let result = classrooms.filter(c => c.isActive); // Afficher seulement les classes actives
    result = filterClassrooms(result, filterLevel);
    result = sortClassrooms(result, sortBy);
    setFilteredClassrooms(result);
  }, [classrooms, sortBy, filterLevel]);

  // Obtenir les niveaux uniques (inclure la classe de l'utilisateur)
  const allClassrooms = userEnrolledClassroom ? [userEnrolledClassroom, ...classrooms] : classrooms;
  const uniqueLevels = [...new Set(allClassrooms.map(c => c.level))].filter(Boolean);

  // Calculer les statistiques totales
  const totalStudents = allClassrooms.reduce((sum, c) => sum + c._count.VirtualClassroomEnrollment, 0);
  const availableClasses = userEnrolledClassroom ? filteredClassrooms.length + 1 : filteredClassrooms.length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-secondary/5">
      <div className=" mx-auto p-6">
        {/* Header moderne */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-3 mb-4">
            <div className="p-3 bg-gradient-to-br from-primary/20 to-secondary/20 rounded-2xl">
              <GraduationCap className="h-8 w-8 text-primary" />
            </div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
              Classes Virtuelles
            </h1>
          </div>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Découvrez nos classes virtuelles interactives et commencez votre parcours d'apprentissage dès aujourd'hui.
          </p>
          <div className="mt-6 flex items-center justify-center gap-6 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              <span>{availableClasses} classes disponibles</span>
            </div>
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4" />
              <span>{totalStudents} étudiants inscrits</span>
            </div>
          </div>
        </div>

        {/* Contrôles de tri et filtrage */}
        <div className="mb-8 flex flex-col sm:flex-row gap-4 items-center justify-between bg-white/50 dark:bg-background/50 backdrop-blur-sm rounded-2xl p-4 shadow-sm border">
          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-primary" />
            <span className="text-sm font-medium text-primary">Filtrer et trier :</span>
          </div>
          
          <div className="flex flex-wrap gap-3">
            {/* Filtre par niveau */}
            <Select value={filterLevel} onValueChange={setFilterLevel}>
              <SelectTrigger className="w-[140px]">
                <SelectValue placeholder="Niveau" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tous niveaux</SelectItem>
                {uniqueLevels.map(level => (
                  <SelectItem key={level} value={level}>{level}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* Tri */}
            <Select value={sortBy} onValueChange={(value) => setSortBy(value as SortOption)}>
              <SelectTrigger className="w-[160px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="name">
                  <div className="flex items-center gap-2">
                    <SortAsc className="h-4 w-4" />
                    Nom A-Z
                  </div>
                </SelectItem>
                <SelectItem value="price">Prix croissant</SelectItem>
                <SelectItem value="students">Plus d'étudiants</SelectItem>
                <SelectItem value="courses">Plus de cours</SelectItem>
                <SelectItem value="newest">Plus récentes</SelectItem>
                <SelectItem value="oldest">Plus anciennes</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="text-sm text-muted-foreground">
            {filteredClassrooms.length} résultat{filteredClassrooms.length > 1 ? 's' : ''}
          </div>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <div className="relative">
              <div className="w-16 h-16 bg-gradient-to-br from-primary/20 to-secondary/20 rounded-2xl flex items-center justify-center mb-4">
                <Loader2 className="animate-spin w-8 h-8 text-primary" />
              </div>
            </div>
            <p className="text-lg font-medium text-muted-foreground">Chargement des classes...</p>
          </div>
        ) : (
          <div className="space-y-4 ">
            {/* Classe de l'utilisateur en premier */}
            {userEnrolledClassroom && (
              <div>
                <div className="flex items-center gap-2 mb-4">
                  <Crown className="h-5 w-5 text-yellow-500" />
                  <h2 className="text-xl font-semibold text-primary">Ma Classe</h2>
                  <Badge className="bg-yellow-100 text-yellow-800 border-yellow-200">
                    Abonnement actif
                  </Badge>
                </div>
                <div className="grid gap-6 sm:grid-cols-1 lg:grid-cols-1">
                  <Card className="group relative overflow-hidden border-2 border-primary/20 shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-[1.02] bg-gradient-to-br from-primary/5 to-secondary/10 backdrop-blur-sm rounded-xl">
                    {/* Badge spécial pour la classe de l'utilisateur */}
                    <div className="absolute top-2 left-2 z-10">
                      <Badge className="bg-gradient-to-r from-yellow-400 to-yellow-600 text-white shadow-lg">
                        <Crown className="h-3 w-3 mr-1" />
                        Ma Classe
                      </Badge>
                    </div>

                    {/* Image de couverture */}
                    <div className="relative h-40 overflow-hidden">
                      {userEnrolledClassroom.imageUrl ? (
                        <img
                          src={userEnrolledClassroom.imageUrl}
                          alt={userEnrolledClassroom.name}
                          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                      ) : (
                        <div className="w-full h-full bg-gradient-to-br from-primary/70 to-secondary/70 flex items-center justify-center">
                          <div className="text-white text-2xl font-bold opacity-80">
                            {userEnrolledClassroom.name.substring(0, 2).toUpperCase()}
                          </div>
                        </div>
                      )}
                      
                      <div className="absolute top-2 right-2">
                        <Badge className="bg-green-500 hover:bg-green-600 text-white shadow-md">
                          Actif
                        </Badge>
                      </div>
                    </div>

                    {/* Contenu */}
                    <div className="p-6 space-y-4">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-bold text-xl text-primary line-clamp-2 leading-tight">
                          {userEnrolledClassroom.name}
                        </h3>
                        <div className="flex items-center gap-1 text-amber-500 flex-shrink-0">
                          <Star className="h-4 w-4 fill-current" />
                          <span className="text-sm font-medium">4.8</span>
                        </div>
                      </div>

                      <p className="text-muted-foreground line-clamp-2 leading-relaxed">
                        {userEnrolledClassroom.description}
                      </p>

                      <div className="flex items-center justify-between">
                        <Badge variant="secondary" className="bg-primary/10 text-primary">
                          {userEnrolledClassroom.level}
                        </Badge>
                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          <div className="flex items-center gap-1">
                            <Users className="w-4 h-4" />
                            <span>{userEnrolledClassroom._count.VirtualClassroomEnrollment}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <BookOpen className="w-4 h-4" />
                            <span>{userEnrolledClassroom._count.VirtualCourse || 0}</span>
                          </div>
                        </div>
                      </div>

                      <Link href={`/classes-virtuelles/${userEnrolledClassroom.id}/courses`} className="block">
                        <Button className="w-full bg-gradient-to-r from-primary to-secondary hover:from-primary/90 hover:to-secondary/90 transition-all duration-300 group/btn">
                          <span>Accéder à ma classe</span>
                          <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover/btn:translate-x-1" />
                        </Button>
                      </Link>
                    </div>
                  </Card>
                </div>
              </div>
            )}

            {/* Autres classes disponibles */}
            {filteredClassrooms.length > 0 && (
              <div>
                <div className="flex items-center gap-2 mb-4">
                  <BookOpen className="h-5 w-5 text-primary" />
                  <h2 className="text-xl font-semibold text-primary">
                    {userEnrolledClassroom ? "Autres Classes Disponibles" : "Classes Disponibles"}
                  </h2>
                  <Badge variant="secondary" className="bg-primary/10 text-primary">
                    {filteredClassrooms.length}
                  </Badge>
                </div>
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                  {filteredClassrooms.map((classroom, index) => (
                    <Card
                      key={classroom.id}
                      className="group relative overflow-hidden border-0 shadow-md hover:shadow-xl transition-all duration-300 hover:scale-[1.02] bg-white/95 dark:bg-background/95 backdrop-blur-sm rounded-xl"
                      style={{ 
                        animationDelay: `${index * 100}ms`,
                        animation: 'fadeInUp 0.6s ease-out forwards'
                      }}
                    >
                      {/* Image de couverture compacte */}
                      <div className="relative h-32 overflow-hidden">
                        {classroom.imageUrl ? (
                          <img
                            src={classroom.imageUrl}
                            alt={classroom.name}
                            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                          />
                        ) : (
                          <div className="w-full h-full bg-gradient-to-br from-primary/70 to-secondary/70 flex items-center justify-center">
                            <div className="text-white text-xl font-bold opacity-80">
                              {classroom.name.substring(0, 2).toUpperCase()}
                            </div>
                          </div>
                        )}
                        
                        {/* Badges optimisés */}
                        <div className="absolute top-2 right-2">
                          <Badge
                            variant="default"
                            className="text-xs px-2 py-0.5 shadow-md bg-green-500 hover:bg-green-600"
                          >
                            Actif
                          </Badge>
                        </div>

                        <div className="absolute top-2 left-2">
                          <Badge variant="secondary" className="bg-white/95 text-primary shadow-md text-xs px-2 py-0.5">
                            {classroom.level}
                          </Badge>
                        </div>
                      </div>

                      {/* Contenu compact */}
                      <div className="p-4 space-y-3">
                        {/* Titre et note */}
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="font-bold text-lg text-primary line-clamp-2 leading-tight group-hover:text-secondary transition-colors">
                            {classroom.name}
                          </h3>
                          <div className="flex items-center gap-1 text-amber-500 flex-shrink-0">
                            <Star className="h-3 w-3 fill-current" />
                            <span className="text-xs font-medium">4.8</span>
                          </div>
                        </div>

                        {/* Description compacte */}
                        <p className="text-sm text-muted-foreground line-clamp-2 leading-relaxed">
                          {classroom.description}
                        </p>

                        {/* Prix et stats en ligne */}
                        <div className="flex items-center justify-between">
                          <div className="flex items-baseline gap-2">
                            <span className="text-xl font-bold text-primary">
                              {classroom.price > 0 ? `${classroom.price.toLocaleString()}` : 'Gratuit'}
                            </span>
                            {classroom.price > 0 && (
                              <span className="text-xs text-muted-foreground">GNF</span>
                            )}
                          </div>
                          <div className="flex items-center gap-3 text-xs text-muted-foreground">
                            <div className="flex items-center gap-1">
                              <Users className="w-3 h-3" />
                              <span>{classroom._count.VirtualClassroomEnrollment}</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <BookOpen className="w-3 h-3" />
                              <span>{classroom._count.VirtualCourse || 0}</span>
                            </div>
                          </div>
                        </div>

                        {/* Bouton d'action */}
                        <Link href={`/classes-virtuelles/${classroom.id}/courses`} className="block">
                          <Button 
                            className="w-full bg-gradient-to-r from-primary to-secondary hover:from-primary/90 hover:to-secondary/90 transition-all duration-300 group/btn"
                            size="sm"
                          >
                            <span>Accéder</span>
                            <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover/btn:translate-x-1" />
                          </Button>
                        </Link>
                      </div>

                      {/* Effet de brillance subtil */}
                      <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
                        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent -skew-x-12 transform -translate-x-full group-hover:translate-x-full transition-transform duration-700" />
                      </div>
                    </Card>
                  ))}
                </div>
              </div>
            )}

            {/* Message si aucune autre classe */}
            {filteredClassrooms.length === 0 && !userEnrolledClassroom && (
              <div className="text-center py-20">
                <div className="w-20 h-20 bg-muted/30 rounded-2xl flex items-center justify-center mx-auto mb-6">
                  <BookOpen className="h-10 w-10 text-muted-foreground" />
                </div>
                <h3 className="text-2xl font-semibold mb-3">
                  {classrooms.length === 0 ? "Aucune classe disponible" : "Aucun résultat"}
                </h3>
                <p className="text-muted-foreground max-w-md mx-auto">
                  {classrooms.length === 0 
                    ? "Les classes virtuelles seront bientôt disponibles. Revenez plus tard pour découvrir nos formations."
                    : "Essayez de modifier vos critères de recherche pour voir plus de résultats."
                  }
                </p>
                {classrooms.length > 0 && (
                  <Button 
                    onClick={() => {
                      setSortBy("name");
                      setFilterLevel("all");
                    }}
                    className="mt-4"
                    variant="outline"
                  >
                    Réinitialiser les filtres
                  </Button>
                )}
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
            transform: translateY(20px);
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
          width: 6px;
        }
        
        ::-webkit-scrollbar-track {
          background: transparent;
        }
        
        ::-webkit-scrollbar-thumb {
          background: rgba(0, 0, 0, 0.2);
          border-radius: 3px;
        }
        
        ::-webkit-scrollbar-thumb:hover {
          background: rgba(0, 0, 0, 0.3);
        }
      `}</style>
    </div>
  );
}

