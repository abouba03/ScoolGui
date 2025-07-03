import { Facebook, Instagram, Youtube, MessageCircle, Users } from "lucide-react";
import { motion } from "framer-motion";

export const SocialBanner = () => {
  const socialLinks = [
    {
      name: "Facebook",
      icon: <Facebook className="w-6 h-6" />,
      url: "https://www.facebook.com/profile.php?id=61575562530478",
      description: "Rejoins notre communauté et partage tes réussites",
      followers: "5K+",
    },
    {
      name: "Instagram",
      icon: <Instagram className="w-6 h-6" />,
      url: "https://www.instagram.com/scoolgui/",
      description: "Découvre nos contenus visuels et stories exclusives",
      followers: "3K+",
    },
    {
      name: "YouTube",
      icon: <Youtube className="w-6 h-6" />,
      url: "https://youtube.com",
      description: "Accède à nos tutoriels et cours en vidéo",
      followers: "2K+",
    },
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, scale: 0.95 },
    visible: { opacity: 1, scale: 1 },
  };

  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={containerVariants}
      className="space-y-6"
    >
      {/* Header */}
      <motion.div variants={itemVariants} className="text-center space-y-3">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
          Rejoins notre communauté
        </h2>
        <p className="text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
          Suis-nous sur nos réseaux sociaux pour ne rien rater des nouveautés
          ScoolGui
        </p>
      </motion.div>

      {/* Social Links Grid */}
      <motion.div
        variants={containerVariants}
        className="grid grid-cols-1 md:grid-cols-3 gap-4"
      >
        {socialLinks.map((social, index) => (
          <motion.a
            key={social.name}
            variants={itemVariants}
            href={social.url}
            target="_blank"
            rel="noreferrer"
            className="group block"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <div className="p-5 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 hover:shadow-md transition-all duration-300 text-center">
              {/* Icône */}
              <div className="inline-flex p-3 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 mb-3">
                {social.icon}
              </div>

              {/* Nom du réseau */}
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                {social.name}
              </h3>

              {/* Description */}
              <p className="text-gray-600 dark:text-gray-300 text-sm mb-3">
                {social.description}
              </p>

              {/* Followers */}
              <div className="flex items-center justify-center gap-2 text-sm text-gray-500">
                <Users className="h-4 w-4" />
                <span>{social.followers} followers</span>
              </div>
            </div>
          </motion.a>
        ))}
      </motion.div>

      {/* Coming Soon Section */}
      <motion.div
        variants={itemVariants}
        className="bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-5 text-center"
      >
        <MessageCircle className="h-8 w-8 text-gray-600 dark:text-gray-400 mx-auto mb-3" />
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
          Bientôt disponible
        </h3>
        <p className="text-gray-600 dark:text-gray-300 mb-4">
          Nous préparons notre arrivée sur TikTok et WhatsApp pour encore plus
          d'interactions !
        </p>
        <div className="flex justify-center gap-2">
          <span className="px-3 py-1 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-full text-sm font-medium">
            TikTok
          </span>
          <span className="px-3 py-1 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-full text-sm font-medium">
            WhatsApp
          </span>
        </div>
      </motion.div>
    </motion.div>
  );
};
