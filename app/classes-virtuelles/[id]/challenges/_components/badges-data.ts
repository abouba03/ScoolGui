import React from "react";
import {
  Trophy,
  Medal,
  Star,
  Award,
  Rocket,
  Flame,
  ThumbsUp,
  Zap,
  BookOpen,
  Users,
  Smile,
  CalendarCheck,
  Target,
  CheckCircle2,
  Crown, // <-- Ajoute cette ligne !
} from "lucide-react";

export type UserStats = {
  totalScore: number;
  challengesCompleted: number;
  topRank: boolean;
  challengesCompletedInWeek: number;
  streakDays: number;
  allChallengesCompleted: boolean;
  firstPlaceCount: number;
  challengesCreated: number;
  peerHelped: number;
};

export type BadgeType = {
  id: string;
  title: string;
  description: string;
  icon: React.ReactElement;
  condition: (userStats: UserStats) => boolean;
};

export const BADGES: BadgeType[] = [
  {
    id: "first-challenge",
    title: "Premier défi",
    description: "Terminer ton premier challenge.",
    icon: React.createElement(Trophy, { className: "h-6 w-6 text-yellow-500" }),
    condition: (stats) => stats.challengesCompleted >= 1,
  },
  {
    id: "score-500",
    title: "Score 500",
    description: "Atteindre 500 points au total.",
    icon: React.createElement(Star, { className: "h-6 w-6 text-blue-500" }),
    condition: (stats) => stats.totalScore >= 500,
  },
  {
    id: "top-rank",
    title: "Champion",
    description: "Être classé 1er au classement.",
    icon: React.createElement(Medal, { className: "h-6 w-6 text-green-500" }),
    condition: (stats) => stats.topRank,
  },
  {
    id: "challenge-master",
    title: "Maître des défis",
    description: "Terminer 10 challenges.",
    icon: React.createElement(Award, { className: "h-6 w-6 text-purple-500" }),
    condition: (stats) => stats.challengesCompleted >= 10,
  },
  {
    id: "rocket",
    title: "Progression éclair",
    description: "Terminer 3 challenges en une semaine.",
    icon: React.createElement(Rocket, { className: "h-6 w-6 text-pink-500" }),
    condition: (stats) => stats.challengesCompletedInWeek >= 3,
  },
  {
    id: "streak",
    title: "Série de feu",
    description: "Se connecter 5 jours d'affilée.",
    icon: React.createElement(Flame, { className: "h-6 w-6 text-orange-500" }),
    condition: (stats) => stats.streakDays >= 5,
  },
  {
    id: "all-challenges",
    title: "Collectionneur",
    description: "Terminer tous les challenges de la classe.",
    icon: React.createElement(CheckCircle2, { className: "h-6 w-6 text-emerald-500" }),
    condition: (stats) => stats.allChallengesCompleted,
  },
  {
    id: "first-place-multi",
    title: "Serial Winner",
    description: "Être 1er au classement pendant 3 mois.",
    icon: React.createElement(Crown, { className: "h-6 w-6 text-yellow-400" }),
    condition: (stats) => stats.firstPlaceCount >= 3,
  },
  {
    id: "fast-finisher",
    title: "Éclair",
    description: "Terminer un challenge en moins de 3 minutes.",
    icon: React.createElement(Zap, { className: "h-6 w-6 text-yellow-400" }),
    condition: (stats) => false, // À implémenter selon ta logique de temps
  },
  {
    id: "regular",
    title: "Assidu",
    description: "Participer chaque semaine pendant un mois.",
    icon: React.createElement(CalendarCheck, { className: "h-6 w-6 text-lime-500" }),
    condition: (stats) => false, // À implémenter selon ta logique de régularité
  },
  {
    id: "target",
    title: "Objectif atteint",
    description: "Atteindre 100% de progression sur la classe.",
    icon: React.createElement(Target, { className: "h-6 w-6 text-fuchsia-500" }),
    condition: (stats) => stats.allChallengesCompleted,
  },
];