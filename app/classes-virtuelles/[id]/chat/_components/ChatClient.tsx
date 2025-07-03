'use client';

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import useSWR from "swr";
import { supabase } from "@/lib/supabase";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Send, Search } from "lucide-react";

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
    <div className="relative min-h-[calc(100vh-6rem)] p-0 sm:p-6">
      {/* Background gradient & overlay */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <div className="w-full h-full bg-gradient-to-br from-primary/10 via-secondary/20 to-accent/10 dark:from-primary/20 dark:via-secondary/30 dark:to-background/10 transition-colors duration-500" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-primary/10 via-transparent to-transparent dark:from-secondary/20 opacity-60" />
      </div>
      <div className="relative z-10 mx-auto">
        <Card className="h-[calc(100vh-10rem)] flex flex-col shadow-2xl rounded-2xl border-none backdrop-blur-md bg-white/80 dark:bg-background/80 ring-1 ring-primary/10 dark:ring-secondary/20">
          <CardHeader className="border-b bg-gradient-to-r from-primary/10 to-secondary/10 dark:from-primary/20 dark:to-secondary/20 rounded-t-2xl flex flex-row items-center justify-between gap-2 min-h-[64px]">
            {showSearch ? (
              <div className="flex flex-1 items-center gap-2">
                <Input
                  autoFocus
                  placeholder="Rechercher un message..."
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  onBlur={() => !search && setShowSearch(false)}
                  className="w-full"
                />
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => {
                    setShowSearch(false);
                    setSearch("");
                  }}
                  aria-label="Fermer la recherche"
                >
                  <span className="sr-only">Fermer</span>
                  <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12"/>
                  </svg>
                </Button>
              </div>
            ) : (
              <>
                <div>
                  <CardTitle className="text-xl text-primary dark:text-white">{classroomName}</CardTitle>
                  <CardDescription className="text-muted-foreground dark:text-gray-300">
                    Discussion en temps réel • Abonnement actif
                  </CardDescription>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setShowSearch(true)}
                  aria-label="Rechercher"
                  className="hover:bg-primary/10 dark:hover:bg-secondary/20"
                >
                  <Search className="h-5 w-5 text-primary dark:text-secondary" />
                </Button>
              </>
            )}
          </CardHeader>

          <CardContent className="flex-1 flex flex-col p-0">
            <ScrollArea className="flex-1 px-4 py-2 overflow-y-auto bg-background/60 dark:bg-background/80 rounded-b-xl">
              <div className="space-y-4 pb-4 h-[350px]">
                {filtered.length === 0 && (
                  <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
                    <div className="text-6xl mb-4">💬</div>
                    <p className="text-lg font-medium mb-2">Commencez la conversation</p>
                    <p className="text-sm text-center max-w-md">
                      Échangez avec vos camarades de classe et votre professeur en temps réel.
                    </p>
                  </div>
                )}
                {filtered.map(msg => {
                  const isMe = msg.User.id === userId;
                  const time = new Intl.DateTimeFormat("fr-FR", {
                    hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Paris'
                  }).format(new Date(msg.sentAt));

                  return (
                    <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                      <div className={`flex gap-3 max-w-[75%] ${isMe ? 'flex-row-reverse' : 'flex-row'}`}>
                        <div className={`h-9 w-9 rounded-full flex items-center justify-center shadow-md
                          ${isMe
                            ? 'bg-gradient-to-br from-primary/80 to-secondary/80 text-white'
                            : 'bg-primary/10 text-primary dark:bg-secondary/20 dark:text-secondary'}
                        `}>
                          <span className="text-xs font-semibold">
                            {userName.substring(0, 2).toUpperCase() || 'U'}
                          </span>
                        </div>
                        <div>
                          <div className={`
                            px-4 py-2 rounded-xl shadow
                            ${isMe
                              ? 'bg-gradient-to-r from-primary/90 to-secondary/90 text-white'
                              : 'bg-white/90 dark:bg-zinc-900/80 text-primary dark:text-white border border-primary/10 dark:border-secondary/20'}
                            transition
                          `}>
                            <p className="text-sm leading-tight break-words">{msg.content}</p>
                          </div>
                          <div className={`mt-1 text-xs text-muted-foreground ${isMe ? 'text-right' : 'text-left'}`}>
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

            <form onSubmit={sendMessage} className="border-t p-4 bg-gradient-to-r from-primary/5 to-secondary/10 dark:from-primary/10 dark:to-secondary/20 flex items-center gap-2 rounded-b-2xl">
              <Input
                name="message"
                placeholder="Écrivez un message..."
                className="flex-grow bg-white/80 dark:bg-background/80 rounded-lg border-none shadow"
                value={input}
                onChange={e => setInput(e.target.value)}
                autoComplete="off"
                maxLength={500}
              />
              <Button
                type="submit"
                size="icon"
                disabled={!input.trim()}
                className="shadow bg-gradient-to-r from-primary/90 to-green-800 text-white hover:scale-110 transition-all"
                aria-label="Envoyer"
              >
                <Send className="h-4 w-4" />
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
