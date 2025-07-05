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
import { Send, Sparkles, Wand2, Lightbulb, BookOpen, Brain, MessageCircle, Star, ChevronRight, ChevronLeft, Copy } from "lucide-react";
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

const QUICK_SHORTCUTS = [
  {
    icon: <BookOpen className="h-5 w-5 text-primary" />,
    label: "Aide sur un devoir",
    prompt: "Peux-tu m'aider à comprendre mon devoir ?"
  },
  {
    icon: <Lightbulb className="h-5 w-5 text-yellow-400" />,
    label: "Explication d'un concept",
    prompt: "Explique-moi ce concept simplement."
  },
  {
    icon: <Brain className="h-5 w-5 text-pink-500" />,
    label: "Exercice pratique",
    prompt: "Donne-moi un exercice pratique sur ce sujet."
  },
  {
    icon: <Wand2 className="h-5 w-5 text-indigo-500" />,
    label: "Résumé rapide",
    prompt: "Fais-moi un résumé rapide de ce chapitre."
  },
  {
    icon: <Star className="h-5 w-5 text-amber-400" />,
    label: "Conseil de révision",
    prompt: "Quels conseils pour mieux réviser ?"
  },
  {
    icon: <MessageCircle className="h-5 w-5 text-blue-500" />,
    label: "Poser une question libre",
    prompt: "J'ai une question sur un autre sujet."
  }
];

export default function MentorPageClient({
  user,
}: {
  user: UserProfile | null;
}) {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "mentor",
      // Remove <strong>Mentor IA</strong> from the welcome message
      text: `👋 Bonjour ${(user?.firstName || "") + (user?.lastName ? " " + user.lastName : "")} ! Je suis Mentor IA, ton assistant personnel. Pose-moi toutes tes questions sur tes cours, devoirs, ou demande un conseil. Prêt à progresser ? 🚀`
    }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const endOfMessagesRef = useRef<HTMLDivElement>(null);

  // Responsive shortcuts carousel
  const [shortcutPage, setShortcutPage] = useState(0);
  const shortcutsPerPage = 6;
  const totalPages = Math.ceil(QUICK_SHORTCUTS.length / shortcutsPerPage);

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

    try {
      const res = await fetch("/api/mentor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: textToSend,
          history: messages,
          userId: user?.id
        })
      });

      if (!res.ok) {
        throw new Error('Erreur de réseau');
      }

      const data = await res.json();
      const mentorMsg: Message = { role: "mentor", text: data.reply };
      setMessages(prev => [...prev, mentorMsg]);
    } catch (error) {
      console.error("Erreur lors de l'envoi du message:", error);
      const errorMsg: Message = { 
        role: "mentor", 
        text: "Désolé, j'ai rencontré un problème technique. Peux-tu réessayer dans quelques instants ? 🔧" 
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setLoading(false);
    }
  };

  const handleQuickPrompt = (prompt: string) => {
    setInput(prompt);
  };

  if (!user) {
    return (
      <div className="flex items-center justify-center h-full">
        <p className="text-muted-foreground">Chargement du profil...</p>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col overflow-hidden">
      {/* Mobile: Full height container, Desktop: Normal padding */}
      <div className="flex-1 flex flex-col lg:grid lg:grid-cols-4 lg:gap-8 lg:px-6 lg:py-2 overflow-hidden">
        
        {/* Chat principal - Mobile: Full height, Desktop: Normal */}
        <div className="flex-1 lg:col-span-3 flex flex-col min-h-0">
          <Card className="flex-1 flex flex-col shadow-2xl border-0 lg:rounded-2xl bg-white/95 dark:bg-[#23272f]/95 backdrop-blur-md ring-1 ring-primary/10 dark:ring-secondary/20 min-h-0">
            
            {/* Header - Compact sur mobile */}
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
                    Ton assistant IA personnel, 24/7, pour progresser et réussir.
                  </CardDescription>
                </div>
              </div>
            </CardHeader>

            <CardContent className="flex-1 p-0 flex flex-col min-h-0">
              {/* Messages - Zone scrollable flexible */}
              <ScrollArea className="flex-1 px-3 lg:px-6 py-2 lg:py-4 custom-scrollbar min-h-0">
                <div className="flex flex-col gap-2 lg:gap-3">
                  {messages.map((msg, idx) => (
                    <div
                      key={idx}
                      className={`flex gap-2 lg:gap-3 group ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                    >
                      {msg.role === "mentor" && (
                        <Avatar className="h-6 w-6 lg:h-8 lg:w-8 shadow flex-shrink-0">
                          <AvatarImage src="/mentor-avatar.png" />
                          <AvatarFallback>
                            <Sparkles className="w-3 h-3 lg:w-4 lg:h-4 text-primary" />
                          </AvatarFallback>
                        </Avatar>
                      )}
                      <div
                        className={`
                          transition-all relative
                          ${msg.role === "mentor"
                            ? "bg-gradient-to-br from-primary/5 to-secondary/10 text-primary dark:bg-[#23272f] dark:text-slate-100 animate-fade-in"
                            : "bg-primary/10 text-primary dark:bg-primary/20 dark:text-white"}
                          p-2 lg:p-4 rounded-lg lg:rounded-2xl max-w-[85%] lg:max-w-[75%] text-sm lg:text-base shadow
                          group-hover:ring-2 group-hover:ring-primary/30
                          border border-transparent
                          ${msg.role === "user" ? "rounded-br-sm lg:rounded-br-md" : "rounded-bl-sm lg:rounded-bl-md"}
                          font-medium
                        `}
                      >
                        {msg.role === "mentor" && (
                          <button
                            type="button"
                            className="absolute top-1 lg:top-2 right-1 lg:right-2 p-1 rounded hover:bg-primary/10 transition"
                            title={copiedIdx === idx ? "Copié !" : "Copier la réponse"}
                            onClick={async () => {
                              await navigator.clipboard.writeText(
                                msg.text.replace(/<\/?[^>]+(>|$)/g, "")
                              );
                              setCopiedIdx(idx);
                              setTimeout(() => setCopiedIdx(null), 1200);
                            }}
                          >
                            <Copy className={`h-3 w-3 lg:h-4 lg:w-4 ${copiedIdx === idx ? "text-green-500" : "text-primary"}`} />
                          </button>
                        )}
                        {msg.role === "mentor" ? (
                          <ReactMarkdown
                            components={{
                              ul: ({node, ...props}) => <ul className="list-disc ml-4 lg:ml-5" {...props} />,
                              ol: ({node, ...props}) => <ol className="list-decimal ml-4 lg:ml-5" {...props} />,
                              li: ({node, ...props}) => <li className="mb-0.5 lg:mb-1" {...props} />,
                              strong: ({node, ...props}) => <strong className="font-semibold" {...props} />,
                              em: ({node, ...props}) => <em className="italic" {...props} />,
                              h1: ({node, ...props}) => <h1 className="text-lg lg:text-xl font-bold mt-2 lg:mt-4 mb-1 lg:mb-2" {...props} />,
                              h2: ({node, ...props}) => <h2 className="text-base lg:text-lg font-bold mt-2 lg:mt-3 mb-1" {...props} />,
                              p: ({node, ...props}) => <p className="mb-1 lg:mb-2" {...props} />,
                              a: ({node, ...props}) => <a className="text-blue-600 underline" target="_blank" rel="noopener noreferrer" {...props} />,
                              code: ({node, ...props}) => <code className="bg-muted px-1 py-0.5 rounded text-xs font-mono" {...props} />,
                              pre: ({node, ...props}) => <pre className="bg-muted p-2 rounded mb-2 overflow-x-auto text-xs lg:text-sm" {...props} />,
                            }}
                            skipHtml={false}
                          >
                            {msg.text}
                          </ReactMarkdown>
                        ) : (
                          <ReactMarkdown
                            components={{
                              ul: ({node, ...props}) => <ul className="list-disc ml-4 lg:ml-5" {...props} />,
                              ol: ({node, ...props}) => <ol className="list-decimal ml-4 lg:ml-5" {...props} />,
                              li: ({node, ...props}) => <li className="mb-0.5 lg:mb-1" {...props} />,
                              strong: ({node, ...props}) => <strong className="font-semibold" {...props} />,
                              em: ({node, ...props}) => <em className="italic" {...props} />,
                              h1: ({node, ...props}) => <h1 className="text-lg lg:text-xl font-bold mt-2 lg:mt-4 mb-1 lg:mb-2" {...props} />,
                              h2: ({node, ...props}) => <h2 className="text-base lg:text-lg font-bold mt-2 lg:mt-3 mb-1" {...props} />,
                              p: ({node, ...props}) => <p className="mb-1 lg:mb-2" {...props} />,
                              a: ({node, ...props}) => <a className="text-blue-600 underline" target="_blank" rel="noopener noreferrer" {...props} />,
                              code: ({node, ...props}) => <code className="bg-muted px-1 py-0.5 rounded text-xs font-mono" {...props} />,
                              pre: ({node, ...props}) => <pre className="bg-muted p-2 rounded mb-2 overflow-x-auto text-xs lg:text-sm" {...props} />,
                            }}
                            skipHtml={false}
                          >
                            {msg.text}
                          </ReactMarkdown>
                        )}
                      </div>
                      {msg.role === "user" && (
                        <Avatar className="h-6 w-6 lg:h-8 lg:w-8 shadow flex-shrink-0">
                          <AvatarFallback className="text-xs lg:text-sm">
                            {user.firstName?.[0]}
                            {user.lastName?.[0]}
                          </AvatarFallback>
                        </Avatar>
                      )}
                    </div>
                  ))}
                  {loading && (
                    <div className="flex gap-2 lg:gap-3">
                      <Avatar className="h-6 w-6 lg:h-8 lg:w-8 shadow">
                        <AvatarImage src="/mentor-avatar.png" />
                        <AvatarFallback>
                          <Sparkles className="w-3 h-3 lg:w-4 lg:h-4 text-primary" />
                        </AvatarFallback>
                      </Avatar>
                      <div className="bg-gradient-to-br from-primary/5 to-secondary/10 dark:bg-[#23272f] p-2 lg:p-4 rounded-lg lg:rounded-2xl text-sm lg:text-base shadow animate-fade-in text-primary dark:text-slate-100">
                        Le mentor réfléchit...
                      </div>
                    </div>
                  )}
                  <div ref={endOfMessagesRef} />
                </div>
              </ScrollArea>

              {/* Input & Shortcuts - Zone fixe en bas */}
              <div className="flex-shrink-0 border-t bg-white/95 dark:bg-[#23272f]/95 lg:rounded-b-2xl px-3 lg:px-6 py-2 lg:py-4">
                {/* Shortcuts - Avec texte et scroll horizontal */}
                <div className="mb-2 lg:mb-4">
                  <div className="flex gap-2 lg:gap-3 overflow-x-auto scrollbar-thin scrollbar-thumb-primary/30 pb-2">
                    {QUICK_SHORTCUTS.map((shortcut, idx) => (
                      <Button
                        key={shortcut.label}
                        variant="outline"
                        type="button"
                        className="rounded-lg lg:rounded-xl border-primary/20 hover:bg-primary/10 dark:hover:bg-primary/20 transition bg-white dark:bg-[#18181b] dark:text-white flex items-center gap-2 lg:gap-3 px-3 lg:px-4 py-2 lg:py-3 shadow text-xs lg:text-sm whitespace-nowrap flex-shrink-0"
                        onClick={() => handleQuickPrompt(shortcut.prompt)}
                        tabIndex={0}
                      >
                        <span className="w-4 h-4 lg:w-5 lg:h-5 flex-shrink-0">{shortcut.icon}</span>
                        <span className="font-medium">{shortcut.label}</span>
                      </Button>
                    ))}
                  </div>
                </div>

                {/* Input form */}
                <form className="flex gap-2 items-end" onSubmit={sendMessage}>
                  <Textarea
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Pose ta question..."
                    className="min-h-[40px] lg:min-h-[48px] max-h-[80px] lg:max-h-[120px] resize-none rounded-lg lg:rounded-xl border-0 shadow focus:ring-2 focus:ring-primary/30 transition bg-white dark:bg-[#18181b] dark:text-white text-sm lg:text-base"
                    disabled={loading}
                    autoFocus
                    rows={1}
                  />
                  <Button
                    className="rounded-lg lg:rounded-xl shadow bg-primary h-10 w-10 lg:h-12 lg:w-12 flex items-center justify-center flex-shrink-0"
                    type="submit"
                    disabled={loading || !input.trim()}
                    size="icon"
                  >
                    <Send className="h-4 w-4 lg:h-5 lg:w-5" />
                  </Button>
                </form>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar - Caché sur mobile et tablette, visible seulement sur lg+ */}
        <div className="hidden lg:flex lg:col-span-1 flex-col gap-8">
          <Card className="shadow border-0 rounded-2xl bg-white/95 dark:bg-[#23272f]/95 ring-1 ring-primary/10 dark:ring-secondary/20">
            <CardHeader>
              <CardTitle className="text-primary dark:text-white">Fonctionnalités Mentor IA</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3">
                <li className="flex items-start gap-2">
                  <div className="h-5 w-5 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-primary text-xs">✓</span>
                  </div>
                  <span className="text-sm">Aide personnalisée sur tous tes cours</span>
                </li>
                <li className="flex items-start gap-2">
                  <div className="h-5 w-5 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-primary text-xs">✓</span>
                  </div>
                  <span className="text-sm">Explications claires et adaptées à ton niveau</span>
                </li>
                <li className="flex items-start gap-2">
                  <div className="h-5 w-5 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-primary text-xs">✓</span>
                  </div>
                  <span className="text-sm">Exercices pratiques et corrections</span>
                </li>
                <li className="flex items-start gap-2">
                  <div className="h-5 w-5 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-primary text-xs">✓</span>
                  </div>
                  <span className="text-sm">Conseils de révision et motivation</span>
                </li>
                <li className="flex items-start gap-2">
                  <div className="h-5 w-5 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-primary text-xs">✓</span>
                  </div>
                  <span className="text-sm">Disponible 24/7, toujours à l'écoute</span>
                </li>
              </ul>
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
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #a3a3a3;
          border-radius: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: #f1f5f9;
        }
        .scrollbar-thin::-webkit-scrollbar {
          width: 4px;
        }
        .scrollbar-thin::-webkit-scrollbar-thumb {
          background: #a3a3a3;
          border-radius: 4px;
        }
        .scrollbar-thumb-primary\/30::-webkit-scrollbar-thumb {
          background: rgba(var(--primary), 0.3);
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
          .scrollbar-thin::-webkit-scrollbar-thumb {
            background: #444;
          }
        }
        @keyframes fade-in {
          from { opacity: 0; transform: translateY(10px);}
          to { opacity: 1; transform: translateY(0);}
        }
        .animate-fade-in {
          animation: fade-in 0.6s cubic-bezier(0.4,0,0.2,1);
        }
        
        /* Mobile: Prevent body scroll */
        @media (max-width: 1023px) {
          html, body {
            height: 100vh;
            overflow: hidden;
          }
        }
      `}</style>
    </div>
  );
}