import React, { useEffect, useRef } from "react";
import { Send, Copy } from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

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
    <div className="flex flex-col h-full overflow-hidden">
      {/* Messages area */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto overflow-x-hidden px-3 py-3 sm:p-6 space-y-3 sm:space-y-4">
        {messages.map((msg, idx) => (
          <div key={idx} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
            {msg.role === "mentor" ? (
              <div className="flex items-start gap-2 sm:gap-3 max-w-[85%] sm:max-w-[85%]">
                <Avatar className="h-7 w-7 sm:h-8 sm:w-8 flex-shrink-0">
                  <AvatarImage src="/mentor-avatar.png" />
                  <AvatarFallback className="text-[10px] sm:text-xs bg-primary/10">M</AvatarFallback>
                </Avatar>
                <div className="relative group min-w-0">
                  <div className="min-w-0 max-w-full bg-muted px-3 py-2 sm:px-4 sm:py-3 rounded-2xl rounded-tl-md text-xs sm:text-sm leading-relaxed break-words">
                    <ReactMarkdown
                      remarkPlugins={[remarkGfm]}
                      components={{
                        ul: ({ node, ...props }) => <ul className="list-disc ml-3 sm:ml-4 my-1" {...props} />,
                        ol: ({ node, ...props }) => <ol className="list-decimal ml-3 sm:ml-4 my-1" {...props} />,
                        code: ({ node, ...props }) => <code className="bg-background px-1 py-0.5 rounded text-[10px] sm:text-xs font-mono" {...props} />,
                        pre: ({ node, ...props }) => <pre className="bg-background p-2 sm:p-3 rounded-lg my-2 overflow-x-auto text-[10px] sm:text-xs" {...props} />,
                        p: ({ node, ...props }) => <p className="mb-1.5 sm:mb-2 last:mb-0" {...props} />,
                        table: ({ node, ...props }) => (
                          <div className="my-3 w-full overflow-x-auto rounded-lg border border-border">
                            <table className="w-full min-w-[420px] border-collapse text-left text-xs sm:text-sm" {...props} />
                          </div>
                        ),
                        thead: ({ node, ...props }) => <thead className="bg-background/80" {...props} />,
                        th: ({ node, ...props }) => <th className="border-b border-r border-border px-3 py-2 font-semibold last:border-r-0" {...props} />,
                        td: ({ node, ...props }) => <td className="border-b border-r border-border px-3 py-2 align-top last:border-r-0 [&_tr:last-child_&]:border-b-0" {...props} />,
                      }}
                    >
                      {msg.text}
                    </ReactMarkdown>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => copyText(msg.text, idx)}
                    className="absolute -top-2 -right-2 h-6 w-6 sm:h-7 sm:w-7 rounded-full bg-background border shadow-sm opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <Copy className={`h-3 w-3 sm:h-3.5 sm:w-3.5 ${copiedIdx === idx ? "text-green-500" : "text-muted-foreground"}`} />
                  </Button>
                </div>
              </div>
            ) : (
              <div className="flex items-end gap-2 sm:gap-3 max-w-[85%] sm:max-w-[85%]">
                <div className="bg-primary text-primary-foreground px-3 py-2 sm:px-4 sm:py-3 rounded-2xl rounded-br-md text-xs sm:text-sm leading-relaxed break-words min-w-0">
                  {msg.text}
                </div>
                <Avatar className="h-7 w-7 sm:h-8 sm:w-8 flex-shrink-0">
                  <AvatarFallback className="text-[10px] sm:text-xs bg-primary/20 text-primary">
                    {userData?.firstName?.[0] || "U"}
                  </AvatarFallback>
                </Avatar>
              </div>
            )}
          </div>
        ))}

        {loading && (
          <div className="flex items-start gap-2 sm:gap-3">
            <Avatar className="h-7 w-7 sm:h-8 sm:w-8 flex-shrink-0">
              <AvatarImage src="/mentor-avatar.png" />
              <AvatarFallback className="text-[10px] sm:text-xs bg-primary/10">M</AvatarFallback>
            </Avatar>
            <div className="bg-muted px-3 py-2 sm:px-4 sm:py-3 rounded-2xl rounded-tl-md text-xs sm:text-sm">
              <span className="inline-flex items-center gap-1 sm:gap-1.5">
                <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-primary/50 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-primary/50 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-primary/50 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Input area */}
      <form
        className="flex-shrink-0 border-t px-3 py-2.5 sm:p-6 bg-background"
        onSubmit={(e) => {
          e.preventDefault();
          onSend();
        }}
      >
        <div className="flex items-center gap-2 sm:gap-3">
          <Input
            value={input}
            onChange={(e) => onInputChange(e.target.value)}
            placeholder="Pose ta question..."
            className="flex-1 h-9 sm:h-10 text-xs sm:text-sm"
          />
          <Button
            type="submit"
            size="icon"
            disabled={loading || !input.trim()}
            className="h-9 w-9 sm:h-10 sm:w-10 flex-shrink-0"
          >
            <Send className="h-4 w-4" />
          </Button>
        </div>
      </form>
    </div>
  );
}