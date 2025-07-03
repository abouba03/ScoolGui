import { motion } from "framer-motion";
import { 
  Mail, 
  Phone, 
  Clock, 
  MapPin, 
  MessageSquare, 
  Headphones
} from "lucide-react";

export const ContactSection = () => {
  const contactMethods = [
    {
      icon: <Mail className="w-5 h-5" />,
      title: "Email",
      info: "contact@scoolgui.com",
      description: "Pour toutes questions générales",
      action: "mailto:contact@scoolgui.com",
    },
    {
      icon: <Phone className="w-5 h-5" />,
      title: "WhatsApp",
      info: "+224 627 08 10 29",
      description: "Support rapide et direct",
      action: "https://wa.me/224627081029",
    },
    {
      icon: <Headphones className="w-5 h-5" />,
      title: "Support",
      info: "Chat en direct",
      description: "Assistance technique 24/7",
      action: "#",
    }
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 }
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
          Contactez-nous
        </h2>
        <p className="text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
          Notre équipe est là pour vous accompagner dans votre parcours d'apprentissage
        </p>
      </motion.div>

      {/* Contact Methods Grid */}
      <motion.div
        variants={containerVariants}
        className="grid grid-cols-1 md:grid-cols-3 gap-4"
      >
        {contactMethods.map((method, index) => (
          <motion.div
            key={method.title}
            variants={itemVariants}
            whileHover={{ scale: 1.02 }}
            className="group"
          >
            <a
              href={method.action}
              target={method.action.startsWith('http') ? '_blank' : '_self'}
              rel={method.action.startsWith('http') ? 'noreferrer' : undefined}
              className="block h-full p-5 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 hover:shadow-md transition-all duration-300"
            >
              {/* Icône */}
              <div className="inline-flex p-3 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 mb-3">
                {method.icon}
              </div>
              
              {/* Contenu */}
              <div className="space-y-2">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  {method.title}
                </h3>
                <p className="font-medium text-gray-700 dark:text-gray-300">
                  {method.info}
                </p>
                <p className="text-gray-600 dark:text-gray-400 text-sm">
                  {method.description}
                </p>
              </div>
            </a>
          </motion.div>
        ))}
      </motion.div>

      {/* Horaires et infos supplémentaires */}
      <motion.div
        variants={itemVariants}
        className="bg-gray-100 dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Horaires */}
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <Clock className="w-5 h-5 text-gray-600 dark:text-gray-400" />
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                Horaires d'ouverture
              </h3>
            </div>
            <div className="space-y-2 text-sm text-gray-600 dark:text-gray-300">
              <div className="flex justify-between">
                <span>Lundi - Vendredi</span>
                <span className="font-medium">9h00 - 18h00</span>
              </div>
              <div className="flex justify-between">
                <span>Samedi</span>
                <span className="font-medium">10h00 - 16h00</span>
              </div>
              <div className="flex justify-between">
                <span>Dimanche</span>
                <span className="font-medium text-gray-500">Fermé</span>
              </div>
              <p className="text-xs text-gray-500 mt-2">
                Tous les horaires sont en GMT (heure de Conakry)
              </p>
            </div>
          </div>

          {/* Localisation */}
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <MapPin className="w-5 h-5 text-gray-600 dark:text-gray-400" />
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                Notre équipe
              </h3>
            </div>
            <div className="space-y-2 text-sm text-gray-600 dark:text-gray-300">
              <p>📍 Conakry, République de Guinée</p>
              <p>🌍 Service disponible dans toute la Guinée</p>
              <p>🚀 Support technique à distance</p>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};
