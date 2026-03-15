'use client';

import React, { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import MentorChat from "./MentorChat";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Sparkles } from "lucide-react";

type UserProfile = {
  id: string;
  firstName?: string | null;
  lastName?: string | null;
  email?: string;
  academicLevel?: string;
  image?: string;
};

type Message = { role: "user" | "mentor"; text: string };

export default function MentorChatModal({
  open,
  onOpenChange,
  user,
  classId,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  user: UserProfile | null;
  classId?: string | null;
}) {
  const welcomeName = (user?.firstName || "") + (user?.lastName ? " " + user.lastName : "");
  const welcomeText = `Salut, ${welcomeName.trim()}${welcomeName ? '!' : '!'} Je suis Mentor IA, ton assistant personnel. Pose-moi toutes tes questions sur tes cours, devoirs, ou demande un conseil. Prêt à progresser ? 🚀`;

  const [messages, setMessages] = useState<Message[]>([{ role: "mentor", text: welcomeText }]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);

  async function sendMessage() {
    if (!input.trim()) return;
    const text = input.trim();
    // optimistic update
    setMessages((prev) => [...prev, { role: "user", text }]);
    setLoading(true);
    setInput("");

    try {
      const res = await fetch("/api/mentor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text, history: messages, userId: user?.id, classId: classId, userData: user }),
      });

      if (!res.ok) {
        const txt = await res.text();
        throw new Error(`API error ${res.status}: ${txt}`);
      }

      const data = await res.json();
      setMessages((prev) => [...prev, { role: "mentor", text: data.reply }]);
    } catch (err) {
      console.error("Mentor API error:", err);
      setMessages((prev) => [...prev, { role: "mentor", text: "Désolé, une erreur est survenue. Réessaie plus tard." }]);
    } finally {
      setLoading(false);
    }
  }

  const copyText = async (text: string, idx: number) => {
    try {
      await navigator.clipboard.writeText(text.replace(/<[^>]*>/g, ""));
      setCopiedIdx(idx);
      setTimeout(() => setCopiedIdx(null), 1200);
    } catch (e) {
      // ignore
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl w-[calc(100vw-2rem)] sm:w-[90vw] md:w-full h-[85vh] sm:h-[80vh] p-0 gap-0 flex flex-col overflow-hidden">
        <DialogHeader className="px-3 py-2.5 sm:px-6 sm:py-4 border-b bg-muted/30 flex-shrink-0">
          <div className="flex items-center gap-2.5 sm:gap-3 pr-8">
            <div className="flex-1 min-w-0 overflow-hidden">
              <DialogTitle className="text-sm sm:text-lg font-semibold flex items-center gap-1.5 sm:gap-2">
                Mentor IA
                <Badge variant="secondary" className="bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 text-[9px] sm:text-xs px-1.5 sm:px-2">
                  Actif
                </Badge>
              </DialogTitle>
              <p className="text-[10px] sm:text-sm text-muted-foreground truncate">
                Pose tes questions, demande des exercices ou une correction.
              </p>
            </div>
          </div>
        </DialogHeader>

        <div className="flex-1 min-h-0 overflow-hidden">
          <MentorChat
            userData={user}
            messages={messages}
            input={input}
            onInputChange={setInput}
            onSend={sendMessage}
            loading={loading}
            copyText={copyText}
            copiedIdx={copiedIdx}
            open={open}
          />
        </div>
      </DialogContent>
    </Dialog>
  );
}
