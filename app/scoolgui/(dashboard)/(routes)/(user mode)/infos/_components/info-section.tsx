import { motion } from "framer-motion";
import { ReactNode } from "react";

interface InfoSectionProps {
  title: string;
  content: React.ReactNode;
  icon?: ReactNode;
}

export const InfoSection = ({ title, content, icon }: InfoSectionProps) => {
  return (
    <motion.div
      className="group h-full"
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      viewport={{ once: true }}
      whileHover={{ scale: 1.01 }}
    >
      <div className="h-full p-6 rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-sm hover:shadow-md transition-all duration-300">
        {/* Icon et titre */}
        <div className="flex items-center gap-3 mb-4">
          {icon && (
            <div className="p-2 rounded-lg bg-gray-100 dark:bg-gray-700">
              {icon}
            </div>
          )}
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            {title}
          </h3>
        </div>

        {/* Contenu */}
        <div className="text-gray-600 dark:text-gray-300 leading-relaxed text-sm">
          {content}
        </div>
      </div>
    </motion.div>
  );
};
