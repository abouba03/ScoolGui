'use client';

import React, { useEffect, useRef, useState } from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import MentorChat from "./MentorChat";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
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
  const welcomeText = `👋 Bonjour ${welcomeName.trim()}${welcomeName ? '!' : '!'} Je suis Mentor IA, ton assistant personnel. Pose-moi toutes tes questions sur tes cours, devoirs, ou demande un conseil. Prêt à progresser ? 🚀`;

  const [messages, setMessages] = useState<Message[]>([{ role: "mentor", text: welcomeText }]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);
  const endRef = useRef<HTMLDivElement | null>(null);
  // auto-scroll is handled inside MentorChat (so remove external endRef usage)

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
      <DialogContent
        className={`w-[90vw] max-w-none max-h-[90vh] p-0 rounded-xl overflow-hidden`}
        style={{ background: "transparent", boxShadow: "none" }}
      >
        <div className="w-full h-full overflow-hidden">
          <Card className="flex-1 flex flex-col shadow-2xl border-0 lg:rounded-2xl bg-white/95 dark:bg-[#23272f]/95 backdrop-blur-md ring-1 ring-primary/10 dark:ring-secondary/20 min-h-0">
            <CardHeader className="flex-shrink-0 border-b bg-gradient-to-r from-primary/10 to-secondary/10 dark:from-primary/20 dark:to-secondary/20 lg:rounded-t-2xl px-3 py-3 lg:px-6 lg:py-4">
              <div className="flex items-center gap-2 lg:gap-3">
                <Avatar className="h-8 w-8 lg:h-12 lg:w-12 shadow-lg border-2 border-primary/30 dark:border-secondary/30">
                  <AvatarImage src="/mentor-avatar.png" />
                  <AvatarFallback>
                    <Sparkles className="w-4 h-4 lg:w-6 lg:h-6 text-primary" />
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0 flex-1">
                  <CardTitle className="text-lg lg:text-2xl font-extrabold text-primary dark:text-white flex items-center gap-1 lg:gap-2">
                    Mentor IA
                    <span className="ml-1 lg:ml-2 px-1 lg:px-2 py-0.5 lg:py-1 rounded-full bg-gradient-to-r from-green-500/20 to-emerald-500/20 text-xs font-semibold text-green-700 dark:text-green-300 shadow border border-green-200">
                      ✅ Actif
                    </span>
                  </CardTitle>
                  <CardDescription className="text-xs lg:text-sm text-muted-foreground dark:text-gray-300 hidden sm:block">
                    Pose tes questions, demande des exercices ou une correction.
                  </CardDescription>
                </div>
              </div>
            </CardHeader>

            <CardContent className="flex-1 p-0 flex flex-col min-h-0">
              <div className="h-[calc(90vh-120px)]">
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
                <div ref={endRef} />
              </div>
            </CardContent>
          </Card>
        </div>
      </DialogContent>
    </Dialog>
  );
}
