'use client';

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import useSWR from "swr";
import { supabase } from "@/lib/supabase";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Send, Search, Users, MessageCircle } from "lucide-react";

// Définition du type pour un message
type Message = {
  id: string;
  content: string;
  sentAt: string;
  User: { id: string; image: string | null; role: string | null };
};

const fetcher = (url: string) => fetch(url).then(res => res.json());

export default function ChatClient({
  userId,
  userName,
  classroomId,
  classroomName,
}: {
  userId: string;
  userName: string;
  classroomId: string;
  classroomName: string;
}) {
  const { data: messages = [], mutate } = useSWR<Message[]>(
    `/api/virtual-chats/${classroomId}`, fetcher
  );

  const [input, setInput] = useState("");
  const [search, setSearch] = useState("");
  const [showSearch, setShowSearch] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const channel = supabase
      .channel(`room-${classroomId}`)
      .on("postgres_changes", {
        event: "INSERT",
        schema: "public",
        table: "VirtualChatMessage", // ✅ Correction du nom de table
        filter: `classroomId=eq.${classroomId}`
      }, payload => {
        const newMsg = payload.new as Message;
        mutate((msgs = []) =>
          msgs.some(m => m.id === newMsg.id) ? msgs : [...msgs, newMsg],
          false
        );
      })
      .subscribe();

    return () => { channel.unsubscribe(); };
  }, [classroomId, mutate]);

  useLayoutEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, search]);

  const filtered = useMemo(() =>
    search ? messages.filter(m => m.content.toLowerCase().includes(search.toLowerCase())) : messages
    , [messages, search]);

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    const tempMsg: Message = {
      id: `temp-${Date.now()}`,
      content: input,
      sentAt: new Date().toISOString(),
      User: { id: userId, image: null, role: null }
    };

    mutate((msgs = []) => [...msgs, tempMsg], false);
    setInput("");

    await fetch(`/api/virtual-chats/${classroomId}`, {
      method: 'POST',
      body: JSON.stringify({ content: input }),
      headers: { 'Content-Type': 'application/json' },
    });

    mutate();
  };

  return (
    <div className="h-screen flex flex-col overflow-hidden">
      {/* Background gradient & overlay - Mobile: Fixed */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <div className="w-full h-full bg-gradient-to-br from-primary/10 via-secondary/20 to-accent/10 dark:from-primary/20 dark:via-secondary/30 dark:to-background/10 transition-colors duration-500" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-primary/10 via-transparent to-transparent dark:from-secondary/20 opacity-60" />
      </div>

      {/* Chat Container - Mobile: Full height, Desktop: With padding */}
      <div className="relative z-10 flex-1 flex flex-col lg:p-6 min-h-0">
        <Card className="flex-1 flex flex-col shadow-2xl border-0 lg:rounded-2xl backdrop-blur-md bg-white/95 dark:bg-background/95 ring-1 ring-primary/10 dark:ring-secondary/20 min-h-0">
          
          {/* Header - Compact sur mobile */}
          <CardHeader className="flex-shrink-0 border-b bg-gradient-to-r from-primary/10 to-secondary/10 dark:from-primary/20 dark:to-secondary/20 lg:rounded-t-2xl px-3 py-3 lg:px-6 lg:py-4">
            {showSearch ? (
              <div className="flex items-center gap-2">
                <Input
                  autoFocus
                  placeholder="Rechercher..."
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  onBlur={() => !search && setShowSearch(false)}
                  className="flex-1 h-8 lg:h-10 text-sm lg:text-base bg-white/80 dark:bg-background/80 border-0 shadow focus:ring-2 focus:ring-primary/30"
                />
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 lg:h-10 lg:w-10 hover:bg-primary/10"
                  onClick={() => {
                    setShowSearch(false);
                    setSearch("");
                  }}
                  aria-label="Fermer la recherche"
                >
                  <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" className="lg:w-5 lg:h-5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12"/>
                  </svg>
                </Button>
              </div>
            ) : (
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <MessageCircle className="h-5 w-5 lg:h-6 lg:w-6 text-primary" />
                    <CardTitle className="text-lg lg:text-xl text-primary dark:text-white truncate">
                      {classroomName}
                    </CardTitle>
                  </div>
                  <CardDescription className="text-xs lg:text-sm text-muted-foreground dark:text-gray-300 flex items-center gap-2">
                    <span className="flex items-center gap-1">
                      <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                      Discussion en temps réel
                    </span>
                    <span className="hidden sm:inline">• Abonnement actif</span>
                  </CardDescription>
                </div>
                <div className="flex items-center gap-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 lg:h-10 lg:w-10 hover:bg-primary/10 dark:hover:bg-secondary/20"
                    onClick={() => setShowSearch(true)}
                    aria-label="Rechercher"
                  >
                    <Search className="h-4 w-4 lg:h-5 lg:w-5 text-primary dark:text-secondary" />
                  </Button>
                </div>
              </div>
            )}
          </CardHeader>

          <CardContent className="flex-1 flex flex-col p-0 min-h-0">
            {/* Messages - Zone scrollable flexible */}
            <ScrollArea className="flex-1 px-3 lg:px-6 py-2 lg:py-4 bg-background/60 dark:bg-background/80 min-h-0">
              <div className="space-y-3 lg:space-y-4 min-h-full">
                {filtered.length === 0 && (
                  <div className="flex flex-col items-center justify-center h-full text-muted-foreground py-8">
                    <div className="text-4xl lg:text-6xl mb-3 lg:mb-4">💬</div>
                    <p className="text-base lg:text-lg font-medium mb-2">
                      {search ? "Aucun message trouvé" : "Commencez la conversation"}
                    </p>
                    <p className="text-xs lg:text-sm text-center max-w-md px-4">
                      {search 
                        ? "Essayez avec d'autres mots-clés"
                        : "Échangez avec vos camarades de classe et votre professeur en temps réel."
                      }
                    </p>
                  </div>
                )}
                {filtered.map(msg => {
                  const isMe = msg.User.id === userId;
                  const time = new Intl.DateTimeFormat("fr-FR", {
                    hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Paris'
                  }).format(new Date(msg.sentAt));

                  return (
                    <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'} group`}>
                      <div className={`flex gap-2 lg:gap-3 max-w-[85%] lg:max-w-[75%] ${isMe ? 'flex-row-reverse' : 'flex-row'}`}>
                        <div className={`h-7 w-7 lg:h-9 lg:w-9 rounded-full flex items-center justify-center shadow-md flex-shrink-0
                          ${isMe
                            ? 'bg-gradient-to-br from-primary/80 to-secondary/80 text-white'
                            : 'bg-primary/10 text-primary dark:bg-secondary/20 dark:text-secondary'}
                        `}>
                          <span className="text-xs lg:text-sm font-semibold">
                            {userName.substring(0, 2).toUpperCase() || 'U'}
                          </span>
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className={`
                            px-3 py-2 lg:px-4 lg:py-2 rounded-xl lg:rounded-2xl shadow-sm
                            ${isMe
                              ? 'bg-gradient-to-r from-primary/90 to-secondary/90 text-white'
                              : 'bg-white/90 dark:bg-zinc-900/80 text-primary dark:text-white border border-primary/10 dark:border-secondary/20'}
                            transition-all duration-200 group-hover:shadow-md
                            ${isMe ? 'rounded-br-md' : 'rounded-bl-md'}
                          `}>
                            <p className="text-sm lg:text-base leading-tight break-words">{msg.content}</p>
                          </div>
                          <div className={`mt-1 text-xs text-muted-foreground/80 ${isMe ? 'text-right' : 'text-left'}`}>
                            {time}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
                <div ref={scrollRef} />
              </div>
            </ScrollArea>

            {/* Input form - Zone fixe en bas */}
            <div className="flex-shrink-0 border-t bg-gradient-to-r from-primary/5 to-secondary/10 dark:from-primary/10 dark:to-secondary/20 lg:rounded-b-2xl">
              <form onSubmit={sendMessage} className="flex items-center gap-2 p-3 lg:p-4">
                <Input
                  name="message"
                  placeholder="Écrivez un message..."
                  className="flex-1 h-10 lg:h-12 bg-white/80 dark:bg-background/80 rounded-lg lg:rounded-xl border-0 shadow focus:ring-2 focus:ring-primary/30 text-sm lg:text-base"
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  autoComplete="off"
                  maxLength={500}
                />
                <Button
                  type="submit"
                  size="icon"
                  disabled={!input.trim()}
                  className="h-10 w-10 lg:h-12 lg:w-12 shadow bg-gradient-to-r from-primary/90 to-green-800 text-white hover:scale-105 transition-all rounded-lg lg:rounded-xl flex-shrink-0"
                  aria-label="Envoyer"
                >
                  <Send className="h-4 w-4 lg:h-5 lg:w-5" />
                </Button>
              </form>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Custom styles */}
      <style jsx global>{`
        /* Mobile: Prevent body scroll */
        @media (max-width: 1023px) {
          html, body {
            height: 100vh;
            overflow: hidden;
          }
        }
        
        /* Custom scrollbar */
        .scroll-area-viewport {
          scrollbar-width: thin;
          scrollbar-color: #a3a3a3 #f1f5f9;
        }
        
        .scroll-area-viewport::-webkit-scrollbar {
          width: 6px;
        }
        
        .scroll-area-viewport::-webkit-scrollbar-thumb {
          background: #a3a3a3;
          border-radius: 6px;
        }
        
        .scroll-area-viewport::-webkit-scrollbar-track {
          background: #f1f5f9;
        }
        
        @media (prefers-color-scheme: dark) {
          .scroll-area-viewport {
            scrollbar-color: #444 #23272f;
          }
          
          .scroll-area-viewport::-webkit-scrollbar-thumb {
            background: #444;
          }
          
          .scroll-area-viewport::-webkit-scrollbar-track {
            background: #23272f;
          }
        }
        
        /* Fade animation for messages */
        @keyframes fade-in {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        
        .group:last-child > div {
          animation: fade-in 0.3s ease-out;
        }
      `}</style>
    </div>
  );
}
