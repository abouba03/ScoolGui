import { motion } from "framer-motion";
import { Mail, Phone, Clock } from "lucide-react";

export const ContactSection = () => {
  return (
    <motion.div
      className="relative overflow-hidden rounded-xl border border-border bg-card/60 backdrop-blur-md shadow-lg p-6 space-y-5"
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      viewport={{ once: true }}
    >
      <h2 className="text-xl font-semibold text-foreground">📞 Contact & Support</h2>

      <div className="space-y-3 text-sm sm:text-base text-muted-foreground">
        <div className="flex items-center gap-3">
          <Mail className="w-5 h-5 text-blue-600" />
          <p>
            <span className="font-medium text-foreground">Email :</span>{" "}
            <a
              href="mailto:contact@scoolgui.com"
              className="text-blue-600 underline hover:text-blue-700 transition"
            >
              contact@scoolgui.com
            </a>
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Phone className="w-5 h-5 text-green-600" />
          <p>
            <span className="font-medium text-foreground">WhatsApp :</span>{" "}
            +224 620 00 00 00
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Clock className="w-5 h-5 text-yellow-600" />
          <p>
            <span className="font-medium text-foreground">Horaires :</span>{" "}
            Lundi → Samedi, 9h à 18h (GMT)
          </p>
        </div>

        <p className="pt-2 italic text-foreground/90">
          Merci de faire partie de l&apos;aventure <span className="font-semibold text-primary">ScoolGui</span> 💙
        </p>
      </div>
    </motion.div>
  );
};
