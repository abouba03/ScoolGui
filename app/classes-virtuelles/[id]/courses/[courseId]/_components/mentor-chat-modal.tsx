'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import {
  X,
  Send,
  Loader2,
  AlertCircle,
  CheckCircle2,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useVoiceChat } from '@/hooks/use-voice-chat';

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
  const [playingMessageId, setPlayingMessageId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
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
    error: voiceError,
    isSupported: voiceSupported,
    startListening,
    stopListening,
    speak,
    stopSpeaking,
    resetTranscript,
    clearError: clearVoiceError,
    requestMicrophoneAccess,
  } = useVoiceChat();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (!open) return;
    requestMicrophoneAccess();
  }, [open, requestMicrophoneAccess]);

  useEffect(() => {
    if (open && messages.length === 0) {
      setMessages([
        {
          id: '0',
          type: 'mentor',
          content: `Bonjour! Je suis ton mentor IA pour le cours "${courseTitle}". Je suis specialise dans le chapitre "${chapter.title}". Pose ta question par texte ou avec le micro, je te reponds tout de suite.`,
          timestamp: new Date(),
        },
      ]);
    }
  }, [open, messages.length, chapter, courseTitle]);

  const sendMessage = useCallback(
    async (messageText: string, retryCount = 0) => {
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
      stopListening();
      resetTranscript();
      setIsLoading(true);
      setError(null);

      try {
        const conversationHistory = [...messages, userMessage];
        const controller = new AbortController();
        timeoutId = setTimeout(() => controller.abort(), 45000);

        const response = await fetch('/api/mentor/chat', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            message: trimmedMessage,
            audioMode: false,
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
          throw new Error('Reponse vide du mentor');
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
        setPlayingMessageId(null);
      } catch (err) {
        if (err instanceof Error && err.name === 'AbortError') {
          setError('La reponse du mentor prend trop de temps. Reessaie.');
          inFlightRef.current = false;
          setIsLoading(false);
          return;
        }

        if (retryCount < 2 && err instanceof Error) {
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
      } finally {
        if (timeoutId) clearTimeout(timeoutId);
        if (!willRetry) {
          inFlightRef.current = false;
          setIsLoading(false);
        }
      }
    },
    [messages, chapter, courseTitle, stopListening, resetTranscript]
  );

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  };

  useEffect(() => {
    if (transcript && !isListening) {
      const normalized = transcript.trim();
      if (normalized && normalized !== lastSentTranscriptRef.current) {
        lastSentTranscriptRef.current = normalized;
        sendMessage(normalized);
      }
    }
  }, [transcript, isListening, sendMessage]);

  useEffect(() => {
    if (!isListening) {
      lastSentTranscriptRef.current = '';
    }
  }, [isListening]);

  useEffect(() => {
    if (!isPlaying) {
      setPlayingMessageId(null);
    }
  }, [isPlaying]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-none w-[min(98vw,1120px)] h-[min(94vh,920px)] sm:h-[min(90vh,920px)] p-0 gap-0 bg-transparent border-0 shadow-none overflow-hidden [&>button]:hidden">
        <DialogTitle className="sr-only">Mentor IA - Discussion</DialogTitle>
        <DialogDescription className="sr-only">
          Discussion ecrite et vocale pour le chapitre {chapter.title} du cours {courseTitle}.
        </DialogDescription>

        <div className="relative flex h-full w-full flex-col overflow-hidden rounded-[22px] border border-slate-200/70 bg-gradient-to-b from-white via-slate-50 to-slate-100 shadow-[0_28px_80px_-30px_rgba(15,23,42,0.45)] dark:border-zinc-700/80 dark:from-zinc-900 dark:via-zinc-900 dark:to-zinc-950">
          <header className="relative shrink-0 border-b border-slate-200/70 bg-white/90 px-3 py-3 backdrop-blur-sm dark:border-zinc-700/80 dark:bg-zinc-900/90 sm:px-6 sm:py-4">
            <div className="absolute left-0 right-0 top-0 h-1 bg-gradient-to-r from-blue-700 via-emerald-600 to-blue-700" />

            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <span className="inline-flex rounded-full border border-emerald-200/80 bg-emerald-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-700 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300">
                  Mentor IA
                </span>
                <h2 className="mt-1 text-sm font-black leading-tight text-slate-900 dark:text-white sm:text-base">
                  Discussion guidee
                </h2>
                <p className="mt-0.5 max-w-[220px] truncate text-[11px] text-slate-500 dark:text-slate-400 sm:max-w-[420px] sm:text-xs">
                  {chapter.title}
                </p>
              </div>

              <button
                type="button"
                onClick={() => onOpenChange(false)}
                aria-label="Fermer"
                className="inline-flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full border border-slate-200/80 bg-white text-slate-600 transition-all hover:bg-slate-100 hover:text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-300 dark:border-zinc-700 dark:bg-zinc-800 dark:text-slate-300 dark:hover:bg-zinc-700 dark:hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </header>

          <div className="relative flex-1 overflow-y-auto px-3 py-4 sm:px-6 sm:py-6">
            <div className="w-full space-y-4">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex w-full ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[90%] rounded-2xl px-4 py-3 sm:max-w-[78%] ${
                      message.type === 'user'
                        ? 'rounded-br-md bg-slate-900 text-white shadow-sm dark:bg-slate-800'
                        : 'rounded-bl-md border border-slate-200/80 bg-white text-slate-900 shadow-sm dark:border-zinc-700 dark:bg-zinc-800 dark:text-slate-100'
                    }`}
                  >
                    <div className="prose prose-sm max-w-none overflow-hidden dark:prose-invert">
                      {message.type === 'mentor' ? (
                        <ReactMarkdown
                          remarkPlugins={[remarkGfm]}
                          components={{
                            h1: ({ node, ...props }) => <h1 className="text-xl font-bold mt-4 mb-2 text-slate-900 dark:text-white" {...props} />,
                            h2: ({ node, ...props }) => <h2 className="text-lg font-bold mt-3 mb-2 text-slate-900 dark:text-white" {...props} />,
                            h3: ({ node, ...props }) => <h3 className="text-base font-bold mt-3 mb-2 text-slate-900 dark:text-white" {...props} />,
                            h4: ({ node, ...props }) => <h4 className="text-base font-semibold mt-2 mb-1 text-slate-900 dark:text-white" {...props} />,
                            p: ({ node, ...props }) => <p className="mb-2 leading-6 text-slate-700 dark:text-slate-300" {...props} />,
                            ul: ({ node, ...props }) => <ul className="list-disc list-inside mb-2 space-y-1" {...props} />,
                            ol: ({ node, ...props }) => <ol className="list-decimal list-inside mb-2 space-y-1" {...props} />,
                            li: ({ node, ...props }) => <li className="mb-1 text-slate-700 dark:text-slate-300" {...props} />,
                            strong: ({ node, ...props }) => <strong className="font-bold text-slate-900 dark:text-white" {...props} />,
                            em: ({ node, ...props }) => <em className="italic" {...props} />,
                            code: ({ node, inline, ...props }: any) =>
                              inline ? (
                                <code
                                  className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs text-blue-700 dark:bg-slate-700 dark:text-blue-300"
                                  {...props}
                                />
                              ) : (
                                <code className="block rounded bg-slate-100 px-2 py-1 font-mono text-xs dark:bg-slate-700" {...props} />
                              ),
                            pre: ({ node, ...props }) => (
                              <pre className="bg-slate-900 text-slate-100 p-3 rounded-lg mb-2 overflow-x-auto text-xs font-mono" {...props} />
                            ),
                            blockquote: ({ node, ...props }) => (
                              <blockquote
                                className="my-2 rounded-r-lg border-l-4 border-blue-700 bg-blue-50/60 py-2 pl-4 pr-2 italic text-slate-700 dark:bg-blue-950/20 dark:text-slate-300"
                                {...props}
                              />
                            ),
                            a: ({ node, ...props }) => <a className="text-blue-700 hover:underline dark:text-blue-300" {...props} />,
                            table: ({ node, ...props }) => (
                              <div className="my-3 w-full overflow-x-auto rounded-lg border border-slate-200 dark:border-zinc-700">
                                <table className="w-full min-w-[420px] border-collapse text-left text-xs sm:text-sm" {...props} />
                              </div>
                            ),
                            thead: ({ node, ...props }) => <thead className="bg-slate-100 dark:bg-zinc-700" {...props} />,
                            th: ({ node, ...props }) => <th className="border-b border-r border-slate-200 px-3 py-2 font-semibold last:border-r-0 dark:border-zinc-600" {...props} />,
                            td: ({ node, ...props }) => <td className="border-b border-r border-slate-200 px-3 py-2 align-top last:border-r-0 dark:border-zinc-600 [&_tr:last-child_&]:border-b-0" {...props} />,
                          }}
                        >
                          {message.content}
                        </ReactMarkdown>
                      ) : (
                        <p className="whitespace-pre-wrap text-sm leading-relaxed text-white">{message.content}</p>
                      )}
                    </div>

                    {message.type === 'mentor' && (
                      <div className="mt-3 flex items-center justify-between gap-2 border-t border-slate-100 pt-2 dark:border-slate-700">
                        <div className="min-w-0">
                          {message.isOffTopic ? (
                            <div className="flex items-center gap-1.5 text-xs text-amber-600 dark:text-amber-400">
                              <AlertCircle className="h-3.5 w-3.5" />
                              <span>Partiellement hors sujet</span>
                            </div>
                          ) : (
                            <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                              <span className="truncate">
                                {message.confidence ? `Confiance: ${Math.round(message.confidence * 100)}%` : 'Reponse pertinente'}
                              </span>
                            </div>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            if (isPlaying && playingMessageId === message.id) {
                              stopSpeaking();
                              setPlayingMessageId(null);
                              return;
                            }

                            const plainText = toSpeechText(message.content);
                            if (!plainText) return;
                            setPlayingMessageId(message.id);
                            speak(plainText);
                          }}
                          className="inline-flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 dark:border-zinc-700 dark:bg-zinc-800 dark:text-slate-300 dark:hover:bg-zinc-700 dark:hover:text-white"
                          aria-label={isPlaying && playingMessageId === message.id ? 'Arreter la lecture' : 'Lire la reponse'}
                          title={isPlaying && playingMessageId === message.id ? 'Arreter la lecture' : 'Lire la reponse'}
                        >
                          {isPlaying && playingMessageId === message.id ? (
                            <VolumeX className="h-3.5 w-3.5" />
                          ) : (
                            <Volume2 className="h-3.5 w-3.5" />
                          )}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}

              {isLoading && (
                <div className="flex w-full justify-start">
                  <div className="rounded-2xl rounded-bl-md border border-slate-200/80 bg-white px-4 py-3 shadow-sm dark:border-zinc-700 dark:bg-zinc-800">
                    <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                      <Loader2 className="h-4 w-4 animate-spin text-blue-700 dark:text-blue-300" />
                      <span className="text-sm">Le mentor reflechit...</span>
                    </div>
                  </div>
                </div>
              )}

              {(error || voiceError) && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 dark:border-red-800 dark:bg-red-900/20">
                  <p className="flex items-center gap-2 text-sm text-red-700 dark:text-red-300">
                    <AlertCircle className="h-4 w-4" />
                    {error || voiceError}
                  </p>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>
          </div>

          <div className="shrink-0 border-t border-slate-200/70 bg-white/90 px-3 py-3 backdrop-blur-sm dark:border-zinc-700/80 dark:bg-zinc-900/90 sm:px-6 sm:py-4">
            <div className="mx-auto w-full max-w-4xl">
              <div className="flex items-center gap-2 sm:gap-3">
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  onClick={() => {
                    if (isListening) {
                      stopListening();
                    } else {
                      resetTranscript();
                      startListening();
                    }
                  }}
                  disabled={!voiceSupported || isLoading || isPlaying}
                  className="h-12 w-12 rounded-xl border-slate-200 bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-slate-200"
                  title={isListening ? 'Arreter le micro' : 'Parler avec le micro'}
                >
                  {isListening ? <MicOff className="h-5 w-5 text-red-500" /> : <Mic className="h-5 w-5" />}
                </Button>

                <Input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyPress}
                  placeholder={isListening ? 'Je vous ecoute...' : 'Posez votre question sur ce chapitre...'}
                  disabled={isLoading}
                  className="h-12 flex-1 rounded-xl border-slate-200 bg-slate-50 px-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-700 focus:ring-blue-700 dark:border-zinc-700 dark:bg-zinc-800 dark:text-white"
                />

                <Button
                  onClick={() => sendMessage(input)}
                  disabled={isLoading || !input.trim()}
                  size="icon"
                  className="h-12 w-12 rounded-xl bg-blue-700 text-white shadow-sm transition-all hover:bg-blue-800 disabled:opacity-50 disabled:shadow-none"
                >
                  {isLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : <Send className="h-5 w-5" />}
                </Button>
              </div>

              <div className="mt-2 flex items-center justify-between gap-2 text-[10px] font-medium uppercase tracking-wider text-slate-400">
                <span>Entree pour envoyer</span>
                <span>{isListening ? 'Micro actif' : 'Lecture vocale auto'}</span>
              </div>

              {isPlaying && (
                <div className="mt-2 flex justify-end">
                  <button
                    type="button"
                    onClick={stopSpeaking}
                    className="text-xs font-semibold text-slate-500 underline-offset-2 hover:text-slate-700 hover:underline dark:text-slate-400 dark:hover:text-slate-200"
                  >
                    Arreter la lecture
                  </button>
                </div>
              )}

              {!voiceSupported && (
                <p className="mt-2 text-xs text-amber-600 dark:text-amber-400">
                  Le micro n'est pas supporte sur ce navigateur. Utilisez Chrome ou Edge.
                </p>
              )}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
