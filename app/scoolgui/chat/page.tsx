'use client';

import { useEffect, useRef, useState } from 'react';
import { useUser } from '@clerk/nextjs';import Image from "next/image";
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { ChatMessage } from '@/components/chat-message';
import { scoolGuiInfo } from '@/components/chat-data-info';

type Message = {
  role: 'user' | 'model';
  content: string;
  isError?: boolean;
  createdAt?: Date;
};

export default function ChatPage() {
  const { isLoaded, user } = useUser();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isLoaded) return;

    const loadConversation = async () => {
      try {
        setIsLoading(true);

        if (!user?.id) {
          setMessages([{
            role: 'model',
            content: 'Bonjour! Comment puis-je vous aider aujourd\'hui?'
          }]);
          setIsLoading(false);
          return;
        }

        const response = await fetch('/api/chat/conversation');

        if (!response.ok) {
          throw new Error('Failed to load conversation');
        }

        const conversation = await response.json();
        setConversationId(conversation.id);

        const initialMessages = conversation.messages.length > 0
          ? conversation.messages.map((msg: any) => ({
            role: msg.role,
            content: msg.content
          }))
          : [{
            role: 'model',
            content: 'Bonjour! Comment puis-je vous aider aujourd\'hui?'
          }];

        setMessages(initialMessages);
      } catch (error) {
        console.error('Error loading conversation:', error);
        setMessages([{
          role: 'model',
          content: 'Bonjour! Comment puis-je vous aider aujourd\'hui?'
        }]);
      } finally {
        setIsLoading(false);
      }
    };

    loadConversation();
  }, [isLoaded, user?.id]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const addMessageToDb = async (message: Message) => {
    if (!conversationId || !user?.id) return;

    try {
      await fetch('/api/chat/message', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          conversationId,
          role: message.role,
          content: message.content
        }),
      });
    } catch (error) {
      console.error('Error saving message:', error);
    }
  };

  const generateBotResponse = async (userMessage: string) => {
    try {
      const thinkingMsg = { role: 'model' as const, content: 'Je réfléchis...' };
      setMessages(prev => [...prev, thinkingMsg]);

      const context = `
        Você é o assistente virtual da ScoolGui, plataforma de educação da Guiné.
        Aqui estão informações sobre a plataforma:
        ${scoolGuiInfo}
  
        Use estas informações para responder perguntas sobre a ScoolGui.
        Seja educado e responda em francês (ou português se o usuário preferir).
        Para perguntas fora do contexto educacional, diga gentilmente que só pode ajudar com assuntos relacionados à ScoolGui.
      `;

      const response = await fetch(process.env.NEXT_PUBLIC_CHAT_API_URL!, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [
            { role: 'user', parts: [{ text: context }] },
            ...messages.filter(m => m.role === 'model').map(msg => ({
              role: msg.role,
              parts: [{ text: msg.content }]
            })),
            { role: 'user', parts: [{ text: userMessage }] }
          ]
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to fetch response from the API");
      }

      const data = await response.json();
      const botResponse = data.candidates[0].content.parts[0].text
        .replace(/\*\*(.*?)\*\*/g, "$1")
        .trim();

      const botMsg = {
        role: 'model' as const,
        content: botResponse,
        createdAt: new Date()
      };;
      setMessages(prev => [...prev.filter(m => m.content !== 'Je réfléchis...'), botMsg]);
      await addMessageToDb(botMsg);
    } catch (error) {
      const errorMsg = {
        role: 'model' as const,
        content: error instanceof Error ? error.message : 'Erreur inconnue',
        isError: true
      };
      setMessages(prev => [...prev.filter(m => m.content !== 'Je réfléchis...'), errorMsg]);
      await addMessageToDb(errorMsg);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const userMessage = input.trim();
    if (!userMessage) return;

    const userMsg = {
      role: 'user' as const,
      content: userMessage,
      createdAt: new Date()
    };
    setMessages(prev => [...prev, userMsg]);
    if (conversationId) {
      await addMessageToDb(userMsg);
    }
    setInput('');

    await generateBotResponse(userMessage);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <p>Chargement de la conversation...</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full max-w-6xl mx-auto">
      {/* Cabeçalho */}
      <header className="flex items-center justify-between p-4 border-b">
        <div className="flex items-center gap-3">
          <div className="flex-shrink-0 w-12 h-12 rounded-full bg-background flex items-center justify-center border border-gray-400">
            <Image
              src="/hero1bot.png"
              width={30}
              height={30}
              alt="Chatbot ScoolGui"
              className="object-contain"
            />
          </div>
          <h1 className="font-semibold text-xl">ScoolGuiBot</h1>
        </div>
        <div className="text-sm text-muted-foreground">
          {user?.firstName ? <div>Connecté en tant que <span className='font-bold'>{user.firstName}</span></div> : "Non connecté"}
        </div>
      </header>

      {/* Área de mensagens */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-gray-50 dark:bg-gray-900">
        {messages.map((message, index) => (
          <ChatMessage
            key={index}
            chat={{
              role: message.role,
              text: message.content,
              isError: message.isError,
              createdAt: message.createdAt,
            }}
          />
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Área de input */}
      <div className="p-4 border-t bg-background">
        <form onSubmit={handleSubmit} className="space-y-4">
          <Textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Écrivez votre message ici..."
            className="min-h-[120px] text-base"
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSubmit(e);
              }
            }}
          />
          <div className="flex justify-end">
            <Button
              type="submit"
              size="lg"
              disabled={!input.trim()}
            >
              Envoyer
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}