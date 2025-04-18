"use client";

import { useRef, FormEvent } from "react";
import { ArrowUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type ChatFormProps = {
  chatHistory: {
    role: "model" | "user";
    text: string;
    isError?: boolean;
    hideInChat?: boolean;
  }[];
  setChatHistory: (
    updater: (
      prev: {
        role: "model" | "user";
        text: string;
        isError?: boolean;
        hideInChat?: boolean;
      }[]
    ) => {
      role: "model" | "user";
      text: string;
      isError?: boolean;
      hideInChat?: boolean;
    }[]
  ) => void;
  generateBotResponse: (
    history: {
      role: "model" | "user";
      text: string;
    }[]
  ) => Promise<void>;
};

export const ChatForm = ({
  chatHistory,
  setChatHistory,
  generateBotResponse,
}: ChatFormProps) => {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFormSubmit = (e: FormEvent) => {
    e.preventDefault();
    const userMessage = inputRef.current?.value.trim();
    if (!userMessage) return;
    if (inputRef.current) inputRef.current.value = "";

    setChatHistory((history) => [
      ...history,
      { role: "user", text: userMessage },
    ]);


    setTimeout(() => {
      generateBotResponse([
        ...chatHistory,
        {
          role: "user",
          text: `Using the details provided above, please address this query: ${userMessage}`,
        },
      ]);
    }, 600);
  };

  return (
    <form
      onSubmit={handleFormSubmit}
      className="flex items-center gap-2 relative bg-background rounded-full border border-input shadow-sm focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2"
    >
      <Input
        ref={inputRef}
        placeholder="Message..."
        className="border-0 focus-visible:ring-0 focus-visible:ring-offset-0 rounded-full"
        required
      />
      <Button
        type="submit"
        size="icon"
        className="rounded-full absolute right-1 w-8 h-8"
      >
        <ArrowUp className="h-4 w-4" />
      </Button>
    </form>
  );
};