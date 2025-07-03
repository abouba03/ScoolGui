//C:\Users\aboub\OneDrive\Desktop\ScoolGui\app\scoolgui\(dashboard)\(routes)\(admin mode)\admin\virtual-classrooms\[id]\_components\ClassroomStudentsTab.tsx
"use client";

import { useState, useTransition, useMemo, useEffect } from "react";
import { Users, MoreVertical, UserPlus, RefreshCw, Filter, Calendar, Clock, TrendingUp, Award, Eye, AlertTriangle, Search, X } from "lucide-react";
import Link from "next/link";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { ManageSubscriptionModal } from "./ManageSubscriptionModal";
import { getActualStatus } from "@/lib/utils/enrollment-status";
import { enrollStudentToClassroom, syncClassroomEnrollmentStatuses } from "@/lib/actions/student";

interface Student {
  id: string;
  name: string;
  email: string;
}

interface AvailableUser {
  id: string;
  firstName?: string;
  lastName?: string;
  email: string;
  role?: string;
}

interface Enrollment {
  id: string;
  studentId: string;
  enrollmentDate: Date;
  paymentStatus: string;
  completionPercent: number;
  isActive: boolean;
  status: "ACTIVE" | "PAUSE" | "NOT";
  startDate?: Date | null;
  endDate?: Date | null;
  durationMonths?: number | null;
  student: Student;
}

interface ClassroomStudentsTabProps {
  enrollments: Enrollment[];
  classroomId: string;
  availableUsers?: AvailableUser[];
}

export function ClassroomStudentsTab({ 
  enrollments, 
  classroomId,
  availableUsers = [] 
}: ClassroomStudentsTabProps) {
  const [isPending, startTransition] = useTransition();
  const [selectedEnrollment, setSelectedEnrollment] = useState<Enrollment | null>(null);
  const [showManageModal, setShowManageModal] = useState(false);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [paymentFilter, setPaymentFilter] = useState<string>("all");
  const [isSyncing, setIsSyncing] = useState(false);
  const [allUsers, setAllUsers] = useState<AvailableUser[]>([]);
  const [isLoadingUsers, setIsLoadingUsers] = useState(false);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [emailSearch, setEmailSearch] = useState<string>("");
  const [userEmailSearch, setUserEmailSearch] = useState<string>("");

  // Charger tous les utilisateurs de la plateforme
  useEffect(() => {
    const fetchAllUsers = async () => {
      setIsLoadingUsers(true);
      try {
        const response = await fetch('/api/admin/users');
        if (response.ok) {
          const users = await response.json();
          setAllUsers(users);
        }
      } catch (error) {
        console.error("Erreur lors du chargement des utilisateurs:", error);
      } finally {
        setIsLoadingUsers(false);
      }
    };

    // Charger les utilisateurs seulement quand le dialogue s'ouvre
    if (showAddDialog) {
      fetchAllUsers();
    }
  }, [showAddDialog]);

  // Filtrer les utilisateurs non inscrits
  const availableUsersFiltered = useMemo(() => {
    const enrolledIds = enrollments.map(e => e.studentId);
    let filtered = allUsers.filter(user => !enrolledIds.includes(user.id));
    
    // Filtrer par email si recherche active
    if (userEmailSearch.trim()) {
      filtered = filtered.filter(user =>
        user.email.toLowerCase().includes(userEmailSearch.toLowerCase()) ||
        `${user.firstName || ''} ${user.lastName || ''}`.toLowerCase().includes(userEmailSearch.toLowerCase())
      );
    }
    
    return filtered;
  }, [allUsers, enrollments, userEmailSearch]);

  // Filter enrollments based on selected filters and email search
  const filteredEnrollments = useMemo(() => {
    return enrollments.filter((enrollment) => {
      const actualStatus = getActualStatus(enrollment);
      
      // Status filter
      if (statusFilter !== "all") {
        if (statusFilter === "ACTIVE" && actualStatus !== "ACTIVE") return false;
        if (statusFilter === "PAUSE" && enrollment.status !== "PAUSE") return false;
        if (statusFilter === "EXPIRED" && actualStatus !== "EXPIRED") return false;
      }
      
      // Payment filter
      if (paymentFilter !== "all" && enrollment.paymentStatus !== paymentFilter) return false;
      
      // Email search filter
      if (emailSearch.trim()) {
        const searchTerm = emailSearch.toLowerCase();
        const studentName = enrollment.student.name.toLowerCase();
        const studentEmail = enrollment.student.email.toLowerCase();
        
        if (!studentEmail.includes(searchTerm) && !studentName.includes(searchTerm)) {
          return false;
        }
      }
      
      return true;
    });
  }, [enrollments, statusFilter, paymentFilter, emailSearch]);

  // Get stats for the tabs
  const getStatusStats = () => {
    const stats = {
      all: enrollments.length,
      ACTIVE: 0,
      PAUSE: 0,
      EXPIRED: 0
    };

    enrollments.forEach((enrollment) => {
      const actualStatus = getActualStatus(enrollment);
      if (actualStatus === "EXPIRED") {
        stats.EXPIRED++;
      } else if (actualStatus === "ACTIVE") {
        stats.ACTIVE++;
      } else if (enrollment.status === "PAUSE") {
        stats.PAUSE++;
      }
    });

    return stats;
  };

  async function handleRemoveStudent(enrollmentId: string) {
    startTransition(async () => {
      // Trouver l'étudiant ID à partir de l'enrollment
      const enrollment = enrollments.find(e => e.id === enrollmentId);
      if (enrollment) {
        await fetch(
          `/api/admin/virtual-classrooms/${classroomId}/students/${enrollment.studentId}/remove`,
          { method: "POST" }
        );
        window.location.reload();
      }
    });
  }

  async function handleSyncStatuses() {
    setIsSyncing(true);
    startTransition(async () => {
      try {
        const formData = new FormData();
        formData.append("classroomId", classroomId);
        await syncClassroomEnrollmentStatuses(formData);
        // Recharger la page pour afficher les changements
        window.location.reload();
      } catch (error) {
        console.error("Erreur lors de la synchronisation:", error);
      } finally {
        setIsSyncing(false);
      }
    });
  }

  const getStatusBadge = (enrollment: Enrollment) => {
    const actualStatus = getActualStatus(enrollment);
    
    switch (actualStatus) {
      case "ACTIVE":
        return (
          <Badge className="bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100 transition-colors duration-200">
            <div className="w-2 h-2 bg-emerald-500 rounded-full mr-2 animate-pulse"></div>
            Actif
          </Badge>
        );
      case "PAUSE":
        return (
          <Badge className="bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100 transition-colors duration-200">
            <div className="w-2 h-2 bg-amber-500 rounded-full mr-2"></div>
            En pause
          </Badge>
        );
      case "NOT":
        return (
          <Badge className="bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100 transition-colors duration-200">
            <div className="w-2 h-2 bg-gray-500 rounded-full mr-2"></div>
            Non abonné
          </Badge>
        );
      case "EXPIRED":
        return (
          <Badge className="bg-red-50 text-red-700 border-red-200 hover:bg-red-100 transition-colors duration-200">
            <div className="w-2 h-2 bg-red-500 rounded-full mr-2"></div>
            Expiré
          </Badge>
        );
      default:
        return <Badge variant="outline">Inconnu</Badge>;
    }
  };

  const stats = getStatusStats();

  return (
    <div className="space-y-6">
      {/* Header Section - Modern Design */}
      <Card className="border-0 bg-gradient-to-r from-blue-50 via-indigo-50 to-purple-50 shadow-sm">
        <CardHeader className="pb-4">
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <CardTitle className="flex items-center gap-3 text-xl font-semibold text-gray-900">
                <div className="p-2 bg-blue-500 rounded-lg shadow-sm">
                  <Users className="h-5 w-5 text-white" />
                </div>
                Étudiants inscrits
              </CardTitle>
              <CardDescription className="text-gray-600">
                Gérez les étudiants et leurs abonnements de manière efficace
              </CardDescription>
            </div>
            
            <div className="flex items-center gap-2">
              <Button 
                type="button" 
                variant="outline" 
                size="sm"
                onClick={handleSyncStatuses}
                disabled={isSyncing || isPending}
                className="bg-white/80 border-blue-200 hover:bg-blue-50 hover:border-blue-300"
              >
                <RefreshCw className={`h-4 w-4 mr-2 ${isSyncing ? 'animate-spin' : ''}`} />
                {isSyncing ? 'Sync...' : 'Synchroniser'}
              </Button>

              <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
                <DialogTrigger asChild>
                  <Button size="sm" className="bg-blue-600 hover:bg-blue-700">
                    <UserPlus className="h-4 w-4 mr-2" />
                    Ajouter
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[500px]">
                  <DialogHeader className="space-y-3">
                    <DialogTitle className="text-xl font-semibold">Ajouter un Étudiant</DialogTitle>
                    <DialogDescription className="text-gray-600">
                      Sélectionnez un utilisateur de la plateforme et configurez son abonnement.
                    </DialogDescription>
                  </DialogHeader>

                  <form action={enrollStudentToClassroom} className="space-y-6 py-4">
                    <input type="hidden" name="classroomId" value={classroomId} />
                    
                    <div className="space-y-2">
                      <Label htmlFor="studentId" className="text-sm font-medium">Utilisateur</Label>
                      
                      {/* Barre de recherche pour les utilisateurs */}
                      <div className="relative">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                        <Input
                          placeholder="Rechercher par email ou nom..."
                          value={userEmailSearch}
                          onChange={(e) => setUserEmailSearch(e.target.value)}
                          className="pl-10 pr-10 h-10"
                        />
                        {userEmailSearch && (
                          <button
                            type="button"
                            onClick={() => setUserEmailSearch("")}
                            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        )}
                      </div>

                      <Select name="studentId" required disabled={isLoadingUsers}>
                        <SelectTrigger className="h-11">
                          <SelectValue placeholder={
                            isLoadingUsers 
                              ? "Chargement des utilisateurs..." 
                              : availableUsersFiltered.length === 0 
                                ? userEmailSearch.trim() 
                                  ? "Aucun utilisateur trouvé"
                                  : "Aucun utilisateur disponible"
                                : "Choisir un utilisateur"
                          } />
                        </SelectTrigger>
                        <SelectContent className="max-h-[300px] overflow-y-auto">
                          {isLoadingUsers ? (
                            <div className="p-4 text-center text-gray-500">
                              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600 mx-auto mb-2"></div>
                              <p>Chargement des utilisateurs...</p>
                            </div>
                          ) : availableUsersFiltered.length === 0 ? (
                            <div className="p-4 text-center text-gray-500">
                              <>
                                <p>
                                  {userEmailSearch.trim() 
                                    ? `Aucun utilisateur trouvé pour "${userEmailSearch}"`
                                    : "Tous les utilisateurs sont déjà inscrits"
                                  }
                                </p>
                              </>
                            </div>
                          ) : (
                            <div className="max-h-[250px] overflow-y-auto">
                              {availableUsersFiltered.map((user) => (
                                <SelectItem key={user.id} value={user.id} className="cursor-pointer hover:bg-blue-50 focus:bg-blue-50">
                                  <div className="flex items-center gap-3 w-full py-2">
                                    <Avatar className="h-8 w-8 flex-shrink-0">
                                      <AvatarFallback className="text-xs bg-gradient-to-br from-blue-100 to-indigo-100 text-blue-700 font-semibold">
                                        {`${user.firstName?.[0] || ''}${user.lastName?.[0] || ''}`.toUpperCase() || 'U'}
                                      </AvatarFallback>
                                    </Avatar>
                                    <div className="flex flex-col items-start min-w-0 flex-1">
                                      <span className="font-medium text-sm truncate w-full">
                                        {`${user.firstName || ''} ${user.lastName || ''}`.trim() || 'Utilisateur sans nom'}
                                      </span>
                                      <span className="text-xs text-gray-500 truncate w-full">{user.email}</span>
                                      {user.role && (
                                        <span className="text-xs text-blue-600 capitalize font-medium">{user.role.toLowerCase()}</span>
                                      )}
                                    </div>
                                  </div>
                                </SelectItem>
                              ))}
                            </div>
                          )}
                        </SelectContent>
                      </Select>
                      <p className="text-xs text-gray-500">
                        {isLoadingUsers 
                          ? "Chargement en cours..." 
                          : userEmailSearch.trim()
                            ? `${availableUsersFiltered.length} utilisateur(s) trouvé(s)`
                            : `${availableUsersFiltered.length} utilisateur(s) disponible(s) pour inscription`
                        }
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="status" className="text-sm font-medium">Statut d'abonnement</Label>
                        <Select name="status" defaultValue="ACTIVE">
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="ACTIVE">Actif</SelectItem>
                            <SelectItem value="PAUSE">En pause</SelectItem>
                            <SelectItem value="NOT">Non abonné</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="durationMonths" className="text-sm font-medium">Durée (mois)</Label>
                        <Input
                          name="durationMonths"
                          type="number"
                          min="1"
                          max="24"
                          defaultValue="1"
                          required
                          className="h-10"
                        />
                      </div>
                    </div>

                    <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                      <p className="text-sm text-blue-800">
                        💡 L'abonnement commencera aujourd'hui et se terminera automatiquement après la durée spécifiée.
                      </p>
                    </div>

                    <DialogFooter className="gap-3">
                      <Button 
                        type="button" 
                        variant="outline" 
                        onClick={() => {
                          setShowAddDialog(false);
                          setUserEmailSearch("");
                        }}
                      >
                        Annuler
                      </Button>
                      <Button 
                        type="submit" 
                        className="bg-blue-600 hover:bg-blue-700"
                        disabled={isLoadingUsers || availableUsersFiltered.length === 0}
                      >
                        Ajouter l'utilisateur
                      </Button>
                    </DialogFooter>
                  </form>
                </DialogContent>
              </Dialog>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Stats Cards - Compact Design */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="border shadow-sm bg-white hover:shadow-md transition-shadow">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xl font-bold text-gray-900">{stats.all}</p>
                <p className="text-sm text-gray-600">Total</p>
              </div>
              <div className="p-2 bg-blue-100 rounded-lg">
                <Users className="h-5 w-5 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border shadow-sm bg-white hover:shadow-md transition-shadow">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xl font-bold text-emerald-600">{stats.ACTIVE}</p>
                <p className="text-sm text-gray-600">Actifs</p>
              </div>
              <div className="p-2 bg-emerald-100 rounded-lg">
                <TrendingUp className="h-5 w-5 text-emerald-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border shadow-sm bg-white hover:shadow-md transition-shadow">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xl font-bold text-amber-600">{stats.PAUSE}</p>
                <p className="text-sm text-gray-600">En pause</p>
              </div>
              <div className="p-2 bg-amber-100 rounded-lg">
                <Clock className="h-5 w-5 text-amber-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border shadow-sm bg-white hover:shadow-md transition-shadow">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xl font-bold text-red-600">{stats.EXPIRED}</p>
                <p className="text-sm text-gray-600">Expirés</p>
              </div>
              <div className="p-2 bg-red-100 rounded-lg">
                <AlertTriangle className="h-5 w-5 text-red-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content - Professional Table */}
      <Card className="border shadow-sm bg-white">
        <CardContent className="p-0">
          {enrollments.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 px-6">
              <div className="p-4 bg-gray-100 rounded-full mb-4">
                <Users className="h-8 w-8 text-gray-400" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Aucun élève inscrit</h3>
              <p className="text-gray-500 text-center max-w-md">
                Les élèves apparaîtront ici une fois qu'ils seront inscrits à cette classe virtuelle.
              </p>
            </div>
          ) : (
            <div className="space-y-0">
              {/* Filters Section */}
              <div className="p-6 border-b bg-gray-50/50">
                <div className="space-y-4">
                  {/* Search Bar */}
                  <div className="relative max-w-sm">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <Input
                      placeholder="Rechercher un étudiant..."
                      value={emailSearch}
                      onChange={(e) => setEmailSearch(e.target.value)}
                      className="pl-10 pr-10 bg-white border-gray-200 focus:border-blue-300"
                    />
                    {emailSearch && (
                      <button
                        type="button"
                        onClick={() => setEmailSearch("")}
                        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    )}
                  </div>

                  <Tabs value={statusFilter} onValueChange={setStatusFilter} className="w-full">
                    <div className="flex items-center justify-between">
                      <TabsList className="grid w-fit grid-cols-4 bg-white p-1 rounded-lg shadow-sm border">
                        <TabsTrigger value="all" className="flex items-center gap-2 data-[state=active]:bg-blue-500 data-[state=active]:text-white">
                          Tout
                          <Badge variant="secondary" className="ml-1 h-4 px-2 text-xs">{stats.all}</Badge>
                        </TabsTrigger>
                        <TabsTrigger value="ACTIVE" className="flex items-center gap-2 data-[state=active]:bg-emerald-500 data-[state=active]:text-white">
                          Actif
                          <Badge variant="secondary" className="ml-1 h-4 px-2 text-xs">{stats.ACTIVE}</Badge>
                        </TabsTrigger>
                        <TabsTrigger value="PAUSE" className="flex items-center gap-2 data-[state=active]:bg-amber-500 data-[state=active]:text-white">
                          Pause
                          <Badge variant="secondary" className="ml-1 h-4 px-2 text-xs">{stats.PAUSE}</Badge>
                        </TabsTrigger>
                        <TabsTrigger value="EXPIRED" className="flex items-center gap-2 data-[state=active]:bg-red-500 data-[state=active]:text-white">
                          Expirés
                          <Badge variant="secondary" className="ml-1 h-4 px-2 text-xs">{stats.EXPIRED}</Badge>
                        </TabsTrigger>
                      </TabsList>

                      <div className="flex items-center gap-2 bg-white px-3 py-2 rounded-lg shadow-sm border">
                        <Filter className="h-4 w-4 text-gray-400" />
                        <Select value={paymentFilter} onValueChange={setPaymentFilter}>
                          <SelectTrigger className="w-44 border-0 bg-transparent h-8">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="all">Tous les paiements</SelectItem>
                            <SelectItem value="COMPLETED">Payé</SelectItem>
                            <SelectItem value="PENDING">En attente</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </Tabs>

                  {/* Search Results Info */}
                  {emailSearch.trim() && (
                    <div className="flex items-center gap-2 text-sm text-gray-600 bg-blue-50 px-3 py-2 rounded-lg border border-blue-200">
                      <Search className="h-4 w-4 text-blue-500" />
                      <span>
                        {filteredEnrollments.length} résultat{filteredEnrollments.length !== 1 ? 's' : ''} pour "{emailSearch}"
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Professional Table */}
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="border-b bg-gray-50/80">
                      <TableHead className="font-semibold text-gray-700 py-4">Étudiant</TableHead>
                      <TableHead className="font-semibold text-gray-700">Inscription</TableHead>
                      <TableHead className="font-semibold text-gray-700">Paiement</TableHead>
                      <TableHead className="font-semibold text-gray-700">Statut</TableHead>
                      <TableHead className="font-semibold text-gray-700">Abonnement</TableHead>
                      <TableHead className="text-right font-semibold text-gray-700">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredEnrollments.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={6} className="text-center py-12 text-gray-500">
                          <div className="flex flex-col items-center gap-3">
                            {emailSearch.trim() ? (
                              <>
                                <Search className="h-8 w-8 text-gray-300" />
                                <p>Aucun étudiant trouvé pour "{emailSearch}"</p>
                                <button
                                  onClick={() => setEmailSearch("")}
                                  className="text-blue-600 hover:text-blue-800 text-sm underline"
                                >
                                  Effacer la recherche
                                </button>
                              </>
                            ) : (
                              <>
                                <Filter className="h-8 w-8 text-gray-300" />
                                <p>Aucun étudiant ne correspond aux filtres sélectionnés.</p>
                              </>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredEnrollments.map((enrollment) => {
                        const actualStatus = getActualStatus(enrollment);
                        const daysLeft = enrollment.endDate 
                          ? Math.ceil((new Date(enrollment.endDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24))
                          : null;

                        return (
                          <TableRow 
                            key={enrollment.id} 
                            className="border-b hover:bg-gray-50 transition-colors"
                          >
                            <TableCell className="py-4">
                              <div className="flex items-center gap-3">
                                <Avatar className="h-9 w-9 border border-gray-200">
                                  <AvatarFallback className="bg-gradient-to-br from-blue-100 to-indigo-100 text-blue-700 font-medium text-sm">
                                    {enrollment.student.name.substring(0, 2).toUpperCase()}
                                  </AvatarFallback>
                                </Avatar>
                                <div className="min-w-0">
                                  <p className="font-medium text-gray-900 truncate">
                                    {enrollment.student.name}
                                  </p>
                                  <p className="text-sm text-gray-500 truncate">
                                    {enrollment.student.email}
                                  </p>
                                </div>
                              </div>
                            </TableCell>

                            <TableCell className="py-4">
                              <div className="flex items-center gap-2 text-sm">
                                <Calendar className="h-4 w-4 text-gray-400" />
                                <span className="text-gray-700">
                                  {new Date(enrollment.enrollmentDate).toLocaleDateString("fr-FR", {
                                    day: "numeric",
                                    month: "short",
                                    year: "numeric",
                                  })}
                                </span>
                              </div>
                            </TableCell>

                            <TableCell className="py-4">
                              <Badge
                                variant={enrollment.paymentStatus === "COMPLETED" ? "default" : "outline"}
                                className={
                                  enrollment.paymentStatus === "COMPLETED"
                                    ? "bg-emerald-100 text-emerald-800 border-emerald-200 hover:bg-emerald-200"
                                    : "bg-amber-100 text-amber-800 border-amber-200 hover:bg-amber-200"
                                }
                              >
                                {enrollment.paymentStatus === "COMPLETED" ? "Payé" : "En attente"}
                              </Badge>
                            </TableCell>

                            <TableCell className="py-4">
                              <div className="space-y-1">
                                {getStatusBadge(enrollment)}
                                {actualStatus === "ACTIVE" && daysLeft !== null && (
                                  <div className="flex items-center gap-1 text-xs text-gray-500">
                                    <Clock className="h-3 w-3" />
                                    <span>
                                      {daysLeft > 0 ? `${daysLeft}j restants` : "Expire aujourd'hui"}
                                    </span>
                                  </div>
                                )}
                                {actualStatus === "EXPIRED" && daysLeft !== null && (
                                  <div className="flex items-center gap-1 text-xs text-red-600">
                                    <AlertTriangle className="h-3 w-3" />
                                    <span>Expiré depuis {Math.abs(daysLeft)}j</span>
                                  </div>
                                )}
                              </div>
                            </TableCell>

                            <TableCell className="py-4">
                              {enrollment.startDate && enrollment.endDate ? (
                                <div className="space-y-1">
                                  <div className="text-sm text-gray-700">
                                    <span className="font-medium text-blue-600">
                                      {new Date(enrollment.startDate).toLocaleDateString("fr-FR", { day: "numeric", month: "short" })}
                                    </span>
                                    <span className="mx-1 text-gray-400">→</span>
                                    <span className="font-medium text-indigo-600">
                                      {new Date(enrollment.endDate).toLocaleDateString("fr-FR", { day: "numeric", month: "short", year: "numeric" })}
                                    </span>
                                  </div>
                                  {enrollment.durationMonths && (
                                    <div className="flex items-center gap-1 text-xs text-gray-500">
                                      <Clock className="h-3 w-3" />
                                      <span>{enrollment.durationMonths} mois</span>
                                    </div>
                                  )}
                                  {actualStatus === "EXPIRED" && (
                                    <div className="inline-flex items-center gap-1 text-xs font-medium text-red-600 bg-red-50 px-2 py-1 rounded border border-red-200">
                                      ⚠️ Expiré
                                    </div>
                                  )}
                                </div>
                              ) : (
                                <span className="text-gray-400 text-sm italic">Non défini</span>
                              )}
                            </TableCell>

                            <TableCell className="text-right py-4">
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button 
                                    variant="ghost" 
                                    size="sm" 
                                    className="h-8 w-8 p-0 hover:bg-gray-100"
                                  >
                                    <MoreVertical className="w-4 h-4" />
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end" className="w-48">
                                  <DropdownMenuItem asChild className="cursor-pointer">
                                    <Link href={`/scoolgui/admin/virtual-classrooms/${classroomId}/students/${enrollment.student.id}`}>
                                      <Eye className="h-4 w-4 mr-2" />
                                      Voir le profil
                                    </Link>
                                  </DropdownMenuItem>
                                  <DropdownMenuItem 
                                    onClick={() => {
                                      setSelectedEnrollment(enrollment);
                                      setShowManageModal(true);
                                    }}
                                    className="cursor-pointer"
                                  >
                                    <Award className="h-4 w-4 mr-2" />
                                    Gérer l'abonnement
                                  </DropdownMenuItem>
                                  <Separator className="my-1" />
                                  <DropdownMenuItem
                                    className="text-red-600 cursor-pointer focus:text-red-600 focus:bg-red-50"
                                    onClick={() => handleRemoveStudent(enrollment.id)}
                                    disabled={isPending}
                                  >
                                    <Users className="h-4 w-4 mr-2" />
                                    {isPending ? "Suppression..." : "Retirer"}
                                  </DropdownMenuItem>
                                </DropdownMenuContent>
                              </DropdownMenu>
                            </TableCell>
                          </TableRow>
                        );
                      })
                    )}
                  </TableBody>
                </Table>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {selectedEnrollment && (
        <ManageSubscriptionModal
          open={showManageModal}
          onOpenChange={setShowManageModal}
          enrollment={selectedEnrollment}
        />
      )}
    </div>
  );
}
