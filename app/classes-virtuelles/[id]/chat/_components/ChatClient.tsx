"use client";

import React, { useEffect, useRef, useState } from "react";

type User = {
  id: string;
  firstName?: string | null;
  lastName?: string | null;
  image?: string | null;
};

type Message = {
  id: string;
  content: string;
  sentAt: string;
  senderId?: string | null;
  User?: User | null;
};

interface Props {
  userId: string;
  userName: string;
  classroomId: string;
  classroomName?: string;
  embedded?: boolean; // if true, render inline instead of modal container
  onClose?: () => void;
}

export default function ChatClient({ userId, userName, classroomId, classroomName, embedded = false, onClose }: Props) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const fetchMessages = async () => {
    try {
      const res = await fetch(`/api/virtual-chats/${encodeURIComponent(classroomId)}`);
      if (res.ok) {
        const data = await res.json();
        setMessages(Array.isArray(data) ? data.reverse() : []);
      }
    } catch (err) {
      // silent
    }
  };

  useEffect(() => {
    setLoading(true);
    fetchMessages().finally(() => setLoading(false));

    // poll for new messages every 2.5s
    const id = setInterval(() => {
      fetchMessages();
    }, 2500);
    return () => clearInterval(id);
    // classroomId is stable for this instance
  }, [classroomId]);

  useEffect(() => {
    // scroll to bottom when messages change
    const el = containerRef.current;
    if (el) {
      requestAnimationFrame(() => {
        el.scrollTop = el.scrollHeight;
      });
    }
  }, [messages]);

  const sendMessage = async () => {
    if (!input.trim()) return;
    setSending(true);
    try {
      const res = await fetch(`/api/virtual-chats/${encodeURIComponent(classroomId)}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: input })
      });
      if (res.ok) {
        // optimistic push
        const newMsg: Message = {
          id: `local-${Date.now()}`,
          content: input,
          sentAt: new Date().toISOString(),
          senderId: userId,
          User: { id: userId, firstName: userName.split(" ")[0] || "", lastName: userName.split(" ")[1] || "" }
        };
        setMessages((m) => [...m, newMsg]);
        setInput("");
        // fetch after a short delay to reconcile with server
        setTimeout(fetchMessages, 800);
      }
    } catch (err) {
      // optionally show error
    } finally {
      setSending(false);
    }
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div className={embedded ? "h-full" : "h-full flex flex-col"}>
      <div className="flex items-center justify-between px-4 py-3 border-b">
        <div>
          <div className="text-lg font-semibold text-slate-900">{classroomName ?? "Chat de la classe"}</div>
          <div className="text-xs text-muted-foreground">Discussion de la classe — parle avec tes camarades en temps réel</div>
        </div>
        <div className="flex items-center gap-3">
          <div className="text-xs text-muted-foreground">Connecté comme</div>
          <div className="px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-medium">{userName}</div>
          {!embedded && onClose ? (
            <button onClick={onClose} aria-label="Fermer" className="ml-2 p-2 rounded-md hover:bg-slate-100">
              ✕
            </button>
          ) : null}
        </div>
      </div>

      <div ref={containerRef} className="flex-1 overflow-y-auto p-4 space-y-3 bg-gradient-to-b from-white/50 to-white/30">
        {loading ? (
          <div className="text-sm text-muted-foreground">Chargement des messages…</div>
        ) : messages.length === 0 ? (
          <div className="text-sm text-muted-foreground">Aucun message encore. Commence la conversation !</div>
        ) : (
          messages.map((m) => {
            const isMe = m.senderId === userId;
            const name = m.User ? `${m.User.firstName || ""} ${m.User.lastName || ""}`.trim() : "Anonyme";
            const initials = name.split(" ").map(s => s?.[0]).join("").slice(0,2).toUpperCase() || 'U';
            const time = new Intl.DateTimeFormat("fr-FR", { hour: "2-digit", minute: "2-digit" }).format(new Date(m.sentAt));

            const bubbleClasses = isMe
              ? "bg-green-700 text-white shadow-md p-3 rounded-tl-2xl rounded-tr-xl rounded-bl-2xl rounded-br-xl"
              : "bg-white border border-slate-200 text-slate-900 shadow-sm p-3 rounded-tr-2xl rounded-br-2xl rounded-tl-xl rounded-bl-lg";

            return (
              <div key={m.id} className={`flex items-end ${isMe ? "justify-end" : "justify-start"}`}>
                {!isMe && (
                  <div className="mr-3 flex-shrink-0 flex flex-col items-center">
                    <div className="h-9 w-9 rounded-full bg-primary/10 text-primary flex items-center justify-center text-sm font-semibold">{initials}</div>
                  </div>
                )}

                <div className="flex flex-col">
                  {!isMe && <div className="text-xs font-semibold mb-1 text-slate-700">{name}</div>}

                  <div className={`${bubbleClasses} max-w-[80vw] break-words whitespace-pre-wrap`}>{m.content}</div>

                  <div className={`text-[11px] text-muted-foreground mt-1 ${isMe ? 'text-right' : 'text-left'}`}>{time}</div>
                </div>

                {isMe && (
                  <div className="ml-3 flex-shrink-0">
                    <div className="h-7 w-7 rounded-full bg-green-700 flex items-center justify-center text-white text-xs font-medium">{userName?.split(' ').map(s=>s?.[0]).join('').slice(0,2).toUpperCase()}</div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      <div className="px-4 py-3 border-t bg-white/60">
        <div className="flex items-end gap-3">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder="Écris un message... "
            className="flex-1 resize-none min-h-[44px] max-h-36 p-3 rounded-md border bg-white text-sm focus:outline-none"
          />
          <button
            onClick={sendMessage}
            disabled={sending}
            className="inline-flex items-center px-4 py-2 rounded-md bg-green-700 text-white font-medium shadow hover:opacity-95 disabled:opacity-60"
          >
            {sending ? "Envoi…" : "Envoyer"}
          </button>
        </div>
      </div>
    </div>
  );
}
