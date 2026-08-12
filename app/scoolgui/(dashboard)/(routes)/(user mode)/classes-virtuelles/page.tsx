"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Card,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { GraduationCap, Users, Loader2, BookOpen, Sparkles } from "lucide-react";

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

interface EnrollmentApiResponse {
  hasAnyEnrollment: boolean;
  enrollment: {
    classroomId: string;
    enrollmentDate: string;
    status: string;
  } | null;
}

type SortOption = "name" | "price" | "students" | "courses" | "newest" | "oldest";

export default function VirtualClassroomsPage() {
  const router = useRouter();
  const [classrooms, setClassrooms] = useState<VirtualClassroom[]>([]);
  const [userEnrolledClassroom, setUserEnrolledClassroom] = useState<VirtualClassroom | null>(null);
  const [hasNeverHadEnrollment, setHasNeverHadEnrollment] = useState(false);
  const [activatingTrialFor, setActivatingTrialFor] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const CACHE_KEY = "virtual-classrooms-cache";
    const CACHE_TTL = 5 * 60 * 1000;

    async function fetchClassrooms() {
      try {
        const res = await fetch("/api/virtual-classrooms", { cache: "force-cache" });
        const data = await res.json();

        const enrollmentRes = await fetch("/api/user-enrollment", { cache: "force-cache" });
        let userEnrollment: EnrollmentApiResponse["enrollment"] = null;
        let hasAnyEnrollment = false;

        if (enrollmentRes.ok) {
          const enrollmentData: EnrollmentApiResponse = await enrollmentRes.json();
          userEnrollment = enrollmentData.enrollment;
          hasAnyEnrollment = enrollmentData.hasAnyEnrollment;
          setHasNeverHadEnrollment(!hasAnyEnrollment);
        } else if (enrollmentRes.status === 404) {
          setHasNeverHadEnrollment(true);
        } else {
          setHasNeverHadEnrollment(false);
        }

        let userClass = null;
        const otherClasses = data.map((classroom: VirtualClassroom) => {
          const isEnrolled = userEnrollment && userEnrollment.classroomId === classroom.id;
          if (isEnrolled) {
            userClass = { ...classroom, isUserEnrolled: true };
            return null;
          }
          return { ...classroom, isUserEnrolled: false };
        }).filter(Boolean);

        setUserEnrolledClassroom(userClass);
        setClassrooms(otherClasses);

        const payload = {
          userEnrolledClassroom: userClass,
          classrooms: otherClasses,
          hasNeverHadEnrollment,
          savedAt: Date.now(),
        };

        sessionStorage.setItem(CACHE_KEY, JSON.stringify(payload));
      } catch (error) {
        console.error("Erreur lors du chargement des classes virtuelles:", error);
      } finally {
        setLoading(false);
      }
    }

    try {
      const cachedRaw = sessionStorage.getItem(CACHE_KEY);
      if (cachedRaw) {
        const cached = JSON.parse(cachedRaw) as {
          userEnrolledClassroom: VirtualClassroom | null;
          classrooms: VirtualClassroom[];
          hasNeverHadEnrollment: boolean;
          savedAt: number;
        };

        const isFresh = Date.now() - cached.savedAt < CACHE_TTL;

        if (isFresh) {
          setUserEnrolledClassroom(cached.userEnrolledClassroom);
          setClassrooms(cached.classrooms);
          setHasNeverHadEnrollment(cached.hasNeverHadEnrollment);
          setLoading(false);
          return;
        }
      }
    } catch (error) {
      console.warn("Cache des classes virtuelles invalide, recharge depuis l’API.", error);
    }

    fetchClassrooms();
  }, []);

  // Filtrer uniquement les classes actives
  const activeClassrooms = classrooms.filter(c => c.isActive);

  // Calculer les statistiques totales
  const allClassrooms = userEnrolledClassroom ? [userEnrolledClassroom, ...classrooms] : classrooms;
  const totalStudents = allClassrooms.reduce((sum, c) => sum + c._count.VirtualClassroomEnrollment, 0);
  const availableClasses = userEnrolledClassroom ? activeClassrooms.length + 1 : activeClassrooms.length;

  const formatPrice = (price: number) =>
    price > 0 ? `${price.toLocaleString("fr-FR")} GNF` : "Gratuit";


  const handleActivate48hTrial = async (classroomId: string) => {
    try {
      setActivatingTrialFor(classroomId);

      const response = await fetch(`/api/virtual-classrooms/${classroomId}/trial-48h`, {
        method: "POST",
      });

      if (!response.ok) {
        throw new Error("Impossible d'activer l'accès 48h");
      }

      router.push(`/classes-virtuelles/${classroomId}/courses`);
      router.refresh();
    } catch (error) {
      console.error("Erreur activation essai 48h:", error);
    } finally {
      setActivatingTrialFor(null);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/10 via-secondary/10 to-accent/6 dark:from-primary/20 dark:via-secondary/20 dark:to-background/8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <Card className="mb-8 border-0 bg-white/60 dark:bg-slate-950/40 backdrop-blur-sm shadow-sm hover:shadow-md transition-shadow">
          <div className="p-6 lg:p-8">
            <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
              <div>
                <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white mb-3">Classes Virtuelles</h1>
                <p className="text-sm text-muted-foreground max-w-3xl leading-relaxed mb-4">
                  Accédez à vos classes, suivez vos cours et continuez votre progression dans un espace d'apprentissage moderne et structuré.
                </p>
                <div className="flex flex-wrap items-center gap-2.5">
                  <Badge className="bg-primary/10 text-primary border border-primary/20 text-xs sm:text-sm font-medium">
                    {availableClasses} classe{availableClasses > 1 ? "s" : ""} active{availableClasses > 1 ? "s" : ""}
                  </Badge>
                  <Badge className="bg-blue-500/10 text-blue-700 dark:text-blue-300 border border-blue-300/50 text-xs sm:text-sm font-medium">
                    {totalStudents.toLocaleString("fr-FR")} inscrit{totalStudents > 1 ? "s" : ""}
                  </Badge>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 w-full lg:w-auto">
                <div className="rounded-xl border border-slate-200/70 dark:border-slate-700/60 bg-white/70 dark:bg-slate-900/50 px-3 py-2 text-center min-w-[90px]">
                  <div className="text-xs text-muted-foreground">Actives</div>
                  <div className="text-lg font-bold text-slate-900 dark:text-white">{availableClasses}</div>
                </div>
                <div className="rounded-xl border border-slate-200/70 dark:border-slate-700/60 bg-white/70 dark:bg-slate-900/50 px-3 py-2 text-center min-w-[90px]">
                  <div className="text-xs text-muted-foreground">Inscrits</div>
                  <div className="text-lg font-bold text-slate-900 dark:text-white">{totalStudents.toLocaleString("fr-FR")}</div>
                </div>
                <div className="rounded-xl border border-slate-200/70 dark:border-slate-700/60 bg-white/70 dark:bg-slate-900/50 px-3 py-2 text-center min-w-[90px]">
                  <div className="text-xs text-muted-foreground">Disponibles</div>
                  <div className="text-lg font-bold text-slate-900 dark:text-white">{activeClassrooms.length}</div>
                </div>
              </div>
            </div>
          </div>
        </Card>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-28">
            <div className="w-14 h-14 rounded-full border-2 border-primary/20 border-t-primary animate-spin mb-5" />
            <p className="text-base font-semibold text-slate-900 dark:text-slate-100">Chargement des classes...</p>
          </div>
        ) : (
          <div className="space-y-10">
            {userEnrolledClassroom && (
              <div>
                <div className="flex items-center gap-3 mb-5">
                  <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">Ma Classe</h2>
                  <Badge className="bg-green-500/10 text-green-700 dark:text-green-400 border border-green-300/40 dark:border-green-700/40">
                    Inscription active
                  </Badge>
                </div>
                <Card className="group relative overflow-hidden rounded-2xl border border-slate-200/70 dark:border-slate-700/60 bg-white/70 dark:bg-slate-900/50 backdrop-blur-sm shadow-sm hover:shadow-lg transition-all duration-300">
                  <div className="md:flex">
                    <div className="relative w-full md:w-64 h-36 md:h-40 overflow-hidden bg-slate-100 dark:bg-slate-800/70">
                      {userEnrolledClassroom.imageUrl ? (
                        <Image
                          src={userEnrolledClassroom.imageUrl}
                          alt={userEnrolledClassroom.name}
                          fill
                          sizes="(max-width: 768px) 100vw, 256px"
                          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                      ) : (
                        <div className="w-full h-full bg-gradient-to-br from-slate-200 to-slate-300 dark:from-slate-700 dark:to-slate-800 flex items-center justify-center">
                          <span className="text-5xl font-bold text-slate-500 dark:text-slate-500">
                            {userEnrolledClassroom.name.substring(0, 1).toUpperCase()}
                          </span>
                        </div>
                      )}
                      <div className="absolute top-3 right-3">
                        <Badge className="bg-slate-900/80 text-white border-0 text-xs font-semibold">
                          {userEnrolledClassroom.level}
                        </Badge>
                      </div>
                    </div>

                    <div className="flex-1 p-4 sm:p-5 lg:p-6 flex flex-col justify-between">
                      <div>
                        <h3 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white leading-tight mb-2">
                            {userEnrolledClassroom.name}
                        </h3>
                        <p className="text-sm text-slate-600 dark:text-slate-400 mb-4 line-clamp-2">
                          {userEnrolledClassroom.description}
                        </p>
                      </div>

                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                          <div className="inline-flex items-center gap-2 px-2.5 py-1.5 rounded-full bg-slate-100 dark:bg-slate-800 text-xs font-medium text-slate-700 dark:text-slate-300">
                              <Users className="w-4 h-4" />
                              <span>{userEnrolledClassroom._count.VirtualClassroomEnrollment} inscrits</span>
                          </div>
                          <div className="inline-flex items-center gap-2 px-2.5 py-1.5 rounded-full bg-slate-100 dark:bg-slate-800 text-xs font-medium text-slate-700 dark:text-slate-300">
                              <BookOpen className="w-4 h-4" />
                              <span>{userEnrolledClassroom._count.VirtualCourse} cours</span>
                          </div>
                        </div>
                        <div className="sm:ml-auto flex justify-end">
                          {hasNeverHadEnrollment ? (
                            <Button
                              type="button"
                              onClick={() => handleActivate48hTrial(userEnrolledClassroom.id)}
                              disabled={activatingTrialFor === userEnrolledClassroom.id}
                              className="rounded-lg font-semibold h-9 px-5 bg-slate-900 hover:bg-slate-800 text-white"
                            >
                              {activatingTrialFor === userEnrolledClassroom.id ? (
                                <>
                                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                  Activation...
                                </>
                              ) : (
                                "Essai 48h"
                              )}
                            </Button>
                          ) : (
                            <Link href={`/classes-virtuelles/${userEnrolledClassroom.id}/courses`}>
                              <Button className="rounded-lg font-semibold h-9 px-5 bg-slate-900 hover:bg-slate-800 text-white">
                                Continuer
                              </Button>
                            </Link>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </Card>
              </div>
            )}

            {activeClassrooms.length > 0 && (
              <div>
                <div className="flex items-center gap-3 mb-5">
                  <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
                    {userEnrolledClassroom ? "Autres Classes" : "Classes Disponibles"}
                  </h2>
                  <Badge variant="secondary" className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-0">
                    {activeClassrooms.length}
                  </Badge>
                  {hasNeverHadEnrollment && (
                    <Badge className="bg-amber-500/10 text-amber-700 dark:text-amber-300 border border-amber-300/40 dark:border-amber-700/40">
                      Accès découverte 48h disponible
                    </Badge>
                  )}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-5">
                  {activeClassrooms.map((classroom, index) => {
                    const colors = [
                      { bg: "from-blue-50 to-blue-100/50", border: "border-blue-200/30", accent: "bg-blue-500/10", text: "text-blue-600" },
                      { bg: "from-purple-50 to-purple-100/50", border: "border-purple-200/30", accent: "bg-purple-500/10", text: "text-purple-600" },
                      { bg: "from-green-50 to-green-100/50", border: "border-green-200/30", accent: "bg-green-500/10", text: "text-green-600" },
                      { bg: "from-amber-50 to-amber-100/50", border: "border-amber-200/30", accent: "bg-amber-500/10", text: "text-amber-600" },
                      { bg: "from-rose-50 to-rose-100/50", border: "border-rose-200/30", accent: "bg-rose-500/10", text: "text-rose-600" },
                    ];
                    const color = colors[index % colors.length];

                    return (
                    <Card
                      key={classroom.id}
                      className={`group relative overflow-hidden rounded-2xl p-0 bg-gradient-to-br ${color.bg} ${color.border} border transition-all duration-300 hover:shadow-xl hover:-translate-y-0.5 dark:from-slate-900/40 dark:to-slate-800/30 dark:border-slate-700/30 dark:hover:border-slate-600/50`}
                    >
                      <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/10 to-white/0 group-hover:via-white/20 transition-all duration-500 pointer-events-none" />

                      <div className="relative h-28 sm:h-32 overflow-hidden rounded-t-2xl bg-slate-100 dark:bg-slate-800/70">
                        {classroom.imageUrl ? (
                          <Image
                            src={classroom.imageUrl}
                            alt={classroom.name}
                            fill
                            sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 33vw"
                            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                          />
                        ) : (
                          <div className="w-full h-full bg-gradient-to-br from-slate-200 to-slate-300 dark:from-slate-700 dark:to-slate-800 flex items-center justify-center">
                            <span className="text-3xl font-bold text-slate-500 dark:text-slate-500">
                              {classroom.name.substring(0, 1).toUpperCase()}
                            </span>
                          </div>
                        )}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-transparent pointer-events-none" />
                        <div className="absolute top-2 right-2 flex gap-1.5 z-10">
                          <Badge className="bg-white/95 dark:bg-slate-900/90 text-slate-700 dark:text-slate-200 text-[10px] font-semibold border border-slate-200/70 dark:border-slate-700/60">
                            {classroom.level}
                          </Badge>
                          <Badge className="bg-green-500/90 text-white text-[10px] font-semibold border-0">
                            Actif
                          </Badge>
                        </div>
                      </div>

                      <div className="p-3 sm:p-4 flex flex-col relative z-10">
                        <h3 className="font-bold text-sm sm:text-base text-slate-900 dark:text-white line-clamp-2 leading-tight mb-1.5">
                            {classroom.name}
                        </h3>

                        <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2 mb-2.5 opacity-90">
                          {classroom.description}
                        </p>

                        <div className="grid grid-cols-3 gap-1.5 mb-2.5">
                          <div className={`px-2 py-1 rounded-lg text-[11px] font-semibold ${color.accent} ${color.text} text-center`}>
                            {formatPrice(classroom.price)}
                          </div>
                          <div className="px-2 py-1 rounded-lg text-[11px] font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 inline-flex items-center justify-center gap-1">
                            <Users className="w-3 h-3" />
                            <span>{classroom._count.VirtualClassroomEnrollment}</span>
                          </div>
                          <div className="px-2 py-1 rounded-lg text-[11px] font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 inline-flex items-center justify-center gap-1">
                            <BookOpen className="w-3 h-3" />
                            <span>{classroom._count.VirtualCourse}</span>
                          </div>
                        </div>

                        <div className="pt-2 border-t border-slate-200/70 dark:border-slate-700/60 flex justify-end">
                          {hasNeverHadEnrollment ? (
                            <Button
                              type="button"
                              onClick={() => handleActivate48hTrial(classroom.id)}
                              disabled={activatingTrialFor === classroom.id}
                              className="rounded-xl font-semibold h-9 px-4 bg-slate-900 hover:bg-slate-800 text-white"
                              size="sm"
                            >
                              {activatingTrialFor === classroom.id ? (
                                <>
                                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                  Activation...
                                </>
                              ) : (
                                "Essai 48h"
                              )}
                            </Button>
                          ) : (
                            <Link href={`/classes-virtuelles/${classroom.id}/courses`}>
                              <Button 
                                className="rounded-xl font-semibold h-9 px-4 bg-slate-900 hover:bg-slate-800 text-white"
                                size="sm"
                              >
                                Voir les cours
                              </Button>
                            </Link>
                          )}
                        </div>
                      </div>
                    </Card>
                    );
                  })}
                </div>
              </div>
            )}

            {activeClassrooms.length === 0 && !userEnrolledClassroom && (
              <Card className="py-16 border border-dashed border-slate-300 dark:border-slate-700 bg-white/50 dark:bg-slate-900/40">
                <div className="text-center px-4">
                  <div className="w-14 h-14 bg-slate-100 dark:bg-slate-800 rounded-xl flex items-center justify-center mx-auto mb-4">
                    <Sparkles className="h-6 w-6 text-slate-500" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">
                    Aucune classe disponible
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400 max-w-sm mx-auto">
                    Les nouvelles classes virtuelles seront publiées prochainement.
                  </p>
                </div>
              </Card>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

