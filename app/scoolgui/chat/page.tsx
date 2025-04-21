'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { useUser } from '@clerk/nextjs';
import Image from "next/image";
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { ChatMessage } from '@/components/chat-message';
import { ChatSidebar } from '@/components/chat-sidebar';
import { scoolGuiInfo } from '@/components/chat-data-info';
import { generateConversationTitle } from '@/lib/chat-utils';
import { useToast } from '@/hooks/use-toast';

type Message = {
  role: 'user' | 'model';
  content: string;
  isError?: boolean;
  createdAt: Date;
};

type Conversation = {
  id: string;
  title: string;
  createdAt: Date;
};

export default function ChatPage() {
  const { isLoaded, user } = useUser();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [initialized, setInitialized] = useState(false);
  const { toast } = useToast();

  // Para carregar todas as conversas do usuário
  const loadConversations = useCallback(async () => {
    if (!user?.id) return;

    try {
      const response = await fetch('/api/chat/conversations');
      if (!response.ok) throw new Error('Failed to load conversations');
      const data = await response.json();
      setConversations(data.conversations);
    } catch (error) {
      console.error('Error loading conversations:', error);
      toast({
        title: "Erreur",
        description: "Impossible de charger les conversations",
        variant: "destructive",
      });
    }
  }, [user?.id, toast]);

  // Para carregar a conversa atual
  const loadConversation = useCallback(async (id: string) => {
    if (!user?.id) return;

    try {
      setIsLoading(true);
      const response = await fetch(`/api/chat/conversation?id=${id}`);

      if (!response.ok) throw new Error('Failed to load conversation');

      const conversation = await response.json();
      setMessages(conversation.messages.map((msg: any) => ({
        role: msg.role,
        content: msg.content,
        createdAt: new Date(msg.createdAt),
      })));
    } catch (error) {
      console.error('Error loading conversation:', error);
      toast({
        title: "Erreur",
        description: "Impossible de charger la conversation",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  }, [user?.id, toast]);

  useEffect(() => {
    if (!isLoaded || initialized) return;

    const initializeChat = async () => {
      try {
        await loadConversations();

        // Verificar se já existe uma conversa ativa na sessionStorage
        const savedConversationId = sessionStorage.getItem('currentConversationId');

        if (savedConversationId) {
          // Tenta carregar a conversa salva
          const response = await fetch(`/api/chat/conversation?id=${savedConversationId}`);
          if (response.ok) {
            const conversation = await response.json();
            setConversationId(conversation.id);
            setMessages(conversation.messages.map((msg: any) => ({
              role: msg.role,
              content: msg.content,
              createdAt: new Date(msg.createdAt),
            })));
            setInitialized(true);
            return;
          }
        }

        // Se não há conversas ou não encontrar, salva a atual
        if (conversations.length === 0 || !savedConversationId) {
          await handleNewChat();
        } else {
          setConversationId(conversations[0].id);
          await loadConversation(conversations[0].id);
        }

        setInitialized(true);
      } catch (error) {
        console.error('Initialization error:', error);
        setInitialized(true);
      }
    };

    initializeChat();
  }, [isLoaded, initialized]);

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
      const thinkingMsg = {
        role: 'model' as const,
        content: 'Je réfléchis...',
        createdAt: new Date()
      };
      setMessages(prev => [...prev, thinkingMsg]);

      const context = `
        Você é o assistente virtual da ScoolGui, plataforma de educação da Guiné.
        Aqui estão informações sobre a plataforma:
        ${scoolGuiInfo}
  
        Use estas informações para responder perguntas sobre a ScoolGui.
        Seja educado e responda em francês (ou português se o usuário preferir).
        Para perguntas fora do contexto educacional, diga gentilmente que só pode ajudar com assuntos relacionados à ScoolGui.
      `;

      const response = await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=AIzaSyAx0Gt4g5dcQrxC6oo6o-EXJDC0CPsrglo", {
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

      if (!response.ok) throw new Error("Failed to fetch response");

      const data = await response.json();
      const botResponse = data.candidates[0].content.parts[0].text
        .replace(/\*\*(.*?)\*\*/g, "$1")
        .trim();

      const botMsg = {
        role: 'model' as const,
        content: botResponse,
        createdAt: new Date()
      };
      setMessages(prev => [...prev.filter(m => m.content !== 'Je réfléchis...'), botMsg]);
      await addMessageToDb(botMsg);
    } catch (error) {
      const errorMsg = {
        role: 'model' as const,
        content: error instanceof Error ? error.message : 'Erreur inconnue',
        isError: true,
        createdAt: new Date()
      };
      setMessages(prev => [...prev.filter(m => m.content !== 'Je réfléchis...'), errorMsg]);
      await addMessageToDb(errorMsg);
    }
  };

  const handleNewChat = async () => {
    try {
      setIsLoading(true);
      const response = await fetch('/api/chat/conversation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });

      if (!response.ok) throw new Error('Failed to create new conversation');

      const newConv = await response.json();
      setConversationId(newConv.id);
      sessionStorage.setItem('currentConversationId', newConv.id); // Salva o ID da conversa
      setMessages([{
        role: 'model',
        content: 'Bonjour! Comment puis-je vous aider aujourd\'hui concernant notre plateforme éducative?',
        createdAt: new Date(),
      }]);
      await loadConversations();
    } catch (error) {
      console.error('Error creating new conversation:', error);
      toast({
        title: "Erreur",
        description: "Impossible de créer une nouvelle conversation",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteConversation = async (id: string) => {
    try {
      const response = await fetch(`/api/chat/conversation?id=${id}`, {
        method: 'DELETE',
      });

      if (!response.ok) throw new Error('Failed to delete conversation');

      await loadConversations();

      // Se eliminar a conversa atual
      if (id === conversationId) {
        sessionStorage.removeItem('currentConversationId'); // Limpa o ID salvo

        // Se houver outras conversas, carrega a mais recente
        if (conversations.length > 1) {
          const remainingConversations = conversations.filter(c => c.id !== id);
          const mostRecent = remainingConversations[0];
          setConversationId(mostRecent.id);
          sessionStorage.setItem('currentConversationId', mostRecent.id);
          await loadConversation(mostRecent.id);
        } else {
          // Se não houver outras conversas, cria uma nova
          await handleNewChat();
        }
      }

      toast({
        title: "Conversation supprimée",
        description: "La conversation a été supprimée avec succès",
      });
    } catch (error) {
      console.error('Error deleting conversation:', error);
      toast({
        title: "Erreur",
        description: "Impossible de supprimer la conversation",
        variant: "destructive",
      });
    }
  };

  const handleUpdateTitle = async (id: string, newTitle: string) => {
    try {
      const response = await fetch(`/api/chat/conversation`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, title: newTitle }),
      });

      if (!response.ok) throw new Error('Failed to update title');

      await loadConversations();
    } catch (error) {
      console.error('Error updating title:', error);
      toast({
        title: "Erreur",
        description: "Impossible de mettre à jour le titre",
        variant: "destructive",
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const userMessage = input.trim();
    if (!userMessage || !conversationId) return;

    const userMsg = {
      role: 'user' as const,
      content: userMessage,
      createdAt: new Date()
    };
    setMessages(prev => [...prev, userMsg]);
    await addMessageToDb(userMsg);
    setInput('');

    // Se é a primeira mensagem, cria um título
    if (messages.length === 1 && messages[0].role === 'model') {
      try {
        const title = await generateConversationTitle(userMessage);
        await handleUpdateTitle(conversationId, title);
      } catch (error) {
        console.error('Error generating title:', error);
        await handleUpdateTitle(conversationId, userMessage.slice(0, 50) + (userMessage.length > 50 ? '...' : ''));
      }
    }

    await generateBotResponse(userMessage);
  };

  return (
    <div className="flex h-full">
      <ChatSidebar
        conversations={conversations}
        currentConversationId={conversationId}
        onNewChat={handleNewChat}
        onSelectConversation={(id) => {
          setConversationId(id);
          sessionStorage.setItem('currentConversationId', id); 
          loadConversation(id);
        }}
        onDeleteConversation={handleDeleteConversation}
        onUpdateTitle={handleUpdateTitle}
      />

      <div className="flex-1 flex flex-col">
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
          {
            messages.map((message, index) => (
              <ChatMessage
                key={index}
                chat={{
                  role: message.role,
                  text: message.content,
                  isError: message.isError,
                  createdAt: message.createdAt,
                }}
              />
            ))

          }
          <div ref={messagesEndRef} />
        </div>

        {/* Área de input */}
        <div className="border-t bg-background">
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
            <div className="pr-2 flex justify-end">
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
    </div>
  );
}