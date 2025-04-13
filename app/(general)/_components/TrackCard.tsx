// components/landing/TrackCard.tsx
"use client";

import { motion } from "framer-motion";
import { BookOpen, GraduationCap } from "lucide-react";
import { cn } from "@/lib/utils";

interface TrackCardProps {
  title: string;
  description: string;
  icon?: React.ReactNode;
  delay?: number;
}

export const TrackCard = ({
  title,
  description,
  icon = <GraduationCap className="w-8 h-8 text-green-600" />,
  delay = 0,
}: TrackCardProps) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.6 }}
      className={cn(
        "bg-white/10 border border-white/20 backdrop-blur-md shadow-xl rounded-xl p-6 hover:scale-[1.03] transition-transform duration-300 cursor-pointer"
      )}
    >
      <div className="mb-4">{icon}</div>
      <h3 className="text-xl font-semibold text-white mb-2">{title}</h3>
      <p className="text-sm text-gray-300">{description}</p>
    </motion.div>
  );
};
