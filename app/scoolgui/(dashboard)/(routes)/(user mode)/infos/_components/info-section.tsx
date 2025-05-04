import { motion } from "framer-motion";

interface InfoSectionProps {
  title: string;
  content: React.ReactNode;
}

export const InfoSection = ({ title, content }: InfoSectionProps) => {
  return (
    <motion.div
      className="mb-8 p-6 rounded-xl bg-card/70 backdrop-blur-md border border-border shadow-md"
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      viewport={{ once: true }}
    >
      <h2 className="text-xl font-semibold text-foreground mb-3">{title}</h2>
      <div className="text-muted-foreground leading-relaxed">{content}</div>
    </motion.div>
  );
};
