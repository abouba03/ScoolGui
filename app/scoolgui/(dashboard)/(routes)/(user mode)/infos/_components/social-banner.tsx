import { Facebook, Instagram, Youtube } from "lucide-react";
import { motion } from "framer-motion";

export const SocialBanner = () => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="text-center space-y-6"
    >
      <p className="text-muted-foreground">
        Suis-nous pour ne rien rater des nouveautés ScoolGui :
      </p>

      <div className="flex justify-center gap-6">
        <a href="https://www.facebook.com/profile.php?id=61575562530478" target="_blank" rel="noreferrer">
          <Facebook className="w-7 h-7 text-blue-600 hover:scale-110 transition" />
        </a>
        <a href="https://www.instagram.com/scoolgui/" target="_blank" rel="noreferrer">
          <Instagram className="w-7 h-7 text-pink-500 hover:scale-110 transition" />
        </a>
        <a href="https://youtube.com" target="_blank" rel="noreferrer">
          <Youtube className="w-7 h-7 text-red-600 hover:scale-110 transition" />
        </a>
      </div>

      <p className="text-xs italic text-muted-foreground">
        Bientôt aussi sur TikTok & WhatsApp !
      </p>
    </motion.div>
  );
};
