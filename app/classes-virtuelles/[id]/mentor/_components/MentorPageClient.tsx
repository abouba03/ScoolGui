'use client';

import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Send, Sparkles } from "lucide-react";
import ReactMarkdown from "react-markdown";

// Types
type Message = {
  role: "user" | "mentor";
  text: string;
};

type UserProfile = {
  id: string;
  firstName: string | null;
  lastName: string | null;
  email: string;
  academicLevel?: string;
  image?: string;
};

export default function MentorPageClient({
  user,
}: {
  user: UserProfile | null;
}) {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "mentor",
      text: `Bonjour ${(user?.firstName || "") + (user?.lastName ? " " + user.lastName : "")} ! Je suis ton mentor IA. Je suis là pour t'aider dans tes cours, tes devoirs et répondre à tes questions. De quoi as-tu besoin aujourd'hui ?`
    }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const endOfMessagesRef = useRef<HTMLDivElement>(null);

  // Scroll to bottom on new message
  useEffect(() => {
    endOfMessagesRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const sendMessage = async (e?: React.FormEvent, quickPrompt?: string) => {
    if (e) e.preventDefault();
    const textToSend = quickPrompt ?? input;
    if (!textToSend.trim()) return;

    const userMsg: Message = { role: "user", text: textToSend };
    setMessages(prev => [...prev, userMsg]);
    setLoading(true);
    setInput("");

    const res = await fetch("/api/mentor", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        message: textToSend,
        history: messages,
        userId: user?.id
      })
    });

    const data = await res.json();

    const mentorMsg: Message = { role: "mentor", text: data.reply };
    setMessages(prev => [...prev, mentorMsg]);
    setLoading(false);
  };

  if (!user) {
    return (
      <div className="flex items-center justify-center h-full">
        <p className="text-muted-foreground">Chargement du profil...</p>
      </div>
    );
  }

  return (
    <div className="p-0 sm:p-6 bg-gradient-to-br from-primary/10 via-secondary/10 to-accent/10 dark:from-[#18181b] dark:via-primary/10 dark:to-[#23272f] min-h-screen">
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-0 lg:gap-6">
        {/* Chat principal */}
        <div className="lg:col-span-3 flex flex-col h-screen">
          <Card className="h-full flex flex-col shadow-2xl border-0 rounded-none lg:rounded-2xl bg-white/90 dark:bg-[#23272f]/90 backdrop-blur-md ring-1 ring-primary/10 dark:ring-secondary/20 ">
            <CardHeader className="border-b bg-gradient-to-r from-primary/10 to-secondary/10 dark:from-primary/20 dark:to-secondary/20 rounded-t-2xl">
              <div className="flex items-center">
                <Avatar className="h-10 w-10 mr-3 shadow">
                  <AvatarImage src="/mentor-avatar.png" />
                  <AvatarFallback>
                    <Sparkles className="w-5 h-5 text-primary" />
                  </AvatarFallback>
                </Avatar>
                <div>
                  <CardTitle className="text-lg font-bold text-primary dark:text-white">Mentor IA</CardTitle>
                  <CardDescription className="text-muted-foreground dark:text-gray-300">
                    Ton assistant IA personnel pour t'accompagner
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-0 flex  flex-col h-[calc(100%-8.5rem)]">
              <ScrollArea className="flex-grow px-2 sm:px-6 py-4 space-y-2 custom-scrollbar">
                {messages.map((msg, idx) => (
                  <div
                    key={idx}
                    className={`flex gap-3 group ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                  >
                    {msg.role === "mentor" && (
                      <Avatar className="h-8 w-8 shadow">
                        <AvatarImage src="/mentor-avatar.png" />
                        <AvatarFallback>
                          <Sparkles className="w-4 h-4 text-primary" />
                        </AvatarFallback>
                      </Avatar>
                    )}
                    <div
                      className={`
                        transition-all
                        ${msg.role === "mentor"
                          ? "bg-gradient-to-br from-primary/5 to-secondary/10 text-primary dark:bg-[#23272f] dark:text-slate-100 animate-fade-in"
                          : "bg-primary/10"}
                        p-3 rounded-2xl max-w-[90vw] sm:max-w-[75%] text-sm shadow
                        group-hover:ring-2 group-hover:ring-primary/30
                        border border-transparent
                        ${msg.role === "user" ? "rounded-br-md" : "rounded-bl-md"}
                      `}
                    >
                      {msg.role === "mentor" ? (
                        <ReactMarkdown
                          components={{
                            ul: ({node, ...props}) => <ul className="list-disc ml-5" {...props} />,
                            ol: ({node, ...props}) => <ol className="list-decimal ml-5" {...props} />,
                            li: ({node, ...props}) => <li className="mb-1" {...props} />,
                            strong: ({node, ...props}) => <strong className="font-semibold" {...props} />,
                            em: ({node, ...props}) => <em className="italic" {...props} />,
                            h1: ({node, ...props}) => <h1 className="text-xl font-bold mt-4 mb-2" {...props} />,
                            h2: ({node, ...props}) => <h2 className="text-lg font-bold mt-3 mb-1" {...props} />,
                            p: ({node, ...props}) => <p className="mb-2" {...props} />,
                          }}
                        >
                          {msg.text}
                        </ReactMarkdown>
                      ) : (
                        msg.text
                      )}
                    </div>
                    {msg.role === "user" && (
                      <Avatar className="h-8 w-8 shadow">
                        <AvatarFallback>
                          {user.firstName?.[0]}
                          {user.lastName?.[0]}
                        </AvatarFallback>
                      </Avatar>
                    )}
                  </div>
                ))}
                {loading && (
                  <div className="flex gap-3">
                    <Avatar className="h-8 w-8 shadow">
                      <AvatarImage src="/mentor-avatar.png" />
                      <AvatarFallback>
                        <Sparkles className="w-4 h-4 text-primary" />
                      </AvatarFallback>
                    </Avatar>
                    <div className="bg-gradient-to-br from-primary/5 to-secondary/10 dark:bg-[#23272f] p-3 rounded-2xl text-sm shadow animate-fade-in text-primary dark:text-slate-100">
                      Le mentor réfléchit...
                    </div>
                  </div>
                )}
                <div ref={endOfMessagesRef} />
              </ScrollArea>
              <div className="border-t bg-white/90 dark:bg-[#23272f]/90 rounded-b-2xl px-2 sm:px-6 py-4">
                <form className="flex gap-2 items-end" onSubmit={sendMessage}>
                  <Textarea
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Pose ta question..."
                    className="min-h-[48px] max-h-[120px] resize-none rounded-xl border-0 shadow focus:ring-2 focus:ring-primary/30 transition bg-white dark:bg-[#18181b] dark:text-white"
                    disabled={loading}
                    autoFocus
                  />
                  <Button
                    className="rounded-xl shadow bg-gradient-to-r from-primary/90 to-secondary/90 dark:from-secondary/90 dark:to-primary/90 text-white hover:scale-110 transition h-12 w-12 flex items-center justify-center"
                    type="submit"
                    disabled={loading || !input.trim()}
                    size="icon"
                  >
                    <Send className="h-5 w-5" />
                  </Button>
                </form>
              </div>
            </CardContent>
          </Card>
        </div>
        {/* Sidebar caché sur mobile, visible seulement sur lg+ */}
        <div className="hidden lg:flex lg:col-span-1 flex-col gap-6">
          <Card className="shadow border-0 rounded-2xl bg-white/90 dark:bg-[#23272f]/90 ring-1 ring-primary/10 dark:ring-secondary/20">
            <CardHeader>
              <CardTitle className="text-primary dark:text-white">Fonctionnalités Mentor IA</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2">
                <li className="flex items-start gap-2">
                  <div className="h-5 w-5 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-primary text-xs">✓</span>
                  </div>
                  <span className="text-sm">Aide personnalisée</span>
                </li>
                <li className="flex items-start gap-2">
                  <div className="h-5 w-5 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-primary text-xs">✓</span>
                  </div>
                  <span className="text-sm">Aide sur les devoirs et concepts</span>
                </li>
                <li className="flex items-start gap-2">
                  <div className="h-5 w-5 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-primary text-xs">✓</span>
                  </div>
                  <span className="text-sm">Questions et exercices pratiques</span>
                </li>
                <li className="flex items-start gap-2">
                  <div className="h-5 w-5 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-primary text-xs">✓</span>
                  </div>
                  <span className="text-sm">Disponible 24/7</span>
                </li>
              </ul>
            </CardContent>
          </Card>
          <Card className="shadow border-0 rounded-2xl bg-white/90 dark:bg-[#23272f]/90 ring-1 ring-primary/10 dark:ring-secondary/20">
            <CardHeader>
              <CardTitle className="text-primary dark:text-white">Raccourcis</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col gap-2">
                {/*
                  Remarque : Les boutons de raccourci n'envoient plus directement le message.
                  Ils insèrent maintenant le texte dans l'input, prêt à être envoyé.
                */}
                {["Aide sur les devoirs", "Explication d'un concept", "Exercice pratique"].map((shortcut, idx) => (
                  <Button
                    key={idx}
                    variant="outline"
                    type="button"
                    className="rounded-xl border-primary/20 hover:bg-primary/10 dark:hover:bg-primary/20 transition bg-white dark:bg-[#18181b] dark:text-white"
                    onClick={() => setInput(shortcut)}
                  >
                    {shortcut}
                  </Button>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
      {/* Custom scrollbar styles & fade-in animation */}
      <style jsx global>{`
        .custom-scrollbar {
          scrollbar-width: thin;
          scrollbar-color: #a3a3a3 #f1f5f9;
        }
        .custom-scrollbar::-webkit-scrollbar {
          width: 8px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #a3a3a3;
          border-radius: 8px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: #f1f5f9;
        }
        @media (prefers-color-scheme: dark) {
          .custom-scrollbar {
            scrollbar-color: #444 #23272f;
          }
          .custom-scrollbar::-webkit-scrollbar-thumb {
            background: #444;
          }
          .custom-scrollbar::-webkit-scrollbar-track {
            background: #23272f;
          }
        }
        @keyframes fade-in {
          from { opacity: 0; transform: translateY(10px);}
          to { opacity: 1; transform: translateY(0);}
        }
        .animate-fade-in {
          animation: fade-in 0.6s cubic-bezier(0.4,0,0.2,1);
        }
      `}</style>
    </div>
  );
}