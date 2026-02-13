'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { X, Send, Loader2, AlertCircle, CheckCircle2, MessageSquare, Mic } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useVoiceChat } from '@/hooks/use-voice-chat';
import { MentorAudioMode } from './mentor-audio-mode';

interface Message {
  id: string;
  type: 'user' | 'mentor';
  content: string;
  timestamp: Date;
  confidence?: number;
  isOffTopic?: boolean;
}

interface MentorChatModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  chapter: {
    id: string;
    title: string;
    description: string;
  };
  courseTitle: string;
}

export default function MentorChatModal({
  open,
  onOpenChange,
  chapter,
  courseTitle,
}: MentorChatModalProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [enableAudio, setEnableAudio] = useState(false);
  const [audioMode, setAudioMode] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const hasStartedListeningRef = useRef(false);
  const inFlightRef = useRef(false);
  const lastSentTranscriptRef = useRef('');

  const toSpeechText = (markdown: string) => {
    let text = markdown;
    text = text.replace(/```[\s\S]*?```/g, ' ');
    text = text.replace(/`([^`]+)`/g, '$1');
    text = text.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1');
    text = text.replace(/^#{1,6}\s+/gm, '');
    text = text.replace(/^>\s+/gm, '');
    text = text.replace(/^\s*[-*+]\s+/gm, '');
    text = text.replace(/^\s*\d+\.\s+/gm, '');
    text = text.replace(/\*\*([^*]+)\*\*/g, '$1');
    text = text.replace(/\*([^*]+)\*/g, '$1');
    text = text.replace(/__([^_]+)__/g, '$1');
    text = text.replace(/_([^_]+)_/g, '$1');
    text = text.replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, '');
    text = text.replace(/\n{2,}/g, '\n');
    text = text.replace(/\n/g, '. ');
    text = text.replace(/\s+/g, ' ').trim();
    return text;
  };
  const {
    isListening,
    isPlaying,
    transcript,
    startListening,
    stopListening,
    speak,
    stopSpeaking,
    resetTranscript,
  } = useVoiceChat();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Message initial du mentor
  useEffect(() => {
    if (open && messages.length === 0) {
      setMessages([
        {
          id: '0',
          type: 'mentor',
          content: `Bonjour! 👋 Je suis ton mentor IA pour le cours "${courseTitle}". Je suis spécialisé dans le chapitre "${chapter.title}". N'hésite pas à me poser des questions sur ce sujet. Je vais t'aider à comprendre et à approfondir tes connaissances!`,
          timestamp: new Date(),
        },
      ]);
    }
  }, [open, messages.length, chapter, courseTitle]);

  const sendMessage = useCallback(async (messageText: string, retryCount = 0) => {
    const trimmedMessage = messageText.trim();
    if (!trimmedMessage || inFlightRef.current) return;
    inFlightRef.current = true;
    let willRetry = false;
    let timeoutId: ReturnType<typeof setTimeout> | null = null;

    const userMessage: Message = {
      id: Date.now().toString(),
      type: 'user',
      content: trimmedMessage,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    if (audioMode) {
      resetTranscript();
      stopListening();
    }
    setIsLoading(true);
    setError(null);

    try {
      const conversationHistory = [...messages, userMessage];
      // Appel à l'API avec timeout
      const controller = new AbortController();
      const timeoutMs = audioMode ? 12000 : 45000;
      timeoutId = setTimeout(() => controller.abort(), timeoutMs);

      const response = await fetch('/api/mentor/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: trimmedMessage,
          audioMode,
          chapter: {
            title: chapter.title,
            description: chapter.description,
            id: chapter.id,
          },
          courseTitle,
          conversationHistory,
        }),
        signal: controller.signal,
      });

      if (!response.ok) {
        throw new Error('Erreur lors de la communication avec le mentor');
      }

      const data = await response.json();

      if (!data.response) {
        throw new Error('Réponse vide du mentor');
      }

      const mentorMessage: Message = {
        id: (Date.now() + 1).toString(),
        type: 'mentor',
        content: data.response,
        timestamp: new Date(),
        confidence: data.confidence,
        isOffTopic: data.isOffTopic,
      };

      setMessages((prev) => [...prev, mentorMessage]);

      if (audioMode && enableAudio) {
        const plainText = toSpeechText(data.response);
        speak(plainText || 'Je suis la pour t aider. Pose moi ta question.');
      }

    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') {
        setError('La reponse du mentor prend trop de temps. Reessaie.');
        console.error('Error:', err);
        return;
      }

      // Retry mechanism
      if (retryCount < 2 && err instanceof Error) {
        console.log(`Tentative ${retryCount + 1} échouée, nouvelle tentative...`);
        const nextRetry = retryCount + 1;
        const retryMessage = trimmedMessage;
        willRetry = true;
        inFlightRef.current = false;
        setTimeout(() => {
          sendMessage(retryMessage, nextRetry);
        }, 1000);
        return;
      }

      const errorMsg = err instanceof Error ? err.message : 'Une erreur est survenue';
      setError(errorMsg);
      console.error('Error:', err);
    } finally {
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
      if (!willRetry) {
        inFlightRef.current = false;
        setIsLoading(false);
      }
    }
  }, [messages, chapter, courseTitle, audioMode, enableAudio, resetTranscript, stopListening, speak]);

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  };

  useEffect(() => {
    if (audioMode && !hasStartedListeningRef.current) {
      setEnableAudio(true);
      hasStartedListeningRef.current = true;
      setTimeout(() => {
        startListening();
      }, 500);
    }
    if (!audioMode) {
      hasStartedListeningRef.current = false;
      setEnableAudio(false);
      stopListening();
      stopSpeaking();
    }
  }, [audioMode, startListening, stopListening, stopSpeaking]);

  useEffect(() => {
    if (audioMode && transcript && !isListening) {
      setInput(transcript);
      if (transcript.trim()) {
        const normalized = transcript.trim();
        if (normalized !== lastSentTranscriptRef.current) {
          lastSentTranscriptRef.current = normalized;
          setTimeout(() => {
            sendMessage(normalized);
          }, 250);
        }
      }
    }
  }, [audioMode, transcript, isListening, sendMessage]);

  useEffect(() => {
    if (audioMode && !isPlaying && !isListening && !isLoading && messages.length > 1) {
      const timer = setTimeout(() => {
        resetTranscript();
        startListening();
      }, 700);
      return () => clearTimeout(timer);
    }
  }, [audioMode, isPlaying, isListening, isLoading, messages.length, resetTranscript, startListening]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {audioMode ? (
        <DialogContent className="max-w-4xl h-[85vh] p-0 gap-0 bg-transparent border-0 sm:rounded-2xl">
          <DialogTitle className="sr-only">Mentor IA - Mode vocal</DialogTitle>
          <DialogDescription className="sr-only">
            Discussion vocale pour le chapitre {chapter.title} du cours {courseTitle}.
          </DialogDescription>
          <MentorAudioMode
            isListening={isListening}
            isPlaying={isPlaying}
            isLoading={isLoading}
            transcript={transcript}
            onToggleMic={() => (isListening ? stopListening() : startListening())}
            onToggleAudio={() => setEnableAudio(!enableAudio)}
            onStopSpeaking={stopSpeaking}
            onSwitchToText={() => setAudioMode(false)}
            audioEnabled={enableAudio}
            chapter={chapter}
            courseTitle={courseTitle}
            mentorMessage={messages[messages.length - 1]?.type === 'mentor' ? messages[messages.length - 1]?.content : ''}
          />
        </DialogContent>
      ) : (
        <DialogContent className="max-w-4xl h-[85vh] p-0 gap-0 bg-transparent border-0 sm:rounded-2xl">
          <DialogTitle className="sr-only">Mentor IA - Chat</DialogTitle>
          <DialogDescription className="sr-only">
            Discussion ecrite pour le chapitre {chapter.title} du cours {courseTitle}.
          </DialogDescription>
          <div className="relative w-full h-full flex flex-col bg-gradient-to-br from-gray-100 via-gray-50 to-gray-200 rounded-2xl overflow-hidden">
            
            {/* Header avec Toggle et Titre */}
            <div className="relative shrink-0 border-b border-gray-300/50 bg-white/40 backdrop-blur-sm">
              <div className="px-4 md:px-6 py-5">
                <div className="mx-auto w-full max-w-2xl flex flex-col items-center gap-4">
                  
                  {/* Toggle Chat/Voice */}
                  <div className="rounded-full bg-white/80 border border-gray-300/70 p-1.5 flex items-center gap-1.5 shadow-lg">
                    <button
                      className="px-5 py-2.5 rounded-full text-sm font-semibold text-white bg-gray-900 shadow-md flex items-center gap-2 transition-all"
                      aria-current="true"
                    >
                      <MessageSquare className="h-4 w-4" />
                      <span>Chat</span>
                    </button>
                    <button
                      onClick={() => setAudioMode(true)}
                      className="px-5 py-2.5 rounded-full text-sm font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-100 transition-all flex items-center gap-2"
                    >
                      <Mic className="h-4 w-4" />
                      <span>Voice</span>
                    </button>
                  </div>

                  {/* Titre et Description */}
                  <div className="text-center">
                    <p className="text-sm text-gray-600 mt-2">
                      {chapter.title}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Zone de Messages */}
            <div className="relative flex-1 overflow-y-auto">
              <div className="px-4 md:px-6 py-6">
                <div className="mx-auto w-full max-w-2xl space-y-4">
                  {messages.map((message) => (
                    <div
                      key={message.id}
                      className={`flex gap-3 ${
                        message.type === 'user' ? 'justify-end' : 'justify-start'
                      }`}
                    >
                      {message.type === 'mentor' && (
                        <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gray-900 flex items-center justify-center shadow-md">
                          <span className="text-white text-xs font-bold">M</span>
                        </div>
                      )}

                      <div
                        className={`max-w-[85%] md:max-w-[70%] rounded-2xl px-4 py-3 shadow-sm ${
                          message.type === 'user'
                            ? 'bg-primary/10 rounded-br-none'
                            : 'bg-white text-gray-900 rounded-bl-none border border-gray-300'
                        }`}
                      >
                        <div className="prose prose-sm max-w-none dark:prose-invert text-gray-900">
                          {message.type === 'mentor' ? (
                            <ReactMarkdown
                              components={{
                                h1: ({ node, ...props }) => <h1 className="text-xl font-bold mt-4 mb-2" {...props} />,
                                h2: ({ node, ...props }) => <h2 className="text-lg font-bold mt-3 mb-2" {...props} />,
                                h3: ({ node, ...props }) => <h3 className="text-base font-bold mt-3 mb-2" {...props} />,
                                h4: ({ node, ...props }) => <h4 className="text-base font-semibold mt-2 mb-1" {...props} />,
                                p: ({ node, ...props }) => <p className="mb-2 leading-6" {...props} />,
                                ul: ({ node, ...props }) => <ul className="list-disc list-inside mb-2 space-y-1" {...props} />,
                                ol: ({ node, ...props }) => <ol className="list-decimal list-inside mb-2 space-y-1" {...props} />,
                                li: ({ node, ...props }) => <li className="mb-1" {...props} />,
                                strong: ({ node, ...props }) => <strong className="font-bold text-gray-900" {...props} />,
                                em: ({ node, ...props }) => <em className="italic" {...props} />,
                                code: ({ node, inline, ...props }: any) => inline ? (
                                  <code className="bg-gray-200 px-2 py-1 rounded text-xs font-mono text-gray-900" {...props} />
                                ) : (
                                  <code className="bg-gray-100 px-2 py-1 rounded text-xs font-mono" {...props} />
                                ),
                                pre: ({ node, ...props }) => <pre className="bg-gray-800 text-gray-100 p-3 rounded mb-2 overflow-x-auto text-xs font-mono" {...props} />,
                                blockquote: ({ node, ...props }) => <blockquote className="border-l-4 border-gray-400 pl-3 italic my-2" {...props} />,
                                a: ({ node, ...props }) => <a className="text-blue-600 hover:underline" {...props} />,
                              }}
                            >
                              {message.content}
                            </ReactMarkdown>
                          ) : (
                            <p className="whitespace-pre-wrap text-sm leading-relaxed">{message.content}</p>
                          )}
                        </div>

                        {message.type === 'mentor' && (
                          <div className="flex items-center gap-2 mt-2 pt-2 border-t border-gray-200">
                            {message.isOffTopic ? (
                              <div className="flex items-center gap-1 text-xs text-amber-600">
                                <AlertCircle className="h-3 w-3" />
                                <span>Partiellement hors sujet</span>
                              </div>
                            ) : (
                              <>
                                <CheckCircle2 className="h-3 w-3 text-gray-600" />
                                <span className="text-xs text-gray-500">
                                  {message.confidence
                                    ? `Confiance: ${Math.round(message.confidence * 100)}%`
                                    : 'Réponse pertinente'}
                                </span>
                              </>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}

                  {isLoading && (
                    <div className="flex gap-3">
                      <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gray-900 flex items-center justify-center shadow-md">
                        <span className="text-white text-xs font-bold">M</span>
                      </div>
                      <div className="bg-white text-gray-900 rounded-2xl rounded-bl-none px-4 py-3 border border-gray-300 shadow-sm">
                        <div className="flex items-center gap-2">
                          <Loader2 className="h-4 w-4 animate-spin" />
                          <span className="text-sm">Le mentor réfléchit...</span>
                        </div>
                      </div>
                    </div>
                  )}

                  {error && (
                    <div className="bg-red-50 border border-red-300 rounded-xl px-4 py-3 shadow-sm">
                      <p className="text-sm text-red-700 flex items-center gap-2">
                        <AlertCircle className="h-4 w-4" />
                        {error}
                      </p>
                    </div>
                  )}

                  <div ref={messagesEndRef} />
                </div>
              </div>
            </div>

            {/* Zone d'Input */}
            <div className="relative shrink-0 border-t border-gray-300/50 bg-white/40 backdrop-blur-sm">
              <div className="px-4 md:px-6 py-4">
                <div className="mx-auto w-full max-w-2xl">
                  
                  {/* Indicateurs */}
                  {/* Input et Boutons */}
                  <div className="flex gap-2">
                    <Input
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      onKeyPress={handleKeyPress}
                      placeholder="Pose une question sur ce chapitre..."
                      disabled={isLoading}
                      className="flex-1 rounded-full border-gray-300 bg-white/80 focus:ring-gray-400 focus:border-gray-400 px-5 text-sm"
                    />

                    {/* Bouton Envoyer */}
                    <Button
                      onClick={() => sendMessage(input)}
                      disabled={isLoading || !input.trim()}
                      size="icon"
                      className="bg-gray-900 hover:bg-gray-800 text-white rounded-full h-10 w-10 shadow-md disabled:opacity-50"
                    >
                      {isLoading ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Send className="h-4 w-4" />
                      )}
                    </Button>

                  </div>
                  
                  <p className="text-xs text-gray-500 mt-2 text-center">
                    💡 Appuie sur Entrée pour envoyer
                  </p>
                </div>
              </div>
            </div>
          </div>
        </DialogContent>
      )}
    </Dialog>
  );
}
