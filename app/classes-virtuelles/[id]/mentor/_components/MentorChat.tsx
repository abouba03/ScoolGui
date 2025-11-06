import React, { useEffect, useRef } from "react";
import { Send, Copy } from "lucide-react";
import ReactMarkdown from "react-markdown";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";

type Message = { role: "user" | "mentor"; text: string };

export default function MentorChat({
  userData,
  messages,
  input,
  onInputChange,
  onSend,
  loading,
  copyText,
  copiedIdx,
  open,
}: {
  userData: any;
  messages: Message[];
  input: string;
  onInputChange: (s: string) => void;
  onSend: () => void;
  loading: boolean;
  copyText: (text: string, idx: number) => void;
  copiedIdx: number | null;
  open?: boolean;
}) {
  const scrollRef = useRef<HTMLDivElement | null>(null);

  // Auto-scroll to bottom whenever messages change or loading toggles
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    // scroll to bottom
    try {
      el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
    } catch (e) {
      el.scrollTop = el.scrollHeight;
    }
  }, [messages, loading, open]);

  return (
    <div className="flex flex-col h-full">
      <div ref={scrollRef} className="flex-1 p-4 space-y-3 overflow-y-auto custom-scrollbar">
        {messages.map((msg, idx) => (
          <div key={idx} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
            {msg.role === "mentor" ? (
              <div className="flex items-start gap-3 max-w-[85%]">
                <Avatar className="h-8 w-8 shadow flex-shrink-0">
                  <AvatarImage src="/mentor-avatar.png" />
                  <AvatarFallback>
                    M
                  </AvatarFallback>
                </Avatar>
                <div className="relative">
                  <div className="bg-gradient-to-br from-primary/5 to-secondary/10 dark:from-[#23272f] dark:text-slate-100 p-3 rounded-2xl shadow-md text-sm">
                    <ReactMarkdown
                      components={{
                        ul: ({ node, ...props }) => <ul className="list-disc ml-4" {...props} />,
                        ol: ({ node, ...props }) => <ol className="list-decimal ml-4" {...props} />,
                        code: ({ node, ...props }) => <code className="bg-muted px-1 py-0.5 rounded text-xs font-mono" {...props} />,
                        pre: ({ node, ...props }) => <pre className="bg-muted p-2 rounded mb-2 overflow-x-auto text-xs" {...props} />,
                      }}
                      skipHtml={false}
                    >
                      {msg.text}
                    </ReactMarkdown>
                  </div>
                  <button
                    type="button"
                    title={copiedIdx === idx ? "Copié !" : "Copier la réponse"}
                    onClick={() => copyText(msg.text, idx)}
                    className="absolute top-1 right-1 p-1 rounded hover:bg-primary/10 transition"
                  >
                    <Copy className={`h-4 w-4 ${copiedIdx === idx ? "text-green-500" : "text-primary"}`} />
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex items-end gap-3 max-w-[85%]">
                <div className="relative">
                  <div className="bg-primary/90 text-white p-3 rounded-2xl shadow-md text-sm">
                    {msg.text}
                  </div>
                </div>
                <Avatar className="h-8 w-8 shadow flex-shrink-0">
                  <AvatarFallback>
                    {userData?.firstName?.[0] || "U"}
                  </AvatarFallback>
                </Avatar>
              </div>
            )}
          </div>
        ))}

        {loading && (
          <div className="flex items-start gap-3">
            <Avatar className="h-8 w-8 shadow flex-shrink-0">
              <AvatarImage src="/mentor-avatar.png" />
              <AvatarFallback>M</AvatarFallback>
            </Avatar>
            <div className="bg-gradient-to-br from-primary/5 to-secondary/10 dark:from-[#23272f] p-3 rounded-2xl shadow-md text-sm">Le mentor réfléchit...</div>
          </div>
        )}

      </div>

      <form
        className="border-t p-4 flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          onSend();
        }}
      >
        <input
          className="flex-1 border rounded px-3 py-2 bg-white dark:bg-[#0b0b0c]"
          value={input}
          onChange={(e) => onInputChange(e.target.value)}
          placeholder="Pose ta question au mentor IA..."
        />
        <button
          className="px-3 py-2 rounded-lg bg-primary text-white font-semibold transition hover:opacity-95 disabled:opacity-50"
          type="submit"
          disabled={loading}
        >
          <Send className="h-4 w-4" />
        </button>
      </form>
    </div>
  );
}