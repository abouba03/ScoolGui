"use client";

import { useEffect, useRef, useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { MessageSquare, X, ChevronDown } from "lucide-react";
import { ChatForm } from "./chat-form";
import { ChatMessage } from "./chat-message";
import Image from "next/image";

type ChatHistoryItem = {
  hideInChat?: boolean;
  role: "model" | "user";
  text: string;
  isError?: boolean;
};

type ChatbotProps = {
  companyInfo: string;
  apiUrl: string;
};

export const Chatbot = ({ companyInfo, apiUrl }: ChatbotProps) => {
  const chatBodyRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [chatHistory, setChatHistory] = useState<ChatHistoryItem[]>([
    {
      hideInChat: true,
      role: "model",
      text: companyInfo,
    },
  ]);

  const generateBotResponse = async (history: { role: "model" | "user"; text: string }[]) => {
    const updateHistory = (text: string, isError = false) => {
      setChatHistory((prev) => [
        ...prev.filter((msg) => msg.text !== "Je réfléchis..."),
        { role: "model", text, isError },
      ]);
    };

    try {
      const formattedHistory = history.map(({ role, text }) => ({
        role,
        parts: [{ text }],
      }));

      const response = await fetch(apiUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contents: formattedHistory }),
      });

      if (!response.ok) {
        throw new Error("Failed to fetch response from the API");
      }

      const data = await response.json();
      const apiResponseText = data.candidates[0].content.parts[0].text
        .replace(/\*\*(.*?)\*\*/g, "$1")
        .trim();

      updateHistory(apiResponseText);
    } catch (error) {
      updateHistory(
        error instanceof Error ? error.message : "An unknown error occurred",
        true
      );
    }
  };

  useEffect(() => {
    if (chatBodyRef.current) {
      chatBodyRef.current.scrollTo({
        top: chatBodyRef.current.scrollHeight,
        behavior: "smooth",
      });
    }
  }, [chatHistory]);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          variant="default"
          size="icon"
          className="fixed bottom-8 left-8 rounded-full h-12 w-12 shadow-lg z-50"
        >
          {open ? <X className="h-5 w-5" /> : <MessageSquare className="h-5 w-5" />}
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md p-0 rounded-lg overflow-hidden sm:max-w-[425px]">
        <DialogHeader className="sr-only">
          <DialogTitle>ScoolGui Bot</DialogTitle>
          <DialogDescription>
            Assistente virtual da ScoolGui
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col h-[600px]">
          {/* Header */}
          <div className="flex items-center justify-between p-4 bg-primary text-primary-foreground">
            <div className="flex items-center gap-3">
              <div className="flex-shrink-0 w-9 h-9 rounded-full bg-background flex items-center justify-center">
                <Image
                  src="/hero1bot.png"
                  width={30}
                  height={30}
                  alt=""
                />
              </div>
              <h2 className="font-semibold text-lg">ScoolGui Bot</h2>
            </div>
            <Button
              variant="ghost"
              size="icon"
              className="text-primary-foreground hover:bg-primary/80"
              onClick={() => setOpen(false)}
            >
              <ChevronDown className="h-5 w-5" />
            </Button>
          </div>

          <div
            ref={chatBodyRef}
            className="flex-1 overflow-y-auto p-6 space-y-4 bg-background"
          >
            <div className="flex gap-3 items-end">
              <div className="flex-shrink-0 w-12 h-12 rounded-full bg-background flex items-center justify-center border border-gray-400">
              <Image
                  src="/hero1bot.png"
                  width={35}
                  height={35}
                  alt=""
                />
              </div>
              <p className="px-4 py-3 text-sm max-w-[75%] break-words bg-secondary rounded-tl-none rounded-tr-xl rounded-br-xl rounded-bl-xl">
              Bonjour <br /> Comment puis-je vous aider aujourd&apos;hui?                
              </p>
            </div>

            {chatHistory.map((chat, index) => (
              <ChatMessage key={index} chat={chat} />
            ))}
          </div>

          <div className="p-4 border-t bg-background">
            <ChatForm
              chatHistory={chatHistory}
              setChatHistory={setChatHistory}
              generateBotResponse={generateBotResponse}
            />
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};