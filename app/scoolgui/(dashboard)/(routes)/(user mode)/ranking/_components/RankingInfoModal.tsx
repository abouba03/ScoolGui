//C:\Users\aboub\OneDrive\Desktop\ScoolGui\app\scoolgui\(dashboard)\(routes)\(user mode)\ranking\_components\RankingInfoModal.tsx

"use client";

import { useState } from "react";
import { Info } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";

const RankingInfoModal = () => {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          variant="ghost"
          className="text-muted-foreground hover:text-foreground flex items-center space-x-2"
        >
          <Info className="w-4 h-4" />
          <span className="text-sm">Règles du classement</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-lg rounded-xl bg-background border-border">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          <DialogHeader>
            <DialogTitle className="text-lg font-bold text-foreground">
              📘 Règles du classement
            </DialogTitle>
          </DialogHeader>
          <div className="mt-4 text-sm leading-6 space-y-2 text-muted-foreground">
            <p>✅ Le classement général prend en compte à la fois :</p>
            <ul className="list-disc list-inside pl-4">
              <li>Les <strong>examens</strong> : pondération <strong>1.0</strong></li>
              <li>Les <strong>quizz</strong> : pondération <strong>0.5</strong></li>
            </ul>
            <p>
              ✅ Tous les scores sont convertis sur 20. La note finale est une
              moyenne pondérée basée sur la formule :
            </p>
            <div className="bg-muted p-3 rounded-md text-sm font-mono text-center">
              (somme_examens × 1 + somme_quiz × 0.5) / (nb_examens × 1 + nb_quiz × 0.5)
            </div>
            <p>
              ✅ Vous pouvez aussi filtrer pour afficher uniquement les scores des
              examens ou uniquement ceux des quiz.
            </p>
          </div>
        </motion.div>
      </DialogContent>
    </Dialog>
  );
};

export default RankingInfoModal;
