"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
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
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-b from-slate-50 via-blue-50/40 to-white dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
      {/* Ambient background blobs */}
      <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute -top-24 -left-20 h-72 w-72 rounded-full bg-scoolgui-navy/10 blur-3xl" />
        <div className="absolute top-1/3 -right-24 h-80 w-80 rounded-full bg-scoolgui-green/15 blur-3xl" />
        <div className="absolute bottom-0 left-1/4 h-64 w-64 rounded-full bg-scoolgui-navy/10 blur-3xl" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
        >
          <Card className="mb-8 overflow-hidden rounded-3xl border border-white/60 bg-white/70 p-0 shadow-[0_20px_60px_-15px_rgba(11,76,119,0.2)] backdrop-blur-xl dark:border-slate-800 dark:bg-slate-950/50">
            <div className="p-6 lg:p-8">
              <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
                <div>
                  <span className="inline-flex items-center gap-2 rounded-full border border-scoolgui-navy/20 bg-scoolgui-navy/5 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-scoolgui-navy dark:border-scoolgui-green/30 dark:bg-scoolgui-green/10 dark:text-scoolgui-green">
                    <Sparkles className="h-3 w-3" />
                    Espace apprentissage
                  </span>
                  <h1 className="mt-3 text-3xl sm:text-4xl font-black tracking-tight text-slate-900 dark:text-white">
                    <span className="bg-gradient-to-r from-scoolgui-navy to-scoolgui-green bg-clip-text text-transparent">Classes Virtuelles</span>
                  </h1>
                  <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 max-w-2xl leading-relaxed">
                    Accédez à vos classes, suivez vos cours et continuez votre progression dans un espace d&apos;apprentissage moderne et structuré.
                  </p>
                </div>

                <div className="grid grid-cols-3 gap-2.5 w-full lg:w-auto">
                  <div className="rounded-2xl border border-slate-200/80 bg-white/80 p-2.5 text-center shadow-sm dark:border-zinc-700 dark:bg-zinc-900/70 min-w-[92px]">
                    <div className="text-[9px] font-semibold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">Actives</div>
                    <div className="mt-1 text-xl font-black leading-none text-slate-900 dark:text-white">{availableClasses}</div>
                  </div>
                  <div className="rounded-2xl border border-scoolgui-green/25 bg-scoolgui-green/5 p-2.5 text-center shadow-sm min-w-[92px]">
                    <div className="text-[9px] font-semibold uppercase tracking-[0.14em] text-scoolgui-green-dark">Inscrits</div>
                    <div className="mt-1 text-xl font-black leading-none text-scoolgui-green-dark">{totalStudents.toLocaleString("fr-FR")}</div>
                  </div>
                  <div className="rounded-2xl border border-scoolgui-navy/20 bg-scoolgui-navy/5 p-2.5 text-center shadow-sm min-w-[92px]">
                    <div className="text-[9px] font-semibold uppercase tracking-[0.14em] text-scoolgui-navy">Disponibles</div>
                    <div className="mt-1 text-xl font-black leading-none text-scoolgui-navy">{activeClassrooms.length}</div>
                  </div>
                </div>
              </div>
            </div>
          </Card>
        </motion.div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-28">
            <div className="w-14 h-14 rounded-full border-2 border-scoolgui-navy/20 border-t-scoolgui-navy animate-spin mb-5" />
            <p className="text-base font-semibold text-slate-900 dark:text-slate-100">Chargement des classes...</p>
          </div>
        ) : (
          <div className="space-y-10">
            {userEnrolledClassroom && (
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.05, ease: "easeOut" }}
              >
                <div className="flex items-center gap-3 mb-5">
                  <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">Ma Classe</h2>
                  <Badge className="bg-scoolgui-green/10 text-scoolgui-green-dark border border-scoolgui-green/30">
                    Inscription active
                  </Badge>
                </div>
                <Card className="group relative overflow-hidden rounded-[26px] border border-slate-200/80 bg-gradient-to-br from-scoolgui-green/10 to-scoolgui-navy/5 p-4 shadow-[0_18px_35px_rgba(15,23,42,0.08)] transition-all duration-300 hover:-translate-y-1 hover:shadow-xl dark:border-zinc-800 dark:from-slate-900/40 dark:to-slate-800/30 sm:p-5">
                  <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_rgba(255,255,255,0.45),transparent_35%)] opacity-80" />
                  <div className="relative flex flex-col gap-4 md:flex-row md:items-center">
                    <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-2xl shadow-sm sm:h-20 sm:w-20">
                      {userEnrolledClassroom.imageUrl ? (
                        <Image
                          src={userEnrolledClassroom.imageUrl}
                          alt={userEnrolledClassroom.name}
                          fill
                          sizes="80px"
                          className="object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-scoolgui-navy to-scoolgui-green">
                          <span className="text-2xl font-bold text-white">
                            {userEnrolledClassroom.name.substring(0, 1).toUpperCase()}
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <span className="inline-flex rounded-full bg-scoolgui-green/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-scoolgui-green-dark">
                        {userEnrolledClassroom.level}
                      </span>
                      <h3 className="mt-2 text-lg font-black leading-tight text-slate-900 dark:text-white sm:text-xl">
                        {userEnrolledClassroom.name}
                      </h3>
                      <p className="mt-1 line-clamp-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
                        {userEnrolledClassroom.description}
                      </p>
                      <div className="mt-3 flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/80 px-2.5 py-1 dark:bg-zinc-900/70">
                          <Users className="h-3.5 w-3.5" />
                          {userEnrolledClassroom._count.VirtualClassroomEnrollment} inscrits
                        </span>
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/80 px-2.5 py-1 dark:bg-zinc-900/70">
                          <BookOpen className="h-3.5 w-3.5" />
                          {userEnrolledClassroom._count.VirtualCourse} cours
                        </span>
                      </div>
                    </div>

                    <div className="flex justify-end md:shrink-0">
                      {hasNeverHadEnrollment ? (
                        <Button
                          type="button"
                          onClick={() => handleActivate48hTrial(userEnrolledClassroom.id)}
                          disabled={activatingTrialFor === userEnrolledClassroom.id}
                          className="rounded-full font-semibold h-9 px-5 bg-slate-900 hover:bg-slate-800 text-white"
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
                          <Button className="rounded-full font-semibold h-9 px-5 bg-gradient-to-r from-scoolgui-navy to-scoolgui-green text-white shadow-md shadow-scoolgui-navy/20 hover:from-scoolgui-navy-dark hover:to-scoolgui-green-dark transition-transform hover:scale-[1.02]">
                            Continuer
                          </Button>
                        </Link>
                      )}
                    </div>
                  </div>
                </Card>
              </motion.div>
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
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                  {activeClassrooms.map((classroom, index) => {
                    const colors = [
                      { accent: "bg-sky-100 text-sky-700 dark:bg-sky-950/40 dark:text-sky-300", panel: "from-sky-50 to-sky-100/40 dark:from-sky-950/20 dark:to-slate-900" },
                      { accent: "bg-scoolgui-navy/10 text-scoolgui-navy dark:bg-scoolgui-navy/20 dark:text-blue-200", panel: "from-scoolgui-navy/10 to-slate-100/40 dark:from-slate-900/40 dark:to-slate-900" },
                      { accent: "bg-scoolgui-green/10 text-scoolgui-green-dark dark:bg-scoolgui-green/20 dark:text-emerald-300", panel: "from-scoolgui-green/10 to-emerald-100/40 dark:from-emerald-950/20 dark:to-slate-900" },
                    ];
                    const color = colors[index % colors.length];

                    return (
                      <motion.div
                        key={classroom.id}
                        initial={{ opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.4, delay: 0.05 + index * 0.05, ease: "easeOut" }}
                      >
                        <Link
                          href={
                            hasNeverHadEnrollment
                              ? "#"
                              : `/classes-virtuelles/${classroom.id}/courses`
                          }
                          onClick={(e) => {
                            if (hasNeverHadEnrollment) {
                              e.preventDefault();
                              handleActivate48hTrial(classroom.id);
                            }
                          }}
                          className={`group relative block h-full overflow-hidden rounded-[26px] border border-slate-200/80 bg-gradient-to-br ${color.panel} p-4 shadow-[0_18px_35px_rgba(15,23,42,0.08)] transition-all duration-300 hover:-translate-y-1 hover:shadow-xl dark:border-zinc-800`}
                        >
                          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_rgba(255,255,255,0.45),transparent_35%)] opacity-80" />
                          <div className="relative flex h-full flex-col gap-4">
                            <div className="flex items-start justify-between gap-3">
                              <div className="min-w-0">
                                <span className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.18em] ${color.accent}`}>
                                  {classroom.level}
                                </span>
                                <h3 className="mt-3 line-clamp-2 text-base font-black text-slate-900 dark:text-white">
                                  {classroom.name}
                                </h3>
                              </div>
                              <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-white/80 shadow-sm dark:bg-zinc-900/80 ${color.accent}`}>
                                <GraduationCap className="h-4 w-4" />
                              </div>
                            </div>

                            <p className="line-clamp-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
                              {classroom.description || "Aucune description pour cette classe."}
                            </p>

                            <div className="mt-auto space-y-2">
                              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                                <span className="inline-flex items-center gap-1.5">
                                  <Users className="h-3.5 w-3.5" />
                                  {classroom._count.VirtualClassroomEnrollment} inscrits
                                </span>
                                <span className="inline-flex items-center gap-1.5">
                                  <BookOpen className="h-3.5 w-3.5" />
                                  {classroom._count.VirtualCourse} cours
                                </span>
                              </div>
                              <div className="flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-200">
                                <span>{formatPrice(classroom.price)}</span>
                                {hasNeverHadEnrollment && (
                                  <span className="rounded-full bg-amber-500/10 px-2 py-0.5 text-[10px] font-bold text-amber-600 dark:text-amber-300">
                                    Essai 48h
                                  </span>
                                )}
                              </div>
                            </div>

                            <div className="flex items-center justify-between pt-2">
                              <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
                                {activatingTrialFor === classroom.id ? (
                                  <>
                                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                    Activation...
                                  </>
                                ) : (
                                  "Actif"
                                )}
                              </div>
                              <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-700 dark:text-slate-200">
                                {hasNeverHadEnrollment ? "Activer" : "Voir les cours"}
                                <span aria-hidden>→</span>
                              </span>
                            </div>
                          </div>
                        </Link>
                      </motion.div>
                    );
                  })}
                </div>
              </div>
            )}

            {activeClassrooms.length === 0 && !userEnrolledClassroom && (
              <Card className="py-16 border border-dashed border-scoolgui-navy/25 bg-white/60 backdrop-blur-sm dark:border-slate-700 dark:bg-slate-900/40 rounded-3xl">
                <div className="text-center px-4">
                  <div className="w-14 h-14 bg-scoolgui-navy/5 rounded-2xl flex items-center justify-center mx-auto mb-4">
                    <Sparkles className="h-6 w-6 text-scoolgui-navy" />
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

